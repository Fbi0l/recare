# re:care

## O que é
Protótipo acadêmico de educação e autocuidado para profissionais de enfermagem: informação sobre Burnout, check-in não diagnóstico, Mapa de Atenção, pausas guiadas, sons de relaxamento, registros, assistente com respostas predefinidas e orientação para buscar apoio. Clone fiel do app feito no Lovable (re-care-haven.lovable.app), agora como PWA instalável.

## Stack
- Front-end: HTML, CSS e JavaScript puro em módulos ES (sem framework, sem build).
- Sem back-end e sem banco: tudo fica na memória da aba e some ao recarregar (regra do produto, descrita na tela Privacidade).
- Dados guardados no aparelho (só sinais, nada pessoal): `localStorage['recare-welcome-seen']` ("já viu a apresentação") e `localStorage['recare-install-dismissed']` (quando a pessoa tocou em "Agora não" no aviso de instalação; volta a aparecer após 7 dias).
- PWA: `manifest.webmanifest` + `sw.js` (funciona offline). Fontes hospedadas no próprio app.
- Produção: https://re-care.vercel.app (também responde em recare-murex.vercel.app; Vercel, ligado ao GitHub Fbi0l/recare; push na main publica sozinho).
- Hospedagem: qualquer host estático com fallback de rotas para `index.html` (Cloudflare Pages, Netlify, Vercel ou GitHub Pages; arquivos `_redirects`, `_headers`, `vercel.json` e `404.html` já incluídos). Precisa estar na raiz do domínio (os caminhos começam com `/`).

## Estrutura de pastas
/index.html            casca do app (head, PWA, carrega js/app.js)
/404.html              cópia do index para hosts sem fallback (GitHub Pages)
/sw.js                 service worker (cache offline)
/manifest.webmanifest  dados de instalação
/css/styles.css        CSS original do Lovable, compilado. NÃO editar à mão.
/css/extras.css        correções do clone e estilos da tela Instalar
/css/fontes.css        @font-face de DM Sans e Manrope (/fonts)
/js/app.js             layout, roteador, títulos, registro do service worker
/js/ui.js              h() (cria elementos), morph() (atualiza só o que mudou), Botao, Link, Icone, Mascote, Cabecalho, Aviso
/js/telas.js           uma função por tela; mapa SECOES no fim
/js/instalar.js        tela Instalar + aviso automático no celular (Android, iPhone, navegador de outro app)
/js/estado.js          estado em memória + estado local da tela aberta
/js/rotas.js           navegar() e leitura da seção pelo endereço
/js/dados.js           textos (tópicos, perguntas, níveis, sons…) copiados do original
/js/sons.js            síntese dos sons (Web Audio), copiada do original
/js/icones.js          desenhos dos ícones Lucide usados
/img, /icons, /fonts   imagens, ícones do PWA e fontes

## Rotas
`/` (início) e `/cuidado/<seção>`: boasvindas, entender, check-in, mapa, pausa, respiracao, alongamento, consciente, sons, presenca, vitorias, registro, assistente, ajuda, privacidade, limites, configuracoes, sobre, final, instalar. Seção desconhecida mostra "Este espaço não foi encontrado".

## Padrões de código
- Textos da interface em português; manter a marcação e as classes iguais ao original (o CSS depende delas).
- Telas são funções que devolvem `h(...)`; eventos via props `onClick`, `onSubmit`, `onChange` (input).
- Mudou estado → `atualizar()` (ou `set(obj, {...})`). Timers e áudio → registrar limpeza com `aoSair()`.
- Botões: use `Botao`, `BotaoSecao`, `BotaoA` (mesmas classes do Button do shadcn). Não escrever as classes à mão.
- Estilos novos vão em `css/extras.css`, nunca em `styles.css`.
- Acessibilidade: rótulos em campos e botões de ícone, contraste WCAG AA, respeitar `prefers-reduced-motion` (já no CSS).

## Comandos
- Rodar localmente: `npx serve -s .` (o `-s` devolve o index.html para as rotas).
- Testes: ainda não há testes automatizados no repositório.

## Ao terminar uma mudança
1. Aumentar `VERSAO` em `sw.js` e incluir arquivos novos na lista `ARQUIVOS`.
2. Conferir duplicação, código morto e dependências escondidas no que foi tocado.
3. Testar no navegador, em tela de computador e de celular, e com a internet desligada.
4. Atualizar este CLAUDE.md se a estrutura, as rotas ou os comandos mudarem.

## Não fazer
- Não editar `css/styles.css` (é o CSS original; ajustes vão em `extras.css`).
- Não guardar respostas, registros ou conversas no aparelho ou em servidor sem decisão do dono: a tela de Privacidade promete o contrário.
- Não remover os avisos de "não substitui profissionais" nem os contatos CVV 188 / SAMU 192.

## Contexto extra
- Correções feitas na migração (dez/2026): apresentação não se repete no app instalado; "Voltar ao meu espaço" e "Ir para o início" não recarregam mais (antes apagavam a sessão); "Entendi" em Limites volta à tela anterior; chat rola até a última mensagem; 404 em português; fontes locais (sem Google Fonts, por LGPD e offline); mascote em WebP (835 KB → 35 KB; PNG original mantido em /img como fonte); aviso "Preparando o som…"; título fora de botão em Entender; favicon do Lovable trocado pelo mascote.
- Pendências e melhorias: ver GitHub Issues do repositório.
