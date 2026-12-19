// Navegação sem recarregar a página, com os mesmos endereços do app original:
// "/" (início) e "/cuidado/<seção>".
let aoNavegar = () => {};
export function definirNavegacao(fn) { aoNavegar = fn; }

export function navegar(caminho, { substituir = false } = {}) {
  const n = history.state?.n ?? 0;
  if (substituir) history.replaceState({ n }, '', caminho);
  else history.pushState({ n: n + 1 }, '', caminho);
  aoNavegar({ novaTela: true });
}

/** Lê o endereço atual e devolve a seção ('' para o início, null se não existir). */
export function secaoAtual() {
  const p = location.pathname.replace(/\/+$/, '') || '/';
  if (p === '/' || p === '/index.html') return '';
  const m = p.match(/^\/cuidado\/([^/]+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}
