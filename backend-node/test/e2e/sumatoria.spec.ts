import { INestApplication } from '@nestjs/common';
import { crearNest, tmpDb, limpiarTmp } from '../harness';

const request = require('supertest');
const pdfParse = require('pdf-parse');

/** Descarga binaria cruda (PDF) con cabeceras, sin parseo JSON. */
async function descargar(app: INestApplication, ruta: string) {
  const res = await request(app.getHttpServer())
    .get(ruta)
    .buffer(true)
    .parse((r: any, cb: any) => {
      const trozos: Buffer[] = [];
      r.on('data', (d: Buffer) => trozos.push(d));
      r.on('end', () => cb(null, Buffer.concat(trozos)));
    });
  return {
    status: res.status,
    headers: res.headers as Record<string, string>,
    buffer: res.body as Buffer,
  };
}

const pdf = async (buffer: Buffer): Promise<{ texto: string; paginas: number }> => {
  const r = await pdfParse(buffer);
  return { texto: r.text as string, paginas: r.numpages as number };
};

const viajeBase = (extra: Record<string, unknown>) => ({
  fechaInicio: '2026-05-01',
  fechaFin: '2026-05-01',
  choferId: 1,
  empresaId: 1,
  carga: 'CARGA-SUM',
  montoViaje: 40,
  combustible: 5,
  viaticos: 7,
  peajes: 1,
  pagoChofer: 2,
  tasa: 100,
  ...extra,
});

describe('Sumatoria de viajes realizados', () => {
  let app: INestApplication;
  let db: string;
  const server = () => app.getHttpServer();
  let idObra = 0;
  let idEncargo = 0;
  let idEmpresa = 0;

  beforeAll(async () => {
    db = tmpDb('sumatoria-viajes');
    app = await crearNest(db);

    const empresa = await request(server())
      .post('/api/empresas')
      .send({ nombre: 'Sumatoria Test' })
      .expect(200);
    idEmpresa = empresa.body.id;

    const obra = await request(server())
      .post('/api/titulos-viaje')
      .send({ nombre: 'Obra Maroa' })
      .expect(200);
    idObra = obra.body.id;
    const encargo = await request(server())
      .post('/api/titulos-viaje')
      .send({ nombre: 'Encargo Cabelum' })
      .expect(200);
    idEncargo = encargo.body.id;

    // 1 viaje normal (empresa propia para aislar los viajes de la siembra) +
    // 3 personalizados (2 de un título, 1 del otro).
    await request(server()).post('/api/viajes').send(viajeBase({ empresaId: idEmpresa })).expect(200);
    await request(server())
      .post('/api/viajes')
      .send(viajeBase({ tituloViajeId: idObra, montoViaje: 100 }))
      .expect(200);
    await request(server())
      .post('/api/viajes')
      .send(viajeBase({ tituloViajeId: idObra, montoViaje: 50 }))
      .expect(200);
    await request(server())
      .post('/api/viajes')
      .send(viajeBase({ tituloViajeId: idEncargo, montoViaje: 30 }))
      .expect(200);
  });

  afterAll(async () => {
    await app?.close();
    limpiarTmp(db);
  });

  it('genera una sola hoja con la suma de filtros y títulos', async () => {
    const r = await descargar(
      app,
      `/api/export/sumatoria-tipos?empresaId=${idEmpresa}&tituloViajeIds=${idObra},${idEncargo}&titulo=Control%20de%20viajes`,
    );
    expect(r.status).toBe(200);
    expect(r.buffer.subarray(0, 5).toString()).toBe('%PDF-');
    expect(r.headers['content-disposition']).toContain('sumatoria_viajes');

    const { texto, paginas } = await pdf(r.buffer);
    expect(paginas).toBe(1);
    expect(texto).toMatch(/control de viajes/i);
    expect(texto).toMatch(/resumen por tipo de vehículo/i);
    // 4 viajes (1 filtrado + 3 de los títulos) y montos 40 + 100 + 50 + 30.
    expect(texto).toMatch(/TOTAL\s*4/);
    expect(texto).toContain('$ 220,00');
  });

  it('exige 2 títulos y valida que existan', async () => {
    expect((await descargar(app, '/api/export/sumatoria-tipos')).status).toBe(400);
    expect(
      (await descargar(app, `/api/export/sumatoria-tipos?tituloViajeIds=${idObra}`)).status,
    ).toBe(400);
    expect(
      (
        await descargar(
          app,
          `/api/export/sumatoria-tipos?tituloViajeIds=${idObra},99999`,
        )
      ).status,
    ).toBe(404);
  });
});
