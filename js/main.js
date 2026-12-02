/* =====================================================================
   LÓGICA DO PRESSKIT — normalmente você NÃO precisa mexer aqui.
   O conteúdo chega pronto de js/dados.js (Supabase ou js/config.js).
   ===================================================================== */

function iniciarSite(C) {
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MODELO = C._modelo; // sem conteúdo salvo ainda: mostra avisos para quem está montando

  /* Esconde uma seção inteira (e o link dela no menu) quando está vazia */
  function esconderSecao(id) {
    const s = document.getElementById(id);
    if (s) s.style.display = "none";
    const a = document.querySelector(`.menu a[href="#${id}"]`);
    if (a) a.parentElement.style.display = "none";
  }

  /* Imagem: se o arquivo não existir, mostra aviso (modelo) ou um quadro neutro */
  function img(src, alt, aviso) {
    if (!src) return `<div class="sem-foto">📷${MODELO && aviso ? "<br>" + aviso : ""}</div>`;
    const txt = MODELO ? `📷<br>${esc(aviso || src)}` : "📷";
    return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"
      onerror="this.outerHTML='<div class=&quot;sem-foto&quot;>${txt}</div>'">`;
  }

  /* ---------- Identidade ---------- */
  const nome = C.grupo.nome;
  const dest = C.grupo.nomeDestaque;
  const nomeHTML = dest && nome.includes(dest)
    ? esc(nome.replace(dest, "§")).replace("§", `<span>${esc(dest)}</span>`)
    : esc(nome);
  document.title = `${nome} | Presskit`;
  $("#logo").innerHTML = nomeHTML;
  $("#heroTitulo").innerHTML = nomeHTML;

  /* Logo: 1) a enviada pelo painel  2) assets/img/logo.*  3) nome em letras */
  function usarLogo(src) {
    const tag = `<img src="${esc(src)}" alt="${esc(nome)}">`;
    ["#logo", "#heroTitulo"].forEach((s) => { $(s).innerHTML = tag; $(s).classList.add("com-logo"); });
  }
  const EXT_LOGO = ["png", "PNG", "svg", "SVG", "webp", "WEBP", "jpg", "JPG", "jpeg", "JPEG"];
  const candidatos = C.logo ? [C.logo] : EXT_LOGO.map((e) => `assets/img/logo.${e}`);
  (function procurarLogo(i) {
    if (i >= candidatos.length) return;            // nenhuma logo: fica o texto
    const teste = new Image();
    teste.onload = () => usarLogo(candidatos[i]);
    teste.onerror = () => procurarLogo(i + 1);
    teste.src = candidatos[i];
  })(0);

  $("#heroEstilo").textContent = [C.grupo.estilo, C.grupo.cidade].filter(Boolean).join(" · ");
  $("#heroSlogan").textContent = C.grupo.slogan;

  /* ---------- Vídeo de fundo ---------- */
  const video = $("#videoFundo");
  video.muted = true;
  if (C.imagemFundo) video.poster = C.imagemFundo;
  if (C.videoFundo) {
    video.src = C.videoFundo;
    video.addEventListener("error", () => (video.style.display = "none"));
    video.play().catch(() => {});
  } else if (C.imagemFundo) {
    video.style.display = "none";
    $("#inicio").style.backgroundImage = `url("${C.imagemFundo.replace(/"/g, "%22")}")`;
    $("#inicio").style.backgroundSize = "cover";
    $("#inicio").style.backgroundPosition = "center";
  } else {
    video.style.display = "none";
  }

  /* ---------- Apresentação ---------- */
  const A = C.apresentacao;
  $("#apresentacaoFoto").innerHTML = img(A.foto, nome, "Foto de apresentação");
  $("#apresentacaoTitulo").textContent = A.titulo;
  $("#apresentacaoParagrafos").innerHTML = (A.paragrafos || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("#numeros").innerHTML = (A.numeros || [])
    .map((n) => `<div class="numero"><strong>${esc(n.valor)}</strong><span>${esc(n.legenda)}</span></div>`).join("");
  if (!(A.numeros || []).length) $("#numeros").style.display = "none";

  /* ---------- Serviços ---------- */
  if (!(C.servicos || []).length) esconderSecao("servicos");
  $("#listaServicos").innerHTML = (C.servicos || []).map((s) => `
    <article class="servico revelar">
      <div class="emoji">${esc(s.icone)}</div>
      <h3>${esc(s.titulo)}</h3>
      <p>${esc(s.texto)}</p>
    </article>`).join("");

  /* ---------- Integrantes ---------- */
  if (!(C.integrantes || []).length) esconderSecao("integrantes");
  $("#listaIntegrantes").innerHTML = (C.integrantes || []).map((m) => `
    <article class="integrante revelar">
      ${img(m.foto, m.nome, "Foto do integrante")}
      <div class="integrante-info">
        <h3>${esc(m.nome)}</h3>
        <span>${esc(m.funcao)}</span><br>
        ${m.instagram ? `<a href="${esc(m.instagram)}" target="_blank" rel="noopener">Instagram ↗</a>` : ""}
      </div>
    </article>`).join("");

  /* ---------- Galeria + lightbox ---------- */
  const galeria = (C.galeria || []).filter(Boolean);
  if (!galeria.length) esconderSecao("galeria");
  $("#listaGaleria").innerHTML = galeria.map((f, i) => `
    <button class="foto-galeria revelar" data-i="${i}" aria-label="Ampliar foto ${i + 1}">
      ${img(f, "Foto " + (i + 1), "Foto da galeria<br>" + f)}
    </button>`).join("");

  const lb = $("#lightbox"), lbImg = $("#lbImg");
  let atual = 0;
  const mostrar = (i) => {
    atual = (i + galeria.length) % galeria.length;
    lbImg.src = galeria[atual];
  };
  $("#listaGaleria").addEventListener("click", (e) => {
    const b = e.target.closest(".foto-galeria");
    if (!b || b.querySelector(".sem-foto")) return;
    mostrar(+b.dataset.i);
    lb.classList.add("aberto");
  });
  const fechar = () => lb.classList.remove("aberto");
  $("#lbFechar").onclick = fechar;
  $("#lbAnt").onclick = () => mostrar(atual - 1);
  $("#lbProx").onclick = () => mostrar(atual + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) fechar(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("aberto")) return;
    if (e.key === "Escape") fechar();
    if (e.key === "ArrowLeft") mostrar(atual - 1);
    if (e.key === "ArrowRight") mostrar(atual + 1);
  });

  /* ---------- Vídeos do YouTube (carregam só ao clicar = site rápido) ---------- */
  function idYoutube(link) {
    const m = String(link || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(link) ? link : null);
  }
  const videos = (C.videos || []).map((v) => ({ ...v, id: idYoutube(v.link) })).filter((v) => v.id || MODELO);
  if (!videos.length) esconderSecao("videos");
  $("#listaVideos").innerHTML = videos.map((v, i) => {
    const frame = v.id
      ? `<button class="video-capa" data-id="${v.id}" aria-label="Assistir ${esc(v.titulo)}">
           <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span class="play"></span>
         </button>`
      : `<div class="sem-foto" style="position:absolute;inset:0">▶️<br>Vídeo ${i + 1}: cole o link do YouTube no painel</div>`;
    return `<article class="video-card revelar"><div class="video-frame">${frame}</div><h3>${esc(v.titulo)}</h3></article>`;
  }).join("");
  $("#listaVideos").addEventListener("click", (e) => {
    const b = e.target.closest(".video-capa");
    if (!b) return;
    b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0"
      title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  });

  /* ---------- Spotify ---------- */
  function embedSpotify(link) {
    const m = String(link || "").match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(artist|album|playlist|track|episode|show)\/([\w]+)/);
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : null;
  }
  const S = C.spotify || {};
  const sp = [S.principal, S.secundario].map(embedSpotify).filter(Boolean);
  if (sp.length) {
    $("#spotify").innerHTML = sp.map((url) =>
      `<iframe src="${url}" height="380" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Spotify"></iframe>`).join("");
    if (sp.length === 1) $("#spotify").style.gridTemplateColumns = "1fr";
  } else if (MODELO) {
    $("#spotify").innerHTML = `<div class="sem-foto" style="min-height:380px;border-radius:16px">🎧<br>Player do Spotify: cole o link no painel</div>`;
    $("#spotify").style.gridTemplateColumns = "1fr";
  } else if (!S.perfil) {
    esconderSecao("musicas");
  }
  if (S.perfil) {
    $("#spotifyLink").innerHTML = `<a class="btn btn-spotify" href="${esc(S.perfil)}" target="_blank" rel="noopener">Ouvir no Spotify ↗</a>`;
  }

  /* ---------- Agenda + download .ics ---------- */
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);

  const shows = (C.agenda || [])
    .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s.data || ""))
    .map((s) => {
      const [a, m, d] = s.data.split("-").map(Number);
      const [h, min] = (s.hora || "20:00").split(":").map(Number);
      const inicio = new Date(a, m - 1, d, h || 0, min || 0);
      const fim = new Date(inicio.getTime() + (Number(s.duracaoHoras) || 3) * 3600000);
      return { ...s, inicio, fim, passado: new Date(a, m - 1, d) < hoje };
    })
    .filter((s) => C.mostrarShowsPassados || !s.passado)
    .sort((x, y) => x.inicio - y.inicio);

  const p2 = (n) => String(n).padStart(2, "0");
  const icsData = (d) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;
  const icsTxt = (t) => String(t || "").replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

  function gerarICS(lista) {
    const agora = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const eventos = lista.map((s, i) => [
      "BEGIN:VEVENT",
      `UID:${icsData(s.inicio)}-${i}@presskit`,
      `DTSTAMP:${agora}`,
      `DTSTART:${icsData(s.inicio)}`,
      `DTEND:${icsData(s.fim)}`,
      `SUMMARY:${icsTxt(nome + " — " + s.titulo)}`,
      `LOCATION:${icsTxt([s.local, s.endereco].filter(Boolean).join(" - "))}`,
      `DESCRIPTION:${icsTxt("Show de " + nome + (s.ingressos ? "\nIngressos: " + s.ingressos : ""))}`,
      "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", `DESCRIPTION:${icsTxt(s.titulo)}`, "END:VALARM",
      "END:VEVENT",
    ].join("\r\n"));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Presskit//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      `X-WR-CALNAME:${icsTxt("Agenda " + nome)}`, ...eventos, "END:VCALENDAR"].join("\r\n");
  }
  function baixar(lista, arquivo) {
    const blob = new Blob([gerarICS(lista)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = arquivo;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const linkGoogle = (s) => "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(nome + " — " + s.titulo)}` +
    `&dates=${icsData(s.inicio)}/${icsData(s.fim)}` +
    `&location=${encodeURIComponent([s.local, s.endereco].filter(Boolean).join(" - "))}`;

  $("#listaAgenda").innerHTML = shows.length ? shows.map((s, i) => `
    <article class="show revelar ${s.passado ? "passado" : ""}">
      <div class="show-data"><strong>${p2(s.inicio.getDate())}</strong><span>${MESES[s.inicio.getMonth()]}</span><small>${s.inicio.getFullYear()}</small></div>
      <div class="show-info">
        <h3>${esc(s.titulo)}</h3>
        <p>📍 ${esc(s.local)}${s.endereco ? " — " + esc(s.endereco) : ""}</p>
        <p>🕘 ${esc(s.hora)}</p>
      </div>
      <div class="show-acoes">
        ${s.ingressos ? `<a class="btn btn-primario btn-pequeno" href="${esc(s.ingressos)}" target="_blank" rel="noopener">Ingressos</a>` : ""}
        <button class="btn btn-contorno btn-pequeno" data-ics="${i}">📥 Salvar (.ics)</button>
        <a class="btn btn-contorno btn-pequeno" href="${linkGoogle(s)}" target="_blank" rel="noopener">Google Agenda</a>
      </div>
    </article>`).join("")
    : `<p class="agenda-vazia">Nenhum show agendado no momento. Fale com a gente para levar o samba ao seu evento!</p>`;

  $("#listaAgenda").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ics]");
    if (b) { const s = shows[+b.dataset.ics]; baixar([s], `${slug(nome)}-${s.data}.ics`); }
  });
  const btnAgenda = $("#baixarAgenda");
  if (!shows.length) btnAgenda.style.display = "none";
  btnAgenda.onclick = () => baixar(shows, `agenda-${slug(nome)}.ics`);

  /* ---------- Contato ---------- */
  const K = C.contato || {};
  const numero = String(K.whatsapp || "").replace(/\D/g, "");
  const linkWhats = (msg) => `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
  const cards = [
    numero && { e: "💬", t: "WhatsApp", v: K.telefoneExibido || numero, h: linkWhats(K.mensagemWhats || "") },
    K.email && { e: "✉️", t: "E-mail", v: K.email, h: `mailto:${K.email}` },
    K.instagram && { e: "📸", t: "Instagram", v: K.instagram.replace(/https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/$/, ""), h: K.instagram },
    S.perfil && { e: "🎧", t: "Spotify", v: "Ouça nossas músicas", h: S.perfil },
  ].filter(Boolean);
  $("#contatoCards").innerHTML = cards.map((c) => `
    <a class="contato-card" href="${esc(c.h)}" target="_blank" rel="noopener">
      <span class="emoji">${c.e}</span><span><small>${c.t}</small><strong>${esc(c.v)}</strong></span>
    </a>`).join("");
  if (numero) $("#whatsFlutuante").href = linkWhats(K.mensagemWhats || "");
  else $("#whatsFlutuante").style.display = "none";
  if (!numero) $('[data-via="whats"]').style.display = "none";
  if (!K.email) $('[data-via="email"]').style.display = "none";

  $("#formContato").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const via = e.submitter?.dataset.via || (numero ? "whats" : "email");
    const data = f.get("data") ? f.get("data").split("-").reverse().join("/") : "a definir";
    const texto = `Olá, ${nome}! Vim pelo presskit.\n\n` +
      `Nome: ${f.get("nome")}\nTelefone: ${f.get("telefone") || "-"}\n` +
      `Evento: ${f.get("evento")}\nData: ${data}\n\n${f.get("mensagem") || ""}`;
    if (via === "email") {
      location.href = `mailto:${K.email}?subject=${encodeURIComponent("Orçamento - " + f.get("evento"))}&body=${encodeURIComponent(texto)}`;
    } else {
      window.open(linkWhats(texto), "_blank");
    }
  });

  /* ---------- Rodapé ---------- */
  const redes = [["Instagram", K.instagram], ["Facebook", K.facebook], ["TikTok", K.tiktok], ["Spotify", S.perfil]]
    .filter((r) => r[1]);
  $("#redes").innerHTML = redes.map(([n, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${n}</a>`).join("");
  $("#copyright").textContent = `© ${new Date().getFullYear()} ${nome}${C.grupo.cidade ? " · " + C.grupo.cidade : ""}`;

  /* ---------- Modo escuro ---------- */
  $("#btnTema").addEventListener("click", () => {
    const novo = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", novo);
    try { localStorage.setItem("tema", novo); } catch (e) {}
  });

  /* ---------- Menu e cabeçalho ---------- */
  const menu = $("#menu");
  $("#btnMenu").onclick = () => menu.classList.toggle("aberto");
  menu.addEventListener("click", (e) => { if (e.target.tagName === "A") menu.classList.remove("aberto"); });
  const topo = $("#topo");
  const aoRolar = () => topo.classList.toggle("rolou", scrollY > 40);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* ---------- Animação ao aparecer ---------- */
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visivel"); obs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".revelar").forEach((el) => obs.observe(el));
}
