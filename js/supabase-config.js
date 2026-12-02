/* =====================================================================
   CONEXÃO COM O SUPABASE  —  preencher UMA vez por cliente
   ---------------------------------------------------------------------
   Supabase > Project Settings > API (ou "Data API"):
     url   = Project URL       (ex.: https://abcdxyz.supabase.co)
     chave = anon public key   (chave "anon" / "publishable"; pode ficar no site)

   NUNCA coloque aqui a chave "service_role" / "secret".

   Deixando em branco, o site usa o conteúdo de js/config.js e o painel
   funciona em MODO DEMONSTRAÇÃO (salva só no seu navegador).
   ===================================================================== */

const SUPABASE = {
  url:   "https://inzspuwvmsmqwwfiftju.supabase.co",
  chave: "sb_publishable_u1jpGI4Du7XHnMFAKtlHCA_3g6TipOO",
};
