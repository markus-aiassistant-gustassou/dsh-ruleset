# Histórico de mudanças

## 0.3.4

A injeção passou a fazer parte do próprio plugin, e entrou o aviso de nova versão.

- **Injeção por padrão**: o `injectMode` do `cordis.patch.yml` deixou de ser `off` e virou `compact`; numa instalação limpa as regras já entram no contexto (antes o padrão era não injetar, o que era uma falha de distribuição)
- **Capacidades do antigo dsh-standards incorporadas**: novo interruptor `includeHeader`; a busca do caminho da política também aceita a variável de ambiente antiga `DSH_STANDARDS_POLICY`
- **Aviso de atualização**: novo `lib/update.js` e `GET /api/dsh-ruleset/update`, com o cabeçalho do painel mostrando "nova versão vX (atual vY)"; cache de 6 horas, tempo limite de 1,5 segundo e falha silenciosa
- Correção: com `includeHeader: false` não sobra mais a primeira linha em branco

## 0.3.1

Sugestões para quem escreve regras, e fim das regras vazias em silêncio.

- `ruleset_advice` + `/api/dsh-ruleset/advise`: para cada regra, verifica se o critério dá para avaliar **antes** de começar o trabalho (a lição das tarefas longas), se as isenções estão escritas, se o objeto auditado está delimitado e se o limite numérico tem origem
- sugestão de faixa: propõe linha vermelha, restrição rígida ou regra flexível com o motivo
- adoção em um clique por sugestão (`/api/dsh-ruleset/apply-advice`): acrescenta o texto de isenção, adiciona padrões de escopo, troca critério posterior por `declare-first`, preenche a chave de métrica que falta ou muda a faixa da regra
- o formulário de regra nova mostra dicas ao vivo (tamanho, palavras obrigatórias, origem do limite, objeto auditado, isenções)
- falha ao carregar a política não é mais silenciosa: o motivo vai para `.ruleset/load-error.log` e o painel mostra qual regra e qual critério desconhecido falharam, em vez de simplesmente não desenhar nenhum cartão

## 0.3.0

Métricas de governança e painel mais amigável.

- incorporada a revisão de tarefa longa do OpenClaw de 24/11/2026: `declare-first` (declarar um plano antes de trabalhar; a isenção de tarefa curta exige ação única, nenhuma busca externa e no máximo 2 chamadas) substitui o portão posterior de `≥12 chamadas / ≥180s`, que não dava para avaliar no começo
- novo `phase-gap`: um turno que passa de 30 minutos sem saída do assistente conta como progresso silencioso
- cobertura do critério (geral e por faixa) e capacidade de evidência (esse critério consegue apontar de volta para um seq ou caminho?) aparecem na verificação de saúde
- painel: resumo de governança em três faixas (avaliável, parcial, não avaliável), guia de primeira execução, dica de arrastar e o texto "acertos / amostra" em vez de uma fração solta

## 0.2.3

- selos no README (versão npm, downloads semanais, licença, CI); saiu o rótulo "(rascunho)"

## 0.2.2

- publicado no npm: `dsh plugin add dsh-ruleset`
- o pacote passou a incluir `docs/PREDICATE-PLAYBOOK.md` e `DEVELOPMENT.md`

## 0.2.1

Listagem em comunidades e polimento da documentação.

- **listado** em `awesome-dsh-plugin/awesome-dsh-plugin` na seção Segurança e Permissões (mesclado em 18/11/2026, PR #16379)
- enviado para `awesome-dsh-plugin/awesome-dsh-plugin` (fonte do índice do mercado de plugins) e para `kejixiaoliang/awesome-dsh-plugins`
- os READMEs listam os envios às comunidades e o comando de instalação pelo GitHub enquanto a publicação no npm não estava disponível

## 0.2.0

Escrita e verificação de regras de ponta a ponta.

- painel web (grade de cartões, três colunas: linha vermelha, restrição rígida, regra flexível), com arrastar para mudar a faixa e gravação em `policy.yaml`
- escrita de regra em uma frase: o modelo escolhe o critério, há um recuo determinístico quando o modelo não responde, e existe o "explique esta regra" (objeto, gatilho, expectativa, exceção) via `ruleset_introspect`
- o conjunto de critérios chegou a 15: entraram `never`, `per-turn-cap`, `wal`, `bypass`, `approval-gated`, `permission-change`, `job-dangling`, `command-audit`, `change-gate`, `doc-refs` e `explain-first`
- guarda de linha vermelha: `tools/pre-execute` devolve `ask` para `sudo`, `chmod 777`, `curl | sh`, escritas em caminhos de sistema e textos com cara de credencial; os acertos vão para `.ruleset/guard.log`
- achados com ciclo de vida (`open/fixed/accepted/false_positive/superseded`); achados triados descontam dos acertos e nunca são apagados; junção de incidentes em 15s; chaves estáveis; substituição após 7 dias
- significância contra a linha de base: teste z de duas proporções (`|z| < 1,96` significa sem mudança relevante), com a direção de cada regra mostrada no painel
- impressão digital da injeção: `.ruleset/injected.log` registra cada texto de regra injetado diferente
- saúde das regras: duplicatas, conflitos, regras sem critério, custo em tokens da injeção
- garantias de propriedade: `AGENTS.md` só para leitura; `policy.yaml` só é gravado em ação explícita, com cópia de segurança em `.ruleset/backups/`, reversão em um clique e exportação
- documentação: `docs/PREDICATE-PLAYBOOK.md` (lições que vieram de falsos positivos reais) injetado como seção curta e legível por `ruleset_playbook`
- 20 testes, incluindo um teste de fumaça de carregamento do plugin e testes de comportamento da guarda; GitHub Actions em Node 22/24
- transporte: as rotas HTTP são adaptadores finos sobre um único `service.js`; o comando de host `/ruleset` serve de reserva onde as rotas não estão disponíveis

## 0.1.0

- um único arquivo de política alimenta a injeção no prompt e a checagem de três valores
- 9 tipos de critério: regex, path-boundary, field-presence, sequence-order, count-threshold, requires, turn-condition, duration, metric
- validação da política no carregamento (sem dependência externa); política inválida vira unknown e nunca recua para outra fonte
- legado separado pelo mtime do arquivo; instantâneo diário está fora do escopo deste pacote
- 12 testes: validação e comportamento dos critérios
- comparação com um conjunto de coletor escrito à mão: 8 de 10 idênticos, 2 diferem na granularidade da evidência
