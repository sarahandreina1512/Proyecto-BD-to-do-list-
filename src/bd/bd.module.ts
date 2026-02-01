// src/bd/bd.module.ts
import { Global, Module } from '@nestjs/common';
import { Pool } from 'pg';
import { BdService } from './bd.service';

const poolProvider = {
  provide: 'PG_POOL',
  useFactory: async () => {
    const pool = new Pool({
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'todo_user',  
      password: process.env.DB_PASS ?? '12345',
      database: process.env.DB_NAME ?? 'todo_bd',
      max: 10,
    });

    try {
      await pool.query('SELECT 1');
      console.log('Conectado a la bd');
    } catch (err) {
      console.error('No se conecto', err);
      try {
        await pool.end();
      } catch (e) {
      }
      throw err;
    }

    return pool;
  },
};

@Global()
@Module({
  providers: [BdService, poolProvider],
  exports: [BdService, poolProvider],
})
export class BdModule {}