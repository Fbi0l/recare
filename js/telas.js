// Telas do re:care. Cada função devolve a árvore da seção, com a mesma
// marcação e as mesmas classes do app original.
import { h, Icone, Botao, BotaoSecao, BotaoA, Link, classesBotao, Mascote, Cabecalho, Aviso } from './ui.js';
import { estado, local, set, aoSair, atualizar } from './estado.js';
import { TOPICOS, PERGUNTAS, NIVEIS, SONS, PRESENCA, SINAIS_AJUDA, RESPOSTAS_RAPIDAS, APRESENTACAO, PAUSAS } from './dados.js';
import { sintetizarSom } from './sons.js';
import { navegar } from './rotas.js';
import { telaInstalar } from './instalar.js';

const seta = () => Icone('arrow-right');

/* ---------------- Início ---------------- */

const ATALHOS = [
  { title: 'Entender o Burnout', copy: 'Informação também é cuidado.', icon: 'book-open', section: 'entender', tone: 'sage', tag: 'APRENDA' },
  { title: 'Meu check-in', copy: 'Um momento para perceber como está.', icon: 'heart', section: 'check-in', tone: 'peach', tag: 'PERCEBA' },
  { title: 'Mapa de Atenção', copy: 'Olhe para os sinais com acolhimento.', icon: 'chart-no-axes-combined', section: 'mapa', tone: 'blue', tag: 'OBSERVE' },
  { title: 'Pausa para mim', copy: 'Pequenas pausas também contam.', icon: 'wind', section: 'pausa', tone: 'sage', tag: 'RESPIRE' },
  { title: 'Falar com o re:care', copy: 'Informação e orientação, no seu tempo.', icon: 'message-circle', section: 'assistente', tone: 'lavender', tag: 'CONVERSE' },
  { title: 'Preciso de ajuda', copy: 'Pedir ajuda também é cuidado.', icon: 'life-buoy', section: 'ajuda', tone: 'peach', tag: 'ENCONTRE APOIO' },
];

export function telaInicio() {
  return h('div', { class: 'home-screen screen-enter' },
    h('div', { class: 'greeting' },
      h('span', { class: 'eyebrow' }, Icone('sun', { size: 15 }), ' UM RESPIRO NA SUA ROTINA'),
      h('h1', null, 'Como você está hoje?'),
      h('p', null, 'Antes de cuidar de todos, existe um espaço para você.')),
    h('section', { class: 'welcome-band' },
      h('div', { class: 'welcome-copy' },
        h('span', { class: 'tiny-label' }, 'CUIDADO QUE COMEÇA EM VOCÊ'),
        h('h2', null, 'Seu corpo ouve tudo', h('br'), 'o que sua mente diz.'),
        h('p', null, 'Você também merece atenção, escuta e uma pausa.'),
        BotaoSecao({ section: 'check-in' }, 'Fazer meu check-in ', seta()),
        h('span', { class: 'duration' }, Icone('clock-3', { size: 13 }), ' Cerca de 2 minutos · Sem diagnóstico')),
      h('div', { class: 'welcome-mascot' }, Mascote(), h('span', null, 'Um espaço para você também.')),
      h('span', { class: 'welcome-line' })),
    h('div', { class: 'section-title' },
      h('h2', null, 'O que você precisa agora?'),
      h('span', null, 'No seu tempo, do seu jeito.')),
    h('section', { class: 'feature-grid' },
      ATALHOS.map((a) => Link({ to: `/cuidado/${a.section}`, className: classesBotao('ghost', `feature-card tone-${a.tone}`) },
        h('div', { class: 'feature-top' },
          h('span', { class: 'feature-icon' }, Icone(a.icon)),
          Icone('arrow-up-right', { className: 'feature-arrow' })),
        h('span', { class: 'tiny-label' }, a.tag),
        h('h3', null, a.title),
        h('p', null, a.copy),
        a.section === 'mapa' && estado.result !== null && h('span', { class: 'feature-result' }, 'Seu check-in está disponível')))),
    h('section', { class: 'daily-section' },
      h('div', { class: 'section-title' },
        h('h2', null, 'Pequenos cuidados, grandes respiros'),
        BotaoSecao({ section: 'pausa', variant: 'link' }, 'Ver todas as pausas ', seta())),
      h('div', { class: 'daily-grid' },
        Link({ to: '/cuidado/sons', className: 'sound-preview' },
          h('img', { src: '/img/pause.jpg', alt: 'Água e eucalipto à luz da manhã, um convite à pausa', width: 1536, height: 1024, loading: 'lazy' }),
          h('div', { class: 'sound-preview-copy' },
            h('span', null, Icone('headphones', { size: 15 }), ' SUA PAUSA SONORA'),
            h('h3', null, 'Dê um descanso', h('br'), 'aos seus pensamentos.'),
            h('p', null, 'Escolha um som. Encontre seu momento.'),
            h('span', { class: 'round-arrow' }, Icone('arrow-up-right')))),
        h('div', { class: 'victories-preview' },
          h('span', { class: 'small-icon' }, Icone('sparkles')),
          h('span', { class: 'tiny-label' }, 'RECONHEÇA SEU DIA'),
          h('h3', null, 'Minhas 3 vitórias de hoje'),
          h('p', null, 'Não precisa ser algo grande.', h('br'), 'Os pequenos momentos também contam.'),
          BotaoSecao({ section: 'vitorias', variant: 'outline' }, 'Registrar minhas vitórias ', seta())))),
    h('div', { class: 'closing-note' },
      h('span', { class: 'line' }), Icone('heart', { size: 15 }),
      h('p', null, 'Cuidar de si também faz parte do cuidado.'),
      h('span', { class: 'line' })));
}

/* ---------------- Check-in ---------------- */

