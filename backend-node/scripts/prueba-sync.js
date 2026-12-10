/**
 * Prueba de SYNC_LOCAL: crea la tabla `test` SOLO en Turso (el remoto tendrá
 * más tablas que el local). Después se puede pulsar SYNC_LOCAL en la app.
 *
 * Uso:
 *   node scripts/prueba-sync.js --crear         crear test + fila en Turso
 *   node scripts/prueba-sync.js --estado        mostrar tablas test en remoto y local
 *   node scripts/prueba-sync.js --borrar        DROP de test en Turso
 *   node scripts/prueba-sync.js --borrar-local  DROP de test en data/viajes.db
 *                                               (backend APAGADO)
 *
 * No toca la base local salvo con --borrar-local.
 */
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const { createClient } = require('@libsql/client');

// Carga .env si el proceso no trae las credenciales.
if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
  try {
    process.loadEnvFile(path.join(__dirname, '..', '.env'));
  } catch {
    /* sin .env */
  }
}

const RAIZ = path.resolve(__dirname, '..');
const DB_LOCAL = process.env.DB_PATH || path.join(RAIZ, 'data', 'viajes.db');
const args = new Set(process.argv.slice(2));

const URL_TURSO = process.env.TURSO_DATABASE_URL;
const TOKEN = process.env.TURSO_AUTH_TOKEN;

async function cliente() {
  if (!URL_TURSO || !TOKEN) {
    throw new Error('Faltan TURSO_DATABASE_URL / TURSO_AUTH_TOKEN en el entorno o .env');
  }
  return createClient({ url: URL_TURSO, authToken: TOKEN });
}

async function crear() {
  const db = await cliente();
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS test (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL DEFAULT '',
        creado_en INTEGER NOT NULL DEFAULT 0
      )`,
      `INSERT INTO test (nombre, creado_en)
       SELECT 'prueba remota', CAST(strftime('%s','now') AS INTEGER) * 1000
       WHERE NOT EXISTS (SELECT 1 FROM test)`,
    ],
    'write',
  );
  console.log('[ok] tabla test creada en Turso con una fila de ejemplo.');
  await estado(db);
}

async function crearConFk() {
  const db = await cliente();
  const vehiculo = (
    await db.execute('SELECT id FROM vehiculos ORDER BY id LIMIT 1')
  ).rows[0];
  if (!vehiculo) throw new Error('No hay vehículos en Turso para la clave foránea');
  await db.execute('DROP TABLE IF EXISTS test');
  await db.batch(
    [
      `CREATE TABLE test (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL DEFAULT '',
        vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id)
      )`,
    ],
    'write',
  );
  await db.execute({
    sql: 'INSERT INTO test (nombre, vehiculo_id) VALUES (?, ?)',
    args: ['prueba remota con FK', vehiculo.id],
  });
  console.log(
    `[ok] tabla test (con FK a vehiculos) creada en Turso; fila apunta al vehículo ${vehiculo.id}.`,
  );
  await estado(db);
}

async function borrarRemoto() {
  const db = await cliente();
  await db.execute('DROP TABLE IF EXISTS test');
  console.log('[ok] tabla test eliminada de Turso.');
  await estado(db);
}

async function estado(dbRemoto) {
  const remoto =
    dbRemoto ??
    (URL_TURSO && TOKEN ? await cliente() : null);
  const filasRemotas = remoto
    ? (
        await remoto.execute(
          "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
        )
      ).rows.map((r) => r.name)
    : [];
  console.log(
    remoto
      ? `[remoto] test: ${filasRemotas.includes('test') ? 'SÍ' : 'no'}`
      : '[remoto] sin credenciales: no se pudo consultar',
  );

  const local = fs.existsSync(DB_LOCAL)
    ? await initSqlJs().then((SQL) =>
        new SQL.Database(new Uint8Array(fs.readFileSync(DB_LOCAL))),
      )
    : null;
  if (!local) {
    console.log('[local] no existe', DB_LOCAL);
    return;
  }
  const res = local.exec(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  );
  const tablas = res.length ? res[0].values.map((f) => f[0]) : [];
  console.log(`[local] test: ${tablas.includes('test') ? 'SÍ' : 'no'} · ${DB_LOCAL}`);
  local.close();
}

async function borrarLocal() {
  if (!fs.existsSync(DB_LOCAL)) {
    console.log('[!] no existe', DB_LOCAL);
    return;
  }
  const SQL = await initSqlJs();
  const db = new SQL.Database(new Uint8Array(fs.readFileSync(DB_LOCAL)));
  db.run('DROP TABLE IF EXISTS test');
  fs.writeFileSync(DB_LOCAL, Buffer.from(db.export()));
  db.close();
  console.log('[ok] tabla test eliminada de la base local.');
  console.log('[!] si el backend está encendido, reinícialo para que no reescriba la copia vieja.');
}

(async () => {
  if (args.has('--crear')) return crear();
  if (args.has('--crear-fk')) return crearConFk();
  if (args.has('--borrar')) return borrarRemoto();
  if (args.has('--borrar-local')) return borrarLocal();
  if (args.has('--estado')) return estado();
  console.log(
    [
      'Uso:',
      '  node scripts/prueba-sync.js --crear         crear test en Turso',
      '  node scripts/prueba-sync.js --crear-fk      crear test con FK a vehiculos (prueba de fallo)',
      '  node scripts/prueba-sync.js --estado        ver test en remoto y local',
      '  node scripts/prueba-sync.js --borrar        DROP de test en Turso',
      '  node scripts/prueba-sync.js --borrar-local  DROP de test en local (backend apagado)',
    ].join('\n'),
  );
})().catch((e) => {
  console.error('[error]', e.message);
  process.exit(1);
});
