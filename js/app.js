// Ponto de entrada do re:care: layout, roteamento, títulos das páginas e PWA.
import { h, Icone, Link, BotaoSecao, classesBotao, Mascote, morph, ligarEventos, rota } from './ui.js';
import { estado, definirRenderizador, trocarDeTela, atualizar } from './estado.js';
import { definirNavegacao, secaoAtual } from './rotas.js';
import { SECOES, telaInicio, boasVindasVista } from './telas.js';
import { TITULOS } from './dados.js';
import { prepararInstalacao, estaInstalado, agendarAvisoDeInstalacao, AvisoInstalacao } from './instalar.js';

const TITULOS_SECOES = { ...TITULOS, instalar: 'Instalar o re:care' };

const MENU = [
  { title: 'Início', section: '', icon: 'house' },
  { title: 'Check-in', section: 'check-in', icon: 'heart' },
  { title: 'Pausa', section: 'pausa', icon: 'wind' },
  { title: 'Assistente', section: 'assistente', icon: 'message-circle' },
  { title: 'Ajuda', section: 'ajuda', icon: 'life-buoy' },
];

/* ---------------- Layout (cabeçalho, menu lateral, rodapé, menu inferior) ---------------- */

function Layout(atual, conteudo) {
  return h('div', { class: `care-app ${estado.largeText ? 'large-text' : ''}` },
    h('header', { class: 'app-header' },
      Link({ to: '/', className: 'brand', 'aria-label': 're:care — Início' }, 're', h('span', null, ':'), 'care', h('span', { class: 'brand-dot' }, '.')),
      h('div', { class: 'header-note' }, 'Um espaço para você também.'),
      h('div', { class: 'header-actions' },
        h('span', { class: 'academic-label' }, h('span'), ' Protótipo acadêmico'),
        // Novo no clone: atalho para instalar o app (some quando já está instalado).
        !estaInstalado() && BotaoSecao({ section: 'instalar', variant: 'ghost', className: 'icon-button install-button' }, Icone('download', { 'aria-label': 'Instalar o app' })),
        BotaoSecao({ section: 'configuracoes', variant: 'ghost', className: 'icon-button' }, Icone('settings', { 'aria-label': 'Configurações' })),
        h('span', { class: 'avatar', 'aria-label': 'Perfil demonstrativo' }, 'rc'))),
    h('div', { class: 'app-layout' },
      h('aside', { class: 'desktop-sidebar' },
        h('p', { class: 'sidebar-eyebrow' }, 'SEU ESPAÇO DE CUIDADO'),
        h('nav', { 'aria-label': 'Navegação principal desktop' },
          MENU.map(({ title, section, icon }) => Link({ to: rota(section), className: classesBotao('ghost', `side-nav ${atual === section ? 'active' : ''}`) },
            Icone(icon), title, atual === section && h('span', { class: 'nav-dot' })))),
        h('div', { class: 'sidebar-divider' }),
        BotaoSecao({ section: 'entender', variant: 'ghost', className: 'side-nav' }, Icone('book-open'), ' Entender o Burnout'),
        BotaoSecao({ section: 'registro', variant: 'ghost', className: 'side-nav' }, Icone('sparkles'), ' Meu bem-estar'),
        h('div', { class: 'sidebar-bottom' },
          Mascote('small'),
          h('p', null, 'Cuidar de quem cuida', h('br'), 'também importa.'),
          BotaoSecao({ section: 'privacidade', variant: 'ghost', className: 'privacy-link' }, Icone('shield-check'), ' Privacidade e cuidado'),
          h('span', { class: 'sidebar-version' }, 're:care · proposta acadêmica'))),
      h('main', { class: 'main-content', id: 'main-content' },
        conteudo,
        h('footer', { class: 'page-footer' },
          Icone('shield-check'),
          h('span', null, 'Um espaço de educação e autocuidado. Não substitui acompanhamento profissional.'),
          BotaoSecao({ section: 'limites', variant: 'link', className: 'footer-link' }, 'Conheça os limites ', Icone('arrow-up-right'))))),
    h('nav', { class: 'bottom-nav', 'aria-label': 'Navegação principal' },
      MENU.map(({ title, section, icon }) => Link({ to: rota(section), className: classesBotao('ghost', `bottom-item ${atual === section ? 'active' : ''}`) },
        Icone(icon), h('span', null, title)))),
    // Novo no clone: aviso de instalação que aparece ao abrir o link no celular.
    AvisoInstalacao(atual));
}

