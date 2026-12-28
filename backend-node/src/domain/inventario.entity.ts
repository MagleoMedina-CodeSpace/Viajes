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

  @Column({ type: 'boolean', default: false })
  retrovisor: boolean;

  @Column({ name: 'retrovisor_obs', type: 'varchar', length: 300, nullable: true })
  retrovisorObs?: string | null;

  @Column({ name: 'caja_herramientas', type: 'boolean', default: false })
  cajaHerramientas: boolean;

  @Column({ name: 'caja_herramientas_obs', type: 'varchar', length: 300, nullable: true })
  cajaHerramientasObs?: string | null;

  @Column({ name: 'luces_direccionales', type: 'boolean', default: false })
  lucesDireccionales: boolean;

  @Column({ name: 'luces_direccionales_obs', type: 'varchar', length: 300, nullable: true })
  lucesDireccionalesObs?: string | null;

  @Column({ type: 'boolean', default: false })
  faros: boolean;

  @Column({ name: 'faros_obs', type: 'varchar', length: 300, nullable: true })
  farosObs?: string | null;

  @Column({ name: 'luces_traseras', type: 'boolean', default: false })
  lucesTraseras: boolean;

  @Column({ name: 'luces_traseras_obs', type: 'varchar', length: 300, nullable: true })
  lucesTraserasObs?: string | null;

  @Column({ name: 'aceite_fecha', type: 'integer', nullable: true, transformer: epochMs })
  aceiteFecha?: Date | null;

  @Column({ name: 'aceite_obs', type: 'varchar', length: 300, nullable: true })
  aceiteObs?: string | null;

  @Column({ name: 'filtro_fecha', type: 'integer', nullable: true, transformer: epochMs })
  filtroFecha?: Date | null;

  @Column({ name: 'filtro_obs', type: 'varchar', length: 300, nullable: true })
  filtroObs?: string | null;

  // Ítems Sí/No de mantenimiento, cada uno con su observación.
  @Column({ name: 'cinta_amarre', type: 'boolean', default: false })
  cintaAmarre: boolean;

  @Column({ name: 'cinta_amarre_obs', type: 'varchar', length: 300, nullable: true })
  cintaAmarreObs?: string | null;

  @Column({ name: 'caucho_repuesto', type: 'boolean', default: false })
  cauchoRepuesto: boolean;

  @Column({ name: 'caucho_repuesto_obs', type: 'varchar', length: 300, nullable: true })
  cauchoRepuestoObs?: string | null;

  @Column({ name: 'palanca_rueda', type: 'boolean', default: false })
  palancaRueda: boolean;

  @Column({ name: 'palanca_rueda_obs', type: 'varchar', length: 300, nullable: true })
  palancaRuedaObs?: string | null;

  @Column({ name: 'luces_laterales', type: 'boolean', default: false })
  lucesLaterales: boolean;

  @Column({ name: 'luces_laterales_obs', type: 'varchar', length: 300, nullable: true })
  lucesLateralesObs?: string | null;

  @Column({ type: 'boolean', default: false })
  reproductor: boolean;

  @Column({ name: 'reproductor_obs', type: 'varchar', length: 300, nullable: true })
  reproductorObs?: string | null;

  @Column({ name: 'luces_internas', type: 'boolean', default: false })
  lucesInternas: boolean;

  @Column({ name: 'luces_internas_obs', type: 'varchar', length: 300, nullable: true })
  lucesInternasObs?: string | null;

  @Column({ type: 'boolean', default: false })
  manillas: boolean;

  @Column({ name: 'manillas_obs', type: 'varchar', length: 300, nullable: true })
  manillasObs?: string | null;

  @Column({ type: 'boolean', default: false })
  elevavidrios: boolean;

  @Column({ name: 'elevavidrios_obs', type: 'varchar', length: 300, nullable: true })
  elevavidriosObs?: string | null;

  @Column({ name: 'trampa_agua', type: 'boolean', default: false })
  trampaAgua: boolean;

  @Column({ name: 'trampa_agua_obs', type: 'varchar', length: 300, nullable: true })
  trampaAguaObs?: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  observaciones?: string | null;

  @OneToMany(() => InventarioCampo, (campo) => campo.inventario)
  campos: InventarioCampo[];
}
