import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Vehiculo } from './vehiculo.entity';
import { epochMs } from '../common/epoch.transformer';

/**
 * Etiqueta de mantenimiento (pegatina) de un vehículo: se genera tras un
 * cambio de aceite y filtros, indicando el próximo cambio por kilometraje.
 */
@Entity('etiquetas_mantenimiento')
export class EtiquetaMantenimiento {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Vehiculo, { nullable: false })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Column({ type: 'integer', transformer: epochMs })
  fecha: Date;

  @Column({ type: 'float', default: 0 })
  kilometraje: number;

  /** Kilometraje del próximo cambio. */
  @Column({ name: 'proximo_km', type: 'float', default: 0 })
  proximoKm: number;

  @Column({ name: 'aceite_marca', type: 'varchar', length: 100, nullable: true })
  aceiteMarca?: string | null;

  /** Kilometraje al que se cambió cada filtro. */
  @Column({ name: 'filtro_aceite', type: 'float', default: 0 })
  filtroAceite: number;

  @Column({ name: 'filtro_aire', type: 'float', default: 0 })
  filtroAire: number;

  @Column({ name: 'filtro_gasoil', type: 'float', default: 0 })
  filtroGasoil: number;
}
