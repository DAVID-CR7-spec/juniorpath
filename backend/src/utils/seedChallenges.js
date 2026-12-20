require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function seedChallenges() {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [roleRows] = await connection.query(
      'SELECT id_rol FROM roles WHERE nombre_rol = ? LIMIT 1',
      ['Empresa_B2B']
    );
    if (!roleRows[0]) {
      throw new Error('Falta el rol Empresa_B2B. Ejecuta database/schema.sql.');
    }

    const correo = 'empresa@juniorpath.local';
    let [userRows] = await connection.query(
      'SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1',
      [correo]
    );

    let idUsuario;
    if (userRows[0]) {
      idUsuario = userRows[0].id_usuario;
    } else {
      const passwordHash = await bcrypt.hash('Empresa123*', 10);
      const [result] = await connection.query(
        `INSERT INTO usuarios (nombre_completo, correo, password_hash, id_rol, estado)
         VALUES (?, ?, ?, ?, 1)`,
        ['Empresa JuniorPath Demo', correo, passwordHash, roleRows[0].id_rol]
      );
      idUsuario = result.insertId;
    }

    let [organizationRows] = await connection.query(
      'SELECT id_organizacion FROM organizaciones WHERE id_usuario = ? LIMIT 1',
      [idUsuario]
    );

    let idOrganizacion;
    if (organizationRows[0]) {
      idOrganizacion = organizationRows[0].id_organizacion;
    } else {
      const [result] = await connection.query(
        `INSERT INTO organizaciones
         (id_usuario, razon_social, nit_identificacion, tipo_modelo, sector)
         VALUES (?, ?, ?, 'B2B', ?)`,
        [idUsuario, 'JuniorPath Demo SAS', '900000000', 'Tecnología']
      );
      idOrganizacion = result.insertId;
    }

    const challenges = [
      ['API de tareas', 'Construir una API REST para crear, listar, actualizar y eliminar tareas. Debe validar entradas y devolver respuestas HTTP coherentes.', 'JavaScript', 'Basico', 70],
      ['Consulta de productos', 'Implementar búsqueda y filtros para un catálogo de productos, con paginación y ordenamiento por precio o nombre.', 'Python', 'Intermedio', 75],
      ['Autenticación segura', 'Diseñar un flujo de autenticación con registro, contraseña cifrada, sesiones y control de acceso por rol.', 'Node.js', 'Avanzado', 80],
    ];

    let inserted = 0;
    for (const challenge of challenges) {
      const [existing] = await connection.query(
        'SELECT id_reto FROM retos_tecnicos WHERE id_organizacion = ? AND titulo = ? LIMIT 1',
        [idOrganizacion, challenge[0]]
      );
      if (existing[0]) continue;

      await connection.query(
        `INSERT INTO retos_tecnicos
         (id_organizacion, titulo, descripcion, lenguaje_objetivo, nivel_dificultad, puntaje_minimo, estado)
         VALUES (?, ?, ?, ?, ?, ?, 'Activo')`,
        [idOrganizacion, ...challenge.slice(0, 1), challenge[1], challenge[2], challenge[3], challenge[4]]
      );
      inserted += 1;
    }

    await connection.commit();
    console.log(`[seed] Retos activos disponibles: ${inserted} creados.`);
    console.log(`[seed] Empresa demo: ${correo} / Empresa123*`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

seedChallenges()
  .catch((error) => {
    console.error(`[seed] Error: ${error.message}`);
    process.exit(1);
  })
  .finally(() => pool.end());