function checkin() {
  const L = local;
  L.i ??= Math.min(estado.answers.length, 6);
  L.feito ??= false;
  const e = estado.answers;
  const i = L.i;
  const p = PERGUNTAS[i] ?? PERGUNTAS[0];

  function avancar() {
    if (e[i] === undefined) return;
    if (i < 6) set(L, { i: i + 1 });
    else {
      const media = e.reduce((s, v, n) => s + (PERGUNTAS[n]?.reverse ? 4 - v : v), 0) / 7;
      estado.result = media < 1.4 ? 0 : media < 2.7 ? 1 : 2;
      set(L, { feito: true });
    }
  }

  if (L.feito && estado.result !== null) {
    const n = estado.result;
    return h('div', { class: 'screen-enter' },
      Cabecalho({ title: 'Um momento para olhar para você' }),
      h('div', { class: 'result-panel' },
        Mascote('medium'),
        h('span', { class: 'eyebrow' }, 'CHECK-IN CONCLUÍDO'),
        h('h2', null, n === 0 ? 'Suas respostas indicam um momento de menor atenção.' : 'Suas respostas indicam sinais que merecem atenção.'),
        h('p', null, (NIVEIS[n] ?? NIVEIS[0]).text),
        BotaoSecao({ section: 'mapa' }, 'Ver meu Mapa de Atenção ', seta()),
        BotaoSecao({ section: 'pausa', variant: 'outline' }, 'Fazer uma pausa')),
      Aviso('Este resultado é apenas uma referência para reflexão e não substitui avaliação profissional. A classificação utiliza uma regra ilustrativa, não uma escala clínica validada.'));
  }

  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Meu check-in', eyebrow: 'PERCEBA COMO VOCÊ ESTÁ', subtitle: 'Um breve momento de escuta. Não existem respostas certas ou erradas.' }),
    h('div', { class: 'checkin-panel' },
      h('div', { class: 'progress-caption' },
        h('span', null, 'Pergunta ', i + 1, ' de 7'),
        h('span', null, 'Cerca de 2 minutos')),
      h('div', { class: 'step-progress' }, PERGUNTAS.map((_, t) => h('span', { class: t <= i ? 'filled' : '' }))),
      h('span', { class: 'checkin-heart' }, Icone('heart')),
      h('h2', null, p.title),
      h('p', null, 'Pense em como você tem se sentido nos últimos dias.'),
      h('div', { class: 'answer-grid' },
        p.labels.map((rotulo, r) => Botao({
          variant: e[i] === r ? 'default' : 'outline',
          className: 'answer-option',
          onClick: () => { const n = [...e]; n[i] = r; estado.answers = n; atualizar(); },
        }, h('span', null, r + 1), rotulo, e[i] === r && Icone('check', { size: 16 })))),
      h('div', { class: 'checkin-actions' },
        Botao({ variant: 'ghost', disabled: i === 0, onClick: () => set(L, { i: i - 1 }) }, Icone('arrow-left'), ' Anterior'),
        Botao({ disabled: e[i] === undefined, onClick: avancar }, i === 6 ? 'Concluir check-in' : 'Continuar', ' ', seta())),
      BotaoSecao({ section: 'pausa', variant: 'ghost' }, 'Interromper e fazer uma pausa')),
    Aviso('Suas respostas servem apenas para indicar sinais que merecem atenção. Você pode interromper e retomar durante esta sessão.'));
}

/* ---------------- Mapa de Atenção ---------------- */

function mapa() {
  const e = estado.result;
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Mapa de Atenção', eyebrow: 'OBSERVE, SEM JULGAMENTO', subtitle: 'Uma referência para refletir sobre o seu momento.' }),
    e === null
      ? h('div', { class: 'empty-state' },
        Mascote('medium'),
        h('h2', null, 'Como está o seu momento?'),
        h('p', null, 'Faça um check-in para visualizar os sinais das suas respostas.'),
        BotaoSecao({ section: 'check-in' }, 'Fazer um check-in ', seta()))
      : h('div', { class: 'attention-summary' },
        h('span', { class: `attention-marker level-${e}` }),
        h('span', { class: 'eyebrow' }, 'SEU ÚLTIMO CHECK-IN DESTA SESSÃO'),
        h('h2', null, (NIVEIS[e] ?? NIVEIS[0]).title),
        h('p', null, (NIVEIS[e] ?? NIVEIS[0]).text)),
    h('div', { class: 'attention-levels' },
      NIVEIS.map((t, n) => h('div', { class: `attention-level level-${n} ${e === n ? 'selected' : ''}` },
        h('span', { class: 'level-number' }, '0', n + 1),
        h('div', null,
          h('h3', null, t.title, ' ', e === n && Icone('check', { size: 18 })),
          h('p', null, t.text))))),
    Aviso('O Mapa de Atenção não realiza diagnóstico. Os níveis são ilustrativos, sem validade clínica, e não representam a gravidade de uma condição de saúde.'),
    h('div', { class: 'action-row' },
      BotaoSecao({ section: 'ajuda' }, 'Encontrar apoio ', seta()),
      BotaoSecao({ section: 'pausa', variant: 'outline' }, 'Pausa para mim'),
      e !== null && Botao({ variant: 'ghost', onClick: () => { estado.answers = []; estado.result = null; atualizar(); } }, Icone('rotate-ccw'), ' Limpar resultado')));
}

/* ---------------- Entender o Burnout ---------------- */

function entender() {
  const L = local;
  L.topico ??= null;
  const e = L.topico;
  const t = TOPICOS[e] ?? TOPICOS[0];
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Entender o Burnout', eyebrow: 'INFORMAÇÃO TAMBÉM É CUIDADO', subtitle: 'Conhecimento para olhar com mais atenção para você e para o trabalho.' }),
    e === null
      ? h('div', { class: 'topic-list' },
        TOPICOS.map((tp, n) => Botao({ variant: 'outline', className: 'topic-row', onClick: () => set(L, { topico: n }) },
          h('span', { class: 'topic-number' }, '0', n + 1),
          // Correção de acessibilidade: título dentro de botão vira texto com o mesmo estilo.
          h('span', null, h('span', { class: 'topic-title' }, tp.title), h('p', null, tp.subtitle)),
          Icone('chevron-right'))))
      : h('article', { class: 'education-article' },
        Botao({ variant: 'ghost', onClick: () => set(L, { topico: null }) }, '← Todos os tópicos'),
        h('span', { class: 'article-icon' }, Icone('book-open')),
        h('span', { class: 'eyebrow' }, 'LEITURA BREVE · EDUCAÇÃO EM SAÚDE'),
        h('h2', null, t.title),
        h('p', null, t.text),
        h('ul', null, t.bullets.map((b) => h('li', null, Icone('check'), b))),
        h('div', { class: 'action-row' },
          e < 6 && Botao({ onClick: () => set(L, { topico: e + 1 }) }, 'Próximo tópico ', seta()),
          BotaoSecao({ section: 'ajuda', variant: 'outline' }, 'Quando procurar ajuda?')),
        h('p', { class: 'source-note' }, 'Referência educativa: Organização Mundial da Saúde, CID-11, fenômeno ocupacional Burnout (QD85). Este resumo não substitui avaliação profissional.')),
    Aviso());
}

