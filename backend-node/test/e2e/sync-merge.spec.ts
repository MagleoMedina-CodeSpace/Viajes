import { INestApplication } from '@nestjs/common';
import { crearNest, tmpDb, limpiarTmp } from '../harness';

const request = require('supertest');

describe('SYNC_LOCAL (merge desde Turso)', () => {
  let app: INestApplication;
  let db: string;
  const server = () => app.getHttpServer();

  beforeAll(async () => {
    db = tmpDb('sync-merge');
    app = await crearNest(db);
  });

  afterAll(async () => {
    await app?.close();
    limpiarTmp(db);
  });

  it('rechaza una clave incorrecta sin ejecutar el script', async () => {
    const r = await request(server())
      .post('/api/sync/merge')
      .send({ password: 'mala' })
      .expect(200);
    expect(r.body).toEqual({ exito: false, mensaje: 'Contraseña incorrecta' });
  });

  it('rechaza la petición sin clave', async () => {
    const r = await request(server()).post('/api/sync/merge').send({}).expect(200);
    expect(r.body.exito).toBe(false);
    expect(r.body.mensaje).toBe('Contraseña incorrecta');
  });
});
