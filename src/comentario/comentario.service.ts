import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class ComentarioService {
  constructor(@Inject('PG_POOL') private readonly pool: Pool) {}

  async create(payload: { texto: string; tarea_id: number; usuario_id?: number }) {
    const r = await this.pool.query(
      'INSERT INTO comentario (texto, tarea_id, usuario_id) VALUES ($1,$2,$3) RETURNING *',
      [payload.texto, payload.tarea_id, payload.usuario_id ?? null],
    );
    return r.rows[0];
  }

  async findAllByTarea(tareaId: number) {
    const r = await this.pool.query('SELECT * FROM comentario WHERE tarea_id = $1 ORDER BY id', [tareaId]);
    return r.rows;
  }

  async findOne(id: number) {
    const r = await this.pool.query('SELECT * FROM comentario WHERE id = $1', [id]);
    if (!r.rows.length) throw new NotFoundException('Comentario no encontrado');
    return r.rows[0];
  }

  async remove(id: number) {
    const r = await this.pool.query('DELETE FROM comentario WHERE id = $1 RETURNING *', [id]);
    if (!r.rows.length) throw new NotFoundException('Comentario no encontrado');
    return r.rows[0];
  }
}