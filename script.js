/* ========================================================================
   01 · ESTADO E PERSISTÊNCIA
   Estado da ficha aberta, biblioteca de fichas (IndexedDB), validação e salvamento.
   ======================================================================== */

/* ----- Estado inicial ----- */
const STORE = "ficha-rpg-v1"; // ficha única da primeira versão (só para migrar)
const ESTADO_PADRAO = () => ({
  nome: "",
  imagem: "",
  pv: { cur: 10, max: 10 },
  san: { cur: 0, max: 20 },
  forca: { cur: 0 },
  agilidade: { cur: 0 },
  precisao: { cur: 0 },
  intelecto: { cur: 0 },
  vigor: { cur: 0 },
  vinculo: { cur: 0 },
  fervor: { cur: 0 },
  desejo: { cur: 0 },
  memoria: { cur: 0 },
  pericias: {},
  paranormal: {},
  social: [],
  historico: [],
  corpo: { bracoE: "normal", bracoD: "normal", tronco: "normal", pernas: "normal" },
  inventario: [],
  slots: {
    bracoE: null, bracoD: null, tronco: null, pernas: null,
    extra1: null, extra2: null, extra3: null, extra4: null,
  },
  habilidades: null, // árvore importada na aba Habilidades (ver habilidades.js)
  tema: null, // cor de destaque escolhida (#rrggbb) ou null = cores padrão de cada página
  tema2: null, // cor de apoio (a parte escura do tema, #rrggbb); null = derivada do destaque
  fundo: null, // fundo do tema: id de um vínculo desbloqueado ("elo"...), "custom" ou null = sem fundo
  fundoImg: "", // imagem do fundo personalizado (data URL)
});

// Objeto único da ficha aberta. Ao trocar de ficha ele é esvaziado e
// preenchido de novo (carregarEstado), então todo o resto do código continua
// lendo "state" sem saber que existem várias fichas.
const state = ESTADO_PADRAO();

/* ----- Validação ----- */
// Deixa qualquer objeto (salvo ou importado) num formato que o resto do código aceita
function normalizarEstado(st) {
  const pad = ESTADO_PADRAO();
  delete st.pe; // barra antiga de PE (agora é Sanidade)
  if (typeof st.nome !== "string") st.nome = "";
  st.tema = typeof st.tema === "string" && /^#[0-9a-f]{6}$/i.test(st.tema) ? st.tema.toLowerCase() : null;
  st.tema2 = st.tema && typeof st.tema2 === "string" && /^#[0-9a-f]{6}$/i.test(st.tema2) ? st.tema2.toLowerCase() : null;
  if (typeof st.imagem !== "string" || (st.imagem && !/^data:image\//.test(st.imagem)))
    st.imagem = "";

  // Barras e atributos: sempre um objeto com números válidos
  ["pv", "san"].forEach((k) => {
    if (!st[k] || typeof st[k] !== "object") st[k] = pad[k];
    st[k].max = Math.max(1, Math.round(Number(st[k].max)) || pad[k].max);
    st[k].cur = Math.max(0, Math.round(Number(st[k].cur)) || 0);
  });
  ["forca", "agilidade", "precisao", "intelecto", "vigor",
    "vinculo", "fervor", "desejo", "memoria"].forEach((k) => {
      if (!st[k] || typeof st[k] !== "object") st[k] = pad[k];
      st[k].cur = Math.max(0, Math.round(Number(st[k].cur)) || 0);
    });

  if (!st.pericias || typeof st.pericias !== "object" || Array.isArray(st.pericias))
    st.pericias = {};
  if (!st.paranormal || typeof st.paranormal !== "object")
    st.paranormal = {};
  // Fundo do tema: só vale de um vínculo desbloqueado, ou o personalizado com imagem
  if (typeof st.fundoImg !== "string" || (st.fundoImg && !/^data:image\//.test(st.fundoImg)))
    st.fundoImg = "";
  if (st.fundo === "custom") {
    if (!st.fundoImg) st.fundo = null;
  } else if (["onda", "brasas", "chuva", "estrelas", "aurora", "brilho", "camadas", "fluido", "fios", "nevoa", "relevo"].includes(st.fundo)) {
    // fundos animados: sempre disponíveis
  } else if (!(["elo", "chama", "anseio", "eco"].includes(st.fundo) && st.paranormal[st.fundo])) {
    st.fundo = null;
  }
  st.social = Array.isArray(st.social)
    ? st.social.filter((s) => s && typeof s === "object" && typeof s.id === "string")
    : [];
  st.social.forEach((s) => {
    s.nivel = Math.min(5, Math.max(1, Math.round(Number(s.nivel)) || 1));
  });
  st.historico = Array.isArray(st.historico)
    ? st.historico.filter((h) => h && typeof h === "object" && Array.isArray(h.dados)).slice(0, 50)
    : [];

  // Corpo: garante um estado válido em cada parte
  const ok = ["normal", "sangrando", "quebrado", "decepado"];
  const c = st.corpo && typeof st.corpo === "object" ? st.corpo : {};
  ["bracoE", "bracoD", "tronco", "pernas"].forEach((k) => {
    if (!ok.includes(c[k])) c[k] = "normal";
  });
  st.corpo = c;

  // Inventário e itens equipados: garante valores válidos
  st.inventario = Array.isArray(st.inventario)
    ? st.inventario.filter((i) => i && typeof i === "object" && typeof i.id === "string")
    : [];
  const sl = st.slots && typeof st.slots === "object" ? st.slots : {};
  ["bracoE", "bracoD", "tronco", "pernas", "extra1", "extra2", "extra3", "extra4"].forEach((k) => {
    sl[k] =
      typeof sl[k] === "string" && st.inventario.some((i) => i.id === sl[k])
        ? sl[k]
        : null;
  });
  st.slots = sl;

  // Árvore de habilidades: { versao, slotAtualId, slots: [{ id, nome, dados }] } ou null
  const hb = st.habilidades;
  st.habilidades = null;
  if (hb && typeof hb === "object" && Array.isArray(hb.slots)) {
    const lista = hb.slots
      .filter((s) => s && typeof s === "object" && typeof s.id === "string" && s.dados && typeof s.dados === "object")
      .map((s) => ({
        id: s.id.slice(0, 80),
        nome: typeof s.nome === "string" ? s.nome.slice(0, 60) : "Slot",
        dados: s.dados,
      }));
    if (lista.length)
      st.habilidades = {
        versao: 1,
        slotAtualId: typeof hb.slotAtualId === "string" ? hb.slotAtualId : lista[0].id,
        slots: lista,
      };
  }
  return st;
}

// Troca o conteúdo de "state" pelos dados de uma ficha
function carregarEstado(dados) {
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, ESTADO_PADRAO(), dados && typeof dados === "object" ? dados : {});
  normalizarEstado(state);
}

/* ----- Biblioteca de fichas (IndexedDB) ----- */
// Banco "ficha-rpg", tabela "kv": a chave "lib" guarda a lista [{ id, nome, thumb }]
// e cada ficha fica em "f:<id>". O IndexedDB é assíncrono, então tudo é lido uma
// vez ao abrir o app para a memória (cache) e as gravações são agrupadas e feitas
// logo depois de cada alteração. O resto do código continua usando save() normalmente.
const DB_NOME = "ficha-rpg";
const DB_TABELA = "kv";
const LIB = "ficha-rpg-lib"; // chave do localStorage da versão anterior (só para migrar)
const lib = { fichas: [] };
let fichaId = null; // ficha aberta agora (null = estamos no menu)
let db = null; // null = IndexedDB indisponível (as fichas ficam só na memória)

const cache = new Map(); // id -> dados da ficha (somente leitura; ao abrir, copia)
const sujas = new Set(); // fichas com alteração ainda não gravada
const removidas = new Set(); // fichas a apagar do banco
let libSuja = false;
let timerGravar = null;

const fichaMeta = (id = fichaId) => lib.fichas.find((m) => m.id === id) || null;
const novoId = () =>
  "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function abrirDB() {
  return new Promise((ok, erro) => {
    if (!window.indexedDB) return erro(new Error("sem IndexedDB"));
    const r = indexedDB.open(DB_NOME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(DB_TABELA);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
    r.onblocked = () => erro(new Error("banco bloqueado"));
  });
}

function lerRegistros() {
  return new Promise((ok, erro) => {
    const reg = new Map();
    const req = db.transaction(DB_TABELA).objectStore(DB_TABELA).openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) {
        reg.set(c.key, c.value);
        c.continue();
      } else ok(reg);
    };
    req.onerror = () => erro(req.error);
  });
}

// Lê as fichas que a versão anterior guardava no localStorage.
// Devolve as fichas e as chaves a apagar depois que forem para o banco.
function lerLocalStorageAntigo() {
  const lerJSON = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  };
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const chaves = [];
  const fichas = [];
  const l = lerJSON(LIB);
  const metas = l && Array.isArray(l.fichas) ? l.fichas.filter((m) => m && typeof m.id === "string") : [];
  if (obj(l)) chaves.push(LIB);
  metas.forEach((m) => {
    const k = m.key || "ficha-rpg-f-" + m.id;
    const d = lerJSON(k);
    if (!obj(d)) return;
    chaves.push(k);
    fichas.push({ id: m.id, nome: m.nome, thumb: m.thumb, dados: d });
  });
  // Ficha única da primeira versão (ainda não estava na lista)
  if (!metas.some((m) => m.key === STORE)) {
    const antiga = lerJSON(STORE);
    if (obj(antiga)) {
      chaves.push(STORE);
      fichas.push({ id: novoId(), nome: antiga.nome, dados: antiga });
    }
  }
  return { fichas, chaves };
}

// Carrega tudo para a memória (chamado uma vez ao abrir o app)
async function carregarDados() {
  let temLib = false;
  try {
    db = await abrirDB();
    const reg = await lerRegistros();
    const l = reg.get("lib");
    temLib = !!(l && Array.isArray(l.fichas));
    if (temLib) {
      lib.fichas = l.fichas.filter((m) => m && typeof m.id === "string" && reg.has("f:" + m.id));
      lib.fichas.forEach((m) => cache.set(m.id, reg.get("f:" + m.id)));
    }
    // Pede ao navegador para não apagar estes dados quando faltar espaço
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  } catch (e) {
    db = null;
    aviso("Armazenamento do navegador indisponível: as fichas não serão salvas.");
  }

  // Primeira vez com IndexedDB: traz o que estava no localStorage
  if (!temLib) {
    const { fichas, chaves } = lerLocalStorageAntigo();
    fichas.forEach((f) => {
      const st = normalizarEstado(Object.assign(ESTADO_PADRAO(), f.dados));
      lib.fichas.push({
        id: f.id,
        nome: typeof f.nome === "string" ? f.nome : st.nome,
        thumb: typeof f.thumb === "string" ? f.thumb : undefined,
      });
      cache.set(f.id, st);
      sujas.add(f.id);
    });
    if (db && (fichas.length || chaves.length)) {
      libSuja = true;
      // Só apaga o localStorage depois que o banco confirmou a gravação
      gravar().then((ok) => {
        if (ok) chaves.forEach((k) => { try { localStorage.removeItem(k); } catch (e) { } });
      });
    }
  }
}

/* ----- Gravação ----- */
function agendarGravacao() {
  clearTimeout(timerGravar);
  // Atraso curto: agrupa toques seguidos, mas quase nada se perde se a aba fechar logo depois
  timerGravar = setTimeout(gravar, 30);
}
function salvarLib() {
  libSuja = true;
  agendarGravacao();
  return true;
}
function fichaSuja(id) {
  sujas.add(id);
  agendarGravacao();
}
function removerFicha(id) {
  cache.delete(id);
  sujas.delete(id);
  removidas.add(id);
  salvarLib();
}

// Grava tudo o que está pendente numa única transação
function gravar() {
  clearTimeout(timerGravar);
  timerGravar = null;
  if (!db || (!libSuja && !sujas.size && !removidas.size)) return Promise.resolve(false);
  const ids = [...sujas];
  const apagar = [...removidas];
  const gravaLib = libSuja;
  sujas.clear();
  removidas.clear();
  libSuja = false;
  const falhou = () => {
    ids.forEach((id) => sujas.add(id));
    apagar.forEach((id) => removidas.add(id));
    if (gravaLib) libSuja = true;
    aviso("Não foi possível salvar (sem espaço no navegador?).");
    return false;
  };
  return new Promise((ok) => {
    try {
      const tx = db.transaction(DB_TABELA, "readwrite");
      const tabela = tx.objectStore(DB_TABELA);
      ids.forEach((id) => {
        // A ficha aberta é gravada direto do "state"; as outras, do cache
        const d = id === fichaId ? state : cache.get(id);
        if (d) tabela.put(d, "f:" + id);
      });
      apagar.forEach((id) => tabela.delete("f:" + id));
      if (gravaLib) tabela.put(lib, "lib");
      tx.oncomplete = () => ok(true);
      tx.onabort = () => ok(falhou());
    } catch (e) {
      ok(falhou());
    }
  });
}

// Não perde alterações ao fechar a aba ou trocar de app
document.addEventListener("visibilitychange", () => {
  if (document.hidden) gravar();
});
window.addEventListener("pagehide", gravar);

function lerFicha(m) {
  return cache.get(m.id) || null;
}

/* ----- Salvamento ----- */
// Marca a ficha aberta para gravar. No menu (nenhuma ficha aberta) não faz nada.
function save() {
  const m = fichaMeta();
  if (!m) return false;
  if (m.nome !== state.nome) {
    m.nome = state.nome; // o card do menu mostra o nome atual
    salvarLib();
  }
  fichaSuja(m.id);
  if (window.atualizarPeso) window.atualizarPeso();
  return true;
}

/* ========================================================================
   02 · CONSTANTES E DADOS ESTÁTICOS
   Tabelas fixas usadas pelas demais seções.
   ======================================================================== */

/* ----- Perícias e dados ----- */
const DADOS = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"];
const PERICIAS = [
  { id: "atletismo", nome: "Atletismo", attr: "forca" },
  { id: "acrobacia", nome: "Acrobacia", attr: "agilidade" },
  { id: "furtividade", nome: "Furtividade", attr: "agilidade" },
  { id: "pontaria", nome: "Pontaria", attr: "precisao" },
  { id: "investigacao", nome: "Investigação", attr: "intelecto" },
  { id: "fortitude", nome: "Fortitude", attr: "vigor" },
];

/* ----- Atributos e pontos ocultos ----- */
// Nome, sigla e variável CSS (que define a cor) de cada atributo e ponto oculto
const ITEMS = {
  forca: { name: "Força", abbr: "FOR", cssVar: "--attr-forca" },
  agilidade: {
    name: "Agilidade",
    abbr: "AGI",
    cssVar: "--attr-agilidade",
  },
  precisao: { name: "Precisão", abbr: "PRE", cssVar: "--attr-precisao" },
  intelecto: {
    name: "Intelecto",
    abbr: "INT",
    cssVar: "--attr-intelecto",
  },
  vigor: { name: "Vigor", abbr: "VIG", cssVar: "--attr-vigor" },
  vinculo: { name: "Vínculo", abbr: "VIN", cssVar: "--oculto-vinculo" },
  fervor: { name: "Fervor", abbr: "FER", cssVar: "--oculto-fervor" },
  desejo: { name: "Desejo", abbr: "DES", cssVar: "--oculto-desejo" },
  memoria: { name: "Memória", abbr: "MEM", cssVar: "--oculto-memoria" },
};

/* ----- Barras (PV e Sanidade) ----- */
const TITLES = {
  pv: "Pontos de Vida (PV)",
  san: "Pontos de Sanidade (SAN)",
};

const SAN_OBSESSAO = 20; // Sanidade a partir da qual começa a Obsessão
const PV_CRITICO = 5; // % de PV em que a barra fica vermelha
const PV_POR_VIGOR = 1; // PV máximo extra para cada ponto de Vigor

const STATE_LABELS = { tremor: "Tremor", obsessao: "Obsessão" };

/* ----- Gráficos radar ----- */
// cx, cy = centro; R = raio do gráfico; RI = raio dos ícones
const VBH = 112;
const CHARTS = [
  {
    id: "radar-attrs",
    keys: ["forca", "agilidade", "precisao", "intelecto", "vigor"],
    pos: ["above", "above", "below", "below", "above"],
    cx: 50,
    cy: 58,
    R: 30,
    RI: 41,
  },
  {
    id: "radar-hidden",
    keys: ["vinculo", "fervor", "desejo", "memoria"],
    pos: ["above", "below", "below", "below"],
    cx: 50,
    cy: 54,
    R: 28,
    RI: 38,
  },
];

/* ----- Vínculos paranormais ----- */
// svgIcon, ICON_CHECK e ICONE_PARANORMAL vêm de assets.js.
const PARANORMAL = [
  {
    id: "elo",
    nome: "O Elo",
    ponto: "vinculo",
    cor: "#ff3b4a", // vermelho (cor do vínculo)
    icone: ICONE_PARANORMAL.elo,
    descricao:
      "Uma ligação invisível que prende o personagem a algo além do véu. Quanto mais forte o elo, mais difícil é se afastar.",
  },
  {
    id: "chama",
    nome: "A Chama",
    ponto: "fervor",
    icone: ICONE_PARANORMAL.chama,
    descricao:
      "Uma devoção ardente que consome e fortalece. Ela dá coragem para seguir em frente, mas cobra o seu preço.",
  },
  {
    id: "anseio",
    nome: "O Anseio",
    ponto: "desejo",
    cor: "#3ddc84", // verde (cor do vínculo)
    icone: ICONE_PARANORMAL.anseio,
    descricao:
      "Uma vontade que nunca se sacia. Ela sussurra promessas e empurra o personagem para além dos próprios limites.",
  },
  {
    id: "eco",
    nome: "O Eco",
    ponto: "memoria",
    icone: ICONE_PARANORMAL.eco,
    descricao:
      "Lembranças que ficaram gravadas no outro lado e ainda ecoam. Elas guardam respostas, e também feridas antigas.",
  },
];

/* ----- Vínculos sociais ----- */
const SOCIAL_ESTAGIOS = [
  { nome: "Conhecidos", cor: "#f9c4de" },
  { nome: "Amigos", cor: "#f58cc0" },
  { nome: "Próximos", cor: "#ee5aa0" },
  { nome: "Íntimos", cor: "#f23d5f" },
  { nome: "Inseparáveis", cor: "#ff1f3d" },
];

// Paleta das cores de destaque dos vínculos
const PALETA = [
  "#ff6b6b", "#ffc857", "#4cc2ff", "#c084fc", "#4ade80", "#5eead4",
  "#ff8a3d", "#f472b6", "#a5b4fc", "#facc15", "#34d399", "#fb7185",
];

/* ========================================================================
   03 · UTILITÁRIOS
   Funções compartilhadas por várias seções.
   ======================================================================== */

/* ----- Cores ----- */
// Valor real da cor (necessário para os degradês do gráfico)
function itemColor(key) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(ITEMS[key].cssVar)
    .trim();
}

/* ----- Sons ----- */
// Pasta onde ficam os áudios (relativa ao HTML da ficha). Troque aqui se o nome for outro.
const SONS_PASTA = "sounds/";
// Volume geral dos sons (0 a 1)
const SONS_VOLUME = 1;
// Evento -> nome do arquivo dentro da pasta. Para trocar um som, mude só o nome do arquivo.
const SONS = {
  jogarDado: "jogar-dado.mp3", // ao lançar os dados
  resultadoDado: "resultado-dado.mp3", // quando os dados param e o resultado aparece
  equipar: "equipar.mp3", // ao equipar um item
  coracao: "coracao.mp3", // ao adicionar corações num vínculo social
  vincular: "vincular.mp3", // ao vincular a um ponto paranormal
  desvincular: "desvincular.mp3", // ao desfazer um vínculo paranormal
  desequipar: "desequipar.mp3", // ao desequipar um item
  perdeCoracao: "perde-coracao.mp3", // ao diminuir corações num vínculo social
  dadoMaximo: "dado-maximo.mp3", // quando algum dado tira o valor máximo (toca no lugar do resultadoDado)
  dadoMinimo: "dado-minimo.mp3", // quando algum dado tira 1 (toca no lugar do resultadoDado)
  tremor: "tremor.mp3", // ao entrar no estado Tremor
  obsessao: "obsessao.mp3", // ao entrar no estado Obsessão
  desbloquear: "desbloquear.mp3", // ao desbloquear uma habilidade na aba Habilidades
  botao: "botao.mp3", // botões − e + dos campos numéricos (barras, perícias, bônus, itens)
};

const audiosCache = {};
function audioDe(chave) {
  if (!SONS[chave]) return null;
  if (!audiosCache[chave]) {
    const a = new Audio(SONS_PASTA + SONS[chave]);
    a.preload = "auto";
    a.volume = SONS_VOLUME;
    audiosCache[chave] = a;
  }
  return audiosCache[chave];
}

function tocarAudio(chave) {
  try {
    const a = audioDe(chave);
    if (!a) return;
    a.currentTime = 0;
    const p = a.play();
    if (p && p.catch) p.catch(() => {}); // arquivo ausente ou bloqueado: segue sem som
  } catch (_) {}
}

// Som dos botões − / + de qualquer campo numérico (.stepper), inclusive os criados depois
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".stepper > button");
  if (!b) return;
  const t = b.textContent.trim();
  if (t === "+" || t === "−" || t === "-") tocarAudio("botao");
});

// Navegadores (principalmente no celular) só liberam o áudio depois de um toque do usuário.
// No primeiro toque, "acorda" todos os sons em silêncio para que depois toquem a qualquer hora.
let sonsLiberados = false;
document.addEventListener(
  "pointerdown",
  () => {
    if (sonsLiberados) return;
    sonsLiberados = true;
    Object.keys(SONS).forEach((k) => {
      try {
        const a = audioDe(k);
        a.muted = true;
        const p = a.play();
        const volta = () => {
          a.pause();
          a.currentTime = 0;
          a.muted = false;
        };
        if (p && p.then) p.then(volta).catch(() => (a.muted = false));
        else volta();
      } catch (_) {}
    });
  },
  { passive: true },
);

