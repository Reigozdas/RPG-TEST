// Página "Perfil": edite o HTML entre as crases (não use crase nem ${ dentro).
registrarPagina("perfil", "Perfil", String.raw`
      <div class="page-fx">
        <div class="fx">
          <div class="tint"></div>
          <div class="glow"></div>
        </div>
      </div>
      <div class="bg-art" id="bgArt"><img id="bgImg" alt="" /></div>

      <div class="page-scroll">
        <div class="profile-top sec-topo">
          <button class="avatar" id="avatarBtn" type="button" aria-label="Trocar imagem do personagem">
            <span class="eyes" aria-hidden="true">
              <span class="eye-pair" style="--x: -22px; --y: 10px; --s: 1; --d: 0s; --t: 4.2s"><i></i><i></i></span>
              <span class="eye-pair" style="--x: 70px; --y: -12px; --s: 0.8; --d: 1.3s; --t: 3.6s"><i></i><i></i></span>
              <span class="eye-pair" style="--x: 90px; --y: 62px; --s: 0.9; --d: 0.7s; --t: 5s"><i></i><i></i></span>
              <span class="eye-pair"
                style="--x: -12px; --y: 84px; --s: 0.75; --d: 2.1s; --t: 4.6s"><i></i><i></i></span>
              <span class="eye-pair" style="--x: 36px; --y: 96px; --s: 0.7; --d: 0.4s; --t: 3.9s"><i></i><i></i></span>
              <span class="eye-pair" style="--x: 2px; --y: -14px; --s: 0.65; --d: 1.8s; --t: 4.4s"><i></i><i></i></span>
            </span>
            <svg id="avatarIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
            <span class="avatar-img" id="avatarImg" role="img" aria-label="Imagem do personagem" hidden></span>
          </button>
          <input type="file" id="avatarFile" accept="image/*" hidden />
          <div class="profile-info">
            <div class="name-row">
              <input class="char-name" id="charName" type="text" placeholder="Nome do personagem" maxlength="40"
                autocomplete="off" />
              <button class="theme-btn" id="themeBtn" type="button" aria-label="Opções da ficha" title="Opções">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                  stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
                  <circle cx="15" cy="7" r="2" />
                  <circle cx="9" cy="17" r="2" />
                </svg>
              </button>
            </div>
            <div class="bars">
              <button class="bar" data-bar="pv" type="button">
                <div class="bar-head">
                  <span class="bar-label">PV<em class="bar-state"></em></span>
                  <span class="bar-val"></span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill"></div>
                </div>
              </button>
              <button class="bar" data-bar="san" type="button">
                <div class="bar-head">
                  <span class="bar-label">SAN<em class="bar-state"></em></span>
                  <span class="bar-val"></span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill"></div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Atributos -->
        <div class="attrs sec-atributos">
          <h2 class="section-title">Atributos</h2>
          <div class="radar" id="radar-attrs">
            <svg viewBox="0 0 100 112" aria-hidden="true">
              <g class="rings"></g>
              <g class="axes"></g>
              <g class="shapes"></g>
              <g class="dots"></g>
            </svg>
            <button class="attr" data-attr="forca" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Força</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="agilidade" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Agilidade</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="precisao" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="8" />
                  <circle cx="12" cy="12" r="3.5" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Precisão</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="intelecto" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 18h6M10 21h4" />
                  <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Intelecto</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="vigor" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Vigor</span><span class="attr-val">0</span></span>
            </button>
          </div>
        </div>

        <!-- Pontos ocultos -->
        <div class="attrs sec-ocultos">
          <h2 class="section-title">Pontos ocultos</h2>
          <div class="radar" id="radar-hidden">
            <svg viewBox="0 0 100 112" aria-hidden="true">
              <g class="rings"></g>
              <g class="axes"></g>
              <g class="shapes"></g>
              <g class="dots"></g>
            </svg>
            <button class="attr" data-attr="vinculo" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
                  <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Vínculo</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="fervor" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-.5-5 1-8z" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Fervor</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="desejo" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Desejo</span><span class="attr-val">0</span></span>
            </button>
            <button class="attr" data-attr="memoria" type="button">
              <span class="attr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 3h12M6 21h12M7 3v3.5L12 12l-5 5.5V21M17 3v3.5L12 12l5 5.5V21" />
                </svg></span>
              <span class="attr-text"><span class="attr-name">Memória</span><span class="attr-val">0</span></span>
            </button>
          </div>
        </div>

        <!-- Perícias (a lista é montada pelo script: PERICIAS) -->
        <div class="attrs sec-pericias">
          <h2 class="section-title">Perícias</h2>
          <div class="pericias" id="pericias"></div>
        </div>

        <!-- Habilidades desbloqueadas (a lista é montada pelo habilidades.js) -->
        <div class="attrs sec-habilidades">
          <h2 class="section-title">Habilidades</h2>
          <div class="perfil-hab-slots" id="perfilHabSlots" role="tablist" aria-label="Árvores de habilidades" hidden></div>
          <div class="perfil-hab" id="perfilHab">
            <p class="perfil-hab-vazio">Nenhuma habilidade desbloqueada ainda.</p>
          </div>
        </div>

        <!-- Vínculos -->
        <div class="attrs sec-vinculos">
          <h2 class="section-title">Vínculos</h2>

          <div class="vinc-block">
            <div class="vinc-sub">Paranormal</div>
            <div class="para-grid" id="paraGrid"></div>
          </div>

          <div class="vinc-block">
            <div class="vinc-sub">Social</div>
            <div class="social-list" id="socialList"></div>
            <button class="social-add" id="socialAdd" type="button" aria-label="Importar vínculo"
              title="Importar vínculo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
            <input type="file" id="socialFile" accept=".json,application/json" multiple hidden />
          </div>
        </div>
      </div>
`);