/* ---------------- Preciso de ajuda ---------------- */

function ajuda() {
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Você não precisa passar por isso sozinho(a).', eyebrow: 'PRECISO DE AJUDA', subtitle: 'Não é necessário esperar chegar ao limite para buscar apoio profissional.' }),
    h('div', { class: 'support-banner' }, Icone('heart'), h('h2', null, 'Pedir ajuda também é uma forma de cuidado.')),
    h('section', { class: 'content-section' },
      h('h2', null, 'Quando procurar apoio profissional?'),
      h('p', null, 'Se os sinais persistem, afetam sua rotina ou geram preocupação, considere conversar com um profissional.'),
      h('div', { class: 'signs-grid' }, SINAIS_AJUDA.map((s) => h('div', { class: 'help-sign' }, h('span'), h('p', null, s))))),
    h('div', { class: 'urgent-note' },
      Icone('life-buoy'),
      h('div', null,
        h('h3', null, 'Se houver risco imediato à sua segurança'),
        h('p', null, 'Procure um serviço de urgência ou ligue para o SAMU — 192. Se possível, fique com uma pessoa de confiança. O CVV oferece apoio emocional, mas não substitui atendimento de emergência.'))),
    h('section', { class: 'content-section', id: 'recursos' },
      h('h2', null, 'Recursos de apoio no Brasil'),
      h('div', { class: 'resource-grid' },
        h('div', { class: 'resource-card' },
          h('span', { class: 'eyebrow' }, 'REDE PÚBLICA'), h('h3', null, 'CAPS'),
          h('p', null, 'Serviços da Rede de Atenção Psicossocial para atendimento em saúde mental. Consulte a unidade de saúde ou a Secretaria de Saúde da sua cidade.'),
          BotaoA({ variant: 'outline', href: 'https://www.gov.br/saude/pt-br/composicao/saes/desmad/raps/caps', target: '_blank', rel: 'noreferrer' }, 'Conhecer os CAPS ', Icone('external-link'))),
        h('div', { class: 'resource-card' },
          h('span', { class: 'eyebrow' }, 'APOIO EMOCIONAL'), h('h3', null, 'CVV — 188'),
          h('p', null, 'Apoio emocional e prevenção do suicídio. Atendimento gratuito, 24 horas, pelo telefone 188.'),
          BotaoA({ variant: 'outline', href: 'tel:188' }, Icone('phone'), ' Ligar para 188'),
          h('a', { class: 'text-link', href: 'https://cvv.org.br', target: '_blank', rel: 'noreferrer' }, 'Acessar o CVV ', Icone('external-link', { size: 14 }))),
        h('div', { class: 'resource-card' },
          h('span', { class: 'eyebrow' }, 'URGÊNCIA E EMERGÊNCIA'), h('h3', null, 'SAMU — 192'),
          h('p', null, 'Atendimento de urgência e emergência. Em risco imediato, ligue 192 ou procure o pronto atendimento.'),
          BotaoA({ href: 'tel:192' }, Icone('phone'), ' Ligar para 192')),
        h('div', { class: 'resource-card' },
          h('span', { class: 'eyebrow' }, 'ACOMPANHAMENTO'), h('h3', null, 'Psicólogo ou psiquiatra'),
          h('p', null, 'Profissionais que podem realizar avaliação e acompanhamento. A UBS pode orientar sobre acesso à rede pública.')),
        h('div', { class: 'resource-card' },
          h('span', { class: 'eyebrow' }, 'AMBIENTE DE TRABALHO'), h('h3', null, 'Saúde ocupacional / RH'),
          h('p', null, 'Recursos que podem auxiliar em questões relacionadas ao ambiente e às condições de trabalho. Verifique a política de confidencialidade do serviço.')))),
    h('div', { class: 'action-row' },
      BotaoA({ href: '#recursos' }, 'Encontrar apoio profissional ', seta()),
      BotaoSecao({ section: 'check-in', variant: 'outline' }, 'Fazer um check-in'),
      BotaoSecao({ section: 'pausa', variant: 'ghost' }, 'Voltar para as estratégias de cuidado')),
    Aviso('O re:care oferece informações educativas e orientações gerais. Ele não realiza diagnóstico e não substitui avaliação ou acompanhamento profissional.'));
}

/* ---------------- Privacidade / Limites ---------------- */

const POLITICA_LIMITES = [
  ['Não realiza diagnóstico', 'As respostas do check-in servem apenas para indicar sinais que merecem atenção. A regra demonstrativa não é validada clinicamente.'],
  ['Não substitui profissionais', 'Não substitui psicólogo, psiquiatra, médico, enfermeiro ou outros profissionais, nem avaliação ou acompanhamento profissional.'],
  ['Não prescreve tratamentos', 'Não recomenda medicamentos ou tratamentos individualizados, nem faz promessas terapêuticas.'],
  ['Você pode interromper', 'Qualquer atividade pode ser encerrada. Não existem metas obrigatórias.'],
  ['Assistente automatizado', 'O re:care usa respostas previamente definidas. Não realiza psicoterapia ou interpretações clínicas.'],
  ['As condições de trabalho importam', 'O autocuidado não é uma solução isolada para fatores ocupacionais. Apoio institucional e mudanças organizacionais também são importantes.'],
];
const POLITICA_PRIVACIDADE = [
  ['Coleta mínima de dados', 'Não pedimos nome, e-mail, vínculo empregatício ou identificação desnecessária.'],
  ['Transparência e proteção', 'Este protótipo mantém seus registros apenas na memória desta sessão. Não há envio a servidor. Ao recarregar ou fechar a página, os registros são apagados. Não é uma solução clínica de armazenamento.'],
  ['Controle do usuário', 'Você pode revisar seus registros durante a sessão e apagar o resultado do check-in no Mapa de Atenção.'],
  ['Sem compartilhamento com empregadores', 'Não há compartilhamento automático de respostas ou registros com o empregador.'],
  ['Assistente opcional', 'Você pode acessar todos os conteúdos sem conversar com o assistente.'],
  ['Lembretes opcionais', 'Os controles de lembrete são demonstrativos. Não enviam notificações reais e ficam desligados por padrão.'],
];