/* ----- Dados (SVG) ----- */
function dieSVG(dado) {
  const faces = parseInt(String(dado).replace(/\D/g, ""), 10);
  const shape = DIE_SHAPES[faces] || DIE_SHAPES[100];
  const size = faces >= 100 ? 6.6 : faces >= 10 ? 8.5 : 10;
  const y = faces === 4 ? 14.6 : 12.4;
  return (
    '<svg class="roll-die" viewBox="0 0 24 24" aria-hidden="true" ' +
    'data-die="' +
    (faces || 0) +
    '">' +
    shape +
    '<text x="12" y="' +
    y +
    '" text-anchor="middle" dominant-baseline="central" ' +
    'font-size="' +
    size +
    '" font-weight="700">' +
    (faces || "?") +
    "</text></svg>"
  );
}

/* Ícone do dado customizado: passa pelos formatos dos dados existentes, com "?" no lugar do número */
function dieCustomSVG() {
  const ordem = [4, 6, 8, 10, 12, 20, 100];
  return (
    '<svg class="roll-die dc-die" viewBox="0 0 24 24" aria-hidden="true">' +
    ordem
      .map((f, i) => '<g class="dc-forma" style="--i:' + i + '">' + DIE_SHAPES[f] + "</g>")
      .join("") +
    '<text x="12" y="12.6" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800">?</text></svg>'
  );
}

function rollHTML(c, repetir) {
  const bonus = c.bonus
    ? '<span class="roll-bonus">' +
    (c.bonus > 0 ? "+" : "-") +
    Math.abs(c.bonus) +
    "</span>"
    : "";
  if (!c.dado) return bonus;
  if (repetir && c.qtd <= 5) return dieSVG(c.dado).repeat(c.qtd) + bonus;
  return (
    '<span class="roll-qtd">' +
    c.qtd +
    (repetir ? "×" : "") +
    "</span>" +
    dieSVG(c.dado) +
    bonus
  );
}

/* ----- Confirmação e aviso ----- */
// Feitos na própria página, porque confirm/alert podem ser bloqueados
const confirmModal = document.getElementById("confirmModal");
let confirmCb = null;
function pedirConfirmacao(texto, cb, titulo, rotulo) {
  document.getElementById("confirmTitle").textContent = titulo || "Remover vínculo";
  document.getElementById("confirmYes").textContent = rotulo || "Remover";
  document.getElementById("confirmText").textContent = texto;
  confirmCb = cb;
  confirmModal.classList.add("open");
}
function fecharConfirmacao() {
  confirmModal.classList.remove("open");
  confirmCb = null;
}
document.getElementById("confirmYes").addEventListener("click", () => {
  const cb = confirmCb;
  fecharConfirmacao();
  if (cb) cb();
});
document
  .getElementById("confirmNo")
  .addEventListener("click", fecharConfirmacao);
confirmModal.addEventListener("click", (e) => {
  if (e.target === confirmModal) fecharConfirmacao();
});
let toastTimer;
function aviso(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
}

/* ========================================================================
   04 · PERFIL
   Imagem e nome do personagem.
   ======================================================================== */

/* ----- Imagem do personagem ----- */
const avatarBtn = document.getElementById("avatarBtn");
const avatarFile = document.getElementById("avatarFile");
const avatarImg = document.getElementById("avatarImg");
const avatarIcon = document.getElementById("avatarIcon");
const bgArt = document.getElementById("bgArt");
const bgImg = document.getElementById("bgImg");

function renderImage() {
  const has = !!state.imagem;
  avatarImg.hidden = !has;
  avatarIcon.style.display = has ? "none" : "";
  bgArt.classList.toggle("on", has);
  if (has) {
    avatarImg.src = state.imagem;
    bgImg.src = state.imagem;
    bgArt.style.setProperty("--art", 'url("' + state.imagem + '")');
  } else {
    avatarImg.removeAttribute("src");
    bgImg.removeAttribute("src");
    bgArt.style.removeProperty("--art");
  }
}

// Reduz a imagem para não estourar o armazenamento do navegador
function loadImage(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const MAX = 720;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      // PNG mantém a transparência; fotos comuns viram JPEG (mais leve)
      const keepAlpha = /png|webp|gif/.test(file.type);
      state.imagem = keepAlpha
        ? c.toDataURL("image/png")
        : c.toDataURL("image/jpeg", 0.85);
      renderImage();
      save();
      atualizarThumb();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

avatarBtn.addEventListener("click", () => avatarFile.click());
avatarFile.addEventListener("change", () => {
  const f = avatarFile.files[0];
  if (f) loadImage(f);
  avatarFile.value = "";
});

/* ----- Nome ----- */
const nameInput = document.getElementById("charName");
nameInput.value = state.nome;
nameInput.addEventListener("input", () => {
  state.nome = nameInput.value;
  save();
});

/* ----- Tema: cor de destaque de todas as páginas ----- */
const TEMA_PAGINAS = ["perfil", "status", "inventario", "rolagens", "habilidades"];
// [destaque, apoio]: o apoio é o tom de apoio (fundos, brilho do topo, filtro da imagem)
const TEMAS = [
  ["#8b5cf6", "#2a1f4d"], ["#a78bfa", "#2b2150"], ["#c084fc", "#3a1c52"], ["#e879f9", "#4a1659"],
  ["#f472b6", "#4a1535"], ["#ff5c7a", "#3a0d1a"], ["#ff2d3d", "#450a0f"], ["#fb7185", "#4c1224"],
  ["#ff8a3d", "#47200a"], ["#f5b942", "#36250a"], ["#facc15", "#3d3205"], ["#a3e635", "#26380a"],
  ["#4ade80", "#0f3a21"], ["#2dd4a7", "#0b2a22"], ["#1ed9b5", "#0b3a34"], ["#22d3ee", "#093a45"],
  ["#4cc2ff", "#0c2f4a"], ["#60a5fa", "#14284f"], ["#818cf8", "#1c1f55"], ["#d6d3d1", "#2a2826"],
];
// Combinações alternativas: apoio de outro matiz, apoio claro e duplas de alto contraste
const TEMAS_ALT = [
  ["#ff5c7a", "#1b2a63"], ["#f5b942", "#5a1236"], ["#22d3ee", "#43175e"], ["#a3e635", "#0e3b4d"],
  ["#ff8a3d", "#1d2060"], ["#e879f9", "#0c3b36"], ["#8b5cf6", "#4a1020"], ["#4ade80", "#3a1a5a"],
  ["#8b5cf6", "#d9ceff"], ["#ff5c7a", "#ffc6d1"], ["#2dd4a7", "#c4f6e8"], ["#f5b942", "#ffeab8"],
  ["#4cc2ff", "#d2efff"], ["#ff2d3d", "#ffd0d3"], ["#ff2d3d", "#111111"], ["#facc15", "#111111"],
  ["#e5e7eb", "#52525b"],
];
const TEMA_SEC = Object.fromEntries(TEMAS);

const hexOk = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const rgbDe = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexDe = (rgb) =>
  "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const luzDe = (hex) => {
  const [r, g, b] = rgbDe(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// Apoio padrão de uma cor de destaque: o da lista ou o próprio destaque bem escurecido
const apoioPadrao = (cor) => TEMA_SEC[cor] || hexDe(rgbDe(cor).map((v) => v * 0.28));

// Cor nula = volta às cores padrão de cada página (definidas no style.css)
function aplicarTema(cor, apoio) {
  const st = document.documentElement.style;
  const sec = cor ? (hexOk(apoio) ? apoio.toLowerCase() : apoioPadrao(cor)) : null;
  TEMA_PAGINAS.forEach((p) => {
    if (cor) {
      st.setProperty("--" + p + "-primary", cor);
      st.setProperty("--" + p + "-secondary", sec);
    } else {
      st.removeProperty("--" + p + "-primary");
      st.removeProperty("--" + p + "-secondary");
    }
  });
  // Apoio claro: o fundo e o brilho do topo entram mais fracos para a interface continuar escura
  const claro = !!sec && luzDe(sec) > 0.3;
  if (cor) st.setProperty("--tint-op", claro ? "0.4" : "0.7");
  else st.removeProperty("--tint-op");
  for (let i = 0; i < 5; i++) {
    if (cor) st.setProperty("--bg-" + i, "color-mix(in srgb, " + sec + " " + (claro ? 14 : 32) + "%, #000)");
    else st.removeProperty("--bg-" + i);
  }
}

/* ----- Presets salvos pelo usuário (valem para todas as fichas) ----- */
const CHAVE_PRESETS = "ficha-rpg-temas-salvos";
let presets = (() => {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE_PRESETS));
    return Array.isArray(l) ? l.filter((x) => x && hexOk(x.p) && hexOk(x.s)).slice(0, 40) : [];
  } catch (e) {
    return [];
  }
})();
function gravarPresets() {
  try {
    localStorage.setItem(CHAVE_PRESETS, JSON.stringify(presets));
  } catch (e) {
    aviso("Não foi possível guardar os presets neste navegador.");
  }
}

const themeBtn = document.getElementById("themeBtn");
const themeModal = document.getElementById("themeModal");
const themeGrid = document.getElementById("themeGrid");
const themeGridAlt = document.getElementById("themeGridAlt");
const themeGridSalvos = document.getElementById("themeGridSalvos");
const themeCustom = document.getElementById("themeCustom");
const themeCustom2 = document.getElementById("themeCustom2");
let apoioManual = false; // true quando o apoio difere do padrão do destaque: então não acompanha mais o destaque

function escolherTema(cor, apoio, sincronizar = true) {
  state.tema = cor;
  state.tema2 = cor ? (apoio || apoioPadrao(cor)) : null;
  aplicarTema(state.tema, state.tema2);
  save();
  renderTemaOpcoes(sincronizar);
}

// Bolinha dividida na diagonal (destaque / apoio)
function criarSwatch(cor, apoio, ativo, titulo, aoClicar) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "theme-swatch" + (ativo ? " active" : "");
  b.style.setProperty("--sw", cor);
  b.style.setProperty("--sw2", apoio);
  b.title = titulo;
  b.setAttribute("aria-label", titulo);
  // Tocar de novo na cor já escolhida abre / fecha o editor personalizado
  b.addEventListener("click", ativo ? () => alternarEditorTema() : aoClicar);
  return b;
}
function slotTema(filho, aoExcluir) {
  const w = document.createElement("div");
  w.className = "theme-slot";
  w.appendChild(filho);
  if (aoExcluir) {
    const x = document.createElement("button");
    x.type = "button";
    x.className = "theme-del";
    x.title = "Excluir preset";
    x.setAttribute("aria-label", "Excluir preset");
    x.innerHTML = ICON_TEMA_EXCLUIR;
    x.addEventListener("click", aoExcluir);
    w.appendChild(x);
  }
  return w;
}

function renderTemaOpcoes(sincronizar = true) {
  const apoioAtual = state.tema ? state.tema2 || apoioPadrao(state.tema) : null;
  const ehAtivo = (p, s) => state.tema === p && apoioAtual === s;

  themeGrid.innerHTML = "";
  themeGridAlt.innerHTML = "";
  themeGridSalvos.innerHTML = "";

  const padrao = document.createElement("button");
  padrao.type = "button";
  padrao.className = "theme-swatch padrao" + (state.tema ? "" : " active");
  padrao.title = "Padrão";
  padrao.setAttribute("aria-label", "Cores padrão");
  padrao.addEventListener("click", () => escolherTema(null));
  themeGrid.appendChild(slotTema(padrao));

  TEMAS.forEach(([p, s]) =>
    themeGrid.appendChild(slotTema(criarSwatch(p, s, ehAtivo(p, s), "Cor " + p, () => escolherTema(p, s)))),
  );
  TEMAS_ALT.forEach(([p, s]) =>
    themeGridAlt.appendChild(slotTema(criarSwatch(p, s, ehAtivo(p, s), p + " + " + s, () => escolherTema(p, s)))),
  );
  presets.forEach((pr) =>
    themeGridSalvos.appendChild(
      slotTema(
        criarSwatch(pr.p, pr.s, ehAtivo(pr.p, pr.s), "Preset " + pr.p + " + " + pr.s, () => escolherTema(pr.p, pr.s)),
        () => {
          presets = presets.filter((x) => x !== pr);
          gravarPresets();
          renderTemaOpcoes(false);
        },
      ),
    ),
  );
  const novo = document.createElement("button");
  novo.type = "button";
  novo.className = "theme-swatch novo";
  novo.title = "Salvar o tema atual como preset";
  novo.setAttribute("aria-label", "Salvar o tema atual como preset");
  novo.innerHTML = ICON_TEMA_NOVO;
  novo.addEventListener("click", salvarPreset);
  themeGridSalvos.appendChild(slotTema(novo));

  if (sincronizar) {
    themeCustom.value = state.tema || "#8b5cf6";
    themeCustom2.value = apoioAtual || apoioPadrao(themeCustom.value);
    apoioManual = !!state.tema && apoioAtual !== apoioPadrao(state.tema);
    pintarSplitTema();
  }
}

function salvarPreset() {
  if (!state.tema) return aviso("Escolha ou crie uma cor antes de salvar o preset.");
  const p = state.tema;
  const s = state.tema2 || apoioPadrao(p);
  if (presets.some((x) => x.p === p && x.s === s)) return aviso("Esse preset já está salvo.");
  presets.push({ p, s });
  gravarPresets();
  renderTemaOpcoes(false);
  aviso("Preset salvo.");
}

/* ----- Abas (Temas / Alternativos / Meus presets) e editor personalizado ----- */
const themeTabs = document.getElementById("themeTabs");
const themeEditor = document.getElementById("themeEditor");
const themeSplit = document.getElementById("themeSplit");
const GRADES_TEMA = { temas: themeGrid, alt: themeGridAlt, salvos: themeGridSalvos };

function mostrarAbaTema(aba) {
  Object.entries(GRADES_TEMA).forEach(([k, g]) => (g.hidden = k !== aba));
  themeTabs.querySelectorAll(".theme-tab").forEach((t) => {
    const on = t.dataset.aba === aba;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", on ? "true" : "false");
  });
}
themeTabs.addEventListener("click", (e) => {
  const t = e.target.closest(".theme-tab");
  if (t) mostrarAbaTema(t.dataset.aba);
});
function pintarSplitTema() {
  themeSplit.style.setProperty("--sw", themeCustom.value);
  themeSplit.style.setProperty("--sw2", themeCustom2.value);
}
function alternarEditorTema(abrir) {
  const mostrar = abrir === undefined ? themeEditor.hidden : abrir;
  if (mostrar && !state.tema) return; // sem cor escolhida não há o que editar
  themeEditor.hidden = !mostrar;
  if (mostrar) pintarSplitTema();
}
document.getElementById("themeEditorFechar").addEventListener("click", () => alternarEditorTema(false));

themeBtn.addEventListener("click", () => {
  renderTemaOpcoes();
  renderFundoCards();
  alternarEditorTema(false);
  // Abre a aba onde está a cor atual
  const apoio = state.tema ? state.tema2 || apoioPadrao(state.tema) : null;
  let aba = "temas";
  if (state.tema && !TEMAS.some(([p, s]) => p === state.tema && s === apoio)) {
    if (TEMAS_ALT.some(([p, s]) => p === state.tema && s === apoio)) aba = "alt";
    else if (presets.some((x) => x.p === state.tema && x.s === apoio)) aba = "salvos";
  }
  mostrarAbaTema(aba);
  themeModal.classList.add("open");
});
// Cor personalizada: destaque e apoio. Enquanto o apoio não for mexido, ele acompanha o destaque.
themeCustom.addEventListener("input", () => {
  const cor = themeCustom.value.toLowerCase();
  if (!apoioManual) themeCustom2.value = apoioPadrao(cor);
  escolherTema(cor, themeCustom2.value.toLowerCase(), false);
  pintarSplitTema();
});
themeCustom2.addEventListener("input", () => {
  apoioManual = true;
  escolherTema(themeCustom.value.toLowerCase(), themeCustom2.value.toLowerCase(), false);
  pintarSplitTema();
});
themeModal.addEventListener("click", (e) => {
  if (e.target === themeModal) themeModal.classList.remove("open");
});

/* ----- Fundo do tema: fundos dos vínculos desbloqueados ou imagem própria ----- */
// Cada página tem uma camada de efeitos (.fx); o fundo entra nela, atrás da luz do tema
document.querySelectorAll(".page-fx .fx").forEach((fx) => {
  const d = document.createElement("div");
  d.className = "fx-fundo";
  fx.prepend(d);
});

const fundoScroll = document.getElementById("fundoScroll");
const fundoFile = document.getElementById("fundoFile");
const raizEstilo = document.documentElement.style;

// Descobre a imagem de fundo do vínculo na pasta icones/ (.png, senão .jpg)
const fundoVincCache = new Map();
function resolverFundoVinc(nome) {
  if (!fundoVincCache.has(nome)) {
    fundoVincCache.set(
      nome,
      new Promise((ok) => {
        const tentar = (exts) => {
          if (!exts.length) return ok(null);
          const url = _urlVinc(nome, "fundo", exts[0]);
          const im = new Image();
          im.onload = () => ok(url);
          im.onerror = () => tentar(exts.slice(1));
          im.src = url;
        };
        tentar(["png", "jpg"]);
      }),
    );
  }
  return fundoVincCache.get(nome);
}

function limparFundoVisual() {
  document.documentElement.classList.remove("tem-fundo", "tema-onda", "anim-cheio");
  delete document.documentElement.dataset.anim;
  raizEstilo.removeProperty("--fundo-img");
}

// Temas animados: o desenho de cada um está na seção 15 (canvas); a cor vem do tema
const FUNDOS_ANIMADOS = [
  {
    id: "onda",
    nome: "Onda",
    prev:
      '<path d="M-5 120C20 70 40 130 62 90S90 50 105 60" stroke-width="2.2" opacity=".95"/>' +
      '<path d="M-5 128C20 78 40 138 62 98S90 58 105 68" stroke-width="1.2" opacity=".6"/>' +
      '<path d="M-5 136C20 86 40 146 62 106S90 66 105 76" stroke-width="1.2" opacity=".4"/>' +
      '<path d="M-5 100C25 60 45 100 70 62S95 30 105 36" stroke-width="1.2" opacity=".5"/>',
  },
  {
    id: "brasas",
    nome: "Brasas",
    prev:
      '<g fill="currentColor" stroke="none"><circle cx="22" cy="118" r="3"/><circle cx="46" cy="96" r="2"/><circle cx="68" cy="124" r="2.6"/><circle cx="80" cy="82" r="1.8"/><circle cx="34" cy="62" r="1.6"/><circle cx="58" cy="48" r="2.2"/><circle cx="84" cy="30" r="1.4"/><circle cx="18" cy="34" r="1.2"/></g>',
  },
  {
    id: "chuva",
    nome: "Chuva",
    prev:
      '<path d="M20 20 12 52M44 6 36 38M68 30 60 62M90 12 82 44M30 80 22 112M58 90 50 122M82 76 74 108" stroke-width="1.6" opacity=".8"/>',
  },
  {
    id: "estrelas",
    nome: "Estrelas",
    prev:
      '<g fill="currentColor" stroke="none"><circle cx="20" cy="30" r="2"/><circle cx="62" cy="18" r="1.2"/><circle cx="84" cy="52" r="2.2"/><circle cx="38" cy="74" r="1.2"/><circle cx="70" cy="100" r="1.8"/><circle cx="16" cy="108" r="1.2"/><circle cx="50" cy="126" r="2"/><circle cx="90" cy="120" r="1"/></g>',
  },
  {
    id: "brilho",
    nome: "Brilho",
    prev:
      '<g fill="currentColor" stroke="none"><circle cx="50" cy="156" r="100" opacity=".1"/><circle cx="50" cy="156" r="74" opacity=".13"/><circle cx="50" cy="156" r="50" opacity=".18"/><circle cx="50" cy="156" r="28" opacity=".26"/><circle cx="50" cy="156" r="12" opacity=".4"/></g>',
  },
  {
    id: "camadas",
    nome: "Camadas",
    prev:
      '<g fill="currentColor" stroke="none"><path d="M8 60Q8 50 20 44L96 8V142L20 100Q8 94 8 84Z" opacity=".22"/><path d="M30 64Q30 54 42 48L100 20V130L42 104Q30 98 30 88Z" opacity=".28"/><path d="M54 66Q54 58 64 52L100 36V114L64 100Q54 94 54 86Z" opacity=".34"/></g>',
  },
  {
    id: "fluido",
    nome: "Fluido",
    prev:
      '<path d="M0 60C30 52 56 70 62 96S40 130 50 150H0Z" fill="currentColor" stroke="none" opacity=".3"/><path d="M0 60C30 52 56 70 62 96S40 130 50 150" stroke-width="2.4"/><path d="M100 96C80 110 76 140 84 150H100Z" fill="currentColor" stroke="none" opacity=".3"/>',
  },
  {
    id: "fios",
    nome: "Fios",
    prev:
      '<path d="M24 148C-4 112 70 100 50 70S20 36 60 6M32 148C8 112 74 102 56 72S28 38 64 8M40 148C20 114 78 104 62 74S36 40 68 10M48 148C32 116 82 106 68 76S44 42 72 12M56 148C44 118 86 108 74 78S52 44 76 14M64 148C56 120 90 110 80 80S60 46 80 16" stroke-width="1" opacity=".85"/>',
  },
  {
    id: "aurora",
    nome: "Aurora",
    prev:
      '<path d="M10 72V34M18 68V24M26 64V18M34 62V26M42 60V16M50 62V22M58 66V28M66 70V36M74 72V42M82 70V34M90 66V28" stroke-width="4" opacity=".7"/>' +
      '<path d="M10 112V82M18 108V74M26 104V70M34 102V78M42 100V68M50 102V74M58 106V80M66 110V88M74 112V92M82 110V86M90 106V80" stroke-width="4" opacity=".4"/>',
  },
  {
    id: "nevoa",
    nome: "Névoa",
    prev:
      '<g fill="currentColor" stroke="none"><ellipse cx="30" cy="112" rx="50" ry="22" opacity=".2"/><ellipse cx="72" cy="92" rx="42" ry="18" opacity=".17"/><ellipse cx="38" cy="66" rx="52" ry="20" opacity=".14"/><ellipse cx="72" cy="36" rx="38" ry="16" opacity=".11"/><ellipse cx="30" cy="16" rx="34" ry="12" opacity=".08"/></g>',
  },
  {
    id: "relevo",
    nome: "Relevo",
    prev:
      '<path d="M-4 44C20 18 70 22 98 52S80 108 40 100-14 72-4 44Z" stroke-width="1" opacity=".85"/>' +
      '<path d="M12 50C30 32 66 36 84 56S72 92 44 88 2 68 12 50Z" stroke-width="1" opacity=".7"/>' +
      '<path d="M28 56C40 46 60 48 68 60S60 78 46 76 20 66 28 56Z" stroke-width="1" opacity=".6"/>' +
      '<path d="M-6 130C20 112 56 124 70 140S84 150 100 146M-6 142C18 126 50 136 62 150" stroke-width="1" opacity=".6"/>',
  },
];

