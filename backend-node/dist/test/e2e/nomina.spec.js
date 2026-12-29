"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const harness_1 = require("../harness");
const request = require('supertest');
const pdfParse = require('pdf-parse');
const ExcelJS = require('exceljs');
async function descargar(app, ruta) {
    const server = app.getHttpServer();
    const res = await request(server)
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
describe('Nómina por chofer', () => {
    let app;
    let db;
    const server = () => app.getHttpServer();
    let chofer1 = 0;
    let chofer2 = 0;
    beforeAll(async () => {
        db = (0, harness_1.tmpDb)('nomina');
        app = await (0, harness_1.crearNest)(db);
        chofer1 = (await request(server())
            .post('/api/choferes')
            .send({ nombre: 'Nómina', apellido: 'Uno', cedula: 'NOM-001' })
            .expect(200)).body.id;
        chofer2 = (await request(server())
            .post('/api/choferes')
            .send({ nombre: 'Nómina', apellido: 'Dos', cedula: 'NOM-002' })
            .expect(200)).body.id;
        const tituloViaje = (await request(server())
            .post('/api/titulos-viaje')
            .send({ nombre: 'Nómina personalizada' })
            .expect(200)).body.id;
        const tituloServicio = (await request(server())
            .post('/api/titulos-servicio')
            .send({ nombre: 'Servicio nómina' })
            .expect(200)).body.id;
        await request(server())
            .post('/api/gastos-gasoil')
            .send({
            vehiculoId: 1,
            fecha: '2099-04-01',
            estacion: 'PRUEBA NOMINA',
            litros: 100,
            precioLitro: 1,
            tasa: 100,
        })
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send({
            fechaInicio: '2099-05-02',
            fechaFin: '2099-05-03',
            choferId: chofer1,
            empresaId: 1,
            vehiculoId: 1,
            carga: 'CARGA NOMINA NORMAL',
            recorrido: 'RUTA NORMAL',
            montoViaje: 500,
            combustible: 3000,
            viaticos: 1000,
            peajes: 2000,
            caleta: 500,
            pagoChofer: 4000,
            litros: 10,
            tasa: 100,
            gastos: [{ monto: 250, descripcion: 'GASTO VARIOS' }],
        })
            .expect(200);
        await request(server())
            .post('/api/viajes')
            .send({
            fechaInicio: '2099-05-10',
            fechaFin: '2099-05-10',
            choferId: chofer1,
            empresaId: 1,
            vehiculoId: 2,
            tituloViajeId: tituloViaje,
            carga: 'CARGA NOMINA PERS',
            recorrido: 'RUTA PERSONALIZADA',
            montoViaje: 200,
            combustible: 2000,
            viaticos: 0,
            peajes: 1000,
            caleta: 300,
            pagoChofer: 6000,
            litros: 20,
            tasa: 200,
        })
            .expect(200);
        await request(server())
            .post('/api/servicios-especiales')
            .send({
            tituloServicioId: tituloServicio,
            fecha: '2099-05-20',
            vehiculoId: 1,
            choferId: chofer1,
            tasa: 100,
            pagoContratadoUsd: 999,
            pagoChoferBs: 7000,
            litros: 30,
            gastoCombustibleBs: 4000,
            peajesBs: 1500,
            caleta: 600,
            pagoViajesUsd: 500,
        })
            .expect(200);
        await request(server())
            .post('/api/servicios-especiales')
            .send({
            tituloServicioId: tituloServicio,
            fecha: '2099-05-05',
            vehiculoId: 1,
            choferId: chofer2,
            tasa: 50,
            pagoContratadoUsd: 777,
            pagoChoferBs: 5000,
            litros: 5,
            gastoCombustibleBs: 1000,
            peajesBs: 500,
            caleta: 100,
            pagoViajesUsd: 300,
        })
            .expect(200);
        await request(server()).put('/api/tasa').send({ valor: 500 }).expect(200);
    });
    afterAll(async () => {
        await app?.close();
        (0, harness_1.limpiarTmp)(db);
    });
    it('guarda caleta y la incluye en el total del viaje', async () => {
        const r = await request(server())
            .post('/api/viajes')
            .send({
            fechaInicio: '2099-03-01',
            fechaFin: '2099-03-01',
            choferId: chofer2,
            empresaId: 1,
            vehiculoId: 1,
            carga: 'CALETA TEST',
            montoViaje: 100,
            caleta: 500,
            tasa: 100,
        })
            .expect(200);
        expect(r.body.caleta).toBe(500);
        expect(r.body.totalBs).toBe(9500);
        expect(r.body.totalUsd).toBe(95);
    });
    it('agrupa por chofer viajes normales, personalizados y servicios', async () => {
        const r = await request(server())
            .get('/api/nomina?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        expect(r.body).toHaveLength(2);
        const uno = r.body.find((f) => f.choferId === chofer1);
        expect(uno).toMatchObject({
            chofer: 'Nómina Uno',
            fechaInicio: '2099-05-02',
            fechaFin: '2099-05-20',
            viajes: 3,
            viaticosBs: 1000,
            viaticosUsd: 10,
            peajesBs: 4500,
            peajesUsd: 40,
            gasoilLitros: 60,
            gasoilBs: 9000,
            gasoilUsd: 80,
            gastosVariosBs: 250,
            gastosVariosUsd: 2.5,
            caletaBs: 1400,
            caletaUsd: 12.5,
            totalGastosBs: 14750,
            totalGastosUsd: 132.5,
            pagoChoferBs: 70000,
            pagoChoferUsd: 140,
            totalGastosViajesBs: 84750,
            totalGastosViajesUsd: 272.5,
        });
        expect(uno.vehiculos).toEqual(expect.arrayContaining(['Gandola', 'Camion']));
        expect(uno.recorridos).toEqual(expect.arrayContaining(['RUTA NORMAL', 'RUTA PERSONALIZADA', 'Servicio nómina']));
        expect(uno.totalGastosUsd).not.toBe(999);
        expect(uno.detalle).toHaveLength(3);
        expect(uno.detalle.map((d) => d.origen)).toEqual([
            'NORMAL',
            'PERSONALIZADO',
            'SERVICIO ESPECIAL',
        ]);
        const normal = uno.detalle.find((d) => d.origen === 'NORMAL');
        expect(normal).toMatchObject({
            titulo: '',
            fechaInicio: '2099-05-02',
            fechaFin: '2099-05-03',
            recorrido: 'RUTA NORMAL',
            gastosVarios: 'GASTO VARIOS',
            gastosVariosBs: 250,
            gastosVariosUsd: 2.5,
            litros: 10,
            viaticosBs: 1000,
            peajesBs: 2000,
            gasoilBs: 3000,
            caletaBs: 500,
            pagoChoferBs: 20000,
            tasa: 100,
            totalGastosBs: 6250,
            totalGastosUsd: 62.5,
            pagoChoferUsd: 40,
            totalGastosViajesBs: 26250,
            totalGastosViajesUsd: 102.5,
        });
        const personalizado = uno.detalle.find((d) => d.origen === 'PERSONALIZADO');
        expect(personalizado).toMatchObject({
            titulo: 'Nómina personalizada',
            gastosVarios: '',
            viaticosBs: 0,
            caletaBs: 300,
        });
        const servicio = uno.detalle.find((d) => d.origen === 'SERVICIO ESPECIAL');
        expect(servicio).toMatchObject({
            titulo: 'Servicio nómina',
            gastosVarios: '',
            litros: 30,
            peajesBs: 1500,
            gasoilBs: 4000,
            caletaBs: 600,
            pagoChoferBs: 35000,
        });
        expect(servicio).not.toHaveProperty('pagoContratadoUsd');
        const sumaDetalle = (campo) => uno.detalle.reduce((s, d) => s + d[campo], 0);
        expect(sumaDetalle('viaticosBs')).toBe(uno.viaticosBs);
        expect(sumaDetalle('peajesBs')).toBe(uno.peajesBs);
        expect(sumaDetalle('gasoilBs')).toBe(uno.gasoilBs);
        expect(sumaDetalle('gastosVariosBs')).toBe(uno.gastosVariosBs);
        expect(sumaDetalle('gastosVariosUsd')).toBe(uno.gastosVariosUsd);
        expect(sumaDetalle('caletaBs')).toBe(uno.caletaBs);
        expect(sumaDetalle('pagoChoferBs')).toBe(uno.pagoChoferBs);
        expect(sumaDetalle('totalGastosBs')).toBe(uno.totalGastosBs);
        expect(sumaDetalle('totalGastosUsd')).toBe(uno.totalGastosUsd);
        const dos = r.body.find((f) => f.choferId === chofer2);
        expect(dos).toMatchObject({
            viajes: 1,
            gasoilLitros: 5,
            gasoilBs: 1000,
            gasoilUsd: 20,
            peajesBs: 500,
            peajesUsd: 10,
            gastosVariosBs: 0,
            gastosVariosUsd: 0,
            caletaBs: 100,
            caletaUsd: 2,
            pagoChoferBs: 50000,
            pagoChoferUsd: 100,
            totalGastosBs: 1500,
            totalGastosUsd: 30,
            totalGastosViajesBs: 51500,
            totalGastosViajesUsd: 130,
        });
    });
    it('filtra por chofer y valida el rango de fechas', async () => {
        const r = await request(server())
            .get(`/api/nomina?desde=2099-05-01&hasta=2099-05-31&choferId=${chofer1}`)
            .expect(200);
        expect(r.body).toHaveLength(1);
        expect(r.body[0].choferId).toBe(chofer1);
        await request(server())
            .get('/api/nomina?desde=2099-05-31&hasta=2099-05-01')
            .expect(400);
        await request(server()).get('/api/nomina?desde=05/01/2099').expect(400);
    });
    it('genera el PDF con una tabla por chofer y totales', async () => {
        const r = await descargar(app, '/api/export/nomina?desde=2099-05-01&hasta=2099-05-31');
        expect(r.status).toBe(200);
        expect(r.buffer.subarray(0, 5).toString()).toBe('%PDF-');
        expect(r.headers['content-disposition']).toContain('nomina_2099-05-01_2099-05-31.pdf');
        const { text, numpages } = await pdfParse(r.buffer);
        const plano = text.replace(/\s+/g, ' ');
        expect(plano).toMatch(/NÓMINA UNO/i);
        expect(plano).toMatch(/NÓMINA DOS/i);
        expect(plano).toMatch(/VIATICOS/i);
        expect(plano).toMatch(/PEAJES/i);
        expect(plano).toMatch(/DETALLE DE VIAJES/i);
        expect(plano).not.toMatch(/PERSONALIZADO/);
        expect(plano).not.toMatch(/· NORMAL ·/);
        expect(plano).toContain('Nómina personalizada');
        expect(plano).toMatch(/GASOIL/i);
        expect(plano).toMatch(/GASTOS VARIOS/i);
        expect(plano).not.toMatch(/CALETA/i);
        expect(plano).toMatch(/TOTAL GASTOS/i);
        expect(plano).toMatch(/PAGO CHOFER/i);
        expect(plano).toMatch(/TOTAL GTS VIAJES/i);
        expect(plano).toMatch(/TASA REFERENCIAL/i);
        expect(plano).toContain('500,00');
        expect(plano).toContain('84.750,00');
        expect(plano).toContain('70.000,00');
        expect(numpages).toBeGreaterThanOrEqual(2);
        expect(plano.match(/01\/05\/99 AL 31\/05\/99/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
        const sinVarios = await descargar(app, `/api/export/nomina?desde=2099-05-01&hasta=2099-05-31&choferId=${chofer2}`);
        const textoSin = (await pdfParse(sinVarios.buffer)).text;
        expect(textoSin).not.toMatch(/GASTOS VARIOS/i);
        expect(textoSin).not.toMatch(/CALETA/i);
    });
    it('genera el Excel con detalle de viajes antes del resumen por chofer', async () => {
        const r = await descargar(app, '/api/export/nomina/xlsx?desde=2099-05-01&hasta=2099-05-31');
        expect(r.status).toBe(200);
        expect(r.headers['content-type']).toContain('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        expect(r.headers['content-disposition']).toContain('nomina_2099-05-01_2099-05-31.xlsx');
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.load(r.buffer);
        const ws = wb.getWorksheet('Nómina');
        expect(ws).toBeTruthy();
        const rows = [];
        ws.eachRow({ includeEmpty: true }, (row) => {
            const vals = [];
            for (let c = 1; c <= 18; c += 1)
                vals.push(row.getCell(c).value);
            rows.push(vals);
        });
        const planos = rows.map((fila) => fila.map((v) => String(v ?? '')));
        expect(planos.some((f) => f[0] === 'DETALLE DE VIAJES')).toBe(true);
        expect(planos.some((f) => f[0] === 'ORIGEN' && f[1] === 'TÍTULO')).toBe(true);
        expect(planos.some((f) => f[6] === 'GASTOS VARIOS')).toBe(true);
        expect(planos.some((f) => f[10] === 'GASOIL BS/LTS')).toBe(true);
        expect(planos.some((f) => f[11] === 'PAGO CHOFER')).toBe(true);
        expect(planos.some((f) => f[13] === 'TOTAL GASTOS SIN PAGO CHOFER')).toBe(true);
        expect(planos.some((f) => f[14] === 'TOTAL GTS')).toBe(true);
        expect(planos.some((f) => f.includes('CALETA BS'))).toBe(false);
        const normal = planos.find((f) => f[0] === 'NORMAL');
        expect(normal).toBeTruthy();
        expect(normal).toContain('RUTA NORMAL');
        expect(normal?.[6]).toBe('GASTO VARIOS');
        expect(normal?.[10]).toBe('3.000,00/10 lts');
        expect(normal?.[11]).toContain('Bs 20.000,00 / $ 40,00');
        expect(normal?.[13]).toContain('Bs 6.250,00 / $ 62,50');
        expect(normal?.[14]).toContain('Bs 26.250,00 / $ 102,50');
        const servicio = planos.find((f) => f[0] === 'SERVICIO ESPECIAL');
        expect(servicio).toBeTruthy();
        expect(servicio).toContain('Servicio nómina');
        const idxUno = planos.findIndex((f) => f[0] === 'Nómina Uno');
        const idxDetalle = planos.findIndex((f, i) => i > idxUno && f[0] === 'DETALLE DE VIAJES');
        const idxResumen = planos.findIndex((f, i) => i > idxDetalle && f[0] === 'GASTOS VIAJES' && f[1] === 'LITROS');
        expect(idxUno).toBeGreaterThanOrEqual(0);
        expect(idxDetalle).toBeGreaterThan(idxUno);
        expect(idxResumen).toBeGreaterThan(idxDetalle);
        expect(planos.some((f) => f[0] === 'TOTAL GASTOS' && f[3] === '14750')).toBe(true);
        expect(planos.some((f) => f[0] === 'PAGO CHOFER' && f[2] === '140' && f[3] === '70000')).toBe(true);
        expect(planos.some((f) => f[0] === 'TOTAL GTS VIAJES' && f[3] === '84750')).toBe(true);
        expect(planos.some((f) => f[0] === 'CALETA')).toBe(false);
        expect(planos.some((f) => f[0] === 'GASTOS VARIOS' && f[3] === '250')).toBe(true);
    });
    it('devuelve el viaje y servicio completos para editarlos desde Nómina', async () => {
        const r = await request(server())
            .get('/api/nomina?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        const uno = r.body.find((f) => f.choferId === chofer1);
        const normal = uno.detalle.find((d) => d.origen === 'NORMAL');
        const servicio = uno.detalle.find((d) => d.origen === 'SERVICIO ESPECIAL');
        const v = await request(server()).get(`/api/viajes/${normal.id}`).expect(200);
        expect(v.body.chofer.id).toBe(chofer1);
        expect(v.body.caleta).toBe(500);
        expect(v.body.gastos).toHaveLength(1);
        expect(v.body.gastos[0].descripcion).toBe('GASTO VARIOS');
        const s = await request(server())
            .get(`/api/servicios-especiales/${servicio.id}`)
            .expect(200);
        expect(s.body.chofer.id).toBe(chofer1);
        expect(s.body.tituloServicio.nombre).toBe('Servicio nómina');
        expect(s.body.caleta).toBe(600);
        await request(server()).get('/api/viajes/999999').expect(404);
        await request(server()).get('/api/servicios-especiales/999999').expect(404);
    });
});
//# sourceMappingURL=nomina.spec.js.map