function privacidade(limites = false) {
  const e = limites;
  return h('div', { class: 'screen-enter' },
    Cabecalho({
      title: e ? 'Um cuidado com limites claros.' : 'Suas informações são pessoais.',
      eyebrow: e ? 'LIMITES E PRIVACIDADE' : 'PRIVACIDADE',
      subtitle: e ? 'O re:care é uma ferramenta educativa e de autocuidado.' : 'Você deve ter clareza e controle sobre sua experiência.',
    }),
    h('div', { class: 'privacy-intro' },
      Icone('shield-check'),
      h('h2', null, e ? 'Informação e autocuidado. Sem substituir profissionais.' : 'Seu espaço. Suas escolhas.'),
      h('p', null, 'Suas informações são pessoais. O re:care deve coletar apenas os dados necessários para sua experiência.')),
    h('div', { class: 'policy-list' },
      (e ? POLITICA_LIMITES : POLITICA_PRIVACIDADE).map(([t, c]) => h('div', null, Icone('check'), h('div', null, h('h3', null, t), h('p', null, c))))),
    e
      // Correção: "Entendi" volta para a tela anterior em vez de reiniciar a apresentação.
      ? h('a', { class: classesBotao('default'), href: '/cuidado/boasvindas', onClick: voltarOuApresentacao }, 'Entendi', ' ', seta())
      : BotaoSecao({ section: 'configuracoes' }, 'Voltar às configurações', ' ', seta()),
    // Correção: navega sem recarregar (antes apagava os registros da sessão).
    e && BotaoSecao({ section: '', variant: 'outline', className: 'ml-3' }, 'Ir para o início'));
}

/* ---------------- Configurações ---------------- */

function configuracoes() {
  const opcoes = [
    { title: 'Notificações', copy: 'Controle demonstrativo. Não envia notificações.', icon: 'bell', key: 'notifications' },
    { title: 'Lembrete opcional à noite', copy: '“O que deu certo no seu dia hoje? Vamos registrar?”', icon: 'heart', key: 'reminders' },
    { title: 'Texto ampliado', copy: 'Mais conforto para a leitura.', icon: 'type', key: 'largeText' },
  ];
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Do seu jeito', eyebrow: 'CONFIGURAÇÕES', subtitle: 'Escolha o que faz sentido para o seu momento.' }),
    h('div', { class: 'settings-group' },
      h('h2', null, 'Preferências de demonstração'),
      opcoes.map((o) => h('div', { class: 'setting-row' },
        Icone(o.icon),
        h('div', null, h('h3', null, o.title), h('p', null, o.copy)),
        Botao({
          variant: 'ghost', className: `toggle ${estado[o.key] ? 'on' : ''}`, role: 'switch',
          'aria-checked': estado[o.key], 'aria-label': o.title,
          onClick: () => { estado[o.key] = !estado[o.key]; atualizar(); },
        }, h('span'))))),
    // Novo no clone: atalho para instalar o app (PWA).
    h('div', { class: 'settings-group' },
      h('h2', null, 'Aplicativo'),
      BotaoSecao({ section: 'instalar', variant: 'ghost', className: 'setting-link' }, Icone('download'), 'Instalar no celular ou computador', Icone('chevron-right'))),
    h('div', { class: 'settings-group' },
      h('h2', null, 'Seu cuidado, com transparência'),
      [['privacidade', 'Privacidade', 'shield-check'], ['limites', 'Limites do assistente', 'message-circle'], ['sobre', 'Informações sobre o re:care', 'info'], ['boasvindas', 'Rever apresentação', 'heart']]
        .map(([s, t, i]) => BotaoSecao({ section: s, variant: 'ghost', className: 'setting-link' }, Icone(i), t, Icone('chevron-right')))),
    h('p', { class: 'category-note' }, 'Acessibilidade: navegação por teclado, botões com rótulos, texto ampliável e animações que respeitam a preferência de movimento reduzido.'),
    BotaoSecao({ section: 'final', variant: 'outline' }, 'Encerrar meu momento ', Icone('heart')));
}

/* ---------------- Sobre ---------------- */

function sobre() {
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 're:care', eyebrow: 'PROPOSTA ACADÊMICA' }),
    h('div', { class: 'about-panel' },
      Mascote(),
      h('h2', null, 'Um espaço para você também.'),
      h('p', null, 'Protótipo acadêmico e demonstrativo de educação em saúde mental, percepção pessoal, autocuidado e orientação para busca de apoio, pensado para profissionais de enfermagem.'),
      h('p', null, 'Não é um aplicativo clínico funcional. Não realiza diagnóstico nem substitui profissionais. Check-in, sons, registros e preferências são recursos de demonstração.'),
      BotaoSecao({ section: 'limites', variant: 'outline' }, 'Conhecer os limites ', seta())));
}

/* ---------------- Boas-vindas ---------------- */

// Correção: o aviso de "apresentação vista" fica no aparelho (localStorage), e não só na aba;
// assim o app instalado não repete a apresentação toda vez que é aberto.
export function boasVindasVista() {
  try { return window.localStorage.getItem('recare-welcome-seen') === 'yes'; } catch { return false; }
}

export function marcarBoasVindasVista() {
  try { window.localStorage.setItem('recare-welcome-seen', 'yes'); } catch { /* ignora */ }
}

function voltarOuApresentacao(ev) {
  ev.preventDefault();
  if (history.state?.n > 0) history.back();
  else navegar(boasVindasVista() ? '/' : '/cuidado/boasvindas');
}

