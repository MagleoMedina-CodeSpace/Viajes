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
import { Servicio } from '../domain/servicio.entity';
import { PlanGasto, ServicioRepository } from '../repo/servicio.repository';
import { EmpresaRepository } from '../repo/empresa.repository';
import { servicioJson } from '../common/serialize';
import { dateOnlyToMillis, round2 } from '../common/dates';
import { ApiException, ApiValidationException } from './api-exception';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class GastoServicioRequest {
  @IsNumber({}, { message: 'El monto del gasto debe ser numérico' })
  monto: number;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'La descripción del gasto admite hasta 200 caracteres' })
  descripcion?: string;
}

export class ServicioRequest {
  @IsNumber({}, { message: 'La empresa es obligatoria' })
  empresaId: number;

  @IsString({ message: 'La fecha es obligatoria' })
  fecha: string;

  @IsString({ message: 'La descripción es obligatoria' })
  @MaxLength(200, { message: 'La descripción admite hasta 200 caracteres' })
  descripcion: string;

  /** Monto del servicio en $: es lo que suma a la deuda de Abonos. */
  @IsNumber({}, { message: 'El monto debe ser numérico' })
  montoUsd: number;

  /** Tasa usada solo para el control interno de los gastos en Bs. */
  @IsOptional()
  @IsNumber({}, { message: 'La tasa debe ser numérica' })
  tasa?: number;

  /** Gastos varios en Bs: control interno, no restan de la deuda. */
  @IsOptional()
  gastos?: GastoServicioRequest[];
}

@Controller('api/servicios')
export class ServiciosController {
  constructor(
    private readonly repo: ServicioRepository,
    private readonly empresaRepo: EmpresaRepository,
  ) {}

  @Get()
  listar(
    @Query('empresaId') empresaId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('texto') texto?: string,
  ) {
    this.validarFechas(desde, hasta);
    const id = empresaId ? Number(empresaId) : null;
    return this.repo.buscar(id, desde, hasta, texto).then((lista) => lista.map(servicioJson));
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  crear(@Body() req: ServicioRequest) {
    return this.guardar(new Servicio(), req).then(servicioJson);
  }

  @Put(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() req: ServicioRequest) {
    return this.repo.findById(id).then((servicio) => {
      if (!servicio) throw new ApiException(404, 'Servicio no encontrado');
      return this.guardar(servicio, req).then(servicioJson);
    });
  }

  @Delete(':id')
  async eliminar(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.repo.existsById(id))) {
      throw new ApiException(404, 'Servicio no encontrado');
    }
    // Los gastos dependen del servicio: se borran junto con él.
    await this.repo.deleteById(id);
  }

  /** Valida y aplica los campos; los gastos se reemplazan completos. */
  private async guardar(servicio: Servicio, req: ServicioRequest): Promise<Servicio> {
    this.validarFecha(req.fecha);
    const descripcion = String(req.descripcion ?? '').trim();
    if (!descripcion) {
      throw new ApiValidationException({ descripcion: 'La descripción es obligatoria' });
    }
    const monto = Number(req.montoUsd);
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new ApiValidationException({ montoUsd: 'El monto debe ser mayor que 0' });
    }
    const empresa = await this.empresa(req.empresaId);

    // Se validan los gastos antes de tocar la base; el monto va en Bs.
    const plan: PlanGasto[] = [];
    for (const g of req.gastos ?? []) {
      const gastoMonto = Number(g?.monto);
      if (!Number.isFinite(gastoMonto) || gastoMonto <= 0) {
        throw new ApiValidationException({
          gastos: 'Cada gasto necesita un monto mayor que 0',
        });
      }
      const desc = String(g.descripcion ?? '').trim();
      if (!desc) {
        throw new ApiValidationException({ gastos: 'Cada gasto necesita una descripción' });
      }
      plan.push({ monto: round2(gastoMonto), descripcion: desc });
    }

    servicio.empresa = empresa;
    servicio.fecha = new Date(dateOnlyToMillis(req.fecha));
    servicio.descripcion = descripcion;
    servicio.montoUsd = round2(monto);
    servicio.tasa = Number(req.tasa) || 0;

    const guardado = await this.repo.save(servicio);
    await this.repo.reemplazarGastos(guardado, plan);
    return (await this.repo.findById(guardado.id))!;
  }

  private validarFechas(desde?: string, hasta?: string) {
    for (const f of [desde, hasta]) {
      if (f && !FECHA.test(f)) {
        throw new ApiException(400, 'Fecha invalida: se espera YYYY-MM-DD');
      }
    }
  }

  private validarFecha(fecha: string) {
    if (!fecha || !FECHA.test(fecha)) {
      throw new ApiValidationException({
        fecha: 'Formato de fecha inválido (AAAA-MM-DD)',
      });
    }
  }

  private async empresa(id: number) {
    if (!Number.isFinite(id) || id <= 0) {
      throw new ApiValidationException({ empresaId: 'Seleccione una empresa' });
    }
    const empresa = await this.empresaRepo.findById(id);
    if (!empresa) throw new ApiException(404, 'Empresa no encontrada');
    return empresa;
  }
}
