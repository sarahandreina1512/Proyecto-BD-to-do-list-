import { Injectable, BadRequestException } from '@nestjs/common';
import { BdService } from '../bd/bd.service';
import { CrearCategoriaDto } from './dto/crear-categoria.dto';

@Injectable()
export class CategoriaService {
  constructor(private readonly bd: BdService) {}

    async crear(body: CrearCategoriaDto) {
        const { nombre, descripcion, color } = body;
     
        if (!nombre) throw new BadRequestException('El nombre es obligatorio');
        if (!descripcion) throw new BadRequestException('La descripcion es obligatorio');
    
        const sql = 
        ` INSERT INTO categoria (nombre, descripcion, color )
          VALUES ($1, $2, $3)
          RETURNING id, nombre, descripcion, color;
         `;
      
        const resultado = await this.bd.query(sql, [nombre, descripcion, color]);
        return resultado.rows[0];
    }  

    async asociarCategoria(tareaId: string, categoriaId: number) {
        //verificar si esta asociada
        const checkSql = `
         SELECT * FROM tarea_categoria
         WHERE tarea_id = $1 AND categoria_id = $2
        `;
        const checkResult = await this.bd.query(checkSql, [tareaId, categoriaId]);
        if (checkResult.rows.length > 0) {
            throw new BadRequestException('La categoria ya esta asociad a esta tarea');
        }
        // asociar
        const sql = `INSERT INTO tarea_categoria (tarea_id, categoria_id) VALUES ($1, $2)`;
        await this.bd.query(sql, [tareaId, categoriaId]);

        return { message: 'Categoria asociada' };

    }
    async listarNoAsociadas(tareaId: string) {
        const sql = `
        SELECT * FROM categoria
        WHERE ID NOT IN (
            SELECT categoria_id FROM tarea_categoria WHERE tarea_id = $1
        )
        `;

        const result = await this.bd.query(sql, [tareaId]);
        return result.rows;
    }
    async eliminar(id: string) {
        const sql = 'DELETE FROM categoria WHERE id = $1';
        const result = await this.bd.query(sql, [id]);

        if (result.rowCount === 0) {
            throw new BadRequestException('categoria no encontrada');
        }
        return { message: 'Categoria eliminada (CASCADE)' };
    }

}