function boasVindas() {
  const L = local;
  if (L.passo === undefined) {
    L.passo = -1; L.limites = false;
    const t = setTimeout(() => set(L, { passo: 0 }), 2200);
    aoSair(() => clearTimeout(t));
  }
  const t = L.passo;

  if (t < 0) {
    return h('div', { class: 'intro-screen splash screen-enter' },
      Mascote(),
      h('h1', { class: 'splash-brand' }, 're', h('span', null, ':'), 'care'),
      h('h2', null, 'Seu corpo ouve tudo o que sua mente diz.'),
      h('p', null, 'Um espaço para você também.'),
      h('span', { class: 'academic-label' }, 'Protótipo acadêmico · Não clínico'),
      Botao({ variant: 'ghost', onClick: () => set(L, { passo: 0 }) }, 'Continuar ', seta()));
  }

  if (L.limites) {
    return h('div', { class: 'intro-screen screen-enter' },
      h('span', { class: 'intro-icon' }, Icone('shield-check')),
      h('span', { class: 'eyebrow' }, 'ANTES DE COMEÇAR'),
      h('h1', null, 'O re:care é uma ferramenta educativa e de autocuidado.'),
      h('ul', { class: 'intro-limits' },
        h('li', null, 'Não realiza diagnóstico, não prescreve tratamentos e não substitui avaliação ou acompanhamento por profissionais.'),
        h('li', null, 'As respostas do check-in são referências demonstrativas, não uma avaliação clínica.'),
        h('li', null, 'O assistente é automatizado e usa respostas previamente definidas.'),
        h('li', null, 'Você pode interromper qualquer atividade. As condições de trabalho também exigem atenção e apoio institucional.'),
        h('li', null, 'Suas informações são pessoais. O re:care deve coletar apenas os dados necessários para sua experiência.'),
        h('li', null, 'Neste protótipo, registros ficam apenas nesta sessão e são apagados ao recarregar a página.')),
      Botao({ onClick: () => { marcarBoasVindasVista(); navegar('/'); } }, 'Entendi ', seta()),
      BotaoSecao({ section: 'limites', variant: 'ghost' }, 'Ler todos os limites'));
  }

  const o = APRESENTACAO[t] ?? APRESENTACAO[0];
  return h('div', { class: 'intro-screen screen-enter', key: `passo-${t}` },
    h('span', { class: 'eyebrow' }, 'RE:CARE · UM ESPAÇO PARA VOCÊ'),
    Mascote('medium'),
    h('div', { class: 'onboarding-dots' }, APRESENTACAO.map((_, n) => h('span', { class: t === n ? 'active' : '' }))),
    h('h1', null, o.title),
    h('h2', null, o.line),
    h('p', null, o.copy),
    Botao({ onClick: () => (t < 3 ? set(L, { passo: t + 1 }) : set(L, { limites: true })) }, 'Continuar ', seta()),
    Botao({ variant: 'ghost', onClick: () => set(L, { limites: true }) }, 'Pular'),
    h('span', { class: 'intro-academic' }, 'Proposta acadêmica · Educação e autocuidado'));
}

/* ---------------- Encerramento ---------------- */

function final() {
  return h('div', { class: 'intro-screen farewell screen-enter' },
    Mascote(),
    h('span', { class: 'eyebrow' }, 'NO SEU TEMPO'),
    h('h1', null, 'Cuidar de si também faz parte do cuidado.'),
    h('span', { class: 'splash-brand' }, 're', h('span', null, ':'), 'care'),
    h('p', null, 'Seu corpo ouve tudo o que sua mente diz.'),
    // Correção: navega sem recarregar (antes apagava os registros da sessão).
    BotaoSecao({ section: '', variant: 'outline' }, 'Voltar ao meu espaço ', seta()));
}

/* ---------------- Pausa ---------------- */

function pausa() {
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Pausa para mim', eyebrow: 'PEQUENAS PAUSAS TAMBÉM CONTAM', subtitle: 'Um espaço para respirar, sentir e simplesmente estar.' }),
    h('div', { class: 'pause-grid' },
      PAUSAS.map(([s, t, c, i, tom]) => BotaoSecao({ section: s, variant: 'ghost', className: `pause-card tone-${tom}` },
        h('span', { class: 'feature-icon' }, Icone(i)),
        h('h2', null, t),
        h('p', null, c),
        h('span', { class: 'pause-action' }, 'Reservar um momento ', seta())))),
    Aviso('Escolha o que for confortável. Você pode interromper qualquer atividade. Esses recursos são complementares de pausa, não tratamentos.'));
}

/* ---------------- Respiração guiada ---------------- */

function respiracao() {
  const L = local;
  L.rodando ??= false;
  L.n ??= 0;
  if (L.timer === undefined) { L.timer = null; aoSair(() => clearInterval(L.timer)); }
  const { rodando: e, n } = L;

  function alternar() {
    if (n === 60) L.n = 0;
    L.rodando = !e;
    clearInterval(L.timer);
    if (L.rodando) {
      L.timer = setInterval(() => {
        if (L.n >= 59) { L.rodando = false; L.n = 60; clearInterval(L.timer); } else L.n += 1;
        atualizar();
      }, 1000);
    }
    atualizar();
  }

  const fase = n % 10 < 4 ? 'Inspire suavemente' : 'Expire devagar';
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Um minuto só seu', eyebrow: 'RESPIRAÇÃO GUIADA', subtitle: 'Respire sem forçar. Acompanhe apenas se for confortável para você.', back: 'pausa' }),
    h('div', { class: 'breathing-panel' },
      h('div', { class: `breath-visual ${e ? 'running' : ''}` }, Icone('wind'), h('span', null, n === 60 ? 'Sua pausa' : e ? fase : 'No seu ritmo')),
      h('h2', null, n === 60 ? 'Obrigado por reservar esse momento.' : e ? fase : 'Permita-se uma pausa.'),
      h('p', null, n === 60 ? 'Você pode continuar no seu tempo.' : 'Não precisa prender a respiração. Se sentir desconforto, pare.'),
      h('div', { class: 'timer' }, String(Math.floor((60 - n) / 60)).padStart(2, '0'), ':', String((60 - n) % 60).padStart(2, '0')),
      Botao({ onClick: alternar }, e ? Icone('pause') : Icone('play'), e ? 'Pausar' : n === 60 ? 'Fazer novamente' : 'Iniciar respiração'),
      BotaoSecao({ section: 'pausa', variant: 'ghost' }, 'Encerrar a atividade')),
    Aviso('Orientação de respiração para uma pausa, não para manejo de crises ou tratamento. Adapte o ritmo às suas necessidades.'));
}

/* ---------------- Âncora de Presença 5-4-3-2-1 ---------------- */

