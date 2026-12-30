import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SqljsDriver } from 'typeorm/driver/sqljs/SqljsDriver';

const logger = new Logger('Migraciones');

interface ColumnaNueva {
  tabla: string;
  columna: string;
  ddl: string;
}

/** Columnas booleanas nuevas del inventario (cada una lleva su `_obs`). */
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

/** Columnas nuevas que puede no tener una base ya existente. */
const COLUMNAS: ColumnaNueva[] = [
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
  // Ítems Sí/No nuevos del inventario, con su observación.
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

/**
 * Migraciones de arranque.
 *
 * La app instalada trae su propio data/viajes.db y nunca ejecuta
 * scripts/init-db.js, asi que una build nueva con columnas nuevas fallaria con
 * `no such column` sobre la base del usuario. Esto agrega solo lo que falta
 * (idempotente) y guarda el archivo antes de escuchar peticiones.
 */
export async function aplicarMigraciones(dataSource: DataSource): Promise<void> {
  const driver = dataSource.driver as SqljsDriver;
  const db = driver.databaseConnection;
  const origen = (dataSource.options as { location?: string }).location ?? '(en memoria)';
  if (!db) {
    logger.warn(`Sin conexion a la base (${origen}): no se pudo comprobar el esquema`);
    return;
  }

  reportarEsquemaPrevio(db, origen);

  const aplicadas: string[] = [];
  for (const m of COLUMNAS) {
    const creaTabla = /^\s*CREATE TABLE/i.test(m.ddl);
    // Una tabla nueva se crea aunque no exista; una columna exige la tabla.
    if (creaTabla) {
      if (existeTabla(db, m.tabla)) continue;
    } else {
      if (!existeTabla(db, m.tabla)) continue;
      if (columnasDe(db, m.tabla).includes(m.columna)) continue;
    }
    try {
      db.run(m.ddl);
      aplicadas.push(creaTabla ? m.tabla : `${m.tabla}.${m.columna}`);
    } catch (e) {
      logger.error(`No se pudo migrar ${m.tabla}.${m.columna}: ${(e as Error).message}`);
    }
  }

  if (crearIndiceFacturaUnica(db)) {
    aplicadas.push('ingresos.factura_num (unico)');
  }

  // Agiliza la busqueda de vehiculos por marca (filtros y reportes).
  if (crearIndiceMarcaVehiculo(db)) {
    aplicadas.push('vehiculos.marca (indice)');
  }

  if (!aplicadas.length) return;
  await driver.save();
  logger.log(`Migrado (${origen}): + ${aplicadas.join(', ')}`);
}

/**
 * Deja en el log el estado previo de la tabla ingresos: si una migracion no
 * llega a correr, el problema se ve aqui en vez de traducirse en un 409
 * confuso al abrir el apartado de Ingresos.
 */
function reportarEsquemaPrevio(db: any, origen: string): void {
  if (!existeTabla(db, 'ingresos')) return;
  const columnas = columnasDe(db, 'ingresos');
  const requeridas = ['factura_num', 'iva'];
  const faltan = requeridas.filter((c) => !columnas.includes(c));
  if (faltan.length) {
    logger.warn(`Esquema previo de ${origen}: faltan columnas ${faltan.join(', ')}`);
  }
}

function existeTabla(db: any, tabla: string): boolean {
  const res = db.exec(
    `SELECT name FROM sqlite_master WHERE type='table' AND name='${tabla.replace(/'/g, "''")}'`,
  );
  return Boolean(res.length && res[0].values.length);
}

function columnasDe(db: any, tabla: string): string[] {
  const info = db.exec(`PRAGMA table_info("${tabla.replace(/"/g, '""')}")`);
  return info.length ? info[0].values.map((fila: any[]) => fila[1]) : [];
}

/**
 * FACTURA No. unica. SQLite no permite UNIQUE en ALTER TABLE ADD COLUMN, asi
 * que la restriccion se agrega como indice (admite varios NULL para los
 * ingresos historicos sin factura).
 */
function crearIndiceFacturaUnica(db: any): boolean {
  if (!existeTabla(db, 'ingresos')) return false;
  if (!columnasDe(db, 'ingresos').includes('factura_num')) return false;

  const yaExiste = db.exec(
    "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_ingresos_factura_num'",
  );
  if (yaExiste.length && yaExiste[0].values.length) return false;

  try {
    db.run(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_ingresos_factura_num ON ingresos(factura_num)',
    );
  } catch (e) {
    logger.error(`No se pudo crear el indice unico de facturas: ${(e as Error).message}`);
    return false;
  }
  return true;
}

/** Indice de `vehiculos.marca` para agilizar busquedas por marca. */
function crearIndiceMarcaVehiculo(db: any): boolean {
  if (!existeTabla(db, 'vehiculos')) return false;

  const yaExiste = db.exec(
    "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_vehiculos_marca'",
  );
  if (yaExiste.length && yaExiste[0].values.length) return false;

  try {
    db.run('CREATE INDEX IF NOT EXISTS idx_vehiculos_marca ON vehiculos(marca)');
  } catch (e) {
    logger.error(`No se pudo crear el indice de marca: ${(e as Error).message}`);
    return false;
  }
  return true;
}
