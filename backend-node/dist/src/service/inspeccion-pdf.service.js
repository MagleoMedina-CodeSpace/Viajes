"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InspeccionPdfService = void 0;
exports.htmlInspeccionPreOperacional = htmlInspeccionPreOperacional;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
const chromium_1 = require("../common/chromium");
const gastos_seccion_builder_1 = require("./gastos-seccion.builder");
const SECCIONES = [
    {
        titulo: 'A. Motor y Fluidos (Con motor apagado y en frío)',
        puntos: [
            { n: 1, texto: 'Nivel de aceite de motor' },
            { n: 2, texto: 'Nivel de líquido refrigerante (radiador / tanque de expansión)' },
            { n: 3, texto: 'Nivel de líquido de frenos y embrague' },
            { n: 4, texto: 'Nivel de aceite hidráulico (dirección / sistema de levante)' },
            { n: 5, texto: 'Nivel de agua limpia parabrisas' },
            {
                n: 6,
                texto: 'Ausencia de fugas visibles debajo de la unidad (aceite, agua, combustible)',
            },
            { n: 7, texto: 'Estado y tensión de correas y mangueras visibles' },
        ],
    },
    {
        titulo: 'B. Neumáticos y Tren Rodante',
        puntos: [
            { n: 8, texto: 'Presión de aire visual y con calibrador (delanteros y traseros)' },
            {
                n: 9,
                texto: 'Profundidad de dibujo (banda de rodamiento sin desgaste irregular)',
            },
            {
                n: 10,
                texto: 'Ausencia de cortes, protuberancias ("chichones") o piedras incrustadas',
            },
            {
                n: 11,
                texto: 'Tuercas / espárragos completos y bien apretados (sin óxido de movimiento)',
            },
            { n: 12, texto: 'Neumático de repuesto en buen estado y con presión adecuada' },
        ],
    },
    {
        titulo: 'C. Sistema de Luces y Electricidad',
        puntos: [
            { n: 13, texto: 'Luces delanteras (bajas, altas y cocuyos/posición)' },
            {
                n: 14,
                texto: 'Luces de freno, cruce (direccionales) e intermitentes de emergencia',
            },
            { n: 15, texto: 'Luces de retroceso y alarma sonora de reversa' },
            {
                n: 16,
                texto: 'Luces de placa, gálibo (techo/laterales) y cintas reflectivas limpias',
            },
            { n: 17, texto: 'Batería (bornes limpios, firmes y sin sulfatación)' },
        ],
    },
    {
        titulo: 'D. Cabina, Mandos y Frenos (Con motor encendido)',
        puntos: [
            {
                n: 18,
                texto: 'Indicadores del tablero (testigos de falla, presión aceite, temperatura, alternador)',
            },
            {
                n: 19,
                texto: 'Presión de aire del sistema de frenos (carga normal y sin fugas audibles)',
            },
            {
                n: 20,
                texto: 'Funcionamiento de freno de servicio y freno de estacionamiento (seguridad)',
            },
            { n: 21, texto: 'Dirección sin holguras excesivas ni ruidos anormales' },
            { n: 22, texto: 'Bocina (corneta) y limpiaparabrisas (plumillas en buen estado)' },
            {
                n: 23,
                texto: 'Espejos retrovisores (limpios, firmes y sin roturas) y parabrisas',
            },
            { n: 24, texto: 'Cinturón de seguridad operativo' },
        ],
    },
    {
        titulo: 'E. Equipo de Seguridad y Documentación',
        puntos: [
            { n: 25, texto: 'Extintor de incendios vigente, presurizado y de fácil acceso' },
            {
                n: 26,
                texto: 'Triángulos de seguridad (2), tacos/cuñas de bloqueo y chaleco reflectivo',
            },
            {
                n: 27,
                texto: 'Gato hidráulico, llave de cruz y herramientas básicas',
            },
            { n: 28, texto: 'Botiquín de primeros auxilios' },
            {
                n: 29,
                texto: 'Documentación obligatoria vigente (Certificado de registro, póliza RCV, permisos)',
            },
        ],
    },
    {
        titulo: 'F. Específico: Autobuses (Marcar N/A si es camión o vehículo a gasolina)',
        puntos: [
            {
                n: 30,
                texto: 'Trampa de agua / separador y tanques de aire: vaciada/drenada y sin fugas',
            },
            {
                n: 31,
                texto: 'Puertas de servicio y emergencia: apertura/cierre suave, seguros y salida libre',
            },
            {
                n: 32,
                texto: 'Interior y seguridad de pasajeros: pisos limpios, pasamanos firmes, asientos anclados',
            },
            {
                n: 33,
                texto: 'Climatización y ventilación: aire acondicionado / extractores / desempañador',
            },
            {
                n: 34,
                texto: 'Iluminación interior y de ruta: luces de salón, escalones y letrero de ruta',
            },
        ],
    },
    {
        titulo: 'G. Específico: Vehículos a Gasolina (Marcar N/A si es diésel)',
        puntos: [
            {
                n: 35,
                texto: 'Arranque y marcha mínima (ralentí): encendido rápido, sin fallas ni tironeos',
            },
            {
                n: 36,
                texto: 'Sistema de combustible: tapa con sello íntegro y sin olor a gasolina',
            },
            {
                n: 37,
                texto: 'Sistema de encendido: cables de bujías/bobinas en buen estado y sin humedad',
            },
            {
                n: 38,
                texto: 'Escape y emisiones: sin fugas en tubo de escape, humo anormal o ruidos',
            },
        ],
    },
];
const casilla = (texto) => `<span class="box"></span> ${texto}`;
const filasPuntos = SECCIONES.map((seccion) => `
    <tr class="seccion"><td colspan="6">${(0, gastos_seccion_builder_1.escapar)(seccion.titulo)}</td></tr>
    ${seccion.puntos
    .map((p) => `
      <tr>
        <td class="n">${p.n}</td>
        <td>${(0, gastos_seccion_builder_1.escapar)(p.texto)}</td>
        <td class="c"></td>
        <td class="c"></td>
        <td class="c"></td>
        <td></td>
      </tr>`)
    .join('')}`).join('');