function presenca() {
  const L = local;
  L.passo ??= 0;
  const e = L.passo;
  const fim = e === 5;
  const r = PRESENCA[Math.min(e, 4)] ?? PRESENCA[0];
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Volte para o momento presente.', eyebrow: 'ÂNCORA DE PRESENÇA 5-4-3-2-1', back: 'pausa' }),
    h('div', { class: 'grounding-panel' },
      h('div', { class: 'grounding-steps' },
        PRESENCA.map(([n, s], i) => Botao({ variant: e === i ? 'default' : 'outline', onClick: () => set(L, { passo: i }), 'aria-label': `Etapa ${n}: ${s}` }, n))),
      h('span', { class: 'grounding-number' }, fim ? Icone('check', { size: 58 }) : r[0]),
      h('h2', null, fim ? 'Você está aqui, no presente.' : r[1]),
      h('p', null, fim ? 'Permita-se ficar alguns instantes neste momento.' : r[2]),
      fim
        ? h('div', { class: 'action-row' },
          BotaoSecao({ section: 'pausa', variant: 'outline' }, 'Fechar'),
          BotaoSecao({ section: 'respiracao' }, 'Fazer 1 minuto de respiração ', Icone('wind')))
        : Botao({ onClick: () => set(L, { passo: e + 1 }) }, e === 4 ? 'Concluir' : 'Continuar', seta())),
    Aviso('Um exercício de presença, não um tratamento ou intervenção para situações de crise. Você pode adaptar ou pular qualquer sentido.'));
}

/* ---------------- Alongamento / Pausa consciente ---------------- */

function momentoGuiado(alongamento) {
  const L = local;
  L.t ??= 0;
  const t = L.t;
  const passos = alongamento
    ? ['Se for seguro, acomode-se em uma posição confortável. Relaxe os ombros.', 'Movimente os ombros lentamente para trás, sem forçar.', 'Alongue braços e mãos com suavidade, respeitando seus limites.', 'Volte à posição confortável. Perceba como seu corpo está.']
    : ['Interrompa a atividade por alguns instantes, se for possível e seguro.', 'Sinta o apoio dos seus pés no chão e perceba a posição dos ombros.', 'Observe sua respiração, sem tentar mudar nada.', 'Retome no seu tempo. Uma pequena pausa também conta.'];
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: alongamento ? 'Alongamento leve' : 'Pausa consciente', back: 'pausa', subtitle: 'Sem pressa, sem cobrança.' }),
    h('div', { class: 'grounding-panel' },
      h('span', { class: 'large-pause-icon' }, Icone(alongamento ? 'person-standing' : 'leaf')),
      h('span', { class: 'eyebrow' }, 'MOMENTO ', t + 1, ' DE 4'),
      h('h2', null, passos[t]),
      h('p', null, alongamento ? 'Interrompa se houver dor, tontura ou desconforto. Evite movimentos que não sejam adequados para você.' : 'Você pode encerrar a atividade a qualquer momento.'),
      t < 3
        ? Botao({ onClick: () => set(L, { t: t + 1 }) }, 'Continuar ', seta())
        : BotaoSecao({ section: 'pausa' }, 'Concluir ', Icone('check')),
      BotaoSecao({ section: 'pausa', variant: 'ghost' }, 'Interromper')),
    Aviso());
}

/* ---------------- Sons de relaxamento ---------------- */

function sons() {
  const L = local;
  if (L.cat === undefined) {
    Object.assign(L, { cat: 0, sel: null, tocando: false, pos: 0, vol: 35, repetir: false, erro: '', ctx: null, fonte: null, ganho: null, buffer: null, inicio: 0, em: 0, timer: null });
    aoSair(() => { pararFonte(true); L.ctx?.close(); });
  }

  function pararFonte(silencioso) {
    if (L.fonte) { L.fonte.onended = null; L.fonte.stop(); L.fonte = null; }
    clearInterval(L.timer);
    L.tocando = false;
    if (!silencioso) atualizar();
  }

  async function tocar(desde = L.inicio) {
    if (!L.sel) return;
    try {
      const ctx = L.ctx || new AudioContext();
      L.ctx = ctx;
      await ctx.resume();
      if (!L.buffer) {
        // Correção: avisa enquanto o som é gerado (pode levar um instante no celular).
        set(L, { preparando: true });
        await new Promise((r) => setTimeout(r, 60));
        L.buffer = sintetizarSom(ctx, L.sel.category, L.sel.name);
        L.preparando = false;
      }
      const fonte = ctx.createBufferSource();
      const ganho = ctx.createGain();
      fonte.buffer = L.buffer; fonte.loop = L.repetir; ganho.gain.value = L.vol / 100;
      fonte.connect(ganho); ganho.connect(ctx.destination);
      L.ganho = ganho; L.fonte = fonte;
      L.inicio = desde >= 60 ? 0 : desde;
      L.em = ctx.currentTime;
      fonte.onended = () => { if (!fonte.loop) { clearInterval(L.timer); set(L, { tocando: false, pos: 60 }); L.inicio = 0; } };
      fonte.start(0, L.inicio);
      clearInterval(L.timer);
      L.timer = setInterval(() => set(L, { pos: (L.inicio + ctx.currentTime - L.em) % 60 }), 200);
      set(L, { tocando: true, erro: '' });
    } catch {
      set(L, { preparando: false, erro: 'Não foi possível iniciar o áudio. Tente novamente.' });
    }
  }

  function alternar() {
    if (L.tocando) {
      if (L.ctx) L.inicio = (L.inicio + L.ctx.currentTime - L.em) % 60;
      pararFonte();
    } else tocar();
  }

  function escolher(nome, categoria) {
    pararFonte(); L.buffer = null; L.inicio = 0;
    set(L, { pos: 0, sel: { name: nome, category: categoria } });
  }

  function buscar(v) {
    const estava = L.tocando;
    pararFonte(); L.inicio = v; set(L, { pos: v });
    if (estava) tocar(v);
  }

  const n = L.sel;
  const categoria = SONS[L.cat] ?? SONS[0];
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Sons de relaxamento', eyebrow: 'UMA PAUSA SENSORIAL', subtitle: 'Escolha o som para sua pausa.', back: 'pausa' }),
    n ? h('div', { class: 'audio-player' },
      Botao({ variant: 'ghost', onClick: () => { pararFonte(); set(L, { sel: null }); } }, Icone('arrow-left'), ' Voltar à biblioteca'),
      h('span', { class: 'audio-art' }, Icone('headphones')),
      h('span', { class: 'eyebrow' }, (SONS[n.category] ?? SONS[0]).title),
      h('h2', null, n.name),
      h('p', null, 'Faixa sintetizada demonstrativa · 1 minuto'),
      h('div', { class: `audio-wave ${L.tocando ? 'playing' : ''}` }, Array.from({ length: 25 }, () => h('span'))),
      h('label', { class: 'sr-only', htmlFor: 'audio-progress' }, 'Progresso do áudio'),
      h('input', { id: 'audio-progress', type: 'range', min: 0, max: 60, step: 0.1, value: L.pos, onChange: (ev) => buscar(Number(ev.target.value)) }),
      h('div', { class: 'audio-time' }, h('span', null, '0:', String(Math.floor(L.pos)).padStart(2, '0')), h('span', null, '1:00')),
      h('div', { class: 'player-controls' },
        Botao({
          variant: L.repetir ? 'secondary' : 'ghost', 'aria-label': 'Repetir áudio', 'aria-pressed': L.repetir, title: 'Repetir',
          onClick: () => { L.repetir = !L.repetir; if (L.fonte) L.fonte.loop = L.repetir; atualizar(); },
        }, Icone('repeat')),
        Botao({ className: 'play-button', onClick: alternar, disabled: !!L.preparando, 'aria-busy': L.preparando ? 'true' : undefined, 'aria-label': L.preparando ? 'Preparando o som' : L.tocando ? 'Pausar áudio' : 'Reproduzir áudio' }, L.tocando ? Icone('pause') : Icone('play')),
        h('div', { class: 'volume-control' },
          Icone('volume-2'),
          h('label', { class: 'sr-only', htmlFor: 'volume' }, 'Volume'),
          h('input', {
            id: 'volume', type: 'range', min: 0, max: 100, value: L.vol,
            onChange: (ev) => { L.vol = Number(ev.target.value); if (L.ganho && L.ctx) L.ganho.gain.setTargetAtTime(L.vol / 100, L.ctx.currentTime, 0.1); atualizar(); },
          }))),
      L.preparando && h('p', { class: 'player-note', role: 'status' }, 'Preparando o som…'),
      L.erro && h('p', { role: 'alert' }, L.erro),
      h('p', { class: 'player-note' }, 'Use por alguns minutos, pelo tempo que for confortável para você.')) : null,
    h('div', { class: 'sound-tabs', role: 'group', 'aria-label': 'Categorias de áudio' },
      SONS.map((c, r) => Botao({ variant: r === L.cat ? 'default' : 'outline', onClick: () => set(L, { cat: r }) }, c.title))),
    h('p', { class: 'category-note' }, categoria.note),
    h('div', { class: 'sound-list' },
      categoria.sounds.map((t) => Botao({ className: `sound-row ${n?.name === t ? 'selected' : ''}`, variant: 'outline', onClick: () => escolher(t, L.cat) },
        h('span', { class: 'sound-icon' }, Icone('headphones')),
        h('span', null, h('strong', null, t), h('small', null, 'Faixa demonstrativa · 1 min')),
        Icone('play')))),
    Aviso('Recurso complementar de relaxamento e pausa, não tratamento psicológico ou médico. A reprodução começa somente ao tocar em Play.'));
}

