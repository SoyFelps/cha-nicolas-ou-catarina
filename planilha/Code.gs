/**
 * Chá de fraldas e revelação — recebe as respostas do site e grava na planilha.
 * Cole este arquivo em: Planilha Google > Extensões > Apps Script.
 * Rode a função "configurar" uma vez e depois publique como App da Web.
 */
const ABA = "Confirmações";
const CABECALHO = ["Data", "Nome", "Vai?", "Quem vem junto", "Total de pessoas", "Fralda", "ID (não apagar)"];
const COL = { DATA: 0, NOME: 1, VAI: 2, FAMILIA: 3, TOTAL: 4, FRALDA: 5, ID: 6 };

function configurar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  pegarAba_();

  if (!planilha.getSheetByName("Resumo")) {
    const resumo = planilha.insertSheet("Resumo");
    const linhas = [
      ["Total de pessoas que vão", `=SUM('${ABA}'!E2:E)`],
      ["Respostas: vão", `=COUNTIF('${ABA}'!C2:C;"Sim")`],
      ["Respostas: não vão", `=COUNTIF('${ABA}'!C2:C;"Não")`],
      ["Fraldas G", `=COUNTIF('${ABA}'!F2:F;"G")`],
      ["Fraldas M", `=COUNTIF('${ABA}'!F2:F;"M")`],
    ];
    linhas.forEach(([titulo, formula], i) => {
      resumo.getRange(i + 1, 1).setValue(titulo).setFontWeight("bold");
      resumo.getRange(i + 1, 2).setFormula(formula);
    });
    resumo.setColumnWidth(1, 220);
  }
}

function doGet() {
  return responder_({ ok: true, mensagem: "Funcionando! Use este endereço no config.js do site." });
}

function doPost(e) {
  // Uma resposta por vez: evita que dois envios simultâneos desequilibrem o sorteio.
  const trava = LockService.getScriptLock();
  try {
    trava.waitLock(25000);
    return responder_(registrar_(JSON.parse(e.postData.contents)));
  } catch (erro) {
    console.error(erro);
    return responder_({ ok: false, erro: "Não foi possível salvar a resposta." });
  } finally {
    trava.releaseLock();
  }
}

function registrar_(dados) {
  const nome = limpar_(dados.nome);
  const id = limpar_(dados.id);
  if (!nome || !id || typeof dados.vai !== "boolean") throw new Error("Dados incompletos");
  const familia = dados.vai && Array.isArray(dados.familia)
    ? dados.familia.slice(0, 10).map(limpar_).filter(Boolean)
    : [];

  const aba = pegarAba_();
  const linhas = aba.getDataRange().getValues().slice(1);

  // Mesma pessoa respondendo de novo: atualiza a linha em vez de duplicar.
  let posicao = linhas.findIndex((l) => l[COL.ID] === id);
  if (posicao < 0) posicao = linhas.findIndex((l) => chave_(l[COL.NOME]) === chave_(nome));
  const existente = posicao >= 0 ? linhas[posicao] : null;

  let tamanho = "";
  if (dados.vai) tamanho = (existente && existente[COL.FRALDA]) || sortear_(linhas);

  const idFinal = (existente && existente[COL.ID]) || id;
  const linha = [new Date(), nome, dados.vai ? "Sim" : "Não", familia.join(", "),
    dados.vai ? familia.length + 1 : 0, tamanho, idFinal];
  const numero = existente ? posicao + 2 : aba.getLastRow() + 1;
  aba.getRange(numero, 1, 1, linha.length).setValues([linha]);
  SpreadsheetApp.flush();

  return { ok: true, tamanho: tamanho, id: idFinal };
}

/** Sorteia entre G e M; se um estiver na frente, sai o outro. A diferença fica em no máximo 1. */
function sortear_(linhas) {
  const contar = (t) => linhas.filter((l) => l[COL.FRALDA] === t).length;
  const g = contar("G");
  const m = contar("M");
  if (g === m) return Math.random() < 0.5 ? "G" : "M";
  return g < m ? "G" : "M";
}

function pegarAba_() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  let aba = planilha.getSheetByName(ABA);
  if (!aba) {
    aba = planilha.insertSheet(ABA, 0);
    aba.getRange(1, 1, 1, CABECALHO.length).setValues([CABECALHO]).setFontWeight("bold").setBackground("#eadbc5");
    aba.setFrozenRows(1);
    aba.getRange("A2:A").setNumberFormat("dd/mm/yyyy hh:mm");
    aba.setColumnWidth(2, 200);
    aba.setColumnWidth(4, 320);
  }
  return aba;
}

/** Limita o tamanho e impede que um texto vire fórmula na planilha. */
function limpar_(valor) {
  return String(valor || "").replace(/\s+/g, " ").trim().replace(/^[=+\-@']+/, "").trim().slice(0, 80);
}

/** "  José  da Silva" e "jose da silva" contam como a mesma pessoa. */
function chave_(nome) {
  return String(nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function responder_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}
