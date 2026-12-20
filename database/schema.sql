-- JuniorPath - esquema exportado de la base de datos existente
-- Base de datos: juniorpath_db
-- Exportado: 2026-12-15T05:36:20.988Z
-- NOTA: referencia del esquema real. No ejecutar sobre una BD con datos sin revisarlo.

CREATE DATABASE IF NOT EXISTS `juniorpath_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `juniorpath_db`;

-- --------------------------------------------------------
-- Tabla: roles
-- --------------------------------------------------------
CREATE TABLE `roles` (
  `id_rol` int NOT NULL AUTO_INCREMENT,
  `nombre_rol` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_rol`),
  UNIQUE KEY `nombre_rol` (`nombre_rol`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: usuarios
-- --------------------------------------------------------
CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre_completo` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_rol` int NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `correo` (`correo`),
  KEY `fk_usuarios_rol` (`id_rol`),
  CONSTRAINT `fk_usuarios_rol` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: perfiles_candidato
-- --------------------------------------------------------
CREATE TABLE `perfiles_candidato` (
  `id_perfil` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `titulo_profesional` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stack_principal` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `url_github` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `url_portafolio` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_perfil`),
  UNIQUE KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `fk_perfil_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: organizaciones
-- --------------------------------------------------------
CREATE TABLE `organizaciones` (
  `id_organizacion` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `razon_social` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nit_identificacion` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_modelo` enum('B2B','B2G') COLLATE utf8mb4_unicode_ci NOT NULL,
  `sector` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_organizacion`),
  UNIQUE KEY `id_usuario` (`id_usuario`),
  UNIQUE KEY `nit_identificacion` (`nit_identificacion`),
  CONSTRAINT `fk_org_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: retos_tecnicos
-- --------------------------------------------------------
CREATE TABLE `retos_tecnicos` (
  `id_reto` int NOT NULL AUTO_INCREMENT,
  `id_organizacion` int NOT NULL,
  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `lenguaje_objetivo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nivel_dificultad` enum('Basico','Intermedio','Avanzado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Basico',
  `puntaje_minimo` decimal(5,2) NOT NULL DEFAULT '70.00',
  `estado` enum('Activo','Inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Activo',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_reto`),
  KEY `fk_reto_org` (`id_organizacion`),
  CONSTRAINT `fk_reto_org` FOREIGN KEY (`id_organizacion`) REFERENCES `organizaciones` (`id_organizacion`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: insignias
-- --------------------------------------------------------
CREATE TABLE `insignias` (
  `id_insignia` int NOT NULL AUTO_INCREMENT,
  `nombre_insignia` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tecnologia_asociada` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_insignia`),
  UNIQUE KEY `nombre_insignia` (`nombre_insignia`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: envios_evaluacion
-- --------------------------------------------------------
CREATE TABLE `envios_evaluacion` (
  `id_envio` int NOT NULL AUTO_INCREMENT,
  `id_reto` int NOT NULL,
  `id_perfil` int NOT NULL,
  `codigo_fuente` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `puntaje` decimal(5,2) NOT NULL DEFAULT '0.00',
  `analisis_ia` text COLLATE utf8mb4_unicode_ci,
  `estado` enum('Pendiente','Aprobado','Reprobado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pendiente',
  `fecha_envio` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_envio`),
  KEY `fk_envio_reto` (`id_reto`),
  KEY `fk_envio_perfil` (`id_perfil`),
  CONSTRAINT `fk_envio_perfil` FOREIGN KEY (`id_perfil`) REFERENCES `perfiles_candidato` (`id_perfil`) ON DELETE CASCADE,
  CONSTRAINT `fk_envio_reto` FOREIGN KEY (`id_reto`) REFERENCES `retos_tecnicos` (`id_reto`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Tabla: insignias_candidato
-- --------------------------------------------------------
CREATE TABLE `insignias_candidato` (
  `id_asignacion` int NOT NULL AUTO_INCREMENT,
  `id_perfil` int NOT NULL,
  `id_insignia` int NOT NULL,
  `id_envio` int NOT NULL,
  `codigo_verificacion` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_emision` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_asignacion`),
  UNIQUE KEY `codigo_verificacion` (`codigo_verificacion`),
  KEY `fk_ic_perfil` (`id_perfil`),
  KEY `fk_ic_insignia` (`id_insignia`),
  KEY `fk_ic_envio` (`id_envio`),
  CONSTRAINT `fk_ic_envio` FOREIGN KEY (`id_envio`) REFERENCES `envios_evaluacion` (`id_envio`),
  CONSTRAINT `fk_ic_insignia` FOREIGN KEY (`id_insignia`) REFERENCES `insignias` (`id_insignia`),
  CONSTRAINT `fk_ic_perfil` FOREIGN KEY (`id_perfil`) REFERENCES `perfiles_candidato` (`id_perfil`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- --------------------------------------------------------
-- Datos base: roles (alineados a la BD existente)
-- --------------------------------------------------------
INSERT INTO roles (nombre_rol, descripcion) VALUES
  ('Candidato', 'Talento junior que aplica a retos y valida habilidades'),
  ('Empresa_B2B', 'Empresa/reclutador que publica retos y evalua candidatos'),
  ('Entidad_B2G', 'Entidad publica/educativa aliada para programas de empleabilidad'),
  ('Administrador', 'Administrador de la plataforma')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion);
