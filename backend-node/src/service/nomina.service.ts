import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { lanzarChrome } from '../common/chromium';
import { dateOnlyToMillis, round2, toIsoDate } from '../common/dates';
import { Viaje } from '../domain/viaje.entity';
import { ServicioEspecial } from '../domain/servicio-especial.entity';
import { NominaConcepto } from '../domain/nomina-concepto.entity';
import { Chofer } from '../domain/chofer.entity';
import { ViajeRepository } from '../repo/viaje.repository';
import { ServicioEspecialRepository } from '../repo/servicio-especial.repository';
import { TasaRepository } from '../repo/tasa.repository';
import { NominaConceptoRepository } from '../repo/nomina-concepto.repository';
import { ChoferRepository } from '../repo/chofer.repository';
import { nominaConceptoJson } from '../common/serialize';
import { ApiException, ApiValidationException } from '../web/api-exception';
import {
  escapar,
  fechaCorta,
  formatearDinero,
  rangoFechas,
} from './gastos-seccion.builder';

export type OrigenNomina = 'NORMAL' | 'PERSONALIZADO' | 'SERVICIO ESPECIAL';

/** Un viaje o servicio especial que aporta al resumen de un chofer. */
export interface FilaDetalleNomina {
  id: number;
  origen: OrigenNomina;
  titulo: string;
  /** Grupo del resumen: empresa (normal) o título (personalizado/servicio). */
  grupo: string;
  fechaInicio?: string;
  fechaFin?: string;
  vehiculo: string;
  recorrido: string;
  gastosVarios: string;
  gastosVariosBs: number;
  gastosVariosUsd: number;
  /** Litros extra de gasoil surtidos al camión (campo Litros). */
  litros: number;
  /** Litros equivalentes calculados desde Gasoil Bs, tasa y precio por litro. */
  litrosCalculados: number;
  viaticosBs: number;
  viaticosUsd: number;
  peajesBs: number;
  peajesUsd: number;
  gasoilBs: number;
  gasoilUsd: number;
  caletaBs: number;
  caletaUsd: number;
  pagoChoferBs: number;
  pagoChoferUsd: number;
  tasa: number;
  totalGastosBs: number;
  totalGastosUsd: number;
  totalGastosViajesBs: number;
  totalGastosViajesUsd: number;
}

/** Viajes de un chofer agrupados por empresa o título, con lo pagado al chofer. */
export interface GrupoNomina {
  grupo: string;
  viajes: number;
  montoUsd: number;
}

/** Resumen de nómina de un chofer dentro del intervalo consultado. */
export interface FilaNomina {
  choferId: number | null;
  chofer: string;
  vehiculos: string[];
  recorridos: string[];
  detalle: FilaDetalleNomina[];
  grupos: GrupoNomina[];
  fechaInicio?: string;
  fechaFin?: string;
  viajes: number;
  viaticosBs: number;
  viaticosUsd: number;
  peajesBs: number;
  peajesUsd: number;
  gasoilLitros: number;
  gasoilBs: number;
  gasoilUsd: number;
  gastosVariosBs: number;
  gastosVariosUsd: number;
  caletaBs: number;
  caletaUsd: number;
  totalGastosBs: number;
  totalGastosUsd: number;
  pagoChoferBs: number;
  pagoChoferUsd: number;
  totalGastosViajesBs: number;
  totalGastosViajesUsd: number;
}

const num = (v: number | null | undefined): number => Number(v) || 0;

const isoDe = (v: Date | string | null | undefined): string | undefined => {
  if (v == null) return undefined;
  if (typeof v === 'string') return v.slice(0, 10);
  return toIsoDate(v);
};

const nombreChofer = (c?: { id?: number; nombre?: string | null; apellido?: string | null } | null) => {
  const nombre = [c?.nombre, c?.apellido].filter((x) => x && x.trim()).join(' ').trim();
  return nombre || (c?.id != null ? `Chofer #${c.id}` : 'SIN CHOFER');
};

/** El chofer «PRIVADO» (viajes particulares) no entra en la nómina. */
const esChoferPrivado = (
  c?: { nombre?: string | null; apellido?: string | null } | null,
): boolean =>
  [c?.nombre, c?.apellido]
    .filter((x) => x && x.trim())
    .join(' ')
    .trim()
    .toUpperCase() === 'PRIVADO';

const etiquetaVehiculo = (v?: {
  tipo?: string | null;
  marca?: string | null;
  modelo?: string | null;
  placa?: string | null;
} | null): string => {
  const tipo = v?.tipo?.trim();
  if (tipo) return tipo;
  const marcaModelo = [v?.marca, v?.modelo]
    .filter((x) => x && x.trim())
    .join(' ')
    .trim();
  return marcaModelo || v?.placa?.trim() || 'SIN VEHÍCULO';
};

interface Acumulador
  extends Omit<FilaNomina, 'vehiculos' | 'recorridos' | 'detalle' | 'grupos'> {
  vehiculos: Set<string>;
  recorridos: Set<string>;
  detalle: FilaDetalleNomina[];
  grupos: Map<string, GrupoNomina>;
}

const acumulador = (choferId: number | null, chofer: string): Acumulador => ({
  choferId,
  chofer,
  vehiculos: new Set<string>(),
  recorridos: new Set<string>(),
  detalle: [],
  grupos: new Map<string, GrupoNomina>(),
  fechaInicio: undefined,
  fechaFin: undefined,
  viajes: 0,
  viaticosBs: 0,
  viaticosUsd: 0,
  peajesBs: 0,
  peajesUsd: 0,
  gasoilLitros: 0,
  gasoilBs: 0,
  gasoilUsd: 0,
  gastosVariosBs: 0,
  gastosVariosUsd: 0,
  caletaBs: 0,
  caletaUsd: 0,
  totalGastosBs: 0,
  totalGastosUsd: 0,
  pagoChoferBs: 0,
  pagoChoferUsd: 0,
  totalGastosViajesBs: 0,
  totalGastosViajesUsd: 0,
});

