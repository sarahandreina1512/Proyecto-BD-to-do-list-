import { Controller, Post, Body, UseGuards, Get, Req, Query, Param, Put, BadRequestException,} from '@nestjs/common';
import { TareaService } from './tarea.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CrearTareaDto } from './dto/crear-tarea.dto';
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto';
import { AsociarCategoriaDto } from './dto/asociar-categoria.dto';

@Controller('tarea')
export class TareaController {
  constructor(private readonly tareasService: TareaService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  crear(@Body() body: CrearTareaDto, @Req() req: any) {
    const user = req.user;

    // Obtener el ID del token
    const userIdFromToken = user?.userId || user;

    // Convertir a número explícitamente
    const creadorId = Number(userIdFromToken);

    if (isNaN(creadorId) || creadorId <= 0) {
      throw new BadRequestException('ID de usuario inválido');
    }

    return this.tareasService.crear(body, creadorId);
  }

  @Get()
  listar(@Query('usuario') usuario: string, @Query('estado') estado: string) {
    return this.tareasService.listar(usuario, estado);
  }

  // obtener detalles (GET /tarea/:id)
  @Get(':id')
  obtenerDetalles(@Param('id') id: string) {
    return this.tareasService.obtenerDetalles(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  actualizar(@Param('id') id: string, @Body() body: ActualizarTareaDto) {
    return this.tareasService.actualizar(id, body);
  }

  // Asociar categoría a una tarea
  @UseGuards(JwtAuthGuard)
  @Post(':id/categorias')
  asociarCategoria(@Param('id') tareaId: string, @Body() body: AsociarCategoriaDto) {
    return this.tareasService.asociarCategoria(tareaId, body.categoriaId);
  }

  // Listar categorías no asociadas
  @UseGuards(JwtAuthGuard)
  @Get(':id/categorias/no-asociadas')
  listarCategoriasNoAsociadas(@Param('id') tareaId: string) {
    return this.tareasService.listarCategoriasNoAsociadas(tareaId);
  }
}
