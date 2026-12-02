/* =====================================================================
   CARREGA O CONTEÚDO DO SITE
   1º Supabase (o que o cliente salvou no painel)
   2º Modo demonstração (painel sem Supabase, salvo no navegador)
   3º Conteúdo padrão de js/config.js
   Usado pelo site e pelo painel. Você não precisa mexer aqui.
   ===================================================================== */

const CHAVE_DEMO = "presskit-demo";

function ehObjeto(v) { return v && typeof v === "object" && !Array.isArray(v); }

/* Junta o conteúdo salvo por cima do padrão (listas são substituídas inteiras) */
function mesclarDados(padrao, salvo) {
  const r = JSON.parse(JSON.stringify(padrao));
  Object.keys(salvo || {}).forEach((k) => {
    r[k] = ehObjeto(r[k]) && ehObjeto(salvo[k]) ? mesclarDados(r[k], salvo[k]) : salvo[k];
  });
  return r;
}

function supabaseConfigurado() {
  return typeof SUPABASE !== "undefined" && !!SUPABASE.url && !!SUPABASE.chave;
}

async function buscarDadosSalvos() {
  if (supabaseConfigurado()) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 7000);
    try {
      const r = await fetch(`${SUPABASE.url.replace(/\/$/, "")}/rest/v1/presskit?id=eq.1&select=dados`, {
        headers: { apikey: SUPABASE.chave, Authorization: `Bearer ${SUPABASE.chave}` },
        signal: ctrl.signal,
        cache: "no-store",
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const linhas = await r.json();
      const dados = linhas[0] && linhas[0].dados;
      return { dados: dados && Object.keys(dados).length ? dados : null, origem: "supabase" };
    } catch (e) {
      console.warn("Presskit: não foi possível ler o Supabase, usando conteúdo padrão.", e);
      return { dados: null, origem: "padrao" };
    } finally { clearTimeout(t); }
  }
  try {
    const demo = localStorage.getItem(CHAVE_DEMO);
    if (demo) return { dados: JSON.parse(demo), origem: "demo" };
  } catch (e) {}
  return { dados: null, origem: "padrao" };
}

/* Aplica as cores e tamanhos escolhidos no painel por cima do css/tema.css */
function aplicarTema(tema) {
  if (!tema) return;
  const raiz = document.documentElement.style;
  const mapa = {
    primaria: "--cor-primaria", secundaria: "--cor-secundaria", acento: "--cor-acento",
    textoBotao: "--cor-texto-botao", palcoPiso: "--palco-piso",
  };
  Object.entries(mapa).forEach(([k, v]) => { if (tema[k]) raiz.setProperty(v, tema[k]); });
  if (tema.videoEscurecer !== undefined && tema.videoEscurecer !== "") raiz.setProperty("--video-escurecer", tema.videoEscurecer);
  if (tema.logoTopo) raiz.setProperty("--logo-topo-altura", tema.logoTopo + "px");
  if (tema.logoInicio) {
    raiz.setProperty("--logo-inicio-altura", tema.logoInicio + "px");
    raiz.setProperty("--logo-inicio-largura", Math.round(tema.logoInicio * 1.8) + "px");
  }
}

async function carregarConteudo() {
  const { dados, origem } = await buscarDadosSalvos();
  const C = mesclarDados(CONFIG, dados || {});
  // Sem nada salvo ainda = site no modo "modelo" (mostra avisos de onde colocar cada coisa)
  C._modelo = !dados;
  C._origem = origem;
  aplicarTema(C.tema);
  return C;
}
