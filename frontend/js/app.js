const state = { user: null, profile: null, challenges: [], submissions: [], activeView: 'panel', sandboxRetoId: null };

const els = {
  tabLogin: document.getElementById('tabLogin'),
  tabRegister: document.getElementById('tabRegister'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  alert: document.getElementById('alert'),
  authCard: document.getElementById('authCard'),
  authView: document.getElementById('authView'),
  dashboard: document.getElementById('dashboard'),
  sidebar: document.getElementById('sidebar'),
  sidebarBackdrop: document.getElementById('sidebarBackdrop'),
  sidebarToggle: document.getElementById('sidebarToggle'),
  sidebarName: document.getElementById('sidebarName'),
  sidebarRole: document.getElementById('sidebarRole'),
  sidebarAvatar: document.getElementById('sidebarAvatar'),
  pageTitle: document.getElementById('pageTitle'),
  searchInput: document.getElementById('searchInput'),
  btnBell: document.getElementById('btnBell'),
  toast: document.getElementById('toast'),
  dashProfileName: document.getElementById('dashProfileName'),
  dashProfileTitle: document.getElementById('dashProfileTitle'),
  dashRoleChip: document.getElementById('dashRoleChip'),
  dashAvatar: document.getElementById('dashAvatar'),
  dashLinks: document.getElementById('dashLinks'),
  dashStack: document.getElementById('dashStack'),
  statsGrid: document.getElementById('statsGrid'),
  dashBadges: document.getElementById('dashBadges'),
  badgesGrid: document.getElementById('badgesGrid'),
  recentEval: document.getElementById('recentEval'),
  leftCardTitle: document.getElementById('leftCardTitle'),
  leftCardAction: document.getElementById('leftCardAction'),
  rightCardTitle: document.getElementById('rightCardTitle'),
  dashName: document.getElementById('dashName'),
  dashEmail: document.getElementById('dashEmail'),
  roleBadge: document.getElementById('roleBadge'),
  rolePanel: document.getElementById('rolePanel'),
  profileHint: document.getElementById('profileHint'),
  profileStatus: document.getElementById('profileStatus'),
  profileAlert: document.getElementById('profileAlert'),
  candidateProfileForm: document.getElementById('candidateProfileForm'),
  orgProfileForm: document.getElementById('orgProfileForm'),
  adminProfileNote: document.getElementById('adminProfileNote'),
  orgTipoLabel: document.getElementById('orgTipoLabel'),
  challengesSection: document.getElementById('challengesSection'),
  challengesHint: document.getElementById('challengesHint'),
  challengeAlert: document.getElementById('challengeAlert'),
  challengeForm: document.getElementById('challengeForm'),
  challengeId: document.getElementById('challengeId'),
  challengeTitulo: document.getElementById('challengeTitulo'),
  challengeDescripcion: document.getElementById('challengeDescripcion'),
  challengeLenguaje: document.getElementById('challengeLenguaje'),
  challengeDificultad: document.getElementById('challengeDificultad'),
  challengePuntaje: document.getElementById('challengePuntaje'),
  challengeCancel: document.getElementById('challengeCancel'),
  challengeList: document.getElementById('challengeList'),
  challengeSearch: document.getElementById('challengeSearch'),
  challengeFilters: document.getElementById('challengeFilters'),
  challengeTechFilters: document.getElementById('challengeTechFilters'),
  challengeCount: document.getElementById('challengeCount'),
  btnNewChallenge: document.getElementById('btnNewChallenge'),
  btnToggleFilters: document.getElementById('btnToggleFilters'),
  sandboxCrumbTitle: document.getElementById('sandboxCrumbTitle'),
  sandboxTitle: document.getElementById('sandboxTitle'),
  sandboxChips: document.getElementById('sandboxChips'),
  sandboxDescription: document.getElementById('sandboxDescription'),
  sandboxResults: document.getElementById('sandboxResults'),
  sandboxAlert: document.getElementById('sandboxAlert'),
  sandboxGutter: document.getElementById('sandboxGutter'),
  sandboxLineCount: document.getElementById('sandboxLineCount'),
  submissionsSection: document.getElementById('submissionsSection'),
  submissionsHint: document.getElementById('submissionsHint'),
  submissionAlert: document.getElementById('submissionAlert'),
  submissionForm: document.getElementById('submissionForm'),
  submissionRetoId: document.getElementById('submissionRetoId'),
  submissionCodigo: document.getElementById('submissionCodigo'),
  submissionList: document.getElementById('submissionList'),
  submissionFilterEstado: document.getElementById('submissionFilterEstado'),
  submissionFilterReto: document.getElementById('submissionFilterReto'),
  submissionFilterApply: document.getElementById('submissionFilterApply'),
};

const ROLE_LABELS = {
  Candidato: 'Candidato junior',
  Empresa_B2B: 'Empresa (B2B)',
  Entidad_B2G: 'Entidad (B2G)',
  Administrador: 'Administrador',
};

const ROLE_PANELS = {
  Candidato: 'Aqui puedes gestionar tu perfil tecnico para postularte a retos y mostrar tu stack (proximos cortes: retos e insignias).',
  Empresa_B2B: 'Aqui puedes gestionar el perfil de tu empresa para publicar retos y evaluar talento (proximos cortes: retos).',
  Entidad_B2G: 'Aqui puedes gestionar el perfil de tu entidad para participar en programas de empleabilidad (proximos cortes).',
  Administrador: 'Panel administrativo base. Desde aqui se gestionaran catalogos y supervision de la plataforma (proximos cortes).',
};

function showAlert(message, type = 'error') {
  els.alert.textContent = message;
  els.alert.className = `mb-4 rounded-md px-3 py-2 text-sm ${type === 'ok' ? 'alert-ok' : 'alert-error'}`;
  els.alert.classList.remove('hidden');
}

function clearAlert() {
  els.alert.classList.add('hidden');
  els.alert.textContent = '';
}

function showProfileAlert(message, type = 'error') {
  els.profileAlert.textContent = message;
  els.profileAlert.className = `mt-3 rounded-md px-3 py-2 text-sm ${type === 'ok' ? 'alert-ok' : 'alert-error'}`;
  els.profileAlert.classList.remove('hidden');
}

function clearProfileAlert() {
  els.profileAlert.classList.add('hidden');
  els.profileAlert.textContent = '';
}

function setTab(tab) {
  clearAlert();
  const isLogin = tab === 'login';
  els.tabLogin.classList.toggle('active', isLogin);
  els.tabRegister.classList.toggle('active', !isLogin);
  els.loginForm.classList.toggle('hidden', !isLogin);
  els.registerForm.classList.toggle('hidden', isLogin);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include',
    ...options,
  });

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const msg = (data && data.error) || 'Ocurrio un error.';
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function isProfileComplete(profile, rol) {
  if (!profile) return false;
  if (rol === 'Candidato') {
    const titulo = (profile.tituloProfesional || '').trim();
    const stack = (profile.stackPrincipal || '').trim();
    return Boolean(titulo && stack && titulo !== 'Por definir' && stack !== 'Por definir');
  }
  if (rol === 'Empresa_B2B' || rol === 'Entidad_B2G') {
    return Boolean((profile.razonSocial || '').trim() && (profile.nitIdentificacion || '').trim());
  }
  return true;
}

