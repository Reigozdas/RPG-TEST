// Página "Bestiário": fichas de criaturas (guardadas em state.bestiario, dentro da ficha aberta).
registrarPagina("bestiario", "Bestiário", String.raw`
<style>
  #bestiario { --bg: var(--bg-0); --text: #f1f1f6; --muted: #8a8a9a; --card: rgba(0,0,0,.62); --border: rgba(255,255,255,.16);
    --primary: var(--perfil-primary); --secondary: var(--perfil-secondary); }
  #bestiario .lista { max-width: 620px; margin: 0 auto; }
  #bestiario:not(.ficha) .page-scroll > :not(.lista), #bestiario.ficha .lista { display: none; }
  #bestiario .lista .menu-grid { gap: 72px 18px; padding-top: 64px; }
  #bestiario .pasta { position: relative; aspect-ratio: 1 / .85; perspective: 600px; }
  #bestiario .pasta:hover, #bestiario .pasta:focus-within { z-index: 2; }
  #bestiario .pasta-abrir { all: unset; position: absolute; inset: 0; cursor: pointer; color: #fff; }
  #bestiario .pasta-fundo, #bestiario .pasta-frente, #bestiario .pasta-folha { position: absolute; box-sizing: border-box; transition: transform .35s ease; }
  #bestiario .pasta-fundo { inset: 12% 0 0; border-radius: 0 14px 14px 14px; background: color-mix(in srgb, var(--primary) 60%, #000); }
  #bestiario .pasta-fundo::before { content: ""; position: absolute; left: 0; bottom: 100%; width: 45%; height: 14px; border-radius: 12px 12px 0 0; background: inherit; }
  #bestiario .pasta-folha { left: 8%; right: 8%; top: 18%; height: 78%; display: grid; place-items: center; overflow: hidden;
    border-radius: 8px; background: #f3eee2; color: #555; box-shadow: 0 4px 14px rgba(0,0,0,.4); transform: translateY(-8%); }
  #bestiario .pasta-folha img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
  #bestiario .pasta-frente { left: 0; right: 0; bottom: 0; height: 66%; display: flex; align-items: flex-end; padding: 12px; overflow: hidden;
    border-radius: 14px; font-weight: 800; transform-origin: bottom;
    background: linear-gradient(160deg, color-mix(in srgb, var(--primary) 80%, #fff), var(--primary)); }
  #bestiario .pasta:hover .pasta-folha, #bestiario .pasta:focus-within .pasta-folha { transform: translateY(-48%) scale(1.06); }
  #bestiario .pasta:hover .pasta-frente, #bestiario .pasta:focus-within .pasta-frente { transform: rotateX(-22deg); }
  #bestiario .pasta.nova .pasta-folha { font-size: 34px; }
  #bestiario .pasta-folha svg { width: 30px; height: 30px; }
  #bestiario .pasta .ficha-acoes { top: auto; bottom: 8px; right: 8px; }
  /* sem mouse (celular): a folha já aparece um pouco para fora */
  @media (hover: none) { #bestiario .pasta-folha { transform: translateY(-30%); } }
  #bestiario .pasta-folha .ficha-icone, #bestiario .pasta-folha > * > svg { color: #8d867a; }
  #bestiario .pasta-folha > :not(svg):not(img) { width: 100%; height: 100%; background: none; display: grid; place-items: center; }
  #bestiario .pasta-folha > * > svg { width: 56px; height: 56px; }
  #bestiario .hexes { display: flex; flex-wrap: wrap; gap: 10px 14px; margin-top: 14px; }
  #bestiario .hex-item { all: unset; display: flex; align-items: center; gap: 6px; cursor: pointer; color: #161616; }
  #bestiario .hex-item:focus-visible { outline: 2px solid #161616; }
  #bestiario .hex-item > svg { width: 24px; height: 24px; }
  #bestiario .hex-sigla { width: 32px; font-size: 13px; font-weight: 800; }
  #bestiario .hex { position: relative; isolation: isolate; width: 50px; height: 43px; display: grid; place-items: center; background: #161616;
    clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
  #bestiario .hex b { font-size: 18px; color: #c4c4c4; }
  /* ponto oculto ligado a um vínculo ativo: filete interno */
  #bestiario .hex-item.ligado .hex::before, #bestiario .hex-item.ligado .hex::after {
    content: ""; position: absolute; z-index: -1; inset: 3px; background: #c4c4c4; clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
  #bestiario .hex-item.ligado .hex::after { inset: 5px; background: #161616; }

  /* ficha da criatura: papel, preto e branco (a tela de seleção continua no tema) */
  #bestiario.ficha { --primary: #161616; --text: #161616; --muted: #555; --card: rgba(255,255,255,.7); --border: #bbb;
    color: #161616; background: #c4c4c4 url("icones/bestiario-papel.png") center / cover; }
  #bestiario.ficha .page-fx { display: none; }
  #bestiario.ficha .char-name, #bestiario.ficha .section-title, #bestiario.ficha .vinc-sub,
  #bestiario.ficha .para-name, #bestiario.ficha .bar-label, #bestiario.ficha .bar-val { color: #161616; text-shadow: none; }
  /* botões no mesmo desenho dos atributos */
  #bestiario.ficha .theme-btn { width: 46px; height: 40px; border: 0; border-radius: 0; background: #161616; color: #c4c4c4;
    clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
  /* o de voltar segue o estilo das outras páginas */
  #bestiario.ficha .theme-btn.voltar { display: inline-flex; align-items: center; gap: 6px; width: auto; height: 34px; padding: 0 16px 0 10px;
    border-radius: 999px; clip-path: none; border: 1px solid rgba(255,255,255,.16); background: rgba(0,0,0,.62);
    color: var(--perfil-primary); font-size: 13px; font-weight: 700; }
  #bestiario.ficha .bar { --c: #161616; background: transparent; box-shadow: none; }
  #bestiario.ficha .bar-track { background: #ddd; }
  #bestiario.ficha .bar-fill { background: #161616; box-shadow: none; }
  /* vínculos: só o ícone preto; selecionado ganha um contorno circular */
  #bestiario.ficha .para-circle { background: transparent; border: 2px solid transparent; box-shadow: none; filter: none; animation: none; }
  #bestiario.ficha .para.bound .para-circle { border-color: #161616; }
  #bestiario.ficha .para-circle::before, #bestiario.ficha .para-circle::after,
  #bestiario.ficha .para-fundo, #bestiario.ficha .para-tag { display: none; }
  #bestiario.ficha .para-icone img { transform: none; filter: brightness(0); }
  #bestiario.ficha .para-circle > svg { color: #161616; filter: none; }
  #bestiario.ficha .oculta img { filter: brightness(0); }
  #bestiario .pericias { align-self: stretch; }
  #bestiario .pericia-nome { flex: 0 0 auto; }
  #bestiario .pericia svg { width: 22px; height: 22px; flex: 0 0 auto; color: var(--c); }
  #bestiario .voltar { display: grid; margin-bottom: 8px; }
  #bestiario .profile-info { flex: 1; min-width: 0; }
  #bestiario .theme-btn.on { background: var(--primary); color: #fff; }
  #bestiario .foto { position: absolute; right: 0; bottom: 0; width: 100%; height: 100%; pointer-events: none; opacity: .4; box-sizing: border-box; padding: 24px;
    }
  #bestiario .foto[hidden] { display: none; }
  #bestiario .foto img { width: 100%; height: 100%; object-fit: contain; object-position: right bottom; }
  #bestiario .oculta img { filter: brightness(0); }
  #bestiario img { pointer-events: none; -webkit-user-drag: none; user-select: none; }
  @media (min-width: 1100px) and (min-height: 600px) {
    #bestiario .foto { width: 68%; opacity: 1; box-sizing: border-box; padding: 48px 48px 48px 0; }
    #bestiario.ficha .page-scroll { grid-template-rows: auto minmax(0, 1fr); grid-template-areas: "topo ocu ." "vinc ocu ."; overflow-y: auto; }
    #bestiario.ficha .sec-topo { height: auto; }
  }
</style>
<div class="page-fx"><div class="fx"><div class="tint"></div><div class="glow"></div></div></div>
<div class="page-scroll"><div class="lista"></div></div>
<div class="foto" hidden></div>
<input type="file" accept="image/*" hidden>
`);

