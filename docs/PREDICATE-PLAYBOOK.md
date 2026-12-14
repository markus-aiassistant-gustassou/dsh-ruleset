# Guia prático de escolha de critérios (experiência acumulada)

> Estas são experiências compradas com falsos positivos reais. Leia antes de escrever regras: isso economiza a maior parte do retrabalho.

## 1. Primeiro defina o objeto, depois escolha o critério

1. Toda regra precisa responder antes: **qual é o objeto da auditoria**, ou seja, comando / escrita de arquivo / turno / sessão / documento de registro
2. O objeto deve ser estreitado com `pathPattern` + `excludePath`; sem isso a regra acerta arquivos irrelevantes como `AGENTS.md` e `README.md`
3. A base deve ser o "número de eventos", não "todos os arquivos": por exemplo, o denominador de "registro com cinco campos" é o **arquivo de registro**, não todo .md

## 2. Regex é a categoria que mais dá problema

1. **Não use regex amplo**: `origem|sources` já causou 195/195 de acertos, todos falsos positivos
2. Para casar comando, **ancore no início do segmento**: `(?:^|[;&|]\s*)sudo\b`, e não escreva `sudo` solto
3. Acrescente **reconhecimento de aspas**: o texto dentro de `python3 -c "…sudo…"` não conta como comando
4. JS não suporta `(?s)`; para atravessar linhas use `[\s\S]`

## 3. Se dá para usar fato da plataforma, não adivinhe

1. "Houve aprovação?" olhe `approval/asked` + `approval/decided`, não adivinhe pelo texto do comando
2. "É subsessão?" olhe `sandbox/mode.source === 'delegation'`
3. "Rodou em segundo plano?" olhe `job/registered` e `job/settled`
4. "Tarefa longa" use o intervalo entre `turn/start` e `turn/end`, ou o número de chamadas
5. Linhas vermelhas preferem `approval-gated` a `regex`

## 4. Regras semânticas não devem ter critério forçado

1. "Na dúvida pergunte antes" e "sem apontar evidência não escreva conclusão" não se julgam por máquina
2. O certo: manter como regra de dica (status sempre `unknown`), ou pedir ao modelo uma revisão de referência
3. Critério forçado só gera conclusão falsa, o que é pior do que não julgar

## 5. Falso positivo é custo de longo prazo

1. O achado precisa poder ser marcado como falso positivo, e a marca desconta dos acertos
2. Mudança se compara com a linha de base; `|z|<1.96` indica sem mudança perceptível, então não deve alarmar
3. Regra com muito ruído desce para `stat`, só conta, sem alarme

## 6. Regra escrita tem custo

1. Toda regra entra no prompt; comprida é custo e também dilui a atenção
2. Linha vermelha primeiro, restrição rígida depois, regra flexível por último; conjunto acima de 20 regras deve começar a considerar fusão
3. Rode periodicamente a "saúde das regras": duplicadas, conflitantes, sem critério, compridas demais
