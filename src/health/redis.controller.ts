// src/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Controller('health')
export class HealthController {
    constructor(private readonly redis: RedisService) {}
    @Get('redis')
    async redisHealth() {
        const pong = await this.redis.ping();
        return { status: pong === 'PONG' ? 'up' : 'down' };
    }
}