const agregarFechas = (g: Acumulador, inicio?: string, fin?: string) => {
  if (inicio) {
    if (!g.fechaInicio || inicio < g.fechaInicio) g.fechaInicio = inicio;
    if (!g.fechaFin || inicio > g.fechaFin) g.fechaFin = inicio;
  }
  if (fin && (!g.fechaFin || fin > g.fechaFin)) g.fechaFin = fin;
};

const detalleNomina = (datos: {
  id: number;
  origen: OrigenNomina;
  titulo?: string | null;
  grupo: string;
  fechaInicio?: string;
  fechaFin?: string;
  vehiculo: string;
  recorrido: string;
  gastosVarios?: string;
  gastosVariosBs?: number;
  litros?: number;
  viaticosBs?: number;
  peajesBs?: number;
  gasoilBs?: number;
  precioLitroGasoil?: number;
  caletaBs?: number;
  pagoChoferBs?: number;
  tasa?: number;
  tasaReferencial?: number;
}): FilaDetalleNomina => {
  const tasa = num(datos.tasa);
  const tasaReferencial = num(datos.tasaReferencial);
  const viaticosBs = round2(num(datos.viaticosBs));
  const peajesBs = round2(num(datos.peajesBs));
  const gasoilBs = round2(num(datos.gasoilBs));
  const precioLitroGasoil = num(datos.precioLitroGasoil) || 1;
  const litros = round2(num(datos.litros));
  const litrosCalculados =
    tasa > 0 ? round2(gasoilBs / tasa / precioLitroGasoil) : 0;
  const gastosVariosBs = round2(num(datos.gastosVariosBs));
  const caletaBs = round2(num(datos.caletaBs));
  const pagoChoferRegistradoBs = round2(num(datos.pagoChoferBs));
  const aUsd = (bs: number) => (tasa > 0 ? round2(bs / tasa) : 0);
  const viaticosUsd = aUsd(viaticosBs);
  const peajesUsd = aUsd(peajesBs);
  const gasoilUsd = aUsd(gasoilBs);
  const gastosVariosUsd = aUsd(gastosVariosBs);
  const caletaUsd = aUsd(caletaBs);
  const pagoChoferUsd = aUsd(pagoChoferRegistradoBs);
  const pagoChoferBs =
    tasaReferencial > 0
      ? round2(pagoChoferUsd * tasaReferencial)
      : pagoChoferRegistradoBs;
  const totalGastosBs = round2(
    viaticosBs + peajesBs + gasoilBs + gastosVariosBs,
  );
  const totalGastosUsd = round2(
    viaticosUsd + peajesUsd + gasoilUsd + gastosVariosUsd,
  );
  return {
    id: datos.id,
    origen: datos.origen,
    titulo: datos.titulo?.trim() ?? '',
    grupo: datos.grupo,
    fechaInicio: datos.fechaInicio,
    fechaFin: datos.fechaFin,
    vehiculo: datos.vehiculo,
    recorrido: datos.recorrido,
    gastosVarios: datos.gastosVarios?.trim() ?? '',
    gastosVariosBs,
    gastosVariosUsd,
    litros,
    litrosCalculados,
    viaticosBs,
    viaticosUsd,
    peajesBs,
    peajesUsd,
    gasoilBs,
    gasoilUsd,
    caletaBs,
    caletaUsd,
    pagoChoferBs,
    pagoChoferUsd,
    tasa,
    totalGastosBs,
    totalGastosUsd,
    totalGastosViajesBs: round2(totalGastosBs + pagoChoferBs),
    totalGastosViajesUsd: round2(totalGastosUsd + pagoChoferUsd),
  };
};

const sumarDetalle = (g: Acumulador, d: FilaDetalleNomina) => {
  g.detalle.push(d);
  g.viajes += 1;
  const grupo = g.grupos.get(d.grupo) ?? { grupo: d.grupo, viajes: 0, montoUsd: 0 };
  grupo.viajes += 1;
  grupo.montoUsd = round2(grupo.montoUsd + d.pagoChoferUsd);
  g.grupos.set(d.grupo, grupo);
  agregarFechas(g, d.fechaInicio, d.fechaFin);
  g.vehiculos.add(d.vehiculo);
  g.recorridos.add(d.recorrido);
  g.viaticosBs += d.viaticosBs;
  g.viaticosUsd += d.viaticosUsd;
  g.peajesBs += d.peajesBs;
  g.peajesUsd += d.peajesUsd;
  g.gasoilLitros += d.litrosCalculados;
  g.gasoilBs += d.gasoilBs;
  g.gasoilUsd += d.gasoilUsd;
  g.gastosVariosBs += d.gastosVariosBs;
  g.gastosVariosUsd += d.gastosVariosUsd;
  g.caletaBs += d.caletaBs;
  g.caletaUsd += d.caletaUsd;
  g.pagoChoferBs += d.pagoChoferBs;
  g.pagoChoferUsd += d.pagoChoferUsd;
};

/**
 * Agrupa viajes normales, personalizados y servicios especiales por chofer.
 * Los montos en Bs de cada registro se convierten a $ con su propia tasa.
 * El pago contratado de servicios especiales no forma parte de la nómina.
 */
