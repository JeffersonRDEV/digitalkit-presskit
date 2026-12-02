/* =====================================================================
   RIDER TÉCNICO — mapas de palco (de frente e 360º), input list e PDF.
   O conteúdo é editado pelo painel. Você não precisa mexer aqui.
   ===================================================================== */

function iniciarRider(C) {
  const R = C.rider;
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const secao = document.getElementById("rider");
  const linkMenu = document.querySelector('.menu a[href="#rider"]');
  const visivel = (p) => p && p.mostrar !== false;
  if (!R || (!visivel(R.palcoFrente) && !visivel(R.palco360) && !(R.canais || []).length && !(R.necessidades || []).length)) {
    secao.style.display = "none";
    if (linkMenu) linkMenu.parentElement.style.display = "none";
    return;
  }

  const palcos = {
    frente: { cfg: R.palcoFrente, el: $("#palcoFrente"), titulo: $("#tituloFrente") },
    360:    { cfg: R.palco360,    el: $("#palco360"),    titulo: $("#titulo360") },
  };

  Object.keys(palcos).forEach((id) => {
    const p = palcos[id];
    const painel = document.querySelector(`[data-painel="${id}"]`);
    if (!visivel(p.cfg)) {
      painel.remove();
      document.querySelector(`[data-palco="${id}"]`).remove();
      return;
    }
    p.titulo.innerHTML = `${esc(p.cfg.titulo)}${p.cfg.dimensoes ? `<small>${esc(p.cfg.dimensoes)}</small>` : ""}`;
    p.el.innerHTML = (p.cfg.itens || []).map((it) => `
      <div class="palco-item" style="left:${Number(it.x) || 50}%;top:${Number(it.y) || 50}%">
        <span class="pi-icone">${esc(it.icone)}</span>
        <span class="pi-nome">${esc(it.nome)}</span>
      </div>`).join("");
  });

  /* ---------- Abas ---------- */
  const abas = [...document.querySelectorAll(".rider-aba")];
  function ativar(id) {
    abas.forEach((a) => a.classList.toggle("ativa", a.dataset.palco === id));
    document.querySelectorAll(".palco-painel").forEach((p) => p.classList.toggle("ativo", p.dataset.painel === id));
  }
  abas.forEach((a) => a.addEventListener("click", () => ativar(a.dataset.palco)));
  if (abas.length < 2) $("#riderAbas").style.display = "none";
  if (abas.length) ativar(abas[0].dataset.palco);

  /* ---------- Input list e necessidades ---------- */
  const canais = R.canais || [];
  const necessidades = R.necessidades || [];
  $("#listaCanais").innerHTML = canais.map((c) => `
    <tr><td>${esc(c.canal)}</td><td>${esc(c.instrumento)}</td><td>${esc(c.microfone)}</td><td>${esc(c.obs)}</td></tr>`).join("");
  $("#listaNecessidades").innerHTML = necessidades.map((n) => `<li>${esc(n)}</li>`).join("");
  if (!canais.length) $("#listaCanais").closest(".rider-bloco").remove();
  if (!necessidades.length) $("#listaNecessidades").closest(".rider-bloco").remove();
  if (!canais.length || !necessidades.length) document.querySelector(".rider-info").style.gridTemplateColumns = "1fr";

  /* ---------- Baixar PDF (impressão só do rider) ---------- */
  const K = C.contato || {};
  $("#riderCabecalho").innerHTML = `<strong>${esc(C.grupo.nome)}</strong>` +
    [K.telefoneExibido, K.email].filter(Boolean).map(esc).join(" · ");
  $("#baixarRider").addEventListener("click", () => {
    document.body.classList.add("imprimir-rider");
    const titulo = document.title;
    document.title = `Rider tecnico - ${C.grupo.nome}`; // vira o nome do PDF
    const fim = () => { document.body.classList.remove("imprimir-rider"); document.title = titulo; };
    addEventListener("afterprint", fim, { once: true });
    setTimeout(() => window.print(), 50);
  });
}
