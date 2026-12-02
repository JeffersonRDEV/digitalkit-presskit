# Guia: como entregar um presskit para um cliente novo

Cada cliente recebe **uma cópia** do site e **um projeto Supabase próprio** (grátis).
Depois de pronto, o cliente edita tudo sozinho em `endereço-do-site/painel/`.

Tempo médio: 15 a 20 minutos por cliente.

---

## 1. Copiar o site

1. Copie a pasta do projeto inteira (ou crie um repositório novo a partir dela).
2. Se quiser, ajuste `js/config.js` com o nome do grupo. Esse é o conteúdo que aparece até o cliente salvar pela primeira vez no painel.

## 2. Criar o projeto no Supabase

1. Entre em <https://supabase.com> (pode usar a sua conta para todos os clientes).
2. **New project**:
   - Name: nome do grupo (ex.: `presskit-resenha-do-vitinho`)
   - Database password: crie uma senha forte e guarde
   - Region: **South America (São Paulo)**
3. Espere uns 2 minutos até o projeto ficar pronto.

## 3. Preparar o banco (uma vez só)

1. Abra o arquivo `supabase/setup.sql` e, **na última linha**, troque `cliente@email.com` pelo e-mail do cliente.
2. No Supabase: **SQL Editor › New query**, cole o arquivo inteiro e clique em **Run**.
   Deve aparecer "Success. No rows returned".

Esse script cria:
- a tabela onde ficam os textos, cores, agenda etc.;
- a pasta pública `midia`, para fotos, logo e vídeo;
- as regras de segurança: qualquer pessoa **vê** o site, só o e-mail autorizado **altera**.

## 4. Criar o login do cliente

1. **Authentication › Users › Add user › Create new user**
   - E-mail: o mesmo que você colocou no `setup.sql`
   - Senha: uma senha provisória
   - Marque **Auto Confirm User**
2. **Authentication › Sign In / Providers**, no bloco **User Signups** (no topo):
   **desligue** "Allow new users to sign up" e salve. Assim ninguém consegue criar conta sozinho.
   > ⚠️ **Não** desligue o provedor **Email** (na lista de provedores mais abaixo). Ele precisa ficar **ligado**,
   > senão o login dá o erro "Email logins are disabled" e o cliente não consegue entrar nem trocar a senha.

> As senhas não ficam no `setup.sql`: elas são do sistema de login do Supabase.
> O cliente troca a senha no painel (**Minha conta › Trocar senha**) ou pelo link **Esqueci minha senha**.
> Você também pode redefinir em **Authentication › Users** › (⋯) no usuário.

## 5. Recuperação de senha

Em **Authentication › URL Configuration**:
- **Site URL**: o endereço do site do cliente (ex.: `https://resenhadovitinho.com.br`)
- **Redirect URLs**: adicione `https://resenhadovitinho.com.br/painel/`

Sem isso, o link "Esqueci minha senha" não volta para o painel.

## 6. Ligar o site ao Supabase

1. No Supabase: **Project Settings › API** (ou **Data API**). Copie:
   - **Project URL**
   - a chave **anon public** (às vezes chamada de "publishable")
2. Cole no arquivo `js/supabase-config.js`:

```js
const SUPABASE = {
  url:   "https://xxxxxxxx.supabase.co",
  chave: "eyJhbGciOi...",
};
```

> ⚠️ Nunca use a chave **service_role / secret**. A chave anon pode ficar no site: quem protege os dados são as regras do passo 3.

## 7. Publicar e entregar

1. Publique o site (GitHub Pages, Netlify, Vercel ou qualquer hospedagem).
2. Entregue ao cliente:
   - Endereço do painel: `https://site-do-cliente/painel/`
   - E-mail e senha provisória
3. Peça para ele trocar a senha em **Minha conta** logo no primeiro acesso.

---

## O que o cliente consegue fazer sozinho

| Seção do painel | O que dá para mudar |
|---|---|
| Início e logo | Nome, frase, estilo, cidade, **logo** (e tamanho), **vídeo de fundo**, imagem de capa, escurecimento |
| Cores | Paletas prontas ou cores livres, com prévia |
| Apresentação | Foto, título, texto, números de destaque |
| Serviços | Adicionar, remover e reordenar, com ícone |
| Integrantes | Foto, nome, instrumento, Instagram |
| Galeria | Enviar várias fotos de uma vez, reordenar e apagar |
| Vídeos do YouTube | Quantos quiser, só colando o link |
| Spotify | Até 2 players e o botão "Ouvir no Spotify" |
| Agenda | Adicionar, editar e apagar shows (o público baixa no calendário) |
| Rider técnico | Arrastar itens nos palcos de frente e 360º, lista de canais, necessidades |
| Contato | WhatsApp, e-mail, redes sociais, mensagem automática |
| Minha conta | Trocar senha, baixar e restaurar cópia de segurança |

Fotos grandes de celular são reduzidas automaticamente antes do envio.

## Limites do plano gratuito do Supabase

- 1 GB de arquivos (fotos e vídeos) e no máximo **50 MB por arquivo**
- 500 MB de banco (sobra muito: o conteúdo do site tem poucos KB)
- Projetos gratuitos **sem nenhum acesso por 7 dias** podem ser pausados. Se acontecer, entre no Supabase e clique em **Restore project**. Se o cliente precisar de garantia, o plano Pro resolve.

## Problemas comuns

| Mensagem no painel | Solução |
|---|---|
| "O banco ainda não foi preparado" | Rode o `supabase/setup.sql` (passo 3) |
| "Este e-mail não tem permissão" | O e-mail do login não está na tabela `admins`. Rode: `insert into public.admins (email) values ('email@do.cliente');` |
| "Email logins are disabled" | O provedor Email foi desligado. Em Authentication › Sign In / Providers › **Email**, ligue de novo (deixe desligado só o "Allow new users to sign up") |
| "E-mail ou senha incorretos" | Confira em Authentication › Users; dá para redefinir a senha por lá |
| Site mostra o conteúdo de exemplo | O cliente ainda não clicou em **Salvar** no painel, ou o `supabase-config.js` está vazio |
| Abriu o painel e apareceu "Modo demonstração" | O `js/supabase-config.js` não foi preenchido |