export function resumirNomina(
  viajes: Viaje[],
  servicios: ServicioEspecial[],
  tasaReferencial = 0,
): FilaNomina[] {
  const grupos = new Map<string, Acumulador>();

  const obtener = (chofer: Viaje['chofer'] | ServicioEspecial['chofer']): Acumulador => {
    const id = chofer?.id ?? null;
    const clave = id != null ? String(id) : `nombre:${nombreChofer(chofer)}`;
    let g = grupos.get(clave);
    if (!g) {
      g = acumulador(id, nombreChofer(chofer));
      grupos.set(clave, g);
    }
    return g;
  };

  for (const v of viajes) {
    if (esChoferPrivado(v.chofer)) continue;
    const g = obtener(v.chofer);
    const recorrido = v.recorrido?.trim() || v.tituloViaje?.nombre?.trim() || '—';
    sumarDetalle(
      g,
      detalleNomina({
        id: v.id,
        origen: v.tituloViaje ? 'PERSONALIZADO' : 'NORMAL',
        titulo: v.tituloViaje?.nombre ?? '',
        grupo:
          v.tituloViaje?.nombre?.trim() ||
          v.empresa?.nombre?.trim() ||
          'SIN EMPRESA',
        fechaInicio: isoDe(v.fechaInicio),
        fechaFin: isoDe(v.fechaFin),
        vehiculo: etiquetaVehiculo(v.vehiculo),
        recorrido,
        gastosVarios: (v.gastos ?? [])
          .slice()
          .sort((a, b) => a.id - b.id)
          .map((g) => g.descripcion?.trim())
          .filter(Boolean)
          .join(' · '),
        gastosVariosBs: (v.gastos ?? []).reduce((s, g) => s + num(g.monto), 0),
        litros: num(v.litros),
        viaticosBs: num(v.viaticos),
        peajesBs: num(v.peajes),
        gasoilBs: num(v.combustible),
        precioLitroGasoil: num(v.precioLitroGasoil),
        caletaBs: num(v.caleta),
        pagoChoferBs: num(v.pagoChofer),
        tasa: num(v.tasa),
        tasaReferencial,
      }),
    );
  }

  for (const s of servicios) {
    if (esChoferPrivado(s.chofer)) continue;
    const g = obtener(s.chofer);
    sumarDetalle(
      g,
      detalleNomina({
        id: s.id,
        origen: 'SERVICIO ESPECIAL',
        titulo: s.tituloServicio?.nombre ?? '',
        grupo: s.tituloServicio?.nombre?.trim() || 'SERVICIO ESPECIAL',
        fechaInicio: isoDe(s.fecha),
        fechaFin: isoDe(s.fecha),
        vehiculo: etiquetaVehiculo(s.vehiculo),
        recorrido: s.tituloServicio?.nombre?.trim() || '—',
        litros: num(s.litros),
        peajesBs: num(s.peajesBs),
        gasoilBs: num(s.gastoCombustibleBs),
        precioLitroGasoil: num(s.precioLitroGasoil),
        caletaBs: num(s.caleta),
        pagoChoferBs: num(s.pagoChoferBs),
        tasa: num(s.tasa),
        tasaReferencial,
      }),
    );
  }

  return [...grupos.values()]
    .map((g) => {
      const totalGastosBs = round2(
        g.viaticosBs + g.peajesBs + g.gasoilBs + g.gastosVariosBs,
      );
      const totalGastosUsd = round2(
        g.viaticosUsd + g.peajesUsd + g.gasoilUsd + g.gastosVariosUsd,
      );
      const pagoChoferBs = round2(g.pagoChoferBs);
      const pagoChoferUsd = round2(g.pagoChoferUsd);
      return {
        choferId: g.choferId,
        chofer: g.chofer,
        vehiculos: [...g.vehiculos],
        recorridos: [...g.recorridos],
        detalle: g.detalle
          .slice()
          .sort(
            (a, b) =>
              String(a.fechaInicio ?? '').localeCompare(String(b.fechaInicio ?? '')) ||
              a.origen.localeCompare(b.origen) ||
              a.id - b.id,
          ),
        grupos: [...g.grupos.values()].sort((a, b) =>
          a.grupo.localeCompare(b.grupo, 'es', { sensitivity: 'base' }),
        ),
        fechaInicio: g.fechaInicio,
        fechaFin: g.fechaFin,
        viajes: g.viajes,
        viaticosBs: round2(g.viaticosBs),
        viaticosUsd: round2(g.viaticosUsd),
        peajesBs: round2(g.peajesBs),
        peajesUsd: round2(g.peajesUsd),
        gasoilLitros: round2(g.gasoilLitros),
        gasoilBs: round2(g.gasoilBs),
        gasoilUsd: round2(g.gasoilUsd),
        gastosVariosBs: round2(g.gastosVariosBs),
        gastosVariosUsd: round2(g.gastosVariosUsd),
        caletaBs: round2(g.caletaBs),
        caletaUsd: round2(g.caletaUsd),
        totalGastosBs,
        totalGastosUsd,
        pagoChoferBs,
        pagoChoferUsd,
        totalGastosViajesBs: round2(totalGastosBs + pagoChoferBs),
        totalGastosViajesUsd: round2(totalGastosUsd + pagoChoferUsd),
      };
    })
    .sort((a, b) =>
      a.chofer.localeCompare(b.chofer, 'es', { sensitivity: 'base' }),
    );
}

/** Fila del resumen de pagos por chofer (hoja tipo «Pagos personal»). */
export interface FilaResumenNomina {
  choferId: number | null;
  chofer: string;
  grupos: GrupoNomina[];
  viajes: number;
  montoUsd: number;
  montoBs: number;
  descuentoUsd: number;
  descuentoBs: number;
  aPagarUsd: number;
  aPagarBs: number;
}