let fundoToken = 0;
async function aplicarFundo() {
  const meu = ++fundoToken;
  const id = state.fundo;
  if (!id) return limparFundoVisual();
  if (FUNDOS_ANIMADOS.some((f) => f.id === id)) {
    // Tema animado (canvas): sem imagem, a cor vem do tema
    limparFundoVisual();
    document.documentElement.dataset.anim = id;
    document.documentElement.classList.toggle("anim-cheio", id !== "onda"); // a onda fica só na base
    document.documentElement.classList.add("tema-onda");
    return;
  }
  const url = id === "custom" ? state.fundoImg : await resolverFundoVinc(id);
  if (meu !== fundoToken) return; // chegou outra escolha enquanto carregava
  if (!url) return limparFundoVisual();
  raizEstilo.setProperty("--fundo-img", 'url("' + url + '")');
  document.documentElement.classList.add("tem-fundo");
}

function marcarFundoAtivo() {
  fundoScroll.querySelectorAll(".fundo-card").forEach((c) => {
    const ativo = (c.dataset.fundo || "") === (state.fundo || "");
    c.classList.toggle("active", ativo);
    c.setAttribute("aria-pressed", ativo ? "true" : "false");
  });
}

function escolherFundo(id) {
  state.fundo = id;
  // Fundo de vínculo paranormal: o tema da ficha assume a cor de destaque do próprio vínculo
  const vinc = PARANORMAL.find((p) => p.id === id);
  if (vinc) {
    const cor = (vinc.cor || itemColor(vinc.ponto)).toLowerCase();
    escolherTema(cor, apoioPadrao(cor));
  }
  save();
  aplicarFundo();
  marcarFundoAtivo();
}

function criarCardFundo(id, nome, cor) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "fundo-card";
  b.dataset.fundo = id || "";
  if (cor) b.style.setProperty("--fc", cor);
  b.title = nome;
  const rotulo = document.createElement("span");
  rotulo.className = "fundo-nome";
  rotulo.textContent = nome;
  const ck = document.createElement("span");
  ck.className = "fundo-ck";
  ck.innerHTML = ICON_CHECK;
  b.append(rotulo, ck);
  // Bolinha com a cor de destaque que este fundo aplica ao tema
  if (cor) {
    const dot = document.createElement("span");
    dot.className = "fundo-cor";
    dot.title = "Cor de destaque " + cor;
    b.appendChild(dot);
  }
  return b;
}

function renderFundoCards() {
  const pos = fundoScroll.scrollLeft;
  fundoScroll.innerHTML = "";

  // Sem fundo
  const nenhum = criarCardFundo(null, "Sem fundo");
  nenhum.classList.add("vazio");
  nenhum.insertAdjacentHTML(
    "afterbegin",
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M6.3 6.3l11.4 11.4"/></svg>',
  );
  nenhum.addEventListener("click", () => escolherFundo(null));
  fundoScroll.appendChild(nenhum);

  // Temas animados, na cor de destaque do tema
  FUNDOS_ANIMADOS.forEach((f) => {
    const card = criarCardFundo(f.id, f.nome);
    card.style.setProperty("--fc", "var(--perfil-primary)");
    card.insertAdjacentHTML(
      "afterbegin",
      '<svg class="fundo-onda-prev" viewBox="0 0 100 150" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">' +
        f.prev +
        "</svg>",
    );
    card.addEventListener("click", () => escolherFundo(f.id));
    fundoScroll.appendChild(card);
  });

  // Fundos dos vínculos: só os desbloqueados (vinculados)
  PARANORMAL.filter((p) => state.paranormal[p.id]).forEach((p) => {
    const card = criarCardFundo(p.id, p.nome, p.cor || itemColor(p.ponto));
    card.hidden = true; // só aparece se a imagem existir na pasta icones/
    resolverFundoVinc(p.id).then((url) => {
      if (!url) return;
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      img.draggable = false;
      card.prepend(img);
      card.hidden = false;
    });
    card.addEventListener("click", () => escolherFundo(p.id));
    fundoScroll.appendChild(card);
  });

  // Personalizado: carrega uma imagem do aparelho
  const custom = criarCardFundo("custom", "Personalizado");
  if (state.fundoImg) {
    const img = document.createElement("img");
    img.src = state.fundoImg;
    img.alt = "";
    img.draggable = false;
    custom.prepend(img);
  } else {
    custom.classList.add("vazio", "tracejado");
    custom.insertAdjacentHTML("afterbegin", ICON_TEMA_NOVO);
  }
  custom.addEventListener("click", () => {
    // sem imagem ainda, ou já em uso: abre para escolher/trocar; senão apenas ativa
    if (!state.fundoImg || state.fundo === "custom") fundoFile.click();
    else escolherFundo("custom");
  });
  fundoScroll.appendChild(custom);

  marcarFundoAtivo();
  fundoScroll.scrollLeft = pos;
}

// Reduz a imagem para não estourar o armazenamento do navegador
function carregarFundoCustom(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const MAX = 1280;
      const escala = Math.min(1, MAX / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * escala);
      c.height = Math.round(img.height * escala);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      state.fundoImg = c.toDataURL("image/jpeg", 0.82);
      state.fundo = "custom";
      save();
      aplicarFundo();
      renderFundoCards();
    };
    img.onerror = () => aviso("Não foi possível abrir essa imagem.");
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
fundoFile.addEventListener("change", () => {
  const f = fundoFile.files[0];
  if (f) carregarFundoCustom(f);
  fundoFile.value = "";
});

// Mouse: segurar o clique e arrastar desliza a faixa (no celular o toque já rola sozinho)
(function () {
  let x0 = 0, rolagem0 = 0, id = null, arrastou = false;
  fundoScroll.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    id = e.pointerId;
    x0 = e.clientX;
    rolagem0 = fundoScroll.scrollLeft;
    arrastou = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (id === null || e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!arrastou && Math.abs(dx) < 5) return;
    if (!arrastou) {
      arrastou = true;
      fundoScroll.classList.add("arrastando");
    }
    fundoScroll.scrollLeft = rolagem0 - dx;
  });
  const soltar = (e) => {
    if (id === null || (e && e.pointerId !== id)) return;
    id = null;
    fundoScroll.classList.remove("arrastando");
  };
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
  // Um arrasto não conta como clique no card
  fundoScroll.addEventListener(
    "click",
    (e) => {
      if (arrastou) {
        e.stopPropagation();
        e.preventDefault();
        arrastou = false;
      }
    },
    true,
  );
  fundoScroll.addEventListener("dragstart", (e) => e.preventDefault());
})();

// Roda do mouse desliza a faixa de lado (no celular basta arrastar)
fundoScroll.addEventListener(
  "wheel",
  (e) => {
    const max = fundoScroll.scrollWidth - fundoScroll.clientWidth;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || max <= 0) return;
    if ((e.deltaY > 0 && fundoScroll.scrollLeft < max) || (e.deltaY < 0 && fundoScroll.scrollLeft > 0)) {
      fundoScroll.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  },
  { passive: false },
);

/* ========================================================================
   05 · STATUS: PV, SANIDADE E ATRIBUTOS
   Regras das barras, gráficos radar e renderização das barras.
   ======================================================================== */

/* ----- Regras de PV e Sanidade ----- */
const pvExtra = () => (state.vigor.cur || 0) * PV_POR_VIGOR;
// Máximo real da barra (para o PV: máximo base + Vigor)
const maxReal = (b) => b.max + (b === state.pv ? pvExtra() : 0);

// Estado da Sanidade: Obsessão a partir de 20; Tremor se passar do Intelecto
function sanState() {
  const san = state.san.cur;
  if (san >= SAN_OBSESSAO) return "obsessao";
  if (san > state.intelecto.cur) return "tremor";
  return "";
}

/* ----- Gráficos radar ----- */
function renderChart(ch) {
  const root = document.getElementById(ch.id);
  const n = ch.keys.length;
  const pt = (r, i) => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [ch.cx + r * Math.cos(a), ch.cy + r * Math.sin(a)];
  };
  const f = (p) => p[0].toFixed(2) + " " + p[1].toFixed(2);
  const poly = (radii) =>
    radii.map((r, i) => (i ? "L" : "M") + f(pt(r, i))).join(" ") + " Z";

  const vals = ch.keys.map((k) => state[k].cur);
  const colors = ch.keys.map(itemColor);
  // A escala cresce de 5 em 5 conforme o maior valor
  const max = Math.max(5, Math.ceil(Math.max(...vals) / 5) * 5);

  // Ícones nos vértices, cada um com a sua cor
  root.querySelectorAll(".attr").forEach((el) => {
    const i = ch.keys.indexOf(el.dataset.attr);
    const [x, y] = pt(ch.RI, i);
    el.querySelector(".attr-val").textContent = vals[i];
    el.style.left = x + "%";
    el.style.top = (y / VBH) * 100 + "%";
    el.dataset.pos = ch.pos[i];
    el.style.setProperty("--c", colors[i]);
  });

  // Anéis e eixos
  let rings = "";
  for (let k = 1; k <= 5; k++)
    rings += '<path d="' + poly(Array(n).fill((ch.R * k) / 5)) + '"/>';
  root.querySelector(".rings").innerHTML = rings;
  root.querySelector(".axes").innerHTML = ch.keys
    .map(
      (_, i) =>
        '<line x1="' +
        ch.cx +
        '" y1="' +
        ch.cy +
        '" x2="' +
        pt(ch.R, i)[0].toFixed(2) +
        '" y2="' +
        pt(ch.R, i)[1].toFixed(2) +
        '"/>',
    )
    .join("");

  // Área preenchida: cada lado faz degradê entre a cor de um vértice e a do próximo
  const radii = vals.map((v) => (ch.R * v) / max);
  let shapes = "";
  ch.keys.forEach((_, i) => {
    const j = (i + 1) % n;
    const a = pt(radii[i], i),
      b = pt(radii[j], j);
    const gid = ch.id + "-g" + i;
    shapes +=
      '<linearGradient id="' +
      gid +
      '" gradientUnits="userSpaceOnUse" x1="' +
      a[0] +
      '" y1="' +
      a[1] +
      '" x2="' +
      b[0] +
      '" y2="' +
      b[1] +
      '"><stop offset="0" stop-color="' +
      colors[i] +
      '"/><stop offset="1" stop-color="' +
      colors[j] +
      '"/></linearGradient>';
    shapes +=
      '<path d="M' +
      ch.cx +
      " " +
      ch.cy +
      " L" +
      f(a) +
      " L" +
      f(b) +
      ' Z" fill="url(#' +
      gid +
      ')" fill-opacity=".42"/>';
    shapes +=
      '<path d="M' +
      f(a) +
      " L" +
      f(b) +
      '" fill="none" stroke="url(#' +
      gid +
      ')" stroke-width=".9" stroke-linecap="round"/>';
  });
  root.querySelector(".shapes").innerHTML = shapes;

  root.querySelector(".dots").innerHTML = radii
    .map(
      (r, i) =>
        '<circle cx="' +
        pt(r, i)[0].toFixed(2) +
        '" cy="' +
        pt(r, i)[1].toFixed(2) +
        '" r="1.3" fill="' +
        colors[i] +
        '"/>',
    )
    .join("");
}

function renderAttrs() {
  CHARTS.forEach(renderChart);
}

/* ----- Barras ----- */
// Estado da Sanidade na última desenhada (null = ficha recém-aberta: não toca som)
let sanAnt = null;
function renderBars() {
  document.querySelectorAll(".bar").forEach((el) => {
    const key = el.dataset.bar;
    const b = state[key];
    const total = maxReal(b);
    if (b.cur > total) b.cur = total; // ex.: o Vigor foi reduzido
    el.querySelector(".bar-val").textContent = b.cur + " / " + total;
    el.querySelector(".bar-fill").style.width =
      (total > 0 ? (b.cur / total) * 100 : 0) + "%";

    let st = "";
    if (key === "pv" && b.cur <= PV_CRITICO) st = "critico";
    if (key === "san") st = sanState();
    el.dataset.state = st;
    el.querySelector(".bar-state").textContent = STATE_LABELS[st] || "";
  });

  // Efeitos no ícone do personagem
  const san = sanState();
  // Som só ao ENTRAR em Tremor ou Obsessão (não ao abrir a ficha nem ao sair)
  if (sanAnt !== null && san !== sanAnt && (san === "tremor" || san === "obsessao"))
    tocarAudio(san);
  sanAnt = san;
  avatarBtn.classList.toggle("shake", san === "tremor");
  avatarBtn.classList.toggle("obsessed", san === "obsessao");
}

/* ========================================================================
   06 · PERÍCIAS
   Configuração de dado de cada perícia e lista na ficha.
   ======================================================================== */

function periciaCfg(p) {
  const o = state.pericias[p.id] || {};
  return {
    qtd: o.qtd ?? 1,
    dado: o.dado ?? null,
    bonus: o.bonus ?? 0,
  };
}

function formatDado(c) {
  const b = c.bonus ? (c.bonus > 0 ? "+" : "-") + Math.abs(c.bonus) : "";
  return c.dado ? c.qtd + c.dado + b : b || "sem rolagem";
}

function renderPericias() {
  const box = document.getElementById("pericias");
  box.innerHTML = "";
  PERICIAS.forEach((p) => {
    const it = ITEMS[p.attr] || { abbr: "?", cssVar: "--muted" };
    const row = document.createElement("button");
    row.type = "button";
    row.className = "pericia";
    row.style.setProperty("--c", "var(" + it.cssVar + ")");
    const cfg = periciaCfg(p);
    const nome = document.createElement("span");
    nome.className = "pericia-nome";
    nome.textContent = p.nome;
    const attr = document.createElement("span");
    attr.className = "pericia-attr";
    attr.textContent = it.abbr;
    const dado = document.createElement("span");
    dado.className = "pericia-dado roll";
    dado.setAttribute("role", "img");
    dado.setAttribute("aria-label", formatDado(cfg));
    dado.innerHTML = rollHTML(cfg, true);
    dado.classList.toggle("roll-many", !!cfg.dado && cfg.qtd >= 4 && cfg.qtd <= 5);
    row.append(nome, attr, dado);
    row.addEventListener("click", () => openPericia(p));
    box.appendChild(row);
  });
}

/* ========================================================================
   07 · POPUP DE EDIÇÃO
   Um único popup edita barras, atributos e perícias.
   ======================================================================== */

/* ----- Elementos e estado ----- */
const modal = document.getElementById("modal");
const sheet = document.getElementById("sheet");
const curInput = document.getElementById("curInput");
const maxInput = document.getElementById("maxInput");
let editing = null;
let editingPericia = null;

const diceFields = document.getElementById("diceFields");
const dicePicker = document.getElementById("dicePicker");
const dicePreview = document.getElementById("dicePreview");
const qtdInput = document.getElementById("qtdInput");
const bonusInput = document.getElementById("bonusInput");

/* ----- Barras e atributos ----- */
function clampBar(b) {
  if ("max" in b) {
    b.max = Math.max(1, Math.round(b.max) || 1);
    b.cur = Math.min(maxReal(b), Math.max(0, Math.round(b.cur) || 0));
  } else {
    b.cur = Math.max(0, Math.round(b.cur) || 0);
  }
}

function syncModal() {
  const b = state[editing];
  curInput.value = b.cur;
  maxInput.value = b.max ?? "";
  const extra = editing === "pv" ? pvExtra() : 0;
  document.querySelector("#maxField label").textContent = "Valor máximo";
  // Bônus do Vigor ao lado da caixa do valor máximo (na cor do Vigor)
  const maxStepper = document.querySelector("#maxField .stepper");
  let maxBonus = maxStepper.querySelector(".stepper-bonus");
  if (!maxBonus) {
    maxBonus = document.createElement("span");
    maxBonus.className = "stepper-bonus";
    maxStepper.appendChild(maxBonus);
  }
  maxBonus.hidden = !extra;
  maxBonus.textContent = extra ? "+" + extra : "";
  maxBonus.title = extra ? "Bônus de Vigor" : "";
  renderBars();
  renderAttrs();
  const barEl = document.querySelector('.bar[data-bar="' + editing + '"]');
  if (barEl)
    sheet.style.setProperty(
      "--c",
      getComputedStyle(barEl).getPropertyValue("--c").trim(),
    );
  save();
}

function openModal(key) {
  editing = key;
  const isBar = key === "pv" || key === "san";
  document.getElementById("modalTitle").textContent = isBar
    ? TITLES[key]
    : ITEMS[key].name;
  sheet.style.setProperty(
    "--c",
    isBar ? "var(--bar-" + key + ")" : "var(" + ITEMS[key].cssVar + ")",
  );
  editingPericia = null;
  document.getElementById("curField").style.display = "";
  document.getElementById("diceFields").style.display = "none";
  document.getElementById("maxField").style.display = isBar ? "" : "none";
  document.getElementById("curLabel").textContent = isBar
    ? "Valor atual"
    : "Valor";
  syncModal();
  modal.classList.add("open");
}

function closeModal() {
  modal.classList.remove("open");
  editing = null;
  editingPericia = null;
}

document
  .querySelectorAll(".bar")
  .forEach((el) =>
    el.addEventListener("click", () => openModal(el.dataset.bar)),
  );

document
  .querySelectorAll(".attr")
  .forEach((el) =>
    el.addEventListener("click", () => openModal(el.dataset.attr)),
  );

sheet.querySelectorAll("[data-act]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const b = state[editing];
    const act = btn.dataset.act;
    if (act === "cur+") b.cur += 1;
    if (act === "cur-") b.cur -= 1;
    if (act === "max+") b.max += 1;
    if (act === "max-") b.max -= 1;
    clampBar(b);
    syncModal();
  }),
);

curInput.addEventListener("change", () => {
  const b = state[editing];
  b.cur = parseInt(curInput.value, 10);
  clampBar(b);
  syncModal();
});
maxInput.addEventListener("change", () => {
  const b = state[editing];
  b.max = parseInt(maxInput.value, 10);
  clampBar(b);
  syncModal();
});

/* ----- Perícias (dado e bônus) ----- */
DADOS.forEach((d) => {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.dado = d;
  b.setAttribute("aria-label", d);
  b.innerHTML = dieSVG(d);
  b.addEventListener("click", () =>
    setPericia({ dado: periciaCfg(editingPericia).dado === d ? null : d }),
  );
  dicePicker.appendChild(b);
});

function clampInt(v, min, max, fallback) {
  v = Math.round(Number(v));
  if (Number.isNaN(v)) v = fallback;
  return Math.min(max, Math.max(min, v));
}

