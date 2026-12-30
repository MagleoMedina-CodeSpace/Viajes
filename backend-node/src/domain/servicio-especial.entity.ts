import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Chofer } from './chofer.entity';
import { TituloServicio } from './titulo-servicio.entity';
import { Vehiculo } from './vehiculo.entity';
import { epochMs } from '../common/epoch.transformer';

/**
 * Servicio especial: independiente de los viajes. Los totales se calculan al
 * guardar (ver calcularTotales en servicios-especiales.builder.ts):
 * totalBsGastos = pagoChoferBs + gastoCombustibleBs + peajesBs;
 * totalUsdGastos = pagoContratadoUsd + totalBsGastos / tasa;
 * totalMenosGastos = pagoViajesUsd - totalUsdGastos.
 */
@Entity('servicios_especiales')
export class ServicioEspecial {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TituloServicio, { nullable: false })
  @JoinColumn({ name: 'titulo_servicio_id' })
  tituloServicio: TituloServicio;

  @Column({ type: 'integer', transformer: epochMs })
  fecha: Date;

  @ManyToOne(() => Vehiculo, { nullable: false })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @ManyToOne(() => Chofer, { nullable: false })
  @JoinColumn({ name: 'chofer_id' })
  chofer: Chofer;

  @Column({ type: 'float', default: 0 })
  tasa: number;

  @Column({ name: 'pago_contratado_usd', type: 'float', default: 0 })
  pagoContratadoUsd: number;

  @Column({ name: 'pago_chofer_bs', type: 'float', default: 0 })
  pagoChoferBs: number;

  /** Porcentaje (1-100) para calcular pagoChoferBs; 0 = pago manual. */
  @Column({ name: 'pago_chofer_porcentaje', type: 'float', default: 0 })
  pagoChoferPorcentaje: number;

  @Column({ type: 'float', default: 0 })
  litros: number;

  @Column({ name: 'gasto_combustible_bs', type: 'float', default: 0 })
  gastoCombustibleBs: number;

  @Column({ name: 'peajes_bs', type: 'float', default: 0 })
  peajesBs: number;

  @Column({ type: 'float', default: 0 })
  caleta: number;

  /** Precio del litro de gasoil en $ (para cálculo visual y nómina). */
  @Column({ name: 'precio_litro_gasoil', type: 'float', default: 0 })
  precioLitroGasoil: number;

  @Column({ name: 'pago_viajes_usd', type: 'float', default: 0 })
  pagoViajesUsd: number;

  @Column({ name: 'total_bs_gastos', type: 'float', default: 0 })
  totalBsGastos: number;

  @Column({ name: 'total_usd_gastos', type: 'float', default: 0 })
  totalUsdGastos: number;

  @Column({ name: 'total_menos_gastos', type: 'float', default: 0 })
  totalMenosGastos: number;
}