// Comportamento desta página (roda depois que o script.js carregou)
document.addEventListener("DOMContentLoaded", () => {
/* ----- Ícones desta página ----- */
const ICON_X =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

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
    b.style.setProperty("--c", corVinculo(p));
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
  paraModal.style.setProperty("--c", corVinculo(p));
  document.getElementById("paraBig").innerHTML = p.icone;
  document.getElementById("paraTitle").textContent = p.nome;
  const paraPoint = document.getElementById("paraPoint");
  paraPoint.textContent = p.ponto && ITEMS[p.ponto] ? "Ponto oculto: " + ITEMS[p.ponto].name : "";
  paraPoint.hidden = !paraPoint.textContent;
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

window.renderParanormal = renderParanormal;
window.renderSocial = renderSocial;
});

/* ----- Habilidades: categorias em abas (da esquerda para a direita) ----- */
document.addEventListener("DOMContentLoaded", () => {
  const lista = document.getElementById("perfilHab");
  const abas = document.createElement("div");
  abas.className = "perfil-hab-abas";
  abas.setAttribute("role", "tablist");
  lista.before(abas);
  let ativa = "";

  function montarAbas() {
    const grupos = [...lista.querySelectorAll(".perfil-hab-grupo")];
    const nomes = grupos.map((g) => g.querySelector("summary").textContent.trim());
    if (!nomes.includes(ativa)) ativa = nomes[0] || "";
    abas.innerHTML = "";
    abas.hidden = !grupos.length;
    grupos.forEach((g, i) => {
      const titulo = g.querySelector("summary");
      const aberta = nomes[i] === ativa;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "perfil-hab-aba" + (aberta ? " ativo" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", aberta);
      b.textContent = nomes[i];
      b.style.setProperty("--tag-cor", getComputedStyle(titulo).getPropertyValue("--tag-cor"));
      b.addEventListener("click", () => {
        ativa = nomes[i];
        montarAbas();
      });
      abas.appendChild(b);
      g.open = true;
      g.hidden = !aberta;
    });
  }

  // o habilidades.js remonta a lista; as abas acompanham
  new MutationObserver(montarAbas).observe(lista, { childList: true, subtree: true });
  montarAbas();
});