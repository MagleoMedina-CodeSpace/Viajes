import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Chofer } from './chofer.entity';
import { epochMs } from '../common/epoch.transformer';

/**
 * Concepto manual del resumen de nómina:
 * - tipo 'extra': gasto extra global (sin chofer) que suma al total de la nómina.
 * - tipo 'descuento': descuento de un chofer que resta de su pago.
 */
@Entity('nomina_conceptos')
export class NominaConcepto {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Chofer, { nullable: true })
  @JoinColumn({ name: 'chofer_id' })
  chofer: Chofer | null;

  @Column({ type: 'integer', transformer: epochMs })
  fecha: Date;

  @Column({ type: 'varchar', length: 20, default: 'extra' })
  tipo: string;

  @Column({ type: 'varchar', length: 200, default: '' })
  descripcion: string;

  @Column({ name: 'monto_usd', type: 'float', default: 0 })
  montoUsd: number;
}
