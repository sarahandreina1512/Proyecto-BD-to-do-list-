import { Injectable, BadRequestException } from '@nestjs/common';
import { BdService } from '../bd/bd.service';

@Injectable()
export class TareaService {
  constructor(private readonly bd: BdService) {}

  async crear(body: any, creadorId: number) {
    const { titulo, descripcion, story_points, fecha_entrega, url, archivo } = body;

    if (!titulo) throw new BadRequestException('El titulo es obligatorio');
    if (story_points < 0) throw new BadRequestException('Story points inválidos');

    const sql = `
      INSERT INTO tarea (titulo, descripcion, story_points, fecha_entrega, url, archivo, usuario_creador_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const params = [
      titulo,
      descripcion ?? null,
      story_points ?? null,
      fecha_entrega ?? null,
      url ?? null,
      archivo ?? null,
      creadorId
    ];

    const result = await this.bd.query(sql, params);
    return result.rows[0];
  }
  
  // Esta parte la empece pero no esta completa :)
  async listar(usuario?: string, estado?: string) {
    let sql = `SELECT * FROM tareas WHERE 1=1`;
    const params: any[] = [];

    if (usuario) {
      params.push(usuario);
      sql += ` AND asignado_id = $${params.length}`;
    }

    if (estado) {
      params.push(estado);
      sql += ` AND estado = $${params.length}`;
    }

    const result = await this.bd.query(sql, params);
    return result.rows;
}


}

