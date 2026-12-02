/* Liga tudo: carrega o conteúdo e monta a página. */
carregarConteudo()
  .catch((e) => {
    console.error("Presskit: erro ao carregar conteúdo, usando o padrão.", e);
    return Object.assign(mesclarDados(CONFIG, {}), { _modelo: true, _origem: "padrao" });
  })
  .then((C) => {
    try { iniciarRider(C); } catch (e) { console.error("Presskit (rider):", e); }
    try { iniciarSite(C); } catch (e) { console.error("Presskit:", e); }
  })
  .finally(() => document.documentElement.classList.remove("carregando"));