function syncPericia(animar) {
  const cfg = periciaCfg(editingPericia);
  qtdInput.value = cfg.qtd;
  bonusInput.value = cfg.bonus;
  dicePreview.innerHTML = rollHTML(cfg);
  dicePreview.setAttribute("aria-label", formatDado(cfg));

  // Sem dado escolhido: a quantidade some e o bônus fica centralizado (com animação)
  const qtdField = document.getElementById("qtdField");
  const bonusField = diceFields.querySelector(":scope > .field:nth-child(4)");
  const semDado = !cfg.dado;
  const mudou =
    animar &&
    diceFields.classList.contains("sem-dado") !== semDado &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const antes = mudou ? bonusField.getBoundingClientRect() : null;
  qtdField.style.display = semDado ? "none" : "";
  diceFields.classList.toggle("sem-dado", semDado);
  if (mudou) {
    const depois = bonusField.getBoundingClientRect();
    const dx = antes.left + antes.width / 2 - (depois.left + depois.width / 2);
    bonusField.animate(
      [{ transform: "translateX(" + dx + "px)" }, { transform: "none" }],
      { duration: 340, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
    if (!semDado)
      qtdField.animate(
        [
          { opacity: 0, transform: "scale(0.85)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 280, easing: "ease-out" },
      );
  }
  dicePicker
    .querySelectorAll("button")
    .forEach((b) =>
      b.classList.toggle("active", b.dataset.dado === (cfg.dado || "")),
    );
  renderPericias();
  save();
}

function setPericia(patch) {
  const cfg = { ...periciaCfg(editingPericia), ...patch };
  cfg.qtd = clampInt(cfg.qtd, 1, 99, 1);
  cfg.bonus = clampInt(cfg.bonus, -99, 99, 0);
  state.pericias[editingPericia.id] = cfg;
  syncPericia(true);
}

function openPericia(p) {
  const it = ITEMS[p.attr] || { cssVar: "--muted" };
  editing = null;
  editingPericia = p;
  document.getElementById("modalTitle").textContent = p.nome;
  sheet.style.setProperty("--c", "var(" + it.cssVar + ")");
  document.getElementById("curField").style.display = "none";
  document.getElementById("maxField").style.display = "none";
  diceFields.style.display = "";
  syncPericia();
  modal.classList.add("open");
}

diceFields.querySelectorAll("[data-dact]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const cfg = periciaCfg(editingPericia);
    const act = btn.dataset.dact;
    if (act === "qtd+") setPericia({ qtd: cfg.qtd + 1 });
    if (act === "qtd-") setPericia({ qtd: cfg.qtd - 1 });
    if (act === "bonus+") setPericia({ bonus: cfg.bonus + 1 });
    if (act === "bonus-") setPericia({ bonus: cfg.bonus - 1 });
  }),
);
qtdInput.addEventListener("change", () =>
  setPericia({ qtd: qtdInput.value }),
);
bonusInput.addEventListener("change", () =>
  setPericia({ bonus: bonusInput.value }),
);

/* ----- Fechar o popup ----- */
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

/* ========================================================================
   08 · VÍNCULOS PARANORMAIS
   Vínculos que ligam o personagem aos pontos ocultos.
   ======================================================================== */

/* ----- Elementos da página ----- */
const paraGrid = document.getElementById("paraGrid");
const paraModal = document.getElementById("paraModal");
const paraBind = document.getElementById("paraBind");
let paraOpen = null;

/* ----- Lista ----- */
function renderParanormal() {
  paraGrid.innerHTML = "";
  PARANORMAL.forEach((p) => {
    const bound = !!state.paranormal[p.id];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "para" + (bound ? " bound" : "");
    b.style.setProperty("--c", p.cor || itemColor(p.ponto));
    b.innerHTML =
      '<span class="para-circle">' +
      p.icone +
      '<span class="para-tag">' +
      ICON_CHECK +
      "</span></span>";
    const name = document.createElement("span");
    name.className = "para-name";
    name.textContent = p.nome;
    b.appendChild(name);
    b.addEventListener("click", () => openPara(p.id));
    paraGrid.appendChild(b);
  });
  // Destaca o ponto oculto ligado a cada vínculo ativo
  document.querySelectorAll("#radar-hidden .attr").forEach((el) => {
    const on = PARANORMAL.some(
      (p) => p.ponto === el.dataset.attr && state.paranormal[p.id],
    );
    el.classList.toggle("bound", on);
  });
}

/* ----- Popup ----- */
function syncPara() {
  const p = PARANORMAL.find((x) => x.id === paraOpen);
  if (!p) return;
  const bound = !!state.paranormal[p.id];
  paraBind.textContent = bound ? "Desvincular" : "Vincular";
  paraBind.classList.toggle("ghost", bound);
  document.getElementById("paraBig").classList.toggle("bound", bound);
}

function openPara(id) {
  const p = PARANORMAL.find((x) => x.id === id);
  paraOpen = id;
  paraModal.style.setProperty("--c", p.cor || itemColor(p.ponto));
  document.getElementById("paraBig").innerHTML = p.icone;
  document.getElementById("paraTitle").textContent = p.nome;
  document.getElementById("paraPoint").textContent =
    "Ponto oculto: " + ITEMS[p.ponto].name;
  document.getElementById("paraDesc").textContent = p.descricao;
  syncPara();
  paraModal.classList.add("open");
}

function closePara() {
  paraModal.classList.remove("open");
  paraOpen = null;
}

paraBind.addEventListener("click", () => {
  tocarAudio(state.paranormal[paraOpen] ? "desvincular" : "vincular");
  state.paranormal[paraOpen] = !state.paranormal[paraOpen];
  if (!state.paranormal[paraOpen] && state.fundo === paraOpen) {
    state.fundo = null; // o fundo só vale enquanto o vínculo está desbloqueado
    aplicarFundo();
  }
  save();
  renderParanormal();
  closePara();
});
paraModal.addEventListener("click", (e) => {
  if (e.target === paraModal) closePara();
});

/* ========================================================================
   09 · VÍNCULOS SOCIAIS
   Pessoas importadas por .json, com medidor de proximidade.
   ======================================================================== */

/* ----- Elementos da página ----- */
const socialList = document.getElementById("socialList");
const socialAddBtn = document.getElementById("socialAdd");
const mqDesk = window.matchMedia(
  "(min-width: 1100px) and (min-height: 600px)",
);
const socialFile = document.getElementById("socialFile");

/* ----- Cor de destaque ----- */
// Vem do arquivo importado; sem ela, sorteia uma cor livre da paleta
const corValida = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
function corAleatoria() {
  const usadas = state.social.map((x) => x.cor);
  const livres = PALETA.filter((c) => !usadas.includes(c));
  const base = livres.length ? livres : PALETA;
  return base[Math.floor(Math.random() * base.length)];
}

/* ----- Cartões ----- */
function renderSocial() {
  socialList.innerHTML = "";
  state.social.forEach((s) => {
    const est = SOCIAL_ESTAGIOS[s.nivel - 1] || SOCIAL_ESTAGIOS[0];
    const card = document.createElement("div");
    card.className = "social";
    card.style.setProperty("--hc", est.cor);
    if (!corValida(s.cor)) {
      s.cor = corAleatoria();
      save();
    }
    card.style.setProperty("--ac", s.cor);

    // Imagem e nome vêm do arquivo importado e não podem ser editados aqui
    const av = document.createElement("div");
    av.className = "social-avatar";
    if (s.img) {
      const im = document.createElement("img");
      im.src = s.img;
      im.alt = "";
      av.appendChild(im);
    } else av.innerHTML = ICON_PERSON;

    const main = document.createElement("div");
    main.className = "social-main";
    const name = document.createElement("div");
    name.className = "social-name";
    name.textContent = s.nome || "Sem nome";

    const row = document.createElement("div");
    row.className = "hearts-row";
    for (let i = 1; i <= 5; i++) {
      const h = document.createElement("button");
      h.type = "button";
      h.className =
        "heart" + (i <= s.nivel ? " on" : "") + (s.nivel === 5 ? " glow" : "");
      h.innerHTML = ICON_HEART;
      h.setAttribute("aria-label", SOCIAL_ESTAGIOS[i - 1].nome);
      h.addEventListener("click", () => {
        if (i > s.nivel) tocarAudio("coracao");
        else if (i < s.nivel) tocarAudio("perdeCoracao");
        s.nivel = i;
        save();
        renderSocial();
      });
      row.appendChild(h);
    }
    const stage = document.createElement("span");
    stage.className = "social-stage";
    stage.textContent = est.nome;
    row.appendChild(stage);

    main.append(name, row);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "social-del";
    del.setAttribute("aria-label", "Remover");
    del.innerHTML = ICON_X;
    del.addEventListener("click", () => {
      pedirConfirmacao(
        "Remover " + (s.nome || "este vínculo") + " da ficha?",
        () => {
          state.social = state.social.filter((x) => x.id !== s.id);
          save();
          renderSocial();
        },
      );
    });

    card.append(av, main, del);
    card.title = s.nome;
    // No desktop só o ícone aparece; tocar nele abre as opções
    card.addEventListener("click", () => {
      if (mqDesk.matches) abrirSocial(s.id);
    });
    socialList.appendChild(card);
  });
  // O botão de importar fica na próxima posição livre
  socialList.appendChild(socialAddBtn);
}

/* ----- Popup do vínculo ----- */
const socialModal = document.getElementById("socialModal");
let socialOpen = null;
function syncSocial() {
  const s = state.social.find((x) => x.id === socialOpen);
  if (!s) return fecharSocial();
  const est = SOCIAL_ESTAGIOS[s.nivel - 1] || SOCIAL_ESTAGIOS[0];
  socialModal.style.setProperty("--c", est.cor);
  socialModal.style.setProperty("--hc", est.cor);
  socialModal.style.setProperty("--ac", s.cor);
  const big = document.getElementById("socialBig");
  big.innerHTML = "";
  if (s.img) {
    const im = document.createElement("img");
    im.src = s.img;
    im.alt = "";
    big.appendChild(im);
  } else big.innerHTML = ICON_PERSON;
  document.getElementById("socialTitle").textContent =
    s.nome || "Sem nome";
  document.getElementById("socialStage").textContent = est.nome;
  const hearts = document.getElementById("socialHearts");
  hearts.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const h = document.createElement("button");
    h.type = "button";
    h.className =
      "heart" + (i <= s.nivel ? " on" : "") + (s.nivel === 5 ? " glow" : "");
    h.innerHTML = ICON_HEART;
    h.setAttribute("aria-label", SOCIAL_ESTAGIOS[i - 1].nome);
    h.addEventListener("click", () => {
      if (i > s.nivel) tocarAudio("coracao");
      else if (i < s.nivel) tocarAudio("perdeCoracao");
      s.nivel = i;
      save();
      renderSocial();
      syncSocial();
    });
    hearts.appendChild(h);
  }
}
function abrirSocial(id) {
  socialOpen = id;
  socialModal.classList.add("open");
  syncSocial();
}
function fecharSocial() {
  socialModal.classList.remove("open");
  socialOpen = null;
}
socialModal.addEventListener("click", (e) => {
  if (e.target === socialModal) fecharSocial();
});
document.getElementById("socialRemove").addEventListener("click", () => {
  const s = state.social.find((x) => x.id === socialOpen);
  if (!s) return;
  fecharSocial();
  pedirConfirmacao(
    "Remover " + (s.nome || "este vínculo") + " da ficha?",
    () => {
      state.social = state.social.filter((x) => x.id !== s.id);
      save();
      renderSocial();
    },
  );
});

/* ----- Importação (.json do editor de vínculos) ----- */
function lerVinculos(data) {
  let lista = [];
  if (Array.isArray(data)) lista = data;
  else if (data && Array.isArray(data.vinculos)) lista = data.vinculos;
  else if (data && typeof data === "object") lista = [data];
  return lista
    .filter((v) => v && typeof v.nome === "string")
    .map((v) => ({
      id:
        typeof v.id === "string" && v.id
          ? v.id.slice(0, 60)
          : "i" + Date.now() + Math.random().toString(36).slice(2, 6),
      nome: v.nome.trim().slice(0, 60),
      img:
        typeof v.img === "string" && /^data:image\//.test(v.img)
          ? v.img
          : "",
      cor: corValida(v.cor) ? v.cor : "",
    }));
}

document.getElementById("socialAdd").addEventListener("click", () => {
  socialFile.click();
});

socialFile.addEventListener("change", async () => {
  const files = [...socialFile.files];
  socialFile.value = "";
  let novos = 0,
    atualizados = 0,
    falhas = 0;
  for (const f of files) {
    try {
      const itens = lerVinculos(JSON.parse(await f.text()));
      if (!itens.length) falhas++;
      itens.forEach((v) => {
        const ex = state.social.find((x) => x.id === v.id);
        if (ex) {
          // Já existe: atualiza nome e imagem, mantém o medidor
          ex.nome = v.nome;
          ex.img = v.img;
          if (v.cor) ex.cor = v.cor;
          atualizados++;
        } else {
          state.social.push({ ...v, cor: v.cor || corAleatoria(), nivel: 1 });
          novos++;
        }
      });
    } catch (e) {
      falhas++;
    }
  }
  save();
  renderSocial();
  const msg = [];
  if (novos) msg.push(novos + " importado(s)");
  if (atualizados) msg.push(atualizados + " atualizado(s)");
  if (falhas) msg.push(falhas + " arquivo(s) inválido(s)");
  if (msg.length) aviso(msg.join(", ") + ".");
});

/* ========================================================================
   10 · ROLAGENS
   Bandeja de dados, mesa de rolagem, histórico e modo re-roll.
   ======================================================================== */

(function () {
  /* ----- Configuração e elementos da página ----- */
  const FACES = [4, 6, 8, 10, 12, 20, 100]; // dados da bandeja (o último botão é o bônus)
  const TODAS = [4, 6, 8, 10, 12, 20, 100]; // ordem do resumo (ex.: "2d6 + 1d100")
  const MAX_POR_DADO = 20;
  const fila = {};
  FACES.forEach((f) => (fila[f] = 0));

  const arena = document.getElementById("arena");
  const layer = document.getElementById("diceLayer");
  const totalEl = document.getElementById("rollTotal");
  const subEl = document.getElementById("rollSub");
  const tray = document.getElementById("diceTray");
  const rollBtn = document.getElementById("rollBtn");
  rollBtn.innerHTML = ICONE_ROLAR; // ícone vem de assets.js
  const clearBtn = document.getElementById("clearBtn");
  const attrBtn = document.getElementById("attrBtn");
  const periciaBtn = document.getElementById("periciaBtn");
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ----- Estado da mesa ----- */
  if (!Array.isArray(state.historico)) state.historico = [];
  const MAX_HIST = 50;
  let rolados = []; // dados que estão na mesa (ficam até serem removidos)
  let bonus = 0; // bônus manual (botão no fim da bandeja)
  let bonusPericia = 0; // soma dos bônus das perícias rolagadas
  let attrSel = null; // atributo escolhido
  let periciaSel = null; // perícia escolhida para a próxima rolagem
  let uid = 0;
  let rolando = false;
  let epoca = 0; // muda a cada troca de ficha; animações antigas se descartam

  /* ----- Utilitários ----- */
  const rand = (n) => 1 + Math.floor(Math.random() * n);
  const sinal = (n) => (n < 0 ? "−" : "+") + Math.abs(n);

  /* ----- Dado com valor sorteado ----- */
  function dieValueSVG(faces, valor) {
    const shape = DIE_SHAPES[faces] || DIE_SHAPES[100];
    const y = faces === 4 ? 14.6 : 12.4;
    return (
      '<svg class="roll-die" viewBox="0 0 24 24" aria-hidden="true" data-die="' +
      faces +
      '"' +
      (DIE_SHAPES[faces] ? "" : ' data-custom="1"') +
      ">" +
      shape +
      '<text x="12" y="' +
      y +
      '" text-anchor="middle" dominant-baseline="central" font-weight="700" font-size="' +
      tamanhoTexto(valor) +
      '">' +
      valor +
      "</text></svg>"
    );
  }
  function tamanhoTexto(valor) {
    const n = String(valor).length;
    return n >= 3 ? 7.2 : n === 2 ? 9.5 : 11.5;
  }
  function setValor(d, valor) {
    const t = d.el.querySelector("text");
    t.textContent = valor;
    t.setAttribute("font-size", tamanhoTexto(valor));
  }

  /* ----- Bandeja de dados ----- */
  const cols = {};
  FACES.forEach((f) => {
    const wrap = document.createElement("div");
    wrap.className = "dt";
    const cnt = document.createElement("button");
    cnt.type = "button";
    cnt.className = "dt-count";
    cnt.addEventListener("click", () => {
      fila[f] = 0;
      atualizarBandeja();
    });
    const die = document.createElement("button");
    die.type = "button";
    die.className = "dt-die";
    die.setAttribute("aria-label", "Adicionar d" + f);
    die.innerHTML = dieSVG("d" + f);
    die.addEventListener("click", () => {
      if (fila[f] < MAX_POR_DADO) fila[f]++;
      atualizarBandeja();
    });
    wrap.append(cnt, die);
    tray.appendChild(wrap);
    cols[f] = { wrap, cnt };
  });

  // Dado customizado: o valor do dado é escolhido num popup
  let filaCustom = []; // faces de cada dado customizado na fila
  let customFaces = 30;
  const customWrap = document.createElement("div");
  customWrap.className = "dt";
  const customCnt = document.createElement("button");
  customCnt.type = "button";
  customCnt.className = "dt-count";
  customCnt.addEventListener("click", () => {
    filaCustom = [];
    atualizarBandeja();
  });
  const customDie = document.createElement("button");
  customDie.type = "button";
  customDie.className = "dt-die custom";
  customDie.setAttribute("aria-label", "Adicionar dado customizado (segure para editar)");
  customDie.innerHTML = dieCustomSVG();
  customWrap.append(customCnt, customDie);
  tray.appendChild(customWrap);

  // Botão de bônus (no lugar do último dado)
  const bonusWrap = document.createElement("div");
  bonusWrap.className = "dt";
  const bonusCnt = document.createElement("button");
  bonusCnt.type = "button";
  bonusCnt.className = "dt-count";
  bonusCnt.addEventListener("click", () => setBonus(0));
  const bonusDie = document.createElement("button");
  bonusDie.type = "button";
  bonusDie.className = "dt-die bonus";
  bonusDie.setAttribute("aria-label", "Adicionar bônus");
  bonusDie.textContent = "±";
  bonusWrap.append(bonusCnt, bonusDie);
  tray.appendChild(bonusWrap);

  function atualizarBandeja() {
    let total = 0;
    FACES.forEach((f) => {
      const c = cols[f];
      total += fila[f];
      c.wrap.classList.toggle("on", fila[f] > 0);
      c.cnt.textContent = fila[f];
      c.cnt.setAttribute(
        "aria-label",
        fila[f] + "× d" + f + " — tocar para zerar",
      );
    });
    total += filaCustom.length;
    customWrap.classList.toggle("on", filaCustom.length > 0);
    customCnt.textContent = filaCustom.length;
    customCnt.setAttribute(
      "aria-label",
      filaCustom.length + "× dado customizado — tocar para zerar",
    );
    bonusWrap.classList.toggle("on", bonus !== 0);
    bonusCnt.textContent = sinal(bonus);
    bonusCnt.setAttribute("aria-label", "Bônus " + sinal(bonus) + " — tocar para zerar");
    const pc = cfgPericia();
    const off = (total === 0 && !pc.qtd && !pc.bonus) || rolando;
    rollBtn.classList.toggle("off", off);
    rollBtn.setAttribute("aria-disabled", off);
    clearBtn.disabled = rolando || (!rolados.length && !bonusPericia);
    periciaBtn.disabled = rolando;
  }

  /* ----- Perícia selecionada ----- */
  function cfgPericia() {
    if (!periciaSel) return { faces: 0, qtd: 0, bonus: 0 };
    const c = periciaCfg(periciaSel);
    const faces = c.dado ? parseInt(c.dado.replace(/\D/g, ""), 10) : 0;
    return { faces, qtd: faces ? c.qtd : 0, bonus: c.bonus };
  }
  function atualizarPericiaBtn() {
    periciaBtn.innerHTML = "";
    periciaBtn.classList.toggle("on", !!periciaSel);
    if (!periciaSel) {
      periciaBtn.style.removeProperty("--c");
      periciaBtn.textContent = "Perícia";
      return;
    }
    const it = ITEMS[periciaSel.attr] || { abbr: "?", cssVar: "--muted" };
    periciaBtn.style.setProperty("--c", "var(" + it.cssVar + ")");
    const nome = document.createElement("span");
    nome.textContent = periciaSel.nome;
    periciaBtn.append(nome);
  }

  /* ----- Atributo selecionado ----- */
  function atualizarAttrBtn() {
    attrBtn.innerHTML = "";
    attrBtn.classList.toggle("on", !!attrSel);
    if (!attrSel) {
      attrBtn.style.removeProperty("--c");
      attrBtn.textContent = "Atributo";
      return;
    }
    const it = ITEMS[attrSel];
    attrBtn.style.setProperty("--c", "var(" + it.cssVar + ")");
    const nome = document.createElement("span");
    nome.textContent = it.name;
    const tag = document.createElement("span");
    tag.className = "act-tag";
    tag.textContent = sinal(state[attrSel].cur);
    attrBtn.append(nome, tag);
  }

  /* ----- Painel central (total e resumo) ----- */
  function resumo(lista) {
    const extras = [...new Set(lista.map((d) => d.faces))]
      .filter((f) => !TODAS.includes(f))
      .sort((a, b) => a - b);
    return TODAS.concat(extras).map((f) => {
      const n = lista.filter((d) => d.faces === f).length;
      return n ? n + "d" + f : "";
    })
      .filter(Boolean)
      .join(" + ");
  }
  function valorAttr() {
    return attrSel ? state[attrSel].cur || 0 : 0;
  }
  function textoSub() {
    const partes = [];
    if (rolados.length) partes.push(resumo(rolados));
    if (attrSel) partes.push(ITEMS[attrSel].abbr + " " + sinal(valorAttr()));
    const extra = bonus + bonusPericia;
    if (extra) partes.push(sinal(extra));
    return partes.join(" · ");
  }
  function atualizarCentro() {
    atualizarAttrBtn();
    atualizarPericiaBtn();
    if (!rolados.length && !bonusPericia) {
      totalEl.textContent = "—";
      totalEl.classList.add("idle");
      subEl.textContent = attrSel || bonus ? textoSub() : "Escolha os dados";
      atualizarBandeja();
      return;
    }
    totalEl.classList.remove("idle");
    totalEl.textContent =
      rolados.reduce((a, d) => a + d.value, 0) +
      valorAttr() +
      bonus +
      bonusPericia;
    subEl.textContent = textoSub();
    atualizarBandeja();
  }

  function setBonus(v) {
    bonus = Math.min(99, Math.max(-99, Math.round(Number(v)) || 0));
    if (rolando) return atualizarBandeja();
    atualizarCentro();
  }

  /* ----- Posicionamento dos dados na mesa ----- */
  function tamanho(total) {
    const W = arena.clientWidth || 320;
    return Math.max(
      26,
      Math.min(0.17 * W, 0.17 * W * Math.sqrt(6 / total)),
    );
  }
  function posicionar(n, fixos, s) {
    const W = arena.clientWidth || 320;
    const rmax = 0.4527 * W - s * 0.72; // centro do dado até a borda
    const rmin = Math.min(rmax * 0.72, 0.19 * W + s * 0.6); // área do total
    const pts = fixos.slice();
    const novos = [];
    let folga = 0.95;
    for (let i = 0; i < n; i++) {
      let aceito = null;
      let melhor = null;
      let melhorDist = -1;
      for (let t = 0; t < 120; t++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(
          Math.random() * (rmax * rmax - rmin * rmin) + rmin * rmin,
        );
        const p = { x: r * Math.cos(a), y: r * Math.sin(a) };
        const dist = pts.length
          ? Math.min(...pts.map((q) => Math.hypot(q.x - p.x, q.y - p.y)))
          : Infinity;
        if (dist >= s * folga) {
          aceito = p;
          break;
        }
        if (dist > melhorDist) {
          melhorDist = dist;
          melhor = p;
        }
        if (t === 60) folga *= 0.85; // aperta se estiver cheio
      }
      const p = aceito || melhor;
      pts.push(p);
      novos.push(p);
    }
    return { W, pts: novos };
  }

  /* ----- Histórico ----- */
  const histList = document.getElementById("histList");
  const histClear = document.getElementById("histClear");
  const chip = (txt, cor, peq) => {
    const c = document.createElement("span");
    c.className = "h-chip";
    if (cor) c.style.setProperty("--c", cor);
    if (peq) {
      const sm = document.createElement("small");
      sm.textContent = peq;
      c.append(sm);
    }
    c.append(document.createTextNode(txt));
    return c;
  };
  function horaHist(t) {
    const d = new Date(t);
    const hm = d.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (d.toDateString() === new Date().toDateString()) return hm;
    return (
      d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) +
      " " +
      hm
    );
  }
  function renderHist() {
    histList.innerHTML = "";
    histClear.style.visibility = state.historico.length ? "" : "hidden";
    if (!state.historico.length) {
      const v = document.createElement("div");
      v.className = "hist-empty";
      v.textContent = "Nenhuma rolagem ainda";
      histList.appendChild(v);
      return;
    }
    state.historico.forEach((h) => {
      const row = document.createElement("div");
      row.className = "hist-item";
      const main = document.createElement("div");
      main.className = "hist-main";
      const top = document.createElement("div");
      top.className = "hist-top";
      const hora = document.createElement("span");
      hora.className = "hist-hora";
      hora.textContent = horaHist(h.t);
      if (h.nome && h.nome !== "Rolagem") {
        const nome = document.createElement("span");
        nome.className = "hist-nome";
        nome.textContent = h.nome;
        top.append(nome);
      } else hora.style.marginLeft = "0";
      top.append(hora);
      const dados = document.createElement("div");
      dados.className = "hist-dice";
      dados.innerHTML = h.dados.map((d) => dieValueSVG(d.f, d.v)).join("");
      const chips = document.createElement("div");
      chips.className = "hist-chips";
      if (h.attr)
        chips.appendChild(
          chip(sinal(h.attr.val), "var(" + h.attr.cor + ")", h.attr.abbr),
        );
      if (h.bonus) chips.appendChild(chip(sinal(h.bonus), null, "bônus"));
      main.append(top);
      if (h.dados.length) main.append(dados);
      main.append(chips);
      const total = document.createElement("div");
      total.className = "hist-total";
      total.textContent = h.total;
      row.append(main, total);
      histList.appendChild(row);
    });
  }
  function registrar(h) {
    state.historico.unshift(h);
    if (state.historico.length > MAX_HIST) state.historico.length = MAX_HIST;
    save();
    renderHist();
  }
  histClear.addEventListener("click", () => {
    state.historico = [];
    save();
    renderHist();
  });

  /* ----- Rolagem ----- */
  function lancar(lista, nome, bonusPer) {
    if (rolando || !lista.length) return;
    const snap = {
      attr: attrSel
        ? {
          abbr: ITEMS[attrSel].abbr,
          cor: ITEMS[attrSel].cssVar,
          val: valorAttr(),
        }
        : null,
      bonus: bonus + (bonusPer || 0),
    };
    const novos = lista.map((f) => ({ id: ++uid, faces: f, value: rand(f) }));

    rolando = true;
    tocarAudio("jogarDado");
    const s = tamanho(rolados.length + novos.length);
    const { W, pts } = posicionar(
      novos.length,
      rolados.map((d) => d.p),
      s,
    );
    rolados.forEach((d) => (d.el.style.width = d.el.style.height = s + "px"));

    const antigos = rolados.slice();
    rolados = antigos.concat(novos);
    totalEl.classList.remove("idle");
    totalEl.textContent = "···";
    subEl.textContent = textoSub();
    atualizarBandeja();

    const ep = epoca;
    let feitos = 0;
    const concluir = () => {
      if (ep !== epoca) return;
      rolando = false;
      atualizarCentro();
      // Máximo tem prioridade sobre mínimo; qualquer um dos dois substitui o som de resultado
      const temMax = novos.some((d) => d.value === d.faces);
      const temMin = novos.some((d) => d.value === 1);
      tocarAudio(temMax ? "dadoMaximo" : temMin ? "dadoMinimo" : "resultadoDado");
      registrar({
        t: Date.now(),
        nome: nome || "Rolagem",
        dados: novos.map((d) => ({ f: d.faces, v: d.value })),
        attr: snap.attr,
        bonus: snap.bonus,
        total:
          novos.reduce((a, d) => a + d.value, 0) +
          (snap.attr ? snap.attr.val : 0) +
          snap.bonus,
      });
    };

    novos.forEach((d, i) => {
      const p = pts[i];
      d.p = p;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "die-out";
      el.style.left = 50 + (p.x / W) * 100 + "%";
      el.style.top = 50 + (p.y / W) * 100 + "%";
      el.style.width = el.style.height = s + "px";
      const rot = Math.round(Math.random() * 40 - 20);
      el.innerHTML =
        '<span class="die-in" style="--fx:' +
        (W / 2 - (W / 2 + p.x)).toFixed(0) +
        "px;--fy:" +
        (W * 1.25 - (W / 2 + p.y)).toFixed(0) +
        "px;--rot:" +
        rot +
        'deg">' +
        dieValueSVG(d.faces, d.value) +
        "</span>";
      el.setAttribute(
        "aria-label",
        "d" + d.faces + ": " + d.value + ". Tocar para remover",
      );
      el.addEventListener("click", () => remover(d));
      d.el = el;
      layer.appendChild(el);

      const fim = () => {
        if (ep !== epoca) return;
        setValor(d, d.value);
        el.classList.add("pousou");
        if (++feitos === novos.length) concluir();
      };
      if (reduzir.matches) return fim();
      const t0 = performance.now();
      const dur = 620 + Math.random() * 300;
      const iv = setInterval(() => {
        if (performance.now() - t0 >= dur) {
          clearInterval(iv);
          fim();
        } else setValor(d, rand(d.faces));
      }, 70);
    });
  }

  function rolar() {
    if (rolando) return;
    const lista = [];
    FACES.forEach((f) => {
      for (let i = 0; i < fila[f]; i++) lista.push(f);
    });
    filaCustom.forEach((f) => lista.push(f));
    const pc = cfgPericia();
    for (let i = 0; i < pc.qtd; i++) lista.push(pc.faces);
    if (!lista.length && !pc.bonus) {
      if (periciaSel) aviso("Essa perícia ainda não tem rolagem configurada");
      return;
    }
    if (reroll) {
      rolados = [];
      bonusPericia = 0;
      layer.innerHTML = "";
    }
    const nome = periciaSel ? periciaSel.nome : "";
    if (!lista.length) {
      bonusPericia += pc.bonus;
      atualizarCentro();
      tocarAudio("resultadoDado");
      const a = attrSel
        ? { abbr: ITEMS[attrSel].abbr, cor: ITEMS[attrSel].cssVar, val: valorAttr() }
        : null;
      registrar({
        t: Date.now(),
        nome,
        dados: [],
        attr: a,
        bonus: bonus + pc.bonus,
        total: (a ? a.val : 0) + bonus + pc.bonus,
      });
      return;
    }
    bonusPericia += pc.bonus;
    lancar(lista, nome, pc.bonus);
  }

  function remover(d) {
    if (rolando || !d.el.isConnected) return;
    rolados = rolados.filter((x) => x !== d);
    d.el.classList.add("saindo");
    setTimeout(() => d.el.remove(), 170);
    atualizarCentro();
  }

  function limpar() {
    if (rolando) return;
    rolados = [];
    bonusPericia = 0;
    layer.innerHTML = "";
    atualizarCentro();
  }

  /* ----- Seletor de atributo e perícia ----- */
  const pickModal = document.getElementById("pickModal");
  const pickSheet = document.getElementById("pickSheet");
  const pickTitle = document.getElementById("pickTitle");
  const pickList = document.getElementById("pickList");
  const fecharPick = () => pickModal.classList.remove("open");
  pickModal.addEventListener("click", (e) => {
    if (e.target === pickModal) fecharPick();
  });

  function item(cor, nome, tag, extra, onClick, ativo) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pick-item" + (ativo ? " active" : "");
    b.style.setProperty("--c", cor);
    const n = document.createElement("span");
    n.className = "pick-nome";
    n.textContent = nome;
    b.appendChild(n);
    if (tag) {
      const t = document.createElement("span");
      t.className = "pick-tag";
      t.textContent = tag;
      b.appendChild(t);
    }
    if (extra) b.appendChild(extra);
    b.addEventListener("click", onClick);
    pickList.appendChild(b);
  }

  attrBtn.addEventListener("click", () => {
    pickTitle.textContent = "Escolher atributo";
    pickList.innerHTML = "";
    Object.keys(ITEMS).forEach((k) => {
      const v = document.createElement("span");
      v.className = "pick-val";
      v.textContent = state[k].cur;
      item("var(" + ITEMS[k].cssVar + ")", ITEMS[k].name, ITEMS[k].abbr, v, () => {
        attrSel = attrSel === k ? null : k; // tocar no já escolhido desmarca
        fecharPick();
        atualizarCentro();
      }, attrSel === k);
    });
    pickModal.classList.add("open");
  });

  periciaBtn.addEventListener("click", () => {
    if (rolando) return;
    pickTitle.textContent = "Escolher perícia";
    pickList.innerHTML = "";
    PERICIAS.forEach((p) => {
      const it = ITEMS[p.attr] || { abbr: "?", cssVar: "--muted" };
      const c = periciaCfg(p);
      const r = document.createElement("span");
      r.className = "roll";
      r.innerHTML = rollHTML(c, false);
      item("var(" + it.cssVar + ")", p.nome, it.abbr, r, () => {
        periciaSel = periciaSel && periciaSel.id === p.id ? null : p; // tocar na já escolhida desmarca
        fecharPick();
        atualizarCentro();
      }, periciaSel && periciaSel.id === p.id);
    });
    pickModal.classList.add("open");
  });

  /* ----- Popup de bônus ----- */
  const bonusModal = document.getElementById("bonusModal");
  const bonusInput = document.getElementById("bonusRollInput");
  bonusDie.addEventListener("click", () => {
    bonusInput.value = bonus;
    bonusModal.classList.add("open");
  });
  bonusModal.querySelectorAll("[data-bact]").forEach((b) =>
    b.addEventListener("click", () => {
      setBonus(bonus + (b.dataset.bact === "+" ? 1 : -1));
      bonusInput.value = bonus;
    }),
  );
  bonusInput.addEventListener("change", () => {
    setBonus(bonusInput.value);
    bonusInput.value = bonus;
  });
  const fecharBonus = () => bonusModal.classList.remove("open");
  bonusModal.addEventListener("click", (e) => {
    if (e.target === bonusModal) fecharBonus();
  });

  /* ----- Popup do dado customizado ----- */
  const customModal = document.getElementById("customModal");
  const customInput = document.getElementById("customFacesInput");
  const customAdd = document.getElementById("customAdd");
  const setCustom = (v) => {
    customFaces = clampInt(v, 2, 1000, customFaces);
    customInput.value = customFaces;
  };
  const customLista = document.getElementById("customList");
  function renderCustomLista() {
    customLista.innerHTML = "";
    if (!filaCustom.length) {
      const v = document.createElement("div");
      v.className = "custom-vazio";
      v.textContent = "Nenhum dado adicionado";
      customLista.appendChild(v);
      return;
    }
    filaCustom.forEach((f, i) => {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "custom-chip";
      c.textContent = "d" + f;
      c.setAttribute("aria-label", "Remover d" + f);
      c.addEventListener("click", () => {
        filaCustom.splice(i, 1);
        renderCustomLista();
        atualizarBandeja();
      });
      customLista.appendChild(c);
    });
  }
  const abrirCustom = () => {
    setCustom(customFaces);
    renderCustomLista();
    customModal.classList.add("open");
  };
  const adicionarCustom = () => {
    setCustom(customInput.value);
    if (filaCustom.length < MAX_POR_DADO) filaCustom.push(customFaces);
    renderCustomLista();
    atualizarBandeja();
  };
  // Tocar: adiciona o dado com o último valor. Segurar: abre o popup (valor e remoção).
  let customHold = null;
  let customSegurou = false;
  customDie.addEventListener("pointerdown", () => {
    customSegurou = false;
    clearTimeout(customHold);
    customHold = setTimeout(() => {
      customSegurou = true;
      abrirCustom();
    }, 450);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
    customDie.addEventListener(ev, () => clearTimeout(customHold)),
  );
  customDie.addEventListener("contextmenu", (e) => e.preventDefault());
  customDie.addEventListener("click", () => {
    if (customSegurou) {
      customSegurou = false;
      return;
    }
    if (filaCustom.length < MAX_POR_DADO) filaCustom.push(customFaces);
    atualizarBandeja();
  });
  customModal.querySelectorAll("[data-cact]").forEach((b) =>
    b.addEventListener("click", () =>
      setCustom(customFaces + (b.dataset.cact === "+" ? 1 : -1)),
    ),
  );
  customInput.addEventListener("change", () => setCustom(customInput.value));
  customAdd.addEventListener("click", adicionarCustom);
  customInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") adicionarCustom();
  });
  customModal.addEventListener("click", (e) => {
    if (e.target === customModal) customModal.classList.remove("open");
  });

  /* ----- Modo re-roll ----- */
  const iconeRolar = rollBtn.innerHTML;
  let reroll = false;
  let segurou = false;
  let holdTimer = null;
  function alternarReroll() {
    reroll = !reroll;
    rollBtn.classList.toggle("reroll", reroll);
    rollBtn.innerHTML = reroll ? ICONE_REROLL : iconeRolar;
    rollBtn.setAttribute(
      "aria-label",
      reroll ? "Re-rolar (limpa e rola de novo)" : "Rolar dados",
    );
    if (navigator.vibrate) navigator.vibrate(30);
    aviso(
      reroll
        ? "Modo re-roll: cada rolagem limpa a mesa"
        : "Modo normal: os dados são acrescentados",
    );
  }
  /* ----- Eventos dos botões e inicialização ----- */
  const cancelarHold = () => clearTimeout(holdTimer);
  rollBtn.addEventListener("pointerdown", () => {
    segurou = false;
    cancelarHold();
    holdTimer = setTimeout(() => {
      segurou = true;
      alternarReroll();
    }, 500);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
    rollBtn.addEventListener(ev, cancelarHold),
  );
  rollBtn.addEventListener("contextmenu", (e) => e.preventDefault());
  rollBtn.addEventListener("click", () => {
    if (segurou) {
      segurou = false; // o toque longo já trocou o modo
      return;
    }
    rolar();
  });
  clearBtn.addEventListener("click", limpar);
  window.refreshRolagens = () => {
    if (!rolando) atualizarCentro();
  };
  // Limpa a mesa, a seleção e o bônus; o histórico volta a ser o da ficha aberta
  window.resetRolagens = () => {
    epoca++;
    rolando = false;
    rolados = [];
    bonus = 0;
    bonusPericia = 0;
    attrSel = null;
    periciaSel = null;
    FACES.forEach((f) => (fila[f] = 0));
    layer.innerHTML = "";
    atualizarCentro();
    renderHist();
  };
  atualizarCentro();
  renderHist();
})();

