var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PrismaService_1;
import { Injectable, Logger } from '@nestjs/common';
import { Pool } from 'pg';
let PrismaService = PrismaService_1 = class PrismaService {
    logger = new Logger(PrismaService_1.name);
    pool;
    constructor() {
        this.pool = new Pool({
            connectionString: process.env.DATABASE_URL,
        });
    }
    async onModuleInit() {
        try {
            await this.pool.connect();
            this.logger.log('Database connected');
        }
        catch (err) {
            this.logger.warn('Database not available - running in mock mode');
        }
    }
    async onModuleDestroy() {
        await this.pool.end();
    }
    get client() {
        return this.pool;
    }
    get prisma() {
        return this.pool;
    }
    async query(text, params) {
        return this.pool.query(text, params);
    }
};
PrismaService = PrismaService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaService);
export { PrismaService };
//# sourceMappingURL=prisma.service.js.map