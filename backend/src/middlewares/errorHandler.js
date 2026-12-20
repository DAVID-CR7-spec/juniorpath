function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.' });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  // Map common MySQL errors to safe HTTP responses.
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'El registro ya existe (dato duplicado).' });
  }

  const status = err.status || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (status >= 500) {
    console.error('[error]', err);
  }

  const payload = { error: err.message || 'Error interno del servidor.' };
  if (err.details) payload.details = err.details;
  if (!isProd && status >= 500) payload.stack = err.stack;

  res.status(status).json(payload);
}

module.exports = { notFound, errorHandler };
