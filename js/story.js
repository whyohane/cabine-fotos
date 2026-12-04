/* Monta o template de stories (1080×1920) com as 3 fotos.
   Uso: const canvas = await composeStory('escuro' | 'claro', [img1, img2, img3], base)
   img = HTMLImageElement | HTMLCanvasElement | ImageBitmap (qualquer proporção: é cortada em "cover", quadrada).
   base = caminho da pasta assets (padrão "assets").
   Camadas: template-<variante>.svg (fundo, pixels, tira, logo, "COCOAHEADS 2026")
            → 3 fotos nos espaços quadrados da tira
            → tags-<variante>.svg (etiquetas tech / code / cocoa / design por cima das fotos).
   Fonte: Figma rdpFXy9uJGX80l7lT7bTFu, componentes "Instagram story - 4" (escuro) e "- 7" (claro).
   Os SVGs estão no tamanho do Figma (~375×666) e escalam para 1080×1920. */
(function () {
  const W = 1080, H = 1920;
  // Espaços das fotos em unidades do SVG (x, y, lado), medidos no Figma.
  const LAYOUT = {
    escuro: { vw: 374.739, slots: [[112.776, 84.2441], [112.776, 243.479], [112.776, 402.713]], side: 148.449 },
    claro:  { vw: 374.996, slots: [[112.725, 84.0737], [112.725, 243.417], [112.725, 402.761]], side: 148.55 },
  };
  const cache = {};
  function load(src) {
    return cache[src] || (cache[src] = new Promise((ok, fail) => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src;
    }));
  }
  function size(img) { return [img.naturalWidth || img.videoWidth || img.width, img.naturalHeight || img.videoHeight || img.height]; }

  async function composeStory(variant, photos, base = 'assets') {
    const L = LAYOUT[variant];
    const k = W / L.vw;
    const [tpl, tags] = await Promise.all([
      load(`${base}/stories/template-${variant}.svg`),
      load(`${base}/stories/tags-${variant}.svg`),
    ]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tpl, 0, 0, W, H);
    const side = L.side * k;
    photos.forEach((img, i) => {
      if (!img || !L.slots[i]) return;
      const [iw, ih] = size(img);
      const c = Math.min(iw, ih);                       // cover num quadrado
      ctx.drawImage(img, (iw - c) / 2, (ih - c) / 2, c, c, L.slots[i][0] * k, L.slots[i][1] * k, side, side);
    });
    ctx.drawImage(tags, 0, 0, W, H);
    return cv;
  }
  window.composeStory = composeStory;
})();