/* ========================================================================
   11 · CORPO E INVENTÁRIO
   Estado de cada parte do corpo e itens equipados nos membros.
   ======================================================================== */

(function () {
  /* ----- Partes do corpo e estados ----- */
  const PARTES = [
    { id: "bracoE", nome: "Braço esquerdo" },
    { id: "bracoD", nome: "Braço direito" },
    { id: "tronco", nome: "Corpo" },
    { id: "pernas", nome: "Pernas" },
  ];
  const ESTADOS = [
    { id: "normal", nome: "Normal" },
    { id: "sangrando", nome: "Sangrando" },
    { id: "quebrado", nome: "Quebrado" },
    { id: "decepado", nome: "Decepado" },
  ];
  const nomeEstado = (id) => ESTADOS.find((e) => e.id === id).nome;

  // Slots extras: equipam item, mas não pertencem a nenhum membro do corpo
  const EXTRAS = [1, 2, 3, 4].map((n) => ({ id: "extra" + n, nome: "Extra " + n }));
  const TODOS = PARTES.concat(EXTRAS);
  const ehExtra = (id) => EXTRAS.some((e) => e.id === id);

  /* ----- Caixas de item e linhas de ligação ----- */
  // Posição das caixas (fração da imagem) e ponto do membro onde a linha termina.
  // x < 0.5 = coluna da esquerda; x > 0.5 = coluna da direita.
  const SLOTS = {
    tronco: { x: 0.11, y: 0.08, alvo: 0.46 },
    bracoD: { x: 0.11, y: 0.411, alvo: 0.264 },
    bracoE: { x: 0.89, y: 0.411, alvo: 0.739 },
    pernas: { x: 0.89, y: 0.749, alvo: 0.643 },
  };
  const MEIA_CAIXA = 0.095; // metade da largura da caixa (19% da figura)
  function linhasSVG(m) {
    return PARTES.map((p) => {
      const c = SLOTS[p.id];
      const y = (c.y * m.h).toFixed(1);
      const x1 = ((c.x < 0.5 ? c.x + MEIA_CAIXA : c.x - MEIA_CAIXA) * m.w).toFixed(1);
      const x2 = (c.alvo * m.w).toFixed(1);
      return (
        '<g class="link" data-link="' + p.id + '" aria-hidden="true">' +
        '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '"/>' +
        '<circle cx="' + x2 + '" cy="' + y + '" r="9"/></g>'
      );
    }).join("");
  }

  /* ----- Figura do corpo (SVG) ----- */
  // MOLDES (imagem + contornos das partes) vem de assets.js.

  const fig = document.getElementById("corpoFig");
  const svgs = {};
  Object.keys(MOLDES).forEach((k) => {
    const m = MOLDES[k];
    const svg =
      '<svg viewBox="0 0 ' + m.w + " " + m.h + '" data-g="' + k +
      '" role="group" aria-label="Corpo do personagem">' +
      '<image href="' + m.img + '" x="0" y="0" width="' + m.w + '" height="' + m.h + '"/>' +
      PARTES.map(
        (p) =>
          '<g class="part" data-part="' + p.id +
          '" role="button" tabindex="0" aria-label="' + p.nome + '">' +
          '<path class="shape" d="' + m.paths[p.id] + '"/></g>',
      ).join("") +
      linhasSVG(m) +
      "</svg>";
    fig.insertAdjacentHTML("beforeend", svg);
    svgs[k] = fig.lastElementChild;
  });

  /* ----- Renderização ----- */
  function render() {
    renderSlots();
    Object.keys(svgs).forEach((k) => {
      svgs[k].querySelectorAll(".link").forEach((g) => {
        g.dataset.state = state.corpo[g.dataset.link];
      });
      svgs[k].querySelectorAll(".part").forEach((g) => {
        const id = g.dataset.part;
        const st = state.corpo[id];
        g.dataset.state = st;
        g.setAttribute(
          "aria-label",
          PARTES.find((p) => p.id === id).nome + ": " + nomeEstado(st),
        );
      });
    });
  }

  /* ----- Popup de estado da parte ----- */
  const modal = document.getElementById("corpoModal");
  const title = document.getElementById("corpoTitle");
  const opts = document.getElementById("corpoOpts");
  const fechar = () => modal.classList.remove("open");
  modal.addEventListener("click", (e) => {
    if (e.target === modal) fechar();
  });

  function abrir(id) {
    const p = PARTES.find((x) => x.id === id);
    title.textContent = p.nome;
    opts.innerHTML = "";
    ESTADOS.forEach((e) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick-item" + (state.corpo[id] === e.id ? " active" : "");
      b.dataset.state = e.id;
      b.innerHTML =
        '<span class="pick-ico">' + ICONES[e.id] + '</span>' +
        '<span class="pick-nome">' + e.nome + "</span>";
      b.addEventListener("click", () => {
        state.corpo[id] = e.id;
        save();
        render();
        fechar();
      });
      opts.appendChild(b);
    });
    modal.classList.add("open");
  }

  fig.addEventListener("click", (e) => {
    const g = e.target.closest(".part");
    if (g) abrir(g.dataset.part);
  });
  fig.addEventListener("keydown", (e) => {
    const g = e.target.closest(".part");
    if (g && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      abrir(g.dataset.part);
    }
  });

  /* ----- Inventário: tipos, ícones e utilitários ----- */
  const TIPOS = { armamento: "Armamento", "proteção": "Proteção", equipavel: "Equipável", espolio: "Espólio" };
  const tipoNome = (t) =>
    TIPOS[t] || (t ? String(t).charAt(0).toUpperCase() + String(t).slice(1) : "Item");

  const itemPorId = (id) => state.inventario.find((i) => i.id === id) || null;
  const itemDe = (parte) => (state.slots[parte] ? itemPorId(state.slots[parte]) : null);
  const parteDoItem = (id) => TODOS.find((p) => state.slots[p.id] === id) || null;

  function el(tag, cls, texto) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function miniatura(item) {
    const t = el("span", "item-thumb");
    if (item.image) {
      const im = document.createElement("img");
      im.src = item.image;
      im.alt = "";
      t.appendChild(im);
    } else t.innerHTML = ICONE_ITEM;
    return t;
  }

  /* ----- Proteção: leitura fixa; segurar o escudo quebra / conserta ----- */
  const COR_QUEBRADO = "#f97316";

  // Proteção única (sem tipos): vira uma entrada com o mesmo formato das proteções por tipo
  const protecaoSimples = (it) => ({
    type: "Proteção",
    color: "#8a8a9a",
    get value() { return it.protection; },
    get broken() { return !!it.protectionBroken; },
    set broken(v) { it.protectionBroken = !!v; },
  });
  const protecoesDe = (it) =>
    it && it.protections && it.protections.length
      ? it.protections
      : it && it.protection > 0
        ? [protecaoSimples(it)]
        : [];
  const corProt = (p) => (p.broken ? COR_QUEBRADO : p.color || "#8a8a9a");
  const totalProt = (it) => protecoesDe(it).reduce((a, p) => a + (p.broken ? 0 : p.value), 0);

  // Segurar (toque ou mouse) por ~0,55 s dispara fn; o toque curto não faz nada
  function segurar(node, fn, ms) {
    let t = null;
    const parar = () => {
      clearTimeout(t);
      t = null;
    };
    node.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      parar();
      t = setTimeout(() => {
        t = null;
        if (navigator.vibrate) navigator.vibrate(30);
        fn();
      }, ms || 550);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => node.addEventListener(ev, parar));
    node.addEventListener("contextmenu", (e) => e.preventDefault());
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fn();
      }
    });
  }
  // Todas as proteções do item quebram / consertam juntas
  function alternarQuebrado(it) {
    const lista = protecoesDe(it);
    const quebrar = lista.some((q) => !q.broken);
    lista.forEach((q) => { q.broken = quebrar; });
    save();
    renderSlots();
  }

  /* ----- Inventário: caixas ao lado do corpo ----- */
  const slotEls = {};
  const protEls = {};
  PARTES.forEach((p) => {
    const c = SLOTS[p.id];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "slot";
    b.dataset.slot = p.id;
    b.style.left = c.x * 100 + "%";
    b.style.top = c.y * 100 + "%";
    b.addEventListener("click", () => abrirItens(p.id));
    fig.appendChild(b);
    slotEls[p.id] = b;
    const w = el("div", "prot-wrap");
    w.style.left = c.x * 100 + "%";
    w.style.top = c.y * 100 + "%";
    const chips = el("div", "prot-chips");
    chips.dataset.prot = p.id;
    w.appendChild(chips);
    fig.appendChild(w);
    protEls[p.id] = chips;
  });

  // Slots extras: linha de 4 caixas abaixo do corpo, sem ligação com membros
  const extraGrid = document.getElementById("extraSlots");
  EXTRAS.forEach((p) => {
    const cell = el("div", "extra-cell");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "slot extra";
    b.dataset.slot = p.id;
    b.addEventListener("click", () => abrirItens(p.id));
    cell.appendChild(b);
    const chips = el("div", "prot-chips");
    chips.dataset.prot = p.id;
    cell.appendChild(chips);
    extraGrid.appendChild(cell);
    slotEls[p.id] = b;
    protEls[p.id] = chips;
  });

  function renderSlots() {
    TODOS.forEach((p) => {
      const b = slotEls[p.id];
      if (!b) return;
      const item = itemDe(p.id);
      const pc = protEls[p.id];
      if (pc) {
        pc.innerHTML = "";
        const lista = protecoesDe(item).filter((x) => x.value > 0);
        lista.forEach((x) => {
          const ch = el("span", "prot-chip" + (x.broken ? " broken" : ""));
          ch.style.setProperty("--c", corProt(x));
          ch.title = x.type + " " + x.value + (x.broken ? " (quebrada)" : "");
          ch.setAttribute("aria-label", "Proteção " + x.type + " " + x.value + (x.broken ? " (quebrada)" : ""));
          const ico = el("span", "chip-ico");
          ico.insertAdjacentHTML("beforeend", ESCUDO_MINI + ESCUDO_QUEBRADO);
          ch.appendChild(ico);
          ch.appendChild(document.createTextNode(String(x.value)));
          segurar(ch, () => alternarQuebrado(item));
          pc.appendChild(ch);
        });
      }
      if (state.corpo[p.id]) b.dataset.state = state.corpo[p.id];
      b.classList.toggle("has", !!item);
      b.setAttribute("aria-label", "Item - " + p.nome + ": " + (item ? item.name : "vazio"));
      b.innerHTML = "";
      if (!item) {
        b.insertAdjacentHTML("beforeend", ICONE_MAIS);
        return;
      }
      if (item.image) {
        const im = document.createElement("img");
        im.src = item.image;
        im.alt = "";
        b.appendChild(im);
      } else {
        const ic = el("span", "slot-ico");
        ic.innerHTML = ICONE_ITEM;
        b.appendChild(ic);
      }
      b.appendChild(el("span", "slot-nome", item.name));
    });
    renderLista();
  }

  /* ----- Inventário: abas de categoria + grade de ícones ----- */
  const invList = document.getElementById("invList");
  const invTabs = document.getElementById("invTabs");
  let catAtual = "todos";

  /* ----- Peso equipado x máximo (2 + Vigor) ----- */
  // Só conta o que está equipado. Espólio multiplica o peso pela quantidade.
  const PESO_BASE = 2;
  const pesoDoItem = (it) => (it.weight || 0) * (it.type === "espolio" ? it.quantity || 0 : 1);
  const pesoTotal = () =>
    [...new Set(TODOS.map((p) => state.slots[p.id]).filter(Boolean))].reduce(
      (a, id) => a + (itemPorId(id) ? pesoDoItem(itemPorId(id)) : 0),
      0,
    );
  const pesoMax = () => PESO_BASE + (state.vigor.cur || 0);
  const fmtPeso = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  function renderPeso() {
    const box = document.getElementById("pesoBox");
    if (!box) return;
    const total = pesoTotal();
    const pesado = total > pesoMax();
    box.classList.toggle("pesado", pesado);
    document.getElementById("pesoVal").textContent = fmtPeso(total) + " / " + fmtPeso(pesoMax());
    document.getElementById("pesoEstado").textContent = pesado ? "Pesado" : "";
  }
  window.atualizarPeso = renderPeso;

  // Caixa "+" que fica na posição seguinte ao último item
  function celulaImportar() {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "inv-cell inv-add";
    b.title = "Importar item";
    b.setAttribute("aria-label", "Importar item");
    b.innerHTML = ICON_IMPORTAR_ITEM;
    b.addEventListener("click", () => itemFile.click());
    return b;
  }

  function renderAbas() {
    const cats = Object.keys(TIPOS);
    state.inventario.forEach((it) => {
      if (it.type && !cats.includes(it.type)) cats.push(it.type);
    });
    if (catAtual !== "todos" && !cats.includes(catAtual)) catAtual = "todos";
    const rolagem = invTabs.scrollLeft;
    invTabs.innerHTML = "";
    [["todos", "Todos"]].concat(cats.map((c) => [c, tipoNome(c)])).forEach(([id, nome]) => {
      const b = el("button", "inv-tab" + (id === catAtual ? " active" : ""), nome);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", id === catAtual ? "true" : "false");
      b.addEventListener("click", () => {
        catAtual = id;
        renderLista();
      });
      invTabs.appendChild(b);
    });
    invTabs.scrollLeft = rolagem;
  }

  function renderLista() {
    renderAbas();
    renderPeso();
    invList.innerHTML = "";
    const itens = state.inventario.filter((it) => catAtual === "todos" || it.type === catAtual);
    if (!itens.length) {
      invList.appendChild(
        el(
          "div",
          "item-vazio",
          state.inventario.length ? "Nenhum item nesta categoria." : "Nenhum item no inventário.",
        ),
      );
    }
    itens.forEach((it) => {
      const onde = parteDoItem(it.id);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "inv-cell" + (onde ? " has-slot" : "");
      b.title = it.name + (onde ? " · em " + onde.nome : "");
      b.setAttribute("aria-label", it.name + (onde ? " (equipado em " + onde.nome + ")" : ""));
      b.appendChild(miniatura(it));
      b.addEventListener("click", () => {
        parteAtual = onde ? onde.id : null;
        itemTitle.textContent = onde ? onde.nome : "Item";
        mostrarEdicao(it.id);
        itemModal.classList.add("open");
      });
      invList.appendChild(b);
    });
    invList.appendChild(celulaImportar());
  }

  /* ----- Inventário: popup de itens ----- */
  const itemModal = document.getElementById("itemModal");
  const itemTitle = document.getElementById("itemTitle");
  const itemBody = document.getElementById("itemBody");
  const itemFile = document.getElementById("itemFile");
  let parteAtual = null;

  const fecharItens = () => {
    itemModal.classList.remove("open");
    parteAtual = null;
  };
  itemModal.addEventListener("click", (e) => {
    if (e.target === itemModal) fecharItens();
  });

  function abrirItens(id) {
    parteAtual = id;
    itemTitle.textContent = TODOS.find((p) => p.id === id).nome;
    mostrarLista();
    itemModal.classList.add("open");
  }

  function botao(cls, texto, fn) {
    const b = el("button", cls, texto);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }

  function mostrarLista() {
    itemBody.innerHTML = "";
    itemTitle.classList.remove("com-voltar");
    itemModal.firstElementChild.scrollTop = 0;
    const atual = state.slots[parteAtual];
    const lista = el("div", "pick-list");
    if (!state.inventario.length) {
      lista.appendChild(el("div", "item-vazio", "Nenhum item no inventário."));
    }
    state.inventario.forEach((it) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick-item" + (it.id === atual ? " active" : "");
      b.dataset.id = it.id;
      b.appendChild(miniatura(it));
      b.appendChild(el("span", "pick-nome", it.name));
      // Segurar abre a personalização; o toque curto equipa / desequipa
      let timer = null;
      let segurou = false;
      const parar = () => {
        clearTimeout(timer);
        timer = null;
      };
      b.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        segurou = false;
        parar();
        timer = setTimeout(() => {
          timer = null;
          segurou = true;
          if (navigator.vibrate) navigator.vibrate(25);
          mostrarEdicao(it.id);
        }, 550);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, parar));
      b.addEventListener("contextmenu", (e) => e.preventDefault());
      b.addEventListener("click", () => {
        if (segurou) {
          segurou = false;
          return;
        }
        alternarEquipado(it.id, lista);
      });
      lista.appendChild(b);
    });
    itemBody.appendChild(lista);
  }

  // Toque: equipa neste membro; toque de novo no equipado: desequipa
  function alternarEquipado(id, lista) {
    if (state.slots[parteAtual] === id) {
      state.slots[parteAtual] = null;
      tocarAudio("desequipar");
    } else {
      TODOS.forEach((p) => {
        if (state.slots[p.id] === id) state.slots[p.id] = null;
      });
      state.slots[parteAtual] = id;
      tocarAudio("equipar");
    }
    save();
    renderSlots();
    lista.querySelectorAll(".pick-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.id === state.slots[parteAtual]);
    });
  }

  function mostrarEdicao(id) {
    const it = itemPorId(id);
    if (!it) return mostrarLista();
    itemBody.innerHTML = "";
    itemModal.firstElementChild.scrollTop = 0;

    const head = el("div", "item-head");
    head.appendChild(miniatura(it));
    const hn = el("div", "item-head-nome", it.name);
    hn.appendChild(
      el("span", "item-sub", tipoNome(it.type) + (it.weight ? " · Peso " + fmtPeso(it.weight) : "")),
    );
    if (it.description) hn.appendChild(el("div", "item-desc", it.description));
    head.appendChild(hn);
    itemBody.appendChild(head);

    // Munição
    const barraMunicao = (it) => {
      const box = el("div", "ammo");
      const head = el("div", "ammo-head");
      const val = el("span", "ammo-val");
      head.append(el("span", "", "MUNIÇÃO"), val);
      const barra = el("div", "ammo-bar");
      box.append(head, barra);
      const desenhar = () => {
        val.innerHTML = "";
        val.appendChild(el("span", "ammo-cur", String(it.ammoCurrent)));
        if (it.ammoMax > 0) {
          val.appendChild(el("span", "ammo-sep", "/"));
          val.appendChild(el("span", "ammo-max", String(it.ammoMax)));
        }
        barra.innerHTML = "";
        const mostra = it.ammoMax > 0 && it.ammoMax <= 60;
        barra.hidden = !mostra;
        if (!mostra) return;
        for (let i = 0; i < it.ammoMax; i++) {
          const sg = el("button", "ammo-seg" + (i < it.ammoCurrent ? " on" : ""));
          sg.type = "button";
          sg.setAttribute("aria-label", "Munição " + (i + 1));
          // tocar num bloco enche até ele; tocar no último cheio esvazia esse bloco
          sg.addEventListener("click", () => {
            it.ammoCurrent = it.ammoCurrent === i + 1 ? i : i + 1;
            save();
            sincronizar();
          });
          barra.appendChild(sg);
        }
      };
      syncs.push(desenhar);
      desenhar();
      return box;
    };

    // Escudo com o valor dentro (somente leitura); segurar quebra / conserta
    const criarEscudo = (p, aoMudar, aoSegurar) => {
      const esc = el("div", "prot-shield");
      esc.setAttribute("role", "button");
      esc.tabIndex = 0;
      esc.innerHTML = ESCUDO_MINI + ESCUDO_QUEBRADO;
      const num = el("span", "prot-num");
      esc.appendChild(num);
      const atualizar = () => {
        num.textContent = p.value;
        esc.style.setProperty("--c", corProt(p));
        esc.classList.toggle("broken", !!p.broken);
        esc.setAttribute(
          "aria-label",
          "Proteção " + p.type + " " + p.value + (p.broken ? " (quebrada)" : "") +
            ". Segure para " + (p.broken ? "consertar" : "quebrar"),
        );
        if (aoMudar) aoMudar();
      };
      segurar(esc, () => {
        if (aoSegurar) return aoSegurar();
        p.broken = !p.broken;
        save();
        atualizar();
        renderSlots();
      });
      esc._atualizar = atualizar;
      atualizar();
      return esc;
    };

    // Proteção simples (valor único)
    const protecao = (it) => {
      const f = el("div", "field");
      f.appendChild(el("label", "", "Proteção"));
      const solo = el("div", "prot-solo");
      solo.appendChild(criarEscudo(protecaoSimples(it)));
      f.appendChild(solo);
      f.appendChild(el("div", "prot-dica", "Segure o escudo para quebrar ou consertar"));
      return f;
    };

    // Dado de dano
    const dano = (it) => {
      const d = el("div", "dano");
      d.style.setProperty("--c", it.damage.color || "#8a8a9a");
      const tit = el("span", "dano-titulo");
      tit.insertAdjacentHTML(
        "beforeend",
        ICON_DANO
      );
      tit.appendChild(el("span", "", "Dano"));
      d.appendChild(tit);
      const dd = el("span", "dano-dado");
      const bonus = it.damage.bonus ? (it.damage.bonus > 0 ? "+" : "") + it.damage.bonus : "";
      dd.innerHTML =
        (it.damage.count > 1 ? it.damage.count + "×" : "") +
        dieSVG(it.damage.sides) +
        (bonus ? "<span class=\"dano-bonus\">" + bonus + "</span>" : "");
      d.appendChild(dd);
      const t = el("span", "dano-tipo");
      t.append(document.createElement("i"), el("span", "", it.damage.type));
      d.appendChild(t);
      const a = el("span", "dano-atq");
      a.append(el("b", "", String(it.attacks || 0)), el("span", "", "Ataques"));
      d.appendChild(a);
      return d;
    };

    // Proteção por tipo de dano (valores fixos; segurar o escudo quebra / conserta)
    const protecaoTipos = (it) => {
      const box = el("div", "prot-list");
      const total = el("div", "prot-total");
      const somar = () => {
        total.innerHTML = "";
        total.append(el("span", "", "Proteção total"), el("span", "", String(totalProt(it))));
      };
      const grade = el("div", "prot-escudos");
      const escudos = [];
      const alternarTodos = () => {
        const quebrar = it.protections.some((q) => !q.broken);
        it.protections.forEach((q) => { q.broken = quebrar; });
        save();
        escudos.forEach((e) => e._atualizar());
        renderSlots();
      };
      it.protections.forEach((p) => {
        const row = el("div", "prot-row");
        const nome = el("div", "prot-row-nome");
        const esc = criarEscudo(
          p,
          () => {
            row.style.setProperty("--c", corProt(p));
            row.classList.toggle("broken", !!p.broken);
            somar();
          },
          alternarTodos,
        );
        escudos.push(esc);
        nome.append(esc, el("span", "", p.type));
        row.appendChild(nome);
        grade.appendChild(row);
      });
      box.appendChild(grade);
      somar();
      return box;
    };

    // Campos numéricos com botões − / + (sincronizados entre si)
    const syncs = [];
    const sincronizar = () => syncs.forEach((f) => f());
    const campo = (rotulo, chave, decimal, dica) => {
      const f = el("div", "field");
      f.appendChild(el("label", "", rotulo + (dica ? " (" + dica + ")" : "")));
      const st = el("div", "stepper");
      const menos = el("button", "", "−");
      menos.type = "button";
      menos.setAttribute("aria-label", "Diminuir " + rotulo.toLowerCase());
      const mais = el("button", "", "+");
      mais.type = "button";
      mais.setAttribute("aria-label", "Aumentar " + rotulo.toLowerCase());
      const inp = document.createElement("input");
      inp.type = "number";
      inp.min = "0";
      inp.step = decimal ? "any" : "1";
      inp.inputMode = decimal ? "decimal" : "numeric";
      inp.value = it[chave];
      const aplicar = (v) => {
        let n = Number(v);
        if (!isFinite(n) || n < 0) n = 0;
        n = decimal ? Math.round(n * 100) / 100 : Math.round(n);
        it[chave] = n;
        renderLista();
        if (chave === "ammoCurrent" && it.ammoMax > 0 && n > it.ammoMax) it.ammoCurrent = it.ammoMax;
        if (chave === "ammoMax" && it.ammoCurrent > n) it.ammoCurrent = n;
        save();
        sincronizar();
      };
      syncs.push(() => {
        if (document.activeElement !== inp) inp.value = it[chave];
      });
      menos.addEventListener("click", () => {
        aplicar(it[chave] - 1);
        inp.value = it[chave];
      });
      mais.addEventListener("click", () => {
        aplicar(it[chave] + 1);
        inp.value = it[chave];
      });
      inp.addEventListener("input", () => {
        if (inp.value.trim() !== "") aplicar(inp.value);
      });
      inp.addEventListener("change", () => {
        aplicar(inp.value.trim() === "" ? it[chave] : inp.value);
        inp.value = it[chave];
      });
      st.append(menos, inp, mais);
      f.appendChild(st);
      return f;
    };

    // Montagem do painel conforme o tipo do item
    if (it.protections && it.protections.length) itemBody.appendChild(protecaoTipos(it));
    else if (it.type === "proteção" || it.protection > 0) itemBody.appendChild(protecao(it));
    if (it.damage) itemBody.appendChild(dano(it));
    if (it.ammoMax > 0 || (it.type === "armamento" && !it.damage)) {
      itemBody.appendChild(barraMunicao(it));
    }
    if (it.type === "espolio") itemBody.appendChild(campo("Quantidade", "quantity"));

    const equipadoAqui = parteAtual && state.slots[parteAtual] === id;
    // Voltar: seta no topo esquerdo do popup
    if (parteAtual) {
      const voltar = botao("icon-back", "", mostrarLista);
      voltar.title = "Voltar";
      voltar.setAttribute("aria-label", "Voltar");
      itemBody.appendChild(voltar);
      itemTitle.classList.add("com-voltar");
    }
    if (equipadoAqui) {
      // Remover do membro: botão circular de destaque no canto superior direito
      const rotulo = ehExtra(parteAtual) ? "Desequipar" : "Remover do membro";
      const remover = botao("icon-remove", "", () => {
        state.slots[parteAtual] = null;
        tocarAudio("desequipar");
        save();
        renderSlots();
        fecharItens();
      });
      remover.innerHTML = ICONE_DESCARTAR;
      remover.title = rotulo;
      remover.setAttribute("aria-label", rotulo);
      itemBody.appendChild(remover);
    } else {
      // Excluir item: botão circular com lixeira no canto superior direito do popup
      const lixo = botao("icon-del", "", () => {
        fecharItens();
        pedirConfirmacao("Excluir " + it.name + " do inventário?", () => {
          state.inventario = state.inventario.filter((x) => x.id !== it.id);
          TODOS.forEach((p) => {
            if (state.slots[p.id] === it.id) state.slots[p.id] = null;
          });
          save();
          renderSlots();
        });
      });
      lixo.title = "Excluir do inventário";
      lixo.setAttribute("aria-label", "Excluir do inventário");
      itemBody.appendChild(lixo);
    }
  }

  /* ----- Inventário: importação de itens (.json) ----- */
  function lerItens(data) {
    let lista = [];
    if (Array.isArray(data)) lista = data;
    else if (data && Array.isArray(data.itens)) lista = data.itens;
    else if (data && Array.isArray(data.items)) lista = data.items;
    else if (data && typeof data === "object") lista = [data];
    const num = (v, padrao) => {
      const n = Number(v);
      return isFinite(n) && n >= 0 ? n : padrao;
    };
    const cor = (c) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : "#8a8a9a");
    const txt = (t, max) => String(t == null ? "" : t).trim().slice(0, max);
    const protecoes = (v) =>
      Array.isArray(v.protections)
        ? v.protections
          .filter((p) => p && typeof p === "object" && txt(p.type, 30))
          .map((p) => ({ type: txt(p.type, 30), color: cor(p.color), value: Math.round(num(p.value, 0)) }))
        : [];
    const dano = (d) => {
      if (!d || typeof d !== "object") return null;
      const sides = [4, 6, 8, 10, 12, 20, 100].includes(Number(d.sides)) ? Number(d.sides) : 8;
      const count = Math.max(1, Math.round(num(d.count, 1)));
      const bonus = Math.round(Number(d.bonus)) || 0;
      return {
        dice: count + "d" + sides + (bonus ? (bonus > 0 ? "+" : "") + bonus : ""),
        count, sides, bonus,
        type: txt(d.type, 30) || "Dano",
        color: cor(d.color),
      };
    };
    return lista
      .filter((v) => v && typeof v === "object" && typeof v.name === "string" && v.name.trim())
      .map((v) => ({
        id:
          typeof v.id === "string" && v.id
            ? v.id.slice(0, 60)
            : "i" + Date.now() + Math.random().toString(36).slice(2, 7),
        name: v.name.trim().slice(0, 80),
        type: typeof v.type === "string" && v.type ? v.type.slice(0, 30) : "equipavel",
        protections: protecoes(v),
        protection: protecoes(v).length
          ? protecoes(v).reduce((a, p) => a + p.value, 0)
          : num(v.protection, 0),
        damage: dano(v.damage),
        quantity: num(v.quantity, 1),
        attacks: Math.max(0, Math.round(num(v.attacks, 0))),
        ammoCurrent: num(v.ammoCurrent, 0),
        ammoMax: num(v.ammoMax, 0),
        weight: num(v.weight, 0),
        description: typeof v.description === "string" ? v.description.slice(0, 4000) : "",
        image: typeof v.image === "string" && /^data:image\//.test(v.image) ? v.image : "",
      }));
  }

  itemFile.addEventListener("change", async () => {
    const files = [...itemFile.files];
    itemFile.value = "";
    let novos = 0,
      repetidos = 0,
      falhas = 0;
    for (const f of files) {
      try {
        const itens = lerItens(JSON.parse(await f.text()));
        if (!itens.length) falhas++;
        itens.forEach((it) => {
          const pos = state.inventario.findIndex((x) => x.id === it.id);
          if (pos >= 0) {
            // mesmo id: atualiza o item com a versão nova (o membro onde ele está continua o mesmo)
            const ant = state.inventario[pos];
            if (ant.protectionBroken) it.protectionBroken = true;
            (ant.protections || []).forEach((a) => {
              const n = a.broken && it.protections.find((p) => p.type === a.type);
              if (n) n.broken = true;
            });
            state.inventario[pos] = it;
            repetidos++;
          } else {
            state.inventario.push(it);
            novos++;
          }
        });
      } catch (e) {
        falhas++;
      }
    }
    const salvou = save();
    renderSlots();
    if (parteAtual && itemModal.classList.contains("open")) mostrarLista();
    const msg = [];
    if (novos) msg.push(novos + " item(ns) importado(s)");
    if (repetidos) msg.push(repetidos + " item(ns) atualizado(s)");
    if (falhas) msg.push(falhas + " arquivo(s) inválido(s)");
    if (!salvou) msg.push("sem espaço para salvar no navegador");
    if (msg.length) aviso(msg.join(", ") + ".");
  });

  /* ----- Inicialização ----- */
  render();
  // Usado ao abrir outra ficha
  window.renderCorpo = () => {
    catAtual = "todos";
    render();
  };
})();

