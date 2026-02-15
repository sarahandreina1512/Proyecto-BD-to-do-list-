import { Controller, Post, Body, UseGuards, Get, Req, Query, Param, Put, BadRequestException,} from '@nestjs/common';
import { ComentarioService } from './comentario.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActualizarComentarioDto } from './dto/actualizar-comentario.dto';
import { CrearComentarioDto } from './dto/crear-comentario.dto';

@Controller('comentario')
export class ComentarioController {
  constructor(private readonly comentarioService: ComentarioService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  crear(@Body() body: CrearComentarioDto, @Req() req: any) {
    const user = req.user;

    // ID del usuario del token
    const userIdFromToken = user?.userId || user;
    const usuarioId = Number(userIdFromToken);

    if (isNaN(usuarioId) || usuarioId <= 0) {
      throw new BadRequestException('ID de usuario invalido');
    }

    return this.comentarioService.crear(body, usuarioId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  listar(@Query('tareaId') tareaId?: string) {
    if (tareaId) {
      return this.comentarioService.listarPorTarea(tareaId);
    }
    return this.comentarioService.listar();
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  actualizar(@Param('id') id: string, @Body() body: ActualizarComentarioDto, @Req() req: any) {
    const user = req.user;
    const userIdFromToken = user?.userId || user;
    const usuarioId = Number(userIdFromToken);

    if (isNaN(usuarioId) || usuarioId <= 0) {
      throw new BadRequestException('ID de usuario invalido');
    }

    return this.comentarioService.actualizar(id, body.contenido, usuarioId);
  }
}
