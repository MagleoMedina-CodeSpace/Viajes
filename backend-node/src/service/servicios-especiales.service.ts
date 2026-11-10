import { Injectable } from '@nestjs/common';
import { lanzarChrome } from '../common/chromium';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { ServicioEspecialRepository } from '../repo/servicio-especial.repository';
import { TasaRepository } from '../repo/tasa.repository';
import { TituloServicioRepository } from '../repo/titulo-servicio.repository';
import { servicioEspecialJson } from '../common/serialize';
import { rangoFechas } from './gastos-seccion.builder';
import { htmlServiciosEspeciales } from './servicios-especiales.builder';
import { ApiException } from '../web/api-exception';

@Injectable()
export class ServiciosEspecialesService {
  constructor(
    private readonly repo: ServicioEspecialRepository,
    private readonly titulos: TituloServicioRepository,
    private readonly tasaRepo: TasaRepository,
  ) {}

  /** PDF: el título del catálogo es obligatorio (es la cabecera). */
  async crearPdf(
    tituloId: number,
    desde?: string,
    hasta?: string,
    color = '#26324a',
  ): Promise<Buffer> {
    if (!Number.isFinite(tituloId) || tituloId <= 0) {
      throw new ApiException(400, 'El título del servicio especial es obligatorio');
    }
    const titulo = await this.titulos.findById(tituloId);
    if (!titulo) throw new ApiException(404, 'Título de servicio especial no encontrado');

    const servicios = await this.repo.buscar(tituloId, desde, hasta);
    const ultimaTasa = await this.tasaRepo.findTopByOrderByIdDesc();

    const html = htmlServiciosEspeciales({
      titulo: titulo.nombre,
      rango: rangoFechas(desde, hasta),
      filas: servicios.map(servicioEspecialJson),
      tasa: Number(ultimaTasa?.valor ?? 0),
      color,
      logoUri: this.logoDataUri(),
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
