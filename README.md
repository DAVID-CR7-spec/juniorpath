# JuniorPath (PMV)

Plataforma B2B/B2G para evaluación técnica automatizada e inserción laboral de talento junior.

Este repositorio contiene el **primer corte funcional** del PMV: base del proyecto + gestión de identidad y acceso por roles (RF-01).

## Alcance de este corte

- Estructura modular (`backend/`, `frontend/`, `database/`, `docs/`).
- Modelo de datos MySQL inicial (roles, usuarios y tablas base del dominio).
- Registro, inicio de sesión, cierre de sesión y sesión actual (`/api/auth/me`).
- Contraseñas cifradas con `bcryptjs`.
- Autenticación con JWT en cookie `httpOnly`.
- Control de acceso por rol: `CANDIDATO`, `EMPRESA_B2B`, `ENTIDAD_B2G`, `ADMIN`.
- Frontend web simple (HTML + Tailwind CDN + JavaScript + Fetch API) servido por Express.

**Incluido en el corte actual:** perfiles de candidato y organización, autenticación por roles y gestión básica de retos técnicos.

**Fuera de este corte (pendiente):** envíos de código, sandbox Docker/Judge0, análisis IA, insignias, facturación/licenciamiento y ranking.

## Stack

- Frontend: HTML5, CSS3, Tailwind CSS (CDN), JavaScript (ES6+), Fetch API.
- Backend: Node.js, Express, mysql2, bcryptjs, jsonwebtoken, cookie-parser, dotenv, zod, cors.
- Base de datos: MySQL 8+.

## Requisitos

- Node.js 18+ (probado con Node 20+)
- MySQL 8+ en ejecución local

## Instalación local

1. Clonar/copiar el proyecto y entrar a la carpeta.

2. Crear la base de datos y tablas:

   ```sql
   -- en tu cliente MySQL
   SOURCE database/schema.sql;
   ```

   O desde terminal:

   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. Configurar variables de entorno del backend:

   ```bash
   cd backend
   copy .env.example .env
   ```

   En PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Ajusta los valores de MySQL y `JWT_SECRET` en `backend/.env`.

4. Instalar dependencias:

   ```bash
   cd backend
   npm install
   ```

5. Crear el usuario admin de prueba (seed local, opción A):

   ```bash
   npm run seed:admin
   ```

   Credenciales de desarrollo (cámbialas en producción):
   - Correo: `admin@juniorpath.local`
   - Contraseña: `Admin123*`

6. Crear el catálogo demo de retos técnicos:

   ```bash
   npm run seed:challenges
   ```

   Esto agrega una empresa demo y tres retos activos. Credenciales locales de la empresa:
   - Correo: `empresa@juniorpath.local`
   - Contraseña: `Empresa123*`

7. Iniciar el servidor:

   ```bash
   npm run dev
   ```

8. Abrir en el navegador:

   - App: http://localhost:3000

## Variables de entorno (`backend/.env`)

| Variable | Ejemplo | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto del servidor |
| `NODE_ENV` | `development` | Entorno |
| `DB_HOST` | `localhost` | Host MySQL |
| `DB_PORT` | `3306` | Puerto MySQL |
| `DB_USER` | `root` | Usuario MySQL |
| `DB_PASSWORD` | *(vacía)* | Contraseña MySQL |
| `DB_NAME` | `juniorpath_db` | Base de datos |
| `JWT_SECRET` | `cambia-esto` | Secreto para firmar JWT |
| `JWT_EXPIRES_IN` | `8h` | Vigencia del token |
| `CORS_ORIGIN` | `http://localhost:3000` | Origen permitido |

## Endpoints (corte RF-01)

- `POST /api/auth/register` — registro (rol Candidato por defecto).
- `POST /api/auth/login` — inicio de sesión.
- `POST /api/auth/logout` — cierre de sesión.
- `GET /api/auth/me` — usuario autenticado actual.
- `GET /api/health` — estado de la API.

## Roles (según BD existente)

- `Candidato`: talento junior.
- `Empresa_B2B`: reclutador/empresa.
- `Entidad_B2G`: entidad pública/educativa.
- `Administrador`: administración.

> Nota: el proyecto está configurado para trabajar con tu base de datos existente `juniorpath_db`. `database/schema.sql` queda como referencia alineada; no lo ejecutes si ya tienes datos propios sin revisarlo.

## Nota de seguridad

Este corte es para desarrollo local/PMV. Antes de producción: usar secretos fuertes, HTTPS, cookies `secure`, rate limiting, validaciones reforzadas, y revisar políticas de CORS/logging.
