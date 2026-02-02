import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common'; 
import { UsuarioService } from './usuario.service';

@Controller('usuario')
export class UsuarioController {
    constructor(private readonly usuarioService: UsuarioService) {}
    @Post()
    crear(@Body() body: any) {
        return this.usuarioService.crear(body);
    }

    @Get()
    listar() {
        return this.usuarioService.listar();
    }

    @Put(':id')
    actualizar(@Param('id') id: string, @Body() body: any) {
        return this.usuarioService.actualizar(Number(id), body);
    }

    @Delete(':id')
    eliminar(@Param('id') id: string) {
        return this.usuarioService.eliminar(Number(id));
    }
}