/* ---------------- Minhas 3 Vitórias ---------------- */

function vitorias() {
  const L = local;
  L.concluido ??= false;
  const e = estado.victories;
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Minhas 3 Vitórias de Hoje', eyebrow: 'OS PEQUENOS MOMENTOS TAMBÉM CONTAM', subtitle: 'Não precisa ser algo grande. O café estava bom? Um colega agradeceu? Isso conta!' }),
    L.concluido
      ? h('div', { class: 'celebration-panel' },
        h('div', { class: 'gentle-confetti' }, Array.from({ length: 12 }, () => h('i'))),
        Icone('sparkles', { size: 40 }),
        h('h2', null, 'Obrigado por reconhecer o seu esforço hoje. Descanse um pouco.'),
        h('p', null, 'Seus registros ficam apenas nesta sessão.'),
        BotaoSecao({ section: 'final' }, 'Concluir meu momento ', seta()),
        Botao({ variant: 'ghost', onClick: () => set(L, { concluido: false }) }, 'Revisar minhas vitórias'))
      : h('form', { class: 'victories-form', onSubmit: (ev) => { ev.preventDefault(); set(L, { concluido: true }); } },
        e.map((v, r) => h('label', { class: 'victory-field' },
          h('span', { class: 'field-number' }, '0', r + 1),
          h('span', null,
            h('strong', null, ['Um pequeno momento bom', 'Algo que você reconhece', 'Mais uma coisa que conta'][r]),
            h('textarea', {
              maxLength: 140, value: v,
              placeholder: ['Talvez uma conversa acolhedora...', 'Um esforço seu, mesmo que discreto...', 'Um momento de descanso, um café...'][r],
              onChange: (ev) => { const n = [...estado.victories]; n[r] = ev.target.value; estado.victories = n; atualizar(); },
            }),
            h('small', null, v.length, '/140')))),
        h('p', { class: 'category-note' }, 'Preencha apenas o que quiser. Não existe uma quantidade obrigatória.'),
        Botao({ type: 'submit' }, 'Concluir ', Icone('check'))),
    Aviso('Registro positivo opcional, sem metas ou avaliação. Os textos não são enviados a ninguém e desaparecem ao recarregar a página.'));
}

/* ---------------- Registro de bem-estar ---------------- */

