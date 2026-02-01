import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class UsuarioService {
  constructor(@Inject('PG_POOL') private readonly pool: Pool) {}

  async create(payload: { nombre: string; email: string }) {
    const r = await this.pool.query(
      'INSERT INTO usuario (nombre, email) VALUES ($1, $2) RETURNING *',
      [payload.nombre, payload.email],
    );
    return r.rows[0];
  }

  async findAll() {
    const r = await this.pool.query('SELECT * FROM usuario ORDER BY id');
    return r.rows;
  }

  async findOne(id: number) {
    const r = await this.pool.query('SELECT * FROM usuario WHERE id = $1', [id]);
    if (!r.rows.length) throw new NotFoundException('Usuario no encontrado');
    return r.rows[0];
  }

  async update(id: number, changes: Partial<{ nombre: string; email: string }>) {
    const r = await this.pool.query(
      `UPDATE usuario SET
         nombre = COALESCE($1, nombre),
         email = COALESCE($2, email)
       WHERE id = $3 RETURNING *`,
      [changes.nombre ?? null, changes.email ?? null, id],
    );
    if (!r.rows.length) throw new NotFoundException('Usuario no encontrado');
    return r.rows[0];
  }

  async remove(id: number) {
    const r = await this.pool.query('DELETE FROM usuario WHERE id = $1 RETURNING *', [id]);
    if (!r.rows.length) throw new NotFoundException('Usuario no encontrado');
    return r.rows[0];
  }
}