document.addEventListener("DOMContentLoaded", () => {
  const pagina = document.getElementById("bestiario");
  const rolagem = pagina.querySelector(".page-scroll");
  const caixa = pagina.querySelector(".lista");
  const foto = pagina.querySelector(".foto");
  const arquivo = pagina.querySelector("input[type=file]");
  const CHAVES = CHARTS.flatMap((ch) => ch.keys);
  let atual = null; // criatura aberta (null = tela de seleção)

  // Mesmo formato da ficha de personagem (converte as criaturas salvas no formato antigo)
  function ajustar(c) {
    CHAVES.forEach((k) => (c[k] ||= { cur: c.attrs?.[k] || 0 }));
    delete c.attrs;
    c.pv ||= { cur: 10, max: 10 };
    c.vinculos ||= [];
    return c;
  }
  const lista = () => (Array.isArray(state.bestiario) ? state.bestiario : (state.bestiario = []));
  const atualizar = () => { save(); desenhar(); };

  function abrir(c) {
    atual = c;
    rolagem.scrollTop = 0;
    desenhar();
  }

  function selecao() {
    const titulo = mk("header", "page-header");
    titulo.append(mk("small", "", "Bestiário"), mk("h1", "", "Criaturas"));
    const grade = mk("div", "menu-grid");
    // Cada criatura é uma pasta; a folha com a foto sai de dentro dela
    function pasta(nome, c, aoClicar) {
      const card = mk("div", "pasta" + (c && !c.revelada ? " oculta" : "") + (c ? "" : " nova"));
      const botao = mk("button", "pasta-abrir");
      botao.type = "button";
      const folha = mk("span", "pasta-folha");
      if (c?.imagem) folha.append(Object.assign(new Image(), { src: c.imagem, alt: "" }));
      else if (c) folha.append(iconeFicha("")); // mesmo ícone das fichas
      else folha.textContent = "+";
      botao.append(mk("span", "pasta-fundo"), folha, mk("span", "pasta-frente", nome));
      botao.addEventListener("click", aoClicar);
      card.append(botao);
      grade.append(card);
      return card;
    }
    lista().forEach((c) => {
      const card = pasta(c.nome || "Sem nome", c, () => abrir(c));
      const acoes = mk("div", "ficha-acoes");
      acoes.append(botaoAcao("Exportar criatura", MENU_ICONES.baixar, () =>
        baixar({ formato: "ficha-rpg-criatura", criatura: c }, `criatura-${(c.nome || "sem-nome").replace(/[\\/:*?"<>|]+/g, "-")}.json`)));
      acoes.append(botaoAcao("Excluir criatura", MENU_ICONES.lixo, () =>
        pedirConfirmacao(`Excluir ${c.nome || "esta criatura"}?`,
          () => { lista().splice(lista().indexOf(c), 1); atualizar(); }, "Excluir criatura", "Excluir")));
      card.append(acoes);
    });
    pasta("Nova criatura", null, () => {
      const c = ajustar({ nome: "", imagem: "", revelada: false });
      lista().push(c);
      save();
      abrir(c);
    });
    pasta("Importar", null, () => importar.click()).querySelector(".pasta-folha").innerHTML = MENU_ICONES.subir;
    caixa.replaceChildren(titulo, grade);
  }

  function ficha(c) {
    ajustar(c);
    rolagem.querySelectorAll(":scope > :not(.lista)").forEach((el) => el.remove());
    const total = maxReal(c.pv, c);
    c.pv.cur = Math.min(c.pv.cur, total);
    const olho = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    const voltar = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
    const imagem = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg>';
    const topo = mk("div", "profile-top sec-topo");
    topo.innerHTML = `
      <div class="profile-info">
        <button type="button" class="theme-btn voltar" data-a="voltar" title="Criaturas" aria-label="Voltar às criaturas">${voltar}Voltar</button>
        <div class="name-row">
          <input class="char-name" maxlength="40" placeholder="Nome da criatura" aria-label="Nome da criatura">
          <button type="button" class="theme-btn ${c.revelada ? "on" : ""}" data-a="revelar" title="${c.revelada ? "Revelada" : "Não revelada"}" aria-label="Revelar criatura">${c.revelada ? olho : olho.replace("</svg>", '<path d="M4 4l16 16"/></svg>')}</button>
          <button type="button" class="theme-btn" data-a="foto" title="Trocar imagem" aria-label="Trocar imagem da criatura">${imagem}</button>
        </div>
        <div class="bars"><button type="button" class="bar" data-bar="pv" data-state="${c.pv.cur <= PV_CRITICO ? "critico" : ""}">
          <div class="bar-head"><span class="bar-label">PV</span><span class="bar-val">${c.pv.cur} / ${total}</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${(100 * c.pv.cur) / total}%"></div></div></button></div>
      </div>`;
    topo.querySelector(".char-name").value = c.nome;
    rolagem.append(topo);

    // Atributos (abaixo do PV): sigla + hexágono com o ícone e o valor na frente.
    // Pontos ocultos: lista.
    const icone = (k) => document.querySelector(`#perfil .attr[data-attr="${k}"] .attr-icon svg`)?.cloneNode(true);
    const item = (k, classe) => {
      const b = mk("button", classe);
      b.type = "button";
      b.dataset.attr = k;
      b.title = ITEMS[k].name;
        return b;
    };

    // ícone, sigla e hexágono com o valor (atributos e pontos ocultos)
    const hexes = (chaves) => {
      const grupo = mk("div", "hexes");
      chaves.forEach((k) => {
        const b = item(k, "hex-item");
        if (PARANORMAL.some((p) => p.ponto === k && c.vinculos.includes(p.id))) b.classList.add("ligado");
        const svg = icone(k);
        if (svg) b.append(svg);
        const hex = mk("span", "hex");
        hex.append(mk("b", "", c[k].cur));
        b.append(mk("span", "hex-sigla", ITEMS[k].name.slice(0, 3).toUpperCase()), hex);
        grupo.append(b);
      });
      return grupo;
    };
    topo.querySelector(".profile-info").append(hexes(CHARTS[0].keys));

    const ocultos = mk("div", "attrs sec-ocultos");
    ocultos.append(mk("h2", "section-title", "Pontos ocultos"), hexes(CHARTS[1].keys));
    rolagem.append(ocultos);

    const vinculos = mk("div", "attrs sec-vinculos");
    vinculos.innerHTML = `<h2 class="section-title">Vínculos</h2><div class="vinc-block"><div class="vinc-sub">Paranormal</div><div class="para-grid"></div></div>`;
    PARANORMAL.forEach((p) => {
      const b = mk("button", "para" + (c.vinculos.includes(p.id) ? " bound" : ""));
      b.type = "button";
      b.dataset.v = p.id;
      b.style.setProperty("--c", corVinculo(p));
      b.innerHTML = `<span class="para-circle">${p.icone}<span class="para-tag">${ICON_CHECK}</span></span><span class="para-name">${p.nome}</span>`;
      vinculos.querySelector(".para-grid").append(b);
    });
    rolagem.append(vinculos);

    foto.classList.toggle("oculta", !c.revelada);
    foto.replaceChildren(...(c.imagem ? [Object.assign(new Image(), { src: c.imagem, alt: "Criatura" })] : []));
  }

  function desenhar() {
    if (document.body.dataset.view === "menu" || !lista().includes(atual)) atual = null;
    foto.hidden = !atual;
    pagina.classList.toggle("ficha", !!atual);
    if (atual) ficha(atual);
    else selecao();
  }

  pagina.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { a, v, attr, bar } = b.dataset;
    if (a === "voltar") abrir(null);
    else if (a === "foto") arquivo.click();
    else if (a === "revelar") { atual.revelada = !atual.revelada; atualizar(); }
    else if (attr || bar) openModal(attr || bar, atual, desenhar);
    else if (v) {
      tocarAudio(atual.vinculos.includes(v) ? "desvincular" : "vincular");
      atual.vinculos = atual.vinculos.includes(v) ? atual.vinculos.filter((x) => x !== v) : [...atual.vinculos, v];
      atualizar();
    }
  });

  rolagem.addEventListener("input", (e) => {
    if (!e.target.matches(".char-name")) return;
    atual.nome = e.target.value;
    save();
  });

  // GIF passa pelo otimizador do script.js e continua animado; as outras imagens viram WebP
  async function lerGif(file) {
    if (file.size > GIF_ENTRADA_MAX) return aviso("GIF muito grande (máximo 30 MB).");
    aviso("Otimizando GIF...");
    const gif = await otimizarGif(file);
    if (gif.size > GIF_MAX) return aviso("GIF muito grande, mesmo otimizado (máximo 5 MB).");
    return new Promise((ok, erro) => {
      const leitor = new FileReader();
      leitor.onload = () => ok(leitor.result);
      leitor.onerror = () => erro(leitor.error);
      leitor.readAsDataURL(gif);
    });
  }

  async function lerImagemParada(file) {
    const img = await createImageBitmap(file);
    const escala = Math.min(1, 1200 / Math.max(img.width, img.height));
    const tela = document.createElement("canvas");
    tela.width = img.width * escala;
    tela.height = img.height * escala;
    tela.getContext("2d").drawImage(img, 0, 0, tela.width, tela.height);
    return tela.toDataURL("image/webp", 0.85);
  }

  arquivo.addEventListener("change", async () => {
    const c = atual;
    const file = arquivo.files[0];
    arquivo.value = "";
    if (!c || !file) return;
    try {
      const dados = await (file.type === "image/gif" ? lerGif(file) : lerImagemParada(file));
      // sem dados: GIF recusado; fora da lista: a ficha foi trocada enquanto carregava
      if (!dados || !lista().includes(c)) return;
      c.imagem = dados;
      atualizar();
    } catch { aviso("Não foi possível ler essa imagem."); }
  });

  // importar criaturas (.json exportado pelo botão da pasta)
  const importar = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json", multiple: true });
  importar.addEventListener("change", async () => {
    let falhas = 0;
    for (const f of [...importar.files]) {
      try {
        const { formato, criatura: d } = JSON.parse(await f.text());
        if (formato !== "ficha-rpg-criatura" || !d) throw new Error();
        const num = (v, padrao) => (Number.isFinite(+v) ? Math.max(0, Math.round(+v)) : padrao);
        const c = {
          nome: String(d.nome || "").slice(0, 40),
          imagem: String(d.imagem || "").startsWith("data:image/") ? d.imagem : "",
          revelada: !!d.revelada,
          pv: { cur: num(d.pv?.cur, 10), max: Math.max(1, num(d.pv?.max, 10)) },
          vinculos: Array.isArray(d.vinculos) ? d.vinculos : [],
        };
        CHAVES.forEach((k) => (c[k] = { cur: num(d[k]?.cur, 0) }));
        lista().push(c);
      } catch { falhas++; }
    }
    importar.value = "";
    atualizar();
    if (falhas) aviso("Algum arquivo não é de criatura e foi ignorado.");
  });

  // redesenha ao abrir outra ficha ou entrar na aba
  new MutationObserver(desenhar).observe(document.body, { attributes: true, attributeFilter: ["data-page", "data-view"] });
});