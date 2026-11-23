import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Empresa } from './empresa.entity';
import { GastoServicio } from './gasto-servicio.entity';
import { epochMs } from '../common/epoch.transformer';

/**
 * Servicio prestado a una empresa (sin vehículo): fecha de realización,
 * descripción y monto en $. Suma a la deuda de Abonos; sus gastos varios
 * (en Bs) son control interno y no se descuentan de la deuda.
 */
@Entity('servicios')
export class Servicio {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Empresa, { nullable: true })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa | null;

  @Column({ type: 'integer', transformer: epochMs })
  fecha: Date;

  @Column({ type: 'varchar', length: 200, default: '' })
  descripcion: string;

  @Column({ name: 'monto_usd', type: 'float', default: 0 })
  montoUsd: number;

  /** Tasa usada para el control interno de los gastos en Bs. */
  @Column({ type: 'float', default: 0 })
  tasa: number;

  @OneToMany(() => GastoServicio, (g) => g.servicio)
  gastos: GastoServicio[];
}
