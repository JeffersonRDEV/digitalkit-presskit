# Presskit para grupos e artistas (com painel do cliente)

Site de presskit com vídeo de fundo, galeria, YouTube, Spotify, agenda que o público baixa no calendário, rider técnico com mapa de palco e modo escuro.
O **cliente edita tudo sozinho** pelo painel, em `/painel/`.

## Como funciona

```
Visitante ──► index.html ──lê──► Supabase (textos, cores, agenda, fotos)
Cliente   ──► painel/    ──login, edita e salva──► Supabase
```

- **Com o Supabase configurado:** o site mostra o que o cliente salvou no painel.
- **Sem o Supabase:** o site usa `js/config.js`, e o painel abre em **modo demonstração** (salva só no navegador). Serve para você mostrar o sistema antes da venda.

**Para entregar a um cliente novo, siga o [GUIA-SUPABASE.md](GUIA-SUPABASE.md).**

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O site |
| `painel/` | Painel do cliente (login, edição, envio de fotos) |
| `js/supabase-config.js` | **Endereço e chave do Supabase do cliente** (preencher por cliente) |
| `js/config.js` | Conteúdo padrão / ponto de partida de cada cliente |
| `css/tema.css` | Cores e tamanhos padrão (o cliente pode trocar as cores no painel) |
| `supabase/setup.sql` | Script que prepara o banco do cliente (rodar uma vez) |
| `js/dados.js`, `js/main.js`, `js/rider.js`, `js/iniciar.js`, `css/style.css` | Funcionamento do site; não precisa mexer |

## Testar no seu computador

Use a extensão **Live Server** do VS Code e abra:
- Site: `http://127.0.0.1:5500/`
- Painel: `http://127.0.0.1:5500/painel/`

O painel não funciona abrindo o arquivo com duplo clique: precisa de um servidor (Live Server ou o site publicado).

## Logo sem Supabase

Sem uma logo enviada pelo painel, o site procura `assets/img/logo.png` (ou `.svg`, `.webp`, `.jpg`). Se não achar, mostra o nome em letras.
