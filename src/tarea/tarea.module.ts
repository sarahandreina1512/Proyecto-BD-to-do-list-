import { Module } from '@nestjs/common';
import { TareaController } from './tarea.controller';
import { TareaService } from './tarea.service';
import { BdModule } from '../bd/bd.module';

@Module({
  imports: [BdModule],
  controllers: [TareaController],
  providers: [TareaService],
})
export class TareaModule {}