function htmlInspeccionPreOperacional(logoUri = '') {
    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter portrait; margin: 10mm; }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            font-size: 9.5px;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          .cab { text-align: center; margin-bottom: 6px; }
          .logo { height: 48px; margin-bottom: 2px; }
          .slogan { font-size: 9px; font-weight: 500; margin-bottom: 3px; }
          h1 {
            font-size: 14px; font-weight: 800; color: #26324a;
            letter-spacing: 0.4px; margin: 0 0 2px; text-transform: uppercase;
          }
          .subtitulo { font-size: 10px; color: #374151; margin: 0 0 4px; }
          .meta {
            display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 18px;
            font-size: 9.5px; color: #111827; margin-bottom: 6px;
          }
          .datos {
            display: flex; flex-wrap: wrap; gap: 3px 16px;
            font-size: 9.5px; border: 1px solid #c9d2e0; padding: 6px 8px;
            margin-bottom: 6px;
          }
          .datos span { white-space: nowrap; }
          .box {
            display: inline-block; width: 9px; height: 9px;
            border: 1px solid #1f2937; margin: 0 3px 0 6px; vertical-align: -1px;
          }
          .leyenda { font-size: 9px; margin-bottom: 4px; color: #374151; }
          table { width: 100%; border-collapse: collapse; }
          th, td {
            border: 1px solid #9aa7ba;
            padding: 3px 4px;
            font-size: 9px;
            text-align: left;
            vertical-align: top;
          }
          th {
            background: #26324a; color: #ffffff;
            font-size: 8px; text-transform: uppercase; text-align: center;
          }
          td.n { text-align: center; white-space: nowrap; }
          td.c { text-align: center; }
          tr.seccion td {
            background: #dfe6ef; color: #26324a;
            font-weight: bold; font-size: 9px;
            text-transform: uppercase;
          }
          tbody tr { page-break-inside: avoid; }
        </style>
      </head>
      <body>
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <div class="slogan">Sin pausa, sin excusas, sin limites</div>
          <h1>Formulario de Inspección Pre-Operacional</h1>
          <p class="subtitulo">
            Checklist Preventivo de Salida — Flota Mixta (Camiones / Autobuses / Vehículos a Gasolina)
          </p>
          <div class="meta">
            <span><strong>Fecha:</strong> ____ / ____ / 202__</span>
            <span><strong>Hora salida:</strong> ____ : ____ AM/PM</span>
          </div>
        </div>

        <div class="datos">
          <span>
            <strong>Unidad:</strong>${casilla('Camión')}${casilla('Autobús')}${casilla('Gasolina')}
          </span>
          <span><strong>Placa / N°:</strong> ________________</span>
          <span><strong>Marca/Mod:</strong> ________________</span>
          <span><strong>Km actual:</strong> ____________ km</span>
          <span><strong>Comb:</strong>${casilla('¼')}${casilla('½')}${casilla('¾')}${casilla('F')}</span>
          <span><strong>Conductor asignado:</strong> ______________________________________</span>
          <span><strong>C.I. / Licencia:</strong> ________________________</span>
          <span><strong>Ruta / Destino:</strong> ______________________________________________________</span>
        </div>

        <div class="leyenda">
          Marcar con ✔ según estado real antes de iniciar viaje. Leyenda:
          <strong>[B]</strong> Bueno / Operativo &nbsp;|&nbsp;
          <strong>[M]</strong> Malo / Requiere atención &nbsp;|&nbsp;
          <strong>[N/A]</strong> No aplica
        </div>

        <table>
          <colgroup>
            <col style="width: 5%" />
            <col style="width: 54%" />
            <col style="width: 5%" />
            <col style="width: 5%" />
            <col style="width: 5%" />
            <col style="width: 26%" />
          </colgroup>
          <thead>
            <tr>
              <th>N°</th>
              <th>Punto de Inspección</th>
              <th>B</th>
              <th>M</th>
              <th>N/A</th>
              <th>Observaciones</th>
            </tr>
          </thead>
          <tbody>${filasPuntos}</tbody>
        </table>
      </body>
      </html>
    `;
}
let InspeccionPdfService = class InspeccionPdfService {
    async crearPdfPlantilla() {
        const html = htmlInspeccionPreOperacional(this.logoDataUri());
        const browser = await (0, chromium_1.lanzarChrome)();
        try {
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'load' });
            const pdfUint8 = await page.pdf({ printBackground: true, preferCSSPageSize: true });
            return Buffer.from(pdfUint8);
        }
        finally {
            await browser.close();
        }
    }
    logoDataUri() {
        const logoPath = (0, path_1.join)(process.cwd(), 'assets', 'logo.jpg');
        if ((0, fs_1.existsSync)(logoPath)) {
            return `data:image/jpeg;base64,${(0, fs_1.readFileSync)(logoPath).toString('base64')}`;
        }
        return '';
    }
};
exports.InspeccionPdfService = InspeccionPdfService;
exports.InspeccionPdfService = InspeccionPdfService = __decorate([
    (0, common_1.Injectable)()
], InspeccionPdfService);
//# sourceMappingURL=inspeccion-pdf.service.js.map