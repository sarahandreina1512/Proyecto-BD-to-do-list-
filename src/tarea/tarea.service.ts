import { Injectable, BadRequestException } from '@nestjs/common';
import { BdService } from '../bd/bd.service';
import { CrearTareaDto } from './dto/crear-tarea.dto';
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto';

@Injectable()
export class TareaService {
  constructor(private readonly bd: BdService) {}

  async crear(body: CrearTareaDto, creadorId: number) {
    const {
      titulo,
      descripcion,
      story_points,
      fecha_entrega,
      url,
      archivo,
      usuarios_asignados,
    } = body;

    const creadorIdNum = Number(creadorId);

    if (!titulo) throw new BadRequestException('El titulo es obligatorio');
    if (story_points !== undefined && story_points< 0)
      throw new BadRequestException('Story points inválidos');
    if (!usuarios_asignados || usuarios_asignados.length === 0)
      throw new BadRequestException('Debe asignar un usuario a la tarea');

    const sql = `
      INSERT INTO tarea (titulo, descripcion, story_points, fecha_entrega, url, archivo, usuario_creador_id, estado)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDIENTE')
      RETURNING id;
    `;

    const params = [
      titulo,
      descripcion ?? null,
      story_points ?? null,
      fecha_entrega ?? null,
      url ?? null,
      archivo ?? null,
      creadorIdNum,
    ];

    const result = await this.bd.query(sql, params);
    const tareaid = result.rows[0].id;

    for (const usuarioid of usuarios_asignados) {
      await this.bd.query(
        `INSERT INTO usuario_tarea (usuario_id, tarea_id) VALUES ($1, $2)`,
        [usuarioid, tareaid],
      );
    }
    return {
      message: 'Tarea creada exitosamente',
      tareaid,
      usuarios_asignados,
    };
  }

  async listar(usuario?: string, estado?: string) {
    let sql = `
    SELECT
    t.id, t.titulo, t.descripcion, t.story_points, t.fecha_entrega, t.url, t.archivo, t.estado, t.usuario_creador_id,
    COALESCE(
      json_agg(
        json_build_object(
          'id', u.id,
          'nombre', u.nombre,
          'email', u.email
        )
      ) FILTER (WHERE u.id IS NOT NULL),
      '[]') AS usuarios_asignados
    FROM tarea t
    LEFT JOIN usuario_tarea ut ON t.id = ut.tarea_id
    LEFT JOIN usuario u ON ut.usuario_id = u.id
    WHERE 1=1
    `;
    const params: any[] = [];

    if (usuario) {
      params.push(usuario);
      sql += ` AND t.id IN (
      SELECT tarea_id FROM usuario_tarea WHERE usuario_id = $${params.length})`;
    }

    if (estado) {
      params.push(estado);
      sql += ` AND t.estado = $${params.length}`;
    }

    sql += ` 
        GROUP BY t.id 
        ORDER BY t.id`;

    const result = await this.bd.query(sql, params);
    return result.rows;
  }

  async actualizar(id: string, body: ActualizarTareaDto) {
    const camposPermitidos = [
      'titulo',
      'descripcion',
      'story_points',
      'fecha_entrega',
      'url',
      'archivo',
      'estado',
    ];

    // Validar story_points si se está actualizando
    if (body.story_points !== undefined && body.story_points < 0) {
      throw new BadRequestException('Story points inválidos');
    }

    // Validar estado si se está actualizando
    if (body.estado !== undefined) {
      const estadosValidos = [
        'PENDIENTE',
        'EN_PROGRESO',
        'EN_REVISION',
        'COMPLETADO',
      ];
      if (!estadosValidos.includes(body.estado)) {
        throw new BadRequestException(
          `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}`,
        );
      }
    }

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    for (const campo of camposPermitidos) {
      if (body[campo] !== undefined) {
        updates.push(`${campo} = $${paramIndex}`);
        params.push(body[campo]);
        paramIndex++;
      }
    }

    if (updates.length === 0) {
      throw new BadRequestException('No hay campos para actualizar');
    }

    params.push(id);
    const sql = `UPDATE tarea SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

    const result = await this.bd.query(sql, params);
    return { message: 'Tarea actualizada', tarea: result.rows[0] };
  }

  async asociarCategoria(tareaId: string, categoriaId: number) {
    const sql = `INSERT INTO tarea_categoria (tarea_id, categoria_id) VALUES ($1, $2)`;
    await this.bd.query(sql, [tareaId, categoriaId]);
    return { message: 'Categoría asociada' };
  }

  async listarCategoriasNoAsociadas(tareaId: string) {
    const sql = `
      SELECT * FROM categoria 
      WHERE id NOT IN (
        SELECT categoria_id FROM tarea_categoria WHERE tarea_id = $1
      )
    `;
    const result = await this.bd.query(sql, [tareaId]);
    return result.rows;
  }
  async obtenerDetalles(id: string) {
    const sql = `
    SELECT t.*,
      (SELECT json_agg(json_build_object('id', u.id, 'nombre', u.nombre, 'email', u.email))
       FROM usuario_tarea ut
       JOIN usuario u ON ut.usuario_id = u.id
       WHERE ut.tarea_id = t.id) AS usuarios_asignados,
      (SELECT json_agg(json_build_object('id', c.id, 'contenido', c.contenido, 'fecha', c.fecha_comentario, 'usuario_id', c.usuario_id))
       FROM comentario c
       WHERE c.tarea_id = t.id) AS comentarios,
      (SELECT json_agg(json_build_object('id', cat.id, 'nombre', cat.nombre, 'descripcion', cat.descripcion, 'color', cat.color))
       FROM tarea_categoria tc
       JOIN categoria cat ON tc.categoria_id = cat.id
       WHERE tc.tarea_id = t.id) AS categorias
    FROM tarea t
    WHERE t.id = $1
  `;

    const result = await this.bd.query(sql, [id]);
    return result.rows[0];
  }
}
