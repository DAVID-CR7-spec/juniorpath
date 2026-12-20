const { app } = require('./app');
const { env } = require('./config/env');
const { checkConnection } = require('./config/db');

async function start() {
  try {
    await checkConnection();
    console.log(`[db] Conectado a MySQL (${env.db.database})`);
  } catch (err) {
    console.error('[db] No se pudo conectar a MySQL. Revisa backend/.env y que MySQL esté activo.');
    console.error(`[db] Detalle: ${err.message}`);
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`[server] JuniorPath escuchando en http://localhost:${env.port}`);
  });
}

start();
