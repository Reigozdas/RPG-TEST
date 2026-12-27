// Página "Rolagens": edite o HTML entre as crases (não use crase nem ${ dentro).
registrarPagina("rolagens", "Rolagens", String.raw`
      <div class="page-fx">
        <div class="fx">
          <div class="tint"></div>
          <div class="glow"></div>
        </div>
      </div>
      <div class="page-scroll">
        <div class="arena" id="arena">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <polygon class="oct-main"
              points="95.27,68.75 68.75,95.27 31.25,95.27 4.73,68.75 4.73,31.25 31.25,4.73 68.75,4.73 95.27,31.25" />
            <polygon class="oct-inner"
              points="92.1,67.4 67.4,92.1 32.6,92.1 7.9,67.4 7.9,32.6 32.6,7.9 67.4,7.9 92.1,32.6" />
          </svg>
          <div class="dice-layer" id="diceLayer"></div>
          <div class="roll-center" aria-live="polite">
            <div class="roll-total idle" id="rollTotal">—</div>
            <div class="roll-sub" id="rollSub">Escolha os dados</div>
          </div>
        </div>

        <div class="roll-actions">
          <button class="act-btn" id="attrBtn" type="button">Atributo</button>
          <button class="act-btn" id="periciaBtn" type="button">Perícia</button>
        </div>

        <div class="dice-tray" id="diceTray"></div>

        <div class="roll-row">

          <button class="roll-btn" id="rollBtn" type="button" aria-label="Rolar dados"><!-- ícone injetado por script.js (ICONE_ROLAR em assets.js) --></button>
          <button class="clear-btn" id="clearBtn" type="button" aria-label="Limpar dados da mesa" disabled>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
              stroke-linejoin="round">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" />
            </svg>
          </button>
        </div>

        <section class="hist" aria-label="Histórico de rolagens">
          <div class="hist-head">
            <h3>Histórico</h3>
            <button id="histClear" type="button">Limpar</button>
          </div>
          <div class="hist-list" id="histList"></div>
        </section>
      </div>
`);

// Comportamento desta página (roda depois que o script.js carregou)
document.addEventListener("DOMContentLoaded", () => {
/* ----- Ícones desta página ----- */
const ICONE_REROLL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M20 11a8 8 0 0 0-14.3-4.5L4 8.5" /><path d="M4 4v4.5h4.5" />' +
  '<path d="M4 13a8 8 0 0 0 14.3 4.5l1.7-2" /><path d="M20 20v-4.5h-4.5" /></svg>';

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
});