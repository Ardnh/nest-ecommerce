import {
    Inject,
    Injectable,
    LoggerService,
    BadRequestException,
    NotFoundException
} from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { DbService } from 'src/database/prisma.service';
import { GetProductsParamsDto, SortOrder, ProductSortBy } from './dto/getProduct.dto';
import { CreateProductDto } from './dto/createProduct.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductService {
    constructor(
        @Inject(WINSTON_MODULE_NEST_PROVIDER)
        private readonly logger: LoggerService,
        private readonly db: DbService
    ) {}

    async getProduct(params: GetProductsParamsDto) {
        // Nilai default & pengaman
        const page = Math.max(1, params.page ?? 1);
        const hardMaxLimit = 100;
        const limit = Math.min(hardMaxLimit, Math.max(1, params.limit ?? 20));
        const skip = (page - 1) * limit;

        // Parsing rentang harga
        const minPrice =
            typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice)
                ? params.minPrice
                : undefined;

        const maxPrice =
            typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice)
                ? params.maxPrice
                : undefined;

        // Jika min > max, tukar agar tetap valid (defensive)
        let priceGte = minPrice;
        let priceLte = maxPrice;
        if (typeof minPrice === 'number' && typeof maxPrice === 'number' && minPrice > maxPrice) {
            priceGte = maxPrice;
            priceLte = minPrice;
        }

        // Parsing rentang tanggal
        const createdAfter = params.createdAfter ? new Date(params.createdAfter) : undefined;
        const createdBefore = params.createdBefore ? new Date(params.createdBefore) : undefined;

        // Map enum sortBy ke field Prisma
        const sortByField: Record<ProductSortBy, keyof Prisma.ProductOrderByWithRelationInput> = {
            [ProductSortBy.NAME]: 'name',
            [ProductSortBy.PRICE]: 'price',
            [ProductSortBy.CREATED_AT]: 'createdAt'
        };

        const sortOrder = params.sortOrder === SortOrder.ASC ? 'asc' : 'desc'; // default desc

        const orderBy =
            params.sortBy != null
                ? ({
                      [sortByField[params.sortBy]]: sortOrder
                  } as Prisma.ProductOrderByWithRelationInput)
                : ({ createdAt: 'desc' } as Prisma.ProductOrderByWithRelationInput);

        // Build where clause
        const where: Prisma.ProductWhereInput = {
            AND: [
                params.name ? { name: { contains: params.name, mode: 'insensitive' } } : undefined,
                params.description
                    ? { description: { contains: params.description, mode: 'insensitive' } }
                    : undefined,
                params.categoryId ? { categoryId: params.categoryId } : undefined,
                priceGte != null || priceLte != null
                    ? {
                          price: {
                              gte: priceGte ?? undefined,
                              lte: priceLte ?? undefined
                          }
                      }
                    : undefined,
                createdAfter || createdBefore
                    ? {
                          createdAt: {
                              gte: createdAfter ?? undefined,
                              lte: createdBefore ?? undefined
                          }
                      }
                    : undefined
            ].filter(Boolean) as Prisma.ProductWhereInput[] // bersihkan undefined
        };

        // Transaksi Prisma
        return this.db.$transaction(async (tx) => {
            const [items, total] = await Promise.all([
                tx.product.findMany({
                    where,
                    orderBy,
                    skip,
                    take: limit
                    // Sesuaikan kebutuhan include/select
                    // include: { category: true, images: true },
                }),
                tx.product.count({ where })
            ]);

            const totalPages = Math.max(1, Math.ceil(total / limit));
            return {
                data: items,
                meta: {
                    page,
                    limit,
                    total,
                    totalPages,
                    hasPrevPage: page > 1,
                    hasNextPage: page < totalPages,
                    sortBy: params.sortBy ?? ProductSortBy.CREATED_AT,
                    sortOrder: params.sortOrder ?? SortOrder.DESC,
                    filters: {
                        name: params.name ?? null,
                        description: params.description ?? null,
                        minPrice: priceGte ?? null,
                        maxPrice: priceLte ?? null,
                        categoryId: params.categoryId ?? null,
                        createdAfter: createdAfter?.toISOString() ?? null,
                        createdBefore: createdBefore?.toISOString() ?? null
                    }
                }
            };
        });
    }

    async createProduct(req: CreateProductDto, imageUrls: string[]) {
        // Bersihkan & dedupe URL
        const cleanedUrls = Array.from(
            new Set((imageUrls ?? []).map((u) => (u ?? '').trim()).filter(Boolean))
        );

        return this.db.$transaction(async (tx) => {
            // 1) categoryId wajib karena model 1 product = 1 category
            if (!req.categoryId) {
                throw new BadRequestException('categoryId is required');
            }

            // 2) Pastikan kategori ada (biar errornya rapi, bukan FK violation)
            const findCategory = await tx.category.findUnique({
                where: { id: req.categoryId },
                select: { id: true }
            });
            if (!findCategory) {
                throw new NotFoundException('Category not found');
            }

            // 3) Validasi tag (opsional). Jika ada ID tag yang tidak ditemukan → NotFound.
            let tagConnect: { id: string }[] | undefined = undefined;

            if (Array.isArray(req.tagId) && req.tagId.length) {
                const uniqueTagIds = Array.from(new Set(req.tagId.filter(Boolean)));
                const tags = await tx.tag.findMany({
                    where: { id: { in: uniqueTagIds } },
                    select: { id: true }
                });

                if (tags.length !== uniqueTagIds.length) {
                    const found = new Set(tags.map((t) => t.id));
                    const missing = uniqueTagIds.filter((id) => !found.has(id));
                    throw new NotFoundException(`Tag not found: ${missing.join(', ')}`);
                }

                tagConnect = tags.map((t) => ({ id: t.id }));
            }

            // 4) Create product + nested images
            const product = await tx.product.create({
                data: {
                    name: req.name,
                    // model description: String (bukan nullable) → pakai default '' bila tidak diisi
                    description: (req.description ?? '').trim(),
                    price: Math.trunc(req.price), // Prisma Int safer
                    categories: { connect: { id: findCategory.id } },

                    // many-to-many tags
                    tags: tagConnect?.length ? { connect: tagConnect } : undefined,

                    // one-to-many images
                    images: cleanedUrls.length
                        ? {
                              create: cleanedUrls.map((url, idx) => ({
                                  url,
                                  alt: req.name,
                                  position: idx,
                                  isPrimary: idx === 0 // gambar pertama jadi cover
                              }))
                          }
                        : undefined
                },
                include: {
                    category: true,
                    tags: true,
                    images: {
                        orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }, { createdAt: 'asc' }]
                    }
                }
            });

            return product;
        });
    }

    async updateProduct() {}

    async deleteProduct(id: string) {}
}
