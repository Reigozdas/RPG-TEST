// Página "Habilidades": edite o HTML entre as crases (não use crase nem ${ dentro).
registrarPagina("habilidades", "Habilidades", String.raw`
      <!-- Árvore de habilidades (somente visualização). Lógica em habilidades.js -->
      <div class="hab-root" id="habRoot">
        <canvas class="hab-particulas" id="habParticulas"></canvas>
        <div class="hab-area" id="habArea">
          <svg id="habConexoes" aria-hidden="true"></svg>
        </div>
        <p class="hab-vazio" id="habVazio" hidden>Nenhuma árvore de habilidades nesta ficha.<br />Use o botão no canto superior direito para importar um arquivo .json.</p>

        <div class="hab-slots" id="habSlots" hidden>
          <button class="hab-glass hab-slot-botao" id="habSlotBotao" type="button" aria-label="Trocar de árvore"></button>
          <div class="hab-slot-menu" id="habSlotMenu"><div id="habSlotLista"></div></div>
        </div>

        <button class="hab-glass hab-menu-botao" id="habMenuBotao" type="button" aria-label="Importar ou exportar habilidades" title="Importar / Exportar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v13M3.5 13.5 7 17l3.5-3.5M17 20V7M13.5 10.5 17 7l3.5 3.5" /></svg>
        </button>

        <div class="hab-dica" id="habDica"></div>

        <div class="hab-popup-fundo" id="habPopupFundo">
          <div class="hab-popup">
            <h2 id="habPopupNome"></h2>
            <img class="hab-popup-imagem" id="habPopupImagem" alt="" />
            <div class="hab-popup-tag" id="habPopupTag"></div>
            <div class="hab-popup-descricao" id="habPopupDescricao"></div>
            <div class="hab-popup-requisito" id="habPopupRequisito"></div>
            <button class="hab-popup-botao" id="habPopupDesbloquear" type="button">Desbloquear</button>
          </div>
        </div>

        <!-- Menu que expande a partir do botão: só Importar e Exportar -->
        <div class="hab-menu" id="habMenu" aria-hidden="true">
          <button class="hab-glass hab-menu-fechar" id="habMenuFechar" type="button" aria-label="Fechar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <div class="hab-cards">
            <button class="hab-card" id="habImportar" type="button" style="--c: #4cc2ff">
              <span class="hab-card-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" /></svg></span>
              <strong>Importar</strong>
              <small>De um arquivo .json</small>
            </button>
            <button class="hab-card" id="habExportar" type="button" style="--c: #ff5c7a">
              <span class="hab-card-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19h14" /></svg></span>
              <strong>Exportar</strong>
              <small>Para um arquivo .json</small>
            </button>
          </div>
        </div>
        <input type="file" id="habArquivo" accept=".json,application/json" hidden />
      </div>
`);

