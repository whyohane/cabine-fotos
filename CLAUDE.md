# Cabine de fotos — CocoaHeads Fortaleza (sáb 05/12/2026 · Ninna Hub · @cocoaheadsfortaleza)

Branch `cocoa-heads-fortaleza`: adaptação da cabine criada por **Vanessa Sousa** ([github.com/vsous](https://github.com/vsous), repo `upstream`) para o evento /uxfor.br "A Relação Entre Design e Produto" (29/09/2026). **Créditos obrigatórios:** a linha `.credito` na tela inicial da cabine e no rodapé do `foto.html` não podem sumir em nenhum redesign.

Photo booth web. Um MacBook numa cabine mostra a câmera; a pessoa tira 3 fotos (contagem de 3 s cada, com filtro opcional), a cabine monta 2 templates de stories (fundo preto e fundo branco) e mostra um QR code. O QR abre `foto.html?id=…` no celular com os 2 stories + as 3 fotos para salvar.

**Status:** identidade visual do CocoaHeads aplicada (Figma `rdpFXy9uJGX80l7lT7bTFu`, seção "CLAUDE É AQUI" `29:1475`: notebook `29:1476`…`29:2007`, QR `40:5724`; celular `40:3032`…`40:3739`). Créditos num formato só em todas as telas: "Créditos @vanne.dsg · github.com/vsous" (`.creditos`). Na cabine é texto sem link (ninguém sai da cabine sem querer); no `foto.html` são links para instagram.com/vanne.dsg e github.com/vsous. Supabase próprio ainda não configurado → hoje roda em modo local. Para publicar: `LEIA-ME.md` (Supabase + GitHub Pages em `whyohane.github.io/cabine-fotos`).

## Stack e regras

- HTML + CSS + JavaScript puro. **Sem framework, sem build.** Edite os arquivos direto.
- Site estático (Netlify Drop / GitHub Pages). HTTPS é obrigatório (câmera e Web Share API).
- Fotos no **Supabase Storage** (bucket público `cabine-fotos`, só política de INSERT para `anon`), via REST com `fetch` — sem SDK.
- Fontes self-hosted em `assets/fonts/` (a internet do evento pode cair). Não trocar por Google Fonts.
- Cabine testada no Chrome. O filtro da foto salva é aplicado pixel a pixel (`applyCssFilter` em cabine.js), então funciona também no Safari.

## Estrutura

```
index.html              cabine (notebook, tela cheia, horizontal)
foto.html               página do celular → foto.html?id=<32 hex>
LEIA-ME.md              passo a passo para colocar no ar e operar no dia
css/base.css            tokens (primitivos → semânticos, API de botões estilo shadcn) + componentes/animações compartilhados
css/cabine.css          só da cabine: prancheta 1512×982 escalada por --u; no celular, 369×800 (frames do Figma ÷ 2) por --m
css/foto.css            só do celular (mobile-first, máx. 480px)
js/config.js            ÚNICO arquivo de configuração (Supabase, siteUrl, tempos, espelhar)
js/storage.js           window.PhotoStore — upload REST, URLs públicas, cópia local em IndexedDB
js/story.js             window.composeStory(variant, fotos) → canvas 1080×1920
js/cabine.js            lógica da cabine
js/foto.js              lógica do celular
js/vendor/qrcode.js     qrcode-generator 1.4.4 (MIT, Kazuhiko Arase)
assets/stories/         template-<v>.svg (fundo + tira, sem fotos) e tags-<v>.svg (etiquetas por cima), v = escuro | claro
assets/cocoa/           identidade CocoaHeads exportada do Figma: logo, título (em curvas), caneca, pixels de borda, tira do QR, ícones
assets/grao.png         textura de granulado dos filtros (tela e foto salva)
assets/fonts/           Funnel Display 300/600/700, Inter 500/600/700, JetBrains Mono 400 (woff2)
```

## Estados (não quebrar isso)

- `<body data-state="…">`; cada bloco declara onde aparece com `data-show="countdown flash"`. O CSS mostra/esconde; **o JS só troca o estado e preenche conteúdo.**
- Cabine: `inicio → camera → (countdown → flash) ×3 → processing → qr → inicio`. Erros: `upload-error`, `camera-error`.
- Modo celular (`IS_PHONE`: ≤600px em retrato) na própria `index.html`: começa em `escolha` (tirar foto × galeria); sem QR, ao terminar vai direto para `foto.html?id=…`. Galeria: 1–3 fotos (repetidas até 3) → só os 2 stories, sem `foto-1..3` (o `foto.js` esconde a seção de fotos).
- Celular: `loading → ready | expired`. Visualizador `#viewer` com animação de entrada e de saída (`.is-closing`, esconde no `animationend`).
- `?state=<estado>` em qualquer das páginas mostra só aquele estado (revisão visual, sem câmera/rede).

## Cabine (`js/cabine.js`)

- Câmera liga só ao sair do `inicio` (botão "Registre esse momento" ou Espaço) e desliga no `processing`/volta ao início.
- Filtros: `none | sepia | pb`. Mesmas strings em CSS (`--filter-sepia`, `--filter-pb`) e no canvas; sépia/P&B também recebem granulado (overlay 0,75) + vinheta. Atalhos 1/2/3, ↑/↓.
- Captura na resolução nativa (pede 1920×1080), **espelhada** (`mirror: true` em config) como a pessoa se viu.
- `processing`: monta `story-escuro`, `story-claro` (JPEG 0,92) e `foto-1..3` (JPEG 0,9); envia os 5 em paralelo (timeout 30 s cada).
- Falha no envio → cópia em IndexedDB (`pending: true`) + `upload-error`. "Tentar de novo" reenvia (409/"already exists" conta como sucesso). `?pendentes=1` baixa o que ficou pendente.
- Sem Supabase configurado → **modo local**: salva no IndexedDB e o celular (mesmo navegador) lê de lá; clicar no QR abre a página.
- QR → `siteUrl` (ou a pasta atual) + `foto.html?id=<id>`; id = `crypto.randomUUID()` sem hífens.
- Contagem: anel muda de cor 3 → 2 → 1 (`--ring-3/2/1`: lima, rosa, roxo). Tela do QR mostra a tira com as 3 fotos (`.tira__foto` no SVG).
- Volta ao início: na tela do QR, SÓ pelo botão "Finalizar" (sem tempo automático). Botão voltar (`#btn-back`), câmera ociosa por 45 s ou Esc (fora do QR) também voltam. Limpa canvases, blobs e object URLs.
- `?dev=1`: contagem 1 s, loga o link da sessão. Tecla F = tela cheia. Wake Lock mantém a tela acesa.

## Templates de stories (`js/story.js`)

Camadas: `template-<variante>.svg` → 3 fotos quadradas (cover-crop) nos espaços de `LAYOUT` (unidades do SVG, ~375×666, escaladas para 1080×1920) → `tags-<variante>.svg` por cima (tech / code / cocoa / design).
Fonte: Figma `rdpFXy9uJGX80l7lT7bTFu`, componentes "Instagram story - 4" (escuro) e "- 7" (claro). Se o template mudar no Figma, reexportar os SVGs e conferir `LAYOUT`.

## Celular (`js/foto.js`)

- Valida o id; carrega as 5 imagens; se `story-escuro` não existir → `expired`.
- Pré-baixa os blobs para o compartilhamento ser imediato. Visualizador com dois botões: **Compartilhar** = `navigator.share({ files })`; **Salvar** = mesma folha no iPhone/iPad (lá "Salvar imagem" vai para Fotos), download direto nos outros. Sem Web Share → `<a download>`.
- Na grade as fotos aparecem quadradas (o Figma também mostra quadrada no visualizador, mas aqui fica inteira, 16:9, igual ao arquivo salvo).

## Tokens e acessibilidade

Usar variáveis de `css/base.css`, nunca hex solto. Contorno da identidade = `--gradient-brand` (rosa → roxo → lima; classes `.grad-border`, `.glass-btn`). `prefers-reduced-motion` desliga animações (reticências aparecem inteiras).

## Decisões em aberto

- Apagar as fotos após 30 dias é manual (texto do celular promete 30 dias).
- Não implementados do Figma: resultados/visualizador em versão notebook (`29:2106`, `29:2222`…) — `foto.html` é só celular.
