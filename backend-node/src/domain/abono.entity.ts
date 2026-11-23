import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Empresa } from './empresa.entity';
import { epochMs } from '../common/epoch.transformer';

/**
 * Abono en $ de una empresa: pago que descuenta de la deuda de los viajes
 * cuya fecha cae en el mismo intervalo. La empresa es opcional a nivel de
 * base para no romper filas historicas, pero la API la exige al registrar.
 * fecha vive en epoch ms, igual que viaje.entity.ts.
 */
@Entity('abonos')
export class Abono {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Empresa, { nullable: true })
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa | null;

  @Column({ type: 'integer', transformer: epochMs })
  fecha: Date;

  /** Referencia bancaria del pago (solo se muestra en pantalla). */
  @Column({ type: 'varchar', length: 100, default: '' })
  referencia: string;

  @Column({ name: 'monto_usd', type: 'float', default: 0 })
  montoUsd: number;
}
