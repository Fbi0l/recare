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

async function instalarAgora() {
  if (!pedidoDeInstalacao) return;
  pedidoDeInstalacao.prompt();
  const { outcome } = await pedidoDeInstalacao.userChoice;
  if (outcome === 'accepted') instalado = true;
  pedidoDeInstalacao = null;
  atualizar();
}

const CARTOES = {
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
