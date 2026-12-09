// ============================================================================
// CONFIGURAÇÃO DO SUPABASE
// Substitua pelas credenciais do seu projeto (Project Settings > API)
// ============================================================================
const SUPABASE_URL = 'https://faiiqdsxgkfxaemnyyml.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_DnEWWmhL-QFw_Uzxe-qTVw_VmjajnMU';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================================
// CONTROLE DE INTERFACE E NAVEGAÇÃO
// ============================================================================
function showAlert(message, type = 'info') {
  const el = document.getElementById('global-alert');
  el.textContent = message;
  el.className = 'fixed top-5 right-5 max-w-sm z-50 px-4 py-3 rounded shadow-lg text-sm font-medium transition ';
  if (type === 'error') el.classList.add('bg-red-600', 'text-white');
  else if (type === 'success') el.classList.add('bg-emerald-600', 'text-white');
  else el.classList.add('bg-slate-800', 'text-white');

  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4500);
}

function showView(viewId) {
  ['view-auth', 'view-pending', 'view-dashboard'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(viewId).classList.remove('hidden');
}

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-signup').classList.toggle('hidden', isLogin);

  document.getElementById('tab-login').className = isLogin
    ? 'flex-1 pb-3 text-sm font-semibold border-b-2 border-slate-900 text-slate-900'
    : 'flex-1 pb-3 text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-600';

  document.getElementById('tab-signup').className = !isLogin
    ? 'flex-1 pb-3 text-sm font-semibold border-b-2 border-slate-900 text-slate-900'
    : 'flex-1 pb-3 text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-600';
}

// ============================================================================
// AUTENTICAÇÃO (LOGIN, CADASTRO E LOGOUT)
// ============================================================================
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    showAlert('Erro ao entrar: ' + error.message, 'error');
    return;
  }
  await checkSessionAndRoute();
}

async function handleSignup(e) {
  e.preventDefault();
  const nome = document.getElementById('signup-nome').value.trim();
  const unidade = document.getElementById('signup-unidade').value.trim().toUpperCase();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: { nome, unidade } // Capturado pela trigger handle_new_user()
    }
  });

  if (error) {
    showAlert('Erro no cadastro: ' + error.message, 'error');
    return;
  }

  showAlert('Solicitação enviada! Aguarde aprovação da gestão.', 'success');
  if (data.session) {
    await checkSessionAndRoute();
  } else {
    switchAuthTab('login');
  }
}

async function logout() {
  await supabaseClient.auth.signOut();
  document.getElementById('navbar').classList.add('hidden');
  showView('view-auth');
}

// ============================================================================
// ROTEAMENTO POR PAPEL (PENDENTE vs MORADOR vs GESTÃO)
// ============================================================================
async function checkSessionAndRoute() {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    document.getElementById('navbar').classList.add('hidden');
    showView('view-auth');
    return;
  }

  // Busca o perfil do usuário logado
  const { data: perfil, error } = await supabaseClient
    .from('perfis')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (error || !perfil) {
    showAlert('Perfil não encontrado. Verifique se a trigger foi executada no Supabase.', 'error');
    return;
  }

  // Exibe barra superior
  document.getElementById('navbar').classList.remove('hidden');
  document.getElementById('user-badge').textContent =
    `${perfil.nome || perfil.email} • Unidade ${perfil.unidade || '-'} (${perfil.role.toUpperCase()})`;

  // Caso 1: Pendente ou Bloqueado
  if (perfil.role === 'pendente' || perfil.role === 'bloqueado') {
    document.getElementById('pend-nome').textContent = perfil.nome || '-';
    document.getElementById('pend-unidade').textContent = perfil.unidade || '-';
    document.getElementById('pend-email').textContent = perfil.email || session.user.email;

    if (perfil.role === 'bloqueado') {
      document.getElementById('pending-title').textContent = 'Acesso Não Autorizado';
      document.getElementById('pending-desc').textContent = 'Sua solicitação de cadastro foi recusada ou suspensa pela administração.';
    }
    showView('view-pending');
    return;
  }

  // Caso 2: Morador ou Gestão
  showView('view-dashboard');
  await loadInstitutionalData();

  if (perfil.role === 'gestao') {
    document.getElementById('admin-panel').classList.remove('hidden');
    await loadProfilesAdmin();
  } else {
    document.getElementById('admin-panel').classList.add('hidden');
  }
}

// ============================================================================
// CARREGAMENTO DE DADOS E PAINEL DA GESTÃO
// ============================================================================
async function loadInstitutionalData() {
  const container = document.getElementById('institutional-content');
  const { data, error } = await supabaseClient
    .from('config_institucional')
    .select('*');

  if (error) {
    container.innerHTML = `<p class="text-red-600">Erro ao ler dados: ${error.message}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = `<p class="text-slate-500">Nenhum registro cadastrado em <code>config_institucional</code> ainda.</p>`;
    return;
  }

  container.innerHTML = `<pre class="bg-slate-50 p-3 rounded text-xs overflow-x-auto">${JSON.stringify(data, null, 2)}</pre>`;
}

async function loadProfilesAdmin() {
  const tbody = document.getElementById('profiles-table-body');
  tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-slate-400">Carregando...</td></tr>';

  const { data: perfis, error } = await supabaseClient
    .from('perfis')
    .select('*')
    .order('criado_em', { ascending: false });

  if (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-4 text-red-600">Erro: ${error.message}</td></tr>`;
    return;
  }

  tbody.innerHTML = perfis.map(p => {
    const badgeColor =
      p.role === 'gestao' ? 'bg-purple-100 text-purple-800' :
      p.role === 'morador' ? 'bg-emerald-100 text-emerald-800' :
      p.role === 'bloqueado' ? 'bg-red-100 text-red-800' :
      'bg-amber-100 text-amber-800';

    return `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-2 font-semibold">${p.unidade || '-'}</td>
        <td class="py-3 px-2">${p.nome || '-'}</td>
        <td class="py-3 px-2 text-slate-500">${p.email || '-'}</td>
        <td class="py-3 px-2">
          <span class="px-2 py-0.5 rounded-full text-xs font-medium ${badgeColor}">${p.role}</span>
        </td>
        <td class="py-3 px-2 text-right space-x-1">
          ${p.role !== 'morador' ? `<button onclick="updateRole('${p.id}', 'morador')" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1 rounded">Aprovar Morador</button>` : ''}
          ${p.role !== 'gestao' ? `<button onclick="updateRole('${p.id}', 'gestao')" class="bg-slate-700 hover:bg-slate-600 text-white text-xs px-2.5 py-1 rounded">Tornar Gestão</button>` : ''}
          ${p.role !== 'bloqueado' ? `<button onclick="updateRole('${p.id}', 'bloqueado')" class="bg-red-100 hover:bg-red-200 text-red-700 text-xs px-2.5 py-1 rounded">Bloquear</button>` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

async function updateRole(userId, newRole) {
  const { error } = await supabaseClient
    .from('perfis')
    .update({ role: newRole })
    .eq('id', userId);

  if (error) {
    showAlert('Erro ao atualizar permissão: ' + error.message, 'error');
    return;
  }

  showAlert(`Status atualizado para "${newRole}".`, 'success');
  await loadProfilesAdmin();
}

// Inicializa ao abrir a página
checkSessionAndRoute();
