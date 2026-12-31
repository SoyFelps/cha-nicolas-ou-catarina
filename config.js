// ============================================================
//  CONFIGURAÇÕES DO SITE — normalmente só este arquivo muda
// ============================================================
const CONFIG = {
  // Cole aqui, entre as aspas, o endereço do Apps Script (termina com /exec).
  // Enquanto estiver vazio, o site funciona em MODO DE TESTE e não salva nada.
  URL_PLANILHA: "https://script.google.com/macros/s/AKfycbzYjvCnfseokse7wvqIb8w-HJt9w4uuzb2Emu7TQBoHS1PQYtJcW5DkHzjZlnUOscuv/exec",

  // Endereço da festa. Se ficar vazio, o site não mostra essa linha.
  // Exemplo: "Rua das Flores, 123, Centro"
  LOCAL: "Rua Henrique Furtado Portugal, 95, Buritis, Salão de Festas",

  // Link do Google Maps (opcional). Deixa o endereço clicável.
  LINK_MAPA: "https://maps.app.goo.gl/THKJqNNjbzmtNDtJ9",

  // Marcas sugeridas na tela final.
  MARCAS: [
    { nome: "Pampers", linha: "Confort Sec" },
    { nome: "Huggies", linha: "Supreme Care" },
    { nome: "MamyPoko", linha: "Dia e Noite" },
    { nome: "Babysec", linha: "Ultrasec" },
  ],
};
