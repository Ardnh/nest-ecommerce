import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import { winstonLoggerConfig } from './config/winston.config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        logger: WinstonModule.createLogger(winstonLoggerConfig),
    });
    app.setGlobalPrefix('api')
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,             // hapus field yang tidak didefinisikan di DTO
            forbidNonWhitelisted: true,  // lempar error jika ada field asing
            transform: true,             // otomatis ubah tipe (string -> number, dll)
        }),
    );
    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
