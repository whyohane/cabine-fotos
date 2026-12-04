/* =========================================================
   CONFIGURAÇÃO — o único arquivo que precisa ser editado.
   Passo a passo em LEIA-ME.md.
   ========================================================= */
window.CABINE_CONFIG = {
  // Supabase (Project Settings → API). A chave "anon/public" pode ficar aqui:
  // ela só consegue ENVIAR e LER arquivos do bucket abaixo (regras no LEIA-ME).
  supabaseUrl: "https://frvvenvwwcihpurfucfg.supabase.co",          // ex.: "https://abcdefgh.supabase.co"
  supabaseKey: "sb_publishable_UBAwqjZBzsxRSYCE3JUoRg_E8rqKnvL",          // ex.: "sb_publishable_..." (ou a antiga "eyJhbGciOi...")
  bucket: "cabine-fotos",

  // Endereço público onde o site está publicado (é para onde o QR code aponta).
  // Vazio = o mesmo endereço em que a cabine está aberta.
  siteUrl: "",                // ex.: "https://whyohane.github.io/cabine-fotos"

  // Tempos da cabine (segundos)
  countdown: 3,               // contagem antes de cada foto
  idleCamera: 45,             // câmera aberta sem ninguém usar → volta ao início

  // A foto salva sai espelhada, igual à pessoa se viu na tela (padrão de selfie).
  mirror: true,
};
