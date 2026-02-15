export class ActualizarTareaDto {
  titulo?: string;
  descripcion?: string;
  story_points?: number;
  fecha_entrega?: string;
  url?: string;
  archivo?: string;
  estado?: 'PENDIENTE' | 'EN_PROGRESO' | 'EN_REVISION' | 'COMPLETADO';
}
