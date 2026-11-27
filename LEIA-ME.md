# Presskit — Grupo de Pagode (modelo reutilizável)

Abra `index.html` no navegador (ou use a extensão **Live Server** do VS Code).

## Onde mexer

| O que mudar | Arquivo |
|---|---|
| Cores, fontes, escurecimento do vídeo | `css/tema.css` |
| Nome, textos, serviços, integrantes, galeria, YouTube, Spotify, agenda, contato | `js/config.js` |
| Vídeo de fundo | `assets/video/fundo.mp4` |
| Fotos | `assets/img/` (capa, apresentação), `assets/img/galeria/`, `assets/img/integrantes/` |

Não precisa mexer em `index.html`, `css/style.css` nem `js/main.js`.

## Dicas rápidas

- **Logo:** coloque `logo.png` (ou `.svg`, `.webp`, `.jpg`) em `assets/img/`. Ela entra no lugar do nome no topo e no início. Se não houver arquivo, aparece o nome em letras. Prefira fundo transparente.
- **YouTube:** cole o link normal do vídeo em `videos` (`youtube.com/watch?v=...` ou `youtu.be/...`).
- **Spotify:** no app, `...` › Compartilhar › Copiar link. Serve artista, álbum, playlist ou música.
- **Agenda:** adicione um bloco `{ data: "AAAA-MM-DD", hora: "HH:MM", ... }`. Os visitantes baixam cada show ou a agenda toda (arquivo `.ics`, que abre no Google Agenda, iPhone e Outlook). Shows que já passaram somem sozinhos.
- **Rider técnico (mapa de palco):** abra `index.html?editar` (com Live Server: `http://127.0.0.1:5500/index.html?editar`). Arraste os itens, use duplo clique para renomear ou trocar o ícone, `×` para remover e "+ Adicionar" para incluir. Clique em **Copiar código** e cole em `js/config.js` no lugar do `itens: [...]` do palco que você editou (`palcoFrente` ou `palco360`). Para esconder um dos palcos, use `mostrar: false`. A lista de canais e as necessidades técnicas ficam em `rider.canais` e `rider.necessidades`. O botão "Baixar rider (PDF)" abre a impressão só com o rider; escolha "Salvar como PDF".
- **WhatsApp:** só números, com 55 + DDD (ex.: `5511987654321`).
- **Vídeo de fundo:** MP4 de 10–30 s, sem áudio, até ~15 MB. Sites grátis: Pexels, Pixabay, Mixkit.
- **Novo cliente:** copie a pasta inteira, troque `tema.css`, `config.js` e as fotos.
- Enquanto uma foto não existir, aparece um quadro tracejado indicando onde ela entra.
