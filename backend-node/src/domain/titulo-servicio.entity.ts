import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Título de un servicio especial: se registra antes que los servicios. */
@Entity('titulo_servicio')
export class TituloServicio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  /** true = oculto del frontend, conservado para los servicios historicos. */
  @Column({ type: 'boolean', default: false })
  eliminado: boolean;
}