/* Correção: página não encontrada em português, no visual do app. */
function naoEncontrada() {
  return h('div', { class: 'screen-enter' },
    h('div', { class: 'empty-state' },
      Mascote('medium'),
      h('h2', null, 'Este espaço não foi encontrado.'),
      h('p', null, 'O endereço pode ter mudado. Que tal voltar para o seu espaço?'),
      BotaoSecao({ section: '' }, 'Voltar ao início ', Icone('arrow-right'))));
}

/* ---------------- Títulos e descrições (iguais ao original) ---------------- */

function atualizarCabecalhoDaPagina(secao) {
  let titulo; let descricao;
  if (secao === '') {
    titulo = 're:care — Um espaço para você também';
    descricao = 'Protótipo acadêmico de educação e autocuidado para profissionais de enfermagem. Informação sobre Burnout, check-in não diagnóstico, pausas e orientação para apoio.';
  } else {
    const nome = TITULOS_SECOES[secao] || 'Seu espaço';
    titulo = `${nome} | re:care`;
    descricao = `${nome} no re:care: protótipo acadêmico de educação, autocuidado e apoio para profissionais de enfermagem. Sem diagnóstico ou substituição de profissionais.`;
  }
  document.title = titulo;
  document.querySelector('meta[name="description"]')?.setAttribute('content', descricao);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', titulo);
}

/* ---------------- Renderização ---------------- */

const raiz = document.getElementById('app');
let secaoRenderizada;

function renderizar({ novaTela = false } = {}) {
  let secao = secaoAtual();

  // Igual ao original: quem ainda não viu a apresentação vai para as boas-vindas.
  if (secao === '' && !boasVindasVista()) {
    history.replaceState({ n: history.state?.n ?? 0 }, '', '/cuidado/boasvindas');
    secao = 'boasvindas';
  }

  if (novaTela || secao !== secaoRenderizada) {
    trocarDeTela();
    secaoRenderizada = secao;
    atualizarCabecalhoDaPagina(secao ?? 'nao-encontrada');
  }

  const tela = secao === '' ? telaInicio : SECOES[secao] || naoEncontrada;
  const conteudo = tela();
  conteudo.dataset.key = `tela-${secao}`; // troca de seção recria a tela (reinicia a animação de entrada)
  const novo = h('div', { id: 'app' }, Layout(secao, conteudo));

  if (!raiz.firstChild) raiz.appendChild(novo.firstChild);
  else morph(raiz.firstChild, novo.firstChild);

  rolarConversa();
}

/* Correção: a conversa do assistente rola até a última mensagem. */
let mensagensVistas = 0;
function rolarConversa() {
  const lista = raiz.querySelector('.chat-messages');
  if (!lista) { mensagensVistas = 0; return; }
  if (lista.children.length !== mensagensVistas) {
    if (mensagensVistas) lista.scrollTop = lista.scrollHeight;
    mensagensVistas = lista.children.length;
  }
}

definirRenderizador(() => renderizar());
definirNavegacao(({ novaTela }) => { renderizar({ novaTela }); window.scrollTo(0, 0); });

/* Links internos navegam sem recarregar a página. */
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
  e.preventDefault();
  if (url.pathname + url.search === location.pathname + location.search) { window.scrollTo(0, 0); return; }
  history.pushState({ n: (history.state?.n ?? 0) + 1 }, '', url.pathname + url.search + url.hash);
  renderizar({ novaTela: true });
  window.scrollTo(0, 0);
});
window.addEventListener('popstate', () => renderizar());

/* ---------------- Início ---------------- */

if (!history.state) history.replaceState({ n: 0 }, '', location.href);
ligarEventos(raiz);
prepararInstalacao();
agendarAvisoDeInstalacao();
window.matchMedia('(display-mode: standalone)').addEventListener?.('change', atualizar);
renderizar({ novaTela: true });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