export interface ExtraResumenNomina {
  id: number;
  fecha?: string;
  descripcion: string;
  montoUsd: number;
  montoBs: number;
}

export interface ResumenNomina {
  tasa: number;
  filas: FilaResumenNomina[];
  extras: ExtraResumenNomina[];
  conceptos: ReturnType<typeof nominaConceptoJson>[];
  totalNominaUsd: number;
  totalNominaBs: number;
}

/**
 * Resumen de pagos: por chofer, viajes agrupados (empresa/título) con lo
 * pagado al chofer en $, menos sus descuentos, más los gastos extras del
 * intervalo. Los Bs usan la tasa referencial.
 */
export function resumenNomina(
  filas: FilaNomina[],
  conceptos: NominaConcepto[],
  tasa: number,
): ResumenNomina {
  const aBs = (usd: number) => (tasa > 0 ? round2(usd * tasa) : 0);
  const descuentos = new Map<number, number>();
  const extras: ExtraResumenNomina[] = [];
  for (const c of conceptos) {
    const monto = round2(num(c.montoUsd));
    if (c.tipo === 'descuento' && c.chofer?.id != null) {
      descuentos.set(c.chofer.id, round2((descuentos.get(c.chofer.id) ?? 0) + monto));
    } else if (c.tipo === 'extra') {
      extras.push({
        id: c.id,
        fecha: c.fecha == null ? undefined : toIsoDate(c.fecha),
        descripcion: c.descripcion?.trim() || 'EXTRA',
        montoUsd: monto,
        montoBs: aBs(monto),
      });
    }
  }

  const resumenFilas: FilaResumenNomina[] = filas.map((f) => {
    const montoUsd = round2(f.grupos.reduce((s, g) => s + g.montoUsd, 0));
    const descuentoUsd = f.choferId != null ? descuentos.get(f.choferId) ?? 0 : 0;
    const aPagarUsd = round2(montoUsd - descuentoUsd);
    return {
      choferId: f.choferId,
      chofer: f.chofer,
      grupos: f.grupos,
      viajes: f.viajes,
      montoUsd,
      montoBs: aBs(montoUsd),
      descuentoUsd,
      descuentoBs: aBs(descuentoUsd),
      aPagarUsd,
      aPagarBs: aBs(aPagarUsd),
    };
  });

  const totalNominaUsd = round2(
    resumenFilas.reduce((s, f) => s + f.aPagarUsd, 0) +
      extras.reduce((s, e) => s + e.montoUsd, 0),
  );

  return {
    tasa,
    filas: resumenFilas,
    extras,
    conceptos: conceptos.map(nominaConceptoJson),
    totalNominaUsd,
    totalNominaBs: aBs(totalNominaUsd),
  };
}

/** Celda numérica del resumen: vacía si es 0. */
const importe = (valor: number): string => (valor ? formatearDinero(valor) : '-');

const CSS_RESUMEN_NOMINA = `
  .resumen-nomina { font-family: Arial, Helvetica, sans-serif; color: #1f2937; }
  .resumen-nomina .cab { text-align: center; margin-bottom: 10px; }
  .resumen-nomina .logo { height: 52px; margin-bottom: 4px; }
  .resumen-nomina h1 {
    font-size: 14px; font-weight: 800; color: #26324a;
    letter-spacing: 0.6px; margin: 0 0 3px; text-transform: uppercase;
  }
  .resumen-nomina .rango { font-size: 10px; color: #4b5563; margin: 0; }
  .resumen-nomina .tasa { font-size: 9.5px; font-weight: 700; margin: 3px 0 0; }
  .resumen-nomina table {
    width: 100%; max-width: 100%;
    border-collapse: collapse; table-layout: fixed;
  }
  .resumen-nomina th, .resumen-nomina td {
    width: auto;
    border: 1px solid #9aa7ba;
    padding: 5px 6px;
    font-size: 8.5px;
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  .resumen-nomina th {
    background: #26324a; color: #ffffff;
    font-size: 7.5px; text-transform: uppercase; text-align: center;
  }
  .resumen-nomina th.num, .resumen-nomina td.num {
    text-align: right;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .resumen-nomina td.chofer { font-weight: 700; text-transform: uppercase; }
  .resumen-nomina tbody tr.par td { background: #f4f6fa; }
  .resumen-nomina tr.extra td { font-style: italic; }
  .resumen-nomina tr.total td {
    background: #dde6f5; font-weight: 800; font-size: 9px;
    border-top: 2px solid #26324a;
  }
  .resumen-nomina .vacio {
    text-align: center; color: #6b7280; font-style: italic; padding: 16px;
  }
`;