/* ========================================================================
   12 · NAVEGAÇÃO ENTRE PÁGINAS
   ======================================================================== */

const pager = document.getElementById("pager");
const buttons = [...document.querySelectorAll("#nav button:not(.nav-menu)")];

function setPage(i) {
  if (document.body.dataset.page === String(i)) return; // evita refazer tudo a cada evento de scroll
  document.body.dataset.page = i;
  if (i === 3 && window.refreshRolagens) window.refreshRolagens(); // 3 = Rolagens
  buttons.forEach((b, idx) => b.classList.toggle("active", idx === i));
}

let swipeTimer = 0;
pager.addEventListener(
  "scroll",
  () => {
    document.body.classList.add("swiping");
    clearTimeout(swipeTimer);
    swipeTimer = setTimeout(() => document.body.classList.remove("swiping"), 140);
    setPage(Math.round(pager.scrollLeft / pager.clientWidth));
  },
  { passive: true },
);

buttons.forEach((b, i) =>
  b.addEventListener("click", () => {
    pager.scrollTo({ left: i * pager.clientWidth, behavior: "smooth" });
  }),
);

/* ========================================================================
   13 · MENU DE FICHAS
   Tela inicial: escolher, criar, importar, exportar e excluir fichas.
   ======================================================================== */

/* ----- Elementos e ícones ----- */
const menuGrid = document.getElementById("menuGrid");
const menuHint = document.getElementById("menuHint");
const menuExportAll = document.getElementById("menuExportAll");
const fichaFile = document.getElementById("fichaFile");
const FORMATO = "ficha-rpg"; // marca dos arquivos exportados

