import { INestApplication } from '@nestjs/common';
import { crearNest, tmpDb, limpiarTmp } from '../harness';

const request = require('supertest');
const pdfParse = require('pdf-parse');

/** Descarga binaria cruda (PDF) con cabeceras, sin parseo JSON. */
async function descargar(server: unknown, ruta: string) {
  return request(server)
    .get(ruta)
    .buffer(true)
    .parse((r: any, cb: any) => {
      const trozos: Buffer[] = [];
      r.on('data', (d: Buffer) => trozos.push(d));
      r.on('end', () => cb(null, Buffer.concat(trozos)));
    });
}

describe('Servicios: CRUD con gastos internos', () => {
  let app: INestApplication;
  let db: string;
  const server = () => app.getHttpServer();
  let idEmpresa = 0;
  let idServicio = 0;

  const base = (extra: Record<string, unknown>) => ({
    empresaId: idEmpresa,
    fecha: '2026-05-10',
    descripcion: 'Atención logística',
    montoUsd: 500,
    tasa: 100,
    gastos: [
      { monto: 100, descripcion: 'Combustible' },
      { monto: 50, descripcion: 'Peaje' },
    ],
    ...extra,
  });

  beforeAll(async () => {
    db = tmpDb('servicios');
    app = await crearNest(db);
    const empresa = await request(server())
      .post('/api/empresas')
      .send({ nombre: 'Servicios Test' })
      .expect(200);
    idEmpresa = empresa.body.id;
  });

  afterAll(async () => {
    await app?.close();
    limpiarTmp(db);
  });

  it('crea un servicio con sus gastos varios', async () => {
    const r = await request(server()).post('/api/servicios').send(base({})).expect(200);
    idServicio = r.body.id;
    expect(r.body.descripcion).toBe('Atención logística');
    expect(r.body.montoUsd).toBe(500);
    expect(r.body.empresa.nombre).toBe('Servicios Test');
    expect(r.body.gastos).toHaveLength(2);
    // Gastos en Bs: control interno, no afectan el monto del servicio.
    expect(r.body.totalGastosBs).toBe(150);
    expect(r.body.totalGastosUsd).toBe(1.5);
  });

  it('lista y filtra por empresa, rango y texto', async () => {
    const r = await request(server())
      .get(`/api/servicios?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31&texto=log`)
      .expect(200);
    expect(r.body).toHaveLength(1);

    const fuera = await request(server())
      .get(`/api/servicios?empresaId=${idEmpresa}&desde=2026-06-01&hasta=2026-06-30`)
      .expect(200);
    expect(fuera.body).toEqual([]);

    const otroTexto = await request(server())
      .get('/api/servicios?texto=inexistente')
      .expect(200);
    expect(otroTexto.body).toEqual([]);
  });

  it('edita el servicio y reemplaza los gastos', async () => {
    const r = await request(server())
      .put(`/api/servicios/${idServicio}`)
      .send(
        base({
          fecha: '2026-05-11',
          descripcion: 'Atención logística actualizada',
          montoUsd: 600,
          gastos: [{ monto: 200, descripcion: 'Repuesto' }],
        }),
      )
      .expect(200);
    expect(r.body.descripcion).toBe('Atención logística actualizada');
    expect(r.body.montoUsd).toBe(600);
    expect(r.body.gastos).toHaveLength(1);
    expect(r.body.totalGastosBs).toBe(200);
  });

  it('valida los datos del servicio y sus gastos', async () => {
    await request(server()).post('/api/servicios').send(base({ montoUsd: 0 })).expect(400);
    await request(server()).post('/api/servicios').send(base({ descripcion: '  ' })).expect(400);
    await request(server()).post('/api/servicios').send(base({ fecha: '10/05/2026' })).expect(400);
    await request(server()).post('/api/servicios').send(base({ empresaId: 99999 })).expect(404);
    await request(server())
      .post('/api/servicios')
      .send(base({ gastos: [{ monto: 0, descripcion: 'X' }] }))
      .expect(400);
    await request(server())
      .post('/api/servicios')
      .send(base({ gastos: [{ monto: 10, descripcion: ' ' }] }))
      .expect(400);
  });

  it('genera el PDF del módulo por empresa', async () => {
    const r = await descargar(
      server(),
      `/api/export/servicios?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`,
    );
    expect(r.status).toBe(200);
    expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(r.headers['content-disposition']).toContain('servicios_');

    const texto = (await pdfParse(r.body)).text as string;
    expect(texto).toMatch(/atención logística actualizada/i);
    expect(texto).toContain('600,00');
    expect(texto).toContain('200,00');
  });

  it('elimina el servicio y sus gastos', async () => {
    await request(server()).delete(`/api/servicios/${idServicio}`).expect(200);
    const r = await request(server()).get(`/api/servicios?empresaId=${idEmpresa}`).expect(200);
    expect(r.body).toEqual([]);
    await request(server()).delete(`/api/servicios/${idServicio}`).expect(404);
  });
});