const contenidoNominaResumen = (
  resumen: ResumenNomina,
  rango: string,
  logoUri = '',
): string => {
  const filas = resumen.filas
    .map(
      (f, i) => `
      <tr${i % 2 ? ' class="par"' : ''}>
        <td class="chofer">${escapar(f.chofer)}</td>
        <td>${f.grupos
          .map((g) => `${g.viajes} VIAJES ${escapar(g.grupo.toUpperCase())}`)
          .join('<br>')}</td>
        <td class="num">${importe(f.montoUsd)}</td>
        <td class="num">${importe(f.montoBs)}</td>
        <td class="num">${importe(f.descuentoUsd)}</td>
        <td class="num">${importe(f.aPagarUsd)}</td>
        <td class="num">${importe(f.aPagarBs)}</td>
      </tr>`,
    )
    .join('');
  const extras = resumen.extras
    .map(
      (e) => `
      <tr class="extra">
        <td class="chofer">${escapar(e.descripcion)}</td>
        <td>${e.fecha ? fechaCorta(e.fecha) : ''}</td>
        <td class="num">${importe(e.montoUsd)}</td>
        <td class="num">${importe(e.montoBs)}</td>
        <td class="num">-</td>
        <td class="num">${importe(e.montoUsd)}</td>
        <td class="num">${importe(e.montoBs)}</td>
      </tr>`,
    )
    .join('');
  const totalDescUsd = round2(resumen.filas.reduce((s, f) => s + f.descuentoUsd, 0));

  return `
    <section class="resumen-nomina">
      <div class="cab">
        ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
        <h1>Pagos personal</h1>
        <p class="rango">DEL ${escapar(rango)}</p>
        <p class="tasa">TASA: ${
          resumen.tasa > 0
            ? `Bs ${formatearDinero(resumen.tasa)} / $`
            : 'sin tasa registrada'
        }</p>
      </div>
      <table>
        <colgroup>
          <col style="width: 16%" />
          <col style="width: 28%" />
          <col style="width: 11%" />
          <col style="width: 13%" />
          <col style="width: 10%" />
          <col style="width: 10%" />
          <col style="width: 12%" />
        </colgroup>
        <thead>
          <tr>
            <th>Chofer</th>
            <th>Viajes</th>
            <th class="num">Monto $</th>
            <th class="num">Monto Bs</th>
            <th class="num">Descuento $</th>
            <th class="num">A pagar $</th>
            <th class="num">Total Bs</th>
          </tr>
        </thead>
        <tbody>
          ${
            filas ||
            '<tr><td colspan="7" class="vacio">Sin viajes ni servicios en este intervalo.</td></tr>'
          }
          ${extras}
        </tbody>
        <tfoot>
          <tr class="total">
            <td colspan="2">Total nómina</td>
            <td class="num">${importe(resumen.totalNominaUsd)}</td>
            <td class="num">${importe(resumen.totalNominaBs)}</td>
            <td class="num">${importe(totalDescUsd)}</td>
            <td class="num">${importe(resumen.totalNominaUsd)}</td>
            <td class="num">${importe(resumen.totalNominaBs)}</td>
          </tr>
        </tfoot>
      </table>
    </section>`;
};

