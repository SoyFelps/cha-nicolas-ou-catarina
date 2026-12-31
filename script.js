(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const MAX_FAMILIA = 10;
  const CHAVE = "cha-nicolas-catarina";
  const TESTE = !CONFIG.URL_PLANILHA;
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Resposta em andamento. O id permite alterar depois sem duplicar na planilha.
  let resposta = nova();

  function nova() {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    return { id, nome: "", vai: null, familia: [], tamanho: "", teste: TESTE };
  }

  // ---------- Memória do aparelho (reabre na resposta já dada) ----------
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(resposta)); } catch { /* navegação privada */ }
  }
  function carregar() {
    try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; }
  }

  // ---------- Telas ----------
  function mostrar(etapa, focar = true) {
    document.querySelectorAll(".etapa").forEach((el) => { el.hidden = el.id !== etapa; });
    const primeiroNome = resposta.nome.split(" ")[0];
    document.querySelectorAll("[data-nome]").forEach((el) => { el.textContent = primeiroNome; });
    if (focar) {
      $(etapa).querySelector("h2").focus({ preventScroll: true });
      $("cartao").scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: "start" });
    }
  }

  function limparErros() {
    document.querySelectorAll(".erro").forEach((el) => { el.textContent = ""; });
    $("nome").removeAttribute("aria-invalid");
  }

  const arrumar = (texto) => texto.trim().replace(/\s+/g, " ");

  function lerNome() {
    limparErros();
    const nome = arrumar($("nome").value);
    if (nome.split(" ").length < 2) {
      $("erro-nome").textContent = nome
        ? "Escreva também o seu sobrenome, para sabermos direitinho quem é."
        : "Escreva o seu nome e sobrenome.";
      $("nome").setAttribute("aria-invalid", "true");
      $("nome").focus();
      return false;
    }
    resposta.nome = nome;
    return true;
  }

  // ---------- Envio ----------
  async function enviar(dados) {
    if (TESTE) {
      await new Promise((ok) => setTimeout(ok, 500));
      return { ok: true, tamanho: dados.vai ? resposta.tamanho || (Math.random() < 0.5 ? "G" : "M") : "" };
    }
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 30000);
    try {
      // Corpo em texto simples: o Apps Script não aceita a verificação prévia (CORS) de JSON.
      const r = await fetch(CONFIG.URL_PLANILHA, {
        method: "POST",
        body: JSON.stringify(dados),
        signal: controle.signal,
      });
      const retorno = await r.json();
      if (!retorno.ok) throw new Error(retorno.erro || "Falha ao salvar");
      return retorno;
    } finally {
      clearTimeout(limite);
    }
  }

  async function responder(vai, familia, botao, erro) {
    limparErros();
    const botoes = [...document.querySelectorAll("#cartao button, #cartao input")];
    const textoOriginal = botao.textContent;
    botoes.forEach((b) => { b.disabled = true; });
    botao.textContent = "Enviando…";
    try {
      const { id, nome } = resposta;
      const retorno = await enviar({ id, nome, vai, familia });
      resposta = { id: retorno.id || id, nome, vai, familia, tamanho: retorno.tamanho, teste: TESTE };
      salvar();
      return true;
    } catch (e) {
      console.error(e);
      erro.textContent = "Não conseguimos registrar a sua resposta. Confira a internet e tente de novo.";
      return false;
    } finally {
      botoes.forEach((b) => { b.disabled = false; });
      botao.textContent = textoOriginal;
    }
  }

  // ---------- Etapa 1 ----------
  $("etapa-presenca").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!lerNome()) return;
    atualizarBotao();
    mostrar("etapa-familia");
  });

  $("botao-nao").addEventListener("click", async (e) => {
    if (!lerNome()) return;
    if (await responder(false, [], e.currentTarget, $("erro-nao"))) mostrar("etapa-nao");
  });

  // ---------- Etapa 2 ----------
  const campos = () => [...$("lista-familia").querySelectorAll("input")];
  const lerFamilia = () => campos().map((c) => arrumar(c.value)).filter(Boolean);

  function atualizarBotao() {
    const n = lerFamilia().length;
    $("botao-confirmar").textContent = n ? `Confirmar, vamos em ${n + 1}` : "Confirmar, vou só eu";
    $("botao-adicionar").hidden = campos().length >= MAX_FAMILIA;
    campos().forEach((c, i) => c.setAttribute("aria-label", `Nome do familiar ${i + 1}`));
  }

  function adicionar(valor = "", focar = true) {
    const li = document.createElement("li");
    const campo = document.createElement("input");
    campo.type = "text";
    campo.maxLength = 80;
    campo.autocomplete = "off";
    campo.autocapitalize = "words";
    campo.placeholder = "Nome do familiar";
    campo.value = valor;
    campo.addEventListener("input", atualizarBotao);
    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "remover";
    remover.textContent = "×";
    remover.setAttribute("aria-label", "Remover este nome");
    remover.addEventListener("click", () => {
      li.remove();
      atualizarBotao();
      $("botao-adicionar").focus();
    });
    li.append(campo, remover);
    $("lista-familia").append(li);
    atualizarBotao();
    if (focar) campo.focus();
  }

  $("botao-adicionar").addEventListener("click", () => adicionar());
  $("botao-voltar").addEventListener("click", () => mostrar("etapa-presenca"));

  $("etapa-familia").addEventListener("submit", async (e) => {
    e.preventDefault();
    const tamanhoAnterior = resposta.tamanho;
    if (await responder(true, lerFamilia(), $("botao-confirmar"), $("erro-familia"))) {
      mostrarConfirmacao(resposta.tamanho !== tamanhoAnterior);
    }
  });

  // ---------- Final ----------
  function juntar(nomes) {
    return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
  }

  async function mostrarConfirmacao(comSorteio, focar = true) {
    $("resumo-familia").textContent = resposta.familia.length
      ? `Esperamos ${juntar(["você", ...resposta.familia])} no dia 16 de janeiro, às 16h.`
      : "Esperamos você no dia 16 de janeiro, às 16h.";
    const letra = $("tamanho");
    const fralda = $("fralda");
    mostrar("etapa-sim", focar);

    if (comSorteio && !semMovimento) {
      $("detalhes-fralda").style.visibility = "hidden"; // reserva o espaço, sem pular a tela
      $("sorteio-titulo").textContent = "Sorteando a sua fralda…";
      fralda.className = "fralda sorteando";
      for (let i = 0; i < 14; i++) {
        letra.textContent = i % 2 ? "G" : "M";
        await new Promise((ok) => setTimeout(ok, 90 + i * 10));
      }
    }
    fralda.className = comSorteio ? "fralda sorteado" : "fralda";
    letra.textContent = resposta.tamanho;
    $("sorteio-titulo").textContent = `Sua fralda é tamanho ${resposta.tamanho}`;
    $("detalhes-fralda").style.visibility = "";
  }

  document.querySelectorAll("[data-alterar]").forEach((b) => b.addEventListener("click", () => {
    preencher();
    mostrar("etapa-presenca");
  }));

  document.querySelectorAll("[data-outra]").forEach((b) => b.addEventListener("click", () => {
    resposta = nova();
    preencher();
    mostrar("etapa-presenca");
  }));

  function preencher() {
    limparErros();
    $("nome").value = resposta.nome;
    $("lista-familia").replaceChildren();
    resposta.familia.forEach((nome) => adicionar(nome, false));
    atualizarBotao();
  }

  // ---------- Início ----------
  $("aviso-teste").hidden = !TESTE;

  if (CONFIG.LOCAL) {
    const local = $("local");
    if (CONFIG.LINK_MAPA) {
      const a = document.createElement("a");
      a.href = CONFIG.LINK_MAPA;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = CONFIG.LOCAL;
      local.append(a);
    } else {
      local.textContent = CONFIG.LOCAL;
    }
    local.hidden = false;
  }

  CONFIG.MARCAS.forEach(({ nome, linha }) => {
    const li = document.createElement("li");
    const forte = document.createElement("strong");
    forte.textContent = nome;
    const span = document.createElement("span");
    span.textContent = linha;
    li.append(forte, span);
    $("marcas").append(li);
  });

  // Em modo de teste nada é lembrado como resposta real depois que a planilha for ligada.
  const anterior = carregar();
  if (anterior && anterior.nome && Boolean(anterior.teste) === TESTE) {
    resposta = anterior;
    if (resposta.vai) mostrarConfirmacao(false, false);
    else mostrar("etapa-nao", false);
  }
})();
