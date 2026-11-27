/* =====================================================================
   RIDER TÉCNICO — mapas de palco (de frente e 360º), input list e PDF.
   Conteúdo em js/config.js > rider. Você não precisa mexer aqui.

   MODO EDIÇÃO: abra index.html?editar
   Arraste os itens, adicione/remova e copie o código gerado para o config.js.
   ===================================================================== */

(function () {
  const R = CONFIG.rider;
  if (!R) return;

  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EDITAR = new URLSearchParams(location.search).has("editar");

  const palcos = {
    frente: { cfg: R.palcoFrente, el: $("#palcoFrente"), titulo: $("#tituloFrente"), circular: false },
    360:    { cfg: R.palco360,    el: $("#palco360"),    titulo: $("#titulo360"),    circular: true  },
  };

  // Cópia de trabalho dos itens (no modo edição, guarda rascunho no navegador)
  const chave = (id) => "rider-rascunho-" + id;
  function carregarItens(id) {
    if (EDITAR) {
      try {
        const r = localStorage.getItem(chave(id));
        if (r) return JSON.parse(r);
      } catch (e) {}
    }
    return (palcos[id].cfg?.itens || []).map((i) => ({ ...i }));
  }
  function salvarRascunho(id) {
    try { localStorage.setItem(chave(id), JSON.stringify(palcos[id].itens)); } catch (e) {}
  }

  /* ---------- Desenhar palcos ---------- */
  function desenhar(id) {
    const p = palcos[id];
    p.el.innerHTML = p.itens.map((it, i) => `
      <div class="palco-item" data-i="${i}" style="left:${it.x}%;top:${it.y}%">
        <span class="pi-icone">${esc(it.icone)}</span>
        <span class="pi-nome">${esc(it.nome)}</span>
        <button class="pi-remover" data-remover="${i}" aria-label="Remover ${esc(it.nome)}">×</button>
      </div>`).join("");
    if (EDITAR && id === ativo) atualizarCodigo();
  }

  Object.keys(palcos).forEach((id) => {
    const p = palcos[id];
    const mostrar = p.cfg && p.cfg.mostrar !== false;
    const painel = document.querySelector(`[data-painel="${id}"]`);
    if (!mostrar) {
      painel.classList.add("oculto-pdf");
      document.querySelector(`[data-palco="${id}"]`).remove();
      return;
    }
    p.titulo.innerHTML = `${esc(p.cfg.titulo)}${p.cfg.dimensoes ? `<small>${esc(p.cfg.dimensoes)}</small>` : ""}`;
    p.itens = carregarItens(id);
  });

  /* ---------- Abas ---------- */
  const abas = [...document.querySelectorAll(".rider-aba")];
  let ativo = abas[0]?.dataset.palco || "frente";
  function ativar(id) {
    ativo = id;
    abas.forEach((a) => a.classList.toggle("ativa", a.dataset.palco === id));
    document.querySelectorAll(".palco-painel").forEach((p) => p.classList.toggle("ativo", p.dataset.painel === id));
    if (EDITAR) atualizarCodigo();
  }
  abas.forEach((a) => a.addEventListener("click", () => ativar(a.dataset.palco)));
  if (abas.length < 2) $("#riderAbas").style.display = "none";
  if (!abas.length) document.querySelectorAll(".palco-painel").forEach((p) => p.remove());

  Object.keys(palcos).forEach((id) => palcos[id].itens && desenhar(id));
  ativar(ativo);

  /* ---------- Input list e necessidades ---------- */
  $("#listaCanais").innerHTML = (R.canais || []).map((c) => `
    <tr><td>${esc(c.canal)}</td><td>${esc(c.instrumento)}</td><td>${esc(c.microfone)}</td><td>${esc(c.obs)}</td></tr>`).join("");
  $("#listaNecessidades").innerHTML = (R.necessidades || []).map((n) => `<li>${esc(n)}</li>`).join("");

  /* ---------- Baixar PDF (impressão só do rider) ---------- */
  const K = CONFIG.contato;
  $("#riderCabecalho").innerHTML = `<strong>${esc(CONFIG.grupo.nome)}</strong>` +
    [K.telefoneExibido, K.email].filter(Boolean).map(esc).join(" · ");
  $("#baixarRider").addEventListener("click", () => {
    document.body.classList.add("imprimir-rider");
    const titulo = document.title;
    document.title = `Rider tecnico - ${CONFIG.grupo.nome}`; // vira o nome do PDF
    const fim = () => { document.body.classList.remove("imprimir-rider"); document.title = titulo; };
    addEventListener("afterprint", fim, { once: true });
    setTimeout(() => window.print(), 50);
  });

  /* =================== MODO EDIÇÃO =================== */
  if (!EDITAR) return;

  document.getElementById("rider").classList.add("editando");
  $("#riderEditor").hidden = false;
  setTimeout(() => document.getElementById("rider").scrollIntoView(), 300);

  function atualizarCodigo() {
    const p = palcos[ativo];
    if (!p || !p.itens) return;
    $("#nomePalcoEditado").textContent = p.cfg.titulo;
    const larg = Math.max(...p.itens.map((i) => JSON.stringify(i.nome).length), 6);
    const linhas = p.itens.map((i) =>
      `        { icone: ${JSON.stringify(i.icone)}, nome: ${(JSON.stringify(i.nome) + ",").padEnd(larg + 1)} x: ${Math.round(i.x)}, y: ${Math.round(i.y)} },`);
    $("#codigoPalco").value = `      itens: [\n${linhas.join("\n")}\n      ],`;
  }

  // Arrastar
  let arrastando = null;
  Object.keys(palcos).forEach((id) => {
    const p = palcos[id];
    if (!p.itens) return;

    p.el.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".pi-remover")) return;
      const item = e.target.closest(".palco-item");
      if (!item) return;
      e.preventDefault();
      arrastando = { id, i: +item.dataset.i, el: item };
      item.setPointerCapture(e.pointerId);
    });

    p.el.addEventListener("pointermove", (e) => {
      if (!arrastando || arrastando.id !== id) return;
      const r = p.el.getBoundingClientRect();
      let x = ((e.clientX - r.left) / r.width) * 100;
      let y = ((e.clientY - r.top) / r.height) * 100;
      if (p.circular) {
        // mantém dentro do círculo
        const dx = x - 50, dy = y - 50, d = Math.hypot(dx, dy), max = 44;
        if (d > max) { x = 50 + (dx / d) * max; y = 50 + (dy / d) * max; }
      } else {
        x = Math.min(96, Math.max(4, x));
        y = Math.min(94, Math.max(6, y));
      }
      const it = p.itens[arrastando.i];
      it.x = Math.round(x); it.y = Math.round(y);
      arrastando.el.style.left = it.x + "%";
      arrastando.el.style.top = it.y + "%";
    });

    const soltar = () => {
      if (!arrastando || arrastando.id !== id) return;
      arrastando = null;
      salvarRascunho(id);
      atualizarCodigo();
    };
    p.el.addEventListener("pointerup", soltar);
    p.el.addEventListener("pointercancel", soltar);

    // Remover
    p.el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-remover]");
      if (!b) return;
      p.itens.splice(+b.dataset.remover, 1);
      salvarRascunho(id); desenhar(id);
    });

    // Renomear / trocar ícone
    p.el.addEventListener("dblclick", (e) => {
      const item = e.target.closest(".palco-item");
      if (!item) return;
      const it = p.itens[+item.dataset.i];
      const nome = prompt("Nome do item:", it.nome);
      if (nome === null) return;
      const icone = prompt("Ícone (emoji):", it.icone);
      it.nome = nome.trim() || it.nome;
      if (icone !== null && icone.trim()) it.icone = icone.trim();
      salvarRascunho(id); desenhar(id);
    });
  });

  // Adicionar
  $("#addItem").addEventListener("click", () => {
    const p = palcos[ativo];
    const nome = $("#novoNome").value.trim();
    if (!nome) { $("#novoNome").focus(); return; }
    p.itens.push({ icone: $("#novoIcone").value.trim() || "🎵", nome, x: 50, y: 50 });
    $("#novoNome").value = "";
    salvarRascunho(ativo); desenhar(ativo);
  });
  $("#novoNome").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#addItem").click(); });

  // Restaurar
  $("#resetPalco").addEventListener("click", () => {
    if (!confirm("Descartar as alterações deste palco e voltar ao que está no config.js?")) return;
    try { localStorage.removeItem(chave(ativo)); } catch (e) {}
    palcos[ativo].itens = palcos[ativo].cfg.itens.map((i) => ({ ...i }));
    desenhar(ativo);
  });

  // Copiar código
  $("#copiarCodigo").addEventListener("click", async () => {
    const t = $("#codigoPalco");
    const b = $("#copiarCodigo");
    try { await navigator.clipboard.writeText(t.value); }
    catch (e) { t.select(); document.execCommand("copy"); }
    b.textContent = "✅ Copiado!";
    setTimeout(() => (b.textContent = "📋 Copiar código"), 1800);
  });
})();
