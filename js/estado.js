// Estado do re:care. Igual ao original: tudo fica só na memória desta aba
// e é apagado ao recarregar ou fechar a página (nada vai para servidor).

export const estado = {
  answers: [],
  result: null,
  victories: ['', '', ''],
  journal: null,
  largeText: false,
  reminders: false,
  notifications: false,
  messages: [{
    role: 'assistant',
    text: 'Oi. Eu estou aqui para ajudar você a entender melhor o que está sentindo e encontrar informações que possam ser úteis.',
  }],
};

// Estado local da tela aberta (equivale ao useState de cada componente).
// É recriado sempre que a pessoa troca de seção.
export let local = {};
const limpezas = [];

let agendado = false;
let renderizar = () => {};
export function definirRenderizador(fn) { renderizar = fn; }

/** Pede uma nova renderização (agrupa várias mudanças numa só). */
export function atualizar() {
  if (agendado) return;
  agendado = true;
  queueMicrotask(() => { agendado = false; renderizar(); });
}

export function set(obj, mudancas) { Object.assign(obj, mudancas); atualizar(); }

/** Registra algo a desfazer quando a pessoa sair da tela (timers, áudio). */
export function aoSair(fn) { limpezas.push(fn); }

export function trocarDeTela() {
  while (limpezas.length) { try { limpezas.pop()(); } catch { /* ignora */ } }
  local = {};
}
