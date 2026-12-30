import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
import { ServicioEspecial } from '../domain/servicio-especial.entity';
import { ServicioEspecialRepository } from '../repo/servicio-especial.repository';
import { TituloServicioRepository } from '../repo/titulo-servicio.repository';
import { VehiculoRepository } from '../repo/vehiculo.repository';
import { ChoferRepository } from '../repo/chofer.repository';
import { servicioEspecialJson } from '../common/serialize';
import { dateOnlyToMillis, round2 } from '../common/dates';
import { calcularTotales } from '../service/servicios-especiales.builder';
import { ApiException, ApiValidationException } from './api-exception';

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export class ServicioEspecialRequest {
  /** Obligatorios en POST; en PUT solo cambian si vienen. */
  @IsOptional()
  @IsInt({ message: 'El título del servicio es obligatorio' })
  tituloServicioId?: number;

  @IsOptional()
  @IsInt({ message: 'El vehículo es obligatorio' })
  vehiculoId?: number;

  @IsOptional()
  @IsInt({ message: 'El chofer es obligatorio' })
  choferId?: number;

  @IsString({ message: 'La fecha es obligatoria' })
  fecha: string;

  @IsOptional()
  @IsNumber({}, { message: 'La tasa debe ser numérica' })
  tasa?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El pago contratado debe ser numérico' })
  pagoContratadoUsd?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El pago al chofer debe ser numérico' })
  pagoChoferBs?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El porcentaje de pago chofer debe ser numérico' })
  pagoChoferPorcentaje?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Los litros deben ser numéricos' })
  litros?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El gasto de combustible debe ser numérico' })
  gastoCombustibleBs?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Los peajes deben ser numéricos' })
  peajesBs?: number;

  @IsOptional()
  @IsNumber({}, { message: 'La caleta debe ser numérica' })
  caleta?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El precio por litro de gasoil debe ser numérico' })
  precioLitroGasoil?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El pago de viajes debe ser numérico' })
  pagoViajesUsd?: number;
}

@Controller('api/servicios-especiales')
export class ServicioEspecialController {
  constructor(
    private readonly repo: ServicioEspecialRepository,
    private readonly titulos: TituloServicioRepository,
    private readonly vehiculos: VehiculoRepository,
    private readonly choferes: ChoferRepository,
  ) {}

  @Get()
  buscar(
    @Query('tituloId') tituloId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    const id = tituloId ? Number(tituloId) : null;
    return this.repo.buscar(id, desde, hasta).then((lista) => lista.map(servicioEspecialJson));
  }

  @Get(':id')
  async detalle(@Param('id', ParseIntPipe) id: number) {
    const servicio = await this.repo.findById(id);
    if (!servicio) throw new ApiException(404, 'Servicio especial no encontrado');
    return servicioEspecialJson(servicio);
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  async crear(@Body() req: ServicioEspecialRequest) {
    const campos: Record<string, string> = {};
    if (req.tituloServicioId == null) campos.tituloServicioId = 'El título del servicio es obligatorio';
    if (req.vehiculoId == null) campos.vehiculoId = 'El vehículo es obligatorio';
    if (req.choferId == null) campos.choferId = 'El chofer es obligatorio';
    if (Object.keys(campos).length) throw new ApiValidationException(campos);
    this.validarFecha(req.fecha);

    const servicio = new ServicioEspecial();
    await this.asignarRelaciones(servicio, req);
    this.aplicar(servicio, req);
    return this.repo.save(servicio).then(servicioEspecialJson);
  }

  @Put(':id')
  async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() req: ServicioEspecialRequest,
  ) {
    const servicio = await this.repo.findById(id);
    if (!servicio) throw new ApiException(404, 'Servicio especial no encontrado');
    this.validarFecha(req.fecha);

    await this.asignarRelaciones(servicio, req);
    this.aplicar(servicio, req);
    return this.repo.save(servicio).then(servicioEspecialJson);
  }

  @Delete(':id')
  async eliminar(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.repo.findById(id))) {
      throw new ApiException(404, 'Servicio especial no encontrado');
    }
    await this.repo.deleteById(id);
  }

  private async asignarRelaciones(servicio: ServicioEspecial, req: ServicioEspecialRequest) {
    if (req.tituloServicioId != null) {
      const titulo = await this.titulos.findById(req.tituloServicioId);
      if (!titulo) throw new ApiException(404, 'Título de servicio especial no encontrado');
      servicio.tituloServicio = titulo;
    }
    if (req.vehiculoId != null) {
      const vehiculo = await this.vehiculos.findById(req.vehiculoId);
      if (!vehiculo) throw new ApiException(404, 'Vehículo no encontrado');
      servicio.vehiculo = vehiculo;
    }
    if (req.choferId != null) {
      const chofer = await this.choferes.findById(req.choferId);
      if (!chofer) throw new ApiException(404, 'Chofer no encontrado');
      servicio.chofer = chofer;
    }
  }

  /** Aplica los campos presentes y recalcula los totales en el servidor. */
  private aplicar(servicio: ServicioEspecial, req: ServicioEspecialRequest) {
    servicio.fecha = new Date(dateOnlyToMillis(req.fecha));
    if (req.tasa !== undefined) servicio.tasa = Number(req.tasa) || 0;
    if (req.pagoContratadoUsd !== undefined) {
      servicio.pagoContratadoUsd = Number(req.pagoContratadoUsd) || 0;
    }
    if (req.pagoChoferBs !== undefined) servicio.pagoChoferBs = Number(req.pagoChoferBs) || 0;
    if (req.pagoChoferPorcentaje !== undefined) {
      const pct = Number(req.pagoChoferPorcentaje);
      if (pct !== 0 && (!Number.isFinite(pct) || pct < 1 || pct > 100)) {
        throw new ApiValidationException({
          pagoChoferPorcentaje: 'El porcentaje debe estar entre 1 y 100',
        });
      }
      servicio.pagoChoferPorcentaje = pct === 0 ? 0 : Math.round((pct + Number.EPSILON) * 100) / 100;
    }
    if (req.litros !== undefined) servicio.litros = Number(req.litros) || 0;
    if (req.gastoCombustibleBs !== undefined) {
      servicio.gastoCombustibleBs = Number(req.gastoCombustibleBs) || 0;
    }
    if (req.peajesBs !== undefined) servicio.peajesBs = Number(req.peajesBs) || 0;
    if (req.caleta !== undefined) servicio.caleta = Number(req.caleta) || 0;
    if (req.precioLitroGasoil !== undefined) {
      servicio.precioLitroGasoil = Number(req.precioLitroGasoil) || 0;
    }
    if (req.pagoViajesUsd !== undefined) {
      servicio.pagoViajesUsd = Number(req.pagoViajesUsd) || 0;
    }

    if ((servicio.pagoChoferPorcentaje ?? 0) > 0) {
      const tasa = servicio.tasa ?? 0;
      const baseBs =
        servicio.pagoViajesUsd * tasa -
        servicio.pagoContratadoUsd * tasa -
        servicio.gastoCombustibleBs -
        servicio.peajesBs -
        (servicio.caleta ?? 0);
      servicio.pagoChoferBs = round2((baseBs * servicio.pagoChoferPorcentaje) / 100);
    }

    const totales = calcularTotales(servicio);
    servicio.totalBsGastos = totales.totalBsGastos;
    servicio.totalUsdGastos = totales.totalUsdGastos;
    servicio.totalMenosGastos = totales.totalMenosGastos;
  }

  private validarFecha(fecha: string) {
    if (!fecha || !FECHA_ISO.test(fecha)) {
      throw new ApiValidationException({ fecha: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
  }
}
