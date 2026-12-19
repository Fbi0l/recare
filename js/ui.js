// Núcleo de interface do re:care (sem framework).
// h() cria elementos como o JSX do app original; morph() aplica só as diferenças
// no DOM, para não reiniciar animações nem perder o foco de campos ao atualizar.
import { ICONES } from './icones.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/* ---------- Criação de elementos ---------- */

function definirProp(el, nome, valor, svg) {
  if (valor === undefined || valor === null || valor === false && !nome.startsWith('aria-')) return;
  if (nome === 'key') { el.dataset.key = valor; return; }
  if (nome.startsWith('on') && typeof valor === 'function') {
    (el.__h ||= {})[nome.slice(2).toLowerCase()] = valor;
    return;
  }
  if (nome === 'className') nome = 'class';
  if (nome === 'htmlFor') nome = 'for';
  if (nome === 'maxLength') nome = 'maxlength';
  if (nome === 'value' && !svg) { el.__valor = String(valor); el.setAttribute('value', String(valor)); return; }
  if (valor === true && !nome.startsWith('aria-')) { el.setAttribute(nome, ''); return; }
  el.setAttribute(nome, String(valor));
}

function anexar(el, filhos) {
  for (const f of filhos) {
    if (f === null || f === undefined || f === false || f === true) continue;
    if (Array.isArray(f)) { anexar(el, f); continue; }
    el.appendChild(f instanceof Node ? f : document.createTextNode(String(f)));
  }
}

export function h(tag, props, ...filhos) {
  const svg = tag === 'svg' || props?.__svg;
  const el = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) if (k !== '__svg') definirProp(el, k, v, svg);
  if (tag === 'textarea' && el.__valor !== undefined) { el.removeAttribute('value'); el.textContent = el.__valor; }
  anexar(el, filhos);
  return el;
}

/* ---------- Ícones (mesma marcação do Lucide) ---------- */

const pascal = (n) => n.replace(/^([A-Z])|[\s-_]+(\w)/g, (_, a, b) => (b ? b.toUpperCase() : a.toLowerCase())).replace(/^./, (c) => c.toUpperCase());
const kebab = (n) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const juntarClasses = (...c) => c.filter((x, i, a) => !!x && x.trim() !== '' && a.indexOf(x) === i).join(' ').trim();

export function Icone(nome, { size = 24, className = '', ...resto } = {}) {
  const temRotulo = Object.keys(resto).some((k) => k.startsWith('aria-') || k === 'role' || k === 'title');
  const svg = h('svg', {
    xmlns: SVG_NS, width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    class: juntarClasses('lucide', `lucide-${kebab(pascal(nome))}`, `lucide-${nome}`, className),
    ...(temRotulo ? {} : { 'aria-hidden': 'true' }),
    ...resto,
  });
  for (const [tag, attrs] of ICONES[nome]) svg.appendChild(h(tag, { ...attrs, __svg: true }));
  return svg;
}

/* ---------- Botões (mesmas classes do componente Button original) ---------- */

const BASE = 'inline-flex items-center justify-center gap-2 whitespace-normal rounded-lg text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';
const VARIANTES = {
  default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
  outline: 'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
  secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  link: 'text-primary underline-offset-4 hover:underline',
};
const TAMANHO = 'min-h-11 px-5 py-3';

export const classesBotao = (variant = 'default', className = '') =>
  [BASE, VARIANTES[variant], TAMANHO, className].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

/** <Button> comum. */
export function Botao({ variant, className, ...props } = {}, ...filhos) {
  return h('button', { class: classesBotao(variant, className), ...props }, ...filhos);
}

/** Link interno do app (equivale ao <Link> do TanStack Router). */
export function Link({ to, className = '', ...props }, ...filhos) {
  const ativo = location.pathname === to;
  return h('a', {
    class: [className, ativo ? 'active' : ''].filter(Boolean).join(' '),
    href: to,
    ...(ativo ? { 'data-status': 'active', 'aria-current': 'page' } : {}),
    ...props,
  }, ...filhos);
}

/** Endereço de uma seção ('' = início). */
export const rota = (secao) => (secao ? `/cuidado/${secao}` : '/');

/** Botão com cara de botão que leva a uma seção (componente "er" do original). */
export function BotaoSecao({ section, variant = 'default', className = '' }, ...filhos) {
  return Link({ to: rota(section), className: classesBotao(variant, className) }, ...filhos);
}

/** Botão que envolve um <a> comum (asChild com href externo ou âncora). */
export function BotaoA({ variant = 'default', className = '', ...props }, ...filhos) {
  return h('a', { class: classesBotao(variant, className), ...props }, ...filhos);
}

/* ---------- Componentes compartilhados ---------- */

export function Mascote(size = 'normal') {
  return h('span', { class: `mascot mascot-${size}` },
    h('img', { src: '/img/recare-mascot.webp', alt: 'Mascote do re:care, uma forma acolhedora de gota e chama', width: 816, height: 816 }),
    h('span', { class: 'mascot-eyes' }, h('i'), h('i')));
}

export function Cabecalho({ title, eyebrow, subtitle, back = '/' }) {
  return h('div', { class: 'page-heading' },
    Link({ to: back === '/' ? '/' : rota(back), className: classesBotao('ghost', 'back-button') }, Icone('arrow-left'), ' Voltar'),
    eyebrow && h('span', { class: 'eyebrow' }, eyebrow),
    h('h1', null, title),
    subtitle && h('p', null, subtitle));
}

export function Aviso(texto) {
  return h('div', { class: 'disclaimer' },
    Icone('shield-check', { size: 19 }),
    h('p', null, texto || 'Este recurso é educativo e demonstrativo. Não realiza diagnóstico e não substitui avaliação ou acompanhamento profissional.'));
}

/* ---------- Morph: aplica no DOM só o que mudou ---------- */

function mesmoNo(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false;
  if (a.nodeType === 1 && (a.dataset?.key ?? null) !== (b.dataset?.key ?? null)) return false;
  return true;
}

function sincronizarAtributos(de, para) {
  for (const { name } of [...de.attributes]) if (!para.hasAttribute(name)) de.removeAttribute(name);
  for (const { name, value } of [...para.attributes]) if (de.getAttribute(name) !== value) de.setAttribute(name, value);
  de.__h = para.__h;
  if (para.__valor !== undefined && de.value !== para.__valor) de.value = para.__valor;
  if (de.tagName === 'BUTTON' || de.tagName === 'INPUT') de.disabled = para.hasAttribute('disabled');
}

export function morph(atual, novo) {
  if (atual.nodeType === 3) { if (atual.nodeValue !== novo.nodeValue) atual.nodeValue = novo.nodeValue; return; }
  sincronizarAtributos(atual, novo);
  if (atual.tagName === 'TEXTAREA') return;
  const velhos = [...atual.childNodes];
  const novos = [...novo.childNodes];
  novos.forEach((n, i) => {
    const v = velhos[i];
    if (!v) atual.appendChild(n);
    else if (mesmoNo(v, n)) morph(v, n);
    else atual.replaceChild(n, v);
  });
  for (let i = novos.length; i < velhos.length; i++) velhos[i].remove();
}

/* ---------- Eventos delegados ---------- */

export function ligarEventos(raiz) {
  for (const tipo of ['click', 'submit', 'input']) {
    raiz.addEventListener(tipo, (e) => {
      for (let el = e.target; el && el !== raiz.parentNode; el = el.parentNode) {
        const fn = el.__h?.[tipo === 'input' ? 'change' : tipo];
        if (fn) { fn(e); return; }
      }
    });
  }
}
