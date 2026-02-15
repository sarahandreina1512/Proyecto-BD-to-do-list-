export class CrearTareaDto {
  titulo: string;
  descripcion?: string;
  story_points?: number;
  fecha_entrega?: string;
  url?: string;
  archivo?: string;
  usuarios_asignados: number[];
}