/** Hoja de «Pagos personal»: resumen de nómina por chofer, extras y total. */
export function htmlNominaResumen(
  resumen: ResumenNomina,
  rango: string,
  logoUri = '',
): string {
  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter portrait; margin: 10mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          ${CSS_RESUMEN_NOMINA}
        </style>
      </head>
      <body>
        ${contenidoNominaResumen(resumen, rango, logoUri)}
      </body>
      </html>
    `;
}

const celda = (valor: number): string =>
  valor ? formatearDinero(valor) : '-';

const fecha = (valor?: string): string => (valor ? fechaCorta(valor) : '-');

/** HTML del PDF de nómina: una tabla por chofer, en páginas separadas. */
export function htmlNomina(
  filas: FilaNomina[],
  rango: string,
  logoUri = '',
  tasaReferencial = 0,
  resumen?: ResumenNomina,
): string {
  const cabecera = `
        <div class="cab">
          ${logoUri ? `<img class="logo" src="${logoUri}" alt="Logo" />` : ''}
          <h1>Nómina</h1>
          <p class="rango">${escapar(rango)}</p>
          <p class="tasa">TASA REFERENCIAL: ${
            tasaReferencial > 0
              ? `Bs ${formatearDinero(tasaReferencial)} / $`
              : '—'
          }</p>
        </div>`;
  const itemDetalle = (d: FilaDetalleNomina): string => {
    const fechas =
      d.fechaInicio && d.fechaFin && d.fechaFin !== d.fechaInicio
        ? `${fecha(d.fechaInicio)} al ${fecha(d.fechaFin)}`
        : fecha(d.fechaInicio);
    const titulo = d.titulo?.trim();
    return `<li><strong>${fechas}</strong>${titulo ? ` · ${escapar(titulo)}` : ''} · ${escapar(d.vehiculo)} · ${escapar(d.recorrido)}</li>`;
  };
  const bloques = filas
    .map(
      (f, indice) => `
      <section class="nomina-bloque${indice > 0 ? ' nueva-hoja' : ''}">
        ${cabecera}
        <div class="chofer">${escapar(f.chofer)}</div>

        <div class="meta">
          <div><span>FECHA INICIO</span><strong>${fecha(f.fechaInicio)}</strong></div>
          <div><span>FECHA TERMINO</span><strong>${fecha(f.fechaFin)}</strong></div>
          <div><span>VIAJES</span><strong>${f.viajes}</strong></div>
        </div>

        <div class="detalle-titulo">Detalle de viajes</div>
        <ul class="detalle-viajes">
          ${f.detalle.map(itemDetalle).join('')}
        </ul>

        <table>
          <thead>
            <tr>
              <th>GASTOS VIAJES</th>
              <th class="num">LITROS</th>
              <th class="num">DOLAR</th>
              <th class="num">BOLIVARES</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>VIATICOS</td><td></td><td class="num">${celda(f.viaticosUsd)}</td><td class="num">${celda(f.viaticosBs)}</td></tr>
            <tr><td>PEAJES</td><td></td><td class="num">${celda(f.peajesUsd)}</td><td class="num">${celda(f.peajesBs)}</td></tr>
            <tr><td>GASOIL</td><td class="num">${celda(f.gasoilLitros)}</td><td class="num">${celda(f.gasoilUsd)}</td><td class="num">${celda(f.gasoilBs)}</td></tr>
            ${
              f.gastosVariosBs || f.gastosVariosUsd
                ? `<tr><td>GASTOS VARIOS</td><td></td><td class="num">${celda(f.gastosVariosUsd)}</td><td class="num">${celda(f.gastosVariosBs)}</td></tr>`
                : ''
            }
            <tr class="total"><td>TOTAL GASTOS</td><td></td><td class="num">${celda(f.totalGastosUsd)}</td><td class="num">${celda(f.totalGastosBs)}</td></tr>
            <tr class="total pago-chofer"><td>PAGO CHOFER</td><td></td><td class="num">${celda(f.pagoChoferUsd)}</td><td class="num">${celda(f.pagoChoferBs)}</td></tr>
            <tr class="total"><td>TOTAL GTS VIAJES</td><td></td><td class="num">${celda(f.totalGastosViajesUsd)}</td><td class="num">${celda(f.totalGastosViajesBs)}</td></tr>
          </tbody>
        </table>

        <div class="pago-final">
          <span>PAGO CHOFER</span>
          <strong>${f.pagoChoferBs ? `Bs ${formatearDinero(f.pagoChoferBs)}` : '-'}</strong>
        </div>
      </section>`,
    )
    .join('');

  return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <style>
          @page { size: letter portrait; margin: 11mm 10mm; }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          .cab {
            text-align: center; margin-bottom: 12px;
            padding-bottom: 8px; border-bottom: 2px solid #c9a227;
          }
          .logo { max-width: 150px; height: auto; margin-bottom: 4px; }
          h1 {
            font-size: 15px; font-weight: 800; color: #17212f;
            letter-spacing: 0.6px; margin: 0 0 2px; text-transform: uppercase;
          }
          .rango { font-size: 10px; color: #4b5563; margin: 0; }
          .tasa {
            font-size: 9px; color: #1f2937; font-weight: 700;
            margin: 3px 0 0;
          }
          .nomina-bloque { page-break-inside: avoid; }
          .nomina-bloque.nueva-hoja { page-break-before: always; }
          .chofer {
            color: #000000; font-size: 16px; font-weight: 800;
            text-transform: uppercase; margin: 0 0 2px;
          }
          .detalle-titulo {
            margin: 8px 0 4px; font-size: 10px; font-weight: 800;
            color: #17212f; text-transform: uppercase; letter-spacing: 0.4px;
          }
          .detalle-viajes {
            margin: 0 0 10px; padding: 0 0 0 16px;
            font-size: 8.5px; line-height: 1.35; color: #1f2937;
          }
          .detalle-viajes li { margin: 0 0 4px; page-break-inside: avoid; }
          .detalle-viajes li::marker { color: #c9a227; }
          .detalle-viajes strong { color: #1f2937; }
          .sub {
            color: #1f5f3d; font-size: 10.5px; font-weight: 700;
            text-transform: uppercase; margin: 0 0 2px;
            overflow-wrap: anywhere;
          }
          .meta {
            display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 0; margin: 12px 0 8px; border: 1px solid #cbd5e1;
            border-radius: 4px; overflow: hidden;
          }
          .meta div {
            padding: 6px 8px; border-right: 1px solid #cbd5e1;
            font-size: 9px; background: #f8fafc;
          }
          .meta div:last-child { border-right: none; }
          .meta span { display: block; font-weight: 700; color: #475569; }
          .meta strong { display: block; font-size: 11px; margin-top: 2px; color: #17212f; }
          table {
            width: 100%; border-collapse: collapse; table-layout: fixed;
            border: 1px solid #cbd5e1; margin-bottom: 10px;
          }
          th, td {
            border: 1px solid #cbd5e1; padding: 5px 7px;
            font-size: 9.5px; text-align: center;
            overflow-wrap: anywhere; word-break: break-word;
          }
          th {
            font-size: 8.5px; font-weight: 800; color: #ffffff;
            background: #1f2937; text-transform: uppercase;
          }
          th:first-child, td:first-child { width: 42%; text-align: left; }
          th:nth-child(2), td:nth-child(2) { width: 16%; }
          th:nth-child(3), td:nth-child(3) { width: 20%; }
          th:nth-child(4), td:nth-child(4) { width: 22%; }
          th.num, td.num { text-align: right; white-space: nowrap; }
          tbody tr:nth-child(even) td { background: #f8fafc; }
          tr.total td {
            font-weight: 800; color: #1f2937; background: #e5e7eb !important;
          }
          tr.pago-chofer td {
            background: #334155 !important;
            color: #ffffff !important;
            font-weight: 800;
          }
          .pago-final {
            display: flex; justify-content: space-between; align-items: baseline;
            gap: 10px; color: #ffffff; background: #334155;
            padding: 7px 10px; border-radius: 4px;
            font-size: 12px; font-weight: 800;
            text-transform: uppercase; margin-top: 4px;
          }
          .pago-final strong { font-size: 14px; white-space: nowrap; }
          .vacio { text-align: center; color: #6b7280; font-style: italic; padding: 20px; }
          .hoja-resumen { page-break-after: always; break-after: page; }
          ${CSS_RESUMEN_NOMINA}
        </style>
      </head>
      <body>
        ${
          resumen
            ? `<div class="hoja-resumen">${contenidoNominaResumen(resumen, rango, logoUri)}</div>`
            : ''
        }
        ${
          bloques ||
          `${cabecera}<p class="vacio">Sin viajes ni servicios en este intervalo.</p>`
        }
      </body>
      </html>
    `;
}

@Injectable()
export class NominaService {
  constructor(
    private readonly viajes: ViajeRepository,
    private readonly servicios: ServicioEspecialRepository,
    private readonly tasaRepo: TasaRepository,
    private readonly conceptos: NominaConceptoRepository,
    private readonly choferes: ChoferRepository,
  ) {}

