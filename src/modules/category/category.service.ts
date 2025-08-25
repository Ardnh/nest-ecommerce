import {
    Injectable,
    NotFoundException,
    ConflictException,
    Inject,
    LoggerService,
} from '@nestjs/common';
import { DbService } from 'src/database/prisma.service';
import { UpdateCategoryDto } from './dto/updateCategory.dto';
import { GetCategoriesDto } from './dto/getCategory.dto';
import { Prisma } from '@prisma/client';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

@Injectable()
export class CategoryService {
    constructor(
        @Inject(WINSTON_MODULE_NEST_PROVIDER)
        private readonly logger: LoggerService,
        private readonly db: DbService,
    ) { }

    async getCategories(params: GetCategoriesDto) {
        const page = params.page ?? 1;
        const limit = params.limit ?? 10;
        const skip = (page - 1) * limit;
        const search = params.search?.trim();

        const whereClause: Prisma.CategoryWhereInput = search
            ? {
                name: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                },
            }
            : {};

        const [data, total] = await this.db.$transaction([
            this.db.category.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: { id: 'asc' },
            }),
            this.db.category.count({ where: whereClause }),
        ]);

        this.logger.log(`[Get Category] Fetched ${data.length} categories (page ${page})`);
        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async createCategory(name: string) {
        return this.db.$transaction(async (tx) => {

            const existing = await tx.category.findUnique({
                where: { name },
            });

            if (existing) {
                this.logger.warn(`[Create Category] Duplicate category creation attempt: "${name}"`);
                throw new ConflictException('Category with this name already exists');
            }

            const created = await tx.category.create({
                data: { name },
            });

            this.logger.log(`[Create Category] Category created: ${created.id} - ${created.name}`);
            return created;

        });
    }

    async updateCategory(data: UpdateCategoryDto) {
        return this.db.$transaction(async (tx) => {
            const existing = await tx.category.findUnique({
                where: { id: data.id },
            });

            if (!existing) {
                this.logger.warn(`[Update Category] Category not found for update: ${data.id}`);
                throw new NotFoundException(`Category with ID ${data.id} not found`);
            }

            const duplicate = await tx.category.findFirst({
                where: {
                    name: data.name,
                    NOT: { id: data.id },
                },
            });

            if (duplicate) {
                this.logger.warn(`[Update Category] Duplicate name conflict on update (ID: ${data.id}, Name: "${data.name}")`,);
                throw new ConflictException('Another category with this name already exists');
            }

            const updated = await tx.category.update({
                where: { id: data.id },
                data: { name: data.name },
            });

            this.logger.log(`[Update Category] Category updated: ${updated.id} - ${updated.name}`);
            return updated;
        });
    }

    async deleteCategory(id: string) {
        return this.db.$transaction(async (tx) => {
            const existing = await tx.category.findUnique({
                where: { id },
            });

            if (!existing) {
                this.logger.warn(`Attempted to delete non-existent category: ${id}`);
                throw new NotFoundException(`Category with ID ${id} not found`);
            }

            await tx.category.delete({
                where: { id },
            });

            this.logger.log(`Category deleted: ${id}`);
            return { message: 'Category deleted successfully' };
        });
    }
}
