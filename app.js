// Estado inicial de demonstração
const DEFAULT_EVENTOS = [
  {
    id: 1,
    titulo: "Obra no piso elevado e impermeabilização",
    categoria: "Obra",
    dataInicio: "2026-12-14",
    dataFim: "2026-12-18",
    horario: "08h00 às 17h00",
    local: "Térreo / Acesso Lateral",
    descricao: "Execução de nivelamento e rejuntamento do piso elevado. Passagem de pedestres sinalizada."
  },
  {
    id: 2,
    titulo: "Manutenção preventiva dos elevadores",
    categoria: "Manutenção",
    dataInicio: "2026-12-16",
    dataFim: "2026-12-16",
    horario: "09h00 às 12h00",
    local: "Elevador Social",
    descricao: "Inspeção mensal de cabos e freios. Durante o período, utilizar o elevador de serviço."
  },
  {
    id: 3,
    titulo: "Parada programada de energia (Quadro Geral)",
    categoria: "Parada Programada",
    dataInicio: "2026-12-21",
    dataFim: "2026-12-21",
    horario: "13h30 às 15h30",
    local: "Áreas Comuns e Bombas",
    descricao: "Reaperto de barramentos e termografia preventiva. Gerador atenderá iluminação de emergência."
  }
];

const REGULAMENTO_ITENS = [
  { tema: "Salão de Festas & Churrasqueira", texto: "Reservas realizadas exclusivamente no livro físico na portaria. Proibido uso nas datas de Natal, Réveillon, Carnaval e Páscoa. Respeitar limite de convidados e horário de silêncio." },
  { tema: "Horário de Silêncio e Convivência", texto: "Silêncio obrigatório das 22h00 às 08h00. Evitar arrastar móveis, uso de aparelhos sonoros em volume elevado ou ruídos nas áreas comuns." },
  { tema: "Obras e Reformas nas Unidades", texto: "Permitidas de segunda a sexta-feira, das 08h00 às 17h00 (vedadas aos sábados, domingos e feriados). Obrigatória apresentação prévia de ART/RRT e plano de reforma." },
  { tema: "Piscina e Área de Lazer", texto: "Uso exclusivo de moradores e convidados acompanhados. Proibido uso de recipientes de vidro, bronzeadores oleosos sem ducha prévia e som alto." },
  { tema: "Garagem e Circulação", texto: "Velocidade máxima de 10 km/h com faróis acesos. Vagas destinadas exclusivamente à guarda de veículos regulares da unidade." },
  { tema: "Animais de Estimação", texto: "Circulação nas áreas comuns sempre no colo ou com guia curta, utilizando preferencialmente o elevador de serviço." }
];

let state = {
  user: JSON.parse(localStorage.getItem("ig_user") || "null"),
  eventos: JSON.parse(localStorage.getItem("ig_eventos") || JSON.stringify(DEFAULT_EVENTOS)),
  protocolos: JSON.parse(localStorage.getItem("ig_protocolos") || JSON.stringify([
    {
      protocolo: "#IG-2026-009",
      unidade: "Apto 42",
      solicitante: "William",
      categoria: "Manutenção",
      descricao: "Lâmpada do hall do 4º andar piscando.",
      status: "Concluído",
      resposta: "Zeladoria realizou a substituição da luminária LED."
    }
  ]))
};

function saveState() {
  localStorage.setItem("ig_user", JSON.stringify(state.user));
  localStorage.setItem("ig_eventos", JSON.stringify(state.eventos));
  localStorage.setItem("ig_protocolos", JSON.stringify(state.protocolos));
}

// Navegação por Abas
function switchTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

document.querySelectorAll(".nav-tab").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});
document.querySelectorAll("[data-jump]").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.jump));
});

// Autenticação
function openLoginModal() { document.getElementById("loginModal").classList.remove("hidden"); }
function closeLoginModal() { document.getElementById("loginModal").classList.add("hidden"); }

document.getElementById("btnOpenLogin").addEventListener("click", openLoginModal);
document.getElementById("btnLogout").addEventListener("click", () => {
  state.user = null;
  saveState();
  renderAll();
});

document.getElementById("formLogin").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const role = document.getElementById("loginRole").value;
  state.user = { email, role, unidade: "Apto 42" };
  saveState();
  closeLoginModal();
  renderAll();
});

