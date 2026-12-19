// Instalação do re:care como aplicativo (PWA) no Android, iPhone/iPad e computador.
// Novo no clone: o app original não era instalável.
import { h, Icone, Botao, Cabecalho, Aviso } from './ui.js';
import { atualizar } from './estado.js';

let pedidoDeInstalacao = null; // evento guardado pelo navegador (Android e Chrome/Edge no PC)
let instalado = false;

export function prepararInstalacao() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedidoDeInstalacao = e;
    atualizar();
  });
  window.addEventListener('appinstalled', () => {
    instalado = true;
    pedidoDeInstalacao = null;
    atualizar();
  });
}

export function estaInstalado() {
  return instalado || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

export function plataforma() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'pc';
}

/** Navegador dentro de outro app (Instagram, Facebook, leitor de QR…), que não deixa instalar. */
function navegadorEmbutido() {
  return /FBAN|FBAV|Instagram|Line\/|LinkedInApp|Snapchat|TikTok|; wv\)|GSA\//.test(navigator.userAgent);
}

/** No iPhone, só o Safari mostra "Adicionar à Tela de Início" de forma garantida. */
function iosForaDoSafari() {
  return /CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent) || navegadorEmbutido();
}

async function instalarAgora() {
  if (!pedidoDeInstalacao) return;
  pedidoDeInstalacao.prompt();
  const { outcome } = await pedidoDeInstalacao.userChoice;
  if (outcome === 'accepted') instalado = true;
  pedidoDeInstalacao = null;
  atualizar();
}

export const CARTOES = {
  android: {
    eyebrow: 'ANDROID', titulo: 'Celular ou tablet Android', icone: 'smartphone',
    passos: [
      ['Abra o re:care no Chrome.'],
      ['Toque em “Instalar agora”, acima. Se o botão não aparecer, toque no menu ', 'ellipsis-vertical', ' no canto superior.'],
      ['Escolha “Instalar app” ou “Adicionar à tela inicial” e confirme.'],
    ],
  },
  ios: {
    eyebrow: 'IPHONE E IPAD', titulo: 'iPhone ou iPad', icone: 'smartphone',
    passos: [
      ['Abra o re:care no Safari.'],
      ['Toque no botão Compartilhar ', 'share', ' na barra do navegador.'],
      ['Role a lista e toque em “Adicionar à Tela de Início” ', 'square-plus', '.'],
      ['Toque em “Adicionar”. O ícone aparece junto dos seus apps.'],
    ],
  },
  pc: {
    eyebrow: 'COMPUTADOR', titulo: 'Windows, Mac ou Linux', icone: 'monitor',
    passos: [
      ['No Chrome ou no Edge, clique em “Instalar agora”, acima, ou no ícone de instalar ', 'download', ' na barra de endereço.'],
      ['No Mac com Safari: menu Arquivo › “Adicionar ao Dock”.'],
      ['O re:care abre em uma janela própria, como um programa.'],
    ],
  },
};

function cartao(chave, destaque) {
  const c = CARTOES[chave];
  return h('div', { class: `resource-card install-card${destaque ? ' is-current' : ''}` },
    h('span', { class: 'eyebrow' }, destaque ? `${c.eyebrow} · SEU APARELHO` : c.eyebrow),
    h('h3', null, Icone(c.icone, { size: 20 }), c.titulo),
    h('ol', { class: 'install-steps' },
      c.passos.map((partes) => h('li', null, partes.map((p, i) => (i % 2 === 1 ? Icone(p, { size: 15, 'aria-hidden': 'true' }) : p))))));
}

export function telaInstalar() {
  const atual = plataforma();
  const ordem = [atual, ...['android', 'ios', 'pc'].filter((p) => p !== atual)];
  const jaInstalado = estaInstalado();

  return h('div', { class: 'screen-enter' },
    Cabecalho({
      title: 'Leve o re:care com você',
      eyebrow: 'INSTALAR O APLICATIVO',
      subtitle: 'Abra direto da tela inicial ou da área de trabalho, em tela cheia e até sem internet.',
      back: 'configuracoes',
    }),
    h('div', { class: 'privacy-intro' },
      Icone(jaInstalado ? 'check' : 'download'),
      h('h2', null, jaInstalado ? 'O re:care já está instalado neste aparelho.' : 'Um espaço para você, a um toque de distância.'),
      h('p', null, jaInstalado
        ? 'Você pode abri-lo pelo ícone na tela inicial ou na área de trabalho.'
        : 'Não precisa de loja de aplicativos nem de cadastro. A instalação ocupa pouco espaço e pode ser desfeita quando quiser.'),
      !jaInstalado && pedidoDeInstalacao && Botao({ onClick: instalarAgora }, Icone('download'), 'Instalar agora')),
    !jaInstalado && h('div', { class: 'resource-grid' }, ordem.map((p, i) => cartao(p, i === 0))),
    Aviso('Instalado ou no navegador, o re:care funciona do mesmo jeito: seus registros ficam apenas nesta sessão e não são enviados a nenhum servidor.'));
}

