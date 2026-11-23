import { Injectable } from '@nestjs/common';
import { lanzarChrome } from '../common/chromium';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { round2 } from '../common/dates';
import { servicioJson } from '../common/serialize';
import { ServicioRepository } from '../repo/servicio.repository';
import {
  agruparPor,
  escapar,
  fechaCorta,
  formatearDinero,
  htmlGastosSeccion,
  rangoFechas,
} from './gastos-seccion.builder';

@Injectable()
export class ServiciosService {
  constructor(private readonly repo: ServicioRepository) {}

  /**
   * PDF interno del módulo Servicios: un bloque por empresa con el monto del
   * servicio en $ y el total de sus gastos varios en Bs.
   */
  async crearPdf(
    empresaId?: number | null,
    desde?: string,
    hasta?: string,
    texto?: string,
  ): Promise<Buffer> {
    const registros = await this.repo.buscar(empresaId, desde, hasta, texto);
    const filas = registros.map((s) => {
      const json = servicioJson(s);
      return { ...json, montoUsd: json.montoUsd ?? 0, montoBs: json.totalGastosBs ?? 0 };
    });
    const bloques = agruparPor(filas, (f) => f.empresa?.nombre ?? 'SIN EMPRESA');
    const totalUsd = round2(bloques.reduce((s, b) => s + b.sumaUsd, 0));
    const totalBs = round2(bloques.reduce((s, b) => s + b.sumaBs, 0));

    const html = htmlGastosSeccion({
      titulo: 'Servicios',
      rango: rangoFechas(desde, hasta),
      columnas: [
        { clave: 'fecha', encabezado: 'FECHA', celda: (f) => fechaCorta(f.fecha) },
        {
          clave: 'descripcion',
          encabezado: 'DESCRIPCIÓN',
          celda: (f) => escapar(f.descripcion ?? ''),
        },
        {
          clave: 'usd',
          encabezado: 'MONTO $',
          num: true,
          celda: (f) => formatearDinero(f.montoUsd),
        },
        {
          clave: 'bs',
          encabezado: 'GASTOS BS',
          num: true,
          celda: (f) => formatearDinero(f.montoBs),
        },
      ],
      bloques,
      totalUsd,
      totalBs,
      cantidad: filas.length,
      color: '#26324a',
      logoUri: this.logoDataUri(),
      mensajeVacio: 'Sin servicios en este intervalo.',
    });

    const browser = await lanzarChrome();
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      const pdfUint8 = await page.pdf({ printBackground: true, preferCSSPageSize: true });
      return Buffer.from(pdfUint8);
    } finally {
      await browser.close();
    }
  }

  private logoDataUri(): string {
    const logoPath = join(process.cwd(), 'assets', 'logo.jpg');
    if (existsSync(logoPath)) {
      return `data:image/jpeg;base64,${readFileSync(logoPath).toString('base64')}`;
    }
    return '';
  }
}