// MENU_ICONES vem de assets.js.

function mk(tag, cls, texto) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (texto != null) n.textContent = texto;
  return n;
}

const noMenu = () => document.body.dataset.view === "menu";

/* ----- Miniatura do ícone da ficha ----- */
// A imagem do personagem pode ser grande; o card guarda uma versão pequena
function gerarThumb(src, cb) {
  if (!src) return cb("");
  const img = new Image();
  img.onload = () => {
    const escala = Math.min(1, 200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * escala));
    c.height = Math.max(1, Math.round(img.height * escala));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const alpha = /^data:image\/(png|webp|gif)/.test(src);
    cb(alpha ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.8));
  };
  img.onerror = () => cb("");
  img.src = src;
}

// Chamado quando a imagem da ficha aberta muda
function atualizarThumb() {
  const m = fichaMeta();
  if (!m) return;
  gerarThumb(state.imagem, (t) => {
    m.thumb = t;
    salvarLib();
    if (noMenu()) renderMenu();
  });
}

// Fichas sem miniatura ainda (ex.: a ficha antiga migrada) ganham uma
function garantirThumbs() {
  const faltam = lib.fichas.filter((m) => m.thumb === undefined);
  if (!faltam.length) return;
  faltam.forEach((m) => {
    const d = lerFicha(m);
    const src = d && typeof d.imagem === "string" ? d.imagem : "";
    m.thumb = ""; // evita gerar de novo enquanto espera
    if (src)
      gerarThumb(src, (t) => {
        m.thumb = t;
        salvarLib();
        if (noMenu()) renderMenu();
      });
  });
  salvarLib();
}

/* ----- Cards ----- */
function iconeFicha(thumb) {
  const ic = mk("span", "ficha-icone");
  if (thumb) {
    const im = document.createElement("img");
    im.src = thumb;
    im.alt = "";
    ic.appendChild(im);
  } else ic.innerHTML = ICON_PERSON;
  return ic;
}

function botaoAcao(titulo, icone, fn) {
  const b = mk("button");
  b.type = "button";
  b.title = titulo;
  b.setAttribute("aria-label", titulo);
  b.innerHTML = icone;
  b.addEventListener("click", fn);
  return b;
}

function cartaoAcao(rotulo, icone, fn, extra) {
  const card = mk("div", "ficha-card add" + (extra ? " " + extra : ""));
  const b = mk("button", "ficha-abrir");
  b.type = "button";
  const ic = mk("span", "ficha-icone");
  ic.innerHTML = icone;
  b.append(ic, mk("span", "ficha-nome", rotulo));
  b.addEventListener("click", fn);
  card.appendChild(b);
  return card;
}

function renderMenu() {
  menuGrid.innerHTML = "";
  lib.fichas.forEach((m) => {
    const nome = (m.nome || "").trim();
    const card = mk("div", "ficha-card");
    // O card assume a cor tema escolhida nessa ficha (sem tema = cor padrão do menu)
    const dados = lerFicha(m);
    const cor = dados && typeof dados.tema === "string" && /^#[0-9a-f]{6}$/i.test(dados.tema) ? dados.tema : null;
    if (cor) {
      card.style.setProperty("--primary", cor);
      // texto escuro em cores claras (amarelo, cinza...) e branco nas demais
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255);
      const claro = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55;
      card.style.setProperty("--on", claro ? "#14110a" : "#fff");
      card.style.setProperty("--shade", claro ? "color-mix(in srgb, " + cor + " 70%, #fff)" : "color-mix(in srgb, " + cor + " 55%, #000)");
    }
    const abrir = mk("button", "ficha-abrir");
    abrir.type = "button";
    abrir.setAttribute("aria-label", "Abrir ficha " + (nome || "sem nome"));
    abrir.append(
      iconeFicha(m.thumb),
      mk("span", "ficha-nome" + (nome ? "" : " vazio"), nome || "Sem nome"),
    );
    abrir.addEventListener("click", () => abrirFicha(m.id));
    const acoes = mk("div", "ficha-acoes");
    acoes.append(
      botaoAcao("Exportar ficha", MENU_ICONES.baixar, () => exportarFicha(m)),
      botaoAcao("Excluir ficha", MENU_ICONES.lixo, () => excluirFicha(m)),
    );
    card.append(abrir, acoes);
    menuGrid.appendChild(card);
  });
  menuGrid.append(
    cartaoAcao("Nova ficha", MENU_ICONES.mais, novaFicha, "nova"),
    cartaoAcao("Importar", MENU_ICONES.subir, () => fichaFile.click()),
  );
  menuHint.hidden = lib.fichas.length > 0;
  menuExportAll.hidden = !lib.fichas.length;
  garantirThumbs();
}

/* ----- Abrir uma ficha e voltar ao menu ----- */
function abrirFicha(id) {
  const m = fichaMeta(id);
  if (!m) return;
  fichaId = null; // nada é gravado enquanto a ficha troca
  const d = lerFicha(m);
  carregarEstado(d ? structuredClone(d) : null); // cópia: o cache não pode ser alterado
  fichaId = id;
  document.body.dataset.view = "ficha";
  document.querySelectorAll(".page-scroll").forEach((s) => (s.scrollTop = 0));
  pager.scrollTo({ left: 0, behavior: "instant" });
  setPage(0);
  renderTudo();
}

function voltarMenu() {
  // Fecha qualquer popup aberto (edição, item, confirmação...)
  document.querySelectorAll(".modal.open").forEach((x) => x.classList.remove("open"));
  if (window.habilidadesFechar) window.habilidadesFechar();
  // Guarda a ficha no cache e grava no banco antes de sair dela
  const m = fichaMeta();
  if (m) {
    cache.set(m.id, structuredClone(state));
    fichaSuja(m.id);
  }
  fichaId = null;
  gravar();
  if (window.resetRolagens) window.resetRolagens();
  document.body.dataset.view = "menu";
  aplicarTema(null); // o menu de fichas usa as cores padrão
  limparFundoVisual();
  renderMenu();
}
document.getElementById("navMenu").addEventListener("click", voltarMenu);

/* ----- Criar ----- */
// Adiciona uma ficha nova à biblioteca (a gravação no banco é feita em seguida)
function criarFicha(dados) {
  const st = normalizarEstado(Object.assign(ESTADO_PADRAO(), dados));
  const m = { id: novoId(), nome: st.nome, thumb: "" };
  cache.set(m.id, st);
  lib.fichas.push(m);
  fichaSuja(m.id);
  salvarLib();
  if (st.imagem)
    gerarThumb(st.imagem, (t) => {
      m.thumb = t;
      salvarLib();
      if (noMenu()) renderMenu();
    });
  return m;
}

function novaFicha() {
  const m = criarFicha({});
  if (!m) return aviso("Sem espaço no navegador para criar a ficha.");
  abrirFicha(m.id);
}

/* ----- Excluir ----- */
function excluirFicha(m) {
  const nome = (m.nome || "").trim();
  pedirConfirmacao(
    "Excluir " + (nome || "esta ficha") +
    "? Os dados serão apagados deste navegador. Exporte antes se quiser guardar uma cópia.",
    () => {
      lib.fichas = lib.fichas.filter((x) => x !== m);
      removerFicha(m.id);
      renderMenu();
    },
    "Excluir ficha",
    "Excluir",
  );
}

/* ----- Exportar (.json) ----- */
const slug = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "ficha";

