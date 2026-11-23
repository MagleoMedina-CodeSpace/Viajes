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
  Query,
} from '@nestjs/common';
import { IsNumber, IsString, MaxLength } from 'class-validator';
import { Abono } from '../domain/abono.entity';
import { AbonoRepository } from '../repo/abono.repository';
import { EmpresaRepository } from '../repo/empresa.repository';
import { ServicioRepository } from '../repo/servicio.repository';
import { ViajeRepository } from '../repo/viaje.repository';
import { abonoJson } from '../common/serialize';
import { dateOnlyToMillis, round2, toIsoDate } from '../common/dates';
import { ApiException, ApiValidationException } from './api-exception';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class AbonoRequest {
  @IsNumber({}, { message: 'La empresa es obligatoria' })
  empresaId: number;

  @IsString({ message: 'La fecha es obligatoria' })
  fecha: string;

  @IsString({ message: 'La referencia bancaria es obligatoria' })
  @MaxLength(100, { message: 'La referencia admite hasta 100 caracteres' })
  referencia: string;

  @IsNumber({}, { message: 'El monto debe ser numérico' })
  montoUsd: number;
}

@Controller('api/abonos')
export class AbonosController {
  constructor(
    private readonly viajeRepo: ViajeRepository,
    private readonly empresaRepo: EmpresaRepository,
    private readonly abonoRepo: AbonoRepository,
    private readonly servicioRepo: ServicioRepository,
  ) {}

  /**
   * Deuda acumulada menos abonos: suma de MONTO VIAJE de los viajes normales y
   * personalizados de una empresa dentro del intervalo, con el desglose por
   * tipo de vehículo y los abonos registrados en ese mismo intervalo.
   */
  @Get()
  async resumen(
    @Query('empresaId') empresaId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    const id = Number(empresaId);
    if (!Number.isFinite(id) || id <= 0) {
      throw new ApiException(400, 'Seleccione una empresa');
    }
    if (!desde || !hasta || !FECHA.test(desde) || !FECHA.test(hasta)) {
      throw new ApiException(400, 'Indique la fecha de inicio y la fecha de fin');
    }
    if (hasta < desde) {
      throw new ApiException(400, 'La fecha de fin no puede ser anterior a la de inicio');
    }
    const empresa = await this.empresaRepo.findById(id);
    if (!empresa) throw new ApiException(404, 'Empresa no encontrada');

    const [deuda, abonos, origenes, servicios] = await Promise.all([
      this.viajeRepo.resumenDeuda(id, desde, hasta),
      this.abonoRepo.buscar(id, desde, hasta),
      this.viajeRepo.titulosDelRango(id, desde, hasta),
      this.servicioRepo.buscar(id, desde, hasta),
    ]);
    const totalAbonos = round2(
      abonos.reduce((s, a) => s + Number(a.montoUsd ?? 0), 0),
    );
    const totalServicios = round2(
      servicios.reduce((s, x) => s + Number(x.montoUsd ?? 0), 0),
    );
    const deudaUsd = round2(deuda.totalUsd + totalServicios);
    return {
      empresaId: id,
      empresa: empresa.nombre,
      desde,
      hasta,
      cantidad: deuda.cantidad,
      cantidadNormales: deuda.cantidad - deuda.cantidadPersonalizados,
      cantidadPersonalizados: deuda.cantidadPersonalizados,
      totalUsd: deuda.totalUsd,
      totalServicios,
      deudaUsd,
      totalAbonos,
      saldoUsd: round2(deudaUsd - totalAbonos),
      porTipo: deuda.porTipo,
      servicios: servicios.map((s) => ({
        id: s.id,
        fecha: s.fecha == null ? undefined : toIsoDate(s.fecha),
        descripcion: s.descripcion,
        montoUsd: Number(s.montoUsd ?? 0),
      })),
      abonos: abonos.map(abonoJson),
      /** Títulos personalizados con viajes en el rango (origen, solo pantalla). */
      origenes,
    };
  }

  /** Registra un abono en $ de una empresa (descuenta en su intervalo). */
  @HttpCode(HttpStatus.OK)
  @Post()
  async registrar(@Body() req: AbonoRequest) {
    const empresa = await this.empresa(req.empresaId);
    this.validarFecha(req.fecha);
    const referencia = String(req.referencia ?? '').trim();
    if (!referencia) {
      throw new ApiValidationException({
        referencia: 'La referencia bancaria es obligatoria',
      });
    }
    const monto = Number(req.montoUsd);
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new ApiValidationException({ montoUsd: 'El monto debe ser mayor que 0' });
    }

    const abono = new Abono();
    abono.empresa = empresa;
    abono.fecha = new Date(dateOnlyToMillis(req.fecha));
    abono.referencia = referencia;
    abono.montoUsd = round2(monto);
    return abonoJson(await this.abonoRepo.save(abono));
  }

  @Delete(':id')
  async eliminar(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.abonoRepo.existsById(id))) {
      throw new ApiException(404, 'Abono no encontrado');
    }
    await this.abonoRepo.deleteById(id);
  }

  private async empresa(id: number) {
    if (!Number.isFinite(id) || id <= 0) {
      throw new ApiValidationException({ empresaId: 'Seleccione una empresa' });
    }
    const empresa = await this.empresaRepo.findById(id);
    if (!empresa) throw new ApiException(404, 'Empresa no encontrada');
    return empresa;
  }

  private validarFecha(fecha: string) {
    if (!fecha || !FECHA.test(fecha)) {
      throw new ApiValidationException({
        fecha: 'Formato de fecha inválido (AAAA-MM-DD)',
      });
    }
  }
}