  private async tasaReferencial(): Promise<number> {
    const tasa = await this.tasaRepo.findTopByOrderByIdDesc();
    const valor = Number(tasa?.valor);
    return Number.isFinite(valor) && valor > 0 ? valor : 0;
  }

  private async consultarConTasa(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
    tasaReferencial?: number,
  ): Promise<FilaNomina[]> {
    const [viajes, servicios, tasa] = await Promise.all([
      this.viajes.buscarNomina(desde, hasta, choferId),
      this.servicios.buscarNomina(desde, hasta, choferId),
      tasaReferencial == null ? this.tasaReferencial() : Promise.resolve(tasaReferencial),
    ]);
    return resumirNomina(viajes, servicios, tasa);
  }

  async consultar(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
  ): Promise<FilaNomina[]> {
    return this.consultarConTasa(desde, hasta, choferId);
  }

  /** Resumen de pagos del intervalo: viajes agrupados, descuentos y extras. */
  async consultarResumen(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
  ): Promise<ResumenNomina> {
    const tasa = await this.tasaReferencial();
    const [filas, conceptos] = await Promise.all([
      this.consultarConTasa(desde, hasta, choferId, tasa),
      this.conceptos.buscar(desde, hasta),
    ]);
    // Con filtro de chofer se muestran sus descuentos y todos los extras.
    const visibles = choferId
      ? conceptos.filter((c) => c.tipo === 'extra' || c.chofer?.id === choferId)
      : conceptos;
    return resumenNomina(filas, visibles, tasa);
  }

  private async prepararConcepto(
    tipo: 'extra' | 'descuento',
    datos: {
      fecha?: string;
      choferId?: number;
      descripcion?: string;
      montoUsd?: number;
    },
  ) {
    const fecha = String(datos.fecha ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      throw new ApiValidationException({
        fecha: 'Formato de fecha inválido (AAAA-MM-DD)',
      });
    }
    const descripcion = String(datos.descripcion ?? '').trim();
    if (!descripcion) {
      throw new ApiValidationException({ descripcion: 'La descripción es obligatoria' });
    }
    const monto = Number(datos.montoUsd);
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new ApiValidationException({ montoUsd: 'El monto debe ser mayor que 0' });
    }

    let chofer: Chofer | null = null;
    if (tipo === 'descuento') {
      const id = Number(datos.choferId);
      if (!Number.isFinite(id) || id <= 0) {
        throw new ApiValidationException({ choferId: 'Seleccione un chofer' });
      }
      chofer = await this.choferes.findById(id);
      if (!chofer) throw new ApiException(404, 'Chofer no encontrado');
    }

