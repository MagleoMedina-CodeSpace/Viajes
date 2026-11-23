"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const harness_1 = require("../harness");
const request = require('supertest');
const pdfParse = require('pdf-parse');
async function descargar(app, ruta) {
    const res = await request(app.getHttpServer())
        .get(ruta)
        .buffer(true)
        .parse((r, cb) => {
        const trozos = [];
        r.on('data', (d) => trozos.push(d));
        r.on('end', () => cb(null, Buffer.concat(trozos)));
    });
    return {
        status: res.status,
        headers: res.headers,
        buffer: res.body,
    };
}
const pdf = async (buffer) => {
    const r = await pdfParse(buffer);
    return { texto: r.text, paginas: r.numpages };
};
const viajeBase = (extra) => ({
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
    let app;
    let db;
    const server = () => app.getHttpServer();
    let idObra = 0;
    let idEncargo = 0;
    let idEmpresa = 0;
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('sumatoria-viajes');
        app = await (0, harness_1.crearNest)(db);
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
        (0, harness_1.limpiarTmp)(db);
    });
    it('genera una sola hoja con la suma de filtros y títulos', async () => {
        const r = await descargar(app, `/api/export/sumatoria-tipos?empresaId=${idEmpresa}&tituloViajeIds=${idObra},${idEncargo}&titulo=Control%20de%20viajes`);
        expect(r.status).toBe(200);
        expect(r.buffer.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('sumatoria_viajes');
        const { texto, paginas } = await pdf(r.buffer);
        expect(paginas).toBe(1);
        expect(texto).toMatch(/control de viajes/i);
        expect(texto).toMatch(/resumen por tipo de vehículo/i);
        expect(texto).toMatch(/TOTAL\s*4/);
        expect(texto).toContain('$ 220,00');
    });
    it('exige 2 títulos y valida que existan', async () => {
        expect((await descargar(app, '/api/export/sumatoria-tipos')).status).toBe(400);
        expect((await descargar(app, `/api/export/sumatoria-tipos?tituloViajeIds=${idObra}`)).status).toBe(400);
        expect((await descargar(app, `/api/export/sumatoria-tipos?tituloViajeIds=${idObra},99999`)).status).toBe(404);
    });
});
//# sourceMappingURL=sumatoria.spec.js.map