function baixar(obj, arquivo) {
  const blob = new Blob([JSON.stringify(obj)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = arquivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportarFicha(m) {
  const d = lerFicha(m);
  if (!d) return aviso("Não foi possível ler esta ficha.");
  baixar({ formato: FORMATO, versao: 1, ficha: d }, slug(m.nome) + ".json");
}

menuExportAll.addEventListener("click", () => {
  const fichas = lib.fichas.map((m) => lerFicha(m)).filter(Boolean);
  if (!fichas.length) return aviso("Nenhuma ficha para exportar.");
  baixar({ formato: FORMATO, versao: 1, fichas }, "fichas-rpg.json");
});

/* ----- Importar (.json) ----- */
// Aceita um arquivo de uma ficha, de várias fichas, ou o objeto da ficha puro
function lerFichas(data) {
  let lista = [];
  if (Array.isArray(data)) lista = data;
  else if (data && Array.isArray(data.fichas)) lista = data.fichas;
  else if (data && data.ficha) lista = [data.ficha];
  else if (data) lista = [data];
  const obj = (v) => v && typeof v === "object";
  return lista.filter((f) => obj(f) && !Array.isArray(f) && obj(f.pv) && obj(f.forca));
}

fichaFile.addEventListener("change", async () => {
  const files = [...fichaFile.files];
  fichaFile.value = "";
  let novas = 0,
    falhas = 0,
    semEspaco = 0;
  for (const f of files) {
    try {
      const lista = lerFichas(JSON.parse(await f.text()));
      if (!lista.length) falhas++;
      lista.forEach((d) => {
        if (criarFicha(d)) novas++;
        else semEspaco++;
      });
    } catch (e) {
      falhas++;
    }
  }
  renderMenu();
  const msg = [];
  if (novas) msg.push(novas + " ficha(s) importada(s)");
  if (falhas) msg.push(falhas + " arquivo(s) inválido(s)");
  if (semEspaco) msg.push("sem espaço no navegador para " + semEspaco + " ficha(s)");
  if (msg.length) aviso(msg.join(", ") + ".");
});

/* ========================================================================
   14 · INICIALIZAÇÃO
   Desenha a ficha inteira (ao abrir uma) e mostra o menu ao carregar.
   ======================================================================== */

function renderTudo() {
  sanAnt = null; // ficha recém-aberta: o estado da Sanidade não dispara som
  aplicarTema(state.tema, state.tema2);
  aplicarFundo();
  nameInput.value = state.nome;
  renderImage();
  renderBars();
  renderAttrs();
  renderPericias();
  renderParanormal();
  renderSocial();
  if (window.renderCorpo) window.renderCorpo();
  if (window.resetRolagens) window.resetRolagens();
  if (window.renderHabilidades) window.renderHabilidades();
}

renderTudo();
// Lê o banco (e migra o localStorage antigo) antes de mostrar a lista
carregarDados().then(renderMenu);

/* ========================================================================
   15 · ONDA (TEMA)
   Fitas translúcidas animadas em canvas, na base das páginas Perfil, Status
   e Rolagens. Só existe com o tema "Onda" escolhido e desenha apenas a página
   aberta. A cor vem de --primary de cada página.
   ======================================================================== */
(function () {
  // Um canvas por página com camada de efeitos (o do Status já vem no HTML)
  const cvs = [...document.querySelectorAll(".page-fx .fx")].map((fx) => {
    let c = fx.querySelector("canvas.onda");
    if (!c) {
      c = document.createElement("canvas");
      c.className = "onda";
      c.setAttribute("aria-hidden", "true");
      fx.appendChild(c);
    }
    return c;
  });
  let cv = null; // canvas da página aberta
  let ctx = null;
  const PAGINA_ONDA = { 0: "perfil", 1: "status", 3: "rolagens" };
  const canvasAtual = () => {
    const id = PAGINA_ONDA[document.body.dataset.page];
    return id ? document.querySelector("#" + id + " canvas.onda") : null;
  };
  function selecionar() {
    const c = canvasAtual();
    if (c === cv) return;
    cv = c;
    ctx = c ? c.getContext("2d") : null;
    if (c) {
      medir();
      lerCor();
    }
  }
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const PASSOS = 56; // pontos por curva
  const FIOS = 34; // fios finos dentro da fita principal
  let W = 0;
  let H = 0;
  let dpr = 1;
  let cor = [30, 217, 181];
  let rodando = false;
  let ultimo = 0;
  let quadros = 0;
  const t0 = performance.now();

  /* ----- Formas (valores de 0 a 1 da altura; u é a posição horizontal 0..1) ----- */
  // Fita principal: duas bordas que se cruzam e formam torções
  const fitaA = (u, t) =>
    0.64 - 0.3 * u + 0.09 * Math.sin(TAU * 0.85 * u + 0.5 * t) + 0.035 * Math.sin(TAU * 2.0 * u - 0.7 * t);
  const fitaB = (u, t) =>
    0.7 - 0.3 * u + 0.1 * Math.sin(TAU * 0.85 * u + 0.5 * t + 1.5) + 0.04 * Math.sin(TAU * 1.7 * u - 0.6 * t + 0.8);
  // Corpo grande embaixo (bojo da direita)
  const baixoTopo = (u, t) =>
    0.56 + 0.1 * Math.sin(TAU * 0.7 * u + 0.4 * t + 2.0) + 0.04 * Math.sin(TAU * 1.5 * u - 0.5 * t);
  const baixoFim = (u, t) => 0.98 + 0.02 * Math.sin(TAU * 0.6 * u + 0.3 * t);
  // Corpo de cima (bojo do meio)
  const cimaTopo = (u, t) =>
    0.3 + 0.09 * Math.sin(TAU * 0.8 * u + 0.35 * t + 4.0) + 0.04 * Math.sin(TAU * 1.9 * u - 0.45 * t + 1.0);

  /* ----- Cor ----- */
  function lerCor() {
    const v = getComputedStyle(cv).getPropertyValue("--primary").trim();
    let m = v.match(/^#([0-9a-f]{6})$/i);
    if (m) {
      const n = parseInt(m[1], 16);
      cor = [n >> 16, (n >> 8) & 255, n & 255];
      return;
    }
    m = v.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
    if (m) {
      cor = [m[1], m[2], m[3]].map((h) => parseInt(h + h, 16));
      return;
    }
    m = v.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
    if (m) {
      cor = [+m[1], +m[2], +m[3]];
      return;
    }
    m = v.match(/color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
    if (m) cor = [+m[1] * 255, +m[2] * 255, +m[3] * 255];
  }
  const rgba = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a + ")";
  const clarear = (c, k) => c.map((x) => x + (255 - x) * k);

  /* ----- Tamanho ----- */
  function medir() {
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (cv.width !== pw || cv.height !== ph) {
      cv.width = pw;
      cv.height = ph;
    }
    W = w;
    H = h;
    return true;
  }

  /* ----- Desenho ----- */
  function amostrar(fn, t) {
    const out = new Array(PASSOS + 1);
    for (let i = 0; i <= PASSOS; i++) out[i] = fn(i / PASSOS, t) * H;
    return out;
  }
  function trilha(ys) {
    ctx.beginPath();
    for (let i = 0; i <= PASSOS; i++) {
      const x = (i / PASSOS) * W;
      if (i) ctx.lineTo(x, ys[i]);
      else ctx.moveTo(x, ys[i]);
    }
  }
  function preencher(topo, fundo, cima, baixo) {
    ctx.beginPath();
    for (let i = 0; i <= PASSOS; i++) {
      const x = (i / PASSOS) * W;
      if (i) ctx.lineTo(x, topo[i]);
      else ctx.moveTo(x, topo[i]);
    }
    for (let i = PASSOS; i >= 0; i--) ctx.lineTo((i / PASSOS) * W, fundo[i]);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, cima, 0, baixo);
    g.addColorStop(0, rgba(cor, 0.2));
    g.addColorStop(1, rgba(cor, 0.015));
    ctx.fillStyle = g;
    ctx.fill();
  }
  function borda(ys, alfa, largura) {
    const claro = clarear(cor, 0.5);
    trilha(ys);
    ctx.lineWidth = largura * 5;
    ctx.strokeStyle = rgba(cor, alfa * 0.16);
    ctx.stroke();
    ctx.lineWidth = largura;
    ctx.strokeStyle = rgba(claro, alfa);
    ctx.stroke();
  }

  /* ----- Outros temas animados (posição calculada só pelo tempo: sem estado) ----- */
  // Sementes fixas: cada partícula usa quatro números entre 0 e 1
  const SEM = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
  function preparar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }
  function brilho(x, y, r, c, alfa) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(c, alfa));
    g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  function desenharBrasas(t) {
    preparar();
    const quente = clarear(cor, 0.4);
    const ciclo = H + 40;
    for (let i = 0; i < 46; i++) {
      const [a, b, c, d] = SEM[i];
      const y = H + 20 - ((t * (14 + a * 28) + c * ciclo) % ciclo);
      const x = d * W + Math.sin(t * (0.4 + a) + c * TAU) * 18;
      const sobe = Math.min(1, Math.max(0, y / (H * 0.25)));
      const alfa = (0.35 + 0.55 * b) * sobe * (0.65 + 0.35 * Math.sin(t * 3 + i));
      brilho(x, y, 3 + b * 9, quente, alfa);
      brilho(x, y, 1.2 + b * 1.6, [255, 255, 255], alfa * 0.8);
    }
    ctx.globalCompositeOperation = "source-over";
  }
  function desenharChuva(t) {
    preparar();
    const claro = clarear(cor, 0.55);
    const ciclo = H + 120;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 80; i++) {
      const [a, b, c, d] = SEM[i];
      const comp = 14 + a * 24;
      const y = ((t * (380 + b * 360) + c * ciclo) % ciclo) - 60;
      const x = (((d * W + y * 0.2) % W) + W) % W;
      ctx.strokeStyle = rgba(claro, 0.1 + 0.3 * a);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - comp * 0.2, y - comp);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  function desenharEstrelas(t) {
    preparar();
    const claro = clarear(cor, 0.7);
    for (let i = 0; i < 90; i++) {
      const [a, b, c, d] = SEM[i];
      const x = a * W;
      const y = b * H;
      const r = 0.5 + c * 1.5;
      const piscar = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (0.6 + d * 1.6) + i * 7));
      ctx.fillStyle = rgba(claro, piscar * (0.45 + 0.55 * c));
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      if (c > 0.88) brilho(x, y, 10 + c * 8, cor, piscar * 0.45);
    }
    ctx.globalCompositeOperation = "source-over";
  }
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

  // Aurora: cortinas de luz feitas de raios verticais finos. Cada raio é brilhante na base
  // e some para cima; a altura e a força variam ao longo da largura e do tempo, então a
  // cortina ondula e cintila. Três cortinas em tons próximos ao do tema, sobre uma névoa suave.
  function desenharAurora(t) {
    preparar();
    const lado = Math.max(W, H);
    const cores = [
      cor,
      mix(cor, [cor[2], cor[0], cor[1]], 0.16),
      clarear(mix(cor, [cor[1], cor[2], cor[0]], 0.12), 0.12),
    ];
    brilho(W * (0.3 + 0.2 * Math.sin(t * 0.1)), H * 0.24, lado * 0.55, cores[0], 0.16);
    brilho(W * (0.75 + 0.15 * Math.sin(t * 0.08 + 2)), H * 0.42, lado * 0.5, cores[1], 0.12);
    const passo = 2;
    const hh = H * 0.4; // altura máxima do raio, para cima da linha-base
    const baixo = H * 0.03; // um pouco abaixo da linha-base (borda inferior suave)
    const pb = hh / (hh + baixo);
    cores.forEach((c, k) => {
      const g = ctx.createLinearGradient(0, -hh, 0, baixo);
      g.addColorStop(0, rgba(c, 0));
      g.addColorStop(pb * 0.45, rgba(c, 0.1));
      g.addColorStop(pb * 0.88, rgba(c, 0.42));
      g.addColorStop(pb, rgba(clarear(c, 0.4), 0.75));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      for (let x = 0; x < W + passo; x += passo) {
        const u = x / W;
        const base =
          H * (0.3 + 0.13 * k) +
          H * 0.07 * Math.sin(TAU * u + t * 0.17 + k * 2.1) +
          H * 0.035 * Math.sin(TAU * 2.7 * u - t * 0.26 + k * 1.3);
        const raio = 0.5 + 0.5 * Math.sin(x * 0.035 + t * 0.55 + k * 2.7);
        const cortina = 0.5 + 0.5 * Math.sin(TAU * 1.3 * u + t * 0.12 + k * 1.9);
        const inten = Math.pow(raio * 0.6 + 0.4, 1.3) * (0.25 + 0.75 * cortina) * (0.9 + 0.1 * Math.sin(t * 0.9 + k));
        const alt = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(x * 0.02 - t * 0.4 + k * 1.1));
        ctx.globalAlpha = inten * 0.5; // raios largos que se sobrepõem: cortina contínua, sem listras
        ctx.setTransform(dpr, 0, 0, dpr * alt, x * dpr, base * dpr);
        ctx.fillRect(-passo, -hh, passo * 3, hh + baixo);
      }
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  // Brilho: luz radial que nasce na base e se espalha em todas as direções. Várias camadas
  // de degradê radial com queda suave (sem faixas nem bordas), um núcleo claro no centro e
  // dois focos laterais que derivam devagar. A luz respira em vez de piscar.
  function luz(x, y, r, c, a, q) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (let i = 0; i <= 12; i++) {
      const d = i / 12;
      g.addColorStop(d, rgba(c, a * Math.pow(1 - d, q)));
    }
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function desenharBrilho(t) {
    preparar();
    const claro = clarear(cor, 0.55);
    // a luz pulsa: vai de fraca a forte (e o raio acompanha um pouco)
    const pulso = 0.5 + 0.5 * Math.sin(t * 0.9);
    const forca = 0.35 + 0.65 * pulso;
    const R = Math.max(H * 0.4, W * 0.7) * (0.88 + 0.18 * pulso);
    const x = W * (0.5 + 0.05 * Math.sin(t * 0.15));
    const y = H * (1.05 + 0.01 * Math.sin(t * 0.4));
    luz(x, y, R * 1.15, cor, 0.5 * forca, 1.25);
    luz(x, y, R * 0.75, cor, 0.5 * forca, 1.3);
    luz(W * (0.15 + 0.15 * Math.sin(t * 0.21)), H * 1.0, R * 0.7, cor, 0.3 * forca, 1.5);
    luz(W * (0.85 + 0.15 * Math.sin(t * 0.17 + 2)), H * 1.0, R * 0.7, clarear(cor, 0.25), 0.26 * forca, 1.5);
    luz(x, y, R * 0.42, claro, 0.55 * forca, 1.4);
    ctx.globalCompositeOperation = "source-over";
  }
  const escurecer = (c, k) => c.map((x) => x * k);

  // Camadas: painéis escuros em "<" de canto bem arredondado, empilhados da esquerda para a
  // direita. Cada painel nasce claro na borda esquerda e some no preto à direita; o seguinte
  // cobre o anterior, então a borda de cada um aparece como um degradê suave. A cor do tema
  // é puxada para um cinza azulado, bem escura.
  function desenharCamadas(t) {
    preparar();
    ctx.globalCompositeOperation = "source-over";
    const N = 4;
    const slate = mix(cor, [120, 132, 150], 0.12); // quase a cor do tema, só um pouco dessaturada
    const r = Math.max(W, H * 0.62) * 0.28;
    const L = Math.max(W, H) * 2.2;
    for (let k = 0; k < N; k++) {
      const f = t * 0.16 + k * 1.4;
      const vx = W * (-0.08 + 0.26 * k) + Math.sin(f) * W * 0.035;
      const vy = H * (0.6 - 0.07 * k) + Math.sin(f * 0.8 + 1) * H * 0.02;
      const su = 0.95 + 0.05 * Math.sin(f * 0.6); // inclinação do braço de cima
      const ax = vx + L;
      const ay = vy - L * su;
      const bx = vx + L * 0.32;
      const by = vy + L;
      const contorno = () => {
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.arcTo(vx, vy, bx, by, r);
        ctx.lineTo(bx, by);
      };
      contorno();
      ctx.lineTo(vx + L * 2, by);
      ctx.lineTo(vx + L * 2, ay);
      ctx.closePath();
      const g = ctx.createLinearGradient(vx, 0, vx + W * 0.6, 0);
      g.addColorStop(0, rgba(escurecer(slate, 0.7), 0.97));
      g.addColorStop(0.45, rgba(escurecer(slate, 0.3), 0.97));
      g.addColorStop(1, rgba(escurecer(slate, 0.06), 0.97));
      ctx.fillStyle = g;
      ctx.fill();
      // sombra no canto arredondado: um brilho leve perto do vértice
      const h = ctx.createRadialGradient(vx + r * 0.5, vy, 0, vx + r * 0.5, vy, r * 1.7);
      h.addColorStop(0, rgba(clarear(slate, 0.2), 0.12));
      h.addColorStop(1, rgba(slate, 0));
      ctx.fillStyle = h;
      ctx.fill();
      // fio de luz bem suave na borda
      contorno();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = rgba(clarear(slate, 0.3), 0.22 + 0.04 * k);
      ctx.stroke();
    }
  }

  // Fluido: formas orgânicas escuras que deixam escapar a luz pela borda
  function blob(cx, cy, R, t, seed) {
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TAU;
      const r =
        R *
        (1 +
          0.16 * Math.sin(2 * a + t * 0.25 + seed) +
          0.1 * Math.sin(3 * a - t * 0.31 + seed * 2.3) +
          0.05 * Math.sin(5 * a + t * 0.4 + seed * 4));
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 1.15;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function desenharFluido(t) {
    preparar();
    // luz atrás das formas
    brilho(W * (0.55 + 0.1 * Math.sin(t * 0.2)), H * (0.4 + 0.05 * Math.sin(t * 0.17)), H * 0.5, cor, 0.55);
    ctx.globalCompositeOperation = "source-over";
    const formas = [
      [W * (0.02 + 0.04 * Math.sin(t * 0.15)), H * 0.62, H * 0.4, 0],
      [W * 1.0, H * (0.92 + 0.03 * Math.sin(t * 0.12)), H * 0.3, 2.4],
    ];
    formas.forEach(([cx, cy, R, seed]) => {
      blob(cx, cy, R, t, seed);
      const g = ctx.createRadialGradient(cx, cy - R * 0.4, R * 0.1, cx, cy, R * 1.2);
      g.addColorStop(0, rgba(escurecer(cor, 0.04), 0.97));
      g.addColorStop(0.7, rgba(escurecer(cor, 0.07), 0.97));
      g.addColorStop(1, rgba(escurecer(cor, 0.3), 0.97));
      ctx.fillStyle = g;
      ctx.shadowColor = rgba(cor, 0.9);
      ctx.shadowBlur = 38;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = rgba(clarear(cor, 0.45), 0.55);
      ctx.stroke();
    });
  }

  // Fios: fitas de linhas finas torcidas, como um feixe de seda. A largura da fita muda com o
  // giro (cos): quando o giro passa pelo "de lado", os fios se juntam num ponto de luz e depois
  // se abrem de novo. Um corpo translúcido enche a fita, as bordas brilham e cada fio tem
  // uma leve ondulação própria para não ficar rígido.
  function fita(t, p) {
    const claro = clarear(cor, 0.12); // fios na cor do tema, quase sem branco
    const borda = clarear(cor, 0.4);
    const PTS = 80;
    const U = Math.min(W, H * 0.6); // unidade de tamanho: a fita não cresce junto com a altura
    // quanto mais alta a tela, mais voltas: cada gomo fica com proporção parecida (largura ~ comprimento)
    const giro = Math.max(1.1, (0.24 * H) / (U * p.larg));
    const cx = [];
    const cy = [];
    const meia = [];
    const cs = [];
    const sn = [];
    for (let i = 0; i <= PTS; i++) {
      const u = i / PTS;
      cx.push(W * (p.x + p.amp * Math.sin(TAU * 0.55 * u + t * p.vel + p.fase) + 0.05 * Math.sin(TAU * 1.6 * u - t * p.vel * 1.3 + p.fase)));
      cy.push(H * (1.1 - 1.2 * u));
      meia.push(U * p.larg * (0.55 + 0.45 * Math.sin(Math.PI * u)));
      const th = TAU * giro * u + t * p.vel * 1.4 + p.fase;
      cs.push(Math.cos(th));
      sn.push(Math.sin(th));
    }
    const ponto = (i, s) => [
      cx[i] + s * meia[i] * cs[i] + W * 0.012 * Math.sin(i * 0.14 + s * 4 + t * 0.5) * (1 - Math.abs(s) * 0.5),
      cy[i] + s * meia[i] * 0.18 * sn[i],
    ];
    const fade = ctx.createLinearGradient(0, H, 0, 0);
    fade.addColorStop(0, rgba(claro, 0));
    fade.addColorStop(0.18, rgba(claro, 1));
    fade.addColorStop(0.7, rgba(claro, 1));
    fade.addColorStop(1, rgba(claro, 0));
    // corpo translúcido entre as duas bordas
    ctx.globalAlpha = p.alfa * 0.4;
    ctx.beginPath();
    for (let i = 0; i <= PTS; i++) {
      const [x, y] = ponto(i, -1);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    for (let i = PTS; i >= 0; i--) {
      const [x, y] = ponto(i, 1);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fade;
    ctx.fill();
    // fios
    ctx.strokeStyle = fade;
    ctx.lineWidth = 1;
    for (let l = 0; l < p.n; l++) {
      const s = (l / (p.n - 1)) * 2 - 1;
      ctx.globalAlpha = Math.min(1, p.alfa * 1.3 * (0.35 + 0.65 * (1 - Math.pow(Math.abs(s), 1.6))) * (l % 5 === 0 ? 1 : 0.8));
      ctx.beginPath();
      for (let i = 0; i <= PTS; i++) {
        const [x, y] = ponto(i, s);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // bordas com um halo
    ctx.strokeStyle = rgba(borda, 1);
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      for (let i = 0; i <= PTS; i++) {
        const [x, y] = ponto(i, s);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.lineWidth = 5;
      ctx.globalAlpha = p.alfa * 0.22;
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.globalAlpha = p.alfa * 0.8;
      ctx.stroke();
    });
    // pontos de luz onde os fios se juntam (fita de lado)
    ctx.globalAlpha = 1;
    for (let i = 1; i < PTS; i++) {
      const a = Math.abs(cs[i]);
      if (a < 0.22 && a <= Math.abs(cs[i - 1]) && a <= Math.abs(cs[i + 1])) {
        brilho(cx[i], cy[i], meia[i] * 0.45 + 12, cor, p.alfa * 0.5 * (1 - a / 0.22));
      }
    }
  }
  function desenharFios(t) {
    preparar();
    fita(t, { x: 0.42, amp: 0.26, larg: 0.22, vel: -0.22, fase: 2.2, n: 28, alfa: 0.4 });
    fita(t, { x: 0.5, amp: 0.2, larg: 0.36, vel: 0.28, fase: 0, n: 44, alfa: 0.75 });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }


  // ----- ruído suave (valor + interpolação) usado pela névoa -----
  const hash2 = (x, y) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function ruido2(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const passo01 = (a, b, x) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };

  // Névoa: ruído fractal calculado numa grade pequena e esticado para a tela inteira (o
  // alisamento do navegador faz o resto). O campo é deformado por outro ruído, então a
  // névoa se enrola e anda devagar, mais densa embaixo e rala em cima.
  let nvCv = null;
  let nvCtx = null;
  let nvImg = null;
  function desenharNevoa(t) {
    preparar();
    const cell = 8;
    const gw = Math.max(8, Math.ceil(W / cell));
    const gh = Math.max(8, Math.ceil(H / cell));
    if (!nvCv) nvCv = document.createElement("canvas");
    if (nvCv.width !== gw || nvCv.height !== gh) {
      nvCv.width = gw;
      nvCv.height = gh;
      nvCtx = nvCv.getContext("2d");
      nvImg = nvCtx.createImageData(gw, gh);
    }
    const d = nvImg.data;
    const claro = clarear(cor, 0.12); // tom do tema, sem lavar para branco
    const esc = Math.min(W, H) * 0.5;
    let p = 0;
    for (let j = 0; j < gh; j++) {
      const py = (j * cell) / esc;
      const baixo = 0.35 + 0.85 * Math.pow(j / gh, 1.3);
      for (let i = 0; i < gw; i++) {
        const px = (i * cell) / esc;
        const q = ruido2(px * 0.7 - t * 0.035, py * 0.7 + t * 0.02);
        const x = px + 1.5 * q + t * 0.03;
        const y = py + 1.1 * q - t * 0.018;
        const n = 0.5 * ruido2(x * 1.1, y * 1.1) + 0.3 * ruido2(x * 2.3 + 5.2, y * 2.3 + 1.7) + 0.2 * ruido2(x * 4.9 + 9.1, y * 4.9 + 3.3);
        const dens = Math.pow(passo01(0.38, 0.76, n), 1.3) * baixo;
        const k = Math.min(1, dens * 1.2);
        d[p++] = cor[0] + (claro[0] - cor[0]) * k;
        d[p++] = cor[1] + (claro[1] - cor[1]) * k;
        d[p++] = cor[2] + (claro[2] - cor[2]) * k;
        d[p++] = Math.min(255, dens * 235);
      }
    }
    nvCtx.putImageData(nvImg, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(nvCv, 0, 0, gw, gh, 0, 0, gw * cell, gh * cell);
    // um clarão bem suave na base para dar profundidade
    brilho(W * 0.5, H * 1.02, Math.max(W, H) * 0.6, cor, 0.3);
    ctx.globalCompositeOperation = "source-over";
  }

  // Relevo: curvas de nível (como mapa topográfico) sobre manchas de cor borradas. Um campo
  // de altura feito de ondas senoidais deformadas é amostrado numa grade; o algoritmo
  // "marching squares" acha onde cada nível cruza a grade e liga os pontos em linhas finas.
  // Todos os níveis entram em dois caminhos só (comuns e de 5 em 5, mais fortes).
  let rlCampo = null;
  function desenharRelevo(t) {
    preparar();
    const outra = escurecer(cor, 0.55); // mesmo tom, mais escuro
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(3,3,8,0.5)"; // fundo escuro por baixo das manchas
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const lado = Math.max(W, H);
    // manchas de cor ao fundo (duas cores próximas, como o rosa e o azul da referência)
    brilho(W * (0.15 + 0.1 * Math.sin(t * 0.07)), H * (0.8 + 0.06 * Math.sin(t * 0.09)), lado * 0.7, cor, 0.26);
    brilho(W * (0.85 + 0.08 * Math.sin(t * 0.06 + 1)), H * (0.2 + 0.06 * Math.sin(t * 0.08 + 2)), lado * 0.7, outra, 0.3);
    brilho(W * (0.5 + 0.15 * Math.sin(t * 0.05 + 3)), H * 0.5, lado * 0.5, mix(cor, outra, 0.5), 0.1);

    const cs = 9;
    const gw = Math.ceil(W / cs);
    const gh = Math.ceil(H / cs);
    const n1 = gw + 1;
    if (!rlCampo || rlCampo.length !== n1 * (gh + 1)) rlCampo = new Float32Array(n1 * (gh + 1));
    const u = Math.min(W, H) * 0.55;
    for (let j = 0; j <= gh; j++) {
      const py = (j * cs) / u;
      for (let i = 0; i <= gw; i++) {
        const px = (i * cs) / u;
        rlCampo[j * n1 + i] =
          0.9 * Math.sin(px * 1.7 + 1.4 * Math.sin(py * 1.3 + t * 0.07) + t * 0.06) +
          0.7 * Math.sin(py * 2.1 - px * 0.9 + 1.7 * Math.sin(px * 1.1 - t * 0.05) + 2) +
          0.4 * Math.sin((px + py) * 3.3 + 1.2 * Math.sin(px * 2.2 - t * 0.08) + t * 0.09);
      }
    }
    const passo = 0.11;
    const comum = new Path2D();
    const forte = new Path2D();
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const a0 = rlCampo[j * n1 + i];
        const b0 = rlCampo[j * n1 + i + 1];
        const c0 = rlCampo[(j + 1) * n1 + i + 1];
        const d0 = rlCampo[(j + 1) * n1 + i];
        const lo = Math.ceil(Math.min(a0, b0, c0, d0) / passo);
        const hi = Math.floor(Math.max(a0, b0, c0, d0) / passo);
        const x0 = i * cs;
        const y0 = j * cs;
        for (let k = lo; k <= hi; k++) {
          const nv = k * passo;
          const a = a0 - nv;
          const b = b0 - nv;
          const c = c0 - nv;
          const d = d0 - nv;
          const idx = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          // pontos nas quatro arestas (só usados quando o nível cruza a aresta)
          const topo = [x0 + (cs * a) / (a - b), y0];
          const dir = [x0 + cs, y0 + (cs * b) / (b - c)];
          const base = [x0 + (cs * d) / (d - c), y0 + cs];
          const esq = [x0, y0 + (cs * a) / (a - d)];
          let seg;
          switch (idx) {
            case 1: case 14: seg = [esq, base]; break;
            case 2: case 13: seg = [base, dir]; break;
            case 3: case 12: seg = [esq, dir]; break;
            case 4: case 11: seg = [topo, dir]; break;
            case 6: case 9: seg = [topo, base]; break;
            case 7: case 8: seg = [topo, esq]; break;
            case 5: seg = [topo, esq, base, dir]; break;
            default: seg = [topo, dir, esq, base]; // 10
          }
          const alvo = k % 5 === 0 ? forte : comum;
          for (let m = 0; m < seg.length; m += 2) {
            alvo.moveTo(seg[m][0], seg[m][1]);
            alvo.lineTo(seg[m + 1][0], seg[m + 1][1]);
          }
        }
      }
    }
    const linha = clarear(cor, 0.08); // linhas na cor de destaque
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(linha, 0.55);
    ctx.stroke(comum);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = rgba(linha, 0.9);
    ctx.stroke(forte);
    ctx.globalCompositeOperation = "source-over";
  }

  const DESENHOS = { camadas: desenharCamadas, fluido: desenharFluido, fios: desenharFios, brilho: desenharBrilho, brasas: desenharBrasas, chuva: desenharChuva, estrelas: desenharEstrelas, aurora: desenharAurora, nevoa: desenharNevoa, relevo: desenharRelevo };
  function desenhar(t) {
    (DESENHOS[document.documentElement.dataset.anim] || desenharOnda)(t);
  }

  function desenharOnda(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const a = amostrar(fitaA, t);
    const b = amostrar(fitaB, t);
    const bt = amostrar(baixoTopo, t);
    const bf = amostrar(baixoFim, t);
    const ct = amostrar(cimaTopo, t);

    // Corpos translúcidos ao fundo
    preencher(ct, a, H * 0.15, H * 0.7);
    borda(ct, 0.4, 1.2);
    preencher(bt, bf, H * 0.4, H);
    borda(bt, 0.38, 1.2);

    // Fita principal: preenchimento + fios finos + bordas brilhantes
    preencher(a, b, H * 0.2, H * 0.8);
    ctx.lineWidth = 0.7;
    for (let k = 0; k <= FIOS; k++) {
      const s = k / FIOS;
      ctx.beginPath();
      for (let i = 0; i <= PASSOS; i++) {
        const x = (i / PASSOS) * W;
        const y = a[i] + (b[i] - a[i]) * s;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = rgba(clarear(cor, 0.25), 0.1 + 0.16 * Math.sin(s * Math.PI));
      ctx.stroke();
    }
    borda(a, 0.8, 1.6);
    borda(b, 0.5, 1.2);
    ctx.globalCompositeOperation = "source-over";
  }

  /* ----- Ciclo ----- */
  const ativo = () =>
    document.body.dataset.view !== "menu" &&
    !document.hidden &&
    document.documentElement.classList.contains("tema-onda") &&
    !!canvasAtual();

  function quadro(agora) {
    if (!ativo()) {
      rodando = false;
      return;
    }
    requestAnimationFrame(quadro);
    selecionar(); // acompanha a página aberta
    if (!cv) return;
    if (agora - ultimo < 33) return; // ~30 quadros por segundo bastam e poupam bateria
    ultimo = agora;
    if (quadros++ % 45 === 0) lerCor();
    desenhar((agora - t0) / 1000);
  }
  function iniciar() {
    if (rodando || !ativo()) return;
    selecionar();
    if (!cv || !medir()) return;
    lerCor();
    if (reduzir) {
      desenhar(0); // movimento reduzido: um quadro parado
      return;
    }
    rodando = true;
    requestAnimationFrame(quadro);
  }

  new MutationObserver(iniciar).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-page", "data-view"],
  });
  new MutationObserver(iniciar).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-anim"],
  });
  document.addEventListener("visibilitychange", iniciar);
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      selecionar();
      if (!cv || !medir()) return;
      if (!rodando && ativo()) desenhar(reduzir ? 0 : (performance.now() - t0) / 1000);
    });
    cvs.forEach((c) => ro.observe(c));
  }
  iniciar();
})();
