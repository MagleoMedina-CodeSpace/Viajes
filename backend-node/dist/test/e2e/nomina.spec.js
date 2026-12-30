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
            gasoilLitros: 80,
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
            litrosCalculados: 30,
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
            litrosCalculados: 40,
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
            gasoilLitros: 20,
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
        expect(normal?.[10]).toBe('3.000,00/30 lts');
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
    it('guarda precio litro gasoil y calcula los litros con combustible Bs y tasa', async () => {
        const viaje = await request(server())
            .post('/api/viajes')
            .send({
            fechaInicio: '2099-06-10',
            fechaFin: '2099-06-10',
            choferId: chofer1,
            empresaId: 1,
            vehiculoId: 1,
            carga: 'PRECIO LITRO VIAJE',
            montoViaje: 100,
            combustible: 15000,
            litros: 0,
            tasa: 950,
            precioLitroGasoil: 1,
        })
            .expect(200);
        expect(viaje.body.precioLitroGasoil).toBe(1);
        const junio = await request(server())
            .get('/api/nomina?desde=2099-06-01&hasta=2099-06-30')
            .expect(200);
        const detalleViaje = junio.body[0].detalle[0];
        expect(detalleViaje.litros).toBe(0);
        expect(detalleViaje.litrosCalculados).toBe(15.79);
        expect(junio.body[0].gasoilLitros).toBe(15.79);
        const servicio = await request(server())
            .post('/api/servicios-especiales')
            .send({
            tituloServicioId: 1,
            fecha: '2099-07-10',
            vehiculoId: 1,
            choferId: chofer2,
            tasa: 100,
            gastoCombustibleBs: 15000,
            precioLitroGasoil: 1,
            litros: 0,
            pagoViajesUsd: 0,
        })
            .expect(200);
        expect(servicio.body.precioLitroGasoil).toBe(1);
        const julio = await request(server())
            .get('/api/nomina?desde=2099-07-01&hasta=2099-07-31')
            .expect(200);
        expect(julio.body[0].detalle[0].litros).toBe(0);
        expect(julio.body[0].detalle[0].litrosCalculados).toBe(150);
        expect(julio.body[0].gasoilLitros).toBe(150);
    });
    it('calcula pago chofer por porcentaje en viajes y servicios y permite volver al manual', async () => {
        const datosViaje = {
            fechaInicio: '2099-08-10',
            fechaFin: '2099-08-10',
            choferId: chofer1,
            empresaId: 1,
            vehiculoId: 1,
            carga: 'PORCENTAJE VIAJE',
            montoViaje: 1000,
            combustible: 10000,
            viaticos: 5000,
            peajes: 2000,
            caleta: 1000,
            gastos: [{ monto: 2000, descripcion: 'GASTO PORCENTAJE' }],
            tasa: 100,
        };
        const viaje = await request(server())
            .post('/api/viajes')
            .send({ ...datosViaje, pagoChoferPorcentaje: 15.5 })
            .expect(200);
        expect(viaje.body.pagoChoferPorcentaje).toBe(15.5);
        expect(viaje.body.pagoChofer).toBe(12400);
        expect(viaje.body.totalBs).toBe(67600);
        expect(viaje.body.totalUsd).toBe(676);
        const manual = await request(server())
            .put(`/api/viajes/${viaje.body.id}`)
            .send({ ...datosViaje, pagoChoferPorcentaje: 0, pagoChofer: 3000 })
            .expect(200);
        expect(manual.body.pagoChoferPorcentaje).toBe(0);
        expect(manual.body.pagoChofer).toBe(3000);
        expect(manual.body.totalBs).toBe(77000);
        await request(server())
            .post('/api/viajes')
            .send({ ...datosViaje, pagoChoferPorcentaje: 0.5 })
            .expect(400);
        await request(server())
            .post('/api/viajes')
            .send({ ...datosViaje, pagoChoferPorcentaje: 101 })
            .expect(400);
        const datosServicio = {
            tituloServicioId: 1,
            fecha: '2099-09-10',
            vehiculoId: 1,
            choferId: chofer2,
            tasa: 100,
            pagoViajesUsd: 1000,
            pagoContratadoUsd: 200,
            gastoCombustibleBs: 10000,
            peajesBs: 5000,
            caleta: 1000,
        };
        const servicio = await request(server())
            .post('/api/servicios-especiales')
            .send({ ...datosServicio, pagoChoferPorcentaje: 25.5 })
            .expect(200);
        expect(servicio.body.pagoChoferPorcentaje).toBe(25.5);
        expect(servicio.body.pagoChoferBs).toBe(16320);
        expect(servicio.body.totalBsGastos).toBe(32320);
        expect(servicio.body.totalUsdGastos).toBe(523.2);
        expect(servicio.body.totalMenosGastos).toBe(476.8);
        await request(server())
            .post('/api/servicios-especiales')
            .send({ ...datosServicio, pagoChoferPorcentaje: 0.5 })
            .expect(400);
        await request(server())
            .post('/api/servicios-especiales')
            .send({ ...datosServicio, pagoChoferPorcentaje: 101 })
            .expect(400);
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
    it('resume los viajes del chofer agrupados por empresa o título', async () => {
        const empresas = await request(server()).get('/api/empresas').expect(200);
        const nombreEmpresa = empresas.body.find((e) => e.id === 1)?.nombre;
        const r = await request(server())
            .get('/api/nomina/resumen?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        expect(r.body.tasa).toBe(500);
        const uno = r.body.filas.find((f) => f.choferId === chofer1);
        expect(uno.grupos).toHaveLength(3);
        expect(uno.grupos).toEqual(expect.arrayContaining([
            { grupo: nombreEmpresa, viajes: 1, montoUsd: 40 },
            { grupo: 'Nómina personalizada', viajes: 1, montoUsd: 30 },
            { grupo: 'Servicio nómina', viajes: 1, montoUsd: 70 },
        ]));
        expect(uno.viajes).toBe(3);
        expect(uno.montoUsd).toBe(140);
        expect(uno.montoBs).toBe(70000);
        expect(uno.descuentoUsd).toBe(0);
        expect(uno.aPagarUsd).toBe(140);
        expect(uno.aPagarBs).toBe(70000);
        const dos = r.body.filas.find((f) => f.choferId === chofer2);
        expect(dos.grupos).toEqual([{ grupo: 'Servicio nómina', viajes: 1, montoUsd: 100 }]);
        expect(r.body.totalNominaUsd).toBe(240);
        expect(r.body.totalNominaBs).toBe(120000);
    });
    it('suma gastos extras, aplica descuentos y genera el PDF del resumen', async () => {
        const extra = await request(server())
            .post('/api/nomina/conceptos')
            .send({
            tipo: 'extra',
            fecha: '2099-05-25',
            descripcion: 'PAGO SEMANA YAIRA',
            montoUsd: 100,
        })
            .expect(200);
        expect(extra.body.descripcion).toBe('PAGO SEMANA YAIRA');
        expect(extra.body.chofer).toBeUndefined();
        const descuento = await request(server())
            .post('/api/nomina/conceptos')
            .send({
            tipo: 'descuento',
            fecha: '2099-05-26',
            choferId: chofer1,
            descripcion: 'Adelanto',
            montoUsd: 20,
        })
            .expect(200);
        expect(descuento.body.chofer.id).toBe(chofer1);
        const r = await request(server())
            .get('/api/nomina/resumen?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        const uno = r.body.filas.find((f) => f.choferId === chofer1);
        expect(uno.descuentoUsd).toBe(20);
        expect(uno.descuentoBs).toBe(10000);
        expect(uno.aPagarUsd).toBe(120);
        expect(uno.aPagarBs).toBe(60000);
        expect(r.body.extras).toHaveLength(1);
        expect(r.body.extras[0]).toMatchObject({
            descripcion: 'PAGO SEMANA YAIRA',
            montoUsd: 100,
            montoBs: 50000,
        });
        expect(r.body.totalNominaUsd).toBe(320);
        expect(r.body.totalNominaBs).toBe(160000);
        const fuera = await request(server())
            .get('/api/nomina/resumen?desde=2099-06-01&hasta=2099-06-30')
            .expect(200);
        expect(fuera.body.extras).toHaveLength(0);
        expect(fuera.body.totalNominaUsd).toBe(0);
        const pdf = await descargar(app, '/api/export/nomina/resumen?desde=2099-05-01&hasta=2099-05-31');
        expect(pdf.status).toBe(200);
        expect(pdf.buffer.subarray(0, 5).toString()).toBe('%PDF-');
        expect(pdf.headers['content-disposition']).toContain('nomina_resumen_2099-05-01_2099-05-31.pdf');
        const texto = (await pdfParse(pdf.buffer)).text.replace(/\s+/g, ' ');
        expect(texto).toMatch(/PAGOS PERSONAL/i);
        expect(texto).toMatch(/NÓMINA UNO/i);
        expect(texto).toMatch(/NÓMINA PERSONALIZADA/i);
        expect(texto).toMatch(/PAGO SEMANA YAIRA/i);
        expect(texto).toMatch(/TOTAL NÓMINA/i);
        expect(texto).toContain('20,00');
        expect(texto).toContain('160.000,00');
    });
    it('valida y elimina conceptos de nómina', async () => {
        const base = { tipo: 'extra', fecha: '2099-05-01', descripcion: 'X', montoUsd: 5 };
        await request(server()).post('/api/nomina/conceptos').send({ ...base, tipo: 'otro' }).expect(400);
        await request(server()).post('/api/nomina/conceptos').send({ ...base, fecha: '01/05/2099' }).expect(400);
        await request(server()).post('/api/nomina/conceptos').send({ ...base, descripcion: '  ' }).expect(400);
        await request(server()).post('/api/nomina/conceptos').send({ ...base, montoUsd: 0 }).expect(400);
        await request(server())
            .post('/api/nomina/conceptos')
            .send({ ...base, tipo: 'descuento' })
            .expect(400);
        await request(server())
            .post('/api/nomina/conceptos')
            .send({ ...base, tipo: 'descuento', choferId: 99999 })
            .expect(404);
        const antes = await request(server())
            .get('/api/nomina/resumen?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        expect(antes.body.conceptos).toHaveLength(2);
        for (const c of antes.body.conceptos) {
            await request(server()).delete(`/api/nomina/conceptos/${c.id}`).expect(200);
        }
        await request(server()).delete(`/api/nomina/conceptos/${antes.body.conceptos[0].id}`).expect(404);
        const despues = await request(server())
            .get('/api/nomina/resumen?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        expect(despues.body.extras).toHaveLength(0);
        expect(despues.body.totalNominaUsd).toBe(240);
    });
    it('edita gastos extras y descuentos y coloca el resumen primero en el PDF', async () => {
        const extra = await request(server())
            .post('/api/nomina/conceptos')
            .send({
            tipo: 'extra',
            fecha: '2099-10-05',
            descripcion: 'SEMANA YAIRA',
            montoUsd: 100,
        })
            .expect(200);
        const descuento = await request(server())
            .post('/api/nomina/conceptos')
            .send({
            tipo: 'descuento',
            fecha: '2099-10-06',
            choferId: chofer1,
            descripcion: 'Adelanto',
            montoUsd: 20,
        })
            .expect(200);
        await request(server())
            .put('/api/nomina/conceptos/999999')
            .send({ fecha: '2099-10-05', descripcion: 'X', montoUsd: 10 })
            .expect(404);
        await request(server())
            .put(`/api/nomina/conceptos/${extra.body.id}`)
            .send({ fecha: '2099-10-05', descripcion: 'X', montoUsd: 0 })
            .expect(400);
        await request(server())
            .put(`/api/nomina/conceptos/${descuento.body.id}`)
            .send({ fecha: '2099-10-06', descripcion: 'Sin chofer', montoUsd: 10 })
            .expect(400);
        const extraEditado = await request(server())
            .put(`/api/nomina/conceptos/${extra.body.id}`)
            .send({
            fecha: '2099-10-07',
            descripcion: 'SEMANA YAIRA EDITADA',
            montoUsd: 120,
        })
            .expect(200);
        expect(extraEditado.body).toMatchObject({
            id: extra.body.id,
            tipo: 'extra',
            fecha: '2099-10-07',
            descripcion: 'SEMANA YAIRA EDITADA',
            montoUsd: 120,
        });
        expect(extraEditado.body.chofer).toBeUndefined();
        const descuentoEditado = await request(server())
            .put(`/api/nomina/conceptos/${descuento.body.id}`)
            .send({
            fecha: '2099-10-08',
            choferId: chofer2,
            descripcion: 'Adelanto editado',
            montoUsd: 30,
        })
            .expect(200);
        expect(descuentoEditado.body).toMatchObject({
            id: descuento.body.id,
            tipo: 'descuento',
            fecha: '2099-10-08',
            descripcion: 'Adelanto editado',
            montoUsd: 30,
        });
        expect(descuentoEditado.body.chofer.id).toBe(chofer2);
        const resumen = await request(server())
            .get('/api/nomina/resumen?desde=2099-10-01&hasta=2099-10-31')
            .expect(200);
        expect(resumen.body.extras).toHaveLength(1);
        expect(resumen.body.extras[0]).toMatchObject({
            descripcion: 'SEMANA YAIRA EDITADA',
            montoUsd: 120,
        });
        const pdf = await descargar(app, '/api/export/nomina?desde=2099-05-01&hasta=2099-10-31');
        expect(pdf.status).toBe(200);
        const texto = (await pdfParse(pdf.buffer)).text.replace(/\s+/g, ' ');
        const iResumen = texto.indexOf('PAGOS PERSONAL');
        const iDetalle = texto.indexOf('DETALLE DE VIAJES');
        expect(iResumen).toBeGreaterThanOrEqual(0);
        expect(iDetalle).toBeGreaterThan(iResumen);
        expect(texto).toContain('SEMANA YAIRA EDITADA');
        await request(server()).delete(`/api/nomina/conceptos/${extra.body.id}`).expect(200);
        await request(server()).delete(`/api/nomina/conceptos/${descuento.body.id}`).expect(200);
    });
    it('excluye al chofer PRIVADO de la nómina y del resumen', async () => {
        const privado = await request(server())
            .post('/api/choferes')
            .send({ nombre: 'PRIVADO', apellido: ' ', cedula: 'PRIV-NOM' })
            .expect(200);
        const viaje = await request(server())
            .post('/api/viajes')
            .send({
            fechaInicio: '2099-05-15',
            fechaFin: '2099-05-15',
            choferId: privado.body.id,
            empresaId: 1,
            vehiculoId: 1,
            carga: 'PRIVADO NOMINA',
            montoViaje: 100,
            pagoChofer: 5000,
            tasa: 100,
        })
            .expect(200);
        const detalle = await request(server())
            .get('/api/nomina?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        expect(detalle.body.some((f) => f.choferId === privado.body.id)).toBe(false);
        expect(detalle.body.some((f) => /privado/i.test(f.chofer))).toBe(false);
        const resumen = await request(server())
            .get('/api/nomina/resumen?desde=2099-05-01&hasta=2099-05-31')
            .expect(200);
        expect(resumen.body.filas.some((f) => f.choferId === privado.body.id)).toBe(false);
        expect(resumen.body.totalNominaUsd).toBe(240);
        await request(server()).delete(`/api/viajes/${viaje.body.id}`).expect(200);
    });
});
//# sourceMappingURL=nomina.spec.js.map