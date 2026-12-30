"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aplicarMigraciones = aplicarMigraciones;
const common_1 = require("@nestjs/common");
const logger = new common_1.Logger('Migraciones');
const CAMPOS_NUEVOS_INVENTARIO = [
    'cinta_amarre',
    'caucho_repuesto',
    'palanca_rueda',
    'luces_laterales',
    'reproductor',
    'luces_internas',
    'manillas',
    'elevavidrios',
    'retrovisor',
    'caja_herramientas',
    'luces_direccionales',
    'faros',
    'luces_traseras',
    'trampa_agua',
];
const COLUMNAS = [
    {
        tabla: 'ingresos',
        columna: 'factura_num',
        ddl: 'ALTER TABLE ingresos ADD COLUMN factura_num integer NULL',
    },
    {
        tabla: 'ingresos',
        columna: 'iva',
        ddl: 'ALTER TABLE ingresos ADD COLUMN iva real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'titulo_viaje',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS titulo_viaje (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre varchar(100) NOT NULL UNIQUE,
      eliminado integer NOT NULL DEFAULT 0
    )`,
    },
    {
        tabla: 'viajes',
        columna: 'titulo_viaje_id',
        ddl: 'ALTER TABLE viajes ADD COLUMN titulo_viaje_id bigint NULL',
    },
    {
        tabla: 'vehiculos',
        columna: 'privado',
        ddl: 'ALTER TABLE vehiculos ADD COLUMN privado integer NOT NULL DEFAULT 0',
    },
    {
        tabla: 'viajes',
        columna: 'caleta',
        ddl: 'ALTER TABLE viajes ADD COLUMN caleta real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'servicios_especiales',
        columna: 'caleta',
        ddl: 'ALTER TABLE servicios_especiales ADD COLUMN caleta real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'viajes',
        columna: 'precio_litro_gasoil',
        ddl: 'ALTER TABLE viajes ADD COLUMN precio_litro_gasoil real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'servicios_especiales',
        columna: 'precio_litro_gasoil',
        ddl: 'ALTER TABLE servicios_especiales ADD COLUMN precio_litro_gasoil real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'viajes',
        columna: 'pago_chofer_porcentaje',
        ddl: 'ALTER TABLE viajes ADD COLUMN pago_chofer_porcentaje real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'servicios_especiales',
        columna: 'pago_chofer_porcentaje',
        ddl: 'ALTER TABLE servicios_especiales ADD COLUMN pago_chofer_porcentaje real NOT NULL DEFAULT 0',
    },
    {
        tabla: 'titulo_servicio',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS titulo_servicio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre varchar(100) NOT NULL UNIQUE,
      eliminado integer NOT NULL DEFAULT 0
    )`,
    },
    {
        tabla: 'servicios_especiales',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS servicios_especiales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo_servicio_id bigint NOT NULL REFERENCES titulo_servicio(id),
      fecha integer NOT NULL,
      vehiculo_id bigint NOT NULL REFERENCES vehiculos(id),
      chofer_id bigint NOT NULL REFERENCES choferes(id),
      tasa real NOT NULL DEFAULT 0,
      pago_contratado_usd real NOT NULL DEFAULT 0,
      pago_chofer_bs real NOT NULL DEFAULT 0,
      pago_chofer_porcentaje real NOT NULL DEFAULT 0,
      litros real NOT NULL DEFAULT 0,
      gasto_combustible_bs real NOT NULL DEFAULT 0,
      peajes_bs real NOT NULL DEFAULT 0,
      caleta real NOT NULL DEFAULT 0,
      precio_litro_gasoil real NOT NULL DEFAULT 0,
      pago_viajes_usd real NOT NULL DEFAULT 0,
      total_bs_gastos real NOT NULL DEFAULT 0,
      total_usd_gastos real NOT NULL DEFAULT 0,
      total_menos_gastos real NOT NULL DEFAULT 0
    )`,
    },
    {
        tabla: 'abonos',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS abonos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      empresa_id bigint NULL REFERENCES empresas(id),
      fecha integer NOT NULL,
      referencia varchar(100) NOT NULL DEFAULT '',
      monto_usd real NOT NULL DEFAULT 0
    )`,
    },
    {
        tabla: 'servicios',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS servicios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      empresa_id bigint NULL REFERENCES empresas(id),
      fecha integer NOT NULL,
      descripcion varchar(200) NOT NULL DEFAULT '',
      monto_usd real NOT NULL DEFAULT 0,
      tasa real NOT NULL DEFAULT 0
    )`,
    },
    {
        tabla: 'gastos_servicio',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS gastos_servicio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      servicio_id bigint NOT NULL REFERENCES servicios(id),
      monto real NOT NULL DEFAULT 0,
      descripcion varchar(200) NULL
    )`,
    },
    {
        tabla: 'inventarios',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS inventarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehiculo_id bigint NOT NULL REFERENCES vehiculos(id),
      fecha integer NOT NULL,
      kilometraje real NULL,
      cauchos_pct integer NOT NULL DEFAULT 0,
      cauchos_obs varchar(300) NULL,
      bateria_pct integer NOT NULL DEFAULT 0,
      bateria_obs varchar(300) NULL,
      luces_pct integer NOT NULL DEFAULT 0,
      luces_obs varchar(300) NULL,
      aire_pct integer NOT NULL DEFAULT 0,
      aire_obs varchar(300) NULL,
      gato integer NOT NULL DEFAULT 0,
      gato_obs varchar(300) NULL,
      triangulo integer NOT NULL DEFAULT 0,
      triangulo_obs varchar(300) NULL,
      papeles integer NOT NULL DEFAULT 0,
      papeles_obs varchar(300) NULL,
      lona integer NOT NULL DEFAULT 0,
      lona_obs varchar(300) NULL,
      extintor integer NOT NULL DEFAULT 0,
      extintor_obs varchar(300) NULL,
      aceite_fecha integer NULL,
      aceite_obs varchar(300) NULL,
      filtro_fecha integer NULL,
      filtro_obs varchar(300) NULL,
      observaciones varchar(1000) NULL
    )`,
    },
    {
        tabla: 'inventario_campos',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS inventario_campos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inventario_id bigint NOT NULL REFERENCES inventarios(id) ON DELETE CASCADE,
      titulo varchar(100) NOT NULL DEFAULT '',
      descripcion varchar(300) NULL,
      orden integer NOT NULL DEFAULT 0
    )`,
    },
    {
        tabla: 'nomina_conceptos',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS nomina_conceptos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chofer_id bigint NULL REFERENCES choferes(id),
      fecha integer NOT NULL,
      tipo varchar(20) NOT NULL DEFAULT 'extra',
      descripcion varchar(200) NOT NULL DEFAULT '',
      monto_usd real NOT NULL DEFAULT 0
    )`,
    },
    ...CAMPOS_NUEVOS_INVENTARIO.flatMap((columna) => [
        {
            tabla: 'inventarios',
            columna,
            ddl: `ALTER TABLE inventarios ADD COLUMN ${columna} integer NOT NULL DEFAULT 0`,
        },
        {
            tabla: 'inventarios',
            columna: `${columna}_obs`,
            ddl: `ALTER TABLE inventarios ADD COLUMN ${columna}_obs varchar(300) NULL`,
        },
    ]),
    {
        tabla: 'etiquetas_mantenimiento',
        columna: 'id',
        ddl: `CREATE TABLE IF NOT EXISTS etiquetas_mantenimiento (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehiculo_id bigint NOT NULL REFERENCES vehiculos(id),
      fecha integer NOT NULL,
      kilometraje real NOT NULL DEFAULT 0,
      proximo_km real NOT NULL DEFAULT 0,
      aceite_marca varchar(100) NULL,
      filtro_aceite real NOT NULL DEFAULT 0,
      filtro_aire real NOT NULL DEFAULT 0,
      filtro_gasoil real NOT NULL DEFAULT 0
    )`,
    },
];
async function aplicarMigraciones(dataSource) {
    const driver = dataSource.driver;
    const db = driver.databaseConnection;
    const origen = dataSource.options.location ?? '(en memoria)';
    if (!db) {
        logger.warn(`Sin conexion a la base (${origen}): no se pudo comprobar el esquema`);
        return;
    }
    reportarEsquemaPrevio(db, origen);
    const aplicadas = [];
    for (const m of COLUMNAS) {
        const creaTabla = /^\s*CREATE TABLE/i.test(m.ddl);
        if (creaTabla) {
            if (existeTabla(db, m.tabla))
                continue;
        }
        else {
            if (!existeTabla(db, m.tabla))
                continue;
            if (columnasDe(db, m.tabla).includes(m.columna))
                continue;
        }
        try {
            db.run(m.ddl);
            aplicadas.push(creaTabla ? m.tabla : `${m.tabla}.${m.columna}`);
        }
        catch (e) {
            logger.error(`No se pudo migrar ${m.tabla}.${m.columna}: ${e.message}`);
        }
    }
    if (crearIndiceFacturaUnica(db)) {
        aplicadas.push('ingresos.factura_num (unico)');
    }
    if (crearIndiceMarcaVehiculo(db)) {
        aplicadas.push('vehiculos.marca (indice)');
    }
    if (!aplicadas.length)
        return;
    await driver.save();
    logger.log(`Migrado (${origen}): + ${aplicadas.join(', ')}`);
}
function reportarEsquemaPrevio(db, origen) {
    if (!existeTabla(db, 'ingresos'))
        return;
    const columnas = columnasDe(db, 'ingresos');
    const requeridas = ['factura_num', 'iva'];
    const faltan = requeridas.filter((c) => !columnas.includes(c));
    if (faltan.length) {
        logger.warn(`Esquema previo de ${origen}: faltan columnas ${faltan.join(', ')}`);
    }
}
function existeTabla(db, tabla) {
    const res = db.exec(`SELECT name FROM sqlite_master WHERE type='table' AND name='${tabla.replace(/'/g, "''")}'`);
    return Boolean(res.length && res[0].values.length);
}
function columnasDe(db, tabla) {
    const info = db.exec(`PRAGMA table_info("${tabla.replace(/"/g, '""')}")`);
    return info.length ? info[0].values.map((fila) => fila[1]) : [];
}
function crearIndiceFacturaUnica(db) {
    if (!existeTabla(db, 'ingresos'))
        return false;
    if (!columnasDe(db, 'ingresos').includes('factura_num'))
        return false;
    const yaExiste = db.exec("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_ingresos_factura_num'");
    if (yaExiste.length && yaExiste[0].values.length)
        return false;
    try {
        db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_ingresos_factura_num ON ingresos(factura_num)');
    }
    catch (e) {
        logger.error(`No se pudo crear el indice unico de facturas: ${e.message}`);
        return false;
    }
    return true;
}
function crearIndiceMarcaVehiculo(db) {
    if (!existeTabla(db, 'vehiculos'))
        return false;
    const yaExiste = db.exec("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_vehiculos_marca'");
    if (yaExiste.length && yaExiste[0].values.length)
        return false;
    try {
        db.run('CREATE INDEX IF NOT EXISTS idx_vehiculos_marca ON vehiculos(marca)');
    }
    catch (e) {
        logger.error(`No se pudo crear el indice de marca: ${e.message}`);
        return false;
    }
    return true;
}
//# sourceMappingURL=migraciones.js.map