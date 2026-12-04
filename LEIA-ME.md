# Cabine de fotos · CocoaHeads Fortaleza (05/12/2026 · Ninna Hub)

> Cabine criada por **Vanessa Sousa** ([github.com/vsous](https://github.com/vsous)) para o /uxfor.br e adaptada para o CocoaHeads Fortaleza. Os créditos dela aparecem na tela inicial da cabine e na página do celular: mantenha.

Para pôr no ar, faltam **3 coisas que dependem da sua conta**: onde as fotos ficam guardadas (Supabase), onde o site fica publicado (GitHub Pages) e o teste no local. Leva uns 20 minutos.

> **Dá para testar agora, sem configurar nada:** abra o `index.html` com o Live Server do VS Code (ou `npx serve`) e use `index.html?dev=1`. Sem Supabase, a cabine entra em **modo local**: as fotos ficam no próprio navegador e, na tela final, **clicar no QR abre a página do celular numa nova aba**. Só não dá para abrir num celular de verdade.

---

## 1. Supabase: onde as fotos ficam (grátis)

### 1.1 Criar o projeto
1. Entre em **supabase.com** → **Start your project** → entre com o GitHub (é o mais rápido).
2. Se pedir uma *Organization*, crie uma (ex.: `cocoaheads-fortaleza`, plano **Free**).
3. **New project**:
   - *Name*: `cabine-fotos`
   - *Database password*: clique em **Generate a password** e guarde num lugar seguro (a cabine não usa, mas o Supabase exige)
   - *Region*: **South America (São Paulo)** (mais perto = envio mais rápido)
   - **Create new project** e espere uns 2 minutos até ficar verde.

### 1.2 Criar o bucket (a "pasta" das fotos)
1. Menu lateral **Storage** → **New bucket**.
2. Preencha:
   - *Name*: `cabine-fotos` (exatamente assim)
   - **Public bucket: ligado**. É o que deixa o celular abrir as fotos pelo link.
   - Abra *Additional configuration*: *Restrict file upload size* = `5 MB`; *Allowed MIME types* = `image/jpeg`
3. **Save**.

### 1.3 Dar permissão só para ENVIAR
1. Menu lateral **SQL Editor** → **New query**.
2. Cole e clique em **Run**:

   ```sql
   create policy "cabine: enviar fotos"
   on storage.objects for insert to anon
   with check (bucket_id = 'cabine-fotos');
   ```

3. Deve aparecer *Success. No rows returned*.

Com isso a cabine só consegue **enviar** fotos. Ninguém lista, troca ou apaga as fotos dos outros, e só abre quem tem o link (o id tem 32 caracteres aleatórios).

### 1.4 Copiar as chaves para o `js/config.js`
1. **Project Settings** (engrenagem) → **Data API**: copie a **Project URL** (`https://xxxx.supabase.co`).
2. **Project Settings → API Keys**: copie a **Publishable key** (`sb_publishable_…`). Se o painel mostrar só as chaves antigas, use a **anon public** (`eyJ…`). As duas funcionam.
   - ⚠️ **Nunca** use a *secret* / *service_role*: ela dá acesso total ao projeto e fica visível no site.
3. Em `js/config.js`:

   ```js
   supabaseUrl: "https://xxxx.supabase.co",
   supabaseKey: "sb_publishable_...",
   ```

### 1.5 Conferir
Abra `index.html?dev=1`, tire uma sessão e veja se aparece o QR. No Supabase, em **Storage → cabine-fotos**, deve surgir uma pasta com 5 arquivos. Se der "Não conseguimos enviar", abra o console (⌥⌘J): um `403` quer dizer que a política do passo 1.3 não foi criada; um `404 Bucket not found` quer dizer que o nome do bucket está diferente.

## 2. GitHub Pages: publicar o site (grátis, com HTTPS)

1. Faça commit e push da branch com a versão final (ex.: `cocoa-heads-fortaleza`) para o seu fork `whyohane/cabine-fotos`.
2. No GitHub: **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: `cocoa-heads-fortaleza`, pasta `/ (root)` → **Save**.
3. Em 1 ou 2 minutos o site fica em **`https://whyohane.github.io/cabine-fotos/`**.
4. `siteUrl` em `js/config.js` pode ficar vazio: o QR aponta para o mesmo endereço em que a cabine estiver aberta. Só preencha se for abrir a cabine de outro endereço (ex.: Live Server).
5. Toda mudança: commit + push e espere o Pages atualizar (aba **Actions** mostra o andamento).

> Alternativa sem git: **app.netlify.com/drop**, arrastando a pasta inteira.
>
> Por que HTTPS importa: sem ele o navegador não libera a câmera, e o celular não consegue usar "Salvar imagem".

## 3. Teste antes do evento (faça no local, se der)

1. No Mac, abra `https://SEU-SITE/index.html` **no Chrome** (o filtro da foto salva depende dele) → permita a câmera.
2. Tire uma sessão, leia o QR com **um iPhone e um Android usando 4G** (não o Wi-Fi do evento) → abra os stories → **Salvar** → confira no app Fotos (e teste **Compartilhar**).
3. Poste um stories de teste para ver o enquadramento.
4. Deixe rodando 20–30 sessões seguidas.

## No dia

- Mac **na tomada**. No Terminal: `caffeinate -d` (a tela não apaga; a página também pede isso ao navegador).
- Abra `index.html` no Chrome e aperte **F** (tela cheia).
- Atalhos do operador:
  - **Espaço**: começar / tirar fotos (um clicker de apresentação que envie Espaço também funciona)
  - **1 / 2 / 3** ou **↑ / ↓**: filtro (Sem filtro / Sépia / P&B)
  - **Esc**: volta ao início na hora (na tela do QR, só o botão "Finalizar" volta)
  - **F**: tela cheia
- Se a internet cair no envio: a tela "Não conseguimos enviar" aparece e as fotos **ficam guardadas no Mac**. "Tentar de novo" reenvia. Para recuperar depois as que não foram: abra `index.html?pendentes=1` e elas são baixadas.
- Se aparecer "Cabine em ajuste": câmera sem permissão ou desconectada → confira o cadeado da barra de endereço → **⌘R**.

## Depois do evento

- As fotos **não se apagam sozinhas**. A página do celular diz que ficam disponíveis por 30 dias: depois disso, em **Storage → cabine-fotos**, selecione tudo e apague.
- O plano grátis tem 1 GB: cada sessão ocupa ~1,5–3 MB, então cabem algumas centenas de sessões (sobra para um meetup).

## Endereços úteis

| | |
|---|---|
| `index.html` | cabine |
| `index.html?dev=1` | teste rápido (contagem de 1 s, link da sessão no console) |
| `index.html?state=qr` | ver uma tela sem usar a câmera (`inicio`, `escolha`, `camera`, `processing`, `qr`, `upload-error`, `camera-error`) |
| `index.html?pendentes=1` | baixar sessões que falharam no envio |
| `foto.html?state=ready` | ver a página do celular (`loading`, `ready`, `expired`) |