// Comportamento desta página (roda depois que o script.js carregou)
document.addEventListener("DOMContentLoaded", () => {
/* ----- Ícones desta página ----- */
const PRISMA_SVG =
  '<svg class="prismaSvg" viewBox="0 0 100 100" aria-hidden="true">' +
  '<path class="pContorno" d="M50 4L89.84 27L89.84 73L50 96L10.16 73L10.16 27Z"></path></svg>';
const CADEADO_SVG =
  '<svg viewBox="0 0 22 26" aria-hidden="true"><path class="cArco" d="M6 12V8a5 5 0 0 1 10 0v4"></path>' +
  '<rect class="cCorpo" x="2" y="11" width="18" height="14" rx="3"></rect></svg>';

/* ========================================================================
   HABILIDADES · árvore de desbloqueios (somente visualização)
   Os dados ficam em state.habilidades (cada ficha tem a sua árvore e o seu
   progresso). A árvore é criada no editor à parte e entra aqui por Importar.
   Depende de script.js: state, save, aviso, pedirConfirmacao, baixar, slug,
   ITEMS e renderAttrs (custo em pontos ocultos, que pode ser pago em parcelas).
   ======================================================================== */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const root = $("habRoot");
  if (!root) return;

  const area = $("habArea");
  const svg = $("habConexoes");
  const canvas = $("habParticulas");
  const vazio = $("habVazio");

  const popupFundo = $("habPopupFundo");
  const popupNome = $("habPopupNome");
  const popupImagem = $("habPopupImagem");
  const popupTag = $("habPopupTag");
  const popupDescricao = $("habPopupDescricao");
  const popupRequisito = $("habPopupRequisito");
  const popupDesbloquear = $("habPopupDesbloquear");
  // Linha do custo em pontos ocultos (criada aqui para não mexer no HTML)
  const popupCusto = document.createElement("div");
  popupCusto.className = "hab-popup-custo";
  popupCusto.hidden = true;
  popupDesbloquear.parentNode.insertBefore(popupCusto, popupDesbloquear);
  const dica = $("habDica");

  const slotsBox = $("habSlots");
  const slotBotao = $("habSlotBotao");
  const slotMenu = $("habSlotMenu");
  const slotLista = $("habSlotLista");

  const menuBotao = $("habMenuBotao");
  const menu = $("habMenu");
  const menuFechar = $("habMenuFechar");
  const cardImportar = $("habImportar");
  const cardExportar = $("habExportar");
  const arquivo = $("habArquivo");

  const NS = "http://www.w3.org/2000/svg";
  const TAMANHO_CANVAS = 12000;
  const ZOOM_MIN = 0.35;
  const ZOOM_MAX = 2.5;

  /* ----- Dados em memória (a árvore do slot aberto) ----- */
  let circulos = [];
  let conexoes = [];
  let tags = [];
  let proximoIdTag = 1;
  let slotAtualId = null;
  let circuloPopup = null;
  let dicaCirculo = null;

  /* ----- Utilitários ----- */
  const corHex = (c, padrao) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : padrao);
  const corRgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255);
  };
  const ehObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const gerarId = () => "slot_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  // Custo em pontos ocultos. "ponto" é a chave interna (a mesma de ITEMS no script.js);
  // o nome mostrado vem de ITEMS[chave].name, então renomear lá já vale aqui.
  function lerCusto(v) {
    if (!ehObj(v)) return null;
    const ponto = typeof v.ponto === "string" ? v.ponto.trim().slice(0, 40) : "";
    const quantidade = Math.round(Number(v.quantidade));
    if (!ponto || !(quantidade >= 1)) return null;
    return { ponto, quantidade: Math.min(quantidade, 999) };
  }
  // A chave existe na ficha? (se não existir, a habilidade fica travada em vez de sair de graça)
  const pontoExiste = (id) =>
    typeof ITEMS !== "undefined" && Object.prototype.hasOwnProperty.call(ITEMS, id) && !!state[id] && typeof state[id] === "object";
  const nomePonto = (id) => (typeof ITEMS !== "undefined" && ITEMS[id] ? ITEMS[id].name : id);
  const pontosAtuais = (id) => (typeof state !== "undefined" && state[id] ? Number(state[id].cur) || 0 : 0);
  const textoCusto = (c) =>
    c.custo.quantidade + (c.custo.quantidade === 1 ? " ponto" : " pontos") + " de " + nomePonto(c.custo.ponto);
  const imagemValida = (s) => (typeof s === "string" && /^data:image\//.test(s) ? s : null);

  // Descrições guardam HTML formatado: limpa o que puder executar código
  function sanitizar(html) {
    const t = document.createElement("template");
    t.innerHTML = String(html || "");
    const proibidos = new Set([
      "SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "LINK", "META", "BASE", "FORM", "SVG", "MATH",
    ]);
    t.content.querySelectorAll("*").forEach((el) => {
      if (proibidos.has(el.tagName.toUpperCase())) return el.remove();
      [...el.attributes].forEach((a) => {
        const n = a.name.toLowerCase();
        const v = a.value || "";
        if (n.startsWith("on") || n === "srcdoc") return el.removeAttribute(a.name);
        if ((n === "href" || n === "src") && !/^\s*(https?:|mailto:|#|data:image\/)/i.test(v))
          return el.removeAttribute(a.name);
        if (n === "style" && /url\s*\(|expression/i.test(v)) el.removeAttribute(a.name);
      });
    });
    return t.innerHTML;
  }

  /* ========================================================================
     01 · DADOS DA FICHA (state.habilidades)
     ======================================================================== */

  const dadosFicha = () => (typeof state !== "undefined" && state.habilidades) || null;
  const slotAtual = () => {
    const h = dadosFicha();
    return h ? h.slots.find((s) => s.id === slotAtualId) || h.slots[0] || null : null;
  };

  function capturar() {
    return {
      circulos: circulos.map((c, i) => ({
        id: i,
        x: c.x,
        y: c.y,
        nome: c.nome,
        descricao: c.descricao,
        ocultarDescricaoBloqueado: c.ocultarDescricaoBloqueado,
        tipo: c.tipo,
        imagem: c.imagem,
        desbloqueado: c.desbloqueado,
        requisitos: c.requisitos.map((r) => circulos.indexOf(r)).filter((i) => i >= 0),
        tags: c.tags.slice(),
        custo: c.custo ? { ...c.custo } : null,
        investido: c.custo ? c.investido || 0 : 0,
      })),
      conexoes: conexoes.map((c) => ({
        a: circulos.indexOf(c.a),
        b: circulos.indexOf(c.b),
        pontos: c.pontos.map((p) => ({ x: p.x, y: p.y })),
      })),
      tags: tags.map((t) => ({ ...t })),
      proximoIdTag: proximoIdTag,
      aparencia: { luz: corLuz, particulas: corParticulas },
    };
  }

  // Grava o progresso (desbloqueios) no slot aberto e na ficha
  function salvar() {
    const h = dadosFicha();
    const s = slotAtual();
    if (!h || !s) return;
    s.dados = capturar();
    h.slotAtualId = s.id;
    save();
  }

  /* ========================================================================
     02 · FUNDO: LUZ E PARTÍCULAS
     ======================================================================== */

  let corLuz = "#7846ff";
  let corParticulas = "#8c78ff";

  function aplicarAparencia(ap) {
    const a = ehObj(ap) ? ap : {};
    corLuz = corHex(a.luz, "#7846ff");
    corParticulas = corHex(a.particulas, "#8c78ff");
    root.style.setProperty("--luz-rgb", corRgb(corLuz));
  }

  (function particulas() {
    const ctx = canvas.getContext("2d");
    const lista = [];
    let w = 0;
    let h = 0;

    const reiniciar = (p, inicial) => {
      p.x = Math.random() * w;
      p.y = inicial ? Math.random() * h : h + Math.random() * 20;
      p.r = Math.random() * 2.5 + 0.5;
      p.vy = Math.random() * 0.6 + 0.2;
      p.vx = (Math.random() - 0.5) * 0.3;
    };

    function quadro() {
      requestAnimationFrame(quadro);
      // Só anima quando a aba Habilidades está na tela
      if (document.hidden || document.body.dataset.view !== "ficha" || document.body.dataset.page !== "habilidades") return;
      // Menu de importar/exportar cobre a tela: não desenha partículas por baixo
      if (menu.classList.contains("aberto")) return;
      const nw = root.clientWidth;
      const nh = root.clientHeight;
      if (!nw || !nh) return;
      if (nw !== w || nh !== h) {
        w = canvas.width = nw;
        h = canvas.height = nh;
      }
      if (!lista.length) {
        for (let i = 0; i < 60; i++) {
          const p = {};
          reiniciar(p, true);
          lista.push(p);
        }
      }

      ctx.clearRect(0, 0, w, h);
      // sem shadowBlur (era o maior custo por quadro); opacidade via globalAlpha
      ctx.fillStyle = "rgb(" + corRgb(corParticulas) + ")";
      lista.forEach((p) => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10 || p.x < -10 || p.x > w + 10) reiniciar(p, false);
        // quanto mais alto, mais a partícula some
        const op = Math.max(0, 0.7 * (p.y / h));
        ctx.globalAlpha = op;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    quadro();
  })();

  /* ========================================================================
     03 · CÂMERA (ZOOM E ARRASTO)
     ======================================================================== */

  let zoom = 1;
  let panX = 0;
  let panY = 0;

  const tamanhoRoot = () => ({
    w: root.clientWidth || window.innerWidth,
    h: root.clientHeight || window.innerHeight,
  });

  function limitarCamera() {
    const { w, h } = tamanhoRoot();
    const cw = TAMANHO_CANVAS * zoom;
    const ch = TAMANHO_CANVAS * zoom;
    const minX = cw >= w ? w - cw : (w - cw) / 2;
    const maxX = cw >= w ? 0 : minX;
    const minY = ch >= h ? h - ch : (h - ch) / 2;
    const maxY = ch >= h ? 0 : minY;
    panX = Math.max(minX, Math.min(maxX, panX));
    panY = Math.max(minY, Math.min(maxY, panY));
  }

  function aplicarCamera() {
    esconderDica();
    limitarCamera();
    area.style.transform = "translate3d(" + panX + "px, " + panY + "px, 0) scale(" + zoom + ")";
  }

  // Posição da tela (clientX/Y) relativa ao canto da árvore
  function local(cx, cy) {
    const r = root.getBoundingClientRect();
    return { x: cx - r.left, y: cy - r.top };
  }

  function enquadrar() {
    const { w, h } = tamanhoRoot();
    if (!circulos.length) {
      zoom = 1;
      panX = (w - TAMANHO_CANVAS) / 2;
      panY = (h - TAMANHO_CANVAS) / 2;
      return aplicarCamera();
    }
    const margem = 90;
    const raio = 30;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    circulos.forEach((c) => {
      minX = Math.min(minX, c.x - raio);
      maxX = Math.max(maxX, c.x + raio);
      minY = Math.min(minY, c.y - raio);
      maxY = Math.max(maxY, c.y + raio);
    });
    const z = Math.min((w - margem * 2) / (maxX - minX), (h - margem * 2) / (maxY - minY));
    zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
    panX = w / 2 - ((minX + maxX) / 2) * zoom;
    panY = h / 2 - ((minY + maxY) / 2) * zoom;
    aplicarCamera();
  }

  /* ----- Gestos: arrastar, pinça e toque numa habilidade ----- */
  const ponteiros = new Map();
  let gesto = "nenhum"; // nenhum | toque | pan | pinch
  let pressionado = null;
  let inicioX = 0, inicioY = 0, panIniX = 0, panIniY = 0;
  let pinchDist = 0, pinchZoom = 1, pinchCentro = null;

  function iniciarPinch() {
    const v = [...ponteiros.values()];
    if (v.length < 2) return;
    pinchDist = Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y);
    pinchZoom = zoom;
    pinchCentro = local((v[0].x + v[1].x) / 2, (v[0].y + v[1].y) / 2);
    gesto = "pinch";
    area.classList.add("arrastando");
  }

  area.addEventListener("pointerdown", (e) => {
    esconderDica();
    if (e.pointerType === "mouse" && e.button !== 0) return;
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { area.setPointerCapture(e.pointerId); } catch (_) {}

    if (ponteiros.size >= 2) {
      pressionado = null;
      return iniciarPinch();
    }
    inicioX = e.clientX;
    inicioY = e.clientY;
    panIniX = panX;
    panIniY = panY;
    const el = e.target.closest(".circulo");
    const c = el && circulos.find((x) => x.elemento === el);
    pressionado = c && c.tipo !== "marcador" ? c : null;
    gesto = "toque"; // vira arrasto se o dedo se mover
  });

  area.addEventListener("pointermove", (e) => {
    if (!ponteiros.has(e.pointerId)) return;
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (ponteiros.size >= 2) {
      if (gesto !== "pinch") iniciarPinch();
      const v = [...ponteiros.values()];
      const d = Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y);
      if (!pinchDist || !pinchCentro) return;
      const antes = { x: (pinchCentro.x - panX) / zoom, y: (pinchCentro.y - panY) / zoom };
      zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, pinchZoom * (d / pinchDist)));
      panX = pinchCentro.x - antes.x * zoom;
      panY = pinchCentro.y - antes.y * zoom;
      return aplicarCamera();
    }

    const dx = e.clientX - inicioX;
    const dy = e.clientY - inicioY;
    if (gesto === "toque") {
      if (Math.hypot(dx, dy) <= 5) return;
      gesto = "pan";
      pressionado = null;
      area.classList.add("arrastando");
    }
    if (gesto === "pan") {
      panX = panIniX + dx;
      panY = panIniY + dy;
      aplicarCamera();
    }
  });

  function fimPonteiro(e) {
    const ultimo = ponteiros.size === 1;
    if (ultimo && pressionado && gesto === "toque" && e.type === "pointerup") abrirPopup(pressionado);
    pressionado = null;

    ponteiros.delete(e.pointerId);
    try { area.releasePointerCapture(e.pointerId); } catch (_) {}

    if (!ponteiros.size) {
      gesto = "nenhum";
      pinchDist = 0;
      pinchCentro = null;
      area.classList.remove("arrastando");
    } else if (ponteiros.size === 1 && gesto === "pinch") {
      // um dedo saiu da pinça: continua arrastando com o outro
      const resto = [...ponteiros.values()][0];
      gesto = "pan";
      inicioX = resto.x;
      inicioY = resto.y;
      panIniX = panX;
      panIniY = panY;
    }
  }
  area.addEventListener("pointerup", fimPonteiro);
  area.addEventListener("pointercancel", fimPonteiro);

  area.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const p = local(e.clientX, e.clientY);
      const antes = { x: (p.x - panX) / zoom, y: (p.y - panY) / zoom };
      zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
      panX = p.x - antes.x * zoom;
      panY = p.y - antes.y * zoom;
      aplicarCamera();
    },
    { passive: false },
  );
  area.addEventListener("contextmenu", (e) => e.preventDefault());

  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (root.clientWidth) aplicarCamera();
    }).observe(root);
  } else window.addEventListener("resize", aplicarCamera);

  /* ========================================================================
     04 · HABILIDADES (NÓS) E CONEXÕES
     ======================================================================== */

  // PRISMA_SVG e CADEADO_SVG vêm de assets.js.

  const raioConexao = (c) => (c.tipo === "prisma" ? 27 : 30);
  const encontrarTag = (id) => tags.find((t) => t.id === id) || null;
  const tagPrincipal = (c) => (c && c.tags.length ? encontrarTag(c.tags[0]) : null);
  const requisitosPendentes = (c) => c.requisitos.filter((r) => r.tipo !== "marcador" && !r.desbloqueado);
  // Custo parcelado: "investido" guarda o que já foi pago; falta pagar "restante"
  const restante = (c) => (c.custo ? Math.max(0, c.custo.quantidade - (c.investido || 0)) : 0);
  // Quanto dá para investir agora (o que falta pagar, limitado ao que a ficha tem)
  const maxInvestir = (c) =>
    c.custo && restante(c) > 0 && pontoExiste(c.custo.ponto)
      ? Math.min(restante(c), pontosAtuais(c.custo.ponto))
      : 0;
  const temPontos = (c) => !c.custo || restante(c) === 0 || maxInvestir(c) >= 1;
  const podeDesbloquear = (c) => requisitosPendentes(c).length === 0 && temPontos(c);
  // Medidor do botão: quanto do custo já foi investido (0% para habilidade sem custo)
  const percentualMedidor = (c) =>
    c && c.custo && !c.desbloqueado ? Math.min(100, ((c.investido || 0) / c.custo.quantidade) * 100) + "%" : "0%";

  function circuloDisponivel(c) {
    if (c.tipo === "marcador" || c.desbloqueado) return false;
    if (requisitosPendentes(c).length) return false;
    return conexoes.some((x) => x.b === c && x.a.desbloqueado);
  }

  function criarCirculo(d) {
    const tipo = d.tipo === "prisma" || d.tipo === "marcador" ? d.tipo : "normal";
    const elemento = document.createElement("div");
    elemento.className = "circulo";
    const x = Number(d.x) || 0;
    const y = Number(d.y) || 0;
    elemento.style.left = x + "px";
    elemento.style.top = y + "px";
    area.appendChild(elemento);

    const custoLido = tipo === "marcador" ? null : lerCusto(d.custo);
    const c = {
      elemento,
      x,
      y,
      nome: typeof d.nome === "string" ? d.nome : "Sem nome",
      descricao: typeof d.descricao === "string" ? d.descricao : "",
      ocultarDescricaoBloqueado: d.ocultarDescricaoBloqueado !== false,
      tipo,
      imagem: imagemValida(d.imagem),
      desbloqueado: tipo !== "marcador" && d.desbloqueado === true,
      requisitos: [],
      tags: Array.isArray(d.tags) ? d.tags.filter((t) => typeof t === "string") : [],
      custo: custoLido,
      investido: custoLido ? Math.min(custoLido.quantidade, Math.max(0, Math.round(Number(d.investido)) || 0)) : 0,
    };
    circulos.push(c);
    return c;
  }

  function atualizarCadeado(c) {
    const faltam = c.tipo === "marcador" || c.desbloqueado ? 0 : requisitosPendentes(c).length;
    let cad = c.elemento.querySelector(":scope > .cadeado");
    if (!faltam) return cad && cad.remove();
    if (!cad) {
      cad = document.createElement("span");
      cad.className = "cadeado";
      cad.innerHTML = CADEADO_SVG + "<b></b>";
      c.elemento.appendChild(cad);
    }
    const n = cad.querySelector("b");
    const texto = faltam > 1 ? String(faltam) : "";
    if (n.textContent !== texto) n.textContent = texto;
  }

  function aplicarDisponivel(c) {
    const el = c.elemento;
    const disp = circuloDisponivel(c);
    el.classList.toggle("disponivel", disp);
    if (disp) {
      const tag = tagPrincipal(c);
      if (tag) el.style.setProperty("--tag-cor", tag.cor);
      else el.style.removeProperty("--tag-cor");
    } else if (!c.desbloqueado) el.style.removeProperty("--tag-cor");
  }

  // Anel de progresso: o contorno vai se enchendo com a cor de destaque conforme os pontos são investidos
  function atualizarProgresso(c) {
    const el = c.elemento;
    const antigo = el.querySelector(":scope > svg.progressoHab");
    if (antigo) antigo.remove();
    if (c.tipo === "marcador" || c.desbloqueado || !c.custo || !(c.investido > 0)) return;

    const pct = Math.min(100, (c.investido / c.custo.quantidade) * 100);
    const tag = tagPrincipal(c);
    const cor = tag ? tag.cor : "#00aaff";
    const prisma = c.tipo === "prisma";

    const svgEl = document.createElementNS(NS, "svg");
    svgEl.setAttribute("class", "progressoHab");
    svgEl.setAttribute("viewBox", prisma ? "0 0 100 100" : "0 0 60 60");
    svgEl.setAttribute("aria-hidden", "true");
    svgEl.style.filter = "drop-shadow(0 0 4px " + cor + ")";

    let forma;
    if (prisma) {
      forma = document.createElementNS(NS, "path");
      forma.setAttribute("d", "M50 4L89.84 27L89.84 73L50 96L10.16 73L10.16 27Z");
      forma.setAttribute("stroke-width", "5");
    } else {
      forma = document.createElementNS(NS, "circle");
      forma.setAttribute("cx", "30");
      forma.setAttribute("cy", "30");
      forma.setAttribute("r", "28.5");
      forma.setAttribute("transform", "rotate(-90 30 30)"); // começa no topo
      forma.setAttribute("stroke-width", "3");
    }
    forma.setAttribute("fill", "none");
    forma.setAttribute("stroke", cor);
    forma.setAttribute("stroke-linejoin", "round");
    forma.setAttribute("pathLength", "100");
    forma.setAttribute("stroke-dasharray", pct + " 100");
    svgEl.appendChild(forma);
    el.appendChild(svgEl);
  }

  function atualizarVisual(c) {
    const el = c.elemento;
    el.innerHTML = "";
    el.classList.toggle("marcador", c.tipo === "marcador");
    el.classList.toggle("prisma", c.tipo === "prisma");

    if (c.tipo === "marcador") {
      const nome = document.createElement("span");
      nome.className = "marcadorNome";
      nome.textContent = c.nome;
      el.appendChild(nome);
      if (c.imagem) {
        const img = document.createElement("img");
        img.src = c.imagem;
        img.alt = c.nome;
        el.appendChild(img);
      } else {
        const ponto = document.createElement("span");
        ponto.className = "marcadorPonto";
        ponto.style.cssText = "width:100%;height:100%;border-radius:50%;background:#777";
        el.appendChild(ponto);
      }
    } else if (c.imagem) {
      // a imagem vira máscara: o ícone toma a cor do estado da habilidade
      const icone = document.createElement("span");
      icone.className = "iconeHab";
      icone.setAttribute("role", "img");
      icone.setAttribute("aria-label", c.nome);
      const url = 'url("' + c.imagem.replace(/"/g, "%22") + '")';
      icone.style.webkitMaskImage = url;
      icone.style.maskImage = url;
      el.appendChild(icone);
    } else {
      const texto = document.createElement("span");
      texto.textContent = c.nome;
      el.appendChild(texto);
    }

    if (c.tipo === "prisma") el.insertAdjacentHTML("afterbegin", PRISMA_SVG);

    el.classList.toggle("desbloqueado", c.desbloqueado);
    const tag = c.desbloqueado ? tagPrincipal(c) : null;
    if (tag) {
      el.style.setProperty("--tag-cor", tag.cor);
      el.classList.add("tagDestaque");
    } else {
      el.style.removeProperty("--tag-cor");
      el.classList.remove("tagDestaque");
    }
    atualizarProgresso(c);
    atualizarCadeado(c);
    aplicarDisponivel(c);
  }

  function criarConexao(a, b, pontos) {
    if (!a || !b || a === b || conexoes.some((x) => x.a === a && x.b === b)) return;
    const linha = document.createElementNS(NS, "path");
    linha.classList.add("linha");
    svg.appendChild(linha);
    conexoes.push({
      a,
      b,
      linha,
      pontos: Array.isArray(pontos)
        ? pontos.filter(ehObj).map((p) => ({ x: Number(p.x) || 0, y: Number(p.y) || 0 }))
        : [],
    });
  }

  function atualizarConexoes() {
    conexoes.forEach((con) => {
      const { a, b, pontos } = con;
      const alvoA = pontos.length ? pontos[0] : b;
      const alvoB = pontos.length ? pontos[pontos.length - 1] : a;
      const dA = Math.hypot(alvoA.x - a.x, alvoA.y - a.y) || 1;
      const dB = Math.hypot(alvoB.x - b.x, alvoB.y - b.y) || 1;
      const x1 = a.x + ((alvoA.x - a.x) / dA) * raioConexao(a);
      const y1 = a.y + ((alvoA.y - a.y) / dA) * raioConexao(a);
      const x2 = b.x + ((alvoB.x - b.x) / dB) * raioConexao(b);
      const y2 = b.y + ((alvoB.y - b.y) / dB) * raioConexao(b);
      con.linha.setAttribute(
        "d",
        "M" + x1 + " " + y1 + pontos.map((p) => " L" + p.x + " " + p.y).join("") + " L" + x2 + " " + y2,
      );

      // a linha acende quando a habilidade de origem está desbloqueada
      if (a.desbloqueado) {
        const tag = tagPrincipal(a);
        const cor = tag ? tag.cor : "#00aaff";
        con.linha.classList.add("desbloqueada");
        con.linha.style.stroke = cor;
        con.linha.style.filter = "drop-shadow(0 0 8px " + cor + ")";
      } else {
        con.linha.classList.remove("desbloqueada");
        con.linha.style.stroke = "#777";
        con.linha.style.filter = "none";
      }
    });
    circulos.forEach((c) => {
      atualizarCadeado(c);
      aplicarDisponivel(c);
    });
  }

  /* ----- Carregar a árvore de um slot ----- */
  function limparArvore() {
    circulos.forEach((c) => c.elemento.remove());
    conexoes.forEach((c) => c.linha.remove());
    circulos = [];
    conexoes = [];
    tags = [];
    proximoIdTag = 1;
    fecharPopup();
    esconderDica();
    atualizarLista();
  }

  function carregarSlot(dados) {
    limparArvore();
    const d = ehObj(dados) ? dados : {};
    aplicarAparencia(d.aparencia);
    tags = (Array.isArray(d.tags) ? d.tags : [])
      .filter((t) => ehObj(t) && typeof t.id === "string")
      .map((t) => ({ id: t.id, nome: String(t.nome == null ? "" : t.nome), cor: corHex(t.cor, "#00aaff") }));
    proximoIdTag = Number(d.proximoIdTag) || 1;

    const lista = (Array.isArray(d.circulos) ? d.circulos : []).map((c) => (ehObj(c) ? c : {}));
    lista.forEach(criarCirculo);
    lista.forEach((c, i) => {
      const reqs = Array.isArray(c.requisitos) ? c.requisitos : c.requisito != null ? [c.requisito] : [];
      circulos[i].requisitos = reqs.map((n) => circulos[Number(n)]).filter((r) => r && r !== circulos[i]);
    });
    (Array.isArray(d.conexoes) ? d.conexoes : []).forEach((c) => {
      if (ehObj(c)) criarConexao(circulos[Number(c.a)], circulos[Number(c.b)], c.pontos);
    });

    circulos.forEach(atualizarVisual);
    atualizarConexoes();
    atualizarLista();
    enquadrar();
  }

  /* ========================================================================
     05 · POPUP, DICA E DESBLOQUEIO
     ======================================================================== */

  function atualizarOverlay() {
    const aberto = popupFundo.classList.contains("aberto") || menu.classList.contains("aberto");
    document.body.classList.toggle("hab-overlay", aberto);
  }

  function abrirPopup(c) {
    esconderDica();
    circuloPopup = c;
    atualizarPopup();
    popupFundo.classList.add("aberto");
    atualizarOverlay();
  }

  function fecharPopup() {
    popupFundo.classList.remove("aberto");
    circuloPopup = null;
    atualizarOverlay();
  }

  function atualizarPopup() {
    const c = circuloPopup;
    if (!c) return;
    popupNome.textContent = c.nome;

    if (c.imagem) {
      popupImagem.src = c.imagem;
      popupImagem.style.display = "block";
    } else {
      popupImagem.removeAttribute("src");
      popupImagem.style.display = "none";
    }

    const tag = tagPrincipal(c);
    popupTag.textContent = tag ? tag.nome : "";
    popupTag.style.display = tag ? "block" : "none";

    const mostraDescricao = c.desbloqueado || !c.ocultarDescricaoBloqueado;
    popupDescricao.innerHTML = mostraDescricao ? sanitizar(c.descricao) || "Nenhuma descrição." : "";
    popupDescricao.style.display = mostraDescricao ? "block" : "none";

    popupCusto.hidden = true;
    if (c.desbloqueado) {
      popupRequisito.style.display = "none";
      popupDesbloquear.disabled = true;
      popupDesbloquear.textContent = "Desbloqueado";
      popupDesbloquear.classList.remove("carregando", "parcelado");
      popupDesbloquear.style.setProperty("--progresso-desbloqueio", "0%");
      return;
    }
    const pend = requisitosPendentes(c);
    if (pend.length) {
      popupRequisito.style.display = "block";
      popupRequisito.textContent = "Requer " + pend.map((r) => r.nome).join(", ") + " para desbloquear.";
    } else popupRequisito.style.display = "none";

    if (c.custo) montarCusto(c);
    popupDesbloquear.disabled = pend.length > 0 || !temPontos(c);
    // Com custo: cada toque investe 1 ponto e o medidor do botão vai enchendo
    const parcelado = !!c.custo && restante(c) > 0;
    popupDesbloquear.classList.toggle("parcelado", parcelado);
    if (parcelado) {
      const item = typeof ITEMS !== "undefined" ? ITEMS[c.custo.ponto] : null;
      popupDesbloquear.style.setProperty("--cor-parcela", item && item.cssVar ? "var(" + item.cssVar + ")" : "#00aaff");
      popupDesbloquear.textContent = "Desbloquear (" + restante(c) + ")";
    } else popupDesbloquear.textContent = "Segure para desbloquear";
    popupDesbloquear.style.setProperty("--progresso-desbloqueio", percentualMedidor(c));
  }

  // Ícone do ponto oculto: copia o do gráfico radar da ficha; sem ele, usa a sigla
  function iconeDoPonto(id) {
    const box = document.createElement("span");
    box.className = "custoIcone";
    box.setAttribute("aria-hidden", "true");
    const item = typeof ITEMS !== "undefined" ? ITEMS[id] : null;
    box.style.color = item && item.cssVar ? "var(" + item.cssVar + ")" : "#cfd3ff";
    const orig = document.querySelector('.attr[data-attr="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    const img = orig && orig.querySelector("svg, img");
    if (img && !img.closest(".attr-val")) box.appendChild(img.cloneNode(true));
    else {
      box.classList.add("sigla");
      box.textContent = item && item.abbr ? item.abbr : "?";
    }
    return box;
  }

  function montarCusto(c) {
    const existe = pontoExiste(c.custo.ponto);
    popupCusto.hidden = false;
    popupCusto.innerHTML = "";
    popupCusto.classList.toggle("falta", !temPontos(c));
    popupCusto.title = "Custo: " + textoCusto(c);

    const linha = document.createElement("div");
    linha.className = "custoLinha";
    const texto = document.createElement("span");
    texto.className = "custoTexto";
    const valor = document.createElement("b");
    valor.textContent = String(c.investido || 0);
    texto.append(valor, " / " + c.custo.quantidade);
    linha.append(iconeDoPonto(c.custo.ponto), texto);
    popupCusto.appendChild(linha);

    const nota = (t) => {
      const n = document.createElement("div");
      n.className = "custoNota";
      n.textContent = t;
      popupCusto.appendChild(n);
    };
    if (!existe) nota("Esse ponto não existe nesta ficha.");
  }

  popupFundo.addEventListener("click", (e) => {
    if (e.target === popupFundo) fecharPopup();
  });

  /* ----- Dica ao passar o mouse ----- */
  function esconderDica() {
    if (!dicaCirculo) return;
    dicaCirculo = null;
    dica.classList.remove("visivel");
  }

  function mostrarDica(c) {
    dicaCirculo = c;
    dica.innerHTML = "";
    const nome = document.createElement("h3");
    nome.className = "dicaNome";
    nome.textContent = c.nome;
    dica.appendChild(nome);

    const tag = tagPrincipal(c);
    if (tag) {
      const t = document.createElement("div");
      t.className = "dicaTag";
      t.textContent = tag.nome;
      dica.appendChild(t);
    }
    if (c.desbloqueado || !c.ocultarDescricaoBloqueado) {
      const d = document.createElement("div");
      d.className = "dicaDescricao";
      d.innerHTML = sanitizar(c.descricao) || "Nenhuma descrição.";
      dica.appendChild(d);
    }
    const pend = c.desbloqueado ? [] : requisitosPendentes(c);
    if (pend.length) {
      const r = document.createElement("div");
      r.className = "dicaRequisito";
      r.textContent = "Requer " + pend.map((p) => p.nome).join(", ") + " para desbloquear.";
      dica.appendChild(r);
    }
    if (c.custo && !c.desbloqueado) {
      const k = document.createElement("div");
      k.className = "dicaCusto" + (temPontos(c) ? "" : " falta");
      k.textContent = "Custo: " + textoCusto(c) + (c.investido > 0 ? " (" + c.investido + " já investidos)" : "");
      dica.appendChild(k);
    }
    dica.classList.add("visivel");

    // posição relativa à árvore (a dica fica dentro dela)
    const base = root.getBoundingClientRect();
    const rect = c.elemento.getBoundingClientRect();
    const w = dica.offsetWidth;
    const h = dica.offsetHeight;
    let x = rect.right - base.left + 12;
    if (x + w > base.width - 8) x = Math.max(8, rect.left - base.left - 12 - w);
    const y = Math.max(8, Math.min(base.height - h - 8, rect.top - base.top + rect.height / 2 - h / 2));
    dica.style.left = x + "px";
    dica.style.top = y + "px";
  }

  area.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    if (popupFundo.classList.contains("aberto")) return;
    const el = e.target.closest && e.target.closest(".circulo");
    const c = el && circulos.find((x) => x.elemento === el);
    if (!c || c.tipo === "marcador") return;
    if (c !== dicaCirculo) mostrarDica(c);
  });
  area.addEventListener("pointerout", (e) => {
    if (!dicaCirculo) return;
    const para = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(".circulo") : null;
    if (para !== dicaCirculo.elemento) esconderDica();
  });

  /* ----- Som de desbloqueio ----- */
  // Usa o mesmo sistema de sons da ficha (tocarAudio, em script.js): o arquivo fica na pasta sounds/
  // e o nome dele é definido em SONS.desbloquear.
  const tocarSom = () => {
    if (typeof tocarAudio === "function") tocarAudio("desbloquear");
  };

  /* ----- Desbloquear segurando o botão por 1 s ----- */
  // Segurar o botão investe os pontos escolhidos; ao completar o custo, desbloqueia
  function investir(c, qtd) {
    if (c.desbloqueado || !podeDesbloquear(c)) return;
    if (c.custo && restante(c) > 0) {
      const n = Math.min(Math.round(Number(qtd)) || 0, maxInvestir(c));
      if (n < 1) return;
      const alvo = state[c.custo.ponto];
      alvo.cur = Math.max(0, (Number(alvo.cur) || 0) - n);
      c.investido = (c.investido || 0) + n;
      if (typeof renderAttrs === "function") renderAttrs(); // atualiza o gráfico radar
      const pontos = n + (n === 1 ? " ponto" : " pontos") + " de " + nomePonto(c.custo.ponto);
      if (restante(c) > 0) {
        aviso(c.nome + ": " + pontos + " investidos (" + c.investido + "/" + c.custo.quantidade + ").");
        atualizarVisual(c); // atualiza o anel de progresso
        salvar();
        atualizarPopup();
        return;
      }
      aviso(c.nome + " desbloqueada: " + pontos + " investidos.");
    }
    c.desbloqueado = true;
    tocarSom();
    atualizarVisual(c);
    atualizarConexoes();
    salvar();
    atualizarLista();
    atualizarPopup();
  }

  (function segurarParaDesbloquear(botao, obter) {
    const DURACAO = 1000;
    let timer = null;
    let ativo = false;
    const cancelar = () => {
      clearTimeout(timer);
      timer = null;
      ativo = false;
      botao.classList.remove("carregando");
      botao.style.setProperty("--progresso-desbloqueio", percentualMedidor(obter()));
    };
    botao.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const c = obter();
      if (!c || c.desbloqueado || !podeDesbloquear(c) || botao.disabled || ativo) return;
      // Habilidade com custo: cada toque investe 1 ponto (não precisa segurar)
      if (c.custo && restante(c) > 0) return investir(c, 1);
      ativo = true;
      botao.classList.add("carregando");
      const t0 = performance.now();
      const anim = (agora) => {
        if (!ativo) return;
        const p = Math.min(100, ((agora - t0) / DURACAO) * 100);
        botao.style.setProperty("--progresso-desbloqueio", p + "%");
        if (p < 100) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
      timer = setTimeout(() => {
        cancelar();
        investir(c, 1);
      }, DURACAO);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => botao.addEventListener(ev, cancelar));
    botao.addEventListener("contextmenu", (e) => e.preventDefault());
    botao.addEventListener("click", (e) => e.preventDefault());
  })(popupDesbloquear, () => circuloPopup);

  /* ========================================================================
     06 · ABAS: ÁRVORE E DESBLOQUEADAS (lista agrupada por tags)
     ======================================================================== */

  const SEM_TAG_COR = "#00aaff";
  let abaAtual = "arvore"; // arvore | desbloqueadas

  const abas = document.createElement("div");
  abas.className = "hab-abas";
  abas.setAttribute("role", "tablist");
  abas.hidden = true;
  root.appendChild(abas);

  const lista = document.createElement("div");
  lista.className = "hab-lista";
  lista.hidden = true;
  const listaConteudo = document.createElement("div");
  listaConteudo.className = "hab-lista-conteudo";
  lista.appendChild(listaConteudo);
  root.appendChild(lista);

  const abaBotoes = {};
  [
    ["arvore", "Árvore"],
    ["desbloqueadas", "Desbloqueadas"],
  ].forEach(([id, texto]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "hab-aba";
    b.setAttribute("role", "tab");
    b.textContent = texto;
    b.addEventListener("click", () => definirAba(id));
    abas.appendChild(b);
    abaBotoes[id] = b;
  });

  function definirAba(id) {
    abaAtual = id === "desbloqueadas" ? "desbloqueadas" : "arvore";
    Object.keys(abaBotoes).forEach((k) => {
      abaBotoes[k].classList.toggle("ativa", k === abaAtual);
      abaBotoes[k].setAttribute("aria-selected", String(k === abaAtual));
    });
    esconderDica();
    lista.hidden = abaAtual !== "desbloqueadas";
    if (abaAtual === "desbloqueadas") {
      atualizarLista();
      lista.scrollTop = 0;
    }
  }

  function itemDaLista(c, cor) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "hab-item";
    item.style.setProperty("--tag-cor", cor);
    item.addEventListener("click", () => abrirPopup(c));

    const ico = document.createElement("span");
    ico.className = "hab-item-ico" + (c.tipo === "prisma" ? " prisma" : "");
    const glifo = document.createElement("span");
    if (c.imagem) {
      const url = 'url("' + c.imagem.replace(/"/g, "%22") + '")';
      glifo.className = "hab-item-img";
      glifo.style.webkitMaskImage = url;
      glifo.style.maskImage = url;
    } else {
      glifo.className = "hab-item-letra";
      glifo.textContent = (c.nome.trim().charAt(0) || "?").toUpperCase();
    }
    ico.appendChild(glifo);

    const nome = document.createElement("span");
    nome.className = "hab-item-nome";
    nome.textContent = c.nome;

    item.append(ico, nome);
    return item;
  }

  // Só os grupos que têm habilidade, já em ordem alfabética
  function agruparPorTag(liberadas) {
    const grupos = tags.map((t) => ({ nome: t.nome || "Sem nome", cor: t.cor, id: t.id, itens: [] }));
    const semTag = { nome: "Sem tag", cor: SEM_TAG_COR, id: null, itens: [] };
    liberadas.forEach((c) => {
      const ids = new Set(c.tags);
      const alvos = grupos.filter((g) => ids.has(g.id));
      (alvos.length ? alvos : [semTag]).forEach((g) => g.itens.push(c));
    });
    const cheios = [...grupos, semTag].filter((g) => g.itens.length);
    cheios.forEach((g) => g.itens.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")));
    return cheios;
  }

  // Seção "Habilidades" da página Perfil: a tag abre e fecha; as habilidades ficam abertas
  const tagsFechadas = new Set();
  function atualizarPerfil(grupos) {
    const alvo = $("perfilHab");
    if (!alvo) return;
    alvo.innerHTML = "";

    if (!grupos.length) {
      const v = document.createElement("p");
      v.className = "perfil-hab-vazio";
      v.textContent = "Nenhuma habilidade desbloqueada ainda.";
      alvo.appendChild(v);
      return;
    }

    grupos.forEach((g) => {
      // a tag abre e fecha o grupo; o que foi fechado continua fechado ao redesenhar
      const grupo = document.createElement("details");
      grupo.className = "perfil-hab-grupo";
      grupo.style.setProperty("--tag-cor", g.cor);
      grupo.open = !tagsFechadas.has(g.id);
      const titulo = document.createElement("summary");
      titulo.className = "vinc-sub";
      titulo.textContent = g.nome;
      // no clique, "open" ainda é o estado anterior
      titulo.addEventListener("click", () => {
        if (grupo.open) tagsFechadas.add(g.id);
        else tagsFechadas.delete(g.id);
      });

      const itens = document.createElement("div");
      itens.className = "perfil-hab-grade";
      g.itens.forEach((c) => {
        const item = document.createElement("div");
        item.className = "perfil-hab-item";
        item.style.setProperty("--tag-cor", g.cor);

        const cabeca = document.createElement("div");
        cabeca.className = "perfil-hab-cabeca";
        const ico = document.createElement("span");
        ico.className = "perfil-hab-ico";
        if (c.imagem) {
          const url = 'url("' + c.imagem.replace(/"/g, "%22") + '")';
          const img = document.createElement("span");
          img.style.webkitMaskImage = url;
          img.style.maskImage = url;
          ico.appendChild(img);
        } else ico.textContent = (c.nome.trim().charAt(0) || "?").toUpperCase();
        const nome = document.createElement("span");
        nome.textContent = c.nome;
        cabeca.append(ico, nome);

        const desc = document.createElement("div");
        desc.className = "perfil-hab-desc";
        desc.innerHTML = sanitizar(c.descricao) || "Nenhuma descrição.";

        item.append(cabeca, desc);
        itens.appendChild(item);
      });
      grupo.append(titulo, itens);
      alvo.appendChild(grupo);
    });
  }

  // Monta a lista de habilidades desbloqueadas, um grupo por tag
  function atualizarLista() {
    const liberadas = circulos.filter((c) => c.tipo !== "marcador" && c.desbloqueado);
    abaBotoes.desbloqueadas.textContent = "Desbloqueadas" + (liberadas.length ? " (" + liberadas.length + ")" : "");
    listaConteudo.innerHTML = "";
    const grupos = agruparPorTag(liberadas);
    atualizarPerfil(grupos);

    if (!liberadas.length) {
      const v = document.createElement("div");
      v.className = "hab-lista-vazio";
      v.textContent = "Nenhuma habilidade desbloqueada ainda.";
      listaConteudo.appendChild(v);
      return;
    }

    grupos.forEach((g) => {
      const secao = document.createElement("section");
      secao.className = "hab-grupo";
      secao.style.setProperty("--tag-cor", g.cor);

      const titulo = document.createElement("h3");
      titulo.className = "hab-grupo-titulo";
      const ponto = document.createElement("span");
      ponto.className = "hab-grupo-cor";
      const nome = document.createElement("span");
      nome.className = "hab-grupo-nome";
      nome.textContent = g.nome;
      const qtd = document.createElement("span");
      qtd.className = "hab-grupo-qtd";
      qtd.textContent = String(g.itens.length);
      titulo.append(ponto, nome, qtd);

      const itens = document.createElement("div");
      itens.className = "hab-grupo-itens";
      g.itens.forEach((c) => itens.appendChild(itemDaLista(c, g.cor)));

      secao.append(titulo, itens);
      listaConteudo.appendChild(secao);
    });
  }

  definirAba("arvore");

  /* ========================================================================
     07 · SLOTS (só trocar de árvore; criar e editar fica no editor)
     ======================================================================== */

  function fecharSlotMenu() {
    slotMenu.classList.remove("aberto");
  }

  function atualizarSlotsUI() {
    const h = dadosFicha();
    vazio.hidden = !!h;
    abas.hidden = !h;
    if (!h && abaAtual !== "arvore") definirAba("arvore");
    const varios = !!h && h.slots.length > 1;
    slotsBox.hidden = !varios;
    fecharSlotMenu();
    atualizarAbasPerfil(varios ? h.slots : []);
    if (!varios) return;

    const atual = slotAtual();
    slotBotao.textContent = atual ? atual.nome : "Slots";
    slotLista.innerHTML = "";
    h.slots.forEach((s) => {
      if (s.id === slotAtualId) return; // o slot atual já aparece no botão
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hab-slot-item" + (s.id === slotAtualId ? " ativo" : "");
      b.textContent = s.nome;
      b.addEventListener("click", () => trocarSlot(s.id));
      slotLista.appendChild(b);
    });
  }

  // Abas de slot da seção "Habilidades" do Perfil (só aparecem com 2 ou mais)
  function atualizarAbasPerfil(slots) {
    const alvo = $("perfilHabSlots");
    if (!alvo) return;
    alvo.hidden = !slots.length;
    alvo.innerHTML = "";
    slots.forEach((s) => {
      const ativo = s.id === slotAtualId;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "perfil-hab-slot" + (ativo ? " ativo" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(ativo));
      b.textContent = s.nome;
      b.addEventListener("click", () => trocarSlot(s.id));
      alvo.appendChild(b);
    });
  }

  function trocarSlot(id) {
    fecharSlotMenu();
    if (id === slotAtualId) return;
    const h = dadosFicha();
    const novo = h && h.slots.find((s) => s.id === id);
    if (!novo) return;
    salvar(); // guarda o slot que está saindo
    slotAtualId = novo.id;
    h.slotAtualId = novo.id;
    carregarSlot(novo.dados);
    save();
    atualizarSlotsUI();
  }

  slotBotao.addEventListener("click", (e) => {
    e.stopPropagation();
    slotMenu.classList.toggle("aberto");
  });
  slotMenu.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", fecharSlotMenu);

  /* ========================================================================
     08 · MENU EXPANDIDO: IMPORTAR E EXPORTAR
     ======================================================================== */

  function abrirMenu() {
    fecharSlotMenu();
    esconderDica();
    cardExportar.setAttribute("aria-disabled", dadosFicha() ? "false" : "true");
    menu.classList.add("aberto");
    menu.setAttribute("aria-hidden", "false");
    atualizarOverlay();
    cardImportar.focus({ preventScroll: true });
  }
  function fecharMenu() {
    menu.classList.remove("aberto");
    menu.setAttribute("aria-hidden", "true");
    atualizarOverlay();
  }

  menuBotao.addEventListener("click", (e) => {
    e.stopPropagation();
    abrirMenu();
  });
  menuFechar.addEventListener("click", fecharMenu);
  menu.addEventListener("click", (e) => {
    if (e.target === menu || e.target.classList.contains("hab-cards")) fecharMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (menu.classList.contains("aberto")) fecharMenu();
    else if (popupFundo.classList.contains("aberto")) fecharPopup();
  });

  /* ----- Exportar ----- */
  cardExportar.addEventListener("click", () => {
    const h = dadosFicha();
    if (!h) return aviso("Nenhuma árvore de habilidades para exportar.");
    salvar();
    const atual = slotAtual();
    // mesmo formato do editor: o slot aberto na raiz + a lista de slots
    baixar(
      { versao: 1, ...atual.dados, slotAtualId: atual.id, slots: h.slots },
      slug(state.nome) + "-habilidades.json",
    );
    fecharMenu();
  });

  /* ----- Importar ----- */
  // Aceita o arquivo do editor (com slots) ou uma árvore avulsa (só circulos)
  function converterImportacao(d) {
    if (!ehObj(d)) return null;
    let slots = [];
    if (Array.isArray(d.slots) && d.slots.length) {
      slots = d.slots
        .filter((s) => ehObj(s) && ehObj(s.dados) && Array.isArray(s.dados.circulos))
        .map((s, i) => ({
          id: typeof s.id === "string" && s.id ? s.id.slice(0, 80) : gerarId(),
          nome: typeof s.nome === "string" && s.nome.trim() ? s.nome.trim().slice(0, 60) : "Slot " + (i + 1),
          dados: s.dados,
        }));
    } else if (Array.isArray(d.circulos)) {
      slots = [
        {
          id: gerarId(),
          nome: "Slot 1",
          dados: {
            circulos: d.circulos,
            conexoes: d.conexoes,
            tags: d.tags,
            proximoIdTag: d.proximoIdTag,
            aparencia: d.aparencia,
          },
        },
      ];
    }
    if (!slots.length) return null;
    const atual = slots.some((s) => s.id === d.slotAtualId) ? d.slotAtualId : slots[0].id;
    return { versao: 1, slotAtualId: atual, slots };
  }

  function aplicarImportacao(nova) {
    state.habilidades = nova;
    save();
    window.renderHabilidades();
    aviso(nova.slots.length > 1 ? nova.slots.length + " slots de habilidades importados." : "Árvore de habilidades importada.");
  }

  cardImportar.addEventListener("click", () => {
    arquivo.value = "";
    arquivo.click();
  });

  arquivo.addEventListener("change", async () => {
    const f = arquivo.files[0];
    arquivo.value = "";
    if (!f) return;
    let nova = null;
    try {
      nova = converterImportacao(JSON.parse(await f.text()));
    } catch (_) {}
    if (!nova) return aviso("Arquivo inválido: não é uma árvore de habilidades.");

    fecharMenu();
    if (dadosFicha()) {
      pedirConfirmacao(
        "Substituir a árvore de habilidades desta ficha pela do arquivo? O progresso atual será perdido.",
        () => aplicarImportacao(nova),
        "Importar árvore",
        "Substituir",
      );
    } else aplicarImportacao(nova);
  });

  /* ========================================================================
     09 · GANCHOS COM A FICHA
     ======================================================================== */

  function fecharTudo() {
    fecharPopup();
    fecharMenu();
    fecharSlotMenu();
    esconderDica();
  }

  // Desenha a árvore da ficha aberta (chamado por renderTudo)
  window.renderHabilidades = function () {
    fecharTudo();
    const h = dadosFicha();
    if (!h || !h.slots.length) {
      slotAtualId = null;
      limparArvore();
      aplicarAparencia(null);
      enquadrar();
    } else {
      slotAtualId = h.slots.some((s) => s.id === h.slotAtualId) ? h.slotAtualId : h.slots[0].id;
      carregarSlot(slotAtual().dados);
    }
    atualizarSlotsUI();
  };

  // Chamado ao voltar para o menu de fichas
  window.habilidadesFechar = fecharTudo;
})();

});