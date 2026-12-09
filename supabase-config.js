// Configuração de integração com Supabase (substitua pelas chaves do seu projeto)
const SUPABASE_CONFIG = {
  url: "https://faiiqdsxgkfxaemnyyml.supabase.co",
  anonKey: "sb_publishable_DnEWWmhL-QFw_Uzxe-qTVw_VmjajnMU"
};

// Nota: O app.js abaixo funciona imediatamente em modo local (localStorage)
// e está estruturado para persistir nas tabelas:
// - eventos_predio (id, titulo, categoria, data_inicio, data_fim, horario, local_impacto, descricao)
// - protocolos_atendimento (id, numero_protocolo, unidade, solicitante, categoria, descricao, status, resposta_gestao, created_at)
