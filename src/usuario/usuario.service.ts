import { Injectable, BadRequestException } from '@nestjs/common';
import { BdService } from '../bd/bd.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuarioService {
  constructor(private readonly bd: BdService) {}
 
  async crear(body: any) {
    const { nombre, email, password } = body;
 
    if (!nombre) throw new BadRequestException('El nombre es obligatorio');
    if (!email) throw new BadRequestException('El email es obligatorio');
    if (!password) throw new BadRequestException('El password es obligatorio');

    const hashed = await bcrypt.hash(password,10);
    const sql = 
    ` INSERT INTO usuario (nombre, email, password )
      VALUES ($1, $2, $3)
      RETURNING id, nombre, email;
     `;
  
    const resultado = await this.bd.query(sql, [nombre, email, hashed]);
    return resultado.rows[0];
  }
   
  async findByEmail(email: string) {
    const sql = 'SELECT * FROM usuario WHERE email = $1';
    const resultado = await this.bd.query(sql, [email]);
    return resultado.rows[0];
  }

  async listar() {
    const sql = 'SELECT id, nombre, email FROM usuario';
    const resultado = await this.bd.query(sql);
    return resultado.rows;
  }

  async actualizar(id:number, body:any) {
    const { nombre, email, password } = body;
    const hashed = password ? await bcrypt.hash(password,10) : null;
    const sql = 
    `UPDATE usuario
     SET nombre = COALESCE($1, nombre),
         email = COALESCE($2, email),
         password = COALESCE($3, password)
         WHERE id=$4
         RETURNING id, nombre, email;
    `;
    const parametros = [nombre ?? null, email ?? null, hashed, id];
    const resultado = await this.bd.query(sql, parametros);
    return resultado.rows[0];
  }

  async eliminar (id:number) {
    const sql ='DELETE FROM usuario WHERE id = $1 RETURNING id';
    const resultado = await this.bd.query(sql,[id]);
    return { eliminado: resultado.rows[0]?.id };
  }

}