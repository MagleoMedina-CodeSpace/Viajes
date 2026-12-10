"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const harness_1 = require("../harness");
const request = require('supertest');
describe('SYNC_LOCAL (merge desde Turso)', () => {
    let app;
    let db;
    const server = () => app.getHttpServer();
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('sync-merge');
        app = await (0, harness_1.crearNest)(db);
    });
    afterAll(async () => {
        await app?.close();
        (0, harness_1.limpiarTmp)(db);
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
//# sourceMappingURL=sync-merge.spec.js.map