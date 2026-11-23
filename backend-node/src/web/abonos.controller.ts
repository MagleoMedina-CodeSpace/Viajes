import { Controller, Get, Query } from '@nestjs/common';
import { EmpresaRepository } from '../repo/empresa.repository';
import { ViajeRepository } from '../repo/viaje.repository';
import { ApiException } from './api-exception';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

@Controller('api/abonos')
export class AbonosController {
  constructor(
    private readonly viajeRepo: ViajeRepository,
    private readonly empresaRepo: EmpresaRepository,
  ) {}

  /**
   * Deuda acumulada: suma de MONTO VIAJE de los viajes normales y
   * personalizados de una empresa dentro del intervalo de fechas.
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

    const { totalUsd, cantidad, cantidadPersonalizados } = await this.viajeRepo.resumenDeuda(
      id,
      desde,
      hasta,
    );
    return {
      empresaId: id,
      empresa: empresa.nombre,
      desde,
      hasta,
      cantidad,
      cantidadNormales: cantidad - cantidadPersonalizados,
      cantidadPersonalizados,
      totalUsd,
    };
  }
}
