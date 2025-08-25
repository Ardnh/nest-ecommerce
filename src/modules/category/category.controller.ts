import {
    Controller,
    Delete,
    Get,
    Post,
    Put,
    UseGuards,
    Body,
    Param,
    Query,
    ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';
import { CategoryService } from './category.service';
import { UpdateCategoryDto } from './dto/updateCategory.dto';
import { GetCategoriesDto } from './dto/getCategory.dto';

@Controller('category')
@UseGuards(JwtAuthGuard)
export class CategoryController {
    constructor(private readonly categoryService: CategoryService) { }

    @Get('/')
    async getCategory(@Query() query: GetCategoriesDto) {
        return this.categoryService.getCategories(query);
    }

    @Post('/')
    async createCategory(@Body('name') name: string) {
        return this.categoryService.createCategory(name);
    }

    @Put('/')
    async updateCategory(@Body() data: UpdateCategoryDto) {
        return this.categoryService.updateCategory(data);
    }

    @Delete('/:id')
    async deleteCategory(@Param('id', new ParseUUIDPipe()) id: string) {
        return this.categoryService.deleteCategory(id);
    }
}
