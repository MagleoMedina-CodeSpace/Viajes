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
const inventarioBase = (extra = {}) => ({
    vehiculoId: 1,
    fecha: '2026-05-10',
    kilometraje: 12345,
    cauchosPct: 75,
    cauchosObs: 'Delanteros gastados',
    bateriaPct: 100,
    lucesPct: 50,
    lucesObs: 'Una luz trasera',
    airePct: 25,
    gato: true,
    triangulo: true,
    papeles: true,
    lona: false,
    extintor: true,
    aceiteFecha: '2026-04-01',
    aceiteObs: 'Aceite 20W50',
    filtroFecha: '2026-03-15',
    cintaAmarre: true,
    cintaAmarreObs: 'Amarre nuevo',
    trampaAgua: true,
    trampaAguaObs: 'Sin agua acumulada',
    cauchoRepuesto: false,
    lucesLaterales: true,
    lucesLateralesObs: 'Derecha intermitente',
    retrovisor: true,
    cajaHerramientas: true,
    faros: false,
    lucesTraserasObs: 'Izquierda opaca',
    observaciones: 'Sin novedades',
    campos: [
        { titulo: 'Radio', descripcion: 'Parlantes delanteros' },
        { titulo: 'Espejos', descripcion: 'Lateral derecho rayado' },
    ],
    ...extra,
});
describe('Inventariado de vehículos', () => {
    let app;
    let db;
    const server = () => app.getHttpServer();
    let idInventario = 0;
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('inventarios');
        app = await (0, harness_1.crearNest)(db);
    });
    afterAll(async () => {
        await app?.close();
        (0, harness_1.limpiarTmp)(db);
    });
    it('crea un inventario con campos multipropósito', async () => {
        const r = await request(server())
            .post('/api/inventarios')
            .send(inventarioBase())
            .expect(200);
        idInventario = r.body.id;
        expect(r.body.vehiculo.id).toBe(1);
        expect(r.body.fecha).toBe('2026-05-10');
        expect(r.body.kilometraje).toBe(12345);
        expect(r.body.cauchosPct).toBe(75);
        expect(r.body.cauchosObs).toBe('Delanteros gastados');
        expect(r.body.bateriaPct).toBe(100);
        expect(r.body.airePct).toBe(25);
        expect(r.body.gato).toBe(true);
        expect(r.body.lona).toBe(false);
        expect(r.body.aceiteFecha).toBe('2026-04-01');
        expect(r.body.filtroFecha).toBe('2026-03-15');
        expect(r.body.cintaAmarre).toBe(true);
        expect(r.body.cintaAmarreObs).toBe('Amarre nuevo');
        expect(r.body.trampaAgua).toBe(true);
        expect(r.body.trampaAguaObs).toBe('Sin agua acumulada');
        expect(r.body.cauchoRepuesto).toBe(false);
        expect(r.body.lucesLaterales).toBe(true);
        expect(r.body.lucesLateralesObs).toBe('Derecha intermitente');
        expect(r.body.elevavidrios).toBe(false);
        expect(r.body.retrovisor).toBe(true);
        expect(r.body.cajaHerramientas).toBe(true);
        expect(r.body.faros).toBe(false);
        expect(r.body.lucesTraserasObs).toBe('Izquierda opaca');
        expect(r.body.observaciones).toBe('Sin novedades');
        expect(r.body.campos).toHaveLength(2);
        expect(r.body.campos[0]).toMatchObject({
            titulo: 'Radio',
            descripcion: 'Parlantes delanteros',
            orden: 0,
        });
    });
    it('lista por vehículo y devuelve el detalle', async () => {
        const lista = await request(server())
            .get('/api/inventarios?vehiculoId=1')
            .expect(200);
        expect(lista.body).toHaveLength(1);
        expect(lista.body[0].id).toBe(idInventario);
        const vacio = await request(server())
            .get('/api/inventarios?vehiculoId=2')
            .expect(200);
        expect(vacio.body).toHaveLength(0);
        const detalle = await request(server())
            .get(`/api/inventarios/${idInventario}`)
            .expect(200);
        expect(detalle.body.campos).toHaveLength(2);
    });
    it('edita y reemplaza los campos multipropósito', async () => {
        const r = await request(server())
            .put(`/api/inventarios/${idInventario}`)
            .send(inventarioBase({
            kilometraje: 13000,
            cauchosPct: 50,
            gato: false,
            cintaAmarre: false,
            cintaAmarreObs: 'Revisado',
            campos: [{ titulo: 'Extintor vencido', descripcion: 'Cambiar en junio' }],
        }))
            .expect(200);
        expect(r.body.kilometraje).toBe(13000);
        expect(r.body.cauchosPct).toBe(50);
        expect(r.body.gato).toBe(false);
        expect(r.body.cintaAmarre).toBe(false);
        expect(r.body.cintaAmarreObs).toBe('Revisado');
        expect(r.body.campos).toHaveLength(1);
        expect(r.body.campos[0].titulo).toBe('Extintor vencido');
    });
    it('valida vehículo, fecha, porcentajes y campos', async () => {
        await request(server())
            .post('/api/inventarios')
            .send(inventarioBase({ vehiculoId: undefined }))
            .expect(400);
        await request(server())
            .post('/api/inventarios')
            .send(inventarioBase({ fecha: '10/05/2026' }))
            .expect(400);
        await request(server())
            .post('/api/inventarios')
            .send(inventarioBase({ cauchosPct: 33 }))
            .expect(400);
        await request(server())
            .post('/api/inventarios')
            .send(inventarioBase({ campos: [{ titulo: '   ' }] }))
            .expect(400);
        await request(server())
            .post('/api/inventarios')
            .send(inventarioBase({ vehiculoId: 99999 }))
            .expect(404);
        await request(server())
            .get('/api/inventarios/99999')
            .expect(404);
    });
    it('exporta el inventario a PDF', async () => {
        const r = await descargar(server(), `/api/export/inventarios/${idInventario}`);
        expect(r.status).toBe(200);
        expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('inventario_');
        const parsed = await pdfParse(r.body);
        const texto = parsed.text;
        expect(texto).toMatch(/inventario de vehículo/i);
        expect(texto).toMatch(/cauchos/i);
        expect(texto).toMatch(/extintor/i);
        expect(texto).toContain('Extintor vencido');
        expect(texto).toMatch(/cinta de amarre/i);
        expect(texto).toMatch(/elevavidrios/i);
        expect(texto).toMatch(/trampa de agua/i);
        expect(texto).toMatch(/caja de herramientas/i);
        expect(texto).toMatch(/luces traseras/i);
        expect(texto).toMatch(/observaciones generales/i);
        expect((await descargar(server(), '/api/export/inventarios/99999')).status).toBe(404);
    });
    it('no imprime campos ni observaciones cuando están vacíos', async () => {
        const sinExtras = await request(server())
            .post('/api/inventarios')
            .send(inventarioBase({ fecha: '2026-05-12', campos: [], observaciones: '' }))
            .expect(200);
        const r = await descargar(server(), `/api/export/inventarios/${sinExtras.body.id}`);
        const texto = (await pdfParse(r.body)).text;
        expect(texto).not.toMatch(/campos adicionales/i);
        expect(texto).not.toMatch(/observaciones generales/i);
        await request(server()).delete(`/api/inventarios/${sinExtras.body.id}`).expect(200);
    });
    it('genera la plantilla en blanco para llenar a mano', async () => {
        const r = await descargar(server(), '/api/export/inventarios/plantilla');
        expect(r.status).toBe(200);
        expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('plantilla_inventario');
        const texto = (await pdfParse(r.body)).text;
        expect(texto).toMatch(/inventario de vehículo/i);
        expect(texto).toMatch(/seguridad y equipamiento/i);
        expect(texto).toMatch(/mantenimiento/i);
        expect(texto).toMatch(/campos adicionales/i);
        expect(texto).toMatch(/observaciones generales/i);
        expect(texto).toMatch(/sí/i);
        expect(texto).toMatch(/no/i);
        expect(texto).not.toContain('<span');
    });
    it('genera la plantilla de inspección pre-operacional', async () => {
        const r = await descargar(server(), '/api/export/inventarios/inspeccion');
        expect(r.status).toBe(200);
        expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('inspeccion_preoperacional');
        const texto = (await pdfParse(r.body)).text;
        expect(texto).toMatch(/inspección pre-operacional/i);
        expect(texto).toMatch(/nivel de aceite de motor/i);
        expect(texto).toMatch(/escape y emisiones/i);
        expect(texto).not.toContain('MNT-PRE-01');
        expect(texto).not.toMatch(/versión:\s*1\.0/i);
        expect(texto).not.toMatch(/control n/i);
        expect(texto).not.toMatch(/observaciones generales/i);
        expect(texto).not.toMatch(/firma del conductor/i);
        expect(texto).not.toContain('<span');
    });
    it('elimina el inventario y sus campos', async () => {
        await request(server()).delete(`/api/inventarios/${idInventario}`).expect(200);
        await request(server()).get(`/api/inventarios/${idInventario}`).expect(404);
        await request(server()).delete(`/api/inventarios/${idInventario}`).expect(404);
        const lista = await request(server()).get('/api/inventarios?vehiculoId=1').expect(200);
        expect(lista.body).toHaveLength(0);
    });
});
//# sourceMappingURL=inventarios.spec.js.map