// Monta cada página e seu botão. A ordem vem do número no começo do nome do arquivo ("1-rolagens.js").
const paginasOrdem = [];

function registrarPagina(id, nome, html) {
  const arquivo = document.currentScript.src.split("/").pop();
  const numero = parseInt(arquivo, 10);
  const pagina = document.createElement("section");
  pagina.className = "page";
  pagina.id = id;
  pagina.innerHTML = html;
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = nome;
  // arquivo sem número vai para o final
  paginasOrdem.push({ numero: Number.isNaN(numero) ? Infinity : numero, pagina, botao });
}

// Cópias usadas só quando um arquivo de paginas/ é removido (ficam escondidas, para o script.js não quebrar).
const paginasReserva = {};
function reservarPagina(id, html) {
  paginasReserva[id] = html;
}

function criarReservas() {
  const caixa = document.createElement("div");
  caixa.style.display = "none";
  document.body.appendChild(caixa);
  Object.entries(paginasReserva).forEach(([id, html]) => {
    if (paginasOrdem.some((p) => p.pagina.id === id)) return;
    const pagina = document.createElement("section");
    pagina.className = "page";
    pagina.id = id;
    pagina.innerHTML = html;
    caixa.appendChild(pagina);
  });
}

function montarPaginas() {
  criarReservas();
  paginasOrdem.sort((a, b) => (a.numero < b.numero ? -1 : a.numero > b.numero ? 1 : 0));
  paginasOrdem.forEach(({ pagina, botao }) => {
    document.getElementById("pager").appendChild(pagina);
    document.getElementById("nav").appendChild(botao);
  });
  const primeira = paginasOrdem[0];
  if (!primeira) return;
  document.body.dataset.page = primeira.pagina.id;
  primeira.botao.className = "active";
}

/* ===== CÓPIAS DE RESERVA (não apague) ===== */
reservarPagina("perfil", String.raw`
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
reservarPagina("status", String.raw`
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
reservarPagina("habilidades", String.raw`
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
reservarPagina("rolagens", String.raw`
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