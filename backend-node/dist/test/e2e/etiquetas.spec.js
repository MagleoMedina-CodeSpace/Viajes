"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const harness_1 = require("../harness");
const request = require('supertest');
const pdfParse = require('pdf-parse');
async function descargar(server, ruta) {
    return request(server)
        .get(ruta)
        .buffer(true)
        .parse((r, cb) => {
        const trozos = [];
        r.on('data', (d) => trozos.push(d));
        r.on('end', () => cb(null, Buffer.concat(trozos)));
    });
}
const etiquetaBase = (extra = {}) => ({
    vehiculoId: 1,
    fecha: '2026-05-10',
    kilometraje: 145320,
    proximoKm: 150000,
    aceiteMarca: '15W40',
    filtroAceite: 145000,
    filtroAire: 146000,
    filtroGasoil: 147000,
    ...extra,
});
describe('Etiquetas de mantenimiento', () => {
    let app;
    let db;
    const server = () => app.getHttpServer();
    let idEtiqueta = 0;
    let placa = '';
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('etiquetas');
        app = await (0, harness_1.crearNest)(db);
    });
    afterAll(async () => {
        await app?.close();
        (0, harness_1.limpiarTmp)(db);
    });
    it('sin etiquetas la hoja responde 400', async () => {
        expect((await descargar(server(), '/api/export/etiquetas')).status).toBe(400);
    });
    it('crea una etiqueta con sus datos', async () => {
        const r = await request(server())
            .post('/api/etiquetas')
            .send(etiquetaBase())
            .expect(200);
        idEtiqueta = r.body.id;
        placa = r.body.vehiculo.placa;
        expect(r.body.fecha).toBe('2026-05-10');
        expect(r.body.kilometraje).toBe(145320);
        expect(r.body.proximoKm).toBe(150000);
        expect(r.body.aceiteMarca).toBe('15W40');
        expect(r.body.filtroAceite).toBe(145000);
    });
    it('lista, filtra por vehículo y devuelve el detalle', async () => {
        const lista = await request(server()).get('/api/etiquetas?vehiculoId=1').expect(200);
        expect(lista.body).toHaveLength(1);
        expect(lista.body[0].id).toBe(idEtiqueta);
        const vacio = await request(server()).get('/api/etiquetas?vehiculoId=2').expect(200);
        expect(vacio.body).toHaveLength(0);
        const detalle = await request(server()).get(`/api/etiquetas/${idEtiqueta}`).expect(200);
        expect(detalle.body.proximoKm).toBe(150000);
    });
    it('edita la etiqueta', async () => {
        const r = await request(server())
            .put(`/api/etiquetas/${idEtiqueta}`)
            .send(etiquetaBase({ kilometraje: 150000, proximoKm: 155000, aceiteMarca: '20W50' }))
            .expect(200);
        expect(r.body.kilometraje).toBe(150000);
        expect(r.body.proximoKm).toBe(155000);
        expect(r.body.aceiteMarca).toBe('20W50');
    });
    it('valida vehículo, fecha y kilometrajes', async () => {
        await request(server())
            .post('/api/etiquetas')
            .send(etiquetaBase({ vehiculoId: undefined }))
            .expect(400);
        await request(server())
            .post('/api/etiquetas')
            .send(etiquetaBase({ fecha: '10/05/2026' }))
            .expect(400);
        await request(server())
            .post('/api/etiquetas')
            .send(etiquetaBase({ proximoKm: -1 }))
            .expect(400);
        await request(server())
            .post('/api/etiquetas')
            .send(etiquetaBase({ vehiculoId: 99999 }))
            .expect(404);
        await request(server()).get('/api/etiquetas/99999').expect(404);
    });
    it('genera la pegatina clásica', async () => {
        const r = await descargar(server(), `/api/export/etiquetas/${idEtiqueta}`);
        expect(r.status).toBe(200);
        expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('etiqueta_');
        const parsed = await pdfParse(r.body);
        const texto = parsed.text;
        expect(parsed.numpages).toBe(1);
        expect(texto).toContain(placa);
        expect(texto).toMatch(/próximo|proximo/i);
        expect(texto).toContain('20W50');
        expect(texto).toMatch(/145\.000/);
        expect((await descargar(server(), '/api/export/etiquetas/99999')).status).toBe(404);
    });
    it('genera la hoja con todas las pegatinas y guías de corte', async () => {
        const r = await descargar(server(), '/api/export/etiquetas');
        expect(r.status).toBe(200);
        expect(r.headers['content-disposition']).toContain('etiquetas_mantenimiento');
        const una = await pdfParse(r.body);
        expect(una.numpages).toBe(1);
        expect(una.text).toContain(placa);
        for (let i = 0; i < 4; i++) {
            await request(server())
                .post('/api/etiquetas')
                .send(etiquetaBase({ proximoKm: 160000 + i }))
                .expect(200);
        }
        const hoja = await descargar(server(), '/api/export/etiquetas');
        expect(hoja.status).toBe(200);
        const varias = await pdfParse(hoja.body);
        expect(varias.numpages).toBe(2);
    });
    it('elimina la etiqueta', async () => {
        await request(server()).delete(`/api/etiquetas/${idEtiqueta}`).expect(200);
        await request(server()).get(`/api/etiquetas/${idEtiqueta}`).expect(404);
        await request(server()).delete(`/api/etiquetas/${idEtiqueta}`).expect(404);
    });
});
//# sourceMappingURL=etiquetas.spec.js.map