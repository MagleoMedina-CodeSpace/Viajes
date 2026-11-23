"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const harness_1 = require("../harness");
const servicios_especiales_builder_1 = require("../../src/service/servicios-especiales.builder");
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
    return { status: res.status, buffer: res.body };
}
const textoPdf = async (buffer) => {
    const r = await pdfParse(buffer);
    return r.text;
};
const servicioBase = (tituloServicioId, extra = {}) => ({
    tituloServicioId,
    fecha: '2026-06-10',
    vehiculoId: 1,
    choferId: 1,
    tasa: 100,
    pagoContratadoUsd: 200,
    pagoChoferBs: 3000,
    litros: 40,
    gastoCombustibleBs: 1000,
    peajesBs: 500,
    pagoViajesUsd: 180,
    ...extra,
});
describe('Servicios especiales', () => {
    let app;
    let db;
    const server = () => app.getHttpServer();
    let idTitulo = 0;
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('servicios-especiales');
        app = await (0, harness_1.crearNest)(db);
        const titulo = await request(server())
            .post('/api/titulos-servicio')
            .send({ nombre: 'Servicio Junio' })
            .expect(200);
        idTitulo = titulo.body.id;
    });
    afterAll(async () => {
        await app?.close();
        (0, harness_1.limpiarTmp)(db);
    });
    it('CRUD de títulos: duplicado 409 (ignore-case), lista y soft delete', async () => {
        await request(server())
            .post('/api/titulos-servicio')
            .send({ nombre: 'SERVICIO JUNIO' })
            .expect(409);
        const lista = await request(server()).get('/api/titulos-servicio').expect(200);
        expect(lista.body.map((t) => t.nombre)).toEqual(['Servicio Junio']);
        const otro = await request(server())
            .post('/api/titulos-servicio')
            .send({ nombre: 'Temporal' })
            .expect(200);
        await request(server()).delete(`/api/titulos-servicio/${otro.body.id}`).expect(200);
        const despues = await request(server()).get('/api/titulos-servicio').expect(200);
        expect(despues.body.map((t) => t.nombre)).toEqual(['Servicio Junio']);
    });
    it('calcula los totales en el servidor y los filtra por título', async () => {
        const creado = await request(server())
            .post('/api/servicios-especiales')
            .send(servicioBase(idTitulo))
            .expect(200);
        expect(creado.body.totalBsGastos).toBe(4500);
        expect(creado.body.totalUsdGastos).toBe(245);
        expect(creado.body.totalMenosGastos).toBe(-65);
        const lista = await request(server())
            .get(`/api/servicios-especiales?tituloId=${idTitulo}`)
            .expect(200);
        expect(lista.body).toHaveLength(1);
        expect(lista.body[0].vehiculo.id).toBe(1);
        expect(lista.body[0].chofer.id).toBe(1);
        const vacio = await request(server())
            .get('/api/servicios-especiales?tituloId=9999')
            .expect(200);
        expect(vacio.body).toHaveLength(0);
    });
    it('edita y recalcula, y valida fecha/relaciones', async () => {
        const lista = await request(server())
            .get(`/api/servicios-especiales?tituloId=${idTitulo}`)
            .expect(200);
        const id = lista.body[0].id;
        const editado = await request(server())
            .put(`/api/servicios-especiales/${id}`)
            .send(servicioBase(idTitulo, { tasa: 50, pagoChoferBs: 1000, gastoCombustibleBs: 0, peajesBs: 0 }))
            .expect(200);
        expect(editado.body.totalBsGastos).toBe(1000);
        expect(editado.body.totalUsdGastos).toBe(220);
        expect(editado.body.totalMenosGastos).toBe(-40);
        await request(server())
            .post('/api/servicios-especiales')
            .send(servicioBase(idTitulo, { fecha: '10-06-2026' }))
            .expect(400);
        await request(server())
            .post('/api/servicios-especiales')
            .send(servicioBase(9999))
            .expect(404);
        await request(server())
            .post('/api/servicios-especiales')
            .send({ fecha: '2026-06-10' })
            .expect(400);
    });
    it('PDF: detalle de servicios y hoja final resumen por vehículo', async () => {
        const r = await descargar(app, `/api/export/servicios-especiales?tituloId=${idTitulo}&desde=2026-06-01&hasta=2026-06-30`);
        expect(r.status).toBe(200);
        const texto = await textoPdf(r.buffer);
        expect(texto).toContain('SERVICIO JUNIO');
        expect(texto).toContain('TOTAL MENOS GASTOS');
        expect(texto).not.toContain('SERVICIOS REALIZADOS');
        expect(texto).toContain('10/06/2026');
        expect(texto).toContain('CHOFER');
        expect(texto).toContain('TASA');
        expect(texto).toContain('RESUMEN POR VEHÍCULO');
        expect(texto).toContain('CANTIDAD DE VIAJES');
        expect(texto).toMatch(/TOTAL\s+GENERAL/);
        expect(texto).toContain('1.000,00');
        expect(texto).toContain('220,00');
    });
    it('agrupa por vehículo y convierte los Bs con la tasa de cada servicio', () => {
        const grupos = (0, servicios_especiales_builder_1.agruparPorVehiculo)([
            {
                vehiculo: { marca: 'A', placa: 'X1' },
                tasa: 100,
                pagoChoferBs: 1000,
                totalBsGastos: 1000,
                pagoContratadoUsd: 50,
                pagoViajesUsd: 100,
            },
            {
                vehiculo: { marca: 'A', placa: 'X1' },
                tasa: 50,
                pagoChoferBs: 500,
                totalBsGastos: 500,
                pagoContratadoUsd: 25,
                pagoViajesUsd: 50,
            },
            {
                vehiculo: { marca: 'B', placa: 'X2' },
                tasa: 200,
                pagoChoferBs: 400,
                totalBsGastos: 400,
                pagoViajesUsd: 10,
            },
        ]);
        expect(grupos).toHaveLength(2);
        const a = grupos.find((g) => g.vehiculo === 'A (X1)');
        expect(a?.cantidad).toBe(2);
        expect(a?.totalBsGastos).toBe(1500);
        expect(a?.totalUsdGastos).toBe(95);
        expect(a?.totalMenosGastos).toBe(55);
        const b = grupos.find((g) => g.vehiculo === 'B (X2)');
        expect(b?.cantidad).toBe(1);
        expect(b?.totalUsdGastos).toBe(2);
        expect(b?.totalMenosGastos).toBe(8);
    });
    it('elimina el servicio', async () => {
        const lista = await request(server())
            .get(`/api/servicios-especiales?tituloId=${idTitulo}`)
            .expect(200);
        await request(server())
            .delete(`/api/servicios-especiales/${lista.body[0].id}`)
            .expect(200);
        const despues = await request(server())
            .get(`/api/servicios-especiales?tituloId=${idTitulo}`)
            .expect(200);
        expect(despues.body).toHaveLength(0);
    });
});
//# sourceMappingURL=servicios-especiales.spec.js.map