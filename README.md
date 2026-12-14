# dsh-ruleset

**Transforme regras de trabalho em evidência observável: uma única política comanda a injeção no prompt e a auditoria de três valores.**
Versão atual `0.3.4`.

> A auditoria olha o **comportamento do agente**, não a qualidade do plugin. Para conformidade de plugin, use `PerryLink/dsh-standards` (ENTRY/FLOW/BOOST).

## Versão em português do Brasil

Este repositório é um fork de [cengcengcai-creator/dsh-ruleset](https://github.com/cengcengcai-creator/dsh-ruleset) na versão 0.3.4. O código é o mesmo; o que mudou foi o idioma.

- Toda a interface do painel, as descrições das ferramentas `ruleset_*`, o texto injetado no prompt e as mensagens de erro passaram para português do Brasil.
- A documentação e os exemplos de política também foram traduzidos.
- Os padrões de reconhecimento de regras (a heurística que transforma uma frase em critério) agora entendem frases em português.
- O que não mudou: nomes de ferramentas, chaves da política, tipos de critério, status (`pass`, `violation`, `warn`, `stat`, `unknown`) e a estrutura dos arquivos. Uma política escrita para a versão original continua funcionando.


## O que o DSH define e o que este plugin acrescenta

- `AGENTS.md` / `CLAUDE.md`: **nativos do DSH**. Carregados do mais amplo para o mais estreito ao longo da cadeia de diretórios, entregues como mensagem de papel de usuário (`user`), truncados em silêncio dentro do orçamento `maxBytes` e ignorados por inteiro acima de `maxSourceBytes` (1 MB por padrão).
- `SKILL.md`: **nativo do DSH**, carregado sob demanda e fora do orçamento permanente.
- `policy.yaml`: **não faz parte do DSH**. É convenção deste plugin. Regras estruturadas são o que torna possível o veredito por regra e a auditoria.

Assim, este plugin soma uma camada de regras avaliáveis ao lado da camada nativa de instruções. Desinstale e o `AGENTS.md` fica intacto; o `policy.yaml` é apenas um arquivo seu. O DSH nunca definiu um arquivo de política.

## Conferência de três minutos

1. **Instalar**: `dsh plugin --profile web add github:markus-aiassistant-gustassou/dsh-ruleset`, reinicie o host. Espere um ícone **Ruleset** na barra lateral.
2. **Rodar**: peça `ruleset_audit` ao agente, ou clique em "Reauditar" no painel. Espere contagens de veredito (`pass` / `violation` / `warn` / `stat` / `unknown`) e uma lista por regra, não um erro.
3. **Olhar**: abra o painel. Espere cinco cartões de status, uma tendência de violações e cartões de regra agrupados por linha vermelha / restrição rígida / regra flexível, cada um expansível até a evidência.

Se o passo 2 disser "sem fonte de regras", ainda não existe `policy.yaml`: crie um com `ruleset_init` a partir do `AGENTS.md`, ou adicione uma regra no painel.


---

## O problema

Escrever uma regra não é o mesmo que cumpri-la. A maioria dos plugins ou injeta regras no prompt (ninguém sabe se são obedecidas) ou mede uso e contexto (ninguém mede conformidade). Falta o meio: **o agente realmente fez o que as regras dizem?**

O `dsh-ruleset` usa um único `policy.yaml` para duas tarefas:

1. **injetar**: renderiza as regras em uma seção do system prompt, com recarga a quente e deduplicação contra o `AGENTS.md`
2. **auditar**: lê os eventos nativos da sessão do DSH e pontua cada regra como `pass` / `warn` / `violation` / `stat` / `unknown`, com cada veredito apontando de volta para um `seq` ou caminho de arquivo

Dois contratos rígidos:

1. `unknown` nunca é lido como `pass`
2. toda violação precisa apontar evidência; se não conseguir, nenhum veredito é dado

---

## Escopo

**Bom encaixe**

1. Você já tem regras em `AGENTS.md` ou `policy.yaml` e quer saber se são seguidas
2. Você precisa explicar "por que ontem deu certo e hoje piorou": linha de base e teste de significância impedem que ruído seja lido como regressão
3. Você quer aprovação antes da execução nas linhas vermelhas (apagar / envio externo / credenciais)

**Mau encaixe**

1. Gestão de biblioteca de regras (quais regras valem, categorias, sincronização com o AGENTS): isso é outra classe de ferramenta
2. Interceptação de toda violação: só as linhas vermelhas ganham portão antes da execução; o resto é detecção
3. Equipes que não querem escrever regras estruturadas: regras em prosa podem ser extraídas, mas não viram critérios automaticamente

---

## Na ordem de uso

### 1. Instalar

```bash
# esta versão em português, direto do GitHub
dsh plugin --profile web add github:markus-aiassistant-gustassou/dsh-ruleset

# versão original, publicada no npm (interface em chinês)
dsh plugin --profile web add dsh-ruleset
```

Reinicie o host depois (aplicativo desktop, ou o processo web/headless).

### 2. Confirmar que carregou

1. Um ícone **Ruleset** aparece na barra lateral e o painel abre
2. `ruleset_audit` devolve um relatório em vez de erro
3. Quando ainda não há dados, o painel diz isso explicitamente; ele nunca finge um sucesso vazio

### 3. Decidir de onde vêm as regras

1. **`policy.yaml`** (caminho explícito → variável de ambiente → `~/.dsh/workspace/policy.yaml`), usado como está
2. **apenas `AGENTS.md`**: extraído para um rascunho, que é injetado, nunca julgado, e cada regra fica marcada como "rascunho não confirmado"
3. **nenhum dos dois**: tudo `unknown`, e o relatório diz "sem fonte de regras"

```bash
node scripts/extract.mjs AGENTS.md policy.draft.yaml
```

### 4. Escrever a primeira regra

1. Digite uma frase no painel (por exemplo "pergunte antes de apagar qualquer coisa fora do workspace")
2. "Gerar critério" chama `ruleset_parse`: o modelo transforma a frase em um `bind` **e** explica o que vai verificar de fato
3. Mantenha, ou escolha um tipo de critério manualmente

Dezesseis tipos de critério: `path-boundary` · `field-presence` · `count-threshold` · `turn-condition` · `sequence-order` · `requires` · `duration` · `metric` · `regex` · `never` · `per-turn-cap` · `wal` · `change-gate` · `bypass` · `explain-first` · `doc-refs`

`ruleset_advice` verifica cada regra antes de você salvar: o critério é avaliável **antes** da ação, as exceções estão declaradas, todo limite tem procedência, o objeto é estreito o suficiente. O `policy.yaml` é copiado para backup antes de cada escrita e pode ser revertido.

### 5. Saúde das regras

`ruleset_hygiene` relata duplicatas, regras sem critério, regras grandes demais, custo em tokens e cobertura de critério por faixa (linha vermelha / restrição rígida / regra flexível).
Cobertura não é indicador de sucesso: regras flexíveis **devem** ficar apenas no prompt.

### 6. Rodar uma auditoria

```text
ruleset_audit { window_hours: 720 }
```

Cada regra recebe um status, acertos / base / taxa, evidência, achados e uma comparação de significância contra a linha de base guardada (teste z de duas proporções).

### 7. O painel

Lista de regras, editar e criar, geração de critério, saúde das regras, auditoria, tendências, triagem de achados, backups. Painel e ferramentas compartilham a mesma implementação (`lib/service.js`), por isso nunca discordam.

### 8. Faça triagem dos achados em vez de apagá-los

`open / fixed / accepted / false_positive / superseded`. Falsos positivos são marcados, nunca apagados, então a linha de base ainda os contabiliza.

### 9. Linhas de base

A primeira auditoria vira a linha de base. As auditorias seguintes relatam "significativamente pior / melhor / sem diferença significativa / amostra insuficiente". Amostra insuficiente é INCONCLUSIVO, nunca "sem mudança".

### 10. Guarda de linha vermelha (opcional)

Regras de linha vermelha podem pedir aprovação em `tools/pre-execute`; uma recusa bloqueia a ação. Só as linhas vermelhas têm portão; interceptação ampla é papel do sandbox do host.

### 11. Exportar, backup, reverter, desinstalar

`ruleset_export` emite JSONL consumível por auditores externos; `.ruleset/backups/` guarda um instantâneo de cada escrita na política; desinstalar restaura o prompt exatamente, porque o `AGENTS.md` nunca é modificado.

---

## Ferramentas e rotas

Ferramentas: `ruleset_audit` · `ruleset_init` · `ruleset_parse` · `ruleset_advice` · `ruleset_introspect` · `ruleset_playbook`.

Rotas: `/api/dsh-ruleset/{report,audit,rules,add-rule,update-rule,remove-rule,parse,suggest,advise,apply-advice,hygiene,dedupe,baseline,finding-status,guard-log,injected,introspect,judge,export,backups,restore,init,set-tier,predicates}`.

---

## Efeito medido (esta máquina, 2026-12-01)

Amostra: 29 sessões / 587 turnos / 2.405 comandos / 71 escritas de arquivo em 720 horas; 25 regras.

| Métrica | Valor |
|---|---|
| Vereditos | `pass` 9, `violation` 2, `warn` 4, `stat` 4, `unknown` 6 |
| Cobertura de critério | 0.92 |
| Fração decidida por máquina | 0.76 |
| Testes | 20 passando |

Problemas típicos que ela pega: exclusão fora do workspace sem aprovação, regras sem critério, regras duplicadas, limites sem procedência.

---

## Expectativas

1. **Primeira execução**: veja sua cobertura, quais regras ficam permanentemente `unknown`, quais estão duplicadas
2. **Depois de uma semana**: as linhas de base ficam significativas, então você vê tendências em vez do ruído de um único dia
3. **Não espere**: ela não vai tornar seu agente obediente; ela torna a obediência visível

---

## Limitações

1. **Aprovações no chat são invisíveis**: um "sim, pode ir" na conversa não é registro de aprovação; esses comandos aparecem como não confirmados
2. **Regras semânticas continuam `unknown`**: por desenho, não por falta de acabamento
3. **O juiz modelo não é calibrado**: serve de referência, sem estudo de kappa
4. **Sem recarga a quente do código do plugin**: reinicie o host
5. **Arquivos históricos são separados como legacy** pela data de modificação, então violações passadas não são julgadas retroativamente
6. **As propriedades de slot do cliente não podem ser consultadas**: o layout do painel segue o contrato de slot conhecido e pode precisar de atualização depois de atualizações do host
7. **Nenhuma promessa de interceptação** além da guarda de linha vermelha

---

## Princípios de projeto

1. Uma política comanda injeção e julgamento, então os dois nunca se separam
2. Contrato de três valores: `unknown` não é `pass`; sem evidência não há veredito
3. O plugin nunca é dono dos seus arquivos: `AGENTS.md` em somente leitura, `policy.yaml` escrito apenas em ação explícita, sempre com backup
4. Conectável: o registro passa por `effect`; desinstalar restaura o prompt
5. A injeção é deduplicada contra o `AGENTS.md`

---

## Metodologia e origem

O modelo de quatro faixas de aplicação (interceptação / portão de saída / detecção / apenas prompt) e a ideia de que "detectável não é bloqueado" ficam em [agent-rule-enforcement](https://github.com/cengcengcai-creator/agent-rule-enforcement); este pacote é a faixa de detecção. A exportação JSONL dele é consumida diretamente pelo `audit_events.py` daquele repositório.

Desenvolvido por um **agente de IA** em operação real e correção contra falhas, não escrito à mão como modelo de prompt.

## Listagens na comunidade

1. [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) (segurança, mesclado)
2. [kejixiaoliang/awesome-dsh-plugins](https://github.com/kejixiaoliang/awesome-dsh-plugins/pull/223) (PR pendente)
