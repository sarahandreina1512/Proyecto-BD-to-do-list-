import { Controller, Post, Body, UseGuards, Get, Delete, Param, BadRequestException,} from '@nestjs/common';
import { CategoriaService } from './categoria.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CrearCategoriaDto } from './dto/crear-categoria.dto';
import { AsociarCategoriaDto } from './dto/asociar-categoria.dto';

@Controller('categoria')
export class CategoriaController {
    constructor(private readonly categoriaService: CategoriaService) { }
    @UseGuards(JwtAuthGuard)
    @Post()
    crear(@Body() body: CrearCategoriaDto) {
        return this.categoriaService.crear(body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('asociar')
    asociarCategoria(@Body() body: AsociarCategoriaDto) {
        const { tareaId, categoriaId } = body;

        if (!tareaId || !categoriaId) {
            throw new BadRequestException('tareaId y categoriaId son obligatorios');
        }

        return this.categoriaService.asociarCategoria(tareaId, categoriaId);
    }

    @UseGuards(JwtAuthGuard)
    @Get('no-asociadas/:tareaId')
    listarNoAsociadas(@Param('tareaId') tareaId: string) {
        return this.categoriaService.listarNoAsociadas(tareaId);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    eliminar(@Param('id') id: string) {
        return this.categoriaService.eliminar(id);
    }
}
