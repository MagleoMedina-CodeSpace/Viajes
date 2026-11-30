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
    let idAbono = 0;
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
        const vehA = await request(server())
            .post('/api/vehiculos')
            .send({ marca: 'Toyota', modelo: 'Corolla', tipo: 'Transporte', placa: 'ABONO1' })
            .expect(200);
        const vehB = await request(server())
            .post('/api/vehiculos')
            .send({ marca: 'Ford', modelo: 'F350', tipo: 'Logística', placa: 'ABONO2' })
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send(viajeBase({ empresaId: idEmpresa, vehiculoId: vehA.body.id }))
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send(viajeBase({
            empresaId: idEmpresa,
            vehiculoId: vehA.body.id,
            tituloViajeId: idTitulo,
            montoViaje: 100,
        }))
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send(viajeBase({
            empresaId: idEmpresa,
            vehiculoId: vehB.body.id,
            tituloViajeId: idTitulo,
            montoViaje: 50,
        }))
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
        expect(r.body.totalAbonos).toBe(0);
        expect(r.body.saldoUsd).toBe(190);
        expect(r.body.totalServicios).toBe(0);
        expect(r.body.deudaUsd).toBe(190);
        expect(r.body.abonos).toEqual([]);
        expect(r.body.origenes).toEqual(['Obra Abonos']);
        expect(r.body.porTipo).toEqual([
            { tipo: 'Logística', cantidad: 1, monto: 50 },
            { tipo: 'Transporte', cantidad: 2, monto: 140 },
        ]);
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
    it('registra un abono y descuenta del saldo', async () => {
        const creado = await request(server())
            .post('/api/abonos')
            .send({ empresaId: idEmpresa, fecha: '2026-05-15', referencia: 'REF-001', montoUsd: 50 })
            .expect(200);
        idAbono = creado.body.id;
        expect(creado.body.referencia).toBe('REF-001');
        expect(creado.body.montoUsd).toBe(50);
        const r = await request(server())
            .get(`/api/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`)
            .expect(200);
        expect(r.body.totalAbonos).toBe(50);
        expect(r.body.saldoUsd).toBe(140);
        expect(r.body.abonos).toHaveLength(1);
        expect(r.body.abonos[0]).toMatchObject({
            fecha: '2026-05-15',
            referencia: 'REF-001',
            montoUsd: 50,
        });
    });
    it('un abono fuera del rango no descuenta', async () => {
        const r = await request(server())
            .get(`/api/abonos?empresaId=${idEmpresa}&desde=2026-06-01&hasta=2026-06-30`)
            .expect(200);
        expect(r.body.totalAbonos).toBe(0);
        expect(r.body.saldoUsd).toBe(0);
    });
    it('valida los datos del abono', async () => {
        const bueno = { empresaId: idEmpresa, fecha: '2026-05-15', referencia: 'X', montoUsd: 10 };
        await request(server()).post('/api/abonos').send({ ...bueno, montoUsd: 0 }).expect(400);
        await request(server()).post('/api/abonos').send({ ...bueno, montoUsd: -5 }).expect(400);
        await request(server()).post('/api/abonos').send({ ...bueno, referencia: '   ' }).expect(400);
        await request(server()).post('/api/abonos').send({ ...bueno, fecha: '15/05/2026' }).expect(400);
        await request(server()).post('/api/abonos').send({ ...bueno, empresaId: 99999 }).expect(404);
    });
    it('genera el PDF del desglose por tipo de vehículo', async () => {
        const r = await descargar(server(), `/api/export/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`);
        expect(r.status).toBe(200);
        expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('abonos_');
        const parsed = await pdfParse(r.body);
        const texto = parsed.text;
        expect(parsed.numpages).toBe(1);
        expect(texto).toMatch(/deuda acumulada abonos test/i);
        expect(texto).toMatch(/01\/05 al 31\/05\/26/i);
        expect(texto).toMatch(/tipo de vehículo/i);
        expect(texto).toMatch(/servicios/i);
        expect(texto).toMatch(/total deuda/i);
        expect(texto).toContain('$ 190,00');
        expect(texto).toMatch(/saldo/i);
        expect(texto).toContain('$ 140,00');
        expect(texto).not.toMatch(/viajes normales/i);
        expect(texto).not.toMatch(/obra abonos/i);
        expect(texto).not.toContain('REF-001');
    });
    it('elimina un abono y devuelve el saldo', async () => {
        await request(server()).delete(`/api/abonos/${idAbono}`).expect(200);
        const r = await request(server())
            .get(`/api/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`)
            .expect(200);
        expect(r.body.totalAbonos).toBe(0);
        expect(r.body.saldoUsd).toBe(190);
        await request(server()).delete(`/api/abonos/${idAbono}`).expect(404);
    });
    it('un servicio suma su monto (no sus gastos) a la deuda', async () => {
        const servicio = await request(server())
            .post('/api/servicios')
            .send({
            empresaId: idEmpresa,
            fecha: '2026-05-20',
            descripcion: 'Servicio de prueba',
            montoUsd: 70,
            tasa: 100,
            gastos: [{ monto: 25, descripcion: 'Gasto interno' }],
        })
            .expect(200);
        const r = await request(server())
            .get(`/api/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`)
            .expect(200);
        expect(r.body.totalServicios).toBe(70);
        expect(r.body.deudaUsd).toBe(260);
        expect(r.body.saldoUsd).toBe(260);
        expect(r.body.servicios).toHaveLength(1);
        const pdf = await descargar(server(), `/api/export/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`);
        const parsed = await pdfParse(pdf.body);
        expect(parsed.numpages).toBe(1);
        const texto = parsed.text;
        expect(texto).toMatch(/servicio de prueba/i);
        expect(texto).toMatch(/total deuda/i);
        expect(texto).toContain('$ 260,00');
        expect(texto).not.toContain('Gasto interno');
        await request(server()).delete(`/api/servicios/${servicio.body.id}`).expect(200);
    });
    it('con muchas filas reduce el tamaño y sigue en una sola hoja', async () => {
        for (let i = 0; i < 30; i++) {
            await request(server())
                .post('/api/servicios')
                .send({
                empresaId: idEmpresa,
                fecha: '2026-05-21',
                descripcion: `Servicio ${i + 1}`,
                montoUsd: 10,
                tasa: 100,
            })
                .expect(200);
        }
        const r = await descargar(server(), `/api/export/abonos?empresaId=${idEmpresa}&desde=2026-05-01&hasta=2026-05-31`);
        expect(r.status).toBe(200);
        const parsed = await pdfParse(r.body);
        expect(parsed.numpages).toBe(1);
        expect(parsed.text).toMatch(/deuda acumulada abonos test/i);
        expect(parsed.text).toMatch(/total deuda/i);
    });
    it('valida empresa y fechas del PDF de abonos', async () => {
        expect((await descargar(server(), '/api/export/abonos?desde=2026-05-01&hasta=2026-05-31')).status).toBe(400);
        expect((await descargar(server(), `/api/export/abonos?empresaId=${idEmpresa}&desde=2026-06-01&hasta=2026-05-31`)).status).toBe(400);
        expect((await descargar(server(), '/api/export/abonos?empresaId=99999&desde=2026-05-01&hasta=2026-05-31')).status).toBe(404);
    });
});
//# sourceMappingURL=abonos.spec.js.map