// src/redis/redis.module.ts
import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';

export const REDIS = Symbol('REDIS');

@Global()
@Module({
    providers: [
        {
            provide: REDIS,
            useFactory: () => {
                const client = new Redis({
                    host: process.env.REDIS_HOST ?? 'localhost',
                    port: Number(process.env.REDIS_PORT ?? 6379),
                    password: process.env.REDIS_PASSWORD || undefined,
                    db: Number(process.env.REDIS_DB ?? 0),
                    lazyConnect: true,
                    maxRetriesPerRequest: null,
                    enableReadyCheck: true
                });
                client.on('error', (e) => console.error('[Redis] error:', e));
                client.on('ready', () => console.log('[Redis] ready'));
                client.connect?.();
                return client;
            }
        }
    ],
    exports: [REDIS]
})
export class RedisModule {}
