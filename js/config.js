/* =====================================================================
   CONTEÚDO PADRÃO DO PRESSKIT
   ---------------------------------------------------------------------
   Depois que o Supabase estiver ligado (js/supabase-config.js), o
   CLIENTE altera tudo pelo painel (endereço-do-site/painel/) e o que
   ele salvar substitui o que está aqui.

   Este arquivo vira o "ponto de partida" de cada cliente novo e o
   conteúdo usado quando o Supabase não está configurado.
   Edite os textos entre aspas. Não apague vírgulas nem chaves { }.
   ===================================================================== */

const CONFIG = {

  /* ---------- LOGO ----------
     Endereço da logo. Vazio = procura assets/img/logo.png (.svg/.webp/.jpg);
     se não achar, mostra o nome em letras. */
  logo: "",

  /* ---------- CORES E TAMANHOS ----------
     Vazio = usa o que está em css/tema.css. O painel preenche isto. */
  tema: {
    primaria: "", secundaria: "", acento: "", textoBotao: "", palcoPiso: "",
    videoEscurecer: "", logoTopo: "", logoInicio: "",
  },

  /* ---------- IDENTIDADE ---------- */
  grupo: {
    nome: "Resenha do Vitinho",            // nome completo do grupo
    nomeDestaque: "Vitinho",           // parte do nome que fica colorida no título (ou "")
    estilo: "Pagode · Samba · Roda de Samba",
    cidade: "Rio de Janeiro - RJ",
    slogan: "O som que faz a sua festa virar roda de samba do começo ao fim.",
  },

  /* ---------- VÍDEO DE FUNDO ----------
     Coloque seu vídeo em assets/video/ e troque o nome abaixo.
     Dica: MP4 de 10–30s, sem som, até ~15 MB, 1920x1080. */
  videoFundo: "assets/video/fundo.mp4",
  imagemFundo: "assets/img/capa.jpeg",    // aparece enquanto o vídeo carrega

  /* ---------- APRESENTAÇÃO ---------- */
  apresentacao: {
    foto: "assets/img/apresentacao.jpg",
    titulo: "Tradição, alegria e muito pagode",
    paragrafos: [
      "Nascido nas rodas de samba de quintal, o grupo leva para cada evento a energia do pagode raiz misturada com os maiores sucessos da atualidade.",
      "Com repertório que vai de Fundo de Quintal aos hits que estão bombando, a gente transforma casamento, aniversário, evento corporativo ou bar em uma grande festa.",
    ],
    numeros: [
      { valor: "10+",  legenda: "anos de estrada" },
      { valor: "500+", legenda: "shows realizados" },
      { valor: "6",    legenda: "integrantes" },
    ],
  },

  /* ---------- SERVIÇOS ---------- */
  servicos: [
    { icone: "💍", titulo: "Casamentos",           texto: "Repertório especial para a entrada, festa e aquela roda para fechar a noite." },
    { icone: "🎉", titulo: "Aniversários e festas", texto: "Show completo ou roda de samba intimista, do jeito que a sua festa pedir." },
    { icone: "🏢", titulo: "Eventos corporativos",  texto: "Confraternizações, happy hours e lançamentos com estrutura profissional." },
    { icone: "🍻", titulo: "Bares e casas de show", texto: "Agenda fixa ou datas especiais com público garantido e animação do início ao fim." },
    { icone: "🔊", titulo: "Som e iluminação",      texto: "Opção de pacote com equipamento de som, iluminação e técnico próprio." },
    { icone: "🎶", titulo: "Outros segmentos",      texto: "Samba, MPB, sertanejo e axé no formato acústico para qualquer ocasião." },
  ],

  /* ---------- INTEGRANTES ----------
     Coloque as fotos em assets/img/integrantes/ (de preferência em pé, 3:4). */
  integrantes: [
    { nome: "Nome 1", funcao: "Voz",              foto: "assets/img/integrantes/1.jpg", instagram: "" },
    { nome: "Nome 2", funcao: "Cavaquinho",       foto: "assets/img/integrantes/2.jpg", instagram: "" },
    { nome: "Nome 3", funcao: "Banjo",            foto: "assets/img/integrantes/3.jpg", instagram: "" },
    { nome: "Nome 4", funcao: "Pandeiro",         foto: "assets/img/integrantes/4.jpg", instagram: "" },
    { nome: "Nome 5", funcao: "Tantã / Rebolo",   foto: "assets/img/integrantes/5.jpg", instagram: "" },
    { nome: "Nome 6", funcao: "Repique de mão",   foto: "assets/img/integrantes/6.jpg", instagram: "" },
  ],

  /* ---------- GALERIA ----------
     Coloque as fotos em assets/img/galeria/ e liste o nome de cada uma.
     Pode adicionar quantas quiser. */
  galeria: [
    "assets/img/galeria/1.jpg",
    "assets/img/galeria/2.jpg",
    "assets/img/galeria/3.jpg",
    "assets/img/galeria/4.jpg",
    "assets/img/galeria/5.jpg",
    "assets/img/galeria/6.jpg",
  ],

  /* ---------- VÍDEOS DO YOUTUBE ----------
     Cole o link normal do YouTube (youtube.com/watch?v=... ou youtu.be/...). */
  videos: [
    { titulo: "Ao vivo — Show completo",     link: "" },
    { titulo: "Medley de sucessos",          link: "" },
    { titulo: "Roda de samba no quintal",    link: "" },
    { titulo: "Clipe oficial",               link: "" },
  ],

  /* ---------- SPOTIFY ----------
     No Spotify: clique em "..." > Compartilhar > Copiar link e cole aqui.
     Funciona com link de artista, álbum, música ou playlist. */
  spotify: {
    principal:  "",   // ex.: https://open.spotify.com/artist/XXXXXXXX
    secundario: "",   // ex.: link de uma playlist ou álbum (opcional)
    perfil:     "",   // link para o botão "Ouvir no Spotify"
  },

  /* ---------- RIDER TÉCNICO (MAPA DE PALCO) ----------
     O jeito fácil de editar é pelo painel (arrastando os itens no palco).
     x e y vão de 0 a 100 (x = esquerda→direita · y = fundo→frente do palco). */
  rider: {
    palcoFrente: {
      mostrar: true,
      titulo: "Palco de frente",
      dimensoes: "Mínimo 6m x 4m",
      itens: [
        { icone: "🥁", nome: "Tantã",          x: 30, y: 28 },
        { icone: "🥁", nome: "Repique de mão", x: 50, y: 22 },
        { icone: "🥁", nome: "Rebolo",         x: 70, y: 28 },
        { icone: "🪕", nome: "Cavaquinho",     x: 22, y: 62 },
        { icone: "🎤", nome: "Voz principal",  x: 50, y: 66 },
        { icone: "🪕", nome: "Banjo",          x: 78, y: 62 },
        { icone: "🔈", nome: "Retorno 1",      x: 22, y: 90 },
        { icone: "🔈", nome: "Retorno 2",      x: 50, y: 92 },
        { icone: "🔈", nome: "Retorno 3",      x: 78, y: 90 },
        { icone: "🔌", nome: "Energia 220V",   x: 90, y: 12 },
      ],
    },
    palco360: {
      mostrar: true,
      titulo: "Palco 360º (roda de samba)",
      dimensoes: "Mínimo 4m de diâmetro",
      itens: [
        { icone: "🎤", nome: "Voz principal",  x: 50, y: 12 },
        { icone: "🪕", nome: "Cavaquinho",     x: 82, y: 32 },
        { icone: "🪕", nome: "Banjo",          x: 82, y: 68 },
        { icone: "🥁", nome: "Pandeiro",       x: 50, y: 88 },
        { icone: "🥁", nome: "Tantã",          x: 18, y: 68 },
        { icone: "🥁", nome: "Repique de mão", x: 18, y: 32 },
        { icone: "🎛️", nome: "Mesa / Mic central", x: 50, y: 50 },
      ],
    },
    // Lista de canais (input list) que vai no rider
    canais: [
      { canal: 1,  instrumento: "Voz principal",    microfone: "SM58 / Beta 58", obs: "Pedestal girafa" },
      { canal: 2,  instrumento: "Voz cavaquinho",   microfone: "SM58",           obs: "Pedestal girafa" },
      { canal: 3,  instrumento: "Voz banjo",        microfone: "SM58",           obs: "Pedestal girafa" },
      { canal: 4,  instrumento: "Cavaquinho",       microfone: "Direct Box",     obs: "Cabo P10" },
      { canal: 5,  instrumento: "Banjo",            microfone: "Direct Box",     obs: "Cabo P10" },
      { canal: 6,  instrumento: "Pandeiro",         microfone: "SM57 / Condensador", obs: "Pedestal pequeno" },
      { canal: 7,  instrumento: "Tantã",            microfone: "Beta 91 / SM57", obs: "" },
      { canal: 8,  instrumento: "Repique de mão",   microfone: "SM57",           obs: "Pedestal pequeno" },
      { canal: 9,  instrumento: "Rebolo",           microfone: "Beta 52",        obs: "" },
      { canal: 10, instrumento: "Percussão geral",  microfone: "Condensador",    obs: "Overhead" },
    ],
    // Necessidades técnicas e de camarim
    necessidades: [
      "Sistema de som (PA) compatível com o tamanho do local",
      "Mesa de som com no mínimo 12 canais",
      "3 vias de retorno (palco de frente) ou in-ear (palco 360º)",
      "Pontos de energia 220V estabilizada no palco",
      "6 cadeiras sem braço e 1 banqueta",
      "Técnico de som do local disponível na passagem",
      "Passagem de som com no mínimo 1h de antecedência",
      "Camarim com água, gelo e toalhas",
    ],
  },

  /* ---------- AGENDA ----------
     data: "AAAA-MM-DD" · hora: "HH:MM" · duracaoHoras: número
     Shows que já passaram somem sozinhos (ou ficam apagados, veja abaixo). */
  mostrarShowsPassados: false,
  agenda: [
    { data: "2026-12-05", hora: "21:00", duracaoHoras: 3, titulo: "Pagode de Sábado", local: "Bar do Zé",          endereco: "Rua Exemplo, 123 - Centro", ingressos: "" },
    { data: "2026-12-12", hora: "16:00", duracaoHoras: 4, titulo: "Feijoada com Samba", local: "Clube da Cidade",  endereco: "Av. Principal, 500",        ingressos: "" },
    { data: "2026-12-31", hora: "22:00", duracaoHoras: 5, titulo: "Réveillon 2027",     local: "Espaço Eventos",   endereco: "Rod. Estadual, km 10",      ingressos: "" },
    { data: "2027-01-17", hora: "18:00", duracaoHoras: 3, titulo: "Roda de Samba",      local: "Praça Central",    endereco: "Praça da Matriz, s/n",      ingressos: "" },
  ],

  /* ---------- CONTATO ---------- */
  contato: {
    whatsapp: "5500000000000",               // só números: 55 + DDD + número
    telefoneExibido: "(00) 00000-0000",
    email: "contato@seugrupo.com.br",
    instagram: "https://instagram.com/seugrupo",
    facebook: "",
    tiktok: "",
    mensagemWhats: "Olá! Vi o presskit e gostaria de um orçamento para um evento.",
  },
};
