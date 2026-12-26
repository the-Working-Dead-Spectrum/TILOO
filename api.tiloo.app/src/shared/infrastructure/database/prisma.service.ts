import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async onModuleInit() {
    try {
      await this.pool.connect();
      this.logger.log('Supabase/PostgreSQL connected');
    } catch (err) {
      this.logger.warn('Database not available - running in mock mode');
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  get client(): any {
    return this.pool;
  }

  get prisma(): any {
    return this.pool;
  }

  async query(text: string, params?: any[]): Promise<any> {
    return this.pool.query(text, params);
  }
}
