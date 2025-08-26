// src/redis/redis.service.ts
import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS } from './redis.module';

@Injectable()
export class RedisService implements OnApplicationShutdown {
    constructor(@Inject(REDIS) private readonly redis: Redis) {}

    setJSON(key: string, value: unknown, ttlSeconds?: number) {
        const v = JSON.stringify(value);
        return ttlSeconds ? this.redis.set(key, v, 'EX', ttlSeconds) : this.redis.set(key, v);
    }
    async getJSON<T = unknown>(key: string): Promise<T | null> {
        const raw = await this.redis.get(key);
        return raw ? (JSON.parse(raw) as T) : null;
    }
    del(key: string | string[]) {
        return this.redis.del(key as any);
    }
    ping() {
        return this.redis.ping();
    }
    onApplicationShutdown() {
        this.redis.quit();
    }
}