function registro() {
  const L = local;
  L.form ??= estado.journal || { day: '', energy: 'Regular', mood: 'Neutro', pause: 'Não fiz uma pausa', notes: '' };
  L.salvo ??= false;
  const n = L.form;
  const mudar = (campo, valor) => set(L, { form: { ...n, [campo]: valor }, salvo: false });
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Como foi seu dia?', eyebrow: 'REGISTRO DE BEM-ESTAR', subtitle: 'Algumas palavras, no seu tempo. Todos os campos são opcionais.' }),
    h('form', { class: 'journal-form', onSubmit: (ev) => { ev.preventDefault(); estado.journal = n; set(L, { salvo: true }); } },
      h('label', null, 'Meu dia em poucas palavras',
        h('textarea', { maxLength: 280, value: n.day, onChange: (ev) => mudar('day', ev.target.value), placeholder: 'O que você gostaria de lembrar de hoje?' })),
      [
        { key: 'energy', title: 'Nível de energia', options: ['Baixa', 'Regular', 'Boa'] },
        { key: 'mood', title: 'Humor', options: ['Difícil', 'Neutro', 'Tranquilo'] },
        { key: 'pause', title: 'Qualidade da pausa', options: ['Não fiz uma pausa', 'Breve', 'Revigorante'] },
      ].map((g) => h('fieldset', null,
        h('legend', null, g.title),
        h('div', { class: 'segmented-options' },
          g.options.map((t) => Botao({ type: 'button', variant: n[g.key] === t ? 'default' : 'outline', onClick: () => mudar(g.key, t) }, t))))),
      h('label', null, 'Observações pessoais',
        h('textarea', { maxLength: 280, value: n.notes, onChange: (ev) => mudar('notes', ev.target.value), placeholder: 'Se quiser, anote algo para você.' })),
      Botao({ type: 'submit' }, 'Guardar nesta sessão ', Icone('check')),
      L.salvo && h('div', { class: 'save-feedback', role: 'status' },
        Icone('check'), ' Seu registro foi guardado nesta sessão. ',
        h('span', null, estado.journal?.day || 'Obrigado por reservar um momento para você.'))),
    Aviso('Registro pessoal demonstrativo, sem análise ou interpretação clínica. Os dados são apagados quando esta página é recarregada ou fechada.'));
}

/* ---------------- Assistente ---------------- */

function responder(texto) {
  const t = texto.toLowerCase();
  if (/suic|morrer|matar|seguran|crise|desesper|machucar|ajuda|limite/.test(t)) return 'Sinto muito que este momento esteja difícil. Sou um assistente virtual e não consigo oferecer atendimento de crise. A seção “Preciso de ajuda” reúne apoio profissional. Se houver risco imediato à sua segurança, ligue para o SAMU — 192 ou procure urgência. Para apoio emocional, o CVV atende no 188.';
  if (/cans|exaust/.test(t)) return 'Entendo. Depois de uma rotina intensa, pode ser importante perceber como seu corpo e sua mente estão respondendo. Você gostaria de fazer uma pausa rápida?';
  if (/sobrecar|trabalho/.test(t)) return 'Uma rotina exigente pode pesar. As condições de trabalho também importam, e a responsabilidade pelo cuidado não é apenas sua. Você pode observar como está, fazer uma pausa ou considerar conversar com saúde ocupacional e um profissional.';
  if (/burnout|entender/.test(t)) return 'Burnout está relacionado ao contexto ocupacional e ao estresse crônico no trabalho. Os sinais podem se confundir com outras situações. Nossa biblioteca traz informações educativas, sem diagnóstico. Gostaria de conhecer os tópicos?';
  if (/registr/.test(t)) return 'Você pode registrar seu dia e como se sente, sem obrigação. O Registro de bem-estar está disponível abaixo e permanece apenas nesta sessão.';
  if (/pausa|respir|som/.test(t)) return 'Você pode fazer uma pausa. Escolha uma respiração suave, um alongamento, uma pausa consciente ou um som confortável. Interrompa se desejar.';
  return 'Obrigado por compartilhar. Sou um assistente automatizado com respostas previamente definidas; não interpreto clinicamente o que você sente. Você pode consultar informações, fazer uma pausa, registrar seu momento ou encontrar apoio profissional.';
}

function assistente() {
  const L = local;
  L.texto ??= '';
  function enviar(msg) {
    if (!msg.trim()) return;
    estado.messages = [...estado.messages, { role: 'user', text: msg.trim() }, { role: 'assistant', text: responder(msg) }];
    set(L, { texto: '' });
  }
  return h('div', { class: 'screen-enter' },
    Cabecalho({ title: 'Falar com o re:care', eyebrow: 'INFORMAÇÃO E ACOLHIMENTO' }),
    h('div', { class: 'chat-panel' },
      h('div', { class: 'chat-header' },
        Mascote('tiny'),
        h('div', null, h('strong', null, 're:care'), h('span', null, 'Assistente virtual · respostas predefinidas')),
        h('span', { class: 'online-dot' })),
      h('div', { class: 'chat-messages', role: 'log', 'aria-live': 'polite' },
        estado.messages.map((m) => h('div', { class: `chat-message ${m.role}` },
          m.role === 'assistant' && h('span', { class: 'message-author' }, 're:care · automatizado'),
          h('p', null, m.text)))),
      h('div', { class: 'quick-options' }, RESPOSTAS_RAPIDAS.map((q) => Botao({ variant: 'outline', onClick: () => enviar(q) }, q))),
      h('form', { class: 'chat-input', onSubmit: (ev) => { ev.preventDefault(); enviar(L.texto); } },
        h('label', { class: 'sr-only', htmlFor: 'chat-text' }, 'Sua mensagem'),
        h('input', { id: 'chat-text', maxLength: 500, value: L.texto, onChange: (ev) => set(L, { texto: ev.target.value }), placeholder: 'Escreva como você está...' }),
        Botao({ type: 'submit', className: 'icon-button', disabled: !L.texto.trim(), 'aria-label': 'Enviar mensagem' }, Icone('send')))),
    h('div', { class: 'chat-links' },
      BotaoSecao({ section: 'respiracao', variant: 'outline' }, 'Respiração guiada'),
      BotaoSecao({ section: 'alongamento', variant: 'outline' }, 'Alongamento'),
      BotaoSecao({ section: 'consciente', variant: 'outline' }, 'Pausa consciente'),
      BotaoSecao({ section: 'sons', variant: 'outline' }, 'Sons de relaxamento'),
      BotaoSecao({ section: 'registro', variant: 'outline' }, 'Registrar como estou'),
      BotaoSecao({ section: 'ajuda' }, 'Preciso de ajuda ', seta())),
    Aviso('Você conversa com um assistente virtual demonstrativo. Não é psicoterapeuta, não diagnostica, não prescreve e não substitui profissionais.'));
}

/* ---------------- Mapa de seções ---------------- */

export const SECOES = {
  entender, 'check-in': checkin, mapa, pausa, respiracao, sons, presenca,
  alongamento: () => momentoGuiado(true), consciente: () => momentoGuiado(false),
  vitorias, registro, assistente, ajuda,
  privacidade: () => privacidade(false), limites: () => privacidade(true),
  configuracoes, sobre, boasvindas: boasVindas, final,
  instalar: telaInstalar, // novo no clone
};
