# Site de confirmação: chá de fraldas e revelação

## 1. Ligar na planilha do Google (uns cliques, uma vez só)

1. Crie uma planilha em branco em https://sheets.new e dê um nome a ela.
2. No menu da planilha, abra **Extensões > Apps Script**.
3. Apague o código que aparecer, cole todo o conteúdo de `planilha/Code.gs` e salve.
4. No topo, escolha a função **configurar** e clique em **Executar**. O Google pede autorização: entre com a sua conta e permita. Se aparecer "O Google não verificou este app", clique em **Avançado** e depois em **Acessar projeto**. O aviso é normal, porque o script é seu.
5. Clique em **Implantar > Nova implantação**, escolha o tipo **App da Web** e use:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (não escolha "Qualquer pessoa com Conta do Google")
6. Copie o endereço que termina em `/exec` e cole em `URL_PLANILHA`, no arquivo `config.js`.

A planilha fica com duas abas: **Confirmações** (uma linha por resposta) e **Resumo** (totais de pessoas, G e M).

Se mudar o `Code.gs` depois, use **Implantar > Gerenciar implantações > Editar > Nova versão**. Assim o endereço continua o mesmo.

## 2. Colocar o endereço da festa

Em `config.js`, preencha `LOCAL` e, se quiser, `LINK_MAPA`. O repositório e o site são públicos, então avalie se prefere mandar o endereço só pelo WhatsApp.

## 3. Publicar no GitHub Pages

1. Crie um repositório **público** no GitHub.
2. Envie todos os arquivos desta pasta, com o `index.html` na raiz.
3. Em **Settings > Pages**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e salve.
4. Em alguns minutos o link do site aparece nessa mesma página.

## 4. Testar antes de mandar o convite

Abra o link no celular, confirme uma presença e veja se a linha aparece na planilha. Se a faixa "Modo de teste" aparecer no topo, falta preencher `URL_PLANILHA`. Depois, apague a linha de teste clicando com o botão direito nela e escolhendo **Excluir linha**.

## Como funciona o sorteio

Cada confirmação recebe um tamanho, seja para uma pessoa ou para uma família. Se G e M estão empatados, é sorteio puro. Se um está na frente, sai o outro. Assim a diferença nunca passa de 1 enquanto ninguém desiste. Quem confirma e depois desiste sai da conta, e as próximas respostas reequilibram.

Quem responde de novo com o mesmo nome completo atualiza a própria linha e mantém o tamanho.
