/* ===== VÍNCULOS PARANORMAIS (edite aqui) ===== */
/* ========================================================================
   VÍNCULOS PARANORMAIS
   Edite esta lista para mudar, trocar a ordem, adicionar ou remover vínculos.
   
   IMAGENS (pasta icones/): seguem o nome do vínculo, sem o artigo (O/A/Os/As),
   em minúsculas e sem acento:
     "O Elo"    -> icones/elo_fundo.png    e  icones/elo_icone.png
     "A Chama"  -> icones/chama_fundo.png  e  icones/chama_icone.png
     "O Anseio" -> icones/anseio_fundo.png e  icones/anseio_icone.png
     "O Eco"    -> icones/eco_fundo.png    e  icones/eco_icone.png
   (se não achar .png, tenta .jpg)

   ATENÇÃO: o nome também identifica o vínculo nas fichas salvas. Mudar o nome de um
   vínculo já usado faz as fichas esquecerem que ele estava desbloqueado.
   ======================================================================== */
const VINCULOS_PARANORMAIS = [
  {
    ordem: 1,
    nome: "Elo",
    ponto: "vinculo",
    cor: "#ff3b4a",
    descricao:
      "Uma ligação invisível que prende o personagem a algo além do véu. Quanto mais forte o elo, mais difícil é se afastar.",
  },
  {
    ordem: 2,
    nome: "Chama",
    ponto: "fervor",
    descricao:
      "Uma devoção ardente que consome e fortalece. Ela dá coragem para seguir em frente, mas cobra o seu preço.",
  },
  {
    ordem: 3,
    nome: "Anseio",
    ponto: "desejo",
    cor: "#3ddc84",
    descricao:
      "Uma vontade que nunca se sacia. Ela sussurra promessas e empurra o personagem para além dos próprios limites.",
  },
  {
    ordem: 4,
    nome: "Eco",
    ponto: "memoria",
    descricao:
      "Lembranças que ficaram gravadas no outro lado e ainda ecoam. Elas guardam respostas, e também feridas antigas.",
  },
];

