import { Injectable, Inject, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class BdService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  onModuleInit() {
    this.pool = new Pool({
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'todo_user',
      password: process.env.DB_PASS ?? '12345',
      database: process.env.DB_NAME ?? 'todo_bd',
      max: 10,
    });
  }

  async query(text: string, params?: any[]) {
    const client = await this.pool.connect();
    try {
      return await client.query(text, params);
    } finally {
      client.release();
    }
  }

  async onModuleDestroy() {
    try {
      await this.pool?.end();
    } catch (err) {
    }
  }
}