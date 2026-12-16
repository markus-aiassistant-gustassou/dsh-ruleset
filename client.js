window.__ModuleLoader__.load({
  id: 'dsh-ruleset',
  factory(require) {
    const React = require('react')
    const primitives = require('@deepseek-ai/dsh-client-ui-primitives/client')
    const {
      Button,
      Tooltip,
      Menu,
      Input,
      Checkbox,
      SegmentedControl,
      SegmentedTabs,
      SettingsForm,
      SettingsValueField,
      Switch,
      Tag,
      IconSettingsOutlineRegular,
      IconTrashOutlineRegular,
      IconEditOutlineRegular,
    } = primitives
    const h = React.createElement
    const PANEL_ID = 'dsh-ruleset'
    const PACKAGE_NAME = 'dsh-ruleset'
    const SETTINGS_NAMESPACE = 'dsh-ruleset'
    const SETTINGS_FORM_ID = 'dsh-ruleset-settings'
    const NS = 'ruleset'
    const BUILD = 'ui-210829'

    /* ---------- Dicionários da interface (en, pt, es, zh) ---------- */
    const en = {
      panel: 'Ruleset',
      title: 'Ruleset',
      subtitle: 'Rule compliance observation',
      sourceLine: 'Rule source: {kind}{draft}',
      sourceKindPolicy: 'policy file',
      sourceKindAgentsDraft: 'AGENTS.md draft',
      sourceKindNone: 'none',
      sourceDraft: ' (draft)',
      updateAvailable: ' · new version v{latest} (current v{current})',
      errHttp: '{path} → HTTP {status} ({url}): {body}',
      errBadJson: '{path} returned a non-JSON response: {body}',
      busy: '…',
      refresh: 'Refresh',
      auditAgain: 'Audit again',
      judge: 'Model review',
      judgeBusy: 'Reviewing…',
      judgeHint: 'Reviews only the rules without an automatic criterion',
      judgeFail: 'Model review failed',
      health: 'Rule health',
      healthHint: 'Checks which rules still have no automatic criterion and suggests one',
      advice: 'Suggestions',
      adviceHint: 'Suggests improvements for each rule, using criteria such as "the evaluation form must be verifiable before starting"',
      baseline: 'Set baseline',
      baselineHint: 'Records the current result as baseline; after that, non-significant differences no longer show in red',
      baselineFail: 'Failed to create baseline',
      backups: 'Backups and restore',
      backupsHint: 'View policy backups, restore, or export to preserve the rules',
      rangeLabel: 'Observation window',
      range1d: 'Last 1 day',
      range7d: 'Last 7 days',
      range30d: 'Last 30 days',
      kpiPass: 'Passed',
      kpiViolation: 'Violation',
      kpiWarn: 'Pending',
      kpiStat: 'Statistic',
      kpiUnknown: 'Unknown',
      statusPass: 'Passed',
      statusViolation: 'Violation',
      statusWarn: 'Warning',
      statusStat: 'Statistic',
      statusUnknown: 'Unknown',
      statusOpen: 'Open',
      statusFixed: 'Fixed',
      statusAccepted: 'Accepted',
      statusFalsePositive: 'False positive',
      statusSuperseded: 'Superseded',
      levelRed: 'Red',
      levelYellow: 'Yellow',
      levelStat: 'Statistic',
      rateNA: 'n/a',
      hitsSample: 'hits {hits} / sample {base}',
      noSample: 'no sample in window',
      zWorse: 'worse than baseline (strength {z})',
      zBetter: 'better than baseline (strength {z})',
      zSame: 'no clear change from baseline (strength {z})',
      cardDragHint: 'Drag to another column to change the tier; click to see the details',
      edit: 'Edit',
      editHint: 'Edit this rule',
      deleteHint: 'Delete this rule',
      deleteConfirmHint: 'Click again to confirm deletion',
      deleteConfirm: 'Confirm deletion?',
      deleteAria: 'Delete rule {title}',
      ruleTextLabel: 'Rule text:',
      howEvaluated: 'How it is evaluated:',
      none: '(none)',
      evalForm: 'Evaluation form:',
      evalFormNone: 'Evaluation form: none (hint only, does not take part in evaluation)',
      samplingPeriod: 'Sampling period:',
      samplingDetail: 'Observation window {window} · curve aggregated by {granularity} · {points} points at the moment',
      daysCount: '{count} days',
      hoursCount: '{count} hours',
      unitHour: 'hour',
      unitDay: 'day',
      unitWeek: 'week',
      resultThisTime: 'Result this time:',
      significance: 'Significance:',
      significanceDetail: 'z={z} (|z|<1.96 means a difference not significant from the baseline)',
      modelReview: 'Model review:',
      pendingFindings: 'Pending findings:',
      falsePositive: 'False positive',
      fixed: 'Fixed',
      accept: 'Accept',
      evidenceLabel: 'Evidence:',
      triageFail: 'Failed to mark finding',
      trendTitle: 'Violation trend',
      trendGranularity: 'Trend granularity',
      pointsCount: '{count} points',
      trendNeedMore: 'Audit once more to draw the line',
      trendEmpty: 'No trend data yet (needs at least 2 audits)',
      chartPointTitle: '{time} · violations: {value}',
      chartPeak: 'peak {max}',
      backupsTitle: 'Policy backups',
      backupsSummary: '{count} files · automatic copy before every rule write',
      backupNow: 'Back up now',
      exportPolicy: 'Export policy + AGENTS.md',
      exportSuccess: 'Exported to {dir}',
      backupsEmpty: 'No backups yet',
      restoreOne: 'Restore this one',
      restoreSuccess: 'Restored to {file}',
      restoreFail: 'Failed to restore',
      loadErrorTitle: 'The rules did not load (that is why there are no cards)',
      loadErrorHint: 'Common cause: the policy uses a criterion type unknown to the running code (after updating the plugin, the host must be restarted)',
      loadFail: 'failed to read',
      auditFail: 'audit failed',
      removeFail: 'failed to delete',
      setTierFail: 'Failed to change tier',
      adviceSummary: 'Rule suggestions: {withAdvice}/{rules} can improve (required {error} · recommended {warn} · reference {info})',
      adopt: 'Adopt',
      adoptFail: 'Failed to adopt',
      healthTitle: 'Health: {count} rules without an automatic criterion',
      healthEvidence: 'Evaluable / partial / not evaluable',
      healthCoverage: 'Criterion coverage',
      healthCoverageValue: '{pct}% (red line {withBind}/{total})',
      healthJudgeRate: 'Evaluation rate in this window',
      healthStats: 'Rules: {total} · about {tokens} tokens · repeats: {dupes} groups · conflicts: {conflicts} groups · no criterion: {noBind}',
      healthLongest: ' · longest: {id} ({chars} characters)',
      conflictTag: 'Conflict',
      suggestionType: 'Suggestion: {type}',
      notMechanizable: 'Not mechanizable yet ({classification})',
      use: 'Use',
      tierRedline: 'Red line',
      tierHard: 'Hard restriction',
      tierSoft: 'Flexible rule',
      rulesCount: '{count} rules',
      factsLine: '{sessions} sessions · {turns} turns · {commands} commands',
      addRule: 'Add rule',
      describeRule: 'Describe this rule in one sentence',
      rulePlaceholder: 'e.g.: before deleting files outside the workspace, ask me; the exported report needs the type field; if context goes over 50%, warn me',
      parsing: 'Understanding the sentence…',
      formatTipsTitle: 'Format suggestions (real time)',
      tipShort: 'Too short: say in which situation doing what is required or forbidden',
      tipObligation: 'Missing a word of obligation: use "it is required / it is forbidden / must"',
      tipNumber: 'There is a number without a source: add "the limit comes from real measurement"',
      tipObject: 'It does not state the audit object: add "command / file / turn / record"',
      tipExemption: 'It does not state the exemption: add "exemption condition + justification"',
      formatOk: 'The format looks complete',
      needConfirm: 'I need your confirmation: {ask}',
      missingInfo: 'Missing: {missing}',
      modelEvalForm: 'Evaluation form chosen by the model',
      byLlm: 'Chosen by the model after understanding the sentence',
      byHeuristic: 'Model unavailable, I used rule matching',
      hideManual: 'Hide manual choice',
      showManual: 'Advanced: choose the evaluation form manually',
      evalType: 'Evaluation form',
      evalTypePlaceholder: 'Choose a form',
      searchEvaluationTypes: 'Search evaluation forms',
      searchSources: 'Search sources',
      noMatches: 'No matching options',
      clearSearch: 'Clear search',
      clearSelection: 'Clear selection',
      sourcesPlaceholder: 'Select…',
      ruleNameLabel: 'Rule name (shown on the card)',
      ruleName: 'Rule name',
      ruleTextPrompt: 'Rule text (goes into the prompt)',
      modelSuggestions: 'The model suggests splitting it into verifiable rules like this:',
      modelNoSuggestion: 'The model did not give a verifiable criterion; here are common ways to split it (click to use):',
      setPrimary: 'Set as primary · {type}',
      setPrimaryHint: 'Set as the main criterion (replaces the current evaluation form)',
      addCriterion: '+ Add',
      otherLabel: 'Other: describe yourself what to check',
      otherPlaceholder: 'e.g.: the record needs the sources and retrieved_at fields',
      interpretAdd: 'Interpret and add',
      interpretFail: 'No criterion came out of this sentence; rephrase it or click a type above',
      willSaveCriteria: 'Will save {count} criteria:',
      save: 'Save',
      saveWithCount: 'Save ({count} criteria)',
      promptOnly: 'Hint only (does not evaluate)',
      cancel: 'Cancel',
      autoBackupNote: 'Automatic backup of policy.yaml before saving',
      saveFail: 'Failed to save',
      describeFirst: 'Describe the rule in one sentence first',
      editRuleTitle: 'Edit rule · {id}',
      notDefined: 'not defined',
      noAutoCriterion: 'No automatic criterion at the moment',
      editSuggestions: 'With the current text, the model suggests evaluating like this:',
      modelSuggestion: 'Model suggestion:',
      setOnly: 'Set as the only criterion · {type}',
      setOnlyHint: 'Replace all criteria',
      addParallel: '+ In parallel',
      addParallelHint: 'Add in parallel',
      understanding: 'Understanding…',
      askModel: 'Ask the model to understand this rule',
      introError: 'Failure: {error}',
      introObject: 'Object: {object}',
      introTrigger: 'Trigger: {trigger}',
      introExpectation: 'Expected: {expectation}',
      introExceptions: 'Exceptions: {exceptions}',
      noneInParens: '(none)',
      introMechanical: 'Mechanizable: {yesNo}{suggestion}',
      yes: 'yes',
      no: 'no',
      suggestionTypeOnly: ' (suggestion: {type})',
      useSuggested: 'Use the suggested criterion',
      changeHint: "Didn't like it? Change it in one sentence:",
      changePlaceholder: 'e.g.: start checking whether the command contains rm -rf',
      reparse: 'Re-evaluate with this sentence',
      reparseOk: 'Updated as the model understood it',
      reparseFail: 'Failed to interpret',
      criterionMain: 'Main criterion',
      criterionParallel: 'Parallel {index}',
      criterionHeading: '{label} · {type}',
      remove: 'Remove',
      saveChanges: 'Save changes',
      explainFirstNoParams: 'No parameters: checks whether there is explanatory text before the first tool call in each turn',
      patternCommandRegex: 'Command pattern to match (regex)',
      exemptPathsLabel: 'Exempt paths (comma-separated, may be empty)',
      requiredFieldsLabel: 'Required fields (comma-separated)',
      consecutiveFailuresLabel: 'How many consecutive failures count as a violation',
      turnMinCallsLabel: 'From how many calls in a turn the task counts as long',
      requiredActionRegex: 'Required action (regex)',
      taskPatternLabel: 'What counts as a task that should have searched first (regex)',
      minSamplesLabel: 'Minimum tasks to evaluate',
      triggerConditionRegex: 'Trigger condition (regex)',
      minMinutesLabel: 'From how many minutes it counts as stuck',
      thresholdLabel: 'Limit (0 to 1, for example 0.4 = 40%)',
      patternRegex: 'Pattern to match (regex)',
      whereToLook: 'Where to look',
      sourceCommands: 'Commands',
      sourceFileWrites: 'Written content',
      predPathBoundary: 'the command deleted a path outside the workspace without confirming first',
      predFieldPresence: 'the file is missing the required fields',
      predCountThreshold: 'keep trying the same command after consecutive failures',
      predTurnCondition: 'the required action does not appear in a long task',
      predSequenceOrder: 'diagnostic/development task without consulting external sources first',
      predRequires: 'if you do X, then Y is mandatory',
      predDuration: 'a single call got stuck beyond the limit',
      predMetric: 'the indicator went past the limit',
      predRegex: 'the command or content contains the indicated pattern',
      predExplainFirst: 'text explaining before the first tool call in each turn',
      predUnknown: 'unknown criterion',
      altFieldPresence: 'the record needs to list the sources and the collection date',
      altRegex: 'the written content needs a sources section',
      altCountThreshold: 'keep trying the same search after consecutive failures',
      openSettings: 'Open plugin settings',
      settingsUnavailable: 'The plugin settings page is not available right now.',
      settingsTitle: 'Ruleset settings',
      settingsIntro: 'Changes are saved together and take effect without restarting the plugin.',
      settingsCategories: 'Settings categories',
      settingsTabGeneral: 'General',
      settingsTabInjection: 'Injection',
      settingsLoading: 'Loading settings…',
      settingsServiceUnavailable: 'This installation does not provide the settings service.',
      settingsNamespaceUnavailable: 'This profile does not serve settings for this plugin.',
      settingsReadOnly: 'This installation stores settings as read-only.',
      settingsSave: 'Save',
      settingsSaving: 'Saving…',
      settingsSaveFailed: 'The settings could not be saved. Check the values and try again.',
      settingsSaved: 'Saved',
      settingsOverridden: 'Overridden',
      settingsReset: 'Reset',
      settingsInvalidNumber: 'Enter a valid number.',
      settingsInvalidValue: 'Enter a valid value.',
      fieldPolicyPath: 'Policy file path',
      hintPolicyPath: 'Path to the policy file. Empty uses $DSH_RULESET_POLICY or ~/.dsh/workspace/policy.yaml.',
      fieldWindowHours: 'Observation window (hours)',
      hintWindowHours: 'Default window, in hours, used by the audit when no window is given. Minimum: {min}.',
      fieldGuardEnabled: 'Pre-execution guard',
      hintGuardEnabled: 'Ask for confirmation before running a command that matches a red-line pattern.',
      fieldInjectMode: 'Injection mode',
      hintInjectMode: 'How the rules enter the system prompt: compact, full, or off.',
      injectModeCompact: 'Compact',
      injectModeFull: 'Full',
      injectModeOff: 'Off',
      fieldIncludeHeader: 'Include section header',
      hintIncludeHeader: 'Show the header of the rules section in the injected prompt text.',
      fieldPlaybook: 'Embedded playbook',
      hintPlaybook: 'Inject the embedded practical guide on choosing evaluation criteria into the system prompt.',
      selectPlaceholder: 'Select…',
      searchOptions: 'Search options',
      noOptions: 'No matching options.',
      clearSearch: 'Clear search',
      boundaryTitle: 'Failed to render the Ruleset panel',
      retry: 'Try again',
    }
    const pt = {
      panel: 'Conjunto de regras',
      title: 'Ruleset',
      subtitle: 'Observação de conformidade das regras',
      sourceLine: 'Fonte das regras: {kind}{draft}',
      sourceKindPolicy: 'policy.yaml',
      sourceKindAgentsDraft: 'rascunho do AGENTS.md',
      sourceKindNone: 'nenhuma',
      sourceDraft: ' (rascunho)',
      updateAvailable: ' · nova versão v{latest} (atual v{current})',
      errHttp: '{path} → HTTP {status} ({url}): {body}',
      errBadJson: '{path} retornou algo que não é JSON: {body}',
      busy: '…',
      refresh: 'Atualizar',
      auditAgain: 'Auditar de novo',
      judge: 'Revisão do modelo',
      judgeBusy: 'Revisando…',
      judgeHint: 'Revisa só as regras sem critério automático',
      judgeFail: 'Falha na revisão do modelo',
      health: 'Saúde das regras',
      healthHint: 'Verifica quais regras ainda não têm critério automático e sugere',
      advice: 'Sugestões',
      adviceHint: 'Sugere melhorias para cada regra, usando critérios como "a forma de avaliar precisa ser verificável antes de começar"',
      baseline: 'Definir linha de base',
      baselineHint: 'Grava o resultado atual como linha de base; depois disso, diferenças não significativas não ficam em vermelho',
      baselineFail: 'Falha ao criar a linha de base',
      backups: 'Backups e reversão',
      backupsHint: 'Ver backups do policy, reverter ou exportar para preservar as regras',
      rangeLabel: 'Janela de observação',
      range1d: 'Último 1 dia',
      range7d: 'Últimos 7 dias',
      range30d: 'Últimos 30 dias',
      kpiPass: 'Aprovado',
      kpiViolation: 'Violação',
      kpiWarn: 'Pendente',
      kpiStat: 'Estatística',
      kpiUnknown: 'Desconhecido',
      statusPass: 'Aprovado',
      statusViolation: 'Violação',
      statusWarn: 'Alerta',
      statusStat: 'Estatística',
      statusUnknown: 'Desconhecido',
      statusOpen: 'Aberto',
      statusFixed: 'Corrigido',
      statusAccepted: 'Aceito',
      statusFalsePositive: 'Falso positivo',
      statusSuperseded: 'Substituído',
      levelRed: 'Vermelho',
      levelYellow: 'Amarelo',
      levelStat: 'Estatística',
      rateNA: 'n/d',
      hitsSample: 'acertos {hits} / amostra {base}',
      noSample: 'sem amostra na janela',
      zWorse: 'pior que a linha de base (intensidade {z})',
      zBetter: 'melhor que a linha de base (intensidade {z})',
      zSame: 'sem mudança clara em relação à linha de base (intensidade {z})',
      cardDragHint: 'Arraste para outra coluna para mudar o nível; clique para ver os detalhes',
      edit: 'Editar',
      editHint: 'Editar esta regra',
      deleteHint: 'Excluir esta regra',
      deleteConfirmHint: 'Clique de novo para confirmar a exclusão',
      deleteConfirm: 'Confirmar exclusão?',
      deleteAria: 'Excluir regra {title}',
      ruleTextLabel: 'Texto da regra:',
      howEvaluated: 'Como é avaliado:',
      none: '(nenhum)',
      evalForm: 'Forma de avaliação:',
      evalFormNone: 'Forma de avaliação: nenhuma (só dica, não participa da avaliação)',
      samplingPeriod: 'Período de amostragem:',
      samplingDetail: 'Janela de observação {window} · curva agregada por {granularity} · {points} pontos no momento',
      daysCount: '{count} dias',
      hoursCount: '{count} horas',
      unitHour: 'hora',
      unitDay: 'dia',
      unitWeek: 'semana',
      resultThisTime: 'Resultado desta vez:',
      significance: 'Significância:',
      significanceDetail: 'z={z} (|z|<1.96 indica diferença não significativa em relação à linha de base)',
      modelReview: 'Revisão do modelo:',
      pendingFindings: 'Achados pendentes:',
      falsePositive: 'Falso positivo',
      fixed: 'Corrigido',
      accept: 'Aceitar',
      evidenceLabel: 'Evidência:',
      triageFail: 'Falha ao marcar',
      trendTitle: 'Tendência de violações',
      trendGranularity: 'Granularidade da tendência',
      pointsCount: '{count} pontos',
      trendNeedMore: 'Audite mais uma vez para desenhar a linha',
      trendEmpty: 'Sem dados de tendência ainda (precisa de pelo menos 2 auditorias)',
      chartPointTitle: '{time} · violações: {value}',
      chartPeak: 'pico {max}',
      backupsTitle: 'Backups do policy',
      backupsSummary: '{count} arquivos · cópia automática antes de cada escrita de regra',
      backupNow: 'Fazer backup agora',
      exportPolicy: 'Exportar policy + AGENTS.md',
      exportSuccess: 'Exportado para {dir}',
      backupsEmpty: 'Ainda sem backups',
      restoreOne: 'Reverter para este',
      restoreSuccess: 'Revertido para {file}',
      restoreFail: 'Falha ao reverter',
      loadErrorTitle: 'As regras não carregaram (por isso não há cartões)',
      loadErrorHint: 'Causa comum: o policy usa um tipo de critério que o código em execução não conhece (após atualizar o plugin, é preciso reiniciar o host)',
      loadFail: 'falha na leitura',
      auditFail: 'falha na auditoria',
      removeFail: 'falha ao excluir',
      setTierFail: 'Falha ao mudar o nível',
      adviceSummary: 'Sugestões para as regras: {withAdvice}/{rules} podem melhorar (obrigatório {error} · recomendado {warn} · referência {info})',
      adopt: 'Adotar',
      adoptFail: 'Falha ao adotar',
      healthTitle: 'Saúde: {count} regras sem critério automático',
      healthEvidence: 'Avaliável / parcial / não avaliável',
      healthCoverage: 'Cobertura de critérios',
      healthCoverageValue: '{pct}% (linha vermelha {withBind}/{total})',
      healthJudgeRate: 'Taxa de avaliação nesta janela',
      healthStats: 'Regras: {total} · cerca de {tokens} tokens · repetidas: {dupes} grupos · conflitos: {conflicts} grupos · sem critério: {noBind}',
      healthLongest: ' · mais longa: {id} ({chars} caracteres)',
      conflictTag: 'Conflito',
      suggestionType: 'Sugestão: {type}',
      notMechanizable: 'Ainda não mecanizável ({classification})',
      use: 'Usar',
      tierRedline: 'Linha vermelha',
      tierHard: 'Restrição rígida',
      tierSoft: 'Regra flexível',
      rulesCount: '{count} regras',
      factsLine: '{sessions} sessões · {turns} turnos · {commands} comandos',
      addRule: 'Adicionar regra',
      describeRule: 'Descreva esta regra em uma frase',
      rulePlaceholder: 'Ex.: antes de apagar arquivos fora do workspace, pergunte a mim; o relatório exportado precisa do campo type; se o contexto passar de 50%, me avise',
      parsing: 'Entendendo a frase…',
      formatTipsTitle: 'Sugestões de formato (em tempo real)',
      tipShort: 'Muito curta: diga em que situação é obrigatório ou proibido fazer o quê',
      tipObligation: 'Falta uma palavra de obrigação: use "é obrigatório / é proibido / deve"',
      tipNumber: 'Tem número sem origem: acrescente "o limite vem de medição real"',
      tipObject: 'Não diz o objeto da auditoria: acrescente "comando / arquivo / turno / registro"',
      tipExemption: 'Não diz a isenção: acrescente "condição de isenção + justificativa"',
      formatOk: 'O formato parece completo',
      needConfirm: 'Preciso da sua confirmação: {ask}',
      missingInfo: 'Falta informar: {missing}',
      modelEvalForm: 'Forma de avaliação escolhida pelo modelo',
      byLlm: 'Escolhida pelo modelo após entender a frase',
      byHeuristic: 'Modelo indisponível, usei o casamento por regras',
      hideManual: 'Ocultar escolha manual',
      showManual: 'Avançado: escolher a forma de avaliação manualmente',
      evalType: 'Forma de avaliação',
      evalTypePlaceholder: 'Escolha uma forma',
      searchEvaluationTypes: 'Buscar formas de avaliação',
      searchSources: 'Buscar fontes',
      noMatches: 'Nenhuma opção encontrada',
      clearSearch: 'Limpar busca',
      clearSelection: 'Limpar seleção',
      sourcesPlaceholder: 'Selecione…',
      ruleNameLabel: 'Nome da regra (aparece no cartão)',
      ruleName: 'Nome da regra',
      ruleTextPrompt: 'Texto da regra (entra no prompt)',
      modelSuggestions: 'O modelo sugere dividir assim em regras verificáveis:',
      modelNoSuggestion: 'O modelo não deu um critério verificável; aqui vão formas comuns de dividir (clique para usar):',
      setPrimary: 'Definir como principal · {type}',
      setPrimaryHint: 'Definir como critério principal (substitui a forma de avaliação atual)',
      addCriterion: '+ Adicionar',
      otherLabel: 'Outro: descreva você mesmo o que verificar',
      otherPlaceholder: 'Ex.: o registro precisa ter os campos sources e retrieved_at',
      interpretAdd: 'Interpretar e adicionar',
      interpretFail: 'Não saiu um critério desta frase; reformule ou clique em um tipo acima',
      willSaveCriteria: 'Vai salvar {count} critérios:',
      save: 'Salvar',
      saveWithCount: 'Salvar ({count} critérios)',
      promptOnly: 'Só dica (não avalia)',
      cancel: 'Cancelar',
      autoBackupNote: 'Backup automático do policy.yaml antes de salvar',
      saveFail: 'Falha ao salvar',
      describeFirst: 'Descreva a regra em uma frase primeiro',
      editRuleTitle: 'Editar regra · {id}',
      notDefined: 'não definida',
      noAutoCriterion: 'Sem critério automático no momento',
      editSuggestions: 'Com o texto atual, o modelo sugere avaliar assim:',
      modelSuggestion: 'Sugestão do modelo:',
      setOnly: 'Definir como único critério · {type}',
      setOnlyHint: 'Substituir todos os critérios',
      addParallel: '+ Em paralelo',
      addParallelHint: 'Adicionar em paralelo',
      understanding: 'Entendendo…',
      askModel: 'Pedir ao modelo para entender esta regra',
      introError: 'Falha: {error}',
      introObject: 'Objeto: {object}',
      introTrigger: 'Disparo: {trigger}',
      introExpectation: 'Esperado: {expectation}',
      introExceptions: 'Exceções: {exceptions}',
      noneInParens: '(nenhuma)',
      introMechanical: 'Mecanizável: {yesNo}{suggestion}',
      yes: 'sim',
      no: 'não',
      suggestionTypeOnly: ' (sugestão: {type})',
      useSuggested: 'Usar o critério sugerido',
      changeHint: 'Não gostou? Altere em uma frase:',
      changePlaceholder: 'Ex.: passar a verificar se o comando contém rm -rf',
      reparse: 'Reavaliar por esta frase',
      reparseOk: 'Atualizado conforme o modelo entendeu',
      reparseFail: 'Falha ao interpretar',
      criterionMain: 'Critério principal',
      criterionParallel: 'Paralelo {index}',
      criterionHeading: '{label} · {type}',
      remove: 'Remover',
      saveChanges: 'Salvar alterações',
      explainFirstNoParams: 'Sem parâmetros: verifica se há texto de explicação antes da primeira chamada de ferramenta em cada turno',
      patternCommandRegex: 'Padrão de comando a casar (regex)',
      exemptPathsLabel: 'Caminhos isentos (separados por vírgula, pode ficar vazio)',
      requiredFieldsLabel: 'Campos obrigatórios (separados por vírgula)',
      consecutiveFailuresLabel: 'Quantas falhas seguidas contam como violação',
      turnMinCallsLabel: 'A partir de quantas chamadas num turno a tarefa conta como longa',
      requiredActionRegex: 'Ação obrigatória (regex)',
      taskPatternLabel: 'O que conta como tarefa que deveria buscar antes (regex)',
      minSamplesLabel: 'Mínimo de tarefas para avaliar',
      triggerConditionRegex: 'Condição de disparo (regex)',
      minMinutesLabel: 'A partir de quantos minutos conta como travamento',
      thresholdLabel: 'Limite (0 a 1, por exemplo 0.4 = 40%)',
      patternRegex: 'Padrão a casar (regex)',
      whereToLook: 'Onde procurar',
      sourceCommands: 'Comandos',
      sourceFileWrites: 'Conteúdo gravado',
      predPathBoundary: 'o comando apagou caminho fora do workspace sem confirmar antes',
      predFieldPresence: 'o arquivo não tem os campos exigidos',
      predCountThreshold: 'continuar tentando o mesmo comando depois de falhas seguidas',
      predTurnCondition: 'a ação exigida não aparece em uma tarefa longa',
      predSequenceOrder: 'tarefa de diagnóstico/desenvolvimento sem consultar fontes externas antes',
      predRequires: 'se fizer X, então Y é obrigatório',
      predDuration: 'uma chamada única travou além do limite',
      predMetric: 'o indicador passou do limite',
      predRegex: 'o comando ou o conteúdo contém o padrão indicado',
      predExplainFirst: 'texto de explicação antes da primeira chamada de ferramenta em cada turno',
      predUnknown: 'critério desconhecido',
      altFieldPresence: 'o registro precisa listar as fontes e a data da coleta',
      altRegex: 'o conteúdo gravado precisa ter uma seção de fontes',
      altCountThreshold: 'continuar tentando a mesma busca depois de falhas seguidas',
      openSettings: 'Abrir configurações do plugin',
      settingsUnavailable: 'A página de configurações do plugin não está disponível agora.',
      settingsTitle: 'Configurações do Ruleset',
      settingsIntro: 'As mudanças são salvas juntas e passam a valer sem reiniciar o plugin.',
      settingsCategories: 'Categorias das configurações',
      settingsTabGeneral: 'Geral',
      settingsTabInjection: 'Injeção',
      settingsLoading: 'Carregando configurações…',
      settingsServiceUnavailable: 'Esta instalação não oferece o serviço de configurações.',
      settingsNamespaceUnavailable: 'Este perfil não serve as configurações deste plugin.',
      settingsReadOnly: 'Esta instalação guarda as configurações somente para leitura.',
      settingsSave: 'Salvar',
      settingsSaving: 'Salvando…',
      settingsSaveFailed: 'Não foi possível salvar as configurações. Confira os valores e tente de novo.',
      settingsSaved: 'Salvo',
      settingsOverridden: 'Sobrescrito',
      settingsReset: 'Restaurar',
      settingsInvalidNumber: 'Informe um número válido.',
      settingsInvalidValue: 'Informe um valor válido.',
      fieldPolicyPath: 'Caminho do arquivo de política',
      hintPolicyPath: 'Caminho para o arquivo de política. Vazio usa $DSH_RULESET_POLICY ou ~/.dsh/workspace/policy.yaml.',
      fieldWindowHours: 'Janela de observação (horas)',
      hintWindowHours: 'Janela padrão, em horas, usada pela auditoria quando nenhuma é informada. Mínimo: {min}.',
      fieldGuardEnabled: 'Guarda de pré execução',
      hintGuardEnabled: 'Pede confirmação antes de rodar um comando que acerta um padrão de linha vermelha.',
      fieldInjectMode: 'Modo de injeção',
      hintInjectMode: 'Como as regras entram no prompt do sistema: compact, full ou off.',
      injectModeCompact: 'Compacto',
      injectModeFull: 'Completo',
      injectModeOff: 'Desligado',
      fieldIncludeHeader: 'Incluir cabeçalho da seção',
      hintIncludeHeader: 'Mostra o cabeçalho da seção de regras no texto injetado no prompt.',
      fieldPlaybook: 'Guia embutido',
      hintPlaybook: 'Injeta no prompt do sistema o guia prático embutido sobre como escolher critérios de avaliação.',
      selectPlaceholder: 'Selecione…',
      searchOptions: 'Buscar opções',
      noOptions: 'Nenhuma opção encontrada.',
      clearSearch: 'Limpar busca',
      boundaryTitle: 'Falha ao desenhar o painel do Ruleset',
      retry: 'Tentar de novo',
    }
    const es = {
      panel: 'Conjunto de reglas',
      title: 'Ruleset',
      subtitle: 'Observación de conformidad de las reglas',
      sourceLine: 'Fuente de las reglas: {kind}{draft}',
      sourceKindPolicy: 'archivo policy',
      sourceKindAgentsDraft: 'borrador de AGENTS.md',
      sourceKindNone: 'ninguna',
      sourceDraft: ' (borrador)',
      updateAvailable: ' · nueva versión v{latest} (actual v{current})',
      errHttp: '{path} → HTTP {status} ({url}): {body}',
      errBadJson: '{path} devolvió algo que no es JSON: {body}',
      busy: '…',
      refresh: 'Actualizar',
      auditAgain: 'Auditar de nuevo',
      judge: 'Revisión del modelo',
      judgeBusy: 'Revisando…',
      judgeHint: 'Revisa solo las reglas sin criterio automático',
      judgeFail: 'Falló la revisión del modelo',
      health: 'Salud de las reglas',
      healthHint: 'Comprueba qué reglas aún no tienen criterio automático y sugiere',
      advice: 'Sugerencias',
      adviceHint: 'Sugiere mejoras para cada regla, usando criterios como "la forma de evaluar debe ser verificable antes de empezar"',
      baseline: 'Definir línea base',
      baselineHint: 'Guarda el resultado actual como línea base; a partir de ahí, las diferencias no significativas ya no se muestran en rojo',
      baselineFail: 'No se pudo crear la línea base',
      backups: 'Copias y restauración',
      backupsHint: 'Ver copias del policy, revertir o exportar para preservar las reglas',
      rangeLabel: 'Ventana de observación',
      range1d: 'Último 1 día',
      range7d: 'Últimos 7 días',
      range30d: 'Últimos 30 días',
      kpiPass: 'Aprobado',
      kpiViolation: 'Violación',
      kpiWarn: 'Pendiente',
      kpiStat: 'Estadística',
      kpiUnknown: 'Desconocido',
      statusPass: 'Aprobado',
      statusViolation: 'Violación',
      statusWarn: 'Aviso',
      statusStat: 'Estadística',
      statusUnknown: 'Desconocido',
      statusOpen: 'Abierto',
      statusFixed: 'Corregido',
      statusAccepted: 'Aceptado',
      statusFalsePositive: 'Falso positivo',
      statusSuperseded: 'Sustituido',
      levelRed: 'Rojo',
      levelYellow: 'Amarillo',
      levelStat: 'Estadística',
      rateNA: 's/d',
      hitsSample: 'aciertos {hits} / muestra {base}',
      noSample: 'sin muestra en la ventana',
      zWorse: 'peor que la línea base (intensidad {z})',
      zBetter: 'mejor que la línea base (intensidad {z})',
      zSame: 'sin cambio claro respecto a la línea base (intensidad {z})',
      cardDragHint: 'Arrastre a otra columna para cambiar el nivel; haga clic para ver los detalles',
      edit: 'Editar',
      editHint: 'Editar esta regla',
      deleteHint: 'Eliminar esta regla',
      deleteConfirmHint: 'Haga clic de nuevo para confirmar la eliminación',
      deleteConfirm: '¿Confirmar eliminación?',
      deleteAria: 'Eliminar regla {title}',
      ruleTextLabel: 'Texto de la regla:',
      howEvaluated: 'Cómo se evalúa:',
      none: '(ninguno)',
      evalForm: 'Forma de evaluación:',
      evalFormNone: 'Forma de evaluación: ninguna (solo aviso, no participa en la evaluación)',
      samplingPeriod: 'Período de muestreo:',
      samplingDetail: 'Ventana de observación {window} · curva agregada por {granularity} · {points} puntos en este momento',
      daysCount: '{count} días',
      hoursCount: '{count} horas',
      unitHour: 'hora',
      unitDay: 'día',
      unitWeek: 'semana',
      resultThisTime: 'Resultado esta vez:',
      significance: 'Significancia:',
      significanceDetail: 'z={z} (|z|<1.96 indica diferencia no significativa respecto a la línea base)',
      modelReview: 'Revisión del modelo:',
      pendingFindings: 'Hallazgos pendientes:',
      falsePositive: 'Falso positivo',
      fixed: 'Corregido',
      accept: 'Aceptar',
      evidenceLabel: 'Evidencia:',
      triageFail: 'Error al marcar',
      trendTitle: 'Tendencia de violaciones',
      trendGranularity: 'Granularidad de la tendencia',
      pointsCount: '{count} puntos',
      trendNeedMore: 'Audite una vez más para dibujar la línea',
      trendEmpty: 'Aún no hay datos de tendencia (se necesitan al menos 2 auditorías)',
      chartPointTitle: '{time} · violaciones: {value}',
      chartPeak: 'pico {max}',
      backupsTitle: 'Copias del policy',
      backupsSummary: '{count} archivos · copia automática antes de cada escritura de regla',
      backupNow: 'Hacer copia ahora',
      exportPolicy: 'Exportar policy + AGENTS.md',
      exportSuccess: 'Exportado a {dir}',
      backupsEmpty: 'Aún no hay copias',
      restoreOne: 'Revertir a esta',
      restoreSuccess: 'Revertido a {file}',
      restoreFail: 'Error al revertir',
      loadErrorTitle: 'Las reglas no cargaron (por eso no hay tarjetas)',
      loadErrorHint: 'Causa común: el policy usa un tipo de criterio que el código en ejecución no conoce (tras actualizar el plugin, hay que reiniciar el host)',
      loadFail: 'error de lectura',
      auditFail: 'error en la auditoría',
      removeFail: 'error al eliminar',
      setTierFail: 'Error al cambiar el nivel',
      adviceSummary: 'Sugerencias para las reglas: {withAdvice}/{rules} pueden mejorar (obligatorio {error} · recomendado {warn} · referencia {info})',
      adopt: 'Adoptar',
      adoptFail: 'Error al adoptar',
      healthTitle: 'Salud: {count} reglas sin criterio automático',
      healthEvidence: 'Evaluable / parcial / no evaluable',
      healthCoverage: 'Cobertura de criterios',
      healthCoverageValue: '{pct}% (línea roja {withBind}/{total})',
      healthJudgeRate: 'Tasa de evaluación en esta ventana',
      healthStats: 'Reglas: {total} · unos {tokens} tokens · repetidas: {dupes} grupos · conflictos: {conflicts} grupos · sin criterio: {noBind}',
      healthLongest: ' · más larga: {id} ({chars} caracteres)',
      conflictTag: 'Conflicto',
      suggestionType: 'Sugerencia: {type}',
      notMechanizable: 'Aún no mecanizable ({classification})',
      use: 'Usar',
      tierRedline: 'Línea roja',
      tierHard: 'Restricción estricta',
      tierSoft: 'Regla flexible',
      rulesCount: '{count} reglas',
      factsLine: '{sessions} sesiones · {turns} turnos · {commands} comandos',
      addRule: 'Añadir regla',
      describeRule: 'Describa esta regla en una frase',
      rulePlaceholder: 'Ej.: antes de borrar archivos fuera del workspace, pregúnteme; el informe exportado necesita el campo type; si el contexto supera el 50 %, avíseme',
      parsing: 'Entendiendo la frase…',
      formatTipsTitle: 'Sugerencias de formato (en tiempo real)',
      tipShort: 'Demasiado corta: diga en qué situación es obligatorio o está prohibido hacer qué',
      tipObligation: 'Falta una palabra de obligación: use "es obligatorio / está prohibido / debe"',
      tipNumber: 'Hay un número sin origen: añada "el límite viene de medición real"',
      tipObject: 'No indica el objeto de la auditoría: añada "comando / archivo / turno / registro"',
      tipExemption: 'No indica la exención: añada "condición de exención + justificación"',
      formatOk: 'El formato parece completo',
      needConfirm: 'Necesito su confirmación: {ask}',
      missingInfo: 'Falta indicar: {missing}',
      modelEvalForm: 'Forma de evaluación elegida por el modelo',
      byLlm: 'Elegida por el modelo tras entender la frase',
      byHeuristic: 'Modelo no disponible, usé la coincidencia por reglas',
      hideManual: 'Ocultar elección manual',
      showManual: 'Avanzado: elegir la forma de evaluación manualmente',
      evalType: 'Forma de evaluación',
      evalTypePlaceholder: 'Elija una forma',
      searchEvaluationTypes: 'Buscar formas de evaluación',
      searchSources: 'Buscar fuentes',
      noMatches: 'Ninguna opción coincide',
      clearSearch: 'Limpiar búsqueda',
      clearSelection: 'Limpiar selección',
      sourcesPlaceholder: 'Seleccione…',
      ruleNameLabel: 'Nombre de la regla (aparece en la tarjeta)',
      ruleName: 'Nombre de la regla',
      ruleTextPrompt: 'Texto de la regla (entra en el prompt)',
      modelSuggestions: 'El modelo sugiere dividirla así en reglas verificables:',
      modelNoSuggestion: 'El modelo no dio un criterio verificable; aquí van formas comunes de dividir (haga clic para usar):',
      setPrimary: 'Definir como principal · {type}',
      setPrimaryHint: 'Definir como criterio principal (sustituye la forma de evaluación actual)',
      addCriterion: '+ Añadir',
      otherLabel: 'Otro: describa usted mismo qué comprobar',
      otherPlaceholder: 'Ej.: el registro necesita los campos sources y retrieved_at',
      interpretAdd: 'Interpretar y añadir',
      interpretFail: 'No salió un criterio de esta frase; reformúlela o haga clic en un tipo de arriba',
      willSaveCriteria: 'Guardará {count} criterios:',
      save: 'Guardar',
      saveWithCount: 'Guardar ({count} criterios)',
      promptOnly: 'Solo aviso (no evalúa)',
      cancel: 'Cancelar',
      autoBackupNote: 'Copia automática de policy.yaml antes de guardar',
      saveFail: 'Error al guardar',
      describeFirst: 'Describa la regla en una frase primero',
      editRuleTitle: 'Editar regla · {id}',
      notDefined: 'no definida',
      noAutoCriterion: 'Sin criterio automático por el momento',
      editSuggestions: 'Con el texto actual, el modelo sugiere evaluar así:',
      modelSuggestion: 'Sugerencia del modelo:',
      setOnly: 'Definir como único criterio · {type}',
      setOnlyHint: 'Sustituir todos los criterios',
      addParallel: '+ En paralelo',
      addParallelHint: 'Añadir en paralelo',
      understanding: 'Entendiendo…',
      askModel: 'Pedir al modelo que entienda esta regla',
      introError: 'Error: {error}',
      introObject: 'Objeto: {object}',
      introTrigger: 'Disparador: {trigger}',
      introExpectation: 'Esperado: {expectation}',
      introExceptions: 'Excepciones: {exceptions}',
      noneInParens: '(ninguna)',
      introMechanical: 'Mecanizable: {yesNo}{suggestion}',
      yes: 'sí',
      no: 'no',
      suggestionTypeOnly: ' (sugerencia: {type})',
      useSuggested: 'Usar el criterio sugerido',
      changeHint: '¿No le gustó? Cámbielo en una frase:',
      changePlaceholder: 'Ej.: pasar a verificar si el comando contiene rm -rf',
      reparse: 'Reevaluar con esta frase',
      reparseOk: 'Actualizado según lo entendió el modelo',
      reparseFail: 'Error al interpretar',
      criterionMain: 'Criterio principal',
      criterionParallel: 'Paralelo {index}',
      criterionHeading: '{label} · {type}',
      remove: 'Quitar',
      saveChanges: 'Guardar cambios',
      explainFirstNoParams: 'Sin parámetros: comprueba si hay texto de explicación antes de la primera llamada de herramienta en cada turno',
      patternCommandRegex: 'Patrón de comando que coincidir (regex)',
      exemptPathsLabel: 'Rutas exentas (separadas por coma, puede quedar vacío)',
      requiredFieldsLabel: 'Campos obligatorios (separados por coma)',
      consecutiveFailuresLabel: 'Cuántos fallos seguidos cuentan como violación',
      turnMinCallsLabel: 'A partir de cuántas llamadas en un turno la tarea cuenta como larga',
      requiredActionRegex: 'Acción obligatoria (regex)',
      taskPatternLabel: 'Qué cuenta como tarea que debía buscar antes (regex)',
      minSamplesLabel: 'Mínimo de tareas para evaluar',
      triggerConditionRegex: 'Condición de disparo (regex)',
      minMinutesLabel: 'A partir de cuántos minutos cuenta como bloqueo',
      thresholdLabel: 'Límite (0 a 1, por ejemplo 0.4 = 40 %)',
      patternRegex: 'Patrón que coincidir (regex)',
      whereToLook: 'Dónde buscar',
      sourceCommands: 'Comandos',
      sourceFileWrites: 'Contenido escrito',
      predPathBoundary: 'el comando borró una ruta fuera del workspace sin confirmar antes',
      predFieldPresence: 'al archivo le faltan los campos exigidos',
      predCountThreshold: 'seguir intentando el mismo comando tras fallos seguidos',
      predTurnCondition: 'la acción exigida no aparece en una tarea larga',
      predSequenceOrder: 'tarea de diagnóstico/desarrollo sin consultar fuentes externas antes',
      predRequires: 'si hace X, entonces Y es obligatorio',
      predDuration: 'una llamada única se quedó bloqueada más allá del límite',
      predMetric: 'el indicador superó el límite',
      predRegex: 'el comando o el contenido contiene el patrón indicado',
      predExplainFirst: 'texto de explicación antes de la primera llamada de herramienta en cada turno',
      predUnknown: 'criterio desconocido',
      altFieldPresence: 'el registro necesita listar las fuentes y la fecha de recolección',
      altRegex: 'el contenido escrito necesita una sección de fuentes',
      altCountThreshold: 'seguir intentando la misma búsqueda tras fallos seguidos',
      openSettings: 'Abrir configuración del plugin',
      settingsUnavailable: 'La página de configuración del plugin no está disponible ahora.',
      settingsTitle: 'Configuración de Ruleset',
      settingsIntro: 'Los cambios se guardan juntos y entran en vigor sin reiniciar el plugin.',
      settingsCategories: 'Categorías de configuración',
      settingsTabGeneral: 'General',
      settingsTabInjection: 'Inyección',
      settingsLoading: 'Cargando configuración…',
      settingsServiceUnavailable: 'Esta instalación no ofrece el servicio de configuración.',
      settingsNamespaceUnavailable: 'Este perfil no sirve la configuración de este plugin.',
      settingsReadOnly: 'Esta instalación guarda la configuración como solo lectura.',
      settingsSave: 'Guardar',
      settingsSaving: 'Guardando…',
      settingsSaveFailed: 'No se pudo guardar la configuración. Revise los valores e inténtelo de nuevo.',
      settingsSaved: 'Guardado',
      settingsOverridden: 'Sobrescrito',
      settingsReset: 'Restablecer',
      settingsInvalidNumber: 'Introduzca un número válido.',
      settingsInvalidValue: 'Introduzca un valor válido.',
      fieldPolicyPath: 'Ruta del archivo de política',
      hintPolicyPath: 'Ruta al archivo de política. Vacío usa $DSH_RULESET_POLICY o ~/.dsh/workspace/policy.yaml.',
      fieldWindowHours: 'Ventana de observación (horas)',
      hintWindowHours: 'Ventana predeterminada, en horas, que usa la auditoría cuando no se indica ninguna. Mínimo: {min}.',
      fieldGuardEnabled: 'Guarda de preejecución',
      hintGuardEnabled: 'Pide confirmación antes de ejecutar un comando que coincide con un patrón de línea roja.',
      fieldInjectMode: 'Modo de inyección',
      hintInjectMode: 'Cómo entran las reglas en el prompt del sistema: compact, full u off.',
      injectModeCompact: 'Compacto',
      injectModeFull: 'Completo',
      injectModeOff: 'Desactivado',
      fieldIncludeHeader: 'Incluir encabezado de sección',
      hintIncludeHeader: 'Muestra el encabezado de la sección de reglas en el texto inyectado en el prompt.',
      fieldPlaybook: 'Guía integrada',
      hintPlaybook: 'Inyecta en el prompt del sistema la guía práctica integrada sobre cómo elegir criterios de evaluación.',
      selectPlaceholder: 'Seleccione…',
      searchOptions: 'Buscar opciones',
      noOptions: 'Ninguna opción coincide.',
      clearSearch: 'Limpiar búsqueda',
      boundaryTitle: 'Falló al dibujar el panel de Ruleset',
      retry: 'Intentar de nuevo',
    }
    const zh = {
      panel: '规则合规',
      title: '规则合规',
      subtitle: '规则合规观察',
      sourceLine: '规则来源：{kind}{draft}',
      sourceKindPolicy: 'policy 文件',
      sourceKindAgentsDraft: 'AGENTS.md 草稿',
      sourceKindNone: '无',
      sourceDraft: '（草稿）',
      updateAvailable: ' · 新版本 v{latest}（当前 v{current}）',
      errHttp: '{path} → HTTP {status} ({url})：{body}',
      errBadJson: '{path} 返回了非 JSON 内容：{body}',
      busy: '…',
      refresh: '刷新',
      auditAgain: '重新审计',
      judge: '模型复核',
      judgeBusy: '复核中…',
      judgeHint: '仅复核没有自动判定标准的规则',
      judgeFail: '模型复核失败',
      health: '规则健康',
      healthHint: '检查哪些规则还没有自动判定标准并给出建议',
      advice: '建议',
      adviceHint: '为每条规则提出改进建议，例如“评估方式在开始前必须可验证”',
      baseline: '设置基线',
      baselineHint: '将当前结果记录为基线；之后不显著的差异不再标红',
      baselineFail: '创建基线失败',
      backups: '备份与还原',
      backupsHint: '查看 policy 备份、还原或导出来保留规则',
      rangeLabel: '观察窗口',
      range1d: '最近 1 天',
      range7d: '最近 7 天',
      range30d: '最近 30 天',
      kpiPass: '通过',
      kpiViolation: '违规',
      kpiWarn: '待处理',
      kpiStat: '统计',
      kpiUnknown: '未知',
      statusPass: '通过',
      statusViolation: '违规',
      statusWarn: '警告',
      statusStat: '统计',
      statusUnknown: '未知',
      statusOpen: '待处理',
      statusFixed: '已修复',
      statusAccepted: '已接受',
      statusFalsePositive: '误报',
      statusSuperseded: '已取代',
      levelRed: '红线',
      levelYellow: '黄线',
      levelStat: '统计',
      rateNA: '无数据',
      hitsSample: '命中 {hits} / 样本 {base}',
      noSample: '窗口内无样本',
      zWorse: '比基线更差（强度 {z}）',
      zBetter: '比基线更好（强度 {z}）',
      zSame: '与基线相比无显著变化（强度 {z}）',
      cardDragHint: '拖动到另一列可更改级别；点击查看详情',
      edit: '编辑',
      editHint: '编辑此规则',
      deleteHint: '删除此规则',
      deleteConfirmHint: '再次点击确认删除',
      deleteConfirm: '确认删除？',
      deleteAria: '删除规则 {title}',
      ruleTextLabel: '规则文本：',
      howEvaluated: '评估方式：',
      none: '（无）',
      evalForm: '评估形式：',
      evalFormNone: '评估形式：无（仅提示，不参与评估）',
      samplingPeriod: '采样周期：',
      samplingDetail: '观察窗口 {window} · 按{granularity}聚合的曲线 · 当前 {points} 个数据点',
      daysCount: '{count} 天',
      hoursCount: '{count} 小时',
      unitHour: '小时',
      unitDay: '天',
      unitWeek: '周',
      resultThisTime: '本次结果：',
      significance: '显著性：',
      significanceDetail: 'z={z}（|z|<1.96 表示与基线的差异不显著）',
      modelReview: '模型复核：',
      pendingFindings: '待处理发现：',
      falsePositive: '误报',
      fixed: '已修复',
      accept: '接受',
      evidenceLabel: '证据：',
      triageFail: '标记失败',
      trendTitle: '违规趋势',
      trendGranularity: '趋势粒度',
      pointsCount: '{count} 个数据点',
      trendNeedMore: '再审计一次即可绘制曲线',
      trendEmpty: '还没有趋势数据（至少需要 2 次审计）',
      chartPointTitle: '{time} · 违规：{value}',
      chartPeak: '峰值 {max}',
      backupsTitle: 'Policy 备份',
      backupsSummary: '{count} 个文件 · 每次写入规则前自动复制',
      backupNow: '立即备份',
      exportPolicy: '导出 policy + AGENTS.md',
      exportSuccess: '已导出到 {dir}',
      backupsEmpty: '还没有备份',
      restoreOne: '恢复到此版本',
      restoreSuccess: '已恢复到 {file}',
      restoreFail: '恢复失败',
      loadErrorTitle: '规则未加载（因此没有卡片）',
      loadErrorHint: '常见原因：policy 使用了当前运行代码不认识的判定标准类型（更新插件后需要重启 host）',
      loadFail: '读取失败',
      auditFail: '审计失败',
      removeFail: '删除失败',
      setTierFail: '更改级别失败',
      adviceSummary: '规则建议：{withAdvice}/{rules} 可改进（必需 {error} · 建议 {warn} · 参考 {info}）',
      adopt: '采用',
      adoptFail: '采用失败',
      healthTitle: '健康：{count} 条规则没有自动判定标准',
      healthEvidence: '可评估 / 部分 / 不可评估',
      healthCoverage: '标准覆盖率',
      healthCoverageValue: '{pct}%（红线 {withBind}/{total}）',
      healthJudgeRate: '本窗口评估率',
      healthStats: '规则：{total} · 约 {tokens} tokens · 重复：{dupes} 组 · 冲突：{conflicts} 组 · 无标准：{noBind}',
      healthLongest: ' · 最长：{id}（{chars} 字符）',
      conflictTag: '冲突',
      suggestionType: '建议：{type}',
      notMechanizable: '尚不可机械化（{classification}）',
      use: '使用',
      tierRedline: '红线',
      tierHard: '硬性限制',
      tierSoft: '弹性规则',
      rulesCount: '{count} 条规则',
      factsLine: '{sessions} 个会话 · {turns} 个回合 · {commands} 条命令',
      addRule: '添加规则',
      describeRule: '用一句话描述这条规则',
      rulePlaceholder: '例如：删除工作区之外的文件前先问我；导出的报告需要 type 字段；上下文超过 50% 时提醒我',
      parsing: '正在理解句子…',
      formatTipsTitle: '格式建议（实时）',
      tipShort: '太短：说明在什么情况下必须做什么或被禁止做什么',
      tipObligation: '缺少义务性词语：请使用“必须 / 禁止 / 应当”',
      tipNumber: '有数字但没有来源：请补充“该限值来自实际测量”',
      tipObject: '未说明审计对象：请补充“命令 / 文件 / 回合 / 记录”',
      tipExemption: '未说明豁免：请补充“豁免条件 + 理由”',
      formatOk: '格式看起来完整',
      needConfirm: '需要您确认：{ask}',
      missingInfo: '缺少：{missing}',
      modelEvalForm: '模型选择的评估形式',
      byLlm: '模型理解句子后选择',
      byHeuristic: '模型不可用，已使用规则匹配',
      hideManual: '隐藏手动选择',
      showManual: '高级：手动选择评估形式',
      evalType: '评估形式',
      evalTypePlaceholder: '选择一种形式',
      searchEvaluationTypes: '搜索评估形式',
      searchSources: '搜索来源',
      noMatches: '无匹配选项',
      clearSearch: '清除搜索',
      clearSelection: '清除选择',
      sourcesPlaceholder: '请选择…',
      ruleNameLabel: '规则名称（显示在卡片上）',
      ruleName: '规则名称',
      ruleTextPrompt: '规则文本（写入提示词）',
      modelSuggestions: '模型建议这样拆分为可验证规则：',
      modelNoSuggestion: '模型没有给出可验证的标准；以下是一些常见的拆分方式（点击使用）：',
      setPrimary: '设为主标准 · {type}',
      setPrimaryHint: '设为主要标准（替换当前评估形式）',
      addCriterion: '+ 添加',
      otherLabel: '其他：自己描述要检查什么',
      otherPlaceholder: '例如：记录需要包含 sources 和 retrieved_at 字段',
      interpretAdd: '解析并添加',
      interpretFail: '这句话没有解析出标准；请改写或点击上方的类型',
      willSaveCriteria: '将保存 {count} 个标准：',
      save: '保存',
      saveWithCount: '保存（{count} 个标准）',
      promptOnly: '仅提示（不评估）',
      cancel: '取消',
      autoBackupNote: '保存前自动备份 policy.yaml',
      saveFail: '保存失败',
      describeFirst: '请先用一句话描述规则',
      editRuleTitle: '编辑规则 · {id}',
      notDefined: '未定义',
      noAutoCriterion: '当前没有自动标准',
      editSuggestions: '根据当前文本，模型建议这样评估：',
      modelSuggestion: '模型建议：',
      setOnly: '设为唯一标准 · {type}',
      setOnlyHint: '替换所有标准',
      addParallel: '+ 并行',
      addParallelHint: '并行添加',
      understanding: '理解中…',
      askModel: '让模型理解这条规则',
      introError: '失败：{error}',
      introObject: '对象：{object}',
      introTrigger: '触发条件：{trigger}',
      introExpectation: '预期：{expectation}',
      introExceptions: '例外：{exceptions}',
      noneInParens: '（无）',
      introMechanical: '可机械化：{yesNo}{suggestion}',
      yes: '是',
      no: '否',
      suggestionTypeOnly: '（建议：{type}）',
      useSuggested: '使用建议的标准',
      changeHint: '不满意？用一句话修改：',
      changePlaceholder: '例如：改为检查命令是否包含 rm -rf',
      reparse: '按这句话重新评估',
      reparseOk: '已按模型理解更新',
      reparseFail: '解析失败',
      criterionMain: '主要标准',
      criterionParallel: '并行 {index}',
      criterionHeading: '{label} · {type}',
      remove: '移除',
      saveChanges: '保存更改',
      explainFirstNoParams: '无参数：检查每个回合中第一次工具调用前是否有说明文字',
      patternCommandRegex: '要匹配的命令模式（正则）',
      exemptPathsLabel: '豁免路径（逗号分隔，可为空）',
      requiredFieldsLabel: '必填字段（逗号分隔）',
      consecutiveFailuresLabel: '多少次连续失败算作违规',
      turnMinCallsLabel: '一个回合中多少次调用算作长任务',
      requiredActionRegex: '必须执行的动作（正则）',
      taskPatternLabel: '什么算作本应先搜索的任务（正则）',
      minSamplesLabel: '评估的最少任务数',
      triggerConditionRegex: '触发条件（正则）',
      minMinutesLabel: '多少分钟算作卡住',
      thresholdLabel: '阈值（0 到 1，例如 0.4 = 40%）',
      patternRegex: '要匹配的模式（正则）',
      whereToLook: '查找位置',
      sourceCommands: '命令',
      sourceFileWrites: '写入的内容',
      predPathBoundary: '命令未经确认就删除了工作区外的路径',
      predFieldPresence: '文件缺少必需字段',
      predCountThreshold: '连续失败后仍反复尝试同一命令',
      predTurnCondition: '长任务中没有出现要求的动作',
      predSequenceOrder: '诊断/开发任务未先查阅外部来源',
      predRequires: '如果做 X，则 Y 是必须的',
      predDuration: '单次调用卡住超过限制',
      predMetric: '指标超过了限制',
      predRegex: '命令或内容包含指定模式',
      predExplainFirst: '每个回合第一次工具调用前的说明文字',
      predUnknown: '未知标准',
      altFieldPresence: '记录需要列出来源和采集日期',
      altRegex: '写入的内容需要有来源章节',
      altCountThreshold: '连续失败后仍反复尝试同一搜索',
      openSettings: '打开插件设置',
      settingsUnavailable: '现在无法打开插件设置页面。',
      settingsTitle: 'Ruleset 设置',
      settingsIntro: '更改会一起保存，无需重启插件即可生效。',
      settingsCategories: '设置分类',
      settingsTabGeneral: '常规',
      settingsTabInjection: '注入',
      settingsLoading: '正在加载设置…',
      settingsServiceUnavailable: '此安装不提供设置服务。',
      settingsNamespaceUnavailable: '此配置档案不提供此插件的设置。',
      settingsReadOnly: '此安装将设置以只读方式保存。',
      settingsSave: '保存',
      settingsSaving: '保存中…',
      settingsSaveFailed: '无法保存设置。请检查数值后重试。',
      settingsSaved: '已保存',
      settingsOverridden: '已覆盖',
      settingsReset: '重置',
      settingsInvalidNumber: '请输入有效数字。',
      settingsInvalidValue: '请输入有效值。',
      fieldPolicyPath: '策略文件路径',
      hintPolicyPath: '策略文件路径。留空则使用 $DSH_RULESET_POLICY 或 ~/.dsh/workspace/policy.yaml。',
      fieldWindowHours: '观察窗口（小时）',
      hintWindowHours: '审计未指定窗口时使用的默认窗口（小时）。最小值：{min}。',
      fieldGuardEnabled: '执行前守卫',
      hintGuardEnabled: '运行匹配红线模式的命令前先请求确认。',
      fieldInjectMode: '注入模式',
      hintInjectMode: '规则如何进入系统提示词：compact、full 或 off。',
      injectModeCompact: '精简',
      injectModeFull: '完整',
      injectModeOff: '关闭',
      fieldIncludeHeader: '包含章节标题',
      hintIncludeHeader: '在注入提示词的文本中显示规则章节标题。',
      fieldPlaybook: '内置指南',
      hintPlaybook: '将内置的评估标准选择实用指南注入系统提示词。',
      selectPlaceholder: '请选择…',
      searchOptions: '搜索选项',
      noOptions: '无匹配选项。',
      clearSearch: '清除搜索',
      boundaryTitle: '渲染 Ruleset 面板失败',
      retry: '重试',
    }

    let t = (key) => key

    /* ---------- Tema por tokens --dsw-alias-* ---------- */
    const C = {
      canvas: 'var(--dsw-alias-bg-base)',
      surface: 'color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent)',
      surfaceHover: 'color-mix(in srgb, var(--dsw-alias-bg-layer-1) 90%, transparent)',
      line: 'var(--dsw-alias-border-l2)',
      lineStrong: 'var(--dsw-alias-border-l4)',
      text: 'var(--dsw-alias-label-primary)',
      muted: 'var(--dsw-alias-label-secondary)',
      pass: 'var(--dsw-alias-state-success-primary)',
      violation: 'var(--dsw-alias-state-error-primary)',
      warn: 'var(--dsw-alias-state-warn-primary)',
      stat: 'var(--dsw-alias-label-tertiary)',
      unknown: 'var(--dsw-alias-label-caption)',
      accent: 'var(--dsw-alias-state-business-primary)',
      field: 'var(--dsw-alias-bg-layer-1)',
    }
    const mix = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, transparent)`
    const glow = (c) => `0 0 6px ${mix(c, 18)}`
    const tint = (c) => `linear-gradient(180deg, ${mix(c, 6)}, ${mix(c, 2)})`
    const T = { micro: 10, label: 11, body: 12, base: 13, head: 15, kpi: 22 }
    const RAD = { card: 12, ctrl: 8 }
    const inputStyle = { width: '100%', boxSizing: 'border-box', fontSize: 12, color: 'inherit' }
    const textAreaStyle = {
      width: '100%', boxSizing: 'border-box', fontSize: 12, padding: 8, borderRadius: 6,
      border: `1px solid ${C.line}`, background: C.field, color: 'inherit', resize: 'vertical',
    }
    const selectFieldStyle = { position: 'relative', display: 'flex', flexDirection: 'column', gap: 4 }
    const selectLabelStyle = { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' }
    const selectTriggerStyle = {
      minWidth: 160,
      width: '100%',
      minHeight: 32,
      padding: '6px 10px',
      textAlign: 'left',
      color: 'var(--dsw-alias-label-primary)',
      background: 'var(--dsw-alias-bg-layer-1)',
      border: '1px solid var(--dsw-alias-border-l4)',
      borderRadius: 'var(--dsw-radius-md)',
      cursor: 'pointer',
    }
    const multiPanelStyle = {
      position: 'absolute',
      top: 'calc(100% + 4px)',
      left: 0,
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      width: 'min(360px, calc(100vw - 24px))',
      maxHeight: 320,
      overflow: 'auto',
      padding: 8,
      background: 'var(--dsw-alias-bg-layer-3)',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: 'var(--dsw-radius-md)',
      boxShadow: 'var(--dsw-elevation-prominent)',
    }
    const multiOptionsStyle = { display: 'flex', flexDirection: 'column', gap: 6, padding: '2px 0' }
    const multiEmptyStyle = { margin: 0, padding: '8px 2px', color: 'var(--dsw-alias-label-tertiary)', fontSize: 12.5 }
    const multiFooterStyle = { display: 'flex', justifyContent: 'flex-end', paddingTop: 2 }
    const multiClearStyle = {
      border: 0,
      background: 'transparent',
      color: 'var(--dsw-alias-state-business-primary)',
      cursor: 'pointer',
      fontSize: 12.5,
    }
    const settingsStyles = {
      root: { boxSizing: 'border-box', maxWidth: 760, padding: '4px 0 24px', color: C.text, fontSize: 13, lineHeight: 1.5 },
      head: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
      heading: { margin: '0 0 4px', fontSize: 16, fontWeight: 600, color: C.text },
      intro: { margin: '0 0 12px', fontSize: 12.5, color: C.muted },
      tabs: { marginBottom: 14 },
      panel: { display: 'flex', flexDirection: 'column', gap: 14 },
      field: { display: 'flex', flexDirection: 'column', gap: 4 },
      fieldLabel: { fontSize: 12.5, color: C.muted },
      fieldHint: { margin: 0, fontSize: 11.5, color: 'var(--dsw-alias-label-tertiary)' },
      status: { margin: '8px 0 0', fontSize: 12.5, color: C.muted },
    }

    const STATUS_KEYS = {
      pass: 'statusPass', violation: 'statusViolation', warn: 'statusWarn', stat: 'statusStat', unknown: 'statusUnknown',
      open: 'statusOpen', fixed: 'statusFixed', accepted: 'statusAccepted', false_positive: 'statusFalsePositive', superseded: 'statusSuperseded',
    }
    const LEVEL_KEYS = { red: 'levelRed', yellow: 'levelYellow', stat: 'levelStat' }
    const statusLabel = (value) => (STATUS_KEYS[value] ? t(STATUS_KEYS[value]) : String(value ?? ''))
    const SOURCE_KIND_KEYS = { policy: 'sourceKindPolicy', 'agents-draft': 'sourceKindAgentsDraft', none: 'sourceKindNone' }
    const sourceKindLabel = (value) => (SOURCE_KIND_KEYS[value] ? t(SOURCE_KIND_KEYS[value]) : String(value ?? ''))
    const levelLabel = (value) => (LEVEL_KEYS[value] ? t(LEVEL_KEYS[value]) : String(value ?? ''))
    const PRED_KEYS = {
      'path-boundary': 'predPathBoundary',
      'field-presence': 'predFieldPresence',
      'count-threshold': 'predCountThreshold',
      'turn-condition': 'predTurnCondition',
      'sequence-order': 'predSequenceOrder',
      requires: 'predRequires',
      duration: 'predDuration',
      metric: 'predMetric',
      regex: 'predRegex',
      'explain-first': 'predExplainFirst',
    }
    const predSay = (type) => (PRED_KEYS[type] ? t(PRED_KEYS[type]) : t('predUnknown'))

    /* ---------- Canal de comandos do host (no app desktop dsh-app:// as rotas HTTP podem não funcionar) ---------- */
    let remoteCommands = null
    const viaCommand = async (op, args) => {
      if (!remoteCommands?.execute) return null
      try {
        const ac = new AbortController()
        const exec = remoteCommands.execute
        // Compatível com duas assinaturas: execute(line, ...) ou execute(agent, line, ...)
        let out
        try { out = await exec(`/ruleset ${JSON.stringify({ op, args })}`, [], ac.signal) }
        catch (e1) { out = await exec(null, `/ruleset ${JSON.stringify({ op, args })}`, [], ac.signal) }
        const text = out?.result?.text
        if (typeof text !== 'string') return null
        try { return JSON.parse(text) } catch { return null }
      } catch { return null }
    }

    const post = async (path, body) => {
      const res = await fetch(path, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}),
      })
      const text = await res.text()
      return { res, text }
    }

    const opOf = (path) => String(path || '').replace('api/dsh-ruleset/', '')
    const call = async (path, body) => {
      const viaCmd = await viaCommand(opOf(path), body)
      if (viaCmd) return viaCmd
      let { res, text } = await post(path, body)
      // Caminhos relativos podem perder um trecho em bases dsh-app:// diferentes; tenta de novo com caminho absoluto
      if (!res.ok && !path.startsWith('/')) {
        const retry = await post('/' + path, body)
        if (retry.res.ok) { res = retry.res; text = retry.text }
        else if (retry.res.status !== 404) { res = retry.res; text = retry.text }
      }
      if (!res.ok) {
        return { ok: false, error: { code: `http-${res.status}`, message: t('errHttp', { path, status: res.status, url: res.url, body: text.slice(0, 100) }) } }
      }
      try { return JSON.parse(text) } catch { return { ok: false, error: { code: 'bad-json', message: t('errBadJson', { path, body: text.slice(0, 100) }) } } }
    }

    /* ---------- Busca com diacríticos ignorados + componente de seleção única pesquisável (adaptado do asset) ---------- */
    function normalize(value) {
      return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase()
    }

    function filterOptions(options, query) {
      const needle = normalize(query)
      if (needle === '') return options
      return options.filter((option) => normalize(option.label).includes(needle))
    }

    function createSearchableSelect({ React: R, Menu: MenuAtom }) {
      const e = R.createElement
      function SearchableSelect({
        label, value, options, onChange, placeholder, searchLabel, emptyMessage, clearLabel, disabled = false, portal = false,
      }) {
        const [open, setOpen] = R.useState(false)
        const [query, setQuery] = R.useState('')
        const selected = options.find((option) => option.value === value)
        const visible = filterOptions(options, query)
        const items = visible.map((option) => ({
          id: String(option.value), label: option.label, disabled: option.disabled === true,
        }))
        function close() { setOpen(false); setQuery('') }
        const anchor = e('button', {
          type: 'button',
          'aria-label': label,
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          disabled,
          onClick: () => { if (open) close(); else { setQuery(''); setOpen(true) } },
          style: selectTriggerStyle,
        }, selected === undefined ? placeholder : selected.label)
        return e('div', { style: selectFieldStyle, 'data-searchable-select': true },
          e('span', { style: selectLabelStyle }, label),
          e(MenuAtom, {
            open, anchor, items,
            selectedId: selected === undefined ? undefined : String(selected.value),
            onSelect: (id) => {
              const next = options.find((option) => String(option.value) === id)
              if (next !== undefined) onChange(next.value)
              close()
            },
            onClose: close,
            search: { label: searchLabel, value: query, onChange: setQuery, clearLabel, emptyMessage },
            maxVisibleRows: 10,
            portal,
            align: 'start',
            side: 'bottom',
          }))
      }
      return SearchableSelect
    }

    /* ---------- Seleção múltipla pesquisável (adaptada do asset) ---------- */
    function createSearchableMultiSelect({ React: R, Input: InputAtom, Checkbox: CheckboxAtom }) {
      const e = R.createElement
      function SearchableMultiSelect({
        label, values, options, onChange, summary, placeholder, searchLabel, emptyMessage, clearLabel, disabled = false,
      }) {
        const [open, setOpen] = R.useState(false)
        const [query, setQuery] = R.useState('')
        const rootRef = R.useRef(null)
        const inputRef = R.useRef(null)
        const selectedSet = new Set(values)
        const selectedOptions = options.filter((option) => selectedSet.has(option.value))
        const visible = filterOptions(options, query)
        function close() { setOpen(false); setQuery('') }
        R.useEffect(() => {
          if (!open) return undefined
          function onPointerDown(event) {
            if (rootRef.current !== null && event.target instanceof Node && !rootRef.current.contains(event.target)) close()
          }
          function onKeyDown(event) { if (event.key === 'Escape') close() }
          document.addEventListener('pointerdown', onPointerDown)
          document.addEventListener('keydown', onKeyDown)
          inputRef.current?.focus()
          return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown)
          }
        }, [open])
        function toggle(optionValue) {
          const next = selectedSet.has(optionValue)
            ? values.filter((item) => item !== optionValue)
            : [...values, optionValue]
          onChange(next)
        }
        const trigger = e('button', {
          type: 'button',
          'aria-label': label,
          'aria-haspopup': 'true',
          'aria-expanded': open,
          disabled,
          onClick: () => { if (open) close(); else setOpen(true) },
          style: selectTriggerStyle,
        }, selectedOptions.length === 0 ? placeholder : summary(selectedOptions))
        const panel = open ? e('div', { role: 'group', 'aria-label': label, style: multiPanelStyle },
          e(InputAtom, {
            ref: inputRef,
            value: query,
            onChange: (event) => setQuery(event.target.value),
            placeholder: searchLabel,
            'aria-label': searchLabel,
          }),
          visible.length === 0
            ? e('p', { role: 'status', style: multiEmptyStyle }, emptyMessage)
            : e('div', { style: multiOptionsStyle }, visible.map((option) =>
              e(CheckboxAtom, {
                key: String(option.value),
                label: option.label,
                checked: selectedSet.has(option.value),
                disabled: option.disabled === true,
                onChange: () => toggle(option.value),
              }))),
          e('div', { style: multiFooterStyle },
            e('button', {
              type: 'button',
              disabled: values.length === 0,
              onClick: () => onChange([]),
              style: multiClearStyle,
            }, clearLabel))) : null
        return e('div', { ref: rootRef, style: selectFieldStyle, 'data-searchable-multi-select': true },
          e('span', { style: selectLabelStyle }, label),
          trigger,
          panel)
      }
      return SearchableMultiSelect
    }

    const SearchableSelect = createSearchableSelect({ React, Menu })
    const SearchableMultiSelect = createSearchableMultiSelect({ React, Input, Checkbox })

    /* ---------- Página de configurações do pacote (plugins.bundle.config) ---------- */
    const SETTINGS_TABS = [
      { value: 'general', labelKey: 'settingsTabGeneral', id: `${SETTINGS_FORM_ID}-tab-general`, panelId: `${SETTINGS_FORM_ID}-panel-general` },
      { value: 'injection', labelKey: 'settingsTabInjection', id: `${SETTINGS_FORM_ID}-tab-injection`, panelId: `${SETTINGS_FORM_ID}-panel-injection` },
    ]
    const SETTINGS_FIELDS = [
      { key: 'policyPath', path: ['policyPath'], kind: 'text', tab: 'general', labelKey: 'fieldPolicyPath', hintKey: 'hintPolicyPath' },
      { key: 'windowHours', path: ['windowHours'], kind: 'number', tab: 'general', min: 1, labelKey: 'fieldWindowHours', hintKey: 'hintWindowHours' },
      { key: 'guardEnabled', path: ['guardEnabled'], kind: 'switch', tab: 'general', labelKey: 'fieldGuardEnabled', hintKey: 'hintGuardEnabled' },
      { key: 'injectMode', path: ['injectMode'], kind: 'select', options: 'injectMode', tab: 'injection', labelKey: 'fieldInjectMode', hintKey: 'hintInjectMode' },
      { key: 'includeHeader', path: ['includeHeader'], kind: 'switch', tab: 'injection', labelKey: 'fieldIncludeHeader', hintKey: 'hintIncludeHeader' },
      { key: 'playbook', path: ['playbook'], kind: 'switch', tab: 'injection', labelKey: 'fieldPlaybook', hintKey: 'hintPlaybook' },
    ]
    const SETTINGS_SELECT_OPTIONS = {
      injectMode: [
        { value: 'compact', labelKey: 'injectModeCompact' },
        { value: 'full', labelKey: 'injectModeFull' },
        { value: 'off', labelKey: 'injectModeOff' },
      ],
    }

    function readPath(root, segments) {
      let current = root
      for (const segment of segments) {
        if (current === null || typeof current !== 'object') return undefined
        current = current[segment]
      }
      return current
    }

    function hasPath(root, segments) {
      let current = root
      for (const segment of segments) {
        if (current === null || typeof current !== 'object' || !Object.prototype.hasOwnProperty.call(current, segment)) return false
        current = current[segment]
      }
      return true
    }

    function formatValue(value) {
      if (value === undefined || value === null) return ''
      return String(value)
    }

    function parseSettingsText(spec, text) {
      const trimmed = String(text ?? '').trim()
      if (spec.kind === 'number') {
        if (trimmed === '') return { ok: true, kind: 'unset' }
        const value = Number(trimmed)
        if (!Number.isFinite(value)) return { ok: false }
        if (spec.min !== undefined && value < spec.min) return { ok: false }
        return { ok: true, kind: 'set', value }
      }
      if (trimmed === '') return { ok: true, kind: 'unset' }
      return { ok: true, kind: 'set', value: trimmed }
    }

    function openPluginSettings(ctx, packageName, options = {}) {
      try {
        const navigation = ctx && typeof ctx.get === 'function' ? ctx.get('pluginNavigation') : undefined
        if (navigation === undefined || navigation === null || typeof navigation.openBundle !== 'function') return false
        const result = navigation.openBundle(packageName)
        if (result === false) return false
        const documentRef = options.document ?? (typeof document === 'undefined' ? undefined : document)
        const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 3000
        scrollToSettings(documentRef, timeoutMs)
        return true
      } catch {
        return false
      }
    }

    function scrollToSettings(documentRef, timeoutMs) {
      if (documentRef === undefined || documentRef === null) return
      const started = Date.now()
      const step = () => {
        const element = documentRef.querySelector('[data-plugin-settings]')
        if (element !== null) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
        if (Date.now() - started < timeoutMs) setTimeout(step, 150)
      }
      setTimeout(step, 200)
    }

    function SettingsPage(props) {
      const ctx = props.ctx
      const form = React.useMemo(() => {
        try {
          const configForms = ctx && typeof ctx.get === 'function' ? ctx.get('configForms') : undefined
          if (configForms === undefined || configForms === null || typeof configForms.get !== 'function') return undefined
          const candidate = configForms.get(SETTINGS_NAMESPACE)
          if (
            candidate !== null &&
            candidate !== undefined &&
            typeof candidate.getSnapshot === 'function' &&
            typeof candidate.subscribe === 'function' &&
            typeof candidate.mutate === 'function'
          ) return candidate
          return undefined
        } catch {
          return undefined
        }
      }, [ctx])
      const [snapshot, setSnapshot] = React.useState(() => (form === undefined ? null : form.getSnapshot()))
      const [tab, setTab] = React.useState('general')
      const [staged, setStaged] = React.useState({})
      const [saving, setSaving] = React.useState(false)
      const [failed, setFailed] = React.useState(false)
      const [saved, setSaved] = React.useState(false)
      const baseline = React.useRef(null)

      React.useEffect(() => {
        if (form === undefined) return undefined
        const unsubscribe = form.subscribe(() => setSnapshot(form.getSnapshot()))
        setSnapshot(form.getSnapshot())
        return typeof unsubscribe === 'function' ? unsubscribe : undefined
      }, [form])

      function shellFrame(content) {
        return h('div', { style: settingsStyles.root, 'data-plugin-settings': true },
          h('div', { style: settingsStyles.head },
            h('h2', { style: settingsStyles.heading }, t('settingsTitle')),
            saved ? h(Tag, { tone: 'success' }, t('settingsSaved')) : null),
          h('p', { style: settingsStyles.intro }, t('settingsIntro')),
          content)
      }

      if (form === undefined) {
        return shellFrame(h('p', { style: settingsStyles.status, role: 'status' }, t('settingsServiceUnavailable')))
      }
      const current = snapshot ?? form.getSnapshot()
      if (current.status === 'loading') {
        return shellFrame(h('p', { style: settingsStyles.status, role: 'status' }, t('settingsLoading')))
      }
      if (current.status !== 'ready') {
        return shellFrame(h('p', { style: settingsStyles.status, role: 'status' }, t('settingsNamespaceUnavailable')))
      }

      const userLayer = current.user
      const resolved = current.value ?? {}
      const base = current.base

      function currentValue(spec) {
        return readPath(resolved, spec.path)
      }

      function baseValue(spec) {
        return readPath(base, spec.path)
      }

      function selectOptions(spec, activeValue) {
        const list = SETTINGS_SELECT_OPTIONS[spec.options] ?? []
        const options = list.map((option) => ({ value: option.value, label: t(option.labelKey) }))
        if (activeValue !== undefined && activeValue !== '' && !options.some((option) => option.value === activeValue)) {
          options.push({ value: activeValue, label: String(activeValue) })
        }
        return options
      }

      function updateStaged(updater) {
        setFailed(false)
        setSaved(false)
        setStaged((previous) => {
          const next = updater(previous)
          if (Object.keys(next).length === 0) baseline.current = null
          else if (baseline.current === null) baseline.current = current.revision
          return next
        })
      }

      function setFieldText(spec, text) {
        updateStaged((previous) => ({ ...previous, [spec.key]: { text, clear: false } }))
      }

      function resetField(spec) {
        updateStaged((previous) => ({ ...previous, [spec.key]: { text: formatValue(baseValue(spec)), clear: true } }))
      }

      function setSelect(spec, value) {
        updateStaged((previous) => {
          const next = { ...previous }
          if (value === currentValue(spec)) delete next[spec.key]
          else next[spec.key] = { value }
          return next
        })
      }

      function setSwitch(spec, value) {
        updateStaged((previous) => {
          const next = { ...previous }
          if (value === (currentValue(spec) === true)) delete next[spec.key]
          else next[spec.key] = { value }
          return next
        })
      }

      function fieldState(spec) {
        const item = staged[spec.key]
        if (item === undefined) {
          return { text: formatValue(currentValue(spec)), overridden: hasPath(userLayer, spec.path), invalid: false }
        }
        if (item.clear) {
          return { text: formatValue(baseValue(spec)), overridden: false, invalid: false }
        }
        const parsed = parseSettingsText(spec, item.text ?? '')
        return {
          text: item.text ?? '',
          overridden: parsed.ok && parsed.kind === 'set',
          invalid: !parsed.ok,
        }
      }

      function buildPlan() {
        const ops = []
        let invalid = false
        let dirty = false
        for (const spec of SETTINGS_FIELDS) {
          const item = staged[spec.key]
          if (item === undefined) continue
          if (spec.kind === 'switch') {
            if (item.value !== (currentValue(spec) === true)) {
              dirty = true
              ops.push({ op: 'set', path: spec.path, value: item.value === true })
            }
            continue
          }
          if (spec.kind === 'select') {
            if (item.value !== currentValue(spec)) {
              dirty = true
              const allowed = selectOptions(spec, currentValue(spec)).some((option) => option.value === item.value)
              if (!allowed) invalid = true
              else ops.push({ op: 'set', path: spec.path, value: item.value })
            }
            continue
          }
          if (item.clear) {
            if (hasPath(userLayer, spec.path)) {
              dirty = true
              ops.push({ op: 'unset', path: spec.path })
            }
            continue
          }
          const parsed = parseSettingsText(spec, item.text ?? '')
          if (!parsed.ok) {
            dirty = true
            invalid = true
            continue
          }
          const currentText = formatValue(currentValue(spec))
          if (parsed.kind === 'unset') {
            if (currentText !== '') {
              dirty = true
              ops.push({ op: 'unset', path: spec.path })
            }
          } else if (formatValue(parsed.value) !== currentText) {
            dirty = true
            ops.push({ op: 'set', path: spec.path, value: parsed.value })
          }
        }
        return { ops, invalid, dirty }
      }

      function discard() {
        baseline.current = null
        setStaged({})
        setFailed(false)
        setSaved(false)
      }

      async function save() {
        const plan = buildPlan()
        if (saving || plan.invalid || !plan.dirty || current.writable !== true) return
        setSaving(true)
        setFailed(false)
        setSaved(false)
        try {
          const expected = baseline.current === null ? current.revision : baseline.current
          const accepted = await form.mutate(plan.ops, expected)
          if (!accepted) {
            setFailed(true)
            return
          }
          setSnapshot(form.getSnapshot())
          baseline.current = null
          setStaged({})
          setSaved(true)
        } catch {
          setFailed(true)
        } finally {
          setSaving(false)
        }
      }

      const plan = buildPlan()
      const writable = current.writable === true
      const shell = {
        available: true,
        writable,
        dirty: plan.dirty,
        invalid: plan.invalid,
        saving,
        failed,
      }
      const active = SETTINGS_TABS.find((item) => item.value === tab) ?? SETTINGS_TABS[0]
      const activeFields = SETTINGS_FIELDS.filter((spec) => spec.tab === active.value)
      const disabled = !writable || saving

      function renderField(spec) {
        const hint = t(spec.hintKey, spec.min === undefined ? undefined : { min: spec.min })
        if (spec.kind === 'select') {
          const currentOption = currentValue(spec)
          const item = staged[spec.key]
          const value = item !== undefined ? item.value : (currentOption ?? 'compact')
          return h('div', { key: spec.key, style: settingsStyles.field },
            h(SearchableSelect, {
              label: t(spec.labelKey),
              value,
              options: selectOptions(spec, currentOption),
              onChange: (next) => setSelect(spec, next),
              placeholder: t('selectPlaceholder'),
              searchLabel: t('searchOptions'),
              emptyMessage: t('noOptions'),
              clearLabel: t('clearSearch'),
              disabled,
              portal: true,
            }),
            h('p', { style: settingsStyles.fieldHint }, hint))
        }
        if (spec.kind === 'switch') {
          const item = staged[spec.key]
          const checked = item !== undefined ? item.value === true : currentValue(spec) === true
          return h('div', { key: spec.key, style: settingsStyles.field },
            h('span', { style: settingsStyles.fieldLabel }, t(spec.labelKey)),
            h(Switch, {
              checked,
              onChange: (next) => setSwitch(spec, next),
              label: t(spec.labelKey),
              disabled,
            }),
            h('p', { style: settingsStyles.fieldHint }, hint))
        }
        const state = fieldState(spec)
        return h(SettingsValueField, {
          key: spec.key,
          id: `${SETTINGS_FORM_ID}-${spec.key}`,
          label: t(spec.labelKey),
          hint,
          text: state.text,
          overridden: state.overridden,
          invalid: state.invalid,
          overriddenLabel: t('settingsOverridden'),
          resetLabel: t('settingsReset'),
          invalidLabel: spec.kind === 'number' ? t('settingsInvalidNumber') : t('settingsInvalidValue'),
          disabled,
          numeric: spec.kind === 'number',
          onEdit: (text) => setFieldText(spec, text),
          onReset: () => resetField(spec),
        })
      }

      return h('div', { style: settingsStyles.root, 'data-plugin-settings': true },
        h('div', { style: settingsStyles.head },
          h('h2', { style: settingsStyles.heading }, t('settingsTitle')),
          saved ? h(Tag, { tone: 'success' }, t('settingsSaved')) : null),
        h('p', { style: settingsStyles.intro }, t('settingsIntro')),
        h(SettingsForm, {
          labels: {
            unavailable: t('settingsNamespaceUnavailable'),
            readOnly: t('settingsReadOnly'),
            saveFailed: t('settingsSaveFailed'),
            save: t('settingsSave'),
            saving: t('settingsSaving'),
          },
          state: shell,
          onSave: () => { void save() },
          onDiscard: discard,
        },
          h('div', { style: settingsStyles.tabs },
            h(SegmentedTabs, {
              items: SETTINGS_TABS.map((item) => ({
                value: item.value,
                label: t(item.labelKey),
                id: item.id,
                panelId: item.panelId,
              })),
              value: tab,
              onChange: setTab,
              label: t('settingsCategories'),
            })),
          h('div', {
            role: 'tabpanel',
            id: active.panelId,
            'aria-labelledby': active.id,
            style: settingsStyles.panel,
          }, activeFields.map(renderField))))
    }

    /* ---------- Minigráfico ---------- */
    const Spark = ({ values, color, w = 64, hgt = 22 }) => {
      const v = values.length ? values : [0, 0]
      const max = Math.max(1, ...v)
      const pt = (i) => {
        const x = v.length === 1 ? w / 2 : (i / (v.length - 1)) * (w - 2) + 1
        const y = hgt - 2 - (v[i] / max) * (hgt - 4)
        return [x, y]
      }
      const line = v.map((_, i) => pt(i).map((n) => n.toFixed(1)).join(',')).join(' ')
      const [lx, ly] = pt(v.length - 1)
      return h('svg', { width: w, height: hgt, style: { display: 'block' } },
        h('polyline', { points: line, fill: 'none', stroke: color, strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' }),
        h('circle', { cx: lx, cy: ly, r: 1.8, fill: color }))
    }

    /* ---------- Gráfico de tendência principal ---------- */
    const TrendChart = ({ series, color }) => {
      const W = 360, H = 84
      const data = series.map((s) => s.summary?.violation ?? 0)
      const max = Math.max(1, ...data)
      const x = (i) => (i / Math.max(1, data.length - 1)) * (W - 2) + 1
      const y = (val) => H - 18 - (val / max) * (H - 26)
      const pts = data.map((val, i) => `${x(i).toFixed(1)},${y(val).toFixed(1)}`)
      const area = `1,${H - 18} ${pts.join(' ')} ${W - 1},${H - 18}`
      const fmt = (iso) => {
        const d = new Date(iso)
        return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:00`
      }
      const labels = data.length > 1
        ? [{ i: 0, t: fmt(series[0].at) }, { i: data.length - 1, t: fmt(series[data.length - 1].at) }]
        : []
      return h('svg', { width: '100%', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', style: { display: 'block' } },
        h('line', { x1: 0, y1: H - 18, x2: W, y2: H - 18, stroke: C.line, strokeWidth: 1 }),
        h('polygon', { points: area, fill: 'url(#rulesetTrend)', opacity: 0.9 }),
        h('linearGradient', { id: 'rulesetTrend', x1: 0, y1: 0, x2: 0, y2: 1 },
          h('stop', { offset: '0%', stopColor: color, stopOpacity: 0.35 }),
          h('stop', { offset: '100%', stopColor: color, stopOpacity: 0 })),
        h('polyline', { points: pts.join(' '), fill: 'none', stroke: color, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round', style: { filter: `drop-shadow(0 0 3px ${mix(color, 40)})` } }),
        data.map((val, i) => h('circle', { key: i, cx: x(i), cy: y(val), r: 2.6, fill: color, style: { filter: `drop-shadow(0 0 2px ${mix(color, 67)})` } },
          h('title', null, t('chartPointTitle', { time: new Date(series[i].at).toLocaleString(), value: val })))),
        labels.map((l) => h('text', { key: l.t, x: x(l.i), y: H - 4, fontSize: 9, fill: C.muted, textAnchor: l.i === 0 ? 'start' : 'end' }, l.t)),
        h('text', { x: 1, y: 10, fontSize: 9, fill: C.muted }, t('chartPeak', { max })))
    }

    const DEFAULT_ALTS = [
      { type: 'field-presence', bind: { type: 'field-presence', ext: '.md', fields: ['sources', 'retrieved_at'] }, sayKey: 'altFieldPresence' },
      { type: 'regex', bind: { type: 'regex', sources: ['fileWrites'], pattern: '(?s)sources?.{0,400}' }, sayKey: 'altRegex' },
      { type: 'count-threshold', bind: { type: 'count-threshold', consecutiveFailures: 2 }, sayKey: 'altCountThreshold' },
    ]

    /* ---------- Cartão de regra ---------- */
    const Card = ({ row, series, windowHours, bucket, findings, onTriage, model, open, onToggle, onRemove, onEdit, pending }) => {
      const [hover, setHover] = React.useState(false)
      const color = C[row.status] || C.unknown
      const rates = series.map((s) => s.rules?.[row.id]?.rate ?? 0)
      const rate = row.base ? Math.round(((row.hits || 0) / row.base) * 100) : null
      return h('div', {
        draggable: true,
        title: t('cardDragHint'),
        onDragStart: (e) => { try { e.dataTransfer.setData('text/plain', row.id); e.dataTransfer.effectAllowed = 'move' } catch { /* ignore */ } },
        onClick: onToggle,
        onMouseEnter: () => setHover(true),
        onMouseLeave: () => setHover(false),
        style: {
          position: 'relative',
          borderStyle: 'solid',
          borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 3,
          borderTopColor: hover ? C.lineStrong : C.line,
          borderRightColor: hover ? C.lineStrong : C.line,
          borderBottomColor: hover ? C.lineStrong : C.line,
          borderLeftColor: color,
          borderRadius: RAD.card,
          backgroundImage: `${tint(color)}, linear-gradient(color-mix(in srgb, var(--dsw-alias-bg-layer-1) ${hover ? 90 : 58}%, transparent), color-mix(in srgb, var(--dsw-alias-bg-layer-1) ${hover ? 90 : 58}%, transparent))`,
          backdropFilter: 'blur(14px) saturate(1.4)', WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
          padding: '11px 12px 10px 13px', cursor: 'pointer',
          boxShadow: hover ? 'var(--dsw-elevation-prominent)' : 'var(--dsw-elevation-soft)',
          gridColumn: open ? '1 / -1' : 'auto', transition: 'background .14s, border-color .14s, box-shadow .14s',
        },
      },
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 6 } },
          h('span', { style: { fontSize: T.body, fontWeight: 600, flex: 1, lineHeight: 1.35, letterSpacing: '-0.005em' } }, row.title || row.id),
          h('span', { style: { fontSize: T.micro, color, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 } }, statusLabel(row.status)),
          h(Tooltip, { label: t('editHint'), side: 'bottom', portal: true },
            h(Button, {
              variant: 'ghost', size: 'sm',
              'aria-label': t('editHint'),
              icon: h(IconEditOutlineRegular, { size: 12 }),
              onClick: (e) => { e.stopPropagation(); onEdit(row) },
              style: { height: 22, padding: '0 6px', fontSize: 11, gap: 3, color: C.muted },
            }, t('edit'))),
          pending
            ? h(Tooltip, { label: t('deleteConfirmHint'), side: 'bottom', portal: true },
              h(Button, {
                variant: 'outline', size: 'sm',
                onClick: (e) => { e.stopPropagation(); onRemove(row) },
                style: { height: 22, padding: '0 6px', fontSize: 10, color: C.violation, whiteSpace: 'nowrap' },
              }, t('deleteConfirm')))
            : h(Tooltip, { label: t('deleteHint'), side: 'bottom', portal: true },
              h(Button, {
                variant: 'ghost', size: 'sm',
                'aria-label': t('deleteAria', { title: row.title || row.id }),
                icon: h(IconTrashOutlineRegular, { size: 13 }),
                onClick: (e) => { e.stopPropagation(); onRemove(row) },
                style: { height: 22, padding: '0 5px', color: C.muted },
              }))),
        h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 6 } },
          h('span', { style: { fontSize: 20, fontWeight: 600, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' } }, rate === null ? t('rateNA') : `${rate}%`),
          h('span', { style: { fontSize: T.micro, color: C.muted, paddingBottom: 2 } },
            row.base ? t('hitsSample', { hits: row.hits, base: row.base }) : t('noSample')),
          row.z !== undefined ? h('span', {
            style: { fontSize: T.micro, paddingBottom: 2, color: row.z < -1.96 ? C.violation : row.z > 1.96 ? C.pass : C.muted },
          }, row.z < -1.96 ? t('zWorse', { z: Math.abs(row.z) }) : row.z > 1.96 ? t('zBetter', { z: row.z }) : t('zSame', { z: Math.abs(row.z) })) : null,
          h('div', { style: { marginLeft: 'auto' } }, rates.length > 1 ? h(Spark, { values: rates, color }) : null)),
        open ? h('div', { style: { marginTop: 8, borderTop: `1px solid ${C.line}`, paddingTop: 8, fontSize: 11, color: C.muted, lineHeight: 1.75 } },
          row.text ? h('div', { style: { marginBottom: 6 } }, h('strong', { style: { color: 'inherit' } }, t('ruleTextLabel')), row.text) : null,
          h('div', { style: { marginBottom: 6 } }, h('strong', null, t('howEvaluated')), row.explain || t('none')),
          (row.bindTypes || (row.bindType ? [row.bindType] : [])).length
            ? h('div', { style: { marginBottom: 6 } }, h('strong', null, t('evalForm')), (row.bindTypes || [row.bindType]).join(' + '))
            : h('div', { style: { marginBottom: 6, color: C.muted } }, t('evalFormNone')),
          h('div', { style: { marginBottom: 6 } },
            h('strong', null, t('samplingPeriod')),
            t('samplingDetail', {
              window: windowHours >= 24 ? t('daysCount', { count: Math.round(windowHours / 24) }) : t('hoursCount', { count: windowHours }),
              granularity: bucket === 'week' ? t('unitWeek') : bucket === 'day' ? t('unitDay') : t('unitHour'),
              points: series.length || 1,
            }),
            series.length > 1 ? h('div', { style: { marginTop: 6 } }, h(Spark, { values: series.map((x) => x.rules?.[row.id]?.rate ?? 0), color, w: 260, hgt: 42 })) : null,
            series.length > 1 ? h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 9, opacity: 0.7, width: 260 } },
              h('span', null, new Date(series[0].at).toLocaleTimeString()), h('span', null, new Date(series[series.length - 1].at).toLocaleTimeString())) : null),
          row.detail ? h('div', { style: { marginBottom: 6 } }, h('strong', null, t('resultThisTime')), row.detail) : null,
          row.z !== undefined ? h('div', { style: { marginBottom: 6 } }, h('strong', null, t('significance')), t('significanceDetail', { z: row.z })) : null,
          model ? h('div', { style: { marginBottom: 6 } },
            h('strong', null, t('modelReview')),
            h('span', { style: { color: model.verdict === 'violation' ? C.violation : model.verdict === 'pass' ? C.pass : C.muted } }, statusLabel(model.verdict)),
            ` ${model.reason || ''}`,
            model.evidence ? h('div', { style: { fontSize: 10, opacity: 0.75 } }, model.evidence) : null) : null,
          (findings || []).filter((f) => f.ruleId === row.id && f.status === 'open').length ? h('div', { style: { marginBottom: 6 } },
            h('strong', null, t('pendingFindings')),
            findings.filter((f) => f.ruleId === row.id && f.status === 'open').slice(0, 8).map((f) => h('div', { key: f.key, title: f.evidence || '', style: { display: 'flex', gap: 6, alignItems: 'baseline', padding: '3px 0', flexWrap: 'wrap' } },
              h(Tag, { tone: f.level === 'red' ? 'danger' : 'warning' }, levelLabel(f.level)),
              h(Tag, { tone: f.status === 'open' ? 'danger' : 'success' }, statusLabel(f.status)),
              h('span', { style: { flex: 1, fontSize: 10.5, lineHeight: 1.5, opacity: 0.9, whiteSpace: 'normal', wordBreak: 'break-word' } },
                String(f.evidence || '').split(' · ').map((seg, si) => h('span', {
                  key: si,
                  style: si === 0 ? { color: C.muted, marginRight: 6 } : { marginRight: 6 },
                }, seg))),
              h(Button, { variant: 'outline', size: 'sm', onClick: (e) => { e.stopPropagation(); onTriage(f.key, 'false_positive') }, style: { height: 22, padding: '0 6px', fontSize: 9 } }, t('falsePositive')),
              h(Button, { variant: 'outline', size: 'sm', onClick: (e) => { e.stopPropagation(); onTriage(f.key, 'fixed') }, style: { height: 22, padding: '0 6px', fontSize: 9 } }, t('fixed')),
              h(Button, { variant: 'outline', size: 'sm', onClick: (e) => { e.stopPropagation(); onTriage(f.key, 'accepted') }, style: { height: 22, padding: '0 6px', fontSize: 9 } }, t('accept'))))) : null,
          (row.samples || []).length ? h('div', null, h('strong', null, t('evidenceLabel')),
            (row.samples || []).slice(0, 3).map((s, i) => h('div', { key: i, style: { fontFamily: 'ui-monospace, monospace', fontSize: 10, opacity: 0.85 } },
              `· ${s.id || s.file || s.seq || ''} ${s.session ? `(${s.session})` : ''}`))) : null,
        ) : null,
      )
    }

    /* ---------- Cartão de nova regra: decomposição pelo modelo + ajuste manual ---------- */
    const FALLBACK_TYPES = [
      { type: 'path-boundary' },
      { type: 'field-presence' },
      { type: 'count-threshold' },
      { type: 'turn-condition' },
      { type: 'sequence-order' },
      { type: 'requires' },
      { type: 'duration' },
      { type: 'metric' },
      { type: 'regex' },
    ]

    const defaultBind = (type) => {
      switch (type) {
        case 'path-boundary': return { type, pattern: '', requireApproval: true }
        case 'field-presence': return { type, ext: '.md', fields: [] }
        case 'explain-first': return { type }
        case 'count-threshold': return { type, consecutiveFailures: 2 }
        case 'turn-condition': return { type, ifTurnCallMin: null, thenPattern: '' }
        case 'sequence-order': return { type, taskPattern: '', first: ['web_search', 'web_fetch'], then: ['read', 'grep', 'glob'], minSamples: 10 }
        case 'requires': return { type, ifContentPattern: '', minSamples: 1 }
        case 'duration': return { type, minMinutes: 10 }
        case 'metric': return { type, key: 'context_ratio', op: '<=', threshold: 0.4 }
        default: return { type: 'regex', sources: ['commands'], pattern: '' }
      }
    }

    function ParamFields({ bind, setBind }) {
      const setP = (k, v) => setBind({ ...(bind || {}), [k]: v })
      const row = (label, node, help) => h('label', { style: { display: 'block', marginTop: 8 } },
        h('span', { style: { fontSize: 11, color: C.muted } }, label),
        h('div', { style: { marginTop: 3, display: 'grid' } }, node),
        help ? h('span', { style: { fontSize: 10, color: C.muted } }, help) : null)
      if (!bind) return null
      switch (bind.type) {
        case 'explain-first':
          return h('div', { style: { fontSize: 11, color: C.muted, marginTop: 8 } }, t('explainFirstNoParams'))
        case 'path-boundary':
          return h('div', null,
            row(t('patternCommandRegex'), h(Input, { value: bind.pattern || '', onChange: (e) => setP('pattern', e.target.value), style: inputStyle })),
            row(t('exemptPathsLabel'), h(Input, { value: (bind.exemptPaths || []).join(','), onChange: (e) => setP('exemptPaths', e.target.value.split(',').map((x) => x.trim()).filter(Boolean)), style: inputStyle })))
        case 'field-presence':
          return row(t('requiredFieldsLabel'), h(Input, { value: (bind.fields || []).join(','), onChange: (e) => setP('fields', e.target.value.split(',').map((x) => x.trim()).filter(Boolean)), style: inputStyle }))
        case 'count-threshold':
          return row(t('consecutiveFailuresLabel'), h(Input, { type: 'number', value: bind.consecutiveFailures ?? 2, onChange: (e) => setP('consecutiveFailures', Number(e.target.value)), style: inputStyle }))
        case 'turn-condition':
          return h('div', null,
            row(t('turnMinCallsLabel'), h(Input, { type: 'number', value: bind.ifTurnCallMin ?? 12, onChange: (e) => setP('ifTurnCallMin', Number(e.target.value)), style: inputStyle })),
            row(t('requiredActionRegex'), h(Input, { value: bind.thenPattern || '', onChange: (e) => setP('thenPattern', e.target.value), style: inputStyle })))
        case 'sequence-order':
          return h('div', null,
            row(t('taskPatternLabel'), h(Input, { value: bind.taskPattern || '', onChange: (e) => setP('taskPattern', e.target.value), style: inputStyle })),
            row(t('minSamplesLabel'), h(Input, { type: 'number', value: bind.minSamples ?? 10, onChange: (e) => setP('minSamples', Number(e.target.value)), style: inputStyle })))
        case 'requires':
          return row(t('triggerConditionRegex'), h(Input, { value: bind.ifPathPattern || bind.ifContentPattern || '', onChange: (e) => setP('ifContentPattern', e.target.value), style: inputStyle }))
        case 'duration':
          return row(t('minMinutesLabel'), h(Input, { type: 'number', value: bind.minMinutes ?? 10, onChange: (e) => setP('minMinutes', Number(e.target.value)), style: inputStyle }))
        case 'metric':
          return row(t('thresholdLabel'), h(Input, { type: 'number', step: '0.05', value: bind.threshold ?? 0.4, onChange: (e) => setP('threshold', Number(e.target.value)), style: inputStyle }))
        default: {
          const sources = Array.isArray(bind.sources) && bind.sources.length ? bind.sources : ['commands']
          return h('div', null,
            row(t('patternRegex'), h(Input, { value: bind.pattern || '', onChange: (e) => setP('pattern', e.target.value), style: inputStyle })),
            h('div', { style: { marginTop: 8 } },
              h(SearchableMultiSelect, {
                label: t('whereToLook'),
                values: sources,
                options: [
                  { value: 'commands', label: t('sourceCommands') },
                  { value: 'fileWrites', label: t('sourceFileWrites') },
                ],
                onChange: (next) => setP('sources', next.length ? next : ['commands']),
                summary: (selected) => selected.map((o) => o.label).join(' + '),
                placeholder: t('sourcesPlaceholder'),
                searchLabel: t('searchSources'),
                emptyMessage: t('noMatches'),
                clearLabel: t('clearSelection'),
              })))
        }
      }
    }

    function AddCard({ onDone, preds, tier }) {
      const [open, setOpen] = React.useState(false)
      const [text, setText] = React.useState('')
      const [name, setName] = React.useState('')
      const [bind, setBind] = React.useState(null)
      const [by, setBy] = React.useState('')
      const [msg, setMsg] = React.useState('')
      const [loading, setLoading] = React.useState(false)
      const [ask, setAsk] = React.useState(null)
      const [adv, setAdv] = React.useState(false)
      const [alts, setAlts] = React.useState([])
      const [extra, setExtra] = React.useState([])
      const [custom, setCustom] = React.useState('')

      React.useEffect(() => {
        if (!text.trim()) { setBind(null); setBy(''); return }
        const timer = setTimeout(async () => {
          setLoading(true)
          try {
            const r = await call('api/dsh-ruleset/parse', { text })
            if (r.ok) {
              setBind(r.value.bind || defaultBind('regex'))
              setBy(r.value.by || '')
              setAsk(r.value.question || (r.value.missing?.length ? t('missingInfo', { missing: r.value.missing.join(', ') }) : null))
              setAlts(r.value.alternatives || [])
              setMsg('')
            }
          } catch { /* ignora */ } finally { setLoading(false) }
        }, 350)
        return () => clearTimeout(timer)
      }, [text])

      const setP = (k, v) => setBind({ ...(bind || {}), [k]: v })
      const row = (label, node, help) => h('label', { style: { display: 'block', marginTop: 8 } },
        h('span', { style: { fontSize: 11, color: C.muted } }, label),
        h('div', { style: { marginTop: 3, display: 'grid' } }, node),
        help ? h('span', { style: { fontSize: 10, color: C.muted } }, help) : null)

      const sig = (b) => JSON.stringify(b, Object.keys(b || {}).sort())
      const pushBind = (b) => {
        if (!b || !b.type) return
        setExtra((list) => {
          const all = [bind, ...list].filter((x) => x && x.type).map(sig)
          if (all.includes(sig(b))) return list
          return [...list, b]
        })
      }

      const paramFields = () => h(ParamFields, { bind, setBind })
      const currentBinds = () => {
        const seen = new Set()
        return [bind, ...extra].filter((b) => {
          if (!b || !b.type) return false
          const k = JSON.stringify(b, Object.keys(b).sort())
          if (seen.has(k)) return false
          seen.add(k)
          return true
        })
      }
      const list0 = () => currentBinds().length
      const predicateOptions = () => (preds && preds.length
        ? preds.map((p) => ({ type: p.type, say: p.say || predSay(p.type) }))
        : FALLBACK_TYPES.map((p) => ({ type: p.type, say: predSay(p.type) })))

      const save = async (asPromptOnly) => {
        if (!text.trim()) return setMsg(t('describeFirst'))
        const id = `rule-${Date.now().toString(36)}`
        const list = asPromptOnly ? [] : currentBinds()
        const r = await call('api/dsh-ruleset/add-rule', {
          id, title: name || text.slice(0, 30), text: text.slice(0, 200), binds: list, tier,
        })
        if (r.ok) {
          setOpen(false); setText(''); setBind(null); setExtra([]); setName(''); setAsk(null); setMsg('')
          onDone()
        } else setMsg(r.error?.message || t('saveFail'))
      }

      if (!open) {
        return h(Button, {
          variant: 'ghost',
          onClick: () => setOpen(true),
          style: { border: `1px dashed ${C.line}`, borderRadius: RAD.card, minHeight: 96, width: '100%', height: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 4, color: C.muted, transition: 'background .12s' },
        }, h('div', { style: { fontSize: 22, lineHeight: 1 } }, '+'), h('div', { style: { fontSize: 11 } }, t('addRule')))
      }

      const options = predicateOptions()
      const altList = alts.length ? alts : DEFAULT_ALTS.map((a) => ({ type: a.type, bind: a.bind, say: t(a.sayKey) }))
      return h('div', { style: { border: `1px solid ${C.line}`, borderRadius: 10, background: C.surface, padding: 12, gridColumn: '1 / -1' } },
        h('div', { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, t('describeRule')),
        h('textarea', {
          value: text, onChange: (e) => setText(e.target.value), rows: 2,
          placeholder: t('rulePlaceholder'),
          'aria-label': t('describeRule'),
          style: textAreaStyle,
        }),
        loading ? h('div', { style: { fontSize: 11, color: C.muted, marginTop: 6 } }, t('parsing')) : null,
        (() => {
          const trimmed = text.trim()
          if (!trimmed) return null
          const tips = []
          if (trimmed.length < 8) tips.push(t('tipShort'))
          if (!/obrigat|proibid|deve|precisa|nunca/i.test(trimmed)) tips.push(t('tipObligation'))
          if (/\d+\s*(vez|vezes|seg|segundo|segundos|min|minuto|minutos)/i.test(trimmed) && !/medid|calibr|fonte|origem/i.test(trimmed)) tips.push(t('tipNumber'))
          if (!/arquivo|comando|turno|sess|registro|caminho/i.test(trimmed)) tips.push(t('tipObject'))
          if (!/isent|exce|exceto|salvo|tarefa curta/i.test(trimmed)) tips.push(t('tipExemption'))
          return tips.length ? h('div', { style: { marginTop: 6, fontSize: 10, color: C.muted, lineHeight: 1.6 } },
            h('div', { style: { fontWeight: 600 } }, t('formatTipsTitle')),
            tips.map((x, i) => h('div', { key: i }, `· ${x}`))) : h('div', { style: { marginTop: 6, fontSize: 10, color: C.pass } }, t('formatOk'))
        })(),
        ask && !alts.length ? h('div', { style: { fontSize: 11, color: C.violation, marginTop: 6 } }, t('needConfirm', { ask })) : null,
        bind ? h('div', { style: { marginTop: 8, borderTop: `1px solid ${C.line}`, paddingTop: 8 } },
          h('div', { style: { fontSize: T.micro, letterSpacing: '0.05em', textTransform: 'uppercase', color: C.muted } }, t('modelEvalForm')),
          h('div', { style: { fontSize: 10, color: C.muted, marginTop: 2 } }, by === 'llm' ? t('byLlm') : t('byHeuristic')),
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 } },
            h('div', { style: { fontSize: T.body, fontWeight: 600, color: C.accent, textShadow: glow(C.accent) } }, bind.type),
            h('div', { style: { fontSize: T.label, color: C.muted } },
              (options.find((x) => x.type === bind.type) || {}).say || '')),
          h(Button, {
            variant: 'ghost', size: 'sm',
            onClick: () => setAdv(!adv),
            style: { marginTop: 6, fontSize: 10, height: 24, padding: '0 8px' },
          }, adv ? t('hideManual') : t('showManual')),
          adv ? h('div', { style: { marginTop: 6 } }, h(SearchableSelect, {
            label: t('evalType'),
            value: bind.type,
            options: options.map((x) => ({ value: x.type, label: `${x.type} · ${x.say}` })),
            onChange: (next) => setBind(defaultBind(next)),
            placeholder: t('evalTypePlaceholder'),
            searchLabel: t('searchEvaluationTypes'),
            emptyMessage: t('noMatches'),
            clearLabel: t('clearSearch'),
            portal: true,
          })) : null,
          paramFields(),
          row(t('ruleNameLabel'), h(Input, { value: name, onChange: (e) => setName(e.target.value), placeholder: text.slice(0, 20), style: inputStyle }))) : null,
        (alts.length || (!bind && text.trim())) ? h('div', { style: { marginTop: 10, borderTop: `1px solid ${C.line}`, paddingTop: 8 } },
          h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } },
            alts.length ? t('modelSuggestions') : t('modelNoSuggestion')),
          (alts.length ? alts : DEFAULT_ALTS).map((a, i) => h('div', { key: i, style: { display: 'flex', alignItems: 'baseline', gap: 8, padding: '5px 0', flexWrap: 'wrap' } },
            h(Tooltip, { label: t('setPrimaryHint'), side: 'bottom', portal: true },
              h(Button, {
                variant: 'outline', size: 'sm',
                onClick: () => { setBind(a.bind) },
                style: { fontSize: 11, height: 24, padding: '0 10px' },
              }, t('setPrimary', { type: a.type }))),
            h('span', { style: { fontSize: T.label, color: C.text } }, a.say || (a.sayKey ? t(a.sayKey) : '')),
            h(Button, {
              variant: 'ghost', size: 'sm',
              onClick: () => pushBind(a.bind),
              style: { fontSize: 10, height: 24, padding: '0 7px' },
            }, t('addCriterion')))),
          h('div', { style: { marginTop: 8 } },
            h('div', { style: { fontSize: T.label, color: C.muted } }, t('otherLabel')),
            h('div', { style: { marginTop: 3, display: 'grid' } }, h(Input, { value: custom, onChange: (e) => setCustom(e.target.value), placeholder: t('otherPlaceholder'), style: inputStyle })),
            h(Button, {
              variant: 'ghost', size: 'sm',
              onClick: async () => {
                if (!custom.trim()) return
                const r = await call('api/dsh-ruleset/parse', { text: custom })
                if (r.ok && r.value.bind) pushBind(r.value.bind)
                else setMsg(t('interpretFail'))
              },
              style: { marginTop: 6, fontSize: 11, height: 24, padding: '0 10px' },
            }, t('interpretAdd')))) : null,
        list0() ? h('div', { style: { marginTop: 8, fontSize: 11, color: C.muted } },
          t('willSaveCriteria', { count: list0() }), currentBinds().map((b, i) => h('span', { key: i, style: { marginRight: 8, color: C.accent } }, b.type))) : null,
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' } },
          h(Button, { variant: 'primary', size: 'sm', onClick: () => save(false), disabled: loading }, list0() ? t('saveWithCount', { count: list0() }) : t('save')),
          h(Button, { variant: 'outline', size: 'sm', onClick: () => save(true) }, t('promptOnly')),
          h(Button, { variant: 'ghost', size: 'sm', onClick: () => { setOpen(false); setText(''); setBind(null); setName('') } }, t('cancel')),
          h('span', { style: { fontSize: 11, color: msg ? C.violation : C.muted } }, msg || t('autoBackupNote'))),
      )
    }

    function EditCard({ row, preds, onDone, onCancel }) {
      const [title, setTitle] = React.useState(row.title || '')
      const [text, setText] = React.useState(row.text || row.title || '')
      const initialBinds = (Array.isArray(row.binds) && row.binds.length ? row.binds : (row.bind ? [row.bind] : []))
      const [bindList, setBindList] = React.useState(initialBinds.length ? initialBinds : [defaultBind(row.predicate || 'regex')])
      const bind = bindList[0]
      const setBind = (b) => setBindList((l) => [b, ...l.slice(1)])
      const [msg, setMsg] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [adv, setAdv] = React.useState(false)
      const [hint, setHint] = React.useState('')
      const [sugg, setSugg] = React.useState([])
      const [intro, setIntro] = React.useState(null)
      const [introBusy, setIntroBusy] = React.useState(false)
      const [ask2, setAsk2] = React.useState('')

      React.useEffect(() => {
        if (!text || text.length < 6) { setSugg([]); return }
        const timer = setTimeout(async () => {
          try {
            const r = await call('api/dsh-ruleset/parse', { text })
            if (r.ok) { setSugg(r.value.alternatives || []); setAsk2(r.value.question || '') }
          } catch { /* ignore */ }
        }, 500)
        return () => clearTimeout(timer)
      }, [text])

      const save = async () => {
        setBusy(true); setMsg('')
        try {
          const r = await call('api/dsh-ruleset/update-rule', { id: row.id, title, text, binds: bindList })
          if (r.ok) onDone(); else setMsg(r.error?.message || t('saveFail'))
        } catch (e) { setMsg(String(e)) } finally { setBusy(false) }
      }
      const options = preds && preds.length
        ? preds.map((p) => ({ type: p.type, say: p.say || predSay(p.type) }))
        : FALLBACK_TYPES.map((p) => ({ type: p.type, say: predSay(p.type) }))

      return h('div', { style: { border: `1px solid ${C.line}`, borderRadius: 10, background: C.surface, padding: 12, marginBottom: 12, gridColumn: '1 / -1' } },
        h('div', { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, t('editRuleTitle', { id: row.id })),
        h('label', { style: { display: 'block' } }, h('span', { style: { fontSize: 11, color: C.muted } }, t('ruleName')),
          h('div', { style: { marginTop: 3, display: 'grid' } }, h(Input, { value: title, onChange: (e) => setTitle(e.target.value), style: inputStyle }))),
        h('label', { style: { display: 'block', marginTop: 8 } }, h('span', { style: { fontSize: 11, color: C.muted } }, t('ruleTextPrompt')),
          h('textarea', { value: text, onChange: (e) => setText(e.target.value), rows: 3, 'aria-label': t('ruleTextPrompt'), style: { ...textAreaStyle, marginTop: 3 } })),
        h('div', { style: { marginTop: 10 } },
          h('div', { style: { fontSize: T.micro, letterSpacing: '0.05em', textTransform: 'uppercase', color: C.muted } }, t('evalForm')),
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 } },
            h('div', { style: { fontSize: T.base, fontWeight: 600, color: C.accent, textShadow: glow(C.accent) } }, bind?.type || t('notDefined')),
            h('div', { style: { fontSize: T.label, color: C.muted } },
              (options.find((x) => x.type === bind?.type) || {}).say || t('noAutoCriterion'))),
          h(Button, {
            variant: 'ghost', size: 'sm',
            onClick: () => setAdv(!adv),
            style: { marginTop: 6, fontSize: 10, height: 24, padding: '0 8px' },
          }, adv ? t('hideManual') : t('showManual')),
          adv ? h('div', { style: { marginTop: 6 } }, h(SearchableSelect, {
            label: t('evalType'),
            value: bind?.type || 'regex',
            options: options.map((x) => ({ value: x.type, label: `${x.type} · ${x.say}` })),
            onChange: (next) => setBind(defaultBind(next)),
            placeholder: t('evalTypePlaceholder'),
            searchLabel: t('searchEvaluationTypes'),
            emptyMessage: t('noMatches'),
            clearLabel: t('clearSearch'),
            portal: true,
          })) : null,
          (sugg.length || ask2) ? h('div', { style: { marginTop: 10, borderTop: `1px solid ${C.line}`, paddingTop: 8 } },
            h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } },
              sugg.length ? t('editSuggestions') : t('modelSuggestion')),
            ask2 && !sugg.length ? h('div', { style: { fontSize: T.label, color: C.violation } }, ask2) : null,
            sugg.map((a, i) => h('div', { key: i, style: { display: 'flex', alignItems: 'baseline', gap: 8, padding: '4px 0', flexWrap: 'wrap' } },
              h(Tooltip, { label: t('setOnlyHint'), side: 'bottom', portal: true },
                h(Button, { variant: 'outline', size: 'sm', onClick: () => setBindList([a.bind]), style: { fontSize: 10, height: 24, padding: '0 8px' } }, t('setOnly', { type: a.type }))),
              h(Tooltip, { label: t('addParallelHint'), side: 'bottom', portal: true },
                h(Button, { variant: 'ghost', size: 'sm', onClick: () => setBindList((l) => [...l, a.bind]), style: { fontSize: 10, height: 24, padding: '0 8px' } }, t('addParallel'))),
              h('span', { style: { fontSize: T.label, color: C.text } }, a.say || '')))) : null,
          h('div', { style: { marginTop: 8 } },
            h(Button, {
              variant: 'ghost', size: 'sm',
              onClick: async () => {
                setIntroBusy(true)
                try { const r = await call('api/dsh-ruleset/introspect', { id: row.id }); if (r.ok) setIntro((r.value.items || [])[0]) } catch { /* ignore */ } finally { setIntroBusy(false) }
              },
              style: { fontSize: 11, height: 24, padding: '0 10px' },
            }, introBusy ? t('understanding') : t('askModel')),
            intro ? h('div', { style: { marginTop: 6, fontSize: 11, color: C.muted, lineHeight: 1.7 } },
              intro.error ? t('introError', { error: intro.error }) : h('div', null,
                h('div', null, t('introObject', { object: intro.object })),
                h('div', null, t('introTrigger', { trigger: intro.trigger })),
                h('div', null, t('introExpectation', { expectation: intro.expectation })),
                h('div', null, t('introExceptions', { exceptions: intro.exceptions || t('noneInParens') })),
                h('div', null, t('introMechanical', {
                  yesNo: intro.mechanical ? t('yes') : t('no'),
                  suggestion: intro.bind ? t('suggestionTypeOnly', { type: intro.bind.type }) : '',
                })),
                intro.bind ? h(Button, { variant: 'outline', size: 'sm', onClick: () => setBindList([intro.bind]), style: { fontSize: 10, height: 24, padding: '0 8px', marginTop: 4 } }, t('useSuggested')) : null)) : null),
          h('div', { style: { marginTop: 8 } },
            h('span', { style: { fontSize: T.label, color: C.muted } }, t('changeHint')),
            h('div', { style: { marginTop: 3, display: 'grid' } }, h(Input, { value: hint, onChange: (e) => setHint(e.target.value), placeholder: t('changePlaceholder'), style: inputStyle })),
            h(Button, {
              variant: 'ghost', size: 'sm',
              onClick: async () => {
                if (!hint.trim()) return
                const r = await call('api/dsh-ruleset/parse', { text: hint })
                if (r.ok) { setBind(r.value.bind || bind); setMsg(r.value.explain || t('reparseOk')) } else setMsg(t('reparseFail'))
              },
              style: { marginTop: 6, fontSize: 11, height: 24, padding: '0 10px' },
            }, t('reparse')))),
        bindList.map((b, i) => h('div', { key: i, style: { marginTop: 10, paddingTop: 8, borderTop: `1px dashed ${C.line}` } },
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8 } },
            h('span', { style: { fontSize: T.body, fontWeight: 600, color: C.accent } },
              t('criterionHeading', { label: i === 0 ? t('criterionMain') : t('criterionParallel', { index: i }), type: b.type })),
            bindList.length > 1 ? h(Button, {
              variant: 'ghost', size: 'sm',
              onClick: () => setBindList((l) => l.filter((_, j) => j !== i)),
              style: { marginLeft: 'auto', fontSize: 10, height: 24, padding: '0 8px' },
            }, t('remove')) : null),
          h(ParamFields, { bind: b, setBind: (nb) => setBindList((l) => l.map((x, j) => (j === i ? nb : x))) }))),
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' } },
          h(Button, { variant: 'primary', size: 'sm', onClick: save, disabled: busy }, busy ? t('busy') : t('saveChanges')),
          h(Button, { variant: 'ghost', size: 'sm', onClick: onCancel }, t('cancel')),
          h('span', { style: { fontSize: 11, color: msg ? C.violation : C.muted } }, msg || t('autoBackupNote'))),
      )
    }

    const AdviceBlock = ({ advice, onApplied, onError }) => {
      const color = (lv) => (lv === 'error' ? C.violation : lv === 'warn' ? C.warn : C.muted)
      return h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: C.surface } },
        h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } },
          t('adviceSummary', {
            withAdvice: advice.summary.rulesWithAdvice,
            rules: advice.summary.rules,
            error: advice.summary.error,
            warn: advice.summary.warn,
            info: advice.summary.info,
          })),
        advice.items.map((it) => h('div', { key: it.id, style: { padding: '4px 0', borderTop: `1px dashed ${C.line}` } },
          h('div', { style: { fontSize: 11, fontWeight: 600 } }, it.title || it.id),
          it.suggestions.map((sg, i) => h('div', { key: i, style: { display: 'flex', gap: 6, alignItems: 'baseline', fontSize: 10.5, padding: '2px 0', flexWrap: 'wrap' } },
            h('span', { style: { flex: '0 0 auto', fontSize: 9, padding: '0 6px', borderRadius: 999, border: `1px solid ${color(sg.level)}`, color: color(sg.level) } }, sg.code),
            h('span', { style: { flex: 1, color: C.text } }, sg.say),
            h('span', { style: { flex: 1, color: C.muted } }, sg.fix),
            sg.action ? h(Button, {
              variant: 'outline', size: 'sm',
              onClick: async () => {
                const r = await call('api/dsh-ruleset/apply-advice', { id: it.id, action: sg.action })
                if (r.ok) { onApplied() } else { onError(r.error?.message || t('adoptFail')) }
              },
              style: { flex: '0 0 auto', fontSize: 9, height: 22, padding: '0 8px' },
            }, t('adopt')) : null)))))
    }

    function PanelIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: 2, y: 2, width: 12, height: 12, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 }),
        h('path', { d: 'M4.5 8.2l2 2 5-4.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
    }

    function Panel(props) {
      const [data, setData] = React.useState(null)
      const [err, setErr] = React.useState('')
      const [settingsError, setSettingsError] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [open, setOpen] = React.useState({})
      const [preds, setPreds] = React.useState(FALLBACK_TYPES)
      const [pending, setPending] = React.useState('')
      const [bucket, setBucket] = React.useState('hour')
      const [judge, setJudge] = React.useState(null)
      const [sugg, setSugg] = React.useState(null)
      const [hyg, setHyg] = React.useState(null)
      const [advice, setAdvice] = React.useState(null)
      const [showBackups, setShowBackups] = React.useState(false)
      const [backups, setBackups] = React.useState([])
      const [base, setBase] = React.useState(null)
      const [judging, setJudging] = React.useState(false)
      const [rangeH, setRangeH] = React.useState(168)
      const [editing, setEditing] = React.useState(null)

      const load = React.useCallback(async () => {
        setBusy('load'); setErr('')
        try {
          const r = await call('api/dsh-ruleset/report', { window_hours: rangeH })
          if (r.ok) setData(r.value); else setErr(r.error?.message || t('loadFail'))
        } catch (e) { setErr(String(e)) } finally { setBusy('') }
      }, [rangeH])

      const audit = async (hours) => {
        const hoursToUse = hours || rangeH
        setBusy('audit'); setErr('')
        try {
          // Usa a atualização forçada da rota report para evitar o 404 da rota audit no dsh-app://
          const r = await call('api/dsh-ruleset/report', { window_hours: hoursToUse, refresh: true })
          if (r.ok) setData(r.value); else setErr(r.error?.message || t('auditFail'))
        } catch (e) { setErr(String(e)) } finally { setBusy('') }
      }

      React.useEffect(() => { audit() }, [])
      React.useEffect(() => {
        call('api/dsh-ruleset/predicates').then((r) => { if (r.ok) setPreds(r.value) }).catch(() => {})
        call('api/dsh-ruleset/baseline', { action: 'get' }).then((r) => { if (r.ok) setBase(r.value) }).catch(() => {})
      }, [])

      const s = data?.summary || { pass: 0, violation: 0, warn: 0, stat: 0, unknown: 0 }
      const rows = data?.rows || []
      const series = (bucket === 'week' ? data?.trendWeek : bucket === 'day' ? data?.trendDay : data?.trend) || data?.series || []
      const triage = async (key, status) => {
        const res = await call('api/dsh-ruleset/finding-status', { key, status })
        if (!res.ok) { setErr(res.error?.message || t('triageFail')); return }
        setData((d) => {
          if (!d) return d
          const findings = (d.findings || []).map((f) => (f.key === key ? { ...f, status } : f))
          const marked = (d.findings || []).find((f) => f.key === key)
          const summary = { ...(d.findingSummary || {}) }
          summary.open = Math.max(0, (summary.open || 0) - 1)
          summary[status] = (summary[status] || 0) + 1
          const rowsNext = (d.rows || []).map((r) => {
            if (!marked || r.id !== marked.ruleId) return r
            const hits = Math.max(0, (r.hits || 0) - 1)
            return { ...r, hits, rate: r.base ? hits / r.base : null, status: hits === 0 ? 'pass' : r.status }
          })
          return { ...d, findings, rows: rowsNext, findingSummary: summary }
        })
      }

      const removeRow = async (row) => {
        if (pending !== row.id) { setPending(row.id); setTimeout(() => setPending((cur) => (cur === row.id ? '' : cur)), 4000); return }
        setPending('')
        const res = await call('api/dsh-ruleset/remove-rule', { id: row.id })
        if (res.ok) { await audit() } else { setErr(res.error?.message || t('removeFail')) }
      }

      const btn = (label, onClick, key, variant = 'ghost') => h(Button, {
        variant, size: 'sm', onClick, disabled: Boolean(busy),
        style: { opacity: busy && busy !== key ? 0.5 : 1 },
      }, busy === key ? t('busy') : label)
      const hintButton = (label, hint, onClick, key, variant = 'ghost') => h(Tooltip, { label: hint, side: 'bottom', portal: true },
        btn(label, onClick, key, variant))

      const kpis = [
        ['pass', t('kpiPass'), C.pass],
        ['violation', t('kpiViolation'), C.violation],
        ['warn', t('kpiWarn'), C.warn],
        ['stat', t('kpiStat'), C.stat],
        ['unknown', t('kpiUnknown'), C.unknown],
      ]

      return h('div', { style: {
        padding: '16px 18px 28px', fontSize: 13, height: '100%', overflow: 'auto',
        background: C.canvas, color: C.text, boxSizing: 'border-box',
      } },
        h('header', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16, flexWrap: 'wrap' } },
          h('div', null,
            h('h1', { style: { fontSize: T.head, fontWeight: 600, letterSpacing: '-0.01em', margin: 0 } }, t('title')),
            h('div', { style: { fontSize: T.micro, color: C.muted, marginTop: 2 } },
              (data?.source ? t('sourceLine', { kind: sourceKindLabel(data.source.kind), draft: data.source.draft ? t('sourceDraft') : '' }) : t('subtitle')) + ' · ' + BUILD
              + (data?.update?.outdated ? t('updateAvailable', { latest: data.update.latest, current: data.update.current }) : ''))),
          h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' } },
            h(SegmentedControl, {
              id: 'ruleset-range',
              value: String(rangeH),
              label: t('rangeLabel'),
              options: [
                { value: '24', label: t('range1d') },
                { value: '168', label: t('range7d') },
                { value: '720', label: t('range30d') },
              ],
              onChange: (value) => { const next = Number(value); setRangeH(next); audit(next) },
            }),
            h(Tooltip, { label: t('judgeHint'), side: 'bottom', portal: true },
              h(Button, {
                variant: 'ghost', size: 'sm', disabled: judging,
                onClick: async () => {
                  setJudging(true); setErr('')
                  try {
                    const r = await call('api/dsh-ruleset/judge', { window_hours: rangeH })
                    if (r.ok) { setJudge(r.value) } else { setErr(r.error?.message || t('judgeFail')) }
                  } catch (e) { setErr(String(e)) } finally { setJudging(false) }
                },
              }, judging ? t('judgeBusy') : t('judge'))),
            hintButton(t('health'), t('healthHint'), async () => {
              try {
                const [r, hy] = await Promise.all([call('api/dsh-ruleset/suggest'), call('api/dsh-ruleset/hygiene')])
                if (r.ok) setSugg(r.value.items)
                if (hy.ok) setHyg(hy.value)
              } catch { /* ignore */ }
            }, 'health'),
            hintButton(t('advice'), t('adviceHint'), async () => {
              try { const r = await call('api/dsh-ruleset/advise'); if (r.ok) setAdvice(r.value) } catch { /* ignore */ }
            }, 'advice'),
            hintButton(t('baseline'), t('baselineHint'), async () => {
              try {
                const r = await call('api/dsh-ruleset/baseline', { window_hours: rangeH })
                if (r.ok) { setErr(''); call('api/dsh-ruleset/baseline', { action: 'get' }).then((x) => { if (x.ok) setBase(x.value) }); audit(rangeH) } else setErr(t('baselineFail'))
              } catch (e) { setErr(String(e)) }
            }, 'baseline'),
            hintButton(t('backups'), t('backupsHint'), async () => {
              const r = await call('api/dsh-ruleset/backups')
              if (r.ok) { setBackups(r.value.items || []); setShowBackups(!showBackups) }
            }, 'backups'),
            btn(t('auditAgain'), () => audit(rangeH), 'audit', 'primary'),
            btn(t('refresh'), load, 'load', 'outline'),
            h(Tooltip, { label: t('openSettings'), side: 'bottom', portal: true },
              h(Button, {
                variant: 'outline', size: 'sm',
                'aria-label': t('openSettings'),
                'data-plugin-settings-shortcut': true,
                icon: h(IconSettingsOutlineRegular, { size: 16 }),
                onClick: () => {
                  const openSettings = props?.openSettings
                  if (typeof openSettings !== 'function' || openSettings() !== true) setSettingsError(t('settingsUnavailable'))
                  else setSettingsError('')
                },
              })))),

        h('div', {
          id: `ruleset-range-${rangeH}-panel`,
          role: 'tabpanel',
          'aria-labelledby': `ruleset-range-${rangeH}`,
        },
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 } },
            kpis.map(([key, label, color]) =>
              h('div', { key, style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: '12px 14px', background: C.surface } },
                h('div', { style: { fontSize: T.micro, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.muted, fontWeight: 500 } }, label),
                h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 6 } },
                  h('div', { style: { fontSize: T.kpi, fontWeight: 600, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' } }, String(key === 'warn' || key === 'stat' ? (s[key] || 0) : s[key])),
                  h('div', { style: { marginLeft: 'auto', opacity: 0.7 } },
                    series.length > 1 ? h(Spark, { values: series.map((x) => x.summary?.[key] ?? 0), color, w: 56, hgt: 18 }) : null))))),

          h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: '12px 14px', background: C.surface, marginBottom: 14 } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8, gap: 8, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: T.micro, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.muted, fontWeight: 500 } }, t('trendTitle')),
              h('span', { style: { display: 'flex', gap: 6, alignItems: 'center' } },
                h(SegmentedControl, {
                  id: 'ruleset-bucket',
                  value: bucket,
                  label: t('trendGranularity'),
                  options: [
                    { value: 'hour', label: t('unitHour') },
                    { value: 'day', label: t('unitDay') },
                    { value: 'week', label: t('unitWeek') },
                  ],
                  onChange: setBucket,
                }),
                h('span', { style: { marginLeft: 4, color: C.muted } },
                  series.length > 1 ? t('pointsCount', { count: series.length }) : t('trendNeedMore')))),
            h('div', {
              id: `ruleset-bucket-${bucket}-panel`,
              role: 'tabpanel',
              'aria-labelledby': `ruleset-bucket-${bucket}`,
            }, series.length > 1 ? h(TrendChart, { series, color: C.violation })
              : h('div', { style: { height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: C.muted } }, t('trendEmpty')))),

          showBackups ? h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: C.surface } },
            h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6, flexWrap: 'wrap' } },
              h('strong', { style: { fontSize: 12 } }, t('backupsTitle')),
              h('span', { style: { fontSize: 10, color: C.muted } }, t('backupsSummary', { count: backups.length })),
              h('div', { style: { marginLeft: 'auto', display: 'flex', gap: 6 } },
                h(Button, {
                  variant: 'outline', size: 'sm',
                  onClick: async () => { const r = await call('api/dsh-ruleset/backup', { action: 'manual' }); if (r.ok) { const b = await call('api/dsh-ruleset/backups'); if (b.ok) setBackups(b.value.items || []) } },
                  style: { fontSize: 10, height: 24, padding: '0 8px' },
                }, t('backupNow')),
                h(Button, {
                  variant: 'outline', size: 'sm',
                  onClick: async () => { const r = await call('api/dsh-ruleset/export'); if (r.ok) setErr(t('exportSuccess', { dir: r.value.dir })) },
                  style: { fontSize: 10, height: 24, padding: '0 8px' },
                }, t('exportPolicy')))),
            backups.length === 0 ? h('div', { style: { fontSize: 11, color: C.muted } }, t('backupsEmpty')) :
              backups.slice(0, 8).map((b) => h('div', { key: b.file, style: { display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 10.5, padding: '3px 0', borderTop: `1px dashed ${C.line}` } },
                h('span', { style: { color: C.muted } }, new Date(b.ts.replace(/-/g, ':')).toLocaleString?.() || b.ts),
                h('span', { style: { flex: 1 } }, b.action),
                h(Button, {
                  variant: 'outline', size: 'sm',
                  onClick: async () => {
                    const r = await call('api/dsh-ruleset/restore', { file: b.file })
                    if (r.ok) { setErr(t('restoreSuccess', { file: b.file })); audit(rangeH) } else setErr(r.error?.message || t('restoreFail'))
                  },
                  style: { fontSize: 10, height: 24, padding: '0 8px' },
                }, t('restoreOne'))))) : null,
          data?.loadError ? h('div', { style: { border: `1px solid ${C.violation}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: mix(C.violation, 6), fontSize: 11, color: C.violation } },
            h('div', { style: { fontWeight: 600 } }, t('loadErrorTitle')),
            h('div', { style: { marginTop: 4, opacity: 0.9 } }, `${data.loadError.file || ''}`),
            h('div', { style: { marginTop: 2, fontFamily: 'ui-monospace, monospace', fontSize: 10 } }, String(data.loadError.message || '').slice(0, 300)),
            h('div', { style: { marginTop: 4, color: C.muted } }, t('loadErrorHint'))) : null,
          err ? h('div', { style: { color: C.violation, marginBottom: 10, fontSize: 12 } }, err) : null,
          settingsError ? h('div', { role: 'status', style: { color: C.violation, marginBottom: 10, fontSize: 12 } }, settingsError) : null,
          advice ? h(AdviceBlock, { advice, onApplied: async () => { const r = await call('api/dsh-ruleset/advise'); if (r.ok) setAdvice(r.value); audit(rangeH) }, onError: (m) => setErr(m) }) : null,
          sugg && sugg.length ? h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: C.surface } },
            h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } }, t('healthTitle', { count: sugg.length })),
            hyg ? h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 8 } },
              [
                [t('healthEvidence'), `${hyg.evidence?.ok ?? '-'} / ${hyg.evidence?.weak ?? '-'} / ${hyg.evidence?.none ?? '-'}`],
                [t('healthCoverage'), t('healthCoverageValue', {
                  pct: Math.round((hyg.coverage?.rate || 0) * 100),
                  withBind: hyg.coverage?.byTier?.redline?.withBind ?? 0,
                  total: hyg.coverage?.byTier?.redline?.total ?? 0,
                })],
                [t('healthJudgeRate'), `${Math.round((data?.summary?.judgeRate || 0) * 100)}%`],
              ].map(([label, val]) => h('div', { key: label, style: { border: `1px solid ${C.line}`, borderRadius: 8, padding: '6px 8px', background: C.surfaceHover } },
                h('div', { style: { fontSize: 9, color: C.muted } }, label),
                h('div', { style: { fontSize: 13, fontWeight: 600 } }, val)))) : null,
            hyg ? h('div', { style: { fontSize: 10, color: C.muted, marginBottom: 6 } },
              t('healthStats', {
                total: hyg.total, tokens: hyg.estimatedTokens, dupes: hyg.dupes.length,
                conflicts: (hyg.conflicts || []).length, noBind: hyg.noBind.length,
              }) + (hyg.cost[0] ? t('healthLongest', { id: hyg.cost[0].id, chars: hyg.cost[0].chars }) : '')) : null,
            (hyg?.conflicts || []).map((c, i) => h('div', { key: 'c' + i, style: { display: 'flex', gap: 8, alignItems: 'baseline', padding: '3px 0', color: C.violation, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: 10, padding: '0 6px', borderRadius: 999, border: `1px solid ${C.violation}` } }, t('conflictTag')),
              h('span', { style: { fontSize: 11 } }, `${c.a} ↔ ${c.b}`),
              h('span', { style: { fontSize: 10, color: C.muted } }, c.reason))),
            sugg.map((x) => h('div', { key: x.id, style: { display: 'flex', gap: 8, alignItems: 'baseline', padding: '3px 0', flexWrap: 'wrap' } },
              h('span', { style: { flex: '0 0 auto', fontSize: 11 } }, x.title || x.id),
              h('span', { style: { flex: 1, fontSize: 10, color: C.muted } },
                x.suggestion ? t('suggestionType', { type: x.suggestion.type }) : t('notMechanizable', { classification: x.classification })),
              x.suggestion ? h(Button, {
                variant: 'outline', size: 'sm',
                onClick: async () => {
                  const res = await call('api/dsh-ruleset/update-rule', { id: x.id, binds: [x.suggestion] })
                  if (res.ok) { setSugg((v) => (v || []).filter((y) => y.id !== x.id)); audit() }
                },
                style: { fontSize: 10, height: 22, padding: '0 8px' },
              }, t('use')) : null))) : null,

          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(240px, 1fr))', gap: 12, alignItems: 'start' } },
            [['redline', t('tierRedline'), C.violation], ['hard', t('tierHard'), C.warn], ['soft', t('tierSoft'), C.stat]].map(([tier, label, color]) => {
              const list = rows.filter((r) => (r.tier || 'hard') === tier)
              return h('section', {
                key: tier,
                onDragOver: (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' },
                onDrop: async (e) => {
                  e.preventDefault()
                  const id = e.dataTransfer.getData('text/plain')
                  if (!id) return
                  const row = rows.find((r) => r.id === id)
                  if (!row || (row.tier || 'hard') === tier) return
                  const res = await call('api/dsh-ruleset/set-tier', { id, tier })
                  if (res.ok) setData((d) => d ? { ...d, rows: d.rows.map((r) => r.id === id ? { ...r, tier } : r) } : d)
                  else setErr(res.error?.message || t('setTierFail'))
                },
                style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, background: C.surface },
              },
                h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 } },
                  h('span', { style: { width: 8, height: 8, borderRadius: 4, background: color } }),
                  h('strong', { style: { fontSize: T.body } }, label),
                  h('span', { style: { fontSize: T.micro, color: C.muted } }, t('rulesCount', { count: list.length }))),
                h('div', { style: { display: 'grid', gap: 8 } },
                  list.map((r) => h(Card, {
                    key: r.id, row: r, series, windowHours: data?.windowHours || rangeH, bucket, findings: data?.findings || [],
                    model: (judge?.results || []).find((x) => x.id === r.id) || null,
                    open: Boolean(open[r.id]), pending: pending === r.id,
                    onEdit: (row) => setEditing(row),
                    onToggle: () => setOpen((o) => ({ ...o, [r.id]: !o[r.id] })),
                    onTriage: triage,
                    onRemove: removeRow,
                  })),
                  h(AddCard, { key: '__add_' + tier, preds, tier, onDone: () => { audit() } })))
            })),
          h('div', { style: { marginTop: 12, fontSize: 10, color: C.muted } },
            data?.facts ? t('factsLine', data.facts) : '')),
      )
    }

    class Boundary extends React.Component {
      constructor(props) { super(props); this.state = { err: null } }
      static getDerivedStateFromError(err) { return { err } }
      componentDidCatch(err) { try { console.error('[ruleset] panel crashed', err) } catch { /* ignore */ } }
      render() {
        if (this.state.err) {
          return h('div', { style: { padding: 16, fontFamily: 'ui-monospace, monospace', fontSize: 12, color: C.violation, background: C.canvas, height: '100%', overflow: 'auto' } },
            h('div', { style: { fontWeight: 600, marginBottom: 8 } }, t('boundaryTitle')),
            h('pre', { style: { whiteSpace: 'pre-wrap' } }, String(this.state.err && (this.state.err.stack || this.state.err.message) || this.state.err)),
            h(Button, { variant: 'outline', size: 'sm', onClick: () => this.setState({ err: null }), style: { marginTop: 8 } }, t('retry')))
        }
        return this.props.children
      }
    }
    const SafePanel = (props) => h(Boundary, null, h(Panel, props))

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        try { remoteCommands = ctx.remote?.commands || null } catch { /* ignore */ }
        t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { en, pt, es, zh }), 'dsh-ruleset: dictionaries')
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 30, locale: NS, label: () => t('panel') }, PanelIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
          inject: () => ({ t, openSettings: () => openPluginSettings(ctx, PACKAGE_NAME) }),
        }, SafePanel))
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config', key: PACKAGE_NAME, locale: NS, inject: () => ({ t }),
        }, (props) => h(SettingsPage, { ...(props ?? {}), ctx })))
      },
    }
  },
})
