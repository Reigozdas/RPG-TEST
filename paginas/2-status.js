// Página "Status": edite o HTML entre as crases (não use crase nem ${ dentro).
registrarPagina("status", "Status", String.raw`
      <div class="page-fx">
        <div class="fx">
          <div class="tint"></div>
          <div class="glow"></div>
          <canvas class="onda" id="ondaCanvas" aria-hidden="true"></canvas>
        </div>
      </div>
      <div class="page-scroll">
        <header class="page-header">
          <small>Ficha</small>
          <h1>Status</h1>
        </header>
        <div class="status-grid">
          <div class="corpo">
            <div class="corpo-fig" id="corpoFig"></div>
            <div class="extras">
              <div class="extras-grid" id="extraSlots"></div>
            </div>
          </div>
          <aside class="inv" id="inv">
            <h2 class="section-title">Inventário</h2>
            <div class="peso" id="pesoBox" aria-live="polite">
              <span class="peso-label">Peso<em class="peso-estado" id="pesoEstado"></em></span>
              <span class="peso-val" id="pesoVal"></span>
            </div>
            <div class="inv-tabs" id="invTabs" role="tablist" aria-label="Categorias dos itens"></div>
            <div class="inv-grid" id="invList"></div>
          </aside>
        </div>
      </div>
`);

// Comportamento desta página (roda depois que o script.js carregou)
document.addEventListener("DOMContentLoaded", () => {
/* ----- Ícones desta página ----- */
const ICONE_MAIS =
  '<svg class="slot-mais" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ICONES = {
  normal:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
  sangrando:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>',
  quebrado:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"/></svg>',
  decepado:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></svg>',
};
const ESCUDO_QUEBRADO =
  '<svg class="esc-quebrado" viewBox="0 0 24 24" aria-hidden="true">' +
  '<path class="ep-a" d="M12 3 15.7 4.4 14 7.9 15 9.2 12 11.2 10.2 13.3 11 14.4 5.4 16.8Q4.1 15.4 4 12V6Z"/>' +
  '<path class="ep-b" d="M17.5 5.1 20 6V12C20 16.5 16.8 19.8 12 21Q9.3 20.4 7.1 18.6L12.8 14.4 12 13.3 13.8 11.2 16.8 9.2 15.8 7.9Z"/>' +
  '</svg>';
const ICON_IMPORTAR_ITEM =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_DANO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>';
const ICONE_DESCARTAR = '<svg class="ico-descartar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><g class="" transform="translate(0,0)" style=""><path d="m150.79 479.797-85.27-185.08c-3.13-6.79-.15-14.862 6.634-17.993l129.163-59.51c6.783-3.12 14.862-.15 17.987 6.646l85.283 185.067c3.13 6.802.15 14.863-6.646 18L168.79 486.43c-6.795 3.144-14.868.15-18-6.633zm26.17-69.31 15.318-44.522 44.522 15.32 7.66-22.253-44.523-15.318 15.325-44.522-22.252-7.66-15.325 44.516-44.515-15.324-7.66 22.258 44.516 15.324-15.324 44.522zm106.07-211.05c47.9-85.625-53.11-105.304-102.586-62.593l-38.9 51.353C105.95 210 97.853 175.98 109.226 158.424l54.106-73.515 97.158-52.146c7.108-5.2 17.838-8.133 32.767-8.445l194.467 1.463.866 112.044-107.304-7.725c1.818 43.394-42.734 53.08-66.683 106.905l-13.813 46.38c-30.217-10.16-41.29-34.367-17.76-83.95zm-129.828-3.077 39.046-51.33c12.434-10.477 29.51-17.675 46.92-17.375-15.264 16.008-20.158 25.557-23.475 39.046-8 19.775-17.74 29.69-30.366 23.296-10.712 10.322-21.412 14.87-32.125 6.364z" fill="currentColor" fill-opacity="1" transform="translate(51.2, 51.2) scale(0.8, 0.8) rotate(0, 256, 256) skewX(0) skewY(0)"></path></g></svg>';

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
});