    return {
      fecha: new Date(dateOnlyToMillis(fecha)),
      descripcion,
      montoUsd: round2(monto),
      chofer,
    };
  }

  /** Alta de un extra global o un descuento de chofer (monto en $). */
  async crearConcepto(datos: {
    tipo?: string;
    fecha?: string;
    choferId?: number;
    descripcion?: string;
    montoUsd?: number;
  }) {
    const tipo =
      datos.tipo === 'descuento' ? 'descuento' : datos.tipo === 'extra' ? 'extra' : '';
    if (!tipo) {
      throw new ApiValidationException({ tipo: 'Use "extra" o "descuento"' });
    }
    const valores = await this.prepararConcepto(tipo, datos);
    const concepto = new NominaConcepto();
    concepto.tipo = tipo;
    concepto.fecha = valores.fecha;
    concepto.descripcion = valores.descripcion;
    concepto.montoUsd = valores.montoUsd;
    concepto.chofer = valores.chofer;
    const guardado = await this.conceptos.save(concepto);
    return nominaConceptoJson(guardado);
  }

  /** Edición de un extra o descuento existente; no cambia su tipo. */
  async actualizarConcepto(
    id: number,
    datos: {
      fecha?: string;
      choferId?: number;
      descripcion?: string;
      montoUsd?: number;
    },
  ) {
    const concepto = await this.conceptos.findById(id);
    if (!concepto) throw new ApiException(404, 'Concepto no encontrado');
    const tipo = concepto.tipo === 'descuento' ? 'descuento' : 'extra';
    const valores = await this.prepararConcepto(tipo, datos);
    concepto.fecha = valores.fecha;
    concepto.descripcion = valores.descripcion;
    concepto.montoUsd = valores.montoUsd;
    concepto.chofer = valores.chofer;
    const guardado = await this.conceptos.save(concepto);
    return nominaConceptoJson(guardado);
  }

  async eliminarConcepto(id: number): Promise<void> {
    if (!(await this.conceptos.existsById(id))) {
      throw new ApiException(404, 'Concepto no encontrado');
    }
    await this.conceptos.deleteById(id);
  }

  /** Excel de nómina: por chofer, detalle de viajes y luego el resumen. */
  async crearXlsx(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
  ): Promise<Buffer> {
    const filas = await this.consultar(desde, hasta, choferId);
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Nómina');
    let r = 1;

    const borde = (cell: ExcelJS.Cell) => {
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' },
      };
    };
    const fila = (
      valores: (string | number)[],
      opciones: { header?: boolean; total?: boolean } = {},
    ) => {
      const row = ws.getRow(r);
      valores.forEach((v, i) => {
        const cell = row.getCell(i + 1);
        cell.value = v;
        if (typeof v === 'number') cell.numFmt = '#,##0.00';
        borde(cell);
        if (opciones.header) {
          cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF26324A' },
          };
        }
        if (opciones.total) {
          cell.font = { bold: true };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFDDE6F5' },
          };
        }
      });
      r += 1;
    };

    for (const f of filas) {
      const titulo = ws.getCell(r, 1);
      titulo.value = f.chofer;
      titulo.font = { bold: true, size: 14, color: { argb: 'FF1F7A4D' } };
      r += 1;
      ws.getCell(r, 1).value = f.vehiculos.join(' · ') || 'SIN VEHÍCULO';
      ws.getCell(r, 1).font = { bold: true, color: { argb: 'FF1F7A4D' } };
      r += 1;
      ws.getCell(r, 1).value = f.recorridos.join(' · ') || '—';
      ws.getCell(r, 1).font = { bold: true, color: { argb: 'FF1F7A4D' } };
      r += 1;
      fila([
        'FECHA INICIO',
        fechaCorta(f.fechaInicio),
        'FECHA TERMINO',
        fechaCorta(f.fechaFin),
        'VIAJES',
        f.viajes,
      ]);
      r += 1;

      const detalle = ws.getCell(r, 1);
      detalle.value = 'DETALLE DE VIAJES';
      detalle.font = { bold: true, size: 11 };
      r += 1;
      fila(
        [
          'ORIGEN',
          'TÍTULO',
          'FECHA INICIO',
          'FECHA FIN',
          'VEHÍCULO',
          'RECORRIDO',
          'GASTOS VARIOS',
          'LITROS',
          'VIÁTICOS BS',
          'PEAJES BS',
          'GASOIL BS/LTS',
          'PAGO CHOFER',
          'TASA',
          'TOTAL GASTOS SIN PAGO CHOFER',
          'TOTAL GTS',
        ],
        { header: true },
      );
      const dualExcel = (bs: number, usd: number) =>
        bs || usd ? `Bs ${formatearDinero(bs)} / $ ${formatearDinero(usd)}` : '-';
      const litrosCorto = (v: number) =>
        Number(v || 0).toLocaleString('es-VE', { maximumFractionDigits: 2 });
      for (const d of f.detalle) {
        const gasoilBsLts = d.gasoilBs
          ? `${formatearDinero(d.gasoilBs)}/${litrosCorto(d.litrosCalculados)} lts`
          : '-';
        fila([
          d.origen,
          d.titulo || '—',
          fechaCorta(d.fechaInicio),
          fechaCorta(d.fechaFin),
          d.vehiculo,
          d.recorrido,
          d.gastosVarios || '',
          d.litros,
          d.viaticosBs,
          d.peajesBs,
          gasoilBsLts,
          dualExcel(d.pagoChoferBs, d.pagoChoferUsd),
          d.tasa,
          dualExcel(d.totalGastosBs, d.totalGastosUsd),
          dualExcel(d.totalGastosViajesBs, d.totalGastosViajesUsd),
        ]);
      }
      r += 1;

      fila(['GASTOS VIAJES', 'LITROS', 'DOLAR', 'BOLIVARES'], { header: true });
      fila([
        'VIATICOS',
        '',
        f.viaticosUsd,
        f.viaticosBs,
      ]);
      fila(['PEAJES', '', f.peajesUsd, f.peajesBs]);
      fila(['GASOIL', f.gasoilLitros, f.gasoilUsd, f.gasoilBs]);
      if (f.gastosVariosBs || f.gastosVariosUsd) {
        fila(['GASTOS VARIOS', '', f.gastosVariosUsd, f.gastosVariosBs]);
      }
      fila(['TOTAL GASTOS', '', f.totalGastosUsd, f.totalGastosBs], {
        total: true,
      });
      fila(['PAGO CHOFER', '', f.pagoChoferUsd, f.pagoChoferBs], {
        total: true,
      });
      fila(
        [
          'TOTAL GTS VIAJES',
          '',
          f.totalGastosViajesUsd,
          f.totalGastosViajesBs,
        ],
        { total: true },
      );
      const pago = ws.getCell(r, 1);
      pago.value = `PAGO CHOFER: Bs ${formatearDinero(f.pagoChoferBs)}`;
      pago.font = { bold: true, size: 12, color: { argb: 'FF1F7A4D' } };
      r += 2;
    }

    if (!filas.length) {
      ws.getCell(1, 1).value = 'Sin viajes ni servicios en este intervalo.';
    }

    const anchos = [
      16, 22, 13, 13, 20, 35, 24, 10, 14, 14, 20, 24, 10, 30, 24,
    ];
    anchos.forEach((w, i) => {
      ws.getColumn(i + 1).width = w;
    });

    return Buffer.from(await wb.xlsx.writeBuffer());
  }

  async crearPdf(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
  ): Promise<Buffer> {
    const tasaReferencial = await this.tasaReferencial();
    const [filas, conceptos] = await Promise.all([
      this.consultarConTasa(desde, hasta, choferId, tasaReferencial),
      this.conceptos.buscar(desde, hasta),
    ]);
    const visibles = choferId
      ? conceptos.filter((c) => c.tipo === 'extra' || c.chofer?.id === choferId)
      : conceptos;
    const resumen = resumenNomina(filas, visibles, tasaReferencial);
    const html = htmlNomina(
      filas,
      rangoFechas(desde, hasta),
      this.logoDataUri(),
      tasaReferencial,
      resumen,
    );
    return this.renderPdf(html);
  }

  /** PDF del resumen de pagos (agrupado por chofer + extras + total). */
  async crearPdfResumen(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
  ): Promise<Buffer> {
    const resumen = await this.consultarResumen(desde, hasta, choferId);
    const html = htmlNominaResumen(
      resumen,
      rangoFechas(desde, hasta),
      this.logoDataUri(),
    );
    return this.renderPdf(html);
  }

  private async renderPdf(html: string): Promise<Buffer> {
    const browser = await lanzarChrome();
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      const pdfUint8 = await page.pdf({
        printBackground: true,
        preferCSSPageSize: true,
      });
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
