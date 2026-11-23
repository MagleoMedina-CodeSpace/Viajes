import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Servicio } from './servicio.entity';

/** Gasto varios de un servicio, en Bs: control interno, no resta de Abonos. */
@Entity('gastos_servicio')
export class GastoServicio {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Servicio, (servicio) => servicio.gastos, { nullable: false })
  @JoinColumn({ name: 'servicio_id' })
  servicio: Servicio;

  @Column({ type: 'float' })
  monto: number;

  @Column({ length: 200, nullable: true })
  descripcion: string;
}
