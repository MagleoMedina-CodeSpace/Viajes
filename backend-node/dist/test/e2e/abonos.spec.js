"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const harness_1 = require("../harness");
const request = require('supertest');
const viajeBase = (extra) => ({
    fechaInicio: '2026-05-01',
    fechaFin: '2026-05-01',
    choferId: 1,
    carga: 'CARGA-ABONO',
    montoViaje: 40,
    tasa: 100,
    ...extra,
});
describe('Abonos: deuda acumulada', () => {
    let app;
    let db;
    const server = () => app.getHttpServer();
    let idEmpresa = 0;
    let idTitulo = 0;
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('abonos');
        app = await (0, harness_1.crearNest)(db);
        const empresa = await request(server())
            .post('/api/empresas')
            .send({ nombre: 'Abonos Test' })
            .expect(200);
        idEmpresa = empresa.body.id;
        const titulo = await request(server())
            .post('/api/titulos-viaje')
            .send({ nombre: 'Obra Abonos' })
            .expect(200);
        idTitulo = titulo.body.id;
        await request(server()).post('/api/viajes').send(viajeBase({ empresaId: idEmpresa })).expect(200);
        await request(server())
            .post('/api/viajes')
            .send(viajeBase({ empresaId: idEmpresa, tituloViajeId: idTitulo, montoViaje: 100 }))
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send(viajeBase({ empresaId: idEmpresa, tituloViajeId: idTitulo, montoViaje: 50 }))
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send(viajeBase({
            empresaId: idEmpresa,
            fechaInicio: '2026-07-01',
            fechaFin: '2026-07-01',
            montoViaje: 999,
        }))
            .expect(200);
    });
    afterAll(async () => {
        await app?.close();
        (0, harness_1.limpiarTmp)(db);
    });
    it('suma viajes normales y personalizados de la empresa en el rango', async () => {
        const r = await request(server())
            .get(`/api/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`)
            .expect(200);
        expect(r.body.empresa).toBe('Abonos Test');
        expect(r.body.totalUsd).toBe(190);
        expect(r.body.cantidad).toBe(3);
        expect(r.body.cantidadNormales).toBe(1);
        expect(r.body.cantidadPersonalizados).toBe(2);
    });
    it('valida empresa, fechas y orden del rango', async () => {
        await request(server()).get('/api/abonos?desde=2026-05-01&hasta=2026-05-31').expect(400);
        await request(server()).get(`/api/abonos?empresaId=${idEmpresa}`).expect(400);
        await request(server())
            .get(`/api/abonos?empresaId=${idEmpresa}&desde=2026-06-01&hasta=2026-05-01`)
            .expect(400);
        await request(server())
            .get('/api/abonos?empresaId=99999&desde=2026-05-01&hasta=2026-05-31')
            .expect(404);
    });
});
//# sourceMappingURL=abonos.spec.js.map