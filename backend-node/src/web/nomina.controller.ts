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
import { NominaService } from '../service/nomina.service';
import { ApiValidationException } from './api-exception';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function validarFechas(desde?: string, hasta?: string) {
  if (desde && !FECHA.test(desde)) {
    throw new ApiValidationException({ desde: 'Formato de fecha inválido (AAAA-MM-DD)' });
  }
  if (hasta && !FECHA.test(hasta)) {
    throw new ApiValidationException({ hasta: 'Formato de fecha inválido (AAAA-MM-DD)' });
  }
  if (desde && hasta && desde > hasta) {
    throw new ApiValidationException({
      hasta: 'La fecha hasta no puede ser anterior a la fecha desde',
    });
  }
}

interface ConceptoNominaRequest {
  tipo?: string;
  fecha?: string;
  choferId?: number;
  descripcion?: string;
  montoUsd?: number;
}

@Controller('api/nomina')
export class NominaController {
  constructor(private readonly nomina: NominaService) {}

  @Get()
  consultar(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('choferId') choferId?: string,
  ) {
    validarFechas(desde, hasta);
    const id = choferId ? Number(choferId) : null;
    return this.nomina.consultar(
      desde,
      hasta,
      id != null && Number.isFinite(id) && id > 0 ? id : null,
    );
  }

  /** Resumen de pagos: viajes agrupados por chofer, descuentos y extras. */
  @Get('resumen')
  resumen(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('choferId') choferId?: string,
  ) {
    validarFechas(desde, hasta);
    const id = choferId ? Number(choferId) : null;
    return this.nomina.consultarResumen(
      desde,
      hasta,
      id != null && Number.isFinite(id) && id > 0 ? id : null,
    );
  }

  /** Alta de un gasto extra (global) o de un descuento de chofer. */
  @HttpCode(HttpStatus.OK)
  @Post('conceptos')
  crearConcepto(@Body() req: ConceptoNominaRequest) {
    return this.nomina.crearConcepto(req ?? {});
  }

  /** Edición de un gasto extra o descuento existente. */
  @Put('conceptos/:id')
  actualizarConcepto(
    @Param('id', ParseIntPipe) id: number,
    @Body() req: ConceptoNominaRequest,
  ) {
    return this.nomina.actualizarConcepto(id, req ?? {});
  }

  @Delete('conceptos/:id')
  async eliminarConcepto(@Param('id', ParseIntPipe) id: number) {
    await this.nomina.eliminarConcepto(id);
  }
}
