# Spec: Módulo de Retos Técnicos (retos_tecnicos)
Branch: feature/retos-tecnicos
Delivery Strategy: ask-on-risk
Test Runner: node --check / npm test (none yet)

## Specs
- S1: Empresa_B2B can create a technical challenge (`POST /api/challenges`) with titulo, descripcion, lenguajeObjetivo, nivelDificultad ('Basico', 'Intermedio', 'Avanzado'), puntajeMinimo.
- S2: Users (Candidato, Empresa_B2B, Entidad_B2G, Administrador) can list active challenges (`GET /api/challenges`).
- S3: Empresa_B2B can update or delete their own challenges (`PUT /api/challenges/:id`, `DELETE /api/challenges/:id`).
- S4: Frontend dashboard displays challenge creation form for Empresa_B2B and challenge list for Candidato.

## Tasks
- T1 S1,S2 backend challenge service, controller, and routes. [inline] [done]
- T2 S4 frontend challenge UI components and integration. [inline] [done]

## Log
- L1: User requested implementation of Point 2 (Módulo de Retos Técnicos).
- L2: Se verificó que la API base ya existe y se autorizó completar la interfaz del módulo.
- L3: Se agregó la UI de retos, separación de listado por rol y consulta propia para Empresa_B2B. Evidence: node --check, npm run check, health HTTP 200, frontend HTTP 200.
- L4: La revisión independiente detectó consulta de retos inactivos por ID. Se corrigió getChallengeById para permitir detalle propio a Empresa_B2B y exigir Estado Activo a los demás roles.
- L5: El catálogo estaba vacío porque la base no tenía organizaciones ni retos. Se agregó seed reproducible con una empresa demo y tres retos activos; validación por cuenta candidata confirmó GET /api/challenges con tres resultados.
