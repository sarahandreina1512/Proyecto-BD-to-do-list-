import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuarioModule } from './usuario/usuario.module';
import { TareaModule } from './tarea/tarea.module';
import { ComentarioModule } from './comentario/comentario.module';
import { CategoriaModule } from './categoria/categoria.module';
import { BdModule } from './bd/bd.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [UsuarioModule, TareaModule, ComentarioModule, CategoriaModule, BdModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
