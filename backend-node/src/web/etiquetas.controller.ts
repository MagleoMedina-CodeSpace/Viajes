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
import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { EtiquetaMantenimiento } from '../domain/etiqueta-mantenimiento.entity';
import { EtiquetaMantenimientoRepository } from '../repo/etiqueta-mantenimiento.repository';
import { VehiculoRepository } from '../repo/vehiculo.repository';
import { etiquetaJson } from '../common/serialize';
import { dateOnlyToMillis } from '../common/dates';
import { ApiException, ApiValidationException } from './api-exception';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class EtiquetaRequest {
  @IsNumber({}, { message: 'El vehículo es obligatorio' })
  vehiculoId: number;

  @IsString({ message: 'La fecha es obligatoria' })
  fecha: string;

  @IsOptional()
  @IsNumber({}, { message: 'El kilometraje debe ser numérico' })
  kilometraje?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El próximo cambio debe ser numérico' })
  proximoKm?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La marca del aceite admite hasta 100 caracteres' })
  aceiteMarca?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El km del filtro de aceite debe ser numérico' })
  filtroAceite?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El km del filtro de aire debe ser numérico' })
  filtroAire?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El km del filtro de gasoil debe ser numérico' })
  filtroGasoil?: number;
}

@Controller('api/etiquetas')
export class EtiquetasController {
  constructor(
    private readonly repo: EtiquetaMantenimientoRepository,
    private readonly vehiculos: VehiculoRepository,
  ) {}

  @Get()
  listar(@Query('vehiculoId') vehiculoId?: string) {
    const id = vehiculoId ? Number(vehiculoId) : null;
    return this.repo.buscar(id).then((lista) => lista.map(etiquetaJson));
  }

  @Get(':id')
  async detalle(@Param('id', ParseIntPipe) id: number) {
    const etiqueta = await this.repo.findById(id);
    if (!etiqueta) throw new ApiException(404, 'Etiqueta no encontrada');
    return etiquetaJson(etiqueta);
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  crear(@Body() req: EtiquetaRequest) {
    return this.guardar(new EtiquetaMantenimiento(), req);
  }

  @Put(':id')
  async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() req: EtiquetaRequest,
  ) {
    const etiqueta = await this.repo.findById(id);
    if (!etiqueta) throw new ApiException(404, 'Etiqueta no encontrada');
    return this.guardar(etiqueta, req);
  }

  @Delete(':id')
  async eliminar(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.repo.existsById(id))) {
      throw new ApiException(404, 'Etiqueta no encontrada');
    }
    await this.repo.deleteById(id);
  }

  private async guardar(etiqueta: EtiquetaMantenimiento, req: EtiquetaRequest) {
    if (!req.fecha || !FECHA.test(req.fecha)) {
      throw new ApiValidationException({ fecha: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
    const idVehiculo = Number(req.vehiculoId);
    if (!Number.isFinite(idVehiculo) || idVehiculo <= 0) {
      throw new ApiValidationException({ vehiculoId: 'Seleccione un vehículo' });
    }
    const vehiculo = await this.vehiculos.findById(idVehiculo);
    if (!vehiculo) throw new ApiException(404, 'Vehículo no encontrado');

    etiqueta.vehiculo = vehiculo;
    etiqueta.fecha = new Date(dateOnlyToMillis(req.fecha));
    etiqueta.kilometraje = this.numero(req.kilometraje, 'kilometraje');
    etiqueta.proximoKm = this.numero(req.proximoKm, 'proximoKm');
    etiqueta.aceiteMarca = this.texto(req.aceiteMarca);
    etiqueta.filtroAceite = this.numero(req.filtroAceite, 'filtroAceite');
    etiqueta.filtroAire = this.numero(req.filtroAire, 'filtroAire');
    etiqueta.filtroGasoil = this.numero(req.filtroGasoil, 'filtroGasoil');

    return this.repo.save(etiqueta).then(etiquetaJson);
  }

  private numero(valor: number | undefined, campo: string): number {
    const numero = Number(valor ?? 0);
    if (!Number.isFinite(numero) || numero < 0) {
      throw new ApiValidationException({ [campo]: 'Debe ser un número mayor o igual a 0' });
    }
    return numero;
  }

  private texto(valor: string | undefined): string | null {
    const limpio = String(valor ?? '').trim();
    return limpio || null;
  }
}