// Renderização da Agenda do Prédio
function renderAgenda() {
  const filtro = document.getElementById("filtroCategoriaAgenda").value;
  const lista = document.getElementById("listaEventosAgenda");
  const inicioLista = document.getElementById("inicioProximosEventos");

  const filtrados = state.eventos
    .filter(ev => filtro === "todas" || ev.categoria === filtro)
    .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio));

  lista.innerHTML = filtrados.map(ev => {
    const tagClass = "tag-" + ev.categoria.split(" ")[0];
    const periodo = ev.dataFim && ev.dataFim !== ev.dataInicio ? `${ev.dataInicio} até ${ev.dataFim}` : ev.dataInicio;
    return `
      <div class="event-item">
        <div>
          <span class="event-tag ${tagClass}">${ev.categoria}</span>
          <h4>${ev.titulo}</h4>
          <p class="muted">${ev.descricao}</p>
          <div class="event-meta">📅 ${periodo} • ⏰ ${ev.horario || "Dia todo"} • 📍 ${ev.local || "Condomínio"}</div>
        </div>
        ${state.user?.role === "admin" ? `<button class="btn btn-ghost btn-sm" onclick="removerEvento(${ev.id})">Excluir</button>` : ""}
      </div>
    `;
  }).join("") || `<p class="muted">Nenhum evento cadastrado nesta categoria.</p>`;

  inicioLista.innerHTML = state.eventos.slice(0, 3).map(ev => `
    <div style="padding: 8px 0; border-bottom: 1px solid #eee; font-size: 0.88rem;">
      <strong>${ev.dataInicio}</strong> — ${ev.titulo}
    </div>
  `).join("");
}

function removerEvento(id) {
  state.eventos = state.eventos.filter(e => e.id !== id);
  saveState();
  renderAgenda();
}

document.getElementById("filtroCategoriaAgenda").addEventListener("change", renderAgenda);

document.getElementById("formNovoEvento").addEventListener("submit", (e) => {
  e.preventDefault();
  const novo = {
    id: Date.now(),
    titulo: document.getElementById("evTitulo").value,
    categoria: document.getElementById("evCategoria").value,
    dataInicio: document.getElementById("evDataInicio").value,
    dataFim: document.getElementById("evDataFim").value,
    horario: document.getElementById("evHorario").value,
    local: document.getElementById("evLocal").value,
    descricao: document.getElementById("evDescricao").value
  };
  state.eventos.push(novo);
  saveState();
  e.target.reset();
  renderAgenda();
});

// Regulamento
function renderRegulamento(termo = "") {
  const grid = document.getElementById("gridRegulamento");
  const q = termo.toLowerCase();
  const itens = REGULAMENTO_ITENS.filter(i => i.tema.toLowerCase().includes(q) || i.texto.toLowerCase().includes(q));
  grid.innerHTML = itens.map(i => `
    <div class="card">
      <h3>${i.tema}</h3>
      <p class="muted">${i.texto}</p>
    </div>
  `).join("");
}
document.getElementById("buscaRegulamento").addEventListener("input", (e) => renderRegulamento(e.target.value));

// Atendimento & Protocolos
document.getElementById("formAtendimento").addEventListener("submit", (e) => {
  e.preventDefault();
  const num = `#IG-2026-${String(state.protocolos.length + 10).padStart(3, "0")}`;
  const novoProto = {
    protocolo: num,
    unidade: document.getElementById("atUnidade").value,
    solicitante: document.getElementById("atNome").value,
    categoria: document.getElementById("atCategoria").value,
    descricao: document.getElementById("atDescricao").value,
    status: "Aberto",
    resposta: "Aguardando análise da zeladoria/administração."
  };
  state.protocolos.unshift(novoProto);
  saveState();

  document.getElementById("numeroProtocoloGerado").textContent = num;
  document.getElementById("protocoloGeradoBox").classList.remove("hidden");
  document.getElementById("msgIncentivoLogin").classList.toggle("hidden", Boolean(state.user));
  e.target.reset();
  renderProtocolos();
});

function renderProtocolos() {
  const lista = document.getElementById("listaProtocolosUsuario");
  lista.innerHTML = state.protocolos.map(p => `
    <div style="border-bottom: 1px solid #eee; padding: 12px 0;">
      <div style="display:flex; justify-content:space-between; font-size:0.86rem;">
        <strong>${p.protocolo} • ${p.categoria} (${p.unidade})</strong>
        <span class="tag">${p.status}</span>
      </div>
      <p class="muted" style="margin: 4px 0;">${p.descricao}</p>
      <small style="color: #1b4332;"><strong>Retorno:</strong> ${p.resposta}</small>
    </div>
  `).join("");
}

// Atualização Global de Estado UI
function renderAll() {
  const logged = Boolean(state.user);
  const isAdmin = state.user?.role === "admin";

  document.getElementById("userStatus").textContent = logged
    ? (isAdmin ? "Gestão / Síndico" : `Morador • ${state.user.unidade}`)
    : "Visitante";
  document.getElementById("btnOpenLogin").classList.toggle("hidden", logged);
  document.getElementById("btnLogout").classList.toggle("hidden", !logged);

  // Agenda Admin
  document.getElementById("adminAgendaBox").classList.toggle("hidden", !isAdmin);

  // Aba O Condomínio
  document.getElementById("condominioGate").classList.toggle("hidden", logged);
  document.getElementById("condominioConteudo").classList.toggle("hidden", !logged);

  // Aba Atendimento
  document.getElementById("bannerAtendimentoDeslogado").classList.toggle("hidden", logged);
  document.getElementById("historicoLocked").classList.toggle("hidden", logged);
  document.getElementById("listaProtocolosUsuario").classList.toggle("hidden", !logged);
  if (logged) {
    document.getElementById("msgIncentivoLogin").classList.add("hidden");
  }

  renderAgenda();
  renderRegulamento();
  renderProtocolos();
}

renderAll();
