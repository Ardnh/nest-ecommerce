// src/prisma/prisma.service.ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
// import { PrismaClient } from 'generated/prisma';

@Injectable()
export class DbService extends PrismaClient implements OnModuleInit, OnModuleDestroy {

    constructor() {
        super()
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
