# Notas de desenvolvimento

> Este documento registra as decisões de projeto do dsh-ruleset, os problemas já enfrentados e por que hoje é assim.
> Público alvo: quem assume este plugin, ou quem quer escrever um plugin de auditoria de comportamento.

## 1. Que problema este plugin resolve

Arquivos como `AGENTS.md` / `policy` na prática são apenas **dicas**. As queixas do mercado se concentram em quatro pontos:

1. Regras são só sugestões: o modelo pode esquecer, usar errado, ou ser convencido por texto injetado
2. Quanto mais regras, mais ninguém ousa apagar, e diante de conflito o modelo tem de adivinhar a prioridade
3. Quanto mais longo o arquivo, mais a atenção se dilui (Lost in the Middle), e o custo ainda sobe
4. Ninguém sabe quais regras de fato entraram no modelo nesta rodada, nem se surtiram efeito

O dsh-ruleset não é mais um arquivo de regras: ele transforma regra em algo **avaliável, interceptável e verificável**.

## 2. Estrutura em três camadas

```
policy.yaml  ──injeção──▶  system prompt (em seções por faixa)
     │
     ├──avaliação──▶ predicates (critérios mecânicos) + revisão do modelo (só regras semânticas)
     ├──interceptação──▶ guarda tools/pre-execute (linha vermelha atingida → ask)
     └──registro──▶ findings.json / baseline.json / injected.log / guard.log
```

Toda a implementação das operações fica em `lib/service.js`; ferramentas, rotas HTTP e comando do host são três camadas finas de adaptação.

## 3. Decisões principais

### 3.1 Três valores + faixas, em vez de binário

- Status: `pass / violation / warn / stat / unknown`
- `unknown` nunca conta como `pass`: sem dado é sem dado
- Severidade: `red` (linha vermelha) / `yellow` (restrição rígida) / `stat` (só estatística, sem alarme)

### 3.2 Julgamento por significância (portado do audit-verdict do OpenClaw)

Mudanças fora da linha vermelha precisam ser comparadas com a linha de base; `|z| < 1.96` conta como sem mudança perceptível. Isso resolve o falso problema do "acúmulo de alertas": não ajustando a tolerância, mas vendo se houve piora estatística de verdade.

### 3.3 Falso positivo é custo de longo prazo

O achado tem ciclo de vida: `open / fixed / accepted / false_positive / superseded`. Falso positivo **nunca é apagado**; depois de marcado, ele é descontado dos acertos. Sem isso, os números distorcem para sempre.

### 3.4 O plugin não é dono dos arquivos de regra do usuário

Três princípios rígidos:

1. **AGENTS.md em somente leitura**: o plugin nunca o modifica; só o lê quando não há política e gera `.ruleset/policy.draft.yaml`
2. **policy.yaml só em ação explícita**: grava quando o usuário salva no painel ou chama a ferramenta; antes de gravar, faz backup em `.ruleset/backups/`
3. **Desinstalar não leva capacidade embora**: o botão "Exportar" copia a política e o AGENTS.md para `.ruleset/export/`, então o usuário recupera tudo antes de desinstalar

Mecanismos de apoio:

| Mecanismo | Papel |
|---|---|
| `backupPolicy()` | guarda um instantâneo antes de cada escrita, com o índice em `backups/index.json` |
| Reverter | restaura qualquer backup escolhido; **faz backup antes de reverter** (`pre-restore`), para que a reversão não seja irreversível |
| `exportForKeep()` | exporta política + AGENTS.md para manter depois da desinstalação |

Origem deste princípio: ferramenta de auditoria é a primeira a ser suspeita de "vai mexer nas minhas coisas?". Melhor um passo extra de backup do que o usuário com medo de ter os arquivos tomados.

### 3.5 Interceptar com ask, não com recusa rígida

`tools/pre-execute` devolve `ask`: dá para barrar, mas você libera na hora. `ctx.tools.guard()` é recusa irreversível, flexibilidade baixa demais; considerar só em cenário de tolerância zero de verdade.

## 4. Evolução da camada de transporte (importante)

1. No começo registrávamos as rotas HTTP com `connection.fetch.register`, e no web funcionava
2. No desktop, sob `dsh-app://`, todas essas rotas davam 404. Não era plugin sem carregar: naquele protocolo não existe esse canal
3. O diagnóstico fez curvas: primeiro suspeitamos de falha ao carregar o plugin, depois instalamos pacotes de inspector no profile (inútil, os dois pacotes não são bundle)
4. Solução final: `lib/commands.js` registra o comando `/ruleset <json>`; o cliente tenta primeiro o canal de comando e, se falhar, volta ao HTTP
5. Conclusão: `connection.fetch.register` é API oficial, mas **não existe em todo runtime**

Lição: não presuma que um serviço existe em todo host; ou detecte a capacidade, ou prepare o retorno.

## 5. Problemas já enfrentados na implementação de critérios

| Problema | Sintoma | Correção |
|---|---|---|
| Regex amplo | `origem\|sources` acertava 195/195 | trocar por `field-presence` em nível de campo |
| Objeto amplo demais | regra de pesquisa tratava `AGENTS.md` como registro de pesquisa | acrescentar `pathPattern` + `excludePath` |
| Literais dentro do texto do comando | `python3 -c "…sudo…"` contava como comando | ancorar no início do segmento + reconhecer aspas |
| JS não suporta `(?s)` | o critério inteiro falhava | converter antes de compilar |
| Cardinalidade não é número de eventos | o mesmo registro era julgado várias vezes | deduplicar por arquivo e agrupar incidentes (janela de 15 s) |
| Repetição entre janelas | o mesmo problema reaparece quando a janela muda | supersede + chave estável |

## 6. Falhas de "pacote inteiro não carrega" já ocorridas

Qualquer não conformidade no lado do host faz o plugin inteiro não carregar em silêncio, enquanto o bundle do cliente continua velho, com o sintoma de "painel na tela, todas as interfaces em 404".

Já ocorreram três vezes:

1. Chave `exports` do `package.json` escrita como `'."'`
2. Schema de saída de ferramenta usando `required: true` em nível de propriedade
3. `routes.js` / `observe.js` com `import` repetido do mesmo identificador

Defesa: `test/load.test.mjs` realmente faz `import` do plugin e afirma que ferramentas e rotas registram com sucesso.

## 7. Testes

```bash
npm test          # 20 casos: validação, critérios, extração, deduplicação, carregamento, guarda
```

Ao acrescentar critério, inclua pelo menos três casos: acerto, liberação e a fronteira que não deve acertar.

## 8. Problemas conhecidos

1. Alterar o plugin exige reiniciar o processo do host, sem hot plug (o HMR do DSH cobre só artefatos de build)
2. Propriedades de slot do cliente e tokens de tema não podem ser obtidos via `cordis_inspect` (provider de cliente não registrado)
3. A "definição de objeto" da regra ainda fica espalhada nos parâmetros do critério, sem campo próprio
4. A revisão do modelo não passou por calibração humana (sem kappa); hoje é só referência e não entra na decisão de linha vermelha e restrição rígida
5. Cada auditoria descompacta todas as sessões (cerca de 48 MB para 26 sessões), o que fica lento com muitas sessões

## 9. Próximas prioridades

1. Transformar o objeto da regra em campo (`object: file|command|turn|task`), que o critério precisa declarar
2. Fortalecer a verificabilidade da injeção: gravar a impressão digital da injeção nos eventos da sessão, não só no log do plugin
3. Amostragem da revisão do modelo + calibração kappa
4. Desempenho: usar session projections para evitar a varredura completa
