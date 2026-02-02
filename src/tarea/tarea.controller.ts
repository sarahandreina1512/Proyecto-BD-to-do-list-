import { Controller, Post, Body, UseGuards, Get, Req, Query } from '@nestjs/common';
import { TareaService } from './tarea.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tarea')
export class TareaController {
    constructor(private readonly tareasService: TareaService) {} 
    @UseGuards(JwtAuthGuard) 
    @Post() 
    crear(@Body() body: any, @Req() req: any) { 
        const creadorId = req.user.userId;
        return this.tareasService.crear(body, creadorId);
    }
    @Get() 
    listar(
        @Query('usuario') usuario: string,
        @Query('estado') estado: string
    ) {
    return this.tareasService.listar(usuario, estado);
}

}