function fillCandidateForm(profile) {
  document.getElementById('candTitulo').value = (profile && profile.tituloProfesional && profile.tituloProfesional !== 'Por definir') ? profile.tituloProfesional : '';
  document.getElementById('candStack').value = (profile && profile.stackPrincipal && profile.stackPrincipal !== 'Por definir') ? profile.stackPrincipal : '';
  document.getElementById('candGithub').value = (profile && profile.urlGithub) || '';
  document.getElementById('candPortafolio').value = (profile && profile.urlPortafolio) || '';
}

function fillOrgForm(profile) {
  document.getElementById('orgRazon').value = (profile && profile.razonSocial) || '';
  document.getElementById('orgNit').value = (profile && profile.nitIdentificacion) || '';
  document.getElementById('orgSector').value = (profile && profile.sector) || '';
}

function renderProfile() {
  const user = state.user;
  const profile = state.profile;
  clearProfileAlert();
  els.candidateProfileForm.classList.add('hidden');
  els.orgProfileForm.classList.add('hidden');
  els.adminProfileNote.classList.add('hidden');
  els.profileStatus.textContent = '';

  if (!user) return;

  if (user.rol === 'Candidato') {
    els.candidateProfileForm.classList.remove('hidden');
    fillCandidateForm(profile || {});
    els.profileStatus.textContent = isProfileComplete(profile, user.rol) ? 'Perfil completo' : 'Perfil pendiente';
    return;
  }

  if (user.rol === 'Empresa_B2B' || user.rol === 'Entidad_B2G') {
    els.orgProfileForm.classList.remove('hidden');
    els.orgTipoLabel.textContent = user.rol === 'Empresa_B2B' ? 'B2B (Empresa)' : 'B2G (Entidad)';
    fillOrgForm(profile || {});
    els.profileStatus.textContent = isProfileComplete(profile, user.rol) ? 'Perfil completo' : 'Perfil pendiente';
    return;
  }

  els.adminProfileNote.classList.remove('hidden');
  els.profileStatus.textContent = 'No aplica';
}

function showChallengeAlert(message, type = 'error') {
  els.challengeAlert.textContent = message;
  els.challengeAlert.className = `mt-3 rounded-md px-3 py-2 text-sm ${type === 'ok' ? 'alert-ok' : 'alert-error'}`;
  els.challengeAlert.classList.remove('hidden');
}

function clearChallengeAlert() {
  els.challengeAlert.classList.add('hidden');
  els.challengeAlert.textContent = '';
}

function showSubmissionAlert(message, type = 'error') {
  const cls = `mt-3 rounded-md px-3 py-2 text-sm ${type === 'ok' ? 'alert-ok' : 'alert-error'}`;
  for (const box of [els.submissionAlert, els.sandboxAlert]) {
    if (!box) continue;
    box.textContent = message;
    box.className = cls;
    box.classList.remove('hidden');
  }
}

