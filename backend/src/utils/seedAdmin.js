const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const ADMIN = {
  nombreCompleto: 'Administrador JuniorPath',
  correo: 'admin@juniorpath.local',
  password: 'Admin123*',
  rol: 'Administrador',
};

async function run() {
  const [roleRows] = await pool.query('SELECT id_rol FROM roles WHERE nombre_rol = ? LIMIT 1', [ADMIN.rol]);
  if (!roleRows[0]) {
    throw new Error('Rol ADMIN no existe. Ejecuta database/schema.sql primero.');
  }

  const [existing] = await pool.query('SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1', [ADMIN.correo]);
  if (existing.length > 0) {
    console.log(`[seed] Admin ya existe: ${ADMIN.correo}`);
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN.password, 10);
  await pool.query(
    `INSERT INTO usuarios (nombre_completo, correo, password_hash, id_rol, estado)
     VALUES (?, ?, ?, ?, 1)`,
    [ADMIN.nombreCompleto, ADMIN.correo, passwordHash, roleRows[0].id_rol]
  );

  console.log('[seed] Admin creado.');
  console.log(`       correo: ${ADMIN.correo}`);
  console.log(`       password: ${ADMIN.password}`);
}

run()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error('[seed] Error:', err.message);
    try { await pool.end(); } catch {}
    process.exit(1);
  });
