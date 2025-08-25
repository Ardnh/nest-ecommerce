import { Body, Controller, Get, Post, Query, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { GetProductsDto } from './dto/getProduct.dto';
import { ProductService } from './product.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { CreateProductDto } from './dto/createProduct.dto';
import { diskStorage } from 'multer';

@Controller('product')
export class ProductController {

    constructor(
        private readonly productService: ProductService
    ) { }

    @Get("/")
    async getProduct(@Query() params: GetProductsDto) {
        return this.productService.getProduct(params)
    }

    @Post()
    @UseInterceptors(
        FilesInterceptor('images', 5, {
            storage: diskStorage({
                destination: './uploads/products',
                filename: (req, file, cb) => {
                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                    const ext = extname(file.originalname);
                    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
                },
            }),
        }),
    )
    async createProduct(@Body() dto: CreateProductDto, @UploadedFiles() files: Express.Multer.File[]) {
        const imageUrls = files.map(file => `/uploads/products/${file.filename}`);
        return this.productService.createProduct(dto, imageUrls);
    }

}
