import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Vehiculo } from './vehiculo.entity';
import { InventarioCampo } from './inventario-campo.entity';
import { epochMs } from '../common/epoch.transformer';

/**
 * Inventario de un vehículo en una fecha. Los estados fijos son porcentajes
 * (0/25/50/75/100) y llevan su propia observación; los «posee» son Sí/No.
 */
@Entity('inventarios')
export class Inventario {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Vehiculo, { nullable: false })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Column({ type: 'integer', transformer: epochMs })
  fecha: Date;

  @Column({ type: 'float', nullable: true })
  kilometraje?: number;

  @Column({ name: 'cauchos_pct', type: 'integer', default: 0 })
  cauchosPct: number;

  @Column({ name: 'cauchos_obs', type: 'varchar', length: 300, nullable: true })
  cauchosObs?: string | null;

  @Column({ name: 'bateria_pct', type: 'integer', default: 0 })
  bateriaPct: number;

  @Column({ name: 'bateria_obs', type: 'varchar', length: 300, nullable: true })
  bateriaObs?: string | null;

  @Column({ name: 'luces_pct', type: 'integer', default: 0 })
  lucesPct: number;

  @Column({ name: 'luces_obs', type: 'varchar', length: 300, nullable: true })
  lucesObs?: string | null;

  @Column({ name: 'aire_pct', type: 'integer', default: 0 })
  airePct: number;

  @Column({ name: 'aire_obs', type: 'varchar', length: 300, nullable: true })
  aireObs?: string | null;

  @Column({ type: 'boolean', default: false })
  gato: boolean;

  @Column({ name: 'gato_obs', type: 'varchar', length: 300, nullable: true })
  gatoObs?: string | null;

  @Column({ type: 'boolean', default: false })
  triangulo: boolean;

  @Column({ name: 'triangulo_obs', type: 'varchar', length: 300, nullable: true })
  trianguloObs?: string | null;

  /** Papeles al día. */
  @Column({ type: 'boolean', default: false })
  papeles: boolean;

  @Column({ name: 'papeles_obs', type: 'varchar', length: 300, nullable: true })
  papelesObs?: string | null;

  @Column({ type: 'boolean', default: false })
  lona: boolean;

  @Column({ name: 'lona_obs', type: 'varchar', length: 300, nullable: true })
  lonaObs?: string | null;

  @Column({ type: 'boolean', default: false })
  extintor: boolean;

  @Column({ name: 'extintor_obs', type: 'varchar', length: 300, nullable: true })
  extintorObs?: string | null;

  @Column({ name: 'aceite_fecha', type: 'integer', nullable: true, transformer: epochMs })
  aceiteFecha?: Date | null;

  @Column({ name: 'aceite_obs', type: 'varchar', length: 300, nullable: true })
  aceiteObs?: string | null;

  @Column({ name: 'filtro_fecha', type: 'integer', nullable: true, transformer: epochMs })
  filtroFecha?: Date | null;

  @Column({ name: 'filtro_obs', type: 'varchar', length: 300, nullable: true })
  filtroObs?: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  observaciones?: string | null;

  @OneToMany(() => InventarioCampo, (campo) => campo.inventario)
  campos: InventarioCampo[];
}