// "O Elo" -> "elo" (nome do arquivo das imagens e id usado nas fichas)
function idVinculo(nome) {
  return String(nome || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/^(o|a|os|as)\s+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ===== ÍCONES COMPARTILHADOS ===== */
/* ========================================================================
   ASSETS · assets.js
   Todos os ícones SVG e imagens do projeto em um único arquivo.
   Carregar antes de script.js e habilidades.js.
   ======================================================================== */

/* ----- Dados (formas) ----- */
const DIE_SHAPES = {
  4: '<path d="M12 3 22 20.5H2z"/>',
  6: '<path d="M3.5 3.5h17v17h-17z"/>',
  8: '<path d="M12 2 22 12 12 22 2 12z"/>',
  10: '<path d="M1.5 12 6.75 2.9h10.5L22.5 12l-5.25 9.1H6.75z"/>',
  12: '<path d="M12 2 21.5 9 18 20.5H6L2.5 9z"/>',
  20: '<path d="M12 2 20.7 7v10L12 22 3.3 17V7z"/>',
  100: '<path d="M8.2 2.5h7.6l5.7 5.7v7.6l-5.7 5.7H8.2l-5.7-5.7V8.2z"/>',
};

/* ----- Interface ----- */
const ICON_CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const svgIcon = (d) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  d +
  "</svg>";
const ICONE_ITEM =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>';

const ICONE_ROLAR =
  '<svg class="ico-rolar" viewBox="0 0 512 512" fill="#000" aria-hidden="true">' +
  '<path transform="translate(51.2,51.2) scale(0.8)" d="M138.798 35.342 28.73 114.268l95.777 29.095 111.305-87.09-97.014-20.93zm112.986 31.082-118.047 89.96 51.07 131.102 8.534-7.455 4.23-15.708a18.338 13.102 76.863 0 1-9.08-20.45 18.338 13.102 76.863 0 1 10.997-13.727 18.338 13.102 76.863 0 1 3.62.53 18.338 13.102 76.863 0 1 3.113 1.544l7.94-29.48a9 9 0 0 1 .353-1.04 9 9 0 0 1 .058-.128 9 9 0 0 1 .32-.685 9 9 0 0 1 .09-.153 9 9 0 0 1 .37-.625 9 9 0 0 1 .534-.723 9 9 0 0 1 .066-.074 9 9 0 0 1 .54-.594 9 9 0 0 1 .65-.593 9 9 0 0 1 .004-.002 9 9 0 0 1 .46-.342 9 9 0 0 1 .266-.197 9 9 0 0 1 .502-.3 9 9 0 0 1 .27-.157 9 9 0 0 1 .44-.208 9 9 0 0 1 .38-.178 9 9 0 0 1 .437-.152 9 9 0 0 1 .41-.143 9 9 0 0 1 .404-.1 9 9 0 0 1 .47-.114 9 9 0 0 1 .51-.07 9 9 0 0 1 .37-.05 9 9 0 0 1 .01 0 9 9 0 0 1 .01-.003l33.624-2.873a18.338 13.102 76.863 0 1 10.326-9.777 18.338 13.102 76.863 0 1 3.622.53 18.338 13.102 76.863 0 1 8.527 7.327l13.043-1.113L251.785 66.42zM137.25 74.03a9.8 19.77 77.916 0 1 12.798 8.734 9.8 19.77 77.916 0 1-21.938 11.998 9.8 19.77 77.916 0 1-16.57-8.602 9.8 19.77 77.916 0 1 21.938-12 9.8 19.77 77.916 0 1 3.77-.13zm100.228 23.517a18.338 13.102 76.863 0 1 .002 0 18.338 13.102 76.863 0 1 3.62.53 18.338 13.102 76.863 0 1 12.112 21.94 18.338 13.102 76.863 0 1-14.617 13.196 18.338 13.102 76.863 0 1-12.114-21.94 18.338 13.102 76.863 0 1 10.998-13.726zM24.22 131.71l46.992 114.124 94.236 40.38-45.988-125.57-95.24-28.935zm147.886 17.43a18.338 13.102 76.863 0 1 3.622.528 18.338 13.102 76.863 0 1 12.11 21.94 18.338 13.102 76.863 0 1-14.616 13.197 18.338 13.102 76.863 0 1-12.112-21.94 18.338 13.102 76.863 0 1 10.996-13.726zm-75.123 13.016a19.454 9.134 59.254 0 1 16.955 15.078 19.454 9.134 59.254 0 1-.425 19.485A19.454 9.134 59.254 0 1 95.6 181.78a19.454 9.134 59.254 0 1 .424-19.48 19.454 9.134 59.254 0 1 .96-.144zm263.393 40.21-112.102 9.577 113.762 79.926 113.598-16.956-115.258-72.55zM70.82 212.022A19.454 9.134 59.254 0 1 87.777 227.1a19.454 9.134 59.254 0 1-.425 19.484 19.454 9.134 59.254 0 1-17.913-14.938 19.454 9.134 59.254 0 1 .425-19.482 19.454 9.134 59.254 0 1 .96-.14zm157.378 7.813L186.66 374.023l115.616 99.454 47.147-168.47-121.225-85.17zm126.987 11.168a21.76 8.898 15.267 0 1 19.693 4.783 21.76 8.898 15.267 0 1 7.607 14.244 21.76 8.898 15.267 0 1-28.886-3.182 21.76 8.898 15.267 0 1-7.61-14.244 21.76 8.898 15.267 0 1 9.195-1.6zM487.78 291.3 366.9 309.343l-46.823 167.316 116.297-31.77L487.78 291.3zm-181.808 10.8a25.834 15.573 84.277 0 1 4.238.943 25.834 15.573 84.277 0 1 12.873 31.72 25.834 15.573 84.277 0 1-18.105 17.893 25.834 15.573 84.277 0 1-12.874-31.72 25.834 15.573 84.277 0 1 13.868-18.836zm154.086 11.636a13.237 21.96 28.62 0 1 7.673 4.13 13.237 21.96 28.62 0 1-6.176 28.435 13.237 21.96 28.62 0 1-21.287 3.878 13.237 21.96 28.62 0 1 6.175-28.434 13.237 21.96 28.62 0 1 13.616-8.008zM391.362 324.4a13.237 21.96 28.62 0 1 7.672 4.13 13.237 21.96 28.62 0 1-6.176 28.435 13.237 21.96 28.62 0 1-21.287 3.877 13.237 21.96 28.62 0 1 6.177-28.434 13.237 21.96 28.62 0 1 13.615-8.008zm-173.996 13.305a25.834 15.573 84.277 0 1 4.24.945 25.834 15.573 84.277 0 1 12.872 31.72 25.834 15.573 84.277 0 1-18.106 17.894 25.834 15.573 84.277 0 1-12.873-31.72 25.834 15.573 84.277 0 1 13.866-18.84zm212.278 60.87a13.237 21.96 28.62 0 1 7.67 4.13 13.237 21.96 28.62 0 1-6.174 28.434 13.237 21.96 28.62 0 1-21.287 3.876 13.237 21.96 28.62 0 1 6.175-28.434 13.237 21.96 28.62 0 1 13.616-8.008zm-70.332 19.488a13.237 21.96 28.62 0 1 7.67 4.132 13.237 21.96 28.62 0 1-6.174 28.434 13.237 21.96 28.62 0 1-21.287 3.874 13.237 21.96 28.62 0 1 6.176-28.434 13.237 21.96 28.62 0 1 13.616-8.007z"/></svg>';

/* ----- Vínculos sociais ----- */
const ICON_HEART =
  '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.5 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.5 0 5.4 3.4 4.2 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>';
const ICON_PERSON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>';
const ESCUDO_MINI =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z"/></svg>';

/* ----- Vínculos paranormais ----- */
// Cada vínculo tem 2 imagens na pasta "icones/":
//   <nome>_fundo.png  -> preenche o círculo
//   <nome>_icone.png  -> fica no centro, por cima do fundo
// Ex.: elo_fundo.png, elo_icone.png, chama_fundo.png, chama_icone.png ...
// Se não achar .png, tenta .jpg. Se o ícone não existir, usa o SVG original;
// se o fundo não existir, o círculo fica com a cor padrão.
// O tamanho e as cores (bloqueado/desbloqueado) ficam no style.css
// (.para-fundo / .para-icone). O ícone é pintado pelo CSS (precisa de PNG transparente).
const PASTA_ICONES = "icones/";

const ICONE_PARANORMAL_SVG = {
  elo: svgIcon('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  chama: svgIcon('<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-.5-5 1-8z"/>'),
  anseio: svgIcon('<path d="M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z"/>'),
  eco: svgIcon('<path d="M6 3h12M6 21h12M7 3v3.5L12 12l-5 5.5V21M17 3v3.5L12 12l5 5.5V21"/>'),
};

// Ícone de reserva para vínculos novos sem imagem _icone
const ICONE_PARANORMAL_PADRAO = svgIcon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>');

const _urlVinc = (nome, tipo, ext) => PASTA_ICONES + nome + "_" + tipo + "." + ext;
const _vincFalha = (img) => {
  const nome = img.dataset.nome;
  const tipo = img.dataset.tipo;
  if (!img.dataset.tentou) {
    img.dataset.tentou = "1";
    img.src = _urlVinc(nome, tipo, "jpg");
    return;
  }
  img.onerror = null;
  if (tipo === "icone") img.parentElement.outerHTML = ICONE_PARANORMAL_SVG[nome] || ICONE_PARANORMAL_PADRAO;
  else img.remove();
};
const _imgVinc = (nome, tipo) =>
  '<img data-nome="' + nome + '" data-tipo="' + tipo + '" src="' +
  _urlVinc(nome, tipo, "png") + '" alt="" draggable="false" onerror="_vincFalha(this)">';
// Fundo: imagem que preenche o círculo.
const _fundoVinc = (nome) =>
  _imgVinc(nome, "fundo").replace("<img ", '<img class="para-fundo" ');
// Ícone: o CSS pinta ele (cor de destaque ou preto). Use PNG com fundo transparente.
const _iconeVinc = (nome) => '<span class="para-icone">' + _imgVinc(nome, "icone") + "</span>";
const imgParanormal = (nome) => _fundoVinc(nome) + _iconeVinc(nome);
// Um por vínculo de vinculos.js (a lista e os nomes ficam lá)
const ICONE_PARANORMAL = {};
VINCULOS_PARANORMAIS.forEach((v) => {
  ICONE_PARANORMAL[idVinculo(v.nome)] = imgParanormal(idVinculo(v.nome));
});

/* ----- Interface (antes espalhados no script.js) ----- */
const ICON_TEMA_EXCLUIR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
const ICON_TEMA_NOVO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

/* ----- Menu de fichas ----- */
const svgMenu = (caminho) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  caminho + "</svg>";
const MENU_ICONES = {
  baixar: svgMenu('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/>'),
  subir: svgMenu('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19h14"/>'),
  mais: svgMenu('<path d="M12 5v14M5 12h14"/>'),
  lixo: svgMenu('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>'),
};

/* ----- Imagens (base64) ----- */
// Moldes: imagem + contorno de cada parte (coordenadas da imagem original).
// bracoD = braço do lado esquerdo da tela; bracoE = do lado direito.
const MOLDES = { "m": { "w": 1042, "h": 1509, "img": "data:image/webp;base64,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", "paths": { "bracoD": "M281 822.5 263.7 814 244 795.3 241.8 791 237.2 776 231.8 764 229.5 757 229.5 744 240.5 701 243.5 660 245.5 647 245.5 638 246.5 635 248.5 606 249.5 603 249.5 593 252.5 571 257.8 548 260.8 539 269.8 518 276.2 506 278.5 498 278.5 459 281.8 438 286.8 419 297.9 388 294.5 368 294.5 353 297.8 333 306.8 307 317 289.7 321.5 284 331 274.8 337 270.8 350 264.8 371 259.2 385 254.2 386.1 255 386.5 286 385.5 292 385.5 373 384.5 378 384.4 431 381.8 435 374.2 464 368.2 480 347.8 522 347.5 535 348.5 539 348.5 546 347.5 550 347.5 559 344.2 574 338.2 592 331.2 607 319.2 627 307.8 643 297.8 659 290.8 674 284.8 693 285.7 696 296.2 711 300.5 721 300.5 733 305.5 754 305.5 765 304.2 772 301.3 775 298 776.5 293 776.2 289 774.2 285 770.3 282.8 766 280.5 758 280.2 753 278 746.7 276 745.6 272 745.8 268.8 750 268.2 755 264.8 765 268.8 780 275.5 790 283.3 795 286 797.7 288.2 801 291.5 812 291.2 816 289 821.3 287 822.4Z", "bracoE": "M761 821.5 756 821.5 752.9 820 750.8 816 750.5 810 756 797.7 767.5 788 773.2 779 777.4 765 774.2 752 772.2 747 770 744.5 768 743.6 765 744 762.8 749 759.2 765 757.2 769 754 772.5 750 775.2 744 775.5 740.7 774 737.8 771 736.5 766 736.5 752 741.5 732 741.5 721 744.8 712 755.2 697 757.2 693 756.2 687 751.2 673 744.2 658 719.8 621 710.8 605 703.8 590 697.8 571 695.5 557 695.5 528 694.2 520 672.8 476 658.5 430 657.5 381 656.5 376 656.5 352 655.5 347 655.5 322 654.5 317 654.5 293 653.5 288 653.5 264 652.5 259 652.6 253 654 251.9 676 260.2 684 261.8 696 265.8 709 272.8 715 277.5 726 289.7 731.2 298 737.2 310 744.2 332 747.5 352 747.5 368 744.5 387 754.2 413 759.2 431 762.5 449 763.5 459 763.5 492 765.8 505 773.3 519 780.2 535 784.2 547 788.5 565 791.5 585 793.5 618 794.5 621 797.5 660 800.5 683 800.5 693 801.8 701 811.5 740 812.5 746 812.5 756 805.8 773 799.2 793 797.1 796 791 800.5 778.3 813Z", "tronco": "M520 768.4 374 696 373.5 694 378.8 671 385.8 646 398.2 608 407.5 576 406.5 567 406.5 550 409.5 525 409.5 504 401.2 469 390.2 438 388 433.7 384.6 431 385.5 292 386.5 287 386.2 254 389 251.7 421 236.3 441 225.2 457 214.5 460.2 211 462.2 207 463.5 202 463.2 171 456.8 158 452.7 145 451 143.3 445.7 141 440.5 136 434.8 125 431.5 114 430.5 100 432.8 91 437 86.5 440 85 441.2 83 441.5 72 444.5 52 448.8 39 451.8 33 460.5 21 466 15.5 479 6.8 490 2 491.2 0 493 -0.5 544 -0.4 547 2.7 560 8.8 568 14.5 577.5 24 583.2 32 589.2 44 592.2 55 594.5 68 594.8 83 596 85 600 86.8 602.5 89 605.2 94 606.5 100 606.5 108 603.2 123 598.2 134 593.5 140 587 143.3 585.3 145 576.8 168 576.5 194 577.8 203 579.8 208 585 213.5 598 222.2 623 236.2 650 249.7 652.4 252 652.5 260 653.5 264 653.5 289 654.5 293 654.5 317 655.5 322 655.5 347 656.5 352 656.5 376 657.5 381 657.5 405 658.5 410 658.4 430 657.9 431 655 432 652.8 436 642.8 463 632.5 508 632.5 518 633.5 522 634.5 542 635.5 545 635.5 554 636.5 557 635.5 574 661.2 660 668.8 696 666 698.2 524 767.2Z", "pernas": "M339 1477.2 334.7 1475 332 1471.8 325 1469.2 322 1466.3 320.5 1463 320.8 1454 323.8 1447 328.5 1440 348.5 1420 361.2 1402 368.3 1388 374.7 1372 373.5 1357 379.5 1332 379.5 1293 376.5 1269 369.5 1230 354.5 1165 352.5 1150 352.5 1125 354.5 1109 360.8 1083 375.5 1044 376.5 1031 380.5 1016 380.5 990 382.5 977 382.5 960 378.5 937 373.5 916 366.5 873 362.5 842 361.5 818 360.5 814 360.5 786 361.5 782 362.5 760 366.5 730 372.6 698 374 696.6 520 768.4 524 767.2 664 698.8 669 697.6 670.5 701 674.5 724 679.5 761 679.5 771 680.5 775 680.5 825 679.5 829 678.5 849 668.5 914 659.5 958 658.5 972 661.5 995 661.5 1017 664.5 1029 665.5 1040 667.8 1049 676.2 1070 681.2 1085 685.2 1101 688.5 1120 689.5 1139 688.5 1143 688.5 1154 686.5 1167 674.5 1217 665.5 1264 661.5 1294 661.5 1309 662.5 1314 661.5 1320 661.5 1333 666.5 1352 666.5 1366 665.6 1370 672.8 1388 680.8 1403 693 1420.3 707.5 1434 717.2 1447 720.5 1455 720.2 1462 716.3 1468 709 1470.8 705.3 1475 700 1477.2 690 1477.6 681 1481.5 668 1480.5 660 1483.5 650 1483.5 643 1481.2 636.5 1476 634 1471.7 626.8 1463 623.8 1456 620.2 1440 618.2 1435 614.3 1431 605.5 1425 602.8 1421 599.8 1414 599.5 1402 603.5 1388 604.5 1381 604.2 1366 599.5 1352 599.5 1341 600.8 1336 606.2 1324 607.5 1316 607.5 1285 604.5 1260 596.2 1225 573.8 1159 569.5 1139 569.5 1115 571.5 1101 579.5 1065 579.5 1053 577.2 1045 569.8 1026 565.5 1007 564.5 993 557.5 963 556.5 947 549.5 919 544.5 891 530.8 842 524.2 808 523 806 521 805.5 518.7 806 516.8 809 512.2 835 497.8 888 492.5 917 485.5 945 483.5 968 477.5 991 474.5 1015 472.2 1024 463.8 1047 461.5 1056 461.5 1063 470.5 1105 472.5 1132 471.5 1135 471.5 1143 467.2 1161 448.8 1214 441.8 1238 436.5 1263 434.5 1278 434.5 1286 433.5 1290 433.5 1321 434.8 1327 438.2 1333 440.5 1341 440.5 1354 436.8 1365 435.5 1373 435.5 1384 440.5 1406 439.2 1417 435 1424.5 430.3 1429 425 1431.8 422.8 1434 420.8 1438 415.3 1461 404.5 1476 399 1481.2 390 1484.5 384 1484.5 371 1480.6 362 1482.4 354 1480.2 349 1477.8Z" } } };

/* ========================================================================
   01 · ESTADO E PERSISTÊNCIA
   Estado da ficha aberta, biblioteca de fichas (IndexedDB), validação e salvamento.
   ======================================================================== */

/* ----- Estado inicial ----- */
const STORE = "ficha-rpg-v1"; // ficha única da primeira versão (só para migrar)
const ESTADO_PADRAO = () => ({
  nome: "",
  imagem: "",
  imagemCrop: null, // recorte quadrado da imagem: { x, y, w, h } em fração (0 a 1) da imagem; null = sem recorte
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
  fundo: null, // fundo do tema: id de um fundo animado ("onda"...), "custom" ou null = sem fundo
  fundoImg: "", // imagem do fundo personalizado (data URL)
});

// Objeto único da ficha aberta. Ao trocar de ficha ele é esvaziado e
// preenchido de novo (carregarEstado), então todo o resto do código continua
// lendo "state" sem saber que existem várias fichas.
const state = ESTADO_PADRAO();

/* ----- Validação ----- */
// Aceita só um recorte { x, y, w, h } dentro da imagem; qualquer outra coisa vira null
function recorteValido(c) {
  if (!c || typeof c !== "object") return null;
  const n = [c.x, c.y, c.w, c.h];
  if (!n.every((v) => typeof v === "number" && isFinite(v))) return null;
  if (c.w <= 0.001 || c.h <= 0.001 || c.x < -0.001 || c.y < -0.001 || c.x + c.w > 1.001 || c.y + c.h > 1.001)
    return null;
  const x = Math.max(0, c.x), y = Math.max(0, c.y);
  return { x, y, w: Math.min(c.w, 1 - x), h: Math.min(c.h, 1 - y) };
}

// Deixa qualquer objeto (salvo ou importado) num formato que o resto do código aceita
function normalizarEstado(st) {
  const pad = ESTADO_PADRAO();
  delete st.pe; // barra antiga de PE (agora é Sanidade)
  if (typeof st.nome !== "string") st.nome = "";
  st.tema = typeof st.tema === "string" && /^#[0-9a-f]{6}$/i.test(st.tema) ? st.tema.toLowerCase() : null;
  st.tema2 = st.tema && typeof st.tema2 === "string" && /^#[0-9a-f]{6}$/i.test(st.tema2) ? st.tema2.toLowerCase() : null;
  if (typeof st.imagem !== "string" || (st.imagem && !/^data:image\//.test(st.imagem)))
    st.imagem = "";
  st.imagemCrop = st.imagem ? recorteValido(st.imagemCrop) : null;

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
  // Fundo do tema: um fundo animado, ou o personalizado com imagem (fundos de vínculo paranormal não existem mais)
  if (typeof st.fundoImg !== "string" || (st.fundoImg && !/^data:image\//.test(st.fundoImg)))
    st.fundoImg = "";
  if (st.fundo === "custom") {
    if (!st.fundoImg) st.fundo = null;
  } else if (["onda", "brasas", "chuva", "estrelas", "aurora", "brilho", "camadas", "fluido", "fios", "nevoa", "relevo"].includes(st.fundo)) {
    // fundos animados: sempre disponíveis
  } else {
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
// A lista (ordem, nome, descrição, cor) fica em vinculos.js; aqui ela vira o formato usado pela ficha.
const PONTOS_PARANORMAL = ["vinculo", "fervor", "desejo", "memoria"];
const PARANORMAL = VINCULOS_PARANORMAIS.slice()
  .sort((a, b) => a.ordem - b.ordem)
  .map((v) => {
    const id = idVinculo(v.nome);
    if (!PONTOS_PARANORMAL.includes(v.ponto))
      console.warn('vinculos.js: "' + v.nome + '" precisa de um ponto válido (' + PONTOS_PARANORMAL.join(", ") + ").");
    return {
      id,
      nome: v.nome,
      ponto: PONTOS_PARANORMAL.includes(v.ponto) ? v.ponto : null,
      cor: v.cor,
      icone: ICONE_PARANORMAL[id],
      descricao: v.descricao,
    };
  });
const corVinculo = (p) => p.cor || (p.ponto ? itemColor(p.ponto) : "#8b5cf6");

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
// Filtro do fundo em GIF: cinza, na cor de apoio do tema, só onde o quadro atual não é transparente
bgArt.insertAdjacentHTML(
  "beforeend",
  '<svg width="0" height="0" aria-hidden="true" style="position:absolute">' +
    '<filter id="tingirGif" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feColorMatrix in="SourceGraphic" type="saturate" values="0" result="cinza"/>' +
    '<feFlood style="flood-color: var(--secondary)" result="cor"/>' +
    '<feBlend in="cinza" in2="cor" mode="luminosity" result="tom"/>' +
    '<feComposite in="tom" in2="cor" operator="arithmetic" k2="0.28" k3="0.72"/>' +
    '<feComposite in2="SourceAlpha" operator="in"/>' +
    "</filter></svg>",
);

// A imagem fica guardada na ficha como texto (data URL, com vários MB num GIF). Para mostrar,
// ela vira uma URL curta (blob:): o navegador decodifica uma vez e não troca de imagem pela metade.
let imgBlobAtual = null; // URL em uso agora
let imgFonteAtual = ""; // imagem (texto) que está na tela
let imgToken = 0;

function urlDaImagem(dados) {
  try {
    const i = dados.indexOf(",");
    const mime = dados.slice(5, i).split(";")[0] || "image/png";
    const bin = atob(dados.slice(i + 1));
    const bytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch (e) {
    return dados; // formato que não é base64: usa como veio
  }
}
function soltarUrl(url) {
  if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
}

// Mostra no quadrado do avatar só a parte recortada (por fundo, então o GIF continua animado)
function aplicarRecorteAvatar() {
  const c = state.imagemCrop;
  const st = avatarImg.style;
  st.backgroundImage = 'url("' + imgBlobAtual + '")';
  if (c) {
    st.backgroundSize = 100 / c.w + "% " + 100 / c.h + "%";
    const px = c.w >= 0.9999 ? 0 : (c.x / (1 - c.w)) * 100;
    const py = c.h >= 0.9999 ? 0 : (c.y / (1 - c.h)) * 100;
    st.backgroundPosition = px + "% " + py + "%";
  } else {
    // Imagens antigas, sem recorte: aparecem inteiras como antes
    st.backgroundSize = "contain";
    st.backgroundPosition = "center";
  }
}

function limparImagem(mostrarIcone) {
  avatarImg.hidden = true;
  avatarImg.style.backgroundImage = "";
  avatarIcon.style.display = mostrarIcone ? "" : "none";
  bgArt.classList.remove("on", "gif");
  bgImg.removeAttribute("src");
  bgArt.style.removeProperty("--art");
  soltarUrl(imgBlobAtual);
  imgBlobAtual = null;
  imgFonteAtual = "";
}

function renderImage() {
  const meu = ++imgToken;
  const src = state.imagem || "";
  if (!src) return limparImagem(true);
  // Mesma imagem (só o recorte mudou): ajusta e pronto
  if (src === imgFonteAtual && imgBlobAtual) {
    aplicarRecorteAvatar();
    return;
  }
  // Imagem nova (outra ficha, por exemplo): a anterior sai da tela até a nova estar carregada,
  // senão ela aparece esticada com o recorte da nova
  limparImagem(false);
  const url = urlDaImagem(src);
  const im = new Image();
  im.onload = () => {
    if (meu !== imgToken) return soltarUrl(url); // outra ficha foi aberta enquanto carregava
    imgBlobAtual = url;
    imgFonteAtual = src;
    aplicarRecorteAvatar();
    avatarImg.hidden = false;
    bgImg.src = url;
    bgArt.classList.toggle("gif", /^data:image\/(gif|webp)/.test(src)); // animados
    bgArt.style.setProperty("--art", 'url("' + url + '")');
    bgArt.classList.add("on");
  };
  im.onerror = () => {
    soltarUrl(url);
    if (meu === imgToken) avatarIcon.style.display = "";
  };
  im.src = url;
}

/* ----- Otimização de GIF -----
   Reduz tamanho e quantidade de quadros antes de guardar, para o fundo animado não engasgar.
   O resultado é WebP animado, que tem bordas suaves (o GIF só tem pixel visível ou invisível).
   Onde o navegador não grava WebP, continua saindo GIF. */
const otimizarGif = (() => {
  const MAX_LADO = 1080; // maior lado em pixels
  const MIN_QUADRO_MS = 66; // no máximo ~15 quadros por segundo
  const TRANSP = 255; // índice da paleta reservado para transparência

  /* ----- Paleta (corte mediano sobre cores de 15 bits) ----- */
  function criarPaleta(quadros) {
    const hist = new Uint32Array(32768);
    for (const q of quadros)
      for (let i = 0; i < q.px.length; i += 4)
        if (q.px[i + 3] >= 128)
          hist[((q.px[i] >> 3) << 10) | ((q.px[i + 1] >> 3) << 5) | (q.px[i + 2] >> 3)]++;

    const canal = (c, k) => (c >> (10 - 5 * k)) & 31;
    const cores = [];
    hist.forEach((n, c) => n && cores.push(c));
    const medir = (lista) => {
      let melhor = 0, faixa = 0, total = 0;
      for (let k = 0; k < 3; k++) {
        let min = 31, max = 0;
        for (const c of lista) {
          min = Math.min(min, canal(c, k));
          max = Math.max(max, canal(c, k));
        }
        if (max - min > faixa) { faixa = max - min; melhor = k; }
      }
      for (const c of lista) total += hist[c];
      return { lista, k: melhor, total, peso: lista.length > 1 ? faixa * total : 0 };
    };

    const caixas = [medir(cores)];
    while (caixas.length < TRANSP) {
      let a = 0;
      caixas.forEach((c, i) => { if (c.peso > caixas[a].peso) a = i; });
      const cx = caixas[a];
      if (!cx.peso) break;
      cx.lista.sort((x, y) => canal(x, cx.k) - canal(y, cx.k));
      let soma = 0, corte = 0;
      while (corte < cx.lista.length - 1 && soma < cx.total / 2) soma += hist[cx.lista[corte++]];
      caixas.splice(a, 1, medir(cx.lista.slice(0, corte)), medir(cx.lista.slice(corte)));
    }

    const paleta = new Uint8Array(768);
    const mapa = new Uint8Array(32768);
    caixas.forEach((cx, i) => {
      const s = [0, 0, 0];
      for (const c of cx.lista) {
        mapa[c] = i;
        for (let k = 0; k < 3; k++) s[k] += canal(c, k) * hist[c];
      }
      for (let k = 0; k < 3; k++)
        paleta[i * 3 + k] = Math.round((s[k] / (cx.total || 1)) * (255 / 31));
    });
    return { paleta, mapa };
  }

  /* ----- Compressão LZW do formato GIF ----- */
  function lzw(indices, saida) {
    const CLEAR = 256, FIM = 257;
    let tam = 9, prox = 258, bits = 0, nbits = 0, bloco = [];
    const dic = new Map();
    const byte = (b) => {
      bloco.push(b);
      if (bloco.length === 255) { saida.push(255, ...bloco); bloco = []; }
    };
    const emitir = (codigo) => {
      bits |= codigo << nbits;
      nbits += tam;
      while (nbits >= 8) { byte(bits & 255); bits >>>= 8; nbits -= 8; }
    };

    saida.push(8);
    emitir(CLEAR);
    let atual = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const chave = (atual << 8) | k;
      const achado = dic.get(chave);
      if (achado !== undefined) { atual = achado; continue; }
      emitir(atual);
      if (prox === 4096) {
        emitir(CLEAR);
        dic.clear();
        tam = 9;
        prox = 258;
      } else {
        if (prox === 1 << tam) tam++;
        dic.set(chave, prox++);
      }
      atual = k;
    }
    emitir(atual);
    emitir(FIM);
    if (nbits) byte(bits & 255);
    if (bloco.length) saida.push(bloco.length, ...bloco);
    saida.push(0);
  }

  /* ----- Montagem do GIF. quadros: [{ px: RGBA, ms }] ----- */
  async function codificarGif(quadros, w, h) {
    const { paleta, mapa } = criarPaleta(quadros);
    const temAlfa = quadros.some((q) => {
      for (let i = 3; i < q.px.length; i += 4) if (q.px[i] < 128) return true;
      return false;
    });
    const out = [];
    const u16 = (n) => out.push(n & 255, (n >> 8) & 255);
    const texto = (s) => { for (const c of s) out.push(c.charCodeAt(0)); };

    texto("GIF89a");
    u16(w); u16(h);
    out.push(0xf7, 0, 0, ...paleta);
    out.push(0x21, 0xff, 11);
    texto("NETSCAPE2.0");
    out.push(3, 1, 0, 0, 0); // repete para sempre

    let anterior = null;
    for (const q of quadros) {
      await new Promise((ok) => setTimeout(ok));
      const cheio = new Uint8Array(w * h);
      for (let p = 0, i = 0; p < cheio.length; p++, i += 4)
        cheio[p] = q.px[i + 3] < 128 ? TRANSP
          : mapa[((q.px[i] >> 3) << 10) | ((q.px[i + 1] >> 3) << 5) | (q.px[i + 2] >> 3)];

      // Em GIF opaco, pixel igual ao do quadro anterior vira transparente
      let dados = cheio;
      if (!temAlfa && anterior)
        dados = cheio.map((v, p) => (v === anterior[p] ? TRANSP : v));
      anterior = cheio;

      out.push(0x21, 0xf9, 4, ((temAlfa ? 2 : 1) << 2) | 1);
      u16(Math.max(2, Math.round(q.ms / 10)));
      out.push(TRANSP, 0, 0x2c);
      u16(0); u16(0); u16(w); u16(h);
      out.push(0);
      lzw(dados, out);
    }
    out.push(0x3b);
    return new Uint8Array(out);
  }

  /* ----- WebP animado: cada quadro é gravado pelo canvas e depois juntado num arquivo só ----- */
  const u24 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255];
  const bloco = (nome, partes) => {
    const tam = partes.reduce((t, p) => t + p.length, 0);
    const cab = new Uint8Array(8);
    for (let i = 0; i < 4; i++) cab[i] = nome.charCodeAt(i);
    new DataView(cab.buffer).setUint32(4, tam, true);
    return [cab, ...partes, new Uint8Array(tam & 1)];
  };

  // Devolve só os blocos de imagem de um WebP parado, ou null se o navegador não gravar WebP
  async function quadroWebp(canvas) {
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/webp", 0.9));
    if (!blob || blob.type !== "image/webp") return null;
    const b = new Uint8Array(await blob.arrayBuffer());
    const v = new DataView(b.buffer);
    const partes = [];
    for (let i = 12; i + 8 <= b.length;) {
      const nome = String.fromCharCode(...b.subarray(i, i + 4));
      const fim = i + 8 + v.getUint32(i + 4, true) + (v.getUint32(i + 4, true) & 1);
      if (nome === "ALPH" || nome === "VP8 " || nome === "VP8L") partes.push(b.subarray(i, fim));
      i = fim;
    }
    return partes;
  }

  function montarWebp(quadros, w, h) {
    const tamanho = [...u24(w - 1), ...u24(h - 1)];
    const partes = [
      new TextEncoder().encode("WEBP"),
      ...bloco("VP8X", [new Uint8Array([0x12, 0, 0, 0, ...tamanho])]), // animado, com transparência
      ...bloco("ANIM", [new Uint8Array(6)]), // repete para sempre
    ];
    for (const q of quadros)
      partes.push(...bloco("ANMF", [
        new Uint8Array([0, 0, 0, 0, 0, 0, ...tamanho, ...u24(Math.round(q.ms)), 2]),
        ...q.webp,
      ]));
    return new Blob(bloco("RIFF", partes), { type: "image/webp" });
  }

  /* ----- Leitura, redução de tamanho e de quadros ----- */
  async function otimizarGif(arquivo) {
    const dec = new ImageDecoder({ data: await arquivo.arrayBuffer(), type: "image/gif" });
    try {
      await dec.tracks.ready;
      await dec.completed;
      const total = dec.tracks.selectedTrack.frameCount;
      if (total < 2) return arquivo;

      let canvas, ctx, w, h, escala;
      const quadros = [];
      let usaWebp = true; // vira false se o navegador não gravar WebP
      for (let i = 0; i < total; i++) {
        const { image } = await dec.decode({ frameIndex: i });
        const ms = (image.duration || 100000) / 1000;
        if (!canvas) {
          escala = Math.min(1, MAX_LADO / Math.max(image.displayWidth, image.displayHeight));
          w = Math.max(1, Math.round(image.displayWidth * escala));
          h = Math.max(1, Math.round(image.displayHeight * escala));
          canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.imageSmoothingQuality = "high";
        }
        const ultimo = quadros[quadros.length - 1];
        if (ultimo && ultimo.ms < MIN_QUADRO_MS) {
          ultimo.ms += ms; // descarta o quadro e mantém a duração total
        } else {
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(image, 0, 0, w, h);
          const webp = usaWebp ? await quadroWebp(canvas) : null;
          if (!webp) usaWebp = false;
          quadros.push(webp ? { webp, ms } : { px: ctx.getImageData(0, 0, w, h).data, ms });
        }
        image.close();
      }

      const tipo = usaWebp ? "webp" : "gif";
      const saida = usaWebp
        ? montarWebp(quadros, w, h)
        : new Blob([await codificarGif(quadros, w, h)], { type: "image/gif" });
      // Se nada foi reduzido e o arquivo cresceu, fica o original
      if (escala === 1 && quadros.length === total && saida.size >= arquivo.size)
        return arquivo;
      console.info(
        "GIF otimizado: " + (arquivo.size / 1048576).toFixed(1) + " MB -> " +
        (saida.size / 1048576).toFixed(1) + " MB, " + total + " -> " + quadros.length + " quadros",
      );
      return new File([saida], arquivo.name.replace(/\.gif$/i, "") + "." + tipo, { type: saida.type });
    } finally {
      dec.close();
    }
  }

  // Sem suporte no navegador ou em caso de erro, devolve o arquivo original
  return async (arquivo) => {
    if (!("ImageDecoder" in window)) return arquivo;
    try {
      return await otimizarGif(arquivo);
    } catch (e) {
      console.warn("Falha ao otimizar o GIF:", e);
      return arquivo;
    }
  };
})();

// Lê o arquivo escolhido e abre o recorte. Fotos são reduzidas para não estourar o
// armazenamento; GIF é otimizado mantendo a animação.
const GIF_MAX = 5 * 1024 * 1024; // limite depois de otimizado
const GIF_ENTRADA_MAX = 30 * 1024 * 1024; // limite do arquivo escolhido
async function loadImage(file) {
  if (!/^image\//.test(file.type)) return aviso("Escolha um arquivo de imagem.");
  const gif = file.type === "image/gif";
  if (gif) {
    if (file.size > GIF_ENTRADA_MAX) return aviso("GIF muito grande (máximo 30 MB).");
    aviso("Otimizando GIF...");
    const ficha = fichaId;
    file = await otimizarGif(file);
    if (ficha !== fichaId) return; // trocou de ficha enquanto otimizava
    if (file.size > GIF_MAX) return aviso("GIF muito grande, mesmo otimizado (máximo 5 MB).");
  }
  const reader = new FileReader();
  reader.onerror = () => aviso("Não foi possível ler esse arquivo.");
  reader.onload = () => {
    if (gif) return abrirRecorte(reader.result, null);
    const img = new Image();
    img.onload = () => {
      const MAX = 720;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      // PNG mantém a transparência; fotos comuns viram JPEG (mais leve)
      const keepAlpha = /png|webp/.test(file.type);
      abrirRecorte(keepAlpha ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.85), null);
    };
    img.onerror = () => aviso("Não foi possível abrir essa imagem.");
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ----- Recorte quadrado ----- */
// O palco é um quadrado: a imagem se move e dá zoom por baixo dele, e o que está
// dentro do quadrado é o recorte. Guardamos só o retângulo (frações da imagem).
const cropModal = document.getElementById("cropModal");
const cropArea = document.getElementById("cropArea");
const cropImg = document.getElementById("cropImg");
const cropZoom = document.getElementById("cropZoom");
const cropPtrs = new Map();
let crop = null; // { src, W, H, S, k, k0, kmax, ox, oy }

function cropDesenhar() {
  const c = crop;
  c.k = Math.min(c.kmax, Math.max(c.k0, c.k));
  c.ox = Math.min(0, Math.max(c.S - c.W * c.k, c.ox));
  c.oy = Math.min(0, Math.max(c.S - c.H * c.k, c.oy));
  cropImg.style.width = c.W * c.k + "px";
  cropImg.style.height = c.H * c.k + "px";
  cropImg.style.transform = "translate(" + c.ox + "px," + c.oy + "px)";
  cropZoom.value = Math.round(((c.k - c.k0) / (c.kmax - c.k0)) * 1000);
}

// Muda o zoom mantendo parado o ponto (px, py) do palco
function cropZoomEm(novoK, px, py) {
  const c = crop;
  const k = Math.min(c.kmax, Math.max(c.k0, novoK));
  const nx = (px - c.ox) / c.k;
  const ny = (py - c.oy) / c.k;
  c.k = k;
  c.ox = px - nx * k;
  c.oy = py - ny * k;
  cropDesenhar();
}

function abrirRecorte(src, rec) {
  const im = new Image();
  im.onload = () => {
    cropModal.classList.add("open"); // aberto antes de medir o palco
    const S = cropArea.clientWidth;
    const W = im.naturalWidth;
    const H = im.naturalHeight;
    const k0 = S / Math.min(W, H); // zoom mínimo: a imagem sempre cobre o quadrado
    crop = { src, W, H, S, k0, kmax: k0 * 6, k: k0, ox: 0, oy: 0 };
    cropImg.src = src;
    if (rec) {
      crop.k = S / (rec.w * W);
      crop.ox = -rec.x * W * crop.k;
      crop.oy = -rec.y * H * crop.k;
    } else {
      crop.ox = (S - W * k0) / 2;
      crop.oy = (S - H * k0) / 2;
    }
    cropDesenhar();
  };
  im.onerror = () => aviso("Não foi possível abrir essa imagem.");
  im.src = src;
}

function fecharRecorte() {
  cropModal.classList.remove("open");
  cropPtrs.clear();
  crop = null;
  cropImg.removeAttribute("src");
}

function aplicarRecorte() {
  const c = crop;
  if (!c) return;
  const w = Math.min(1, c.S / c.k / c.W);
  const h = Math.min(1, c.S / c.k / c.H);
  const rec = recorteValido({
    x: Math.max(0, Math.min(1 - w, -c.ox / c.k / c.W)),
    y: Math.max(0, Math.min(1 - h, -c.oy / c.k / c.H)),
    w,
    h,
  });
  state.imagem = c.src;
  state.imagemCrop = rec;
  fecharRecorte();
  renderImage();
  save();
  atualizarThumb();
}

cropArea.addEventListener("pointerdown", (e) => {
  if (!crop) return;
  cropArea.setPointerCapture(e.pointerId);
  cropPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
cropArea.addEventListener("pointermove", (e) => {
  if (!crop || !cropPtrs.has(e.pointerId)) return;
  const ant = cropPtrs.get(e.pointerId);
  if (cropPtrs.size === 1) {
    crop.ox += e.clientX - ant.x;
    crop.oy += e.clientY - ant.y;
    cropPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cropDesenhar();
  } else if (cropPtrs.size === 2) {
    // Pinça: a distância entre os dedos muda o zoom
    const [a, b] = [...cropPtrs.values()];
    const d0 = Math.hypot(a.x - b.x, a.y - b.y);
    cropPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [a2, b2] = [...cropPtrs.values()];
    const d1 = Math.hypot(a2.x - b2.x, a2.y - b2.y);
    const r = cropArea.getBoundingClientRect();
    if (d0 > 0)
      cropZoomEm(crop.k * (d1 / d0), (a2.x + b2.x) / 2 - r.left, (a2.y + b2.y) / 2 - r.top);
  }
});
["pointerup", "pointercancel"].forEach((ev) =>
  cropArea.addEventListener(ev, (e) => cropPtrs.delete(e.pointerId))
);
cropArea.addEventListener(
  "wheel",
  (e) => {
    if (!crop) return;
    e.preventDefault();
    const r = cropArea.getBoundingClientRect();
    cropZoomEm(crop.k * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  },
  { passive: false }
);
cropZoom.addEventListener("input", () => {
  if (!crop) return;
  cropZoomEm(crop.k0 + (cropZoom.value / 1000) * (crop.kmax - crop.k0), crop.S / 2, crop.S / 2);
});
document.getElementById("cropAplicar").addEventListener("click", aplicarRecorte);
document.getElementById("cropCancelar").addEventListener("click", fecharRecorte);
document.getElementById("cropTrocar").addEventListener("click", () => avatarFile.click());
cropModal.addEventListener("click", (e) => {
  if (e.target === cropModal) fecharRecorte();
});

// Sem imagem: escolhe o arquivo. Com imagem: abre o recorte (que tem o botão "Trocar imagem")
avatarBtn.addEventListener("click", () => {
  if (state.imagem) abrirRecorte(state.imagem, state.imagemCrop);
  else avatarFile.click();
});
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
let presetEditando = null; // preset (aba "Meus presets") que o editor está alterando
let temaAoAbrir = null; // { p, s } do tema quando o editor abriu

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
  b.addEventListener("click", ativo ? () => (themeEditor.classList.contains("open") ? concluirEditorTema() : alternarEditorTema(true)) : aoClicar);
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
  // atualiza as duas bolinhas (e os códigos) do popup; as miniaturas acompanham pelas variáveis do tema
  [["A", themeCustom], ["B", themeCustom2]].forEach(([k, inp]) => {
    document.getElementById("themeDot" + k).style.setProperty("--sw", inp.value);
    document.getElementById("themeHex" + k).textContent = inp.value.toUpperCase();
  });
}
function alternarEditorTema(abrir) {
  const aberto = themeEditor.classList.contains("open");
  const mostrar = abrir === undefined ? !aberto : abrir;
  if (mostrar && !state.tema) return; // sem cor escolhida não há o que editar
  if (mostrar && !aberto) {
    const s = state.tema2 || apoioPadrao(state.tema);
    temaAoAbrir = { p: state.tema, s };
    // Aberto pela aba "Meus presets": personalizar edita aquele preset, em vez de criar outro
    const aba = themeTabs.querySelector(".theme-tab.active");
    presetEditando =
      aba && aba.dataset.aba === "salvos" ? presets.find((x) => x.p === state.tema && x.s === s) || null : null;
  }
  if (!mostrar) {
    presetEditando = null;
    temaAoAbrir = null;
  }
  themeEditor.classList.toggle("open", mostrar);
  if (mostrar) {
    pintarSplitTema();
    reiniciarPreviaTema();
  }
}
/* ----- Prévia minimalista do popup Personalizado ----- */
// Monta uma tela que alterna Perfil → Status → Rolagens com o mesmo layout da ficha, usando os ícones e a
// imagem do corpo de assets.js. Tudo usa as variáveis do tema, então muda na hora ao escolher as cores.
function montarPreviaTema() {
  const tela = document.getElementById("tpTela");
  const pontos = document.getElementById("tpPontos");
  if (!tela || tela.dataset.pronto) return;
  tela.dataset.pronto = "1";
  // constantes de assets.js (const não vira propriedade de window, então são lidas direto)
  const A = {
    ICON_PERSON: typeof ICON_PERSON !== "undefined" ? ICON_PERSON : "",
    ICON_HEART: typeof ICON_HEART !== "undefined" ? ICON_HEART : "",
    ICONE_ITEM: typeof ICONE_ITEM !== "undefined" ? ICONE_ITEM : "",
    ESCUDO_MINI: typeof ESCUDO_MINI !== "undefined" ? ESCUDO_MINI : "",
    ICONE_ROLAR: typeof ICONE_ROLAR !== "undefined" ? ICONE_ROLAR : "",
    LIXO: typeof MENU_ICONES !== "undefined" ? MENU_ICONES.lixo : "",
  };
  const icone = (id) => {
    const s = document.querySelector('.attr[data-attr="' + id + '"] .attr-icon svg');
    return s ? s.outerHTML : "";
  };
  const radar = (itens, vals) => {
    const n = itens.length;
    const pt = (i, r) => {
      const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
      return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
    };
    const fmt = (p) => p.map((v) => v.toFixed(1)).join(",");
    const poli = (r) => itens.map((_, i) => fmt(pt(i, r))).join(" ");
    const area = vals.map((v, i) => fmt(pt(i, 30 * v))).join(" ");
    const chips = itens
      .map(([id, cor], i) => {
        const [x, y] = pt(i, 38);
        return '<span class="tp-ic" style="left:' + x.toFixed(1) + "%;top:" + y.toFixed(1) + '%"></span>';
      })
      .join("");
    return (
      '<div class="tp-radarwrap"><div class="tp-radar"><svg viewBox="0 0 100 100"><polygon class="anel" points="' + poli(30) +
      '"/><polygon class="anel" points="' + poli(17) + '"/><polygon class="area" points="' + area + '"/></svg>' + chips + "</div></div>"
    );
  };
  const dado = (n) => '<svg viewBox="0 0 24 24">' + (DIE_SHAPES[n] || "") + "</svg>";

  const ATR = ["forca", "agilidade", "precisao", "intelecto", "vigor"].map((k) => [k, "var(--attr-" + k + ")"]);
  const OCU = ["vinculo", "fervor", "desejo", "memoria"].map((k) => [k, "var(--oculto-" + k + ")"]);

  const perfil =
    '<div class="tp-grade">' +
    '<div class="tp-topo"><span class="tp-avatar"></span><div class="tp-id"><span class="tp-linha"></span>' +
    '<span class="tp-barra"><b></b></span><span class="tp-barra san"><b></b></span></div></div>' +
    '<div class="tp-sec tp-atr"><span class="tp-titulo"></span>' + radar(ATR, [0.8, 0.55, 0.7, 0.9, 0.6]) + "</div>" +
    '<div class="tp-sec tp-ocu"><span class="tp-titulo"></span>' + radar(OCU, [0.6, 0.9, 0.5, 0.75]) + "</div>" +
    '<div class="tp-sec tp-peri"><span class="tp-titulo"></span>' +
    [70, 45, 85, 55, 65, 40, 75].map((w) => '<span class="tp-per"><i></i><b style="width:' + w + '%"></b></span>').join("") + "</div>" +
    '<div class="tp-sec tp-vinc"><span class="tp-titulo"></span><div class="tp-vgrid">' +
    [0, 1, 2, 3].map(() => "<span></span>").join("") +
    "</div></div></div>";

  const m = typeof MOLDES !== "undefined" ? MOLDES.m : null;
  const slotsIc = [A.ICONE_ITEM, A.ESCUDO_MINI, A.ICONE_ITEM, A.ICONE_ITEM];
  const status =
    '<div class="tp-grade"><div class="tp-st">' +
    '<div class="tp-corpo-col"><div class="tp-figc">' + (m ? '<span class="tp-corpo" role="img" aria-label="Corpo"></span>' : "") + "</div>" +
    '<div class="tp-slots">' + slotsIc.map(() => '<span class="tp-slot"></span>').join("") + "</div></div>" +
    '<div class="tp-inv"><span class="tp-titulo"></span><div class="tp-peso"><span class="tp-linha" style="width:40%"></span>' +
    '<span class="tp-barra"><b></b></span></div><div class="tp-invg">' +
    Array.from({ length: 16 }, (_, i) => (i < 5 || i === 8 ? '<span class="tp-cel"></span>' : '<span class="tp-cel vazio"></span>')).join("") +
    "</div></div></div></div>";

  const POS = [[50, 8, 20], [86, 30, 10], [86, 70, 12], [50, 92, 6], [14, 70, 8], [14, 30, 4]];
  const rolagens =
    '<div class="tp-grade"><div class="tp-arenawrap"><div class="tp-arena">' +
    '<svg viewBox="0 0 100 100"><polygon class="oct-main" points="95.27,68.75 68.75,95.27 31.25,95.27 4.73,68.75 4.73,31.25 31.25,4.73 68.75,4.73 95.27,31.25"/>' +
    '<polygon class="oct-inner" points="92.1,67.4 67.4,92.1 32.6,92.1 7.9,67.4 7.9,32.6 32.6,7.9 67.4,7.9 92.1,32.6"/></svg>' +
    POS.map(([x, y, n]) => '<span class="tp-die" style="left:' + x + "%;top:" + y + '%">' + dado(n) + "</span>").join("") +
    '<div class="tp-centro"><span class="tp-linha"></span></div></div></div>' +
    '<div class="tp-rdir"><div class="tp-acoes"><span class="tp-pill"></span><span class="tp-pill"></span></div>' +
    '<div class="tp-bandeja">' + [4, 6, 8, 10, 12, 20, 100].map((n) => '<span>' + dado(n) + "</span>").join("") + "</div>" +
    '<div class="tp-rrow"><span class="tp-rolar"></span><span class="tp-lixo"></span></div>' +
    '<div class="tp-hist"><span class="tp-titulo"></span>' +
    [20, 6, 12].map((n) => '<span class="tp-hl"><i></i><b style="width:' + (30 + n * 2) + '%"></b><em></em></span>').join("") + "</div></div></div>";

  const paginas = [["Perfil", "tp-perfil", perfil], ["Status", "tp-status", status], ["Rolagens", "tp-rolagens", rolagens]];
  tela.innerHTML = paginas
    .map(([nome, cls, html]) => '<div class="tp-pag ' + cls + '" data-nome="' + nome + '"><i class="tp-tint"></i><i class="tp-top"></i>' + html + "</div>")
    .join("");
  const corpo = tela.querySelector(".tp-corpo");
  if (corpo && m) corpo.style.setProperty("--mascara", 'url("' + m.img + '")');
  // bolinhas sem texto (o nome fica só no aria-label)
  pontos.innerHTML = paginas.map(([nome], i) => '<button type="button" data-i="' + i + '" aria-label="' + nome + '"></button>').join("");
  pontos.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    tela.dataset.manual = "1";
    pontos.dataset.manual = "1";
    tela.querySelectorAll(".tp-pag").forEach((p, i) => p.classList.toggle("on", i === +b.dataset.i));
    pontos.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
  });
}
// Ao abrir, a prévia volta a alternar sozinha
function reiniciarPreviaTema() {
  const tela = document.getElementById("tpTela");
  const pontos = document.getElementById("tpPontos");
  [tela, pontos].forEach((el) => {
    el.removeAttribute("data-manual");
    el.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
  });
}
montarPreviaTema();

// Concluir: guarda o resultado como preset (ou atualiza o preset que estava sendo editado)
function concluirEditorTema() {
  if (themeEditor.classList.contains("open") && state.tema) {
    const p = state.tema;
    const s = state.tema2 || apoioPadrao(p);
    if (presetEditando) {
      const mudou = !temaAoAbrir || p !== temaAoAbrir.p || s !== temaAoAbrir.s;
      presets = presets.filter((x) => x === presetEditando || !(x.p === p && x.s === s)); // sem repetidos
      gravarPresets();
      if (mudou) aviso("Preset atualizado.");
    } else if (temaAoAbrir && (p !== temaAoAbrir.p || s !== temaAoAbrir.s)) {
      if (!presets.some((x) => x.p === p && x.s === s)) {
        presets.push({ p, s });
        gravarPresets();
        aviso("Preset salvo.");
      }
      mostrarAbaTema("salvos");
    }
  }
  alternarEditorTema(false);
  renderTemaOpcoes(false);
}

// Enquanto personaliza, as cores valem na hora; se for um preset, ele é alterado junto
function mudarCoresEditor(cor, apoio) {
  if (presetEditando) {
    presetEditando.p = cor;
    presetEditando.s = apoio;
    gravarPresets();
  }
  escolherTema(cor, apoio, false);
}

themeEditor.addEventListener("click", (e) => {
  if (e.target === themeEditor) concluirEditorTema();
});
document.getElementById("themeEditorFechar").addEventListener("click", concluirEditorTema);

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
  mudarCoresEditor(cor, themeCustom2.value.toLowerCase());
  pintarSplitTema();
});
themeCustom2.addEventListener("input", () => {
  apoioManual = true;
  mudarCoresEditor(themeCustom.value.toLowerCase(), themeCustom2.value.toLowerCase());
  pintarSplitTema();
});
themeModal.addEventListener("click", (e) => {
  if (e.target === themeModal) themeModal.classList.remove("open");
});

/* ----- Fundo do tema: fundos animados ou imagem própria ----- */
// Cada página tem uma camada de efeitos (.fx); o fundo entra nela, atrás da luz do tema
document.querySelectorAll(".page-fx .fx").forEach((fx) => {
  const d = document.createElement("div");
  d.className = "fx-fundo";
  fx.prepend(d);
});

const fundoScroll = document.getElementById("fundoScroll");
const fundoFile = document.getElementById("fundoFile");
const raizEstilo = document.documentElement.style;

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
  const url = id === "custom" ? state.fundoImg : null;
  if (meu !== fundoToken) return; // chegou outra escolha enquanto carregava
  limparFundoVisual(); // sai de qualquer tema animado antes de mostrar a imagem (senão os dois se misturam)
  if (!url) return;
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
const pvExtra = (f = state) => (f.vigor.cur || 0) * PV_POR_VIGOR;
// Máximo real da barra (para o PV: máximo base + Vigor)
const maxReal = (b, f = state) => b.max + (b === f.pv ? pvExtra(f) : 0);

// Estado da Sanidade: Obsessão a partir de 20; Tremor se passar do Intelecto
function sanState() {
  const san = state.san.cur;
  if (san >= SAN_OBSESSAO) return "obsessao";
  if (san > state.intelecto.cur) return "tremor";
  return "";
}

/* ----- Gráficos radar ----- */
// ficha e root: permitem desenhar o mesmo gráfico para uma criatura do Bestiário
function renderChart(ch, ficha = state, root = document.getElementById(ch.id)) {
  const n = ch.keys.length;
  const pt = (r, i) => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [ch.cx + r * Math.cos(a), ch.cy + r * Math.sin(a)];
  };
  const f = (p) => p[0].toFixed(2) + " " + p[1].toFixed(2);
  const poly = (radii) =>
    radii.map((r, i) => (i ? "L" : "M") + f(pt(r, i))).join(" ") + " Z";

  const vals = ch.keys.map((k) => ficha[k].cur);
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
    const gid = root.id + "-g" + i;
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
  CHARTS.forEach((ch) => renderChart(ch));
}

/* ----- Barras ----- */
// Estado da Sanidade na última desenhada (null = ficha recém-aberta: não toca som)
let sanAnt = null;
function renderBars() {
  document.querySelectorAll("#perfil .bar").forEach((el) => {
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
let alvo = state; // ficha editada no popup (personagem ou criatura)
let aoMudar = null;

const diceFields = document.getElementById("diceFields");
const dicePicker = document.getElementById("dicePicker");
const dicePreview = document.getElementById("dicePreview");
const qtdInput = document.getElementById("qtdInput");
const bonusInput = document.getElementById("bonusInput");

/* ----- Barras e atributos ----- */
function clampBar(b) {
  if ("max" in b) {
    b.max = Math.max(1, Math.round(b.max) || 1);
    b.cur = Math.min(maxReal(b, alvo), Math.max(0, Math.round(b.cur) || 0));
  } else {
    b.cur = Math.max(0, Math.round(b.cur) || 0);
  }
}

function syncModal() {
  const b = alvo[editing];
  curInput.value = b.cur;
  maxInput.value = b.max ?? "";
  const extra = editing === "pv" ? pvExtra(alvo) : 0;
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
  if (aoMudar) aoMudar();
}

function openModal(key, ficha = state, depois = null) {
  editing = key;
  alvo = ficha;
  aoMudar = depois;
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
    const b = alvo[editing];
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
  const b = alvo[editing];
  b.cur = parseInt(curInput.value, 10);
  clampBar(b);
  syncModal();
});
maxInput.addEventListener("change", () => {
  const b = alvo[editing];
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
   12 · NAVEGAÇÃO ENTRE PÁGINAS
   ======================================================================== */

const pager = document.getElementById("pager");
const buttons = [...document.querySelectorAll("#nav button:not(.nav-menu)")];

function setPage(i) {
  const id = pager.children[i]?.id;
  if (!id || document.body.dataset.page === id) return; // evita refazer tudo a cada evento de scroll
  document.body.dataset.page = id;
  if (id === "rolagens" && window.refreshRolagens) window.refreshRolagens();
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
function gerarThumb(src, cb, rec) {
  if (!src) return cb("");
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    if (rec) {
      // Só a parte recortada (quadrada); num GIF vale o primeiro quadro
      const sw = rec.w * img.width;
      const sh = rec.h * img.height;
      c.width = c.height = Math.max(1, Math.round(Math.min(200, sw)));
      c.getContext("2d").drawImage(img, rec.x * img.width, rec.y * img.height, sw, sh, 0, 0, c.width, c.height);
    } else {
      const escala = Math.min(1, 200 / Math.max(img.width, img.height));
      c.width = Math.max(1, Math.round(img.width * escala));
      c.height = Math.max(1, Math.round(img.height * escala));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    }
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
  }, state.imagemCrop);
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
      }, recorteValido(d.imagemCrop));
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
    }, st.imagemCrop);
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
  if (window.renderParanormal) window.renderParanormal();
  if (window.renderSocial) window.renderSocial();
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
  const canvasAtual = () => {
    const id = document.body.dataset.page;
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