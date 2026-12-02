/* =====================================================================
   PAINEL DO PRESSKIT — o cliente edita tudo por aqui
   Com Supabase: login + dados no banco + fotos no Storage.
   Sem Supabase: modo demonstração (salva no navegador).
   ===================================================================== */

(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DEMO = !supabaseConfigurado();
  const sb = !DEMO && window.supabase ? window.supabase.createClient(SUPABASE.url, SUPABASE.chave) : null;

  let D = null;            // conteúdo em edição
  let alterado = false;
  let secaoAtual = "inicio";

  /* ---------- Utilidades ---------- */
  const getP = (p) => p.split(".").reduce((a, k) => (a == null ? undefined : a[k]), D);
  function setP(p, v) {
    const ks = p.split("."), ultimo = ks.pop();
    let o = D;
    ks.forEach((k, i) => {
      if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1] ?? ultimo) ? [] : {};
      o = o[k];
    });
    o[ultimo] = v;
  }
  const previa = (u) => (!u ? "" : /^(https?:|data:|blob:)/.test(u) ? u : "../" + u);
  const slug = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
  const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const cssPadrao = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  let toastTimer;
  function toast(msg, erro) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "toast visivel" + (erro ? " erro" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.className = "toast"), erro ? 6000 : 3000);
  }
  const carregando = (on) => ($("#carregandoTela").hidden = !on);

  function marcar(v) {
    alterado = v;
    const s = $("#status");
    s.textContent = v ? "● Alterações não salvas" : "✓ Tudo salvo";
    s.className = "status " + (v ? "pendente" : "salvo");
  }

  function traduzirErro(e) {
    const m = String((e && (e.message || e.error_description)) || e || "");
    if (/Invalid login credentials/i.test(m)) return "E-mail ou senha incorretos.";
    if (/Email logins are disabled|provider is not enabled/i.test(m)) return "O login por e-mail está desligado no Supabase (Authentication › Sign In / Providers › Email). Peça ao responsável pelo site para ligar.";
    if (/Email not confirmed/i.test(m)) return "E-mail ainda não confirmado. Confira sua caixa de entrada.";
    if (/relation .*does not exist|Could not find the table/i.test(m)) return "O banco ainda não foi preparado (rode o arquivo supabase/setup.sql no Supabase).";
    if (/row-level security|violates|permission|not authorized|Unauthorized/i.test(m)) return "Sem permissão. Este e-mail não está autorizado a editar o site.";
    if (/Payload too large|exceeded the maximum allowed size|too large/i.test(m)) return "Arquivo grande demais para o plano gratuito (máx. 50 MB).";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Sem conexão com a internet ou com o Supabase.";
    if (/Password should be/i.test(m)) return "A senha precisa ter pelo menos 8 caracteres.";
    return m || "Algo deu errado. Tente novamente.";
  }

  /* =================== CAMPOS =================== */
  function texto(path, rotulo, o = {}) {
    const v = getP(path);
    return `<label class="campo">${rotulo}
      <input type="${o.tipo || "text"}" data-path="${path}" ${o.numero ? 'data-numero="1"' : ""}
        value="${esc(v ?? "")}" placeholder="${esc(o.ph || "")}" ${o.attrs || ""}>
      ${o.ajuda ? `<span class="ajuda">${o.ajuda}</span>` : ""}</label>`;
  }
  function area(path, rotulo, o = {}) {
    return `<label class="campo">${rotulo}
      <textarea data-path="${path}" rows="${o.linhas || 3}" placeholder="${esc(o.ph || "")}">${esc(getP(path) ?? "")}</textarea>
      ${o.ajuda ? `<span class="ajuda">${o.ajuda}</span>` : ""}</label>`;
  }
  function check(path, rotulo) {
    return `<label class="campo-check"><input type="checkbox" data-path="${path}" ${getP(path) !== false && getP(path) ? "checked" : ""}> ${rotulo}</label>`;
  }
  function faixa(path, rotulo, min, max, passo, unidade, padrao) {
    const v = getP(path) === "" || getP(path) == null ? padrao : getP(path);
    return `<label class="campo">${rotulo} <span class="valor" data-valor-de="${path}">${v}${unidade}</span>
      <input type="range" data-path="${path}" data-numero="1" data-unidade="${unidade}" min="${min}" max="${max}" step="${passo}" value="${v}"></label>`;
  }
  function cor(path, rotulo, padrao) {
    const v = getP(path) || padrao;
    return `<label class="campo">${rotulo}
      <span class="campo-cor"><input type="color" data-path="${path}" value="${esc(v)}">
      <input type="text" data-path="${path}" value="${esc(v)}" maxlength="7"></span></label>`;
  }
  function emoji(path, rotulo) {
    return `<label class="campo campo-emoji">${rotulo}<input data-path="${path}" value="${esc(getP(path) ?? "")}" maxlength="4"
      title="Dica: no Windows aperte Windows + . (ponto) para abrir os emojis"></label>`;
  }
  function midia(path, rotulo, tipo = "imagem", ajuda = "") {
    const v = getP(path);
    const prev = !v ? (tipo === "video" ? "Sem vídeo" : "Sem imagem")
      : tipo === "video" ? `<video src="${esc(previa(v))}" muted loop autoplay playsinline></video>`
      : `<img src="${esc(previa(v))}" alt="" onerror="this.replaceWith('Imagem não encontrada')">`;
    return `<div class="campo">${rotulo}
      <div class="campo-midia"><div class="previa">${prev}</div>
        <div class="acoes">
          <button type="button" class="btn btn-primario btn-pequeno" data-enviar="${path}" data-tipo="${tipo}">
            ${tipo === "video" ? "🎬 Enviar vídeo" : "📷 Enviar imagem"}</button>
          ${v ? `<button type="button" class="btn btn-perigo btn-pequeno" data-limpar="${path}">Remover</button>` : ""}
        </div></div>
      ${ajuda ? `<span class="ajuda">${ajuda}</span>` : ""}</div>`;
  }
  function campo(c, p) {
    switch (c.tipo) {
      case "emoji": return emoji(p, c.rotulo);
      case "imagem": return midia(p, c.rotulo, "imagem", c.ajuda);
      case "area": return area(p, c.rotulo, c);
      case "numero": return texto(p, c.rotulo, { ...c, tipo: "number", numero: true });
      case "data": return texto(p, c.rotulo, { ...c, tipo: "date" });
      case "hora": return texto(p, c.rotulo, { ...c, tipo: "time" });
      case "url": return texto(p, c.rotulo, { ...c, tipo: "url" });
      default: return texto(p, c.rotulo, c);
    }
  }
  function botoesItem(path, i, total) {
    return `${i > 0 ? `<button type="button" class="btn-icone" data-mover="${path}" data-i="${i}" data-dir="-1" title="Subir">↑</button>` : ""}
      ${i < total - 1 ? `<button type="button" class="btn-icone" data-mover="${path}" data-i="${i}" data-dir="1" title="Descer">↓</button>` : ""}
      <button type="button" class="btn-icone perigo" data-del="${path}" data-i="${i}" title="Remover">✕</button>`;
  }
  function lista(path, campos, o) {
    const itens = getP(path) || [];
    return `<div class="lista">${itens.map((it, i) => campos
      ? `<div class="item"><div class="item-topo"><strong>${o.nomeItem} ${i + 1}${o.resumo ? " · " + esc(o.resumo(it)) : ""}</strong>
           ${botoesItem(path, i, itens.length)}</div>
           <div class="grade">${campos.map((c) => campo(c, `${path}.${i}.${c.k}`)).join("")}</div></div>`
      : `<div class="item-linha"><textarea data-path="${path}.${i}" rows="${o.linhas || 2}">${esc(it)}</textarea>
           ${botoesItem(path, i, itens.length)}</div>`).join("")}
      ${!itens.length ? `<p class="ajuda">Nenhum item ainda.</p>` : ""}</div>
      <div><button type="button" class="btn btn-contorno" data-add="${path}">+ ${o.textoAdd}</button></div>`;
  }
  const bloco = (titulo, corpo, ajuda) =>
    `<section class="bloco"><h2>${titulo}</h2>${ajuda ? `<p class="ajuda">${ajuda}</p>` : ""}${corpo}</section>`;
  const grade = (...c) => `<div class="grade">${c.join("")}</div>`;

  /* Modelos de itens novos */
  const NOVOS = {
    "apresentacao.paragrafos": () => "",
    "apresentacao.numeros": () => ({ valor: "", legenda: "" }),
    servicos: () => ({ icone: "🎵", titulo: "", texto: "" }),
    integrantes: () => ({ nome: "", funcao: "", foto: "", instagram: "" }),
    videos: () => ({ titulo: "", link: "" }),
    agenda: () => ({ data: hojeISO(), hora: "21:00", duracaoHoras: 3, titulo: "", local: "", endereco: "", ingressos: "" }),
    "rider.canais": () => ({ canal: (getP("rider.canais") || []).length + 1, instrumento: "", microfone: "", obs: "" }),
    "rider.necessidades": () => "",
  };

  /* =================== CORES =================== */
  const PRESETS = [
    { nome: "Dourado samba",   primaria: "#f5b301", secundaria: "#e4572e", acento: "#1db954", textoBotao: "#1a1208", palcoPiso: "#2a2118" },
    { nome: "Azul noite",      primaria: "#3fa7ff", secundaria: "#6c5ce7", acento: "#1db954", textoBotao: "#ffffff", palcoPiso: "#151b2b" },
    { nome: "Vermelho paixão", primaria: "#ff3b3b", secundaria: "#ff8a00", acento: "#1db954", textoBotao: "#ffffff", palcoPiso: "#2a1515" },
    { nome: "Verde e rosa",    primaria: "#2ecc71", secundaria: "#ff4fa3", acento: "#1db954", textoBotao: "#0b1a10", palcoPiso: "#142219" },
    { nome: "Roxo neon",       primaria: "#b06cff", secundaria: "#ff4fd8", acento: "#1db954", textoBotao: "#ffffff", palcoPiso: "#1d1529" },
    { nome: "Prata elegante",  primaria: "#d9d9d9", secundaria: "#8c8c8c", acento: "#1db954", textoBotao: "#111111", palcoPiso: "#202020" },
  ];
  const VARS_COR = { primaria: "--cor-primaria", secundaria: "--cor-secundaria", acento: "--cor-acento", textoBotao: "--cor-texto-botao", palcoPiso: "--palco-piso" };
  const PADRAO_COR = {};
  function lerPadroesCss() {
    Object.entries(VARS_COR).forEach(([k, v]) => (PADRAO_COR[k] = normalizarHex(cssPadrao(v))));
  }
  function normalizarHex(c) {
    c = String(c).trim();
    if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map((x) => x + x).join("").toLowerCase();
    return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : "#000000";
  }
  function corAtual(k) { return (D.tema && D.tema[k]) || PADRAO_COR[k]; }
  function atualizarPrevia() {
    const p = document.querySelector(".previa-cores");
    if (!p) return;
    p.style.setProperty("--pv-pri", corAtual("primaria"));
    p.style.setProperty("--pv-sec", corAtual("secundaria"));
    p.style.setProperty("--pv-ace", corAtual("acento"));
    p.style.setProperty("--pv-txt", corAtual("textoBotao"));
  }
  function reaplicarTema() {
    Object.values(VARS_COR).forEach((v) => document.documentElement.style.removeProperty(v));
    aplicarTema(D.tema);
  }

  /* =================== PALCO (rider) =================== */
  const EMOJIS = ["🎤", "🪕", "🥁", "🎸", "🎹", "🎺", "🎷", "🎻", "🔈", "🎧", "🎛️", "🔌", "💡", "🪑"];
  const emojiEscolhido = {};
  function palcoHTML(chave) {
    const path = `rider.${chave}.itens`;
    const itens = getP(path) || [];
    const circ = chave === "palco360";
    emojiEscolhido[path] = emojiEscolhido[path] || "🎤";
    return `
      <div class="add-palco">
        <div class="emojis-rapidos">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}" data-para="${path}" class="${e === emojiEscolhido[path] ? "ativo" : ""}">${e}</button>`).join("")}</div>
      </div>
      <div class="add-palco">
        <input placeholder="Nome do item (ex.: Surdo, Retorno 4)" data-novo-nome="${path}">
        <button type="button" class="btn btn-primario btn-pequeno" data-add-palco="${path}">+ Colocar no palco</button>
      </div>
      <p class="ajuda">Arraste os itens para posicionar. Duplo clique renomeia. ✕ remove.</p>
      ${circ ? "" : `<span class="palco-legenda">Fundo do palco</span>`}
      <div class="palco ${circ ? "palco-360" : "palco-frente"}" data-palco-path="${path}" data-circular="${circ}">
        ${itens.map((it, i) => `
          <div class="palco-item" data-i="${i}" style="left:${Number(it.x) || 50}%;top:${Number(it.y) || 50}%">
            <span class="pi-icone">${esc(it.icone)}</span><span class="pi-nome">${esc(it.nome)}</span>
            <button type="button" class="pi-remover" data-del-palco="${path}" data-i="${i}" aria-label="Remover">×</button>
          </div>`).join("")}
      </div>
      ${circ ? `<span class="palco-legenda">Público em volta</span>` : `<span class="palco-legenda">Frente do palco · Público</span>`}`;
  }

  /* =================== SEÇÕES =================== */
  const SECOES = [
    { id: "inicio", icone: "🏠", titulo: "Início e logo", html: () =>
      bloco("Nome e textos do topo", grade(
        texto("grupo.nome", "Nome do grupo"),
        texto("grupo.nomeDestaque", "Parte do nome em destaque", { ajuda: "Pedaço do nome que fica colorido (ou deixe vazio)." }),
        texto("grupo.estilo", "Estilo musical", { ph: "Pagode · Samba" }),
        texto("grupo.cidade", "Cidade", { ph: "Cidade - UF" })) +
        area("grupo.slogan", "Frase de apresentação", { linhas: 2 })) +
      bloco("Logo", midia("logo", "Logo do grupo", "imagem", "PNG com fundo transparente fica melhor. Sem logo, o site mostra o nome em letras.") +
        grade(faixa("tema.logoTopo", "Tamanho da logo no menu", 30, 120, 2, "px", parseInt(cssPadrao("--logo-topo-altura")) || 48),
              faixa("tema.logoInicio", "Tamanho da logo no início", 120, 600, 10, "px", parseInt(cssPadrao("--logo-inicio-altura")) || 280))) +
      bloco("Vídeo e imagem de fundo",
        midia("videoFundo", "Vídeo de fundo", "video", "MP4 de 10 a 30 segundos, sem som, até 50 MB.") +
        midia("imagemFundo", "Imagem de capa", "imagem", "Aparece enquanto o vídeo carrega (ou no lugar dele, se não houver vídeo).") +
        faixa("tema.videoEscurecer", "Escurecer o vídeo (para o texto aparecer melhor)", 0, 0.9, 0.05, "", parseFloat(cssPadrao("--video-escurecer")) || 0.55)) },

    { id: "cores", icone: "🎨", titulo: "Cores", html: () =>
      bloco("Paletas prontas", `<div class="presets">${PRESETS.map((p, i) =>
        `<button type="button" class="preset" data-preset="${i}"><i style="background:${p.primaria}"></i><i style="background:${p.secundaria}"></i>${p.nome}</button>`).join("")}
        <button type="button" class="preset" data-preset="padrao">↺ Cores originais</button></div>`, "Clique para aplicar e depois ajuste se quiser.") +
      bloco("Cores do site", grade(
        cor("tema.primaria", "Cor principal (botões e destaques)", PADRAO_COR.primaria),
        cor("tema.secundaria", "Cor secundária (degradês)", PADRAO_COR.secundaria),
        cor("tema.textoBotao", "Texto dentro dos botões", PADRAO_COR.textoBotao),
        cor("tema.acento", "Botão do Spotify", PADRAO_COR.acento),
        cor("tema.palcoPiso", "Chão do mapa de palco", PADRAO_COR.palcoPiso))) +
      bloco("Prévia", `<div class="previa-cores"><div class="pc-topo"><div class="pc-titulo">${esc(D.grupo.nome.replace(D.grupo.nomeDestaque || "§§", ""))}<span>${esc(D.grupo.nomeDestaque || "")}</span></div>
        <div class="pc-botoes"><span class="pc-btn">Contratar o show</span><span class="pc-btn pc-btn2">Ouvir no Spotify</span></div></div></div>`),
      depois: atualizarPrevia },

    { id: "apresentacao", icone: "👋", titulo: "Apresentação", html: () =>
      bloco("Foto e título", midia("apresentacao.foto", "Foto de apresentação", "imagem", "De preferência em pé (vertical).") +
        texto("apresentacao.titulo", "Título")) +
      bloco("Texto", lista("apresentacao.paragrafos", null, { textoAdd: "Adicionar parágrafo", linhas: 3 })) +
      bloco("Números de destaque", lista("apresentacao.numeros", [
        { k: "valor", rotulo: "Número", ph: "10+" }, { k: "legenda", rotulo: "Legenda", ph: "anos de estrada" }],
        { nomeItem: "Número", textoAdd: "Adicionar número" }), "Ex.: 10+ anos de estrada, 500 shows. Deixe vazio para esconder.") },

    { id: "servicos", icone: "💼", titulo: "Serviços", html: () =>
      bloco("Serviços oferecidos", lista("servicos", [
        { k: "icone", rotulo: "Ícone", tipo: "emoji" }, { k: "titulo", rotulo: "Título" }, { k: "texto", rotulo: "Descrição", tipo: "area" }],
        { nomeItem: "Serviço", textoAdd: "Adicionar serviço", resumo: (s) => s.titulo }), "Ícone: no Windows aperte Windows + . (ponto) para escolher um emoji.") },

    { id: "integrantes", icone: "👥", titulo: "Integrantes", html: () =>
      bloco("Integrantes do grupo", lista("integrantes", [
        { k: "foto", rotulo: "Foto", tipo: "imagem" }, { k: "nome", rotulo: "Nome" }, { k: "funcao", rotulo: "Instrumento / função" },
        { k: "instagram", rotulo: "Instagram (link)", tipo: "url", ph: "https://instagram.com/..." }],
        { nomeItem: "Integrante", textoAdd: "Adicionar integrante", resumo: (m) => m.nome })) },

    { id: "galeria", icone: "🖼️", titulo: "Galeria de fotos", html: () => {
      const fotos = D.galeria || [];
      return bloco("Fotos", `<div><button type="button" class="btn btn-primario" data-enviar-galeria>📷 Enviar fotos</button>
        <span class="ajuda">Pode selecionar várias de uma vez. Fotos grandes são reduzidas automaticamente.</span></div>
        <div class="galeria-grade">${fotos.map((f, i) => `
          <div class="galeria-foto"><img src="${esc(previa(f))}" alt="" loading="lazy"><span class="num">${i + 1}</span>
            <div class="acoes">${botoesItem("galeria", i, fotos.length)}</div></div>`).join("")}</div>
        ${!fotos.length ? `<p class="ajuda">Nenhuma foto ainda.</p>` : ""}`);
    } },

    { id: "videos", icone: "▶️", titulo: "Vídeos do YouTube", html: () =>
      bloco("Vídeos", lista("videos", [
        { k: "titulo", rotulo: "Título" }, { k: "link", rotulo: "Link do YouTube", tipo: "url", ph: "https://youtube.com/watch?v=..." }],
        { nomeItem: "Vídeo", textoAdd: "Adicionar vídeo", resumo: (v) => v.titulo }), "Cole o link normal do vídeo. Vídeos sem link não aparecem no site.") },

    { id: "musicas", icone: "🎧", titulo: "Spotify", html: () =>
      bloco("Players do Spotify",
        texto("spotify.principal", "Player principal", { tipo: "url", ph: "https://open.spotify.com/artist/...", ajuda: "Pode ser artista, álbum, playlist ou música." }) +
        texto("spotify.secundario", "Segundo player (opcional)", { tipo: "url", ph: "https://open.spotify.com/playlist/..." }) +
        texto("spotify.perfil", "Link do botão “Ouvir no Spotify”", { tipo: "url", ph: "https://open.spotify.com/artist/..." }),
        "No Spotify: clique nos três pontinhos (…) › Compartilhar › Copiar link, e cole aqui.") },

    { id: "agenda", icone: "📅", titulo: "Agenda", html: () =>
      bloco("Shows", check("mostrarShowsPassados", "Mostrar shows que já passaram (ficam apagados)") +
        `<div><button type="button" class="btn btn-contorno btn-pequeno" data-ordenar-agenda>↕ Ordenar por data</button></div>` +
        lista("agenda", [
          { k: "data", rotulo: "Data", tipo: "data" }, { k: "hora", rotulo: "Horário", tipo: "hora" },
          { k: "duracaoHoras", rotulo: "Duração (horas)", tipo: "numero", attrs: 'min="1" max="24"' },
          { k: "titulo", rotulo: "Nome do evento" }, { k: "local", rotulo: "Local" }, { k: "endereco", rotulo: "Endereço" },
          { k: "ingressos", rotulo: "Link de ingressos (opcional)", tipo: "url" }],
          { nomeItem: "Show", textoAdd: "Adicionar show", resumo: (s) => `${(s.data || "").split("-").reverse().join("/")} ${s.titulo || ""}` }),
        "Os visitantes podem salvar cada show (ou a agenda toda) no calendário do celular. Shows antigos somem sozinhos.") },

    { id: "rider", icone: "🎛️", titulo: "Rider técnico", html: () =>
      ["palcoFrente", "palco360"].map((k) => bloco(k === "palco360" ? "Palco 360º" : "Palco de frente",
        check(`rider.${k}.mostrar`, "Mostrar este palco no site") +
        grade(texto(`rider.${k}.titulo`, "Título"), texto(`rider.${k}.dimensoes`, "Tamanho mínimo", { ph: "Mínimo 6m x 4m" })) +
        palcoHTML(k))).join("") +
      bloco("Lista de canais", lista("rider.canais", [
        { k: "canal", rotulo: "Canal", tipo: "numero" }, { k: "instrumento", rotulo: "Instrumento" },
        { k: "microfone", rotulo: "Microfone / entrada" }, { k: "obs", rotulo: "Observação" }],
        { nomeItem: "Canal", textoAdd: "Adicionar canal", resumo: (c) => c.instrumento })) +
      bloco("Necessidades técnicas", lista("rider.necessidades", null, { textoAdd: "Adicionar necessidade", linhas: 1 })) },

    { id: "contato", icone: "📞", titulo: "Contato", html: () =>
      bloco("Contato e redes", grade(
        texto("contato.whatsapp", "WhatsApp (só números)", { ph: "5511987654321", ajuda: "55 + DDD + número, sem espaços." }),
        texto("contato.telefoneExibido", "Telefone como aparece no site", { ph: "(11) 98765-4321" }),
        texto("contato.email", "E-mail", { tipo: "email" }),
        texto("contato.instagram", "Instagram (link)", { tipo: "url", ph: "https://instagram.com/..." }),
        texto("contato.facebook", "Facebook (link)", { tipo: "url" }),
        texto("contato.tiktok", "TikTok (link)", { tipo: "url" })) +
        area("contato.mensagemWhats", "Mensagem automática do WhatsApp", { linhas: 2 })) },

    { id: "conta", icone: "🔐", titulo: "Minha conta", html: () =>
      (DEMO ? "" : bloco("Trocar senha", `<form id="formTrocarSenha" class="grade">
          <label class="campo">Nova senha<input type="password" id="trocarSenha" minlength="8" autocomplete="new-password" required></label>
          <div style="align-self:end"><button class="btn btn-primario" type="submit">Salvar nova senha</button></div></form>`)) +
      bloco("Cópia de segurança", `<div class="presets">
          <button type="button" class="btn btn-contorno" data-backup>⬇️ Baixar cópia de segurança</button>
          <button type="button" class="btn btn-contorno" data-restaurar-backup>⬆️ Carregar cópia de segurança</button></div>`,
        "Guarde uma cópia de tudo (textos, links, agenda) num arquivo. Fotos e vídeos continuam no servidor.") +
      bloco("Recomeçar", `<div><button type="button" class="btn btn-perigo" data-padrao>Voltar ao conteúdo de exemplo</button></div>`,
        "Substitui tudo pelo conteúdo de exemplo. Só vale depois de clicar em Salvar.") },
  ];

  /* =================== RENDER =================== */
  function montarNav() {
    $("#navSecoes").innerHTML = SECOES.map((s) => `<button type="button" data-secao="${s.id}">${s.icone} ${s.titulo}</button>`).join("");
  }
  function render(id, manterRolagem) {
    const s = SECOES.find((x) => x.id === id) || SECOES[0];
    const y = scrollY;
    secaoAtual = s.id;
    document.querySelectorAll("#navSecoes button").forEach((b) => b.classList.toggle("ativo", b.dataset.secao === s.id));
    $("#tituloSecao").textContent = `${s.icone} ${s.titulo}`;
    $("#secao").innerHTML = s.html();
    if (s.depois) s.depois();
    scrollTo(0, manterRolagem ? y : 0);
  }
  const rerender = () => render(secaoAtual, true);

  /* =================== EVENTOS DOS CAMPOS =================== */
  function aoDigitar(e) {
    const el = e.target;
    const path = el.dataset && el.dataset.path;
    if (!path) return;
    let v = el.type === "checkbox" ? el.checked : el.value;
    if (el.dataset.numero && v !== "") v = Number(v);
    if (el.type === "text" && el.closest(".campo-cor")) {
      if (!/^#[0-9a-f]{6}$/i.test(v)) return; // espera terminar de digitar a cor
      v = v.toLowerCase();
    }
    setP(path, v);
    marcar(true);
    // Sincroniza campos iguais (cor: seletor + texto) e o rótulo de valor
    document.querySelectorAll(`[data-path="${path}"]`).forEach((o) => { if (o !== el && o.type !== "checkbox") o.value = v; });
    const rot = document.querySelector(`[data-valor-de="${path}"]`);
    if (rot) rot.textContent = v + (el.dataset.unidade || "");
    if (path.startsWith("tema.")) { reaplicarTema(); atualizarPrevia(); }
  }
  $("#secao").addEventListener("input", aoDigitar);
  $("#secao").addEventListener("change", (e) => { if (e.target.type === "checkbox") aoDigitar(e); });

  function escolherArquivo(aceita, multiplo, cb) {
    const inp = $("#arquivo");
    inp.value = "";
    inp.accept = aceita;
    inp.multiple = multiplo;
    inp.onchange = () => inp.files.length && cb([...inp.files]);
    inp.click();
  }

  $("#secao").addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;

    if (d.add !== undefined) {
      const arr = getP(d.add) || [];
      arr.push(NOVOS[d.add] ? NOVOS[d.add]() : "");
      setP(d.add, arr); marcar(true); rerender();
      const itens = document.querySelectorAll(`[data-path^="${d.add}.${arr.length - 1}"]`);
      if (itens[0]) itens[0].focus();
    } else if (d.del !== undefined) {
      if (!confirm("Remover este item?")) return;
      getP(d.del).splice(+d.i, 1); marcar(true); rerender();
    } else if (d.mover !== undefined) {
      const arr = getP(d.mover), i = +d.i, j = i + +d.dir;
      [arr[i], arr[j]] = [arr[j], arr[i]]; marcar(true); rerender();
    } else if (d.limpar !== undefined) {
      setP(d.limpar, ""); marcar(true); rerender();
    } else if (d.enviar !== undefined) {
      const video = d.tipo === "video";
      escolherArquivo(video ? "video/mp4,video/webm" : "image/*", false, async ([f]) => {
        try {
          carregando(true);
          const url = await enviarArquivo(f, d.enviar.split(".")[0]);
          setP(d.enviar, url); marcar(true); rerender();
          toast("Arquivo enviado. Clique em Salvar para publicar.");
        } catch (err) { toast(traduzirErro(err), true); } finally { carregando(false); }
      });
    } else if (d.enviarGaleria !== undefined) {
      escolherArquivo("image/*", true, async (files) => {
        carregando(true);
        let ok = 0;
        for (const f of files) {
          try { D.galeria = D.galeria || []; D.galeria.push(await enviarArquivo(f, "galeria")); ok++; }
          catch (err) { toast(`${f.name}: ${traduzirErro(err)}`, true); }
        }
        carregando(false);
        if (ok) { marcar(true); rerender(); toast(`${ok} foto(s) enviada(s). Clique em Salvar para publicar.`); }
      });
    } else if (d.preset !== undefined) {
      const p = d.preset === "padrao" ? { primaria: "", secundaria: "", acento: "", textoBotao: "", palcoPiso: "" } : PRESETS[+d.preset];
      D.tema = D.tema || {};
      Object.keys(VARS_COR).forEach((k) => (D.tema[k] = p[k]));
      marcar(true); reaplicarTema(); rerender();
    } else if (d.ordenarAgenda !== undefined) {
      (D.agenda || []).sort((a, b2) => `${a.data} ${a.hora}`.localeCompare(`${b2.data} ${b2.hora}`));
      marcar(true); rerender();
    } else if (d.emoji !== undefined) {
      emojiEscolhido[d.para] = d.emoji;
      b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("ativo", x === b));
    } else if (d.addPalco !== undefined) {
      const inp = document.querySelector(`[data-novo-nome="${d.addPalco}"]`);
      const nome = inp.value.trim();
      if (!nome) { inp.focus(); toast("Digite o nome do item.", true); return; }
      const arr = getP(d.addPalco) || [];
      arr.push({ icone: emojiEscolhido[d.addPalco] || "🎤", nome, x: 50, y: 50 });
      setP(d.addPalco, arr); marcar(true); rerender();
    } else if (d.delPalco !== undefined) {
      getP(d.delPalco).splice(+d.i, 1); marcar(true); rerender();
    } else if (d.backup !== undefined) {
      const blob = new Blob([JSON.stringify(D, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `presskit-${slug(D.grupo.nome)}-${hojeISO()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } else if (d.restaurarBackup !== undefined) {
      escolherArquivo("application/json,.json", false, async ([f]) => {
        try {
          const obj = JSON.parse(await f.text());
          if (!obj || typeof obj !== "object" || !obj.grupo) throw new Error("Arquivo inválido.");
          D = mesclarDados(CONFIG, obj); marcar(true); reaplicarTema(); render("inicio");
          toast("Cópia carregada. Clique em Salvar para publicar.");
        } catch (err) { toast("Não foi possível ler o arquivo: " + traduzirErro(err), true); }
      });
    } else if (d.padrao !== undefined) {
      if (!confirm("Substituir TODO o conteúdo pelo exemplo? (só vale depois de Salvar)")) return;
      D = mesclarDados(CONFIG, {}); marcar(true); reaplicarTema(); render("inicio");
    }
  });

  /* Renomear item do palco (duplo clique) */
  $("#secao").addEventListener("dblclick", (e) => {
    const item = e.target.closest(".palco-item");
    if (!item) return;
    const path = item.parentElement.dataset.palcoPath;
    const it = getP(path)[+item.dataset.i];
    const nome = prompt("Nome do item:", it.nome);
    if (nome === null) return;
    it.nome = nome.trim() || it.nome;
    const ic = prompt("Ícone (emoji):", it.icone);
    if (ic && ic.trim()) it.icone = ic.trim();
    marcar(true); rerender();
  });

  /* Arrastar itens do palco */
  let arrasto = null;
  $("#secao").addEventListener("pointerdown", (e) => {
    const item = e.target.closest(".palco-item");
    if (!item || e.target.closest(".pi-remover")) return;
    e.preventDefault();
    const palco = item.parentElement;
    arrasto = { item, palco, it: getP(palco.dataset.palcoPath)[+item.dataset.i], circ: palco.dataset.circular === "true" };
    item.setPointerCapture(e.pointerId);
  });
  $("#secao").addEventListener("pointermove", (e) => {
    if (!arrasto) return;
    const r = arrasto.palco.getBoundingClientRect();
    let x = ((e.clientX - r.left) / r.width) * 100;
    let y = ((e.clientY - r.top) / r.height) * 100;
    if (arrasto.circ) {
      const dx = x - 50, dy = y - 50, dist = Math.hypot(dx, dy), max = 44;
      if (dist > max) { x = 50 + (dx / dist) * max; y = 50 + (dy / dist) * max; }
    } else {
      x = Math.min(96, Math.max(4, x)); y = Math.min(94, Math.max(6, y));
    }
    arrasto.it.x = Math.round(x); arrasto.it.y = Math.round(y);
    arrasto.item.style.left = arrasto.it.x + "%";
    arrasto.item.style.top = arrasto.it.y + "%";
  });
  const soltar = () => { if (arrasto) { arrasto = null; marcar(true); } };
  $("#secao").addEventListener("pointerup", soltar);
  $("#secao").addEventListener("pointercancel", soltar);

  /* Trocar senha */
  $("#secao").addEventListener("submit", async (e) => {
    if (e.target.id !== "formTrocarSenha") return;
    e.preventDefault();
    try {
      carregando(true);
      const { error } = await sb.auth.updateUser({ password: $("#trocarSenha").value });
      if (error) throw error;
      $("#trocarSenha").value = "";
      toast("Senha alterada!");
    } catch (err) { toast(traduzirErro(err), true); } finally { carregando(false); }
  });

  /* =================== ARQUIVOS =================== */
  async function reduzirImagem(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return file;
    const max = 2000;
    if (bmp.width <= max && bmp.height <= max && file.size < 1.5e6) return file;
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const tipo = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise((r) => c.toBlob(r, tipo, 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, tipo === "image/png" ? ".png" : ".jpg"), { type: tipo });
  }
  const lerDataURL = (f) => new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = erro; r.readAsDataURL(f); });

  async function enviarArquivo(file, pasta) {
    if (file.type.startsWith("image/")) file = await reduzirImagem(file);
    if (file.size > 50 * 1024 * 1024) throw new Error("Arquivo maior que 50 MB. Diminua o arquivo e tente de novo.");
    if (DEMO) {
      if (file.size > 2.5 * 1024 * 1024) throw new Error("No modo demonstração o limite é 2,5 MB por arquivo.");
      return lerDataURL(file);
    }
    const nome = `${pasta}/${Date.now()}-${slug(file.name) || "arquivo"}`;
    const { error } = await sb.storage.from("midia").upload(nome, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
    if (error) throw error;
    return sb.storage.from("midia").getPublicUrl(nome).data.publicUrl;
  }

  /* =================== CARREGAR / SALVAR =================== */
  async function carregarDadosPainel() {
    let salvo = null;
    if (DEMO) {
      try { salvo = JSON.parse(localStorage.getItem(CHAVE_DEMO) || "null"); } catch (e) {}
    } else {
      const { data, error } = await sb.from("presskit").select("dados").eq("id", 1).maybeSingle();
      if (error) throw error;
      salvo = data && data.dados && Object.keys(data.dados).length ? data.dados : null;
    }
    D = mesclarDados(CONFIG, salvo || {});
    reaplicarTema();
  }

  async function salvar() {
    const btn = $("#btnSalvar");
    btn.disabled = true; carregando(true);
    try {
      if (DEMO) {
        try { localStorage.setItem(CHAVE_DEMO, JSON.stringify(D)); }
        catch (e) { throw new Error("O navegador não tem espaço para tantas imagens no modo demonstração."); }
      } else {
        const { data, error } = await sb.from("presskit")
          .update({ dados: D, atualizado: new Date().toISOString() }).eq("id", 1).select("id");
        if (error) throw error;
        if (!data || !data.length) throw new Error("permission");
      }
      marcar(false);
      toast(DEMO ? "Salvo neste navegador." : "Salvo! O site já está atualizado.");
    } catch (err) { toast(traduzirErro(err), true); }
    finally { btn.disabled = false; carregando(false); }
  }
  $("#btnSalvar").addEventListener("click", salvar);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !$("#app").hidden) { e.preventDefault(); salvar(); }
  });
  addEventListener("beforeunload", (e) => { if (alterado) { e.preventDefault(); e.returnValue = ""; } });

  /* =================== LOGIN =================== */
  function mostrarTela(id) {
    ["telaLogin", "telaNovaSenha", "app"].forEach((t) => ($("#" + t).hidden = t !== id));
  }
  function msgLogin(t, tipo, el = "#loginMsg") { const m = $(el); m.textContent = t; m.className = "msg " + (tipo || ""); }

  async function entrar() {
    carregando(true);
    try {
      if (!DEMO) {
        const { data, error } = await sb.from("admins").select("email").limit(1);
        if (error) throw error;
        if (!data.length) { await sb.auth.signOut(); throw new Error("Este e-mail não tem permissão para editar este site."); }
      }
      await carregarDadosPainel();
      montarNav();
      render("inicio");
      marcar(false);
      $("#faixaDemo").hidden = !DEMO;
      mostrarTela("app");
    } catch (err) {
      mostrarTela("telaLogin");
      msgLogin(traduzirErro(err), "erro");
    } finally { carregando(false); }
  }

  $("#formLogin").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (DEMO) return;
    const btn = $("#btnEntrar");
    btn.disabled = true; msgLogin("Entrando...");
    const { error } = await sb.auth.signInWithPassword({ email: $("#loginEmail").value.trim(), password: $("#loginSenha").value });
    btn.disabled = false;
    if (error) return msgLogin(traduzirErro(error), "erro");
    msgLogin("");
    entrar();
  });
  $("#entrarDemo").addEventListener("click", entrar);

  $("#esqueciSenha").addEventListener("click", async () => {
    const email = $("#loginEmail").value.trim();
    if (!email) { msgLogin("Digite seu e-mail acima e clique de novo em “Esqueci minha senha”.", "erro"); $("#loginEmail").focus(); return; }
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) return msgLogin(traduzirErro(error), "erro");
    msgLogin("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.", "ok");
  });

  $("#formNovaSenha").addEventListener("submit", async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password: $("#novaSenha").value });
    if (error) return msgLogin(traduzirErro(error), "erro", "#novaSenhaMsg");
    history.replaceState(null, "", location.pathname);
    toast("Senha alterada!");
    entrar();
  });

  $("#btnSair").addEventListener("click", async () => {
    if (alterado && !confirm("Existem alterações não salvas. Sair mesmo assim?")) return;
    alterado = false;
    if (sb) await sb.auth.signOut();
    location.reload();
  });

  /* Menu no celular */
  $("#btnMenu").addEventListener("click", () => $("#lateral").classList.toggle("aberta"));
  $("#navSecoes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-secao]");
    if (!b) return;
    render(b.dataset.secao);
    $("#lateral").classList.remove("aberta");
  });

  /* =================== INÍCIO =================== */
  (async function iniciar() {
    lerPadroesCss(); // cores originais do css/tema.css (antes de aplicar as do cliente)
    $("#loginNomeGrupo").textContent = `Entre para editar o site de ${CONFIG.grupo.nome}`;
    if (DEMO) {
      $("#avisoDemo").hidden = false;
      $("#camposLogin").hidden = true;
      carregando(false);
      mostrarTela("telaLogin");
      return;
    }
    if (!sb) {
      carregando(false);
      mostrarTela("telaLogin");
      return msgLogin("Não foi possível carregar o Supabase. Verifique a internet e recarregue a página.", "erro");
    }
    let recuperacao = /type=recovery/.test(location.hash);
    sb.auth.onAuthStateChange((ev) => {
      if (ev === "PASSWORD_RECOVERY") { recuperacao = true; carregando(false); mostrarTela("telaNovaSenha"); }
    });
    const { data } = await sb.auth.getSession();
    if (recuperacao) { carregando(false); mostrarTela("telaNovaSenha"); return; }
    if (data.session) entrar();
    else { carregando(false); mostrarTela("telaLogin"); }
  })();
})();
