import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class TareaService {
  constructor(@Inject('PG_POOL') private readonly pool: Pool) {}

  async create(payload: {
    titulo: string;
    descripcion?: string;
    categoria_id?: number;
    usuario_id?: number;
    done?: boolean;
  }) {
    const r = await this.pool.query(
      `INSERT INTO tarea (titulo, descripcion, categoria_id, usuario_id, done)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [payload.titulo, payload.descripcion ?? null, payload.categoria_id ?? null, payload.usuario_id ?? null, payload.done ?? false],
    );
    return r.rows[0];
  }

  async findAll() {
    const r = await this.pool.query('SELECT * FROM tarea ORDER BY id');
    return r.rows;
  }

  async findOne(id: number) {
    const r = await this.pool.query('SELECT * FROM tarea WHERE id = $1', [id]);
    if (!r.rows.length) throw new NotFoundException('Tarea no encontrada');
    return r.rows[0];
  }

  async update(id: number, changes: Partial<any>) {
    // ejemplo simple; adapta campos según tu esquema
    const r = await this.pool.query(
      `UPDATE tarea SET
         titulo = COALESCE($1, titulo),
         descripcion = COALESCE($2, descripcion),
         done = COALESCE($3, done)
       WHERE id = $4 RETURNING *`,
      [changes.titulo ?? null, changes.descripcion ?? null, changes.done ?? null, id],
    );
    if (!r.rows.length) throw new NotFoundException('Tarea no encontrada');
    return r.rows[0];
  }

  async remove(id: number) {
    const r = await this.pool.query('DELETE FROM tarea WHERE id = $1 RETURNING *', [id]);
    if (!r.rows.length) throw new NotFoundException('Tarea no encontrada');
    return r.rows[0];
  }
}