function clearSubmissionAlert() {
  for (const box of [els.submissionAlert, els.sandboxAlert]) {
    if (!box) continue;
    box.classList.add('hidden');
    box.textContent = '';
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function resetChallengeForm() {
  els.challengeId.value = '';
  els.challengeTitulo.value = '';
  els.challengeDescripcion.value = '';
  els.challengeLenguaje.value = '';
  els.challengeDificultad.value = 'Basico';
  els.challengePuntaje.value = '70';
  els.challengeCancel.classList.add('hidden');
  els.challengeForm.querySelector('button[type="submit"]').textContent = 'Guardar reto';
}

function editChallenge(challenge) {
  els.challengeId.value = String(challenge.idReto);
  els.challengeTitulo.value = challenge.titulo;
  els.challengeDescripcion.value = challenge.descripcion;
  els.challengeLenguaje.value = challenge.lenguajeObjetivo;
  els.challengeDificultad.value = challenge.nivelDificultad;
  els.challengePuntaje.value = String(challenge.puntajeMinimo);
  els.challengeCancel.classList.remove('hidden');
  els.challengeForm.querySelector('button[type="submit"]').textContent = 'Actualizar reto';
  els.challengeForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderChallenges() {
  clearChallengeAlert();
  els.challengeForm.classList.add('hidden');
  els.challengeList.innerHTML = '';

  const user = state.user;
  if (!user) {
    els.challengesSection.classList.add('hidden');
    return;
  }

  els.challengesSection.classList.remove('hidden');

  const isOrg = user.rol === 'Empresa_B2B';
  if (isOrg) {
    els.challengeForm.classList.remove('hidden');
    els.challengesHint.textContent = 'Crea y administra los retos publicados por tu organización.';
  } else if (user.rol === 'Candidato') {
    els.challengesHint.textContent = 'Explora los retos activos y envía tu solución con el botón “Resolver Reto”.';
  } else {
    els.challengesHint.textContent = 'Consulta de retos disponible para este rol.';
  }

  if (els.btnNewChallenge) els.btnNewChallenge.classList.toggle('hidden', !isOrg);

  renderTechFilters();
  renderChallengeCards();
}

const DIFFICULTY_LABELS = { Basico: 'Básico', Intermedio: 'Intermedio', Avanzado: 'Avanzado' };

const challengeFilter = { q: '', chip: 'all' };

function renderTechFilters() {
  if (!els.challengeTechFilters) return;
  const techs = [...new Set(
    state.challenges
      .map((c) => String(c.lenguajeObjetivo || '').trim())
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  els.challengeTechFilters.innerHTML = techs
    .map((t) => `<button type="button" class="filter-chip" data-filter="tech:${escapeHtml(t.toLowerCase())}">${escapeHtml(t)}</button>`)
    .join('');
}

function activeChallengeList() {
  const q = challengeFilter.q.trim().toLowerCase();
  const chip = challengeFilter.chip;

  return state.challenges.filter((c) => {
    if (chip && chip !== 'all') {
      const sep = chip.indexOf(':');
      const kind = chip.slice(0, sep);
      const value = chip.slice(sep + 1);
      if (kind === 'nivel' && String(c.nivelDificultad) !== value) return false;
      if (kind === 'tech' && String(c.lenguajeObjetivo || '').trim().toLowerCase() !== value) return false;
    }
    if (!q) return true;
    return [c.titulo, c.descripcion, c.lenguajeObjetivo, c.nivelDificultad, c.empresaNombre]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

function challengeCard(challenge) {
  const user = state.user;
  const activo = challenge.estado === 'Activo';
  const tech = String(challenge.lenguajeObjetivo || '').trim();
  const dificultad = DIFFICULTY_LABELS[challenge.nivelDificultad] || challenge.nivelDificultad;

  let actions = '';
  if (user.rol === 'Candidato') {
    actions = `<button type="button" class="btn-primary text-sm" data-action="submit" data-id="${challenge.idReto}">Resolver Reto</button>`;
  } else if (user.rol === 'Empresa_B2B') {
    actions = `
      <button type="button" class="rounded-md border px-3 py-1.5 text-xs text-brand-800" data-action="edit" data-id="${challenge.idReto}">Editar</button>
      <button type="button" class="rounded-md border border-red-200 px-3 py-1.5 text-xs text-red-700" data-action="delete" data-id="${challenge.idReto}">Eliminar</button>`;
  }

  return `
    <article class="challenge-card flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-semibold text-slate-900">${escapeHtml(challenge.titulo)}</h3>
        <span class="chip shrink-0 ${activo ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}">${escapeHtml(challenge.estado)}</span>
      </div>

      <div class="mt-3 flex flex-wrap gap-2">
        ${tech ? `<span class="chip bg-slate-100 text-slate-700">${escapeHtml(tech)}</span>` : ''}
        <span class="chip bg-amber-50 text-amber-700">Dificultad: ${escapeHtml(dificultad)}</span>
        <span class="chip bg-slate-100 text-slate-700">Puntaje Mínimo: ${roundScore(challenge.puntajeMinimo)}/100</span>
      </div>

      <p class="mt-3 text-sm text-slate-600">Empresa: ${escapeHtml(challenge.empresaNombre || '—')}</p>

      <div class="mt-4 flex flex-1 items-center justify-end gap-2 border-t border-slate-100 pt-3">
        ${actions}
      </div>
    </article>`;
}

function renderChallengeCards() {
  if (!els.challengeList) return;
  const list = activeChallengeList();
  const total = state.challenges.length;

  if (els.challengeCount) {
    els.challengeCount.textContent = list.length === total
      ? `${total} retos disponibles`
      : `${list.length} de ${total} retos disponibles`;
  }

  if (!total) {
    els.challengeList.innerHTML = '<p class="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No hay retos disponibles.</p>';
    return;
  }
  if (!list.length) {
    els.challengeList.innerHTML = '<p class="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">Ningún reto coincide con tu búsqueda o filtro.</p>';
    return;
  }
  els.challengeList.innerHTML = list.map(challengeCard).join('');
}

// ============ Sandbox de evaluación ============

function updateSandboxGutter() {
  const value = els.submissionCodigo ? els.submissionCodigo.value : '';
  const lines = value.split('\n').length;
  if (els.sandboxGutter) {
    els.sandboxGutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
  }
  if (els.sandboxLineCount) {
    els.sandboxLineCount.textContent = `${lines} ${lines === 1 ? 'línea' : 'líneas'}`;
  }
}

function submissionForReto(idReto) {
  return (state.submissions || [])
    .filter((s) => Number(s.idReto) === Number(idReto))
    .sort((a, b) => new Date(b.fechaEnvio || 0).getTime() - new Date(a.fechaEnvio || 0).getTime())[0];
}

function openSandbox(idReto) {
  state.sandboxRetoId = Number(idReto);
  if (els.submissionRetoId) els.submissionRetoId.value = String(state.sandboxRetoId);

  const existing = submissionForReto(idReto);
  if (els.submissionCodigo) {
    els.submissionCodigo.value = existing ? String(existing.codigoFuente || '') : '';
  }

  clearSubmissionAlert();
  renderSandbox();
  switchView('sandbox');
  updateSandboxGutter();
}

function renderSandbox() {
  const idReto = state.sandboxRetoId;
  const challenge = (state.challenges || []).find((c) => Number(c.idReto) === Number(idReto));

  if (!challenge) {
    if (els.sandboxTitle) els.sandboxTitle.textContent = 'Reto no disponible';
    if (els.sandboxDescription) {
      els.sandboxDescription.textContent = 'Este reto ya no está disponible. Vuelve al catálogo para elegir otro.';
    }
    if (els.sandboxChips) els.sandboxChips.innerHTML = '';
    if (els.sandboxResults) els.sandboxResults.innerHTML = '';
    if (els.sandboxCrumbTitle) els.sandboxCrumbTitle.textContent = '—';
    return;
  }

  const tech = String(challenge.lenguajeObjetivo || '').trim();
  const dificultad = DIFFICULTY_LABELS[challenge.nivelDificultad] || challenge.nivelDificultad;

  if (els.sandboxCrumbTitle) els.sandboxCrumbTitle.textContent = challenge.titulo;
  if (els.sandboxTitle) els.sandboxTitle.textContent = `Reto: ${challenge.titulo}`;
  if (els.sandboxDescription) els.sandboxDescription.textContent = challenge.descripcion || '';

  if (els.sandboxChips) {
    els.sandboxChips.innerHTML = [
      `<span class="chip bg-amber-50 text-amber-700">Dificultad: ${escapeHtml(dificultad)}</span>`,
      `<span class="chip bg-slate-100 text-slate-700">Puntaje Mínimo: ${roundScore(challenge.puntajeMinimo)}/100</span>`,
      tech ? `<span class="chip bg-blue-50 text-blue-700">Tecnología: ${escapeHtml(tech)}</span>` : '',
    ].join('');
  }

  renderSandboxResults(challenge);
}

function renderSandboxResults(challenge) {
  if (!els.sandboxResults) return;

  const latest = submissionForReto(challenge.idReto);

  if (!latest) {
    els.sandboxResults.innerHTML = `
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 class="text-base font-bold text-slate-900">Aún no has enviado tu solución</h3>
        <p class="mt-2 text-sm leading-relaxed text-slate-600">
          Escribe tu código en el editor y pulsa <strong>Enviar Solución</strong>. La organización la revisará
          y aquí verás tu puntaje, el análisis IA y tu insignia si apruebas.
        </p>
      </div>`;
    return;
  }

  const estado = String(latest.estado || 'Pendiente');
  const pendiente = estado === 'Pendiente';
  const aprobado = estado === 'Aprobado';
  const reprobado = estado === 'Reprobado';

  const tone = aprobado
    ? { border: 'border-green-200', bg: 'bg-green-50', text: 'text-green-800', seal: 'seal-green' }
    : reprobado
      ? { border: 'border-red-200', bg: 'bg-red-50', text: 'text-red-800', seal: 'seal-amber' }
      : { border: 'border-amber-200', bg: 'bg-amber-50', text: 'text-amber-800', seal: 'seal-amber' };

  const resultado = pendiente
    ? 'Pendiente de revisión'
    : `${estado} — ${roundScore(latest.puntaje)} / 100`;
  const detalle = pendiente
    ? 'La organización aún no revisa tu envío.'
    : `Evaluado por la organización · ${formatDate(latest.fechaEnvio)}`;

  const analisis = String(latest.analisisIa || '').trim();

  const insignia = aprobado
    ? `
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 class="flex items-center gap-2 text-base font-bold text-slate-900">
          <span class="h-4 w-4 text-blue-600">${ICONS.award}</span>
          Insignia Obtenida — ${escapeHtml(challenge.titulo)}
        </h3>
        <div class="mt-4 flex items-start gap-4">
          <span class="badge-seal seal-green shrink-0">${ICONS.award}</span>
          <div class="min-w-0">
            <p class="font-semibold text-slate-900">${escapeHtml(challenge.titulo)}</p>
            <p class="mt-1 text-sm text-slate-500">Emitida: ${formatDate(latest.fechaEnvio)}</p>
            <button id="btnShareBadge" type="button" class="btn-ghost mt-3">
              <span class="btn-ghost-icon">${ICONS.shield}</span> Compartir Insignia
            </button>
          </div>
        </div>
      </div>`
    : '';

  els.sandboxResults.innerHTML = `
    <div class="rounded-xl border ${tone.border} ${tone.bg} p-5 shadow-sm">
      <div class="flex items-center gap-3">
        <span class="badge-seal ${tone.seal} shrink-0">${ICONS.check}</span>
        <div class="min-w-0">
          <p class="text-lg font-bold ${tone.text}">${escapeHtml(resultado)}</p>
          <p class="mt-0.5 text-sm ${tone.text} opacity-80">${escapeHtml(detalle)}</p>
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 class="flex items-center gap-2 text-base font-bold text-slate-900">
        <span class="h-4 w-4 text-blue-600">${ICONS.code}</span>
        Análisis IA
      </h3>
      <p class="mt-3 text-sm leading-relaxed text-slate-600">
        ${analisis ? escapeHtml(analisis) : 'Sin análisis IA todavía.'}
      </p>
    </div>

    ${insignia}`;

  if (els.sandboxResults.querySelector('#btnShareBadge')) {
    els.sandboxResults.querySelector('#btnShareBadge').addEventListener('click', () => shareBadge(challenge, latest));
  }
}

async function shareBadge(challenge, submission) {
  const estado = String(submission.estado || '');
  const texto = estado === 'Aprobado'
    ? `Aprobé el reto "${challenge.titulo}" en JuniorPath con ${roundScore(submission.puntaje)}/100.`
    : `Envié mi solución al reto "${challenge.titulo}" en JuniorPath.`;

  if (navigator.share) {
    try {
      await navigator.share({ title: `JuniorPath — ${challenge.titulo}`, text: texto });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(texto);
    showToast('Resumen copiado al portapapeles.');
  } catch {
    showToast('No se pudo compartir desde este navegador.');
  }
}

async function loadChallenges() {
  if (!state.user) {
    state.challenges = [];
    renderChallenges();
    return;
  }
  try {
    const data = await api('/api/challenges', { method: 'GET' });
    state.challenges = data.challenges;
  } catch (err) {
    state.challenges = [];
    showChallengeAlert(err.message || 'No se pudieron cargar los retos.');
  }
  renderChallenges();
  renderDashboard();
}

async function loadProfile() {
  if (!state.user) {
    state.profile = null;
    return;
  }
  try {
    const data = await api('/api/profile/me', { method: 'GET' });
    state.profile = data.profile;
  } catch (err) {
    state.profile = null;
    showProfileAlert(err.message || 'No se pudo cargar el perfil.');
  }
  renderProfile();
  renderDashboard();
}

function renderSubmissions() {
  clearSubmissionAlert();
  els.submissionForm.classList.add('hidden');
  els.submissionList.innerHTML = '';

  const user = state.user;
  if (!user) {
    els.submissionsSection.classList.add('hidden');
    return;
  }
  els.submissionsSection.classList.remove('hidden');

  if (user.rol === 'Candidato') {
    els.submissionsHint.textContent = 'Revisa el estado, el puntaje y el análisis IA de tus envíos. Envía una solución desde “Resolver Reto” en el catálogo.';
    els.submissionForm.classList.remove('hidden');
  } else if (user.rol === 'Empresa_B2B') {
    els.submissionsHint.textContent = 'Envíos recibidos para los retos de tu organización. Puedes filtrar, actualizar estado/puntaje y análisis IA.';
  } else {
    els.submissionsHint.textContent = 'Vista de envíos no disponible para este rol en este corte.';
    els.submissionList.innerHTML = '<p class="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">Sin listado de envíos para este rol.</p>';
    return;
  }

  if (!state.submissions.length) {
    els.submissionList.innerHTML = '<p class="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No hay envíos todavía.</p>';
    return;
  }

  for (const s of state.submissions) {
    const card = document.createElement('article');
    card.className = 'rounded-lg border p-4';
    const extra = user.rol === 'Empresa_B2B'
      ? `<p class="mt-1 text-xs text-slate-500">Candidato: ${escapeHtml(s.nombreCandidato)} (${escapeHtml(s.correoCandidato)})</p>`
      : '';
    const analisisHtml = s.analisisIa
      ? `<p class="mt-2 text-sm text-slate-700"><span class="font-medium">Análisis IA:</span> ${escapeHtml(s.analisisIa)}</p>`
      : '<p class="mt-2 text-xs text-slate-500">Sin análisis IA.</p>';
    const reviewBlock = user.rol === 'Empresa_B2B'
      ? `
      <div class="mt-3 grid gap-2 border-t pt-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label class="mb-1 block text-xs font-medium text-slate-600">Estado</label>
          <select class="input text-sm" data-review-estado="${s.idEnvio}">
            <option value="Pendiente"${s.estado === 'Pendiente' ? ' selected' : ''}>Pendiente</option>
            <option value="Aprobado"${s.estado === 'Aprobado' ? ' selected' : ''}>Aprobado</option>
            <option value="Reprobado"${s.estado === 'Reprobado' ? ' selected' : ''}>Reprobado</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-xs font-medium text-slate-600">Puntaje (0-100)</label>
          <input type="number" min="0" max="100" class="input text-sm" data-review-puntaje="${s.idEnvio}" value="${Number(s.puntaje)}" />
        </div>
        <div class="sm:col-span-2 lg:col-span-2">
          <label class="mb-1 block text-xs font-medium text-slate-600">Análisis IA (opcional, máx. 5000)</label>
          <textarea class="input text-sm" rows="2" data-review-analisis="${s.idEnvio}" placeholder="Resumen o feedback...">${escapeHtml(s.analisisIa || '')}</textarea>
        </div>
        <div class="sm:col-span-2 lg:col-span-4 flex justify-end">
          <button type="button" class="btn-primary text-sm" data-review-save="${s.idEnvio}">Guardar revisión</button>
        </div>
      </div>`
      : '';
    card.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="font-semibold text-brand-900">Reto #${s.idReto} · ${escapeHtml(s.tituloReto || '')}</h3>
          ${extra}
          <p class="mt-1 text-xs text-slate-500">${escapeHtml(s.lenguajeObjetivo || '')} · Estado: ${escapeHtml(s.estado)}</p>
        </div>
      </div>
      <p class="mt-2 text-xs text-slate-500">Puntaje: ${s.puntaje}</p>
      ${analisisHtml}
      <details class="mt-2 text-sm">
        <summary class="cursor-pointer text-brand-800">Ver código enviado</summary>
        <pre class="mt-2 max-h-48 overflow-auto rounded bg-slate-100 p-2 text-xs">${escapeHtml(s.codigoFuente)}</pre>
      </details>
      ${reviewBlock}
    `;
    els.submissionList.appendChild(card);
  }
}

function renderSession() {
  const user = state.user;
  if (!user) {
    els.authView.classList.remove('hidden');
    els.dashboard.classList.add('hidden');
    return;
  }

  els.authView.classList.add('hidden');
  els.dashboard.classList.remove('hidden');

  const roleLabel = ROLE_LABELS[user.rol] || user.rol;
  els.sidebarName.textContent = user.nombreCompleto;
  els.sidebarRole.textContent = roleLabel;
  els.sidebarAvatar.textContent = initials(user.nombreCompleto);
  els.dashName.textContent = user.nombreCompleto;
  els.dashEmail.textContent = user.correo;
  els.roleBadge.textContent = roleLabel;
  els.rolePanel.textContent = ROLE_PANELS[user.rol] || 'Panel en construccion.';

  renderProfile();
  renderChallenges();
  renderSubmissions();
  renderDashboard();
  switchView(state.activeView || 'panel');
}

// ============ Panel principal (mockup del dashboard) ============

const VIEW_IDS = {
  panel: 'viewPanel',
  retos: 'viewRetos',
  sandbox: 'viewSandbox',
  perfil: 'viewPerfil',
  insignias: 'viewInsignias',
  feedback: 'viewFeedback',
  config: 'viewConfig',
};

const VIEW_LABELS = {
  retos: 'Retos técnicos',
  sandbox: 'Sandbox de Evaluación',
  perfil: 'Mi perfil',
  insignias: 'Insignias verificadas',
  feedback: 'Feedback IA',
  config: 'Configuración',
};

const SEAL_COLORS = ['seal-green', 'seal-blue', 'seal-amber', 'seal-violet'];

const ICONS = {
  github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
  briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
  award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
  database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>',
  server: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"></rect><rect x="2" y="14" width="20" height="8" rx="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
};

function initials(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'JP';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

function shortUrl(url) {
  return String(url || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');
}

function roundScore(value) {
  return Math.round(Number(value) || 0);
}

function formatMonth(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-CO', { month: 'short', year: 'numeric' });
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function computeRank(avg) {
  if (avg === null) return 'Sin rango';
  if (avg >= 85) return 'Oro Junior';
  if (avg >= 70) return 'Plata Junior';
  return 'Bronce Junior';
}

function computeStats() {
  const subs = state.submissions || [];
  const evaluated = subs.filter((s) => s.estado && s.estado !== 'Pendiente');
  const approved = subs.filter((s) => s.estado === 'Aprobado');
  const avg = evaluated.length
    ? Math.round(evaluated.reduce((sum, s) => sum + Number(s.puntaje || 0), 0) / evaluated.length)
    : null;
  return { subs, evaluated, approved, avg };
}

function statCell(label, value) {
  return `
    <div class="bg-white p-5">
      <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">${escapeHtml(label)}</p>
      <p class="mt-1.5 text-2xl font-bold text-slate-900">${escapeHtml(String(value))}</p>
    </div>`;
}

function renderStats() {
  const { subs, evaluated, approved, avg } = computeStats();
  const pending = subs.filter((s) => s.estado === 'Pendiente');
  const rol = state.user.rol;
  let cells;

  if (rol === 'Candidato') {
    cells = [
      statCell('Retos completados', evaluated.length),
      statCell('Puntaje promedio', avg === null ? '—' : `${avg}/100`),
      statCell('Insignias obtenidas', approved.length),
      statCell('Rango', computeRank(avg)),
    ];
  } else if (rol === 'Empresa_B2B') {
    cells = [
      statCell('Retos publicados', state.challenges.length),
      statCell('Envíos recibidos', subs.length),
      statCell('Pendientes de revisión', pending.length),
      statCell('Puntaje promedio', avg === null ? '—' : `${avg}/100`),
    ];
  } else {
    const activos = state.challenges.filter((c) => c.estado === 'Activo').length;
    const niveles = new Set(state.challenges.map((c) => c.nivelDificultad)).size;
    const minimo = state.challenges.length
      ? Math.round(state.challenges.reduce((sum, c) => sum + Number(c.puntajeMinimo || 0), 0) / state.challenges.length)
      : null;
    cells = [
      statCell('Retos en catálogo', state.challenges.length),
      statCell('Retos activos', activos),
      statCell('Niveles cubiertos', `${niveles}/3`),
      statCell('Puntaje mínimo promedio', minimo === null ? '—' : `${minimo}/100`),
    ];
  }

  els.statsGrid.innerHTML = cells.join('');
}

function linkPill(icon, label, href) {
  return `<a class="link-pill" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${icon}<span class="font-semibold">${escapeHtml(label)}:</span>&nbsp;${escapeHtml(shortUrl(href))}</a>`;
}

function renderProfileHeader() {
  const user = state.user;
  const profile = state.profile || {};

  els.dashProfileName.textContent = user.nombreCompleto;
  els.dashRoleChip.textContent = ROLE_LABELS[user.rol] || user.rol;
  els.dashAvatar.textContent = initials(user.nombreCompleto);

  let subtitle;
  if (user.rol === 'Candidato') {
    const titulo = String(profile.tituloProfesional || '').trim();
    subtitle = !titulo || titulo === 'Por definir' ? 'Sin titulo profesional' : titulo;
  } else if (user.rol === 'Administrador') {
    subtitle = 'Cuenta de administración';
  } else {
    const razon = String(profile.razonSocial || '').trim();
    subtitle = !razon || razon === 'Por definir' ? 'Sin razon social' : razon;
  }
  els.dashProfileTitle.textContent = subtitle;

  const links = [];
  if (user.rol === 'Candidato') {
    if (profile.urlGithub) links.push(linkPill(ICONS.github, 'GitHub', profile.urlGithub));
    if (profile.urlPortafolio) links.push(linkPill(ICONS.briefcase, 'Portafolio', profile.urlPortafolio));
  }
  els.dashLinks.innerHTML = links.join('');
  els.dashLinks.classList.toggle('hidden', links.length === 0);

  const stackRaw = user.rol === 'Candidato' ? profile.stackPrincipal : profile.sector;
  const chips = String(stackRaw || '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item && item !== 'Por definir');

  els.dashStack.innerHTML = chips.length
    ? chips.map((chip) => `<span class="chip bg-blue-50 text-blue-700">${escapeHtml(chip)}</span>`).join('')
    : '<span class="text-sm text-slate-400">Sin stack definido</span>';
}

function techIcon(tech) {
  const value = String(tech || '').toLowerCase();
  if (value.includes('mysql') || value.includes('sql') || value.includes('database')) return ICONS.database;
  if (value.includes('node') || value.includes('express') || value.includes('api') || value.includes('rest')) return ICONS.server;
  if (value.includes('javascript') || value.includes('js')) return ICONS.code;
  return ICONS.award;
}

function badgeCard(sub, index) {
  const tech = sub.lenguajeObjetivo || 'General';
  const color = SEAL_COLORS[index % SEAL_COLORS.length];
  return `
    <article class="badge-card">
      <div class="flex items-start gap-3">
        <span class="badge-seal ${color}">${techIcon(tech)}</span>
        <div class="min-w-0">
          <h4 class="text-sm font-bold text-slate-900">${escapeHtml(sub.tituloReto || `Reto #${sub.idReto}`)}</h4>
          <p class="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-green-700">
            <span class="badge-check">${ICONS.check}</span> APROBADO · ${roundScore(sub.puntaje)}/100
          </p>
          <p class="mt-1 text-xs text-slate-500">Tecnología: ${escapeHtml(tech)}</p>
          <p class="text-xs text-slate-500">Emitida: ${formatMonth(sub.fechaEnvio)}</p>
        </div>
      </div>
      <div class="grid gap-2 sm:grid-cols-2">
        <button type="button" class="btn-ghost" data-toast="El visor de certificados está pendiente en este corte.">
          <span class="btn-ghost-icon">${ICONS.award}</span> Ver certificado
        </button>
        <button type="button" class="btn-ghost" data-toast="La verificación en blockchain/BD está pendiente en este corte.">
          <span class="btn-ghost-icon">${ICONS.shield}</span> Verificar
        </button>
      </div>
    </article>`;
}

function emptyMessage(text) {
  return `<p class="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">${escapeHtml(text)}</p>`;
}

function renderBadges() {
  if (!state.user) return;
  const approved = (state.submissions || []).filter((s) => s.estado === 'Aprobado');
  const html = approved.length
    ? approved.map(badgeCard).join('')
    : emptyMessage(
        state.user.rol === 'Candidato'
          ? 'Todavía no tienes insignias. Aprueba un reto para obtener tu primera credencial.'
          : 'Las insignias aplican a perfiles de candidato.'
      );

  // La tarjeta izquierda del panel solo es de insignias para Candidato.
  if (state.user.rol === 'Candidato' && els.dashBadges) els.dashBadges.innerHTML = html;
  if (els.badgesGrid) els.badgesGrid.innerHTML = html;
}

function renderRecentEval() {
  const subs = state.submissions || [];
  if (!subs.length) {
    els.recentEval.innerHTML = emptyMessage('Aún no hay evaluaciones recientes.');
    return;
  }

  const latest = [...subs].sort(
    (a, b) => new Date(b.fechaEnvio || 0).getTime() - new Date(a.fechaEnvio || 0).getTime()
  )[0];

  const status = String(latest.estado || '').toUpperCase();
  const statusColor =
    latest.estado === 'Aprobado' ? 'text-green-600' : latest.estado === 'Reprobado' ? 'text-red-600' : 'text-amber-600';
  const feedback = String(latest.analisisIa || '').trim();

  els.recentEval.innerHTML = `
    <div class="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p class="text-sm font-semibold text-slate-800">
        Reto: ${escapeHtml(latest.tituloReto || `Reto #${latest.idReto}`)} (${escapeHtml(latest.lenguajeObjetivo || '')})
      </p>
      <p class="mt-1 text-lg font-bold ${statusColor}">${roundScore(latest.puntaje)}/100 – ${escapeHtml(status)}</p>
    </div>
    <div class="rounded-lg border border-slate-200 bg-white p-4">
      <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Resumen de análisis IA</p>
      <p class="mt-2 text-sm leading-relaxed text-slate-600">${
        feedback ? escapeHtml(feedback) : 'Sin análisis IA todavía.'
      }</p>
    </div>`;
}

function challengeRow(challenge) {
  const activo = challenge.estado === 'Activo';
  return `
    <div class="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-slate-900">${escapeHtml(challenge.titulo)}</p>
        <p class="mt-0.5 text-xs text-slate-500">
          ${escapeHtml(challenge.lenguajeObjetivo)} · ${escapeHtml(challenge.nivelDificultad)} ·
          Mínimo ${roundScore(challenge.puntajeMinimo)}/100
        </p>
      </div>
      <span class="chip ${activo ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}">${escapeHtml(challenge.estado)}</span>
    </div>`;
}

function ctaButton(label, view) {
  return `<button type="button" class="btn-ghost" data-view="${escapeHtml(view)}" data-no-filter>${escapeHtml(label)}</button>`;
}

function renderOrgChallenges() {
  const rol = state.user.rol;
  const list = (state.challenges || []).slice(0, 4);
  els.dashBadges.className = 'mt-4 grid gap-3';

  if (!list.length) {
    els.dashBadges.innerHTML =
      rol === 'Empresa_B2B'
        ? `<div class="rounded-lg bg-slate-50 p-4 text-sm text-slate-500" data-no-filter>
             Aún no has publicado retos.
             <div class="mt-3">${ctaButton('Publicar mi primer reto', 'retos')}</div>
           </div>`
        : emptyMessage('Aún no hay retos en el catálogo.');
    return;
  }

  els.dashBadges.innerHTML =
    list.map(challengeRow).join('') +
    `<div data-no-filter>${ctaButton(rol === 'Empresa_B2B' ? 'Publicar otro reto' : 'Ver catálogo completo', 'retos')}</div>`;
}

function renderPendingReviews() {
  const pending = (state.submissions || []).filter((s) => s.estado === 'Pendiente');

  if (!pending.length) {
    els.recentEval.innerHTML = emptyMessage('No hay envíos pendientes de revisión.');
    return;
  }

  const items = pending
    .slice(0, 3)
    .map(
      (s) => `
      <div class="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <p class="truncate text-sm font-semibold text-slate-800">${escapeHtml(s.nombreCandidato || 'Candidato')}</p>
        <p class="mt-0.5 text-xs text-slate-500">Reto #${escapeHtml(String(s.idReto))} · ${escapeHtml(s.tituloReto || '')}</p>
      </div>`
    )
    .join('');

  els.recentEval.innerHTML = `
    <div class="rounded-lg border border-blue-200 bg-blue-50 p-4" data-no-filter>
      <p class="text-xs font-semibold uppercase tracking-wide text-blue-700">Esperando revisión</p>
      <p class="mt-1 text-2xl font-bold text-blue-900">${pending.length}</p>
    </div>
    ${items}
    <button type="button" class="btn-primary w-full text-sm" data-view="feedback" data-no-filter>Ir a revisar</button>`;
}

function renderCatalogStatus() {
  const total = (state.challenges || []).length;
  const activos = state.challenges.filter((c) => c.estado === 'Activo').length;

  els.recentEval.innerHTML = `
    <div class="rounded-lg border border-slate-200 bg-slate-50 p-4" data-no-filter>
      <p class="text-2xl font-bold text-slate-900">${total}</p>
      <p class="mt-1 text-sm text-slate-600">${activos} de ${total} activos en el catálogo</p>
    </div>
    <div class="rounded-lg border border-slate-200 bg-white p-4" data-no-filter>
      <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Alcance de este corte</p>
      <p class="mt-2 text-sm leading-relaxed text-slate-600">
        Los envíos y su revisión están disponibles para Candidato y Empresa (B2B).
      </p>
    </div>`;
}

function renderPanelCards() {
  const rol = state.user.rol;

  if (rol === 'Candidato') {
    els.leftCardTitle.textContent = 'Insignias y credenciales verificadas';
    els.leftCardAction.textContent = 'Ver todas';
    els.leftCardAction.dataset.view = 'insignias';
    els.rightCardTitle.textContent = 'Evaluación reciente y análisis IA';
    els.dashBadges.className = 'mt-4 grid gap-4 sm:grid-cols-2';
    renderBadges();
    renderRecentEval();
    return;
  }

  if (rol === 'Empresa_B2B') {
    els.leftCardTitle.textContent = 'Tus retos publicados';
    els.leftCardAction.textContent = 'Publicar reto';
    els.leftCardAction.dataset.view = 'retos';
    els.rightCardTitle.textContent = 'Pendientes de revisión';
    renderOrgChallenges();
    renderPendingReviews();
    return;
  }

  els.leftCardTitle.textContent = 'Retos en catálogo';
  els.leftCardAction.textContent = 'Ver catálogo';
  els.leftCardAction.dataset.view = 'retos';
  els.rightCardTitle.textContent = 'Estado del catálogo';
  renderOrgChallenges();
  renderCatalogStatus();
}

function renderDashboard() {
  if (!state.user) return;
  renderProfileHeader();
  renderStats();
  renderPanelCards();
}

function viewTitle(name) {
  const rol = (state.user && state.user.rol) || 'Candidato';
  if (name === 'panel') {
    if (rol === 'Empresa_B2B') return 'Panel de la empresa';
    if (rol === 'Entidad_B2G') return 'Panel de la entidad';
    if (rol === 'Administrador') return 'Panel de administración';
    return 'Panel del candidato';
  }
  return VIEW_LABELS[name] || 'Panel';
}

function openSidebar() {
  els.sidebar.classList.remove('-translate-x-full');
  els.sidebarBackdrop.classList.remove('hidden');
}

function closeSidebar() {
  if (window.innerWidth < 1024) {
    els.sidebar.classList.add('-translate-x-full');
    els.sidebarBackdrop.classList.add('hidden');
  }
}

function switchView(name) {
  const target = VIEW_IDS[name] ? name : 'panel';
  state.activeView = target;

  for (const [key, id] of Object.entries(VIEW_IDS)) {
    const section = document.getElementById(id);
    if (section) section.classList.toggle('hidden', key !== target);
  }

  // El sandbox es una sub-vista de Retos: en el sidebar se marca "Retos técnicos".
  const navKey = target === 'sandbox' ? 'retos' : target;
  document
    .querySelectorAll('.side-link[data-view]')
    .forEach((btn) => btn.classList.toggle('active', btn.dataset.view === navKey));

  if (els.pageTitle) els.pageTitle.textContent = viewTitle(target);
  closeSidebar();

  if (target === 'panel') renderDashboard();
  if (target === 'insignias') renderBadges();
  if (target === 'sandbox') renderSandbox();
}

let toastTimer = null;
function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.remove('opacity-0', 'translate-y-2');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('opacity-0', 'translate-y-2'), 2800);
}

function filterCards(container, query) {
  if (!container) return;
  const q = String(query || '').trim().toLowerCase();
  Array.from(container.children).forEach((child) => {
    if (child.hasAttribute('data-no-filter')) return;
    const text = (child.textContent || '').toLowerCase();
    child.classList.toggle('hidden', q.length > 0 && !text.includes(q));
  });
}

async function loadSubmissions() {
  const user = state.user;
  if (!user) {
    state.submissions = [];
    renderSubmissions();
    return;
  }
  try {
    const basePath = user.rol === 'Empresa_B2B' ? '/api/submissions/org' : '/api/submissions/me';
    if (user.rol !== 'Candidato' && user.rol !== 'Empresa_B2B') {
      state.submissions = [];
      renderSubmissions();
      return;
    }
    if (user.rol === 'Candidato' && !state.profile) {
      // Sin perfil de candidato la API responde 400: no hay envíos posibles todavía.
      state.submissions = [];
      renderSubmissions();
      renderDashboard();
      return;
    }
    const params = new URLSearchParams();
    const estado = els.submissionFilterEstado?.value || '';
    const idReto = els.submissionFilterReto?.value || '';
    if (estado) params.set('estado', estado);
    if (idReto) params.set('idReto', idReto);
    const qs = params.toString();
    const data = await api(qs ? `${basePath}?${qs}` : basePath, { method: 'GET' });
    state.submissions = data.submissions || [];
  } catch (err) {
    state.submissions = [];
    showSubmissionAlert(err.message || 'No se pudieron cargar los envíos.');
  }
  renderSubmissions();
  renderDashboard();
  if (state.sandboxRetoId !== null) renderSandbox();
}

async function loadSession() {
  try {
    const data = await api('/api/auth/me', { method: 'GET' });
    state.user = data.user;
  } catch {
    state.user = null;
    state.profile = null;
    state.submissions = [];
  }
  renderSession();
  if (state.user) await loadProfile();
  if (state.user) await loadChallenges();
  if (state.user) await loadSubmissions();
}

els.tabLogin.addEventListener('click', () => setTab('login'));
els.tabRegister.addEventListener('click', () => setTab('register'));

// ---- Login: mostrar / ocultar contraseña ----
(function initPasswordToggle() {
  const input = document.getElementById('loginPassword');
  const toggle = document.getElementById('toggleLoginPassword');
  const eyeIcon = document.getElementById('eyeIcon');
  const eyeOffIcon = document.getElementById('eyeOffIcon');
  if (!input || !toggle || !eyeIcon || !eyeOffIcon) return;
  toggle.addEventListener('click', () => {
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    eyeIcon.classList.toggle('hidden', !showing);
    eyeOffIcon.classList.toggle('hidden', showing);
  });
})();

// ---- Tarjetas de rol: preseleccionan el rol de registro ----
(function initRoleCards() {
  const cards = document.querySelectorAll('.role-card');
  const select = document.getElementById('regRol');
  if (!cards.length || !select) return;
  const sync = () => {
    cards.forEach((card) => card.classList.toggle('selected', card.dataset.rol === select.value));
  };
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      select.value = card.dataset.rol;
      sync();
    });
  });
  select.addEventListener('change', sync);
  sync();
})();

els.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert();
  const submit = els.loginForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const payload = {
      correo: document.getElementById('loginCorreo').value.trim(),
      password: document.getElementById('loginPassword').value,
    };
    const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    state.user = data.user;
    els.loginForm.reset();
    renderSession();
    await loadProfile();
    await loadChallenges();
    await loadSubmissions();
  } catch (err) {
    showAlert(err.message);
  } finally {
    submit.disabled = false;
  }
});

els.registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert();
  const submit = els.registerForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const payload = {
      nombreCompleto: document.getElementById('regNombre').value.trim(),
      correo: document.getElementById('regCorreo').value.trim(),
      password: document.getElementById('regPassword').value,
      rol: document.getElementById('regRol').value,
    };
    const data = await api('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    state.user = data.user;
    els.registerForm.reset();
    renderSession();
    await loadProfile();
    await loadChallenges();
    await loadSubmissions();
  } catch (err) {
    const details = err.data && err.data.details && err.data.details.fieldErrors;
    if (details && details.password) {
      showAlert('La contrasena debe tener al menos 8 caracteres.');
    } else {
      showAlert(err.message);
    }
  } finally {
    submit.disabled = false;
  }
});

async function handleLogout() {
  clearAlert();
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch {
    // even if request fails, clear local state
  }
  state.user = null;
  state.profile = null;
  state.challenges = [];
  state.submissions = [];
  state.activeView = 'panel';
  renderSession();
  setTab('login');
}

els.candidateProfileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearProfileAlert();
  const submit = els.candidateProfileForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const payload = {
      tituloProfesional: document.getElementById('candTitulo').value.trim(),
      stackPrincipal: document.getElementById('candStack').value.trim(),
      urlGithub: document.getElementById('candGithub').value.trim(),
      urlPortafolio: document.getElementById('candPortafolio').value.trim(),
    };
    const data = await api('/api/profile/me', { method: 'PUT', body: JSON.stringify(payload) });
    state.profile = data.profile;
    renderProfile();
    renderDashboard();
    showProfileAlert('Perfil guardado correctamente.', 'ok');
  } catch (err) {
    showProfileAlert(err.message);
  } finally {
    submit.disabled = false;
  }
});

els.orgProfileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearProfileAlert();
  const submit = els.orgProfileForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const payload = {
      razonSocial: document.getElementById('orgRazon').value.trim(),
      nitIdentificacion: document.getElementById('orgNit').value.trim(),
      sector: document.getElementById('orgSector').value.trim(),
    };
    const data = await api('/api/profile/me', { method: 'PUT', body: JSON.stringify(payload) });
    state.profile = data.profile;
    renderProfile();
    renderDashboard();
    showProfileAlert('Perfil guardado correctamente.', 'ok');
  } catch (err) {
    showProfileAlert(err.message);
  } finally {
    submit.disabled = false;
  }
});

els.challengeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearChallengeAlert();
  const submit = els.challengeForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const payload = {
      titulo: els.challengeTitulo.value.trim(),
      descripcion: els.challengeDescripcion.value.trim(),
      lenguajeObjetivo: els.challengeLenguaje.value.trim(),
      nivelDificultad: els.challengeDificultad.value,
      puntajeMinimo: Number(els.challengePuntaje.value),
    };
    const id = els.challengeId.value;
    if (id) {
      await api(`/api/challenges/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      showChallengeAlert('Reto actualizado correctamente.', 'ok');
    } else {
      await api('/api/challenges', { method: 'POST', body: JSON.stringify(payload) });
      showChallengeAlert('Reto creado correctamente.', 'ok');
    }
    resetChallengeForm();
    await loadChallenges();
  } catch (err) {
    showChallengeAlert(err.message);
  } finally {
    submit.disabled = false;
  }
});

els.challengeCancel.addEventListener('click', () => {
  clearChallengeAlert();
  resetChallengeForm();
});

els.challengeList.addEventListener('click', async (e) => {
  const button = e.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const challenge = state.challenges.find((item) => item.idReto === id);
  if (!challenge) return;

  if (button.dataset.action === 'edit') {
    clearChallengeAlert();
    editChallenge(challenge);
    return;
  }

  if (button.dataset.action === 'submit') {
    openSandbox(id);
    return;
  }

  if (button.dataset.action === 'delete' && window.confirm(`¿Eliminar el reto "${challenge.titulo}"?`)) {
    try {
      await api(`/api/challenges/${id}`, { method: 'DELETE' });
      showChallengeAlert('Reto eliminado correctamente.', 'ok');
      resetChallengeForm();
      await loadChallenges();
    } catch (err) {
      showChallengeAlert(err.message);
    }
  }
});

if (els.submissionForm) {
  els.submissionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearSubmissionAlert();
    const submit = els.submissionForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const payload = {
        idReto: Number(els.submissionRetoId.value),
        codigoFuente: els.submissionCodigo.value,
      };
      await api('/api/submissions', { method: 'POST', body: JSON.stringify(payload) });
      showSubmissionAlert('Envío registrado correctamente.', 'ok');
      els.submissionForm.reset();
      await loadSubmissions();

      // El reset borra el ID del reto: se restaura y se refresca el sandbox.
      if (state.sandboxRetoId !== null) {
        if (els.submissionRetoId) els.submissionRetoId.value = String(state.sandboxRetoId);
        const enviada = submissionForReto(state.sandboxRetoId);
        if (els.submissionCodigo && enviada) els.submissionCodigo.value = String(enviada.codigoFuente || '');
        renderSandbox();
        updateSandboxGutter();
      }
    } catch (err) {
      showSubmissionAlert(err.message);
    } finally {
      submit.disabled = false;
    }
  });
}

if (els.submissionList) {
  els.submissionList.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-review-save]');
    if (!btn) return;
    const id = Number(btn.dataset.reviewSave);
    const estadoEl = els.submissionList.querySelector(`[data-review-estado="${id}"]`);
    const puntajeEl = els.submissionList.querySelector(`[data-review-puntaje="${id}"]`);
    const analisisEl = els.submissionList.querySelector(`[data-review-analisis="${id}"]`);
    if (!estadoEl || !puntajeEl) return;
    clearSubmissionAlert();
    btn.disabled = true;
    try {
      const analisisRaw = analisisEl ? analisisEl.value.trim() : '';
      await api(`/api/submissions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          estado: estadoEl.value,
          puntaje: Number(puntajeEl.value),
          analisisIa: analisisRaw || null,
        }),
      });
      showSubmissionAlert('Revisión guardada.', 'ok');
      await loadSubmissions();
    } catch (err) {
      showSubmissionAlert(err.message);
    } finally {
      btn.disabled = false;
    }
  });
}

if (els.submissionFilterApply) {
  els.submissionFilterApply.addEventListener('click', async () => {
    await loadSubmissions();
  });
}

// ============ Navegación del shell, búsqueda y avisos ============

document.addEventListener('click', (event) => {
  const viewBtn = event.target.closest('[data-view]');
  if (viewBtn) {
    switchView(viewBtn.dataset.view);
    return;
  }

  const filterBtn = event.target.closest('[data-filter]');
  if (filterBtn) {
    applyChallengeFilter(filterBtn.dataset.filter);
    return;
  }

  const toastBtn = event.target.closest('[data-toast]');
  if (toastBtn) {
    showToast(toastBtn.dataset.toast);
    return;
  }

  const logoutBtn = event.target.closest('[data-action="logout"]');
  if (logoutBtn) handleLogout();
});

if (els.sidebarToggle) {
  els.sidebarToggle.addEventListener('click', () => {
    const isOpen = !els.sidebar.classList.contains('-translate-x-full');
    if (isOpen) closeSidebar();
    else openSidebar();
  });
}

if (els.sidebarBackdrop) {
  els.sidebarBackdrop.addEventListener('click', closeSidebar);
}

if (els.btnBell) {
  els.btnBell.addEventListener('click', () => showToast('No hay notificaciones nuevas.'));
}

if (els.searchInput) {
  els.searchInput.addEventListener('input', () => {
    const query = els.searchInput.value;
    if (state.activeView === 'retos') {
      challengeFilter.q = query;
      if (els.challengeSearch) els.challengeSearch.value = query;
      renderChallengeCards();
    } else if (state.activeView === 'insignias') filterCards(els.badgesGrid, query);
    else if (state.activeView === 'panel') filterCards(els.dashBadges, query);
  });
}

// ============ Catálogo de retos y sandbox ============

function applyChallengeFilter(value) {
  challengeFilter.chip = value || 'all';
  if (els.challengeFilters) {
    els.challengeFilters.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.filter === challengeFilter.chip);
    });
  }
  renderChallengeCards();
}

if (els.challengeSearch) {
  els.challengeSearch.addEventListener('input', () => {
    challengeFilter.q = els.challengeSearch.value;
    if (els.searchInput) els.searchInput.value = els.challengeSearch.value;
    renderChallengeCards();
  });
}

if (els.btnNewChallenge) {
  els.btnNewChallenge.addEventListener('click', () => {
    if (!els.challengeForm) return;
    els.challengeForm.classList.remove('hidden');
    els.challengeForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (els.challengeTitulo) els.challengeTitulo.focus();
  });
}

if (els.btnToggleFilters) {
  els.btnToggleFilters.addEventListener('click', () => {
    const oculto = els.challengeFilters.classList.toggle('hidden');
    els.btnToggleFilters.setAttribute('aria-expanded', String(!oculto));
  });
}

if (els.submissionCodigo) {
  els.submissionCodigo.addEventListener('input', updateSandboxGutter);
  els.submissionCodigo.addEventListener('scroll', () => {
    if (els.sandboxGutter) els.sandboxGutter.scrollTop = els.submissionCodigo.scrollTop;
  });
}

loadSession();
