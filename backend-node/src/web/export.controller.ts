import { Controller, Get, Param, ParseIntPipe, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { ExportService } from '../service/export.service';
import { ReporteEmpresaService } from '../service/reporte-empresa.service';
import { GastosVariosService } from '../service/gastos-varios.service';
import { GastosImpuestosService } from '../service/gastos-impuestos.service';
import { GastosGasoilService } from '../service/gastos-gasoil.service';
import { GasoilEstacionarioService } from '../service/gasoil-estacionario.service';
import { IngresosService } from '../service/ingresos.service';
import { ServiciosEspecialesService } from '../service/servicios-especiales.service';
import { InventarioPdfService } from '../service/inventario-pdf.service';
import { EtiquetaPdfService } from '../service/etiqueta-pdf.service';
import { InspeccionPdfService } from '../service/inspeccion-pdf.service';
import { ServiciosService } from '../service/servicios.service';
import { NominaService } from '../service/nomina.service';
import {
  RelacionReportesService,
  TIPOS_RELACION,
  TipoRelacion,
} from '../service/relacion-reportes.service';
import { EmpresaRepository } from '../repo/empresa.repository';
import { TituloViajeRepository } from '../repo/titulo-viaje.repository';
import { ApiException } from './api-exception';

/** "#8c3b87" -> si, cualquier otra cosa -> color por defecto (evita inyectar CSS). */
const COLOR_SEGURO = /^#[0-9a-fA-F]{6}$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function colorDe(color: string | undefined, porDefecto: string): string {
  return color && COLOR_SEGURO.test(color) ? color.toLowerCase() : porDefecto;
}

/** Convierte un nombre en un fragmento seguro para el nombre de archivo. */
function slug(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase() || 'documento';
}

function fechaArchivo(valor: string | undefined, porDefecto: string): string {
  return valor && FECHA.test(valor) ? valor : porDefecto;
}

@Controller('api/export')
export class ExportController {
  constructor(
    private readonly servicio: ExportService,
    private readonly reporteServicio: ReporteEmpresaService,
    private readonly empresaRepo: EmpresaRepository,
    private readonly tituloViajeRepo: TituloViajeRepository,
    private readonly gastosServicio: GastosVariosService,
    private readonly impuestosServicio: GastosImpuestosService,
    private readonly gasoilServicio: GastosGasoilService,
    private readonly estacionarioServicio: GasoilEstacionarioService,
    private readonly ingresosServicio: IngresosService,
    private readonly relacionServicio: RelacionReportesService,
    private readonly serviciosEspeciales: ServiciosEspecialesService,
    private readonly serviciosServicio: ServiciosService,
    private readonly inventarioPdf: InventarioPdfService,
    private readonly inspeccionPdf: InspeccionPdfService,
    private readonly etiquetaPdf: EtiquetaPdfService,
    private readonly nominaServicio: NominaService,
  ) {}

  /** Nombre base "<prefijo>_<empresa>_<desde>_<hasta>" para adjuntar. */
  private async nombre(empresaId: number | null, prefijo: string, desde?: string, hasta?: string) {
    const empresa = empresaId != null ? await this.empresaRepo.findById(empresaId) : null;
    const empresaSlug = slug(empresa?.nombre ?? 'todas');
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    return `${prefijo}_${empresaSlug}_${d}_${h}`;
  }

  @Get('xlsx')
  async xlsx(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    const idEmpresa = empresaId ? Number(empresaId) : null;
    const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
    const buffer = await this.servicio.crearXlsx(idEmpresa, idVehiculo, desde, hasta);
    const nombre = await this.nombre(idEmpresa, 'viajes', desde, hasta);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.xlsx"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  @Get('pdf')
  async pdf(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('color') color?: string,
  ) {
    const idEmpresa = empresaId ? Number(empresaId) : null;
    const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
    const buffer = await this.servicio.crearPdf(
      idEmpresa,
      idVehiculo,
      desde,
      hasta,
      colorDe(color, '#26324a'),
    );
    const nombre = await this.nombre(idEmpresa, 'viajes', desde, hasta);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de viajes personalizados: un documento por título (obligatorio). */
  @Get('personalizados/pdf')
  async pdfPersonalizado(
    @Res() res: Response,
    @Query('tituloViajeId') tituloViajeId?: string,
    @Query('empresaId') empresaId?: string,
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('color') color?: string,
  ) {
    const idTitulo = Number(tituloViajeId);
    if (!Number.isFinite(idTitulo) || idTitulo <= 0) {
      throw new ApiException(400, 'El título del viaje personalizado es obligatorio');
    }
    const titulo = await this.tituloViajeRepo.findById(idTitulo);
    if (!titulo) throw new ApiException(404, 'Título de viaje no encontrado');
    const idEmpresa = empresaId ? Number(empresaId) : null;
    const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
    const buffer = await this.servicio.crearPdfPersonalizado(
      idTitulo,
      idEmpresa,
      idVehiculo,
      desde,
      hasta,
      colorDe(color, '#26324a'),
    );
    const base = await this.nombre(idEmpresa, 'viajes', desde, hasta);
    const nombre = `${base}_${slug(titulo.nombre)}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Reportes de un viaje personalizado: con montos, sin montos y sin chofer. */
  @Get('personalizados/reporte')
  async reportePersonalizado(
    @Res() res: Response,
    @Query('tituloViajeId') tituloViajeId?: string,
    @Query('empresaId') empresaId?: string,
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('conMonto') conMonto?: string,
    @Query('sinChofer') sinChofer?: string,
    @Query('sinVehiculo') sinVehiculo?: string,
    @Query('color') color?: string,
  ) {
    const idTitulo = Number(tituloViajeId);
    if (!Number.isFinite(idTitulo) || idTitulo <= 0) {
      throw new ApiException(400, 'El título del viaje personalizado es obligatorio');
    }
    const titulo = await this.tituloViajeRepo.findById(idTitulo);
    if (!titulo) throw new ApiException(404, 'Título de viaje no encontrado');
    const idEmpresa = empresaId ? Number(empresaId) : 0;
    const buffer = await this.reporteServicio.generarPdf({
      empresaId: idEmpresa,
      vehiculoId: vehiculoId ? Number(vehiculoId) : null,
      desde,
      hasta,
      conMonto: conMonto !== 'false',
      sinChofer: sinChofer === 'true',
      sinVehiculo: sinVehiculo === 'true',
      color: colorDe(color, '#26324a'),
      tituloViajeIds: [idTitulo],
    });
    const base = await this.nombre(idEmpresa > 0 ? idEmpresa : null, 'reporte', desde, hasta);
    const nombre = `${base}_${slug(titulo.nombre)}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /**
   * Fusión de 2+ títulos personalizados en un solo PDF: la tabla mezcla los
   * registros, el gasoil y el resumen por tipo suman la unión.
   */
  @Get('personalizados/fusion')
  async fusionPersonalizados(
    @Res() res: Response,
    @Query('tituloViajeIds') tituloViajeIds?: string,
    @Query('empresaId') empresaId?: string,
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('conMonto') conMonto?: string,
    @Query('sinChofer') sinChofer?: string,
    @Query('sinVehiculo') sinVehiculo?: string,
    @Query('color') color?: string,
  ) {
    const ids = (tituloViajeIds ?? '')
      .split(',')
      .map((valor) => Number(valor.trim()))
      .filter((id) => Number.isFinite(id) && id > 0);
    if (ids.length < 2) {
      throw new ApiException(400, 'Seleccione al menos 2 títulos para fusionar el reporte');
    }
    for (const id of ids) {
      if (!(await this.tituloViajeRepo.findById(id))) {
        throw new ApiException(404, `Título de viaje personalizado no encontrado: ${id}`);
      }
    }

    const idEmpresa = empresaId ? Number(empresaId) : 0;
    const buffer = await this.reporteServicio.generarPdf({
      empresaId: idEmpresa,
      vehiculoId: vehiculoId ? Number(vehiculoId) : null,
      desde,
      hasta,
      conMonto: conMonto !== 'false',
      sinChofer: sinChofer === 'true',
      sinVehiculo: sinVehiculo === 'true',
      color: colorDe(color, '#26324a'),
      tituloViajeIds: ids,
    });

    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `reporte_personalizados_fusion_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /**
   * Sumatoria de una hoja: resumen por tipo de vehículo de los viajes
   * filtrados (empresa/fechas) unido a 2+ títulos personalizados.
   */
  @Get('sumatoria-tipos')
  async sumatoriaTipos(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('tituloViajeIds') tituloViajeIds?: string,
    @Query('desdeTitulos') desdeTitulos?: string,
    @Query('hastaTitulos') hastaTitulos?: string,
    @Query('titulo') titulo?: string,
    @Query('color') color?: string,
  ) {
    const ids = (tituloViajeIds ?? '')
      .split(',')
      .map((valor) => Number(valor.trim()))
      .filter((id) => Number.isFinite(id) && id > 0);
    if (ids.length < 2) {
      throw new ApiException(400, 'Seleccione al menos 2 títulos para la sumatoria');
    }
    for (const id of ids) {
      if (!(await this.tituloViajeRepo.findById(id))) {
        throw new ApiException(404, `Título de viaje personalizado no encontrado: ${id}`);
      }
    }

    const buffer = await this.reporteServicio.generarPdfSumatoria({
      empresaId: empresaId ? Number(empresaId) : 0,
      desde,
      hasta,
      tituloViajeIds: ids,
      desdeTitulos,
      hastaTitulos,
      titulo,
      color: colorDe(color, '#26324a'),
    });

    const nombre = `sumatoria_viajes_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de una hoja con el desglose de la deuda (Abonos) por tipo de vehículo. */
  @Get('abonos')
  async abonos(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    const idEmpresa = Number(empresaId);
    if (!Number.isFinite(idEmpresa) || idEmpresa <= 0) {
      throw new ApiException(400, 'Seleccione una empresa');
    }
    if (!desde || !hasta || !FECHA.test(desde) || !FECHA.test(hasta)) {
      throw new ApiException(400, 'Indique la fecha de inicio y la fecha de fin');
    }
    if (hasta < desde) {
      throw new ApiException(400, 'La fecha de fin no puede ser anterior a la de inicio');
    }

    const buffer = await this.reporteServicio.generarPdfAbonos(idEmpresa, desde, hasta);
    const nombre = await this.nombre(idEmpresa, 'abonos', desde, hasta);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Plantilla del inventario en blanco, para imprimir y llenar a mano. */
  @Get('inventarios/plantilla')
  async plantillaInventario(@Res() res: Response) {
    const buffer = await this.inventarioPdf.crearPdfPlantilla();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="plantilla_inventario.pdf"');
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Plantilla de inspección pre-operacional en blanco (MNT-PRE-01). */
  @Get('inventarios/inspeccion')
  async plantillaInspeccion(@Res() res: Response) {
    const buffer = await this.inspeccionPdf.crearPdfPlantilla();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="plantilla_inspeccion_preoperacional.pdf"',
    );
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Hoja con todas las pegatinas y guías de corte (carta horizontal). */
  @Get('etiquetas')
  async pdfEtiquetas(@Res() res: Response) {
    const buffer = await this.etiquetaPdf.crearPdfTodas();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="etiquetas_mantenimiento.pdf"');
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Pegatina de mantenimiento (100 × 70 mm). */
  @Get('etiquetas/:id')
  async pdfEtiqueta(@Res() res: Response, @Param('id', ParseIntPipe) id: number) {
    const buffer = await this.etiquetaPdf.crearPdf(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="etiqueta_${id}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF del inventario de un vehículo (una hoja). */
  @Get('inventarios/:id')
  async pdfInventario(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const buffer = await this.inventarioPdf.crearPdf(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="inventario_${id}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF del módulo Servicios: por empresa, monto del servicio y gastos Bs. */
  @Get('servicios')
  async servicios(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('texto') texto?: string,
  ) {
    const idEmpresa = empresaId ? Number(empresaId) : null;
    const buffer = await this.serviciosServicio.crearPdf(idEmpresa, desde, hasta, texto);
    const nombre = await this.nombre(idEmpresa, 'servicios', desde, hasta);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Reportes de vehículos privados (marca contiene «PRIVADO»). */
  @Get('privados/reporte')
  async reportePrivados(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('conMonto') conMonto?: string,
    @Query('sinChofer') sinChofer?: string,
    @Query('sinVehiculo') sinVehiculo?: string,
    @Query('color') color?: string,
  ) {
    const idEmpresa = empresaId ? Number(empresaId) : 0;
    const buffer = await this.reporteServicio.generarPdf({
      empresaId: idEmpresa,
      desde,
      hasta,
      conMonto: conMonto !== 'false',
      sinChofer: sinChofer === 'true',
      sinVehiculo: sinVehiculo === 'true',
      color: colorDe(color, '#26324a'),
      soloPrivados: true,
    });
    const nombre = await this.nombre(
      idEmpresa > 0 ? idEmpresa : null,
      'reporte_privados',
      desde,
      hasta,
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  @Get('reporte')
  async reporte(
    @Res() res: Response,
    @Query('empresaId') empresaId?: string,
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('direccion') direccion?: string,
    @Query('conMonto') conMonto?: string,
    @Query('sinChofer') sinChofer?: string,
    @Query('sinVehiculo') sinVehiculo?: string,
    @Query('color') color?: string,
  ) {
    const idEmpresa = empresaId ? Number(empresaId) : 0;
    const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
    const buffer = await this.reporteServicio.generarPdf({
      empresaId: idEmpresa,
      vehiculoId: idVehiculo,
      desde,
      hasta,
      direccion,
      conMonto: conMonto !== 'false',
      sinChofer: sinChofer === 'true',
      sinVehiculo: sinVehiculo === 'true',
      color: colorDe(color, '#8c3b87'),
    });
    const nombre = await this.nombre(idEmpresa > 0 ? idEmpresa : null, 'reporte', desde, hasta);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** Excel de nómina: detalle de viajes y resumen por chofer. */
  @Get('nomina/xlsx')
  async nominaXlsx(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('choferId') choferId?: string,
  ) {
    if (desde && !FECHA.test(desde)) {
      throw new ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
    }
    if (hasta && !FECHA.test(hasta)) {
      throw new ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
    }
    if (desde && hasta && desde > hasta) {
      throw new ApiException(400, 'La fecha hasta no puede ser anterior a la fecha desde');
    }
    const idChofer = choferId ? Number(choferId) : null;
    const buffer = await this.nominaServicio.crearXlsx(
      desde,
      hasta,
      idChofer != null && Number.isFinite(idChofer) && idChofer > 0 ? idChofer : null,
    );
    const nombre = `nomina_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}.xlsx`;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF del resumen de pagos de nómina (choferes agrupados, extras y total). */
  @Get('nomina/resumen')
  async nominaResumen(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('choferId') choferId?: string,
  ) {
    if (desde && !FECHA.test(desde)) {
      throw new ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
    }
    if (hasta && !FECHA.test(hasta)) {
      throw new ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
    }
    if (desde && hasta && desde > hasta) {
      throw new ApiException(400, 'La fecha hasta no puede ser anterior a la fecha desde');
    }
    const idChofer = choferId ? Number(choferId) : null;
    const buffer = await this.nominaServicio.crearPdfResumen(
      desde,
      hasta,
      idChofer != null && Number.isFinite(idChofer) && idChofer > 0 ? idChofer : null,
    );
    const nombre = `nomina_resumen_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de nómina: una tabla por chofer en el intervalo indicado. */
  @Get('nomina')
  async nomina(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('choferId') choferId?: string,
  ) {
    if (desde && !FECHA.test(desde)) {
      throw new ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
    }
    if (hasta && !FECHA.test(hasta)) {
      throw new ApiException(400, 'Fecha inválida: se espera YYYY-MM-DD');
    }
    if (desde && hasta && desde > hasta) {
      throw new ApiException(400, 'La fecha hasta no puede ser anterior a la fecha desde');
    }
    const idChofer = choferId ? Number(choferId) : null;
    const buffer = await this.nominaServicio.crearPdf(
      desde,
      hasta,
      idChofer != null && Number.isFinite(idChofer) && idChofer > 0 ? idChofer : null,
    );
    const nombre = `nomina_${fechaArchivo(desde, 'inicio')}_${fechaArchivo(hasta, 'hoy')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de gastos varios: un bloque por título con subtotales y total general. */
  @Get('gastos-varios')
  async gastosVarios(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('tituloId') tituloId?: string,
  ) {
    const idTitulo = tituloId ? Number(tituloId) : null;
    const buffer = await this.gastosServicio.crearPdf(desde, hasta, idTitulo);
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `gastos_varios_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de gastos de impuestos: un bloque por tipo con subtotales y total general. */
  @Get('gastos-impuestos')
  async gastosImpuestos(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('tituloId') tituloId?: string,
  ) {
    const idTitulo = tituloId ? Number(tituloId) : null;
    const buffer = await this.impuestosServicio.crearPdf(desde, hasta, idTitulo);
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `gastos_impuestos_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de gastos de gasoil: un bloque por vehículo con subtotales y total general. */
  @Get('gastos-gasoil')
  async gastosGasoil(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('vehiculoId') vehiculoId?: string,
  ) {
    const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
    const buffer = await this.gasoilServicio.crearPdf(desde, hasta, idVehiculo);
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `gastos_gasoil_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de consumos estacionarios: una fila por registro con total de litros. */
  @Get('gasoil-estacionario')
  async gasoilEstacionario(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('vehiculoId') vehiculoId?: string,
  ) {
    const idVehiculo = vehiculoId ? Number(vehiculoId) : null;
    const buffer = await this.estacionarioServicio.crearPdf(desde, hasta, idVehiculo);
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `gasoil_estacionario_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de ingresos: un bloque por empresa con subtotales y total general. */
  @Get('ingresos')
  async ingresos(
    @Res() res: Response,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('empresaId') empresaId?: string,
  ) {
    const idEmpresa = empresaId ? Number(empresaId) : null;
    const buffer = await this.ingresosServicio.crearPdf(desde, hasta, idEmpresa);
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `ingresos_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de servicios especiales: título como cabecera y hoja de resumen. */
  @Get('servicios-especiales')
  async serviciosEspecialesPdf(
    @Res() res: Response,
    @Query('tituloId') tituloId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('color') color?: string,
  ) {
    const idTitulo = Number(tituloId);
    const buffer = await this.serviciosEspeciales.crearPdf(
      idTitulo,
      desde,
      hasta,
      colorDe(color, '#26324a'),
    );
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `servicios_especiales_${idTitulo}_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }

  /** PDF de relación: ingresos por empresa, gastos por tipo o relación general. */
  @Get('relacion/:tipo')
  async relacion(
    @Res() res: Response,
    @Param('tipo') tipo: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    const valido = TIPOS_RELACION.includes(tipo as TipoRelacion)
      ? (tipo as TipoRelacion)
      : null;
    if (!valido) throw new ApiException(404, `Reporte desconocido: ${tipo}`);
    this.relacionServicio.validarRango(desde, hasta);

    const buffer = await this.relacionServicio.crearPdf(valido, desde!, hasta!);
    const d = fechaArchivo(desde, 'inicio');
    const h = fechaArchivo(hasta, 'hoy');
    const nombre = `relacion_${valido}_${d}_${h}`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}.pdf"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.end(buffer);
  }
}
