import { Injectable, BadRequestException } from '@nestjs/common';
import { BdService } from '../bd/bd.service';
import { CrearComentarioDto } from './dto/crear-comentario.dto';

@Injectable()
export class ComentarioService {
  constructor(private readonly bd: BdService) {}

  async crear(body: CrearComentarioDto, usuarioId: number) {
    const { tareaId, contenido } = body;

    if (!tareaId)
      throw new BadRequestException('El ID de tarea es obligatorio');
    if (!contenido || contenido.trim() === '') {
      throw new BadRequestException(
        'El contenido del comentario es obligatorio',
      );
    }
    const sql = `
      INSERT INTO comentario (contenido, fecha_comentario, usuario_id, tarea_id)
      VALUES ($1, NOW (), $2, $3)
      RETURNING id, contenido, fecha_comentario, usuario_id, tarea_id;
      `;

    const params = [contenido.trim(), usuarioId, tareaId];
    const result = await this.bd.query(sql, params);

    return {
      message: 'Comentario creado',
      comentario: result.rows[0],
    };
  }
  async listar() {
    const sql = `
        SELECT c.*, u.nombre as usuario_nombre, u.email as usuario_email
        FROM comentario c
        JOIN usuario u ON c.usuario_id = u.id
        ORDER BY c.fecha_comentario DESC
        `;
    const result = await this.bd.query(sql);
    return result.rows;
  }

  async listarPorTarea(tareaId: string) {
    const sql = `
      SELECT c.*, u.nombre as usuario_nombre, u.email as usuario_email
      FROM comentario c
      JOIN usuario u ON c.usuario_id = u.id
      WHERE c.tarea_id = $1
      ORDER BY c.fecha_comentario DESC
    `;

    const result = await this.bd.query(sql, [tareaId]);
    return result.rows;
  }

  async actualizar(id: string, contenido: string, usuarioId: number) {
    if (!contenido || contenido.trim() === '') {
      throw new BadRequestException(
        'El contenido del comentario es obligatorio',
      );
    }

    // Verifica existencia del comentario y que pertenece al usuario
    const checkSql = `
      SELECT id FROM comentario 
      WHERE id = $1 AND usuario_id = $2
    `;
    const checkResult = await this.bd.query(checkSql, [id, usuarioId]);

    if (checkResult.rows.length === 0) {
      throw new BadRequestException(
        'Comentario no encontrado o acceso restringido',
      );
    }

    const updateSql = `
      UPDATE comentario 
      SET contenido = $1
      WHERE id = $2
      RETURNING id, contenido, fecha_comentario, usuario_id, tarea_id;
    `;

    const result = await this.bd.query(updateSql, [contenido.trim(), id]);

    return {
      message: 'Comentario actualizado',
      comentario: result.rows[0],
    };
  }
}