/* ---------- Aviso automático ao abrir o link no celular ---------- */

const CHAVE_DISPENSA = 'recare-install-dismissed';
const DIAS_PARA_LEMBRAR = 7;
let avisoPronto = false;
let avisoFechado = false;

function dispensadoRecentemente() {
  try {
    const quando = Number(localStorage.getItem(CHAVE_DISPENSA) || 0);
    return Date.now() - quando < DIAS_PARA_LEMBRAR * 864e5;
  } catch { return false; }
}

/** Mostra o aviso logo depois da abertura (o splash leva 2,2 s). */
export function agendarAvisoDeInstalacao() {
  if (plataforma() === 'pc' || estaInstalado() || dispensadoRecentemente()) return;
  setTimeout(() => {
    avisoPronto = true;
    atualizar();
    requestAnimationFrame(() => document.querySelector('.install-sheet h2')?.focus());
  }, 2600);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && avisoPronto && !avisoFechado) fecharAviso(); });
}

function fecharAviso() {
  avisoFechado = true;
  try { localStorage.setItem(CHAVE_DISPENSA, String(Date.now())); } catch { /* ignora */ }
  atualizar();
}

function passosDoAviso(plat) {
  if (navegadorEmbutido()) {
    return [
      ['Toque no menu ', 'ellipsis-vertical', ' deste aplicativo.'],
      [plat === 'ios' ? 'Escolha “Abrir no Safari”.' : 'Escolha “Abrir no navegador” ou “Abrir no Chrome”.'],
      ['Lá, siga o passo a passo de instalação que vai aparecer.'],
    ];
  }
  if (plat === 'ios') {
    return [
      ...(iosForaDoSafari() ? [['Se não encontrar a opção abaixo, abra este link no Safari.']] : []),
      ['Toque em Compartilhar ', 'share', iosForaDoSafari() ? ' no navegador.' : ' na barra do Safari.'],
      ['Toque em “Adicionar à Tela de Início” ', 'square-plus', '.'],
      ['Toque em “Adicionar”.'],
    ];
  }
  return [
    ['Toque no menu ', 'ellipsis-vertical', ' do navegador.'],
    ['Escolha “Instalar app” ou “Adicionar à tela inicial”.'],
    ['Confirme em “Instalar”.'],
  ];
}

export function AvisoInstalacao(secao) {
  const plat = plataforma();
  if (!avisoPronto || avisoFechado || secao === 'instalar' || plat === 'pc' || estaInstalado()) return null;
  const podeInstalarDireto = !!pedidoDeInstalacao && !navegadorEmbutido();
  const passos = passosDoAviso(plat);

  return h('div', { class: 'install-overlay', onClick: (e) => { if (e.target === e.currentTarget) fecharAviso(); } },
    h('section', { class: 'install-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'install-title' },
      h('span', { class: 'install-grabber', 'aria-hidden': 'true' }),
      h('img', { class: 'install-app-icon', src: '/icons/icon-192.png', alt: '', width: 56, height: 56 }),
      h('span', { class: 'eyebrow' }, 'INSTALE NO SEU CELULAR'),
      h('h2', { id: 'install-title', tabindex: '-1' }, 'Tenha o re:care na sua tela inicial'),
      h('p', null, 'Abre com um toque, em tela cheia e até sem internet. Sem loja de aplicativos e sem cadastro.'),
      podeInstalarDireto
        ? Botao({ className: 'install-sheet-main', onClick: async () => { await instalarAgora(); fecharAviso(); } }, Icone('download'), 'Instalar agora')
        : h('ol', { class: 'install-steps' },
          passos.map((partes) => h('li', null, partes.map((p, i) => (i % 2 === 1 ? Icone(p, { size: 15 }) : p))))),
      h('div', { class: 'install-sheet-actions' },
        Botao({ variant: 'ghost', onClick: fecharAviso }, 'Agora não'),
        !podeInstalarDireto && Botao({ variant: 'outline', onClick: fecharAviso }, 'Entendi'))));
}
