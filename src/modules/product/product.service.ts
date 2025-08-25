import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { DbService } from 'src/database/prisma.service';
import { GetProductsDto } from './dto/getProduct.dto';
import { CreateProductDto } from './dto/createProduct.dto';

@Injectable()
export class ProductService {

    constructor(
        @Inject(WINSTON_MODULE_NEST_PROVIDER)
        private readonly logger: LoggerService,
        private readonly db: DbService,
    ) { }

    async getProduct(params: GetProductsDto) {
        return this.db.$transaction(async (tx) => {

        })
    }

    async createProduct(req: CreateProductDto, imageUrls: string[]) {
        return this.db.$transaction(async (tx) => {

        })
    }

    async updateProduct() {

    }

    async deleteProduct(id: string) {

    }

}
