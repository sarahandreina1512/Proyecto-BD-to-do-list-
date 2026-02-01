import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class CategoriaService {
  constructor(@Inject('PG_POOL') private readonly pool: Pool) {}

  async create(payload: { nombre: string }) {
    const r = await this.pool.query(
      'INSERT INTO categoria (nombre) VALUES ($1) RETURNING *',
      [payload.nombre],
    );
    return r.rows[0];
  }

  async findAll() {
    const r = await this.pool.query('SELECT * FROM categoria ORDER BY id');
    return r.rows;
  }

  async findOne(id: number) {
    const r = await this.pool.query('SELECT * FROM categoria WHERE id = $1', [id]);
    if (!r.rows.length) throw new NotFoundException('Categoría no encontrada');
    return r.rows[0];
  }

  async update(id: number, changes: Partial<{ nombre: string }>) {
    const r = await this.pool.query(
      'UPDATE categoria SET nombre = COALESCE($1, nombre) WHERE id = $2 RETURNING *',
      [changes.nombre ?? null, id],
    );
    if (!r.rows.length) throw new NotFoundException('Categoría no encontrada');
    return r.rows[0];
  }

  async remove(id: number) {
    const r = await this.pool.query('DELETE FROM categoria WHERE id = $1 RETURNING *', [id]);
    if (!r.rows.length) throw new NotFoundException('Categoría no encontrada');
    return r.rows[0];
  }
}