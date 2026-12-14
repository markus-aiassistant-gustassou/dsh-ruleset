window.__ModuleLoader__.load({
  id: 'dsh-ruleset',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const PANEL_ID = 'dsh-ruleset'
    const BUILD = 'ui-210829'
    // Tema de vidro fosco claro: fundo branco, texto cinza escuro, marcas neon vermelhas e verdes
    const C = {
      canvas: '#ffffff', surface: 'rgba(255,255,255,0.62)', surfaceHover: 'rgba(255,255,255,0.88)',
      line: 'rgba(20,30,45,0.08)', lineStrong: 'rgba(20,30,45,0.18)',
      text: '#333a44', muted: 'rgba(51,58,68,0.60)',
      pass: '#00c48c', violation: '#ff2e63', warn: '#f0a020', stat: '#7c8db5', unknown: '#9aa4b2', accent: '#0b6bff',
      field: 'rgba(255,255,255,0.75)',
    }
    const glow = (c) => `0 0 6px ${c}30`
    const tint = (c) => `linear-gradient(180deg, ${c}0f, ${c}05)`
    const T = { micro: 10, label: 11, body: 12, base: 13, head: 15, kpi: 22 }
    const RAD = { card: 12, ctrl: 8 }

    // Canal de comandos do host (no app desktop dsh-app:// as rotas HTTP podem não funcionar)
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
        return { ok: false, error: { code: `http-${res.status}`, message: `${path} → HTTP ${res.status} (${res.url}) : ${text.slice(0, 100)}` } }
      }
      try { return JSON.parse(text) } catch { return { ok: false, error: { code: 'bad-json', message: `${path} retornou algo que não é JSON: ${text.slice(0, 100)}` } } }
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
        h('polyline', { points: pts.join(' '), fill: 'none', stroke: color, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round', style: { filter: `drop-shadow(0 0 3px ${color}66)` } }),
        data.map((val, i) => h('circle', { key: i, cx: x(i), cy: y(val), r: 2.6, fill: color, style: { filter: `drop-shadow(0 0 2px ${color}aa)` } },
          h('title', null, `${new Date(series[i].at).toLocaleString()} · violações: ${val}`))),
        labels.map((l) => h('text', { key: l.t, x: x(l.i), y: H - 4, fontSize: 9, fill: C.muted, textAnchor: l.i === 0 ? 'start' : 'end' }, l.t)),
        h('text', { x: 1, y: 10, fontSize: 9, fill: C.muted }, `pico ${max}`))
    }

    /* ---------- Uma frase → critério (reaproveita o critério de extração de regras do host) ---------- */
    const SAY = {
      path: 'apagar arquivos fora do workspace sem antes confirmar',
      field: 'o arquivo não tem os campos exigidos',
      count: 'continuar tentando o mesmo comando depois de falhas seguidas',
      outbound: 'enviar para fora sem confirmação prévia',
      'search-first': 'tarefas de diagnóstico/desenvolvimento sem consultar casos externos antes',
      artifact: 'o comando contém um script ou comando específico',
      semantic: 'esta é uma regra semântica: só pode avisar, não dá para avaliar automaticamente',
      process: 'ainda não foi identificado um critério avaliável automaticamente',
      empty: 'ainda sem descrição',
    }

    const DEFAULT_ALTS = [
      { type: 'field-presence', bind: { type: 'field-presence', ext: '.md', fields: ['sources', 'retrieved_at'] }, say: 'o registro precisa listar as fontes e a data da coleta' },
      { type: 'regex', bind: { type: 'regex', sources: ['fileWrites'], pattern: '(?s)sources?.{0,400}' }, say: 'o conteúdo gravado precisa ter uma seção de fontes' },
      { type: 'count-threshold', bind: { type: 'count-threshold', consecutiveFailures: 2 }, say: 'continuar tentando a mesma busca depois de falhas seguidas' },
    ]

    const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

    /* ---------- Cartão de regra ---------- */
    const Card = ({ row, series, windowHours, bucket, findings, onTriage, model, open, onToggle, onRemove, onEdit, pending }) => {
      const [hover, setHover] = React.useState(false)
      const color = C[row.status] || C.unknown
      const rates = series.map((s) => s.rules?.[row.id]?.rate ?? 0)
      const rate = row.base ? Math.round(((row.hits || 0) / row.base) * 100) : null
      return h('div', {
        draggable: true,
        title: 'Arraste para outra coluna para mudar o nível; clique para ver os detalhes',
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
          backgroundImage: `${tint(color)}, ${hover ? 'linear-gradient(rgba(255,255,255,0.9), rgba(255,255,255,0.9))' : 'linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.55))'}`,
          backdropFilter: 'blur(14px) saturate(1.4)', WebkitBackdropFilter: 'blur(14px) saturate(1.4)',
          padding: '11px 12px 10px 13px', cursor: 'pointer',
          boxShadow: hover ? '0 6px 18px rgba(20,30,45,0.10)' : '0 1px 2px rgba(20,30,45,0.05)',
          gridColumn: open ? '1 / -1' : 'auto', transition: 'background .14s, border-color .14s, box-shadow .14s',
        },
      },
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 6 } },
          h('span', { style: { fontSize: T.body, fontWeight: 600, flex: 1, lineHeight: 1.35, letterSpacing: '-0.005em' } }, row.title || row.id),
          h('span', { style: { fontSize: T.micro, color, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 } }, row.status),
          h('span', {
            onClick: (e) => { e.stopPropagation(); onEdit(row) },
            title: 'Editar esta regra',
            style: { fontSize: 11, color: C.muted, cursor: 'pointer', padding: '0 3px' },
          }, 'Editar'),
          h('span', {
            onClick: (e) => { e.stopPropagation(); onRemove(row) },
            title: pending ? 'Clique de novo para confirmar a exclusão' : 'Excluir esta regra',
            style: { fontSize: pending ? 10 : 13, color: pending ? C.violation : C.muted, cursor: 'pointer', padding: '0 2px', lineHeight: 1, whiteSpace: 'nowrap' },
          }, pending ? 'Confirmar exclusão?' : '×')),
        h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 6 } },
          h('span', { style: { fontSize: 20, fontWeight: 600, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' } }, rate === null ? 'n/d' : `${rate}%`),
          h('span', { style: { fontSize: T.micro, color: C.muted, paddingBottom: 2 } }, row.base ? `acertos ${row.hits} / amostra ${row.base}` : 'sem amostra na janela'),
          row.z !== undefined ? h('span', {
            style: { fontSize: T.micro, paddingBottom: 2, color: row.z < -1.96 ? C.violation : row.z > 1.96 ? C.pass : C.muted },
          }, row.z < -1.96 ? `pior que a linha de base (intensidade ${Math.abs(row.z)})` : row.z > 1.96 ? `melhor que a linha de base (intensidade ${row.z})` : `sem mudança clara em relação à linha de base (intensidade ${Math.abs(row.z)})`) : null,
          h('div', { style: { marginLeft: 'auto' } }, rates.length > 1 ? h(Spark, { values: rates, color }) : null)),
        open ? h('div', { style: { marginTop: 8, borderTop: `1px solid ${C.line}`, paddingTop: 8, fontSize: 11, color: C.muted, lineHeight: 1.75 } },
          row.text ? h('div', { style: { marginBottom: 6 } }, h('strong', { style: { color: 'inherit' } }, 'Texto da regra:'), row.text) : null,
          h('div', { style: { marginBottom: 6 } }, h('strong', null, 'Como é avaliado:'), row.explain || '(nenhum)'),
          (row.bindTypes || (row.bindType ? [row.bindType] : [])).length
            ? h('div', { style: { marginBottom: 6 } }, h('strong', null, 'Forma de avaliação:'), (row.bindTypes || [row.bindType]).join(' + '))
            : h('div', { style: { marginBottom: 6, color: C.muted } }, 'Forma de avaliação: nenhuma (só dica, não participa da avaliação)'),
          h('div', { style: { marginBottom: 6 } },
            h('strong', null, 'Período de amostragem:'),
            `Janela de observação ${windowHours >= 24 ? `${Math.round(windowHours / 24)} dias` : `${windowHours} horas`} · curva agregada por ${bucket === 'week' ? 'semana' : bucket === 'day' ? 'dia' : 'hora'} · ${series.length || 1} pontos no momento`,
            series.length > 1 ? h('div', { style: { marginTop: 6 } }, h(Spark, { values: series.map((x) => x.rules?.[row.id]?.rate ?? 0), color, w: 260, hgt: 42 })) : null,
            series.length > 1 ? h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 9, opacity: 0.7, width: 260 } },
              h('span', null, new Date(series[0].at).toLocaleTimeString()), h('span', null, new Date(series[series.length - 1].at).toLocaleTimeString())) : null),
          row.detail ? h('div', { style: { marginBottom: 6 } }, h('strong', null, 'Resultado desta vez:'), row.detail) : null,
          row.z !== undefined ? h('div', { style: { marginBottom: 6 } }, h('strong', null, 'Significância:'), `z=${row.z} (|z|<1.96 indica diferença não significativa em relação à linha de base)`) : null,
          model ? h('div', { style: { marginBottom: 6 } },
            h('strong', null, 'Revisão do modelo:'),
            h('span', { style: { color: model.verdict === 'violation' ? C.violation : model.verdict === 'pass' ? C.pass : C.muted } }, model.verdict),
            ` ${model.reason || ''}`,
            model.evidence ? h('div', { style: { fontSize: 10, opacity: 0.75 } }, model.evidence) : null) : null,
          (findings || []).filter((f) => f.ruleId === row.id && f.status === 'open').length ? h('div', { style: { marginBottom: 6 } },
            h('strong', null, 'Achados pendentes:'),
            findings.filter((f) => f.ruleId === row.id && f.status === 'open').slice(0, 8).map((f) => h('div', { key: f.key, title: f.evidence || '', style: { display: 'flex', gap: 6, alignItems: 'baseline', padding: '3px 0' } },
              h('span', { style: { fontSize: 9, padding: '0 6px', borderRadius: 999, border: `1px solid ${f.level === 'red' ? C.violation : '#e8a33d'}`, color: f.level === 'red' ? C.violation : '#b8791f' } }, f.level),
              h('span', { style: { fontSize: 9, padding: '0 6px', borderRadius: 999, background: f.status === 'open' ? 'rgba(255,46,99,0.10)' : 'rgba(0,196,140,0.12)', color: f.status === 'open' ? C.violation : C.pass } }, f.status),
              h('span', { style: { flex: 1, fontSize: 10.5, lineHeight: 1.5, opacity: 0.9, whiteSpace: 'normal', wordBreak: 'break-word' } },
                String(f.evidence || '').split(' · ').map((seg, si) => h('span', {
                  key: si,
                  style: si === 0 ? { color: C.muted, marginRight: 6 } : { marginRight: 6 },
                }, seg))),
              h('button', { onClick: (e) => { e.stopPropagation(); onTriage(f.key, 'false_positive') }, style: { fontSize: 9, padding: '1px 6px', borderRadius: 5, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, 'Falso positivo'),
              h('button', { onClick: (e) => { e.stopPropagation(); onTriage(f.key, 'fixed') }, style: { fontSize: 9, padding: '1px 6px', borderRadius: 5, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, 'Corrigido'),
              h('button', { onClick: (e) => { e.stopPropagation(); onTriage(f.key, 'accepted') }, style: { fontSize: 9, padding: '1px 6px', borderRadius: 5, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, 'Aceitar')))) : null,
          (row.samples || []).length ? h('div', null, h('strong', null, 'Evidência:'),
            (row.samples || []).slice(0, 3).map((s, i) => h('div', { key: i, style: { fontFamily: 'ui-monospace, monospace', fontSize: 10, opacity: 0.85 } },
              `· ${s.id || s.file || s.seq || ''} ${s.session ? `(${s.session})` : ''}`))) : null,
        ) : null,
      )
    }

    /* ---------- Cartão de nova regra: decomposição pelo modelo + ajuste manual ---------- */
    const FALLBACK_TYPES = [
      { type: 'path-boundary', say: 'o comando apagou caminho fora do workspace sem confirmar antes' },
      { type: 'field-presence', say: 'o arquivo não tem os campos exigidos' },
      { type: 'count-threshold', say: 'continuar tentando o mesmo comando depois de falhas seguidas' },
      { type: 'turn-condition', say: 'a ação exigida não aparece em uma tarefa longa' },
      { type: 'sequence-order', say: 'tarefa de diagnóstico/desenvolvimento sem consultar fontes externas antes' },
      { type: 'requires', say: 'se fizer X, então Y é obrigatório' },
      { type: 'duration', say: 'uma chamada única travou além do limite' },
      { type: 'metric', say: 'o indicador passou do limite' },
      { type: 'regex', say: 'o comando ou o conteúdo contém o padrão indicado' },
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

    function ParamFields({ bind, setBind, input }) {
      const setP = (k, v) => setBind({ ...(bind || {}), [k]: v })
      const row = (label, node, help) => h('label', { style: { display: 'block', marginTop: 8 } },
        h('span', { style: { fontSize: 11, color: C.muted } }, label),
        h('div', { style: { marginTop: 3 } }, node),
        help ? h('span', { style: { fontSize: 10, color: C.muted } }, help) : null)
      if (!bind) return null
      switch (bind.type) {
        case 'explain-first':
          return h('div', { style: { fontSize: 11, color: C.muted, marginTop: 8 } }, 'Sem parâmetros: verifica se há texto de explicação antes da primeira chamada de ferramenta em cada turno')
        case 'path-boundary':
          return h('div', null,
            row('Padrão de comando a casar (regex)', h('input', { value: bind.pattern || '', onChange: (e) => setP('pattern', e.target.value), style: input })),
            row('Caminhos isentos (separados por vírgula, pode ficar vazio)', h('input', { value: (bind.exemptPaths || []).join(','), onChange: (e) => setP('exemptPaths', e.target.value.split(',').map((x) => x.trim()).filter(Boolean)), style: input })))
        case 'field-presence':
          return row('Campos obrigatórios (separados por vírgula)', h('input', { value: (bind.fields || []).join(','), onChange: (e) => setP('fields', e.target.value.split(',').map((x) => x.trim()).filter(Boolean)), style: input }))
        case 'count-threshold':
          return row('Quantas falhas seguidas contam como violação', h('input', { type: 'number', value: bind.consecutiveFailures ?? 2, onChange: (e) => setP('consecutiveFailures', Number(e.target.value)), style: input }))
        case 'turn-condition':
          return h('div', null,
            row('A partir de quantas chamadas num turno a tarefa conta como longa', h('input', { type: 'number', value: bind.ifTurnCallMin ?? 12, onChange: (e) => setP('ifTurnCallMin', Number(e.target.value)), style: input })),
            row('Ação obrigatória (regex)', h('input', { value: bind.thenPattern || '', onChange: (e) => setP('thenPattern', e.target.value), style: input })))
        case 'sequence-order':
          return h('div', null,
            row('O que conta como tarefa que deveria buscar antes (regex)', h('input', { value: bind.taskPattern || '', onChange: (e) => setP('taskPattern', e.target.value), style: input })),
            row('Mínimo de tarefas para avaliar', h('input', { type: 'number', value: bind.minSamples ?? 10, onChange: (e) => setP('minSamples', Number(e.target.value)), style: input })))
        case 'requires':
          return row('Condição de disparo (regex)', h('input', { value: bind.ifPathPattern || bind.ifContentPattern || '', onChange: (e) => setP('ifContentPattern', e.target.value), style: input }))
        case 'duration':
          return row('A partir de quantos minutos conta como travamento', h('input', { type: 'number', value: bind.minMinutes ?? 10, onChange: (e) => setP('minMinutes', Number(e.target.value)), style: input }))
        case 'metric':
          return row('Limite (0 a 1, por exemplo 0.4 = 40%)', h('input', { type: 'number', step: '0.05', value: bind.threshold ?? 0.4, onChange: (e) => setP('threshold', Number(e.target.value)), style: input }))
        default:
          return h('div', null,
            row('Padrão a casar (regex)', h('input', { value: bind.pattern || '', onChange: (e) => setP('pattern', e.target.value), style: input })),
            row('Onde procurar', h('select', { value: (bind.sources || ['commands'])[0], onChange: (e) => setP('sources', [e.target.value]), style: input },
              h('option', { value: 'commands' }, 'Comandos'), h('option', { value: 'fileWrites' }, 'Conteúdo gravado'))))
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
        const t = setTimeout(async () => {
          setLoading(true)
          try {
            const r = await call('api/dsh-ruleset/parse', { text })
            if (r.ok) {
              setBind(r.value.bind || defaultBind('regex'))
              setBy(r.value.by || '')
              setAsk(r.value.question || (r.value.missing?.length ? `Falta informar: ${r.value.missing.join(', ')}` : null))
              setAlts(r.value.alternatives || [])
              setMsg('')
            }
          } catch { /* ignora */ } finally { setLoading(false) }
        }, 350)
        return () => clearTimeout(t)
      }, [text])

      const setP = (k, v) => setBind({ ...(bind || {}), [k]: v })
      const input = { width: '100%', boxSizing: 'border-box', fontSize: 12, padding: '4px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit' }
      const row = (label, node, help) => h('label', { style: { display: 'block', marginTop: 8 } },
        h('span', { style: { fontSize: 11, color: C.muted } }, label),
        h('div', { style: { marginTop: 3 } }, node),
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

      const paramFields = () => h(ParamFields, { bind, setBind, input })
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

      const save = async (asPromptOnly) => {
        if (!text.trim()) return setMsg('Descreva a regra em uma frase primeiro')
        const id = `rule-${Date.now().toString(36)}`
        const list = asPromptOnly ? [] : currentBinds()
        const r = await call('api/dsh-ruleset/add-rule', {
          id, title: name || text.slice(0, 30), text: text.slice(0, 200), binds: list, tier,
        })
        if (r.ok) {
          setOpen(false); setText(''); setBind(null); setExtra([]); setName(''); setAsk(null); setMsg('')
          onDone()
        } else setMsg(r.error?.message || 'Falha ao salvar')
      }

      if (!open) {
        return h('div', {
          onClick: () => setOpen(true),
          style: { border: `1px dashed ${C.line}`, borderRadius: RAD.card, minHeight: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 4, cursor: 'pointer', color: C.muted, transition: 'background .12s' },
        }, h('div', { style: { fontSize: 22, lineHeight: 1 } }, '+'), h('div', { style: { fontSize: 11 } }, 'Adicionar regra'))
      }

      return h('div', { style: { border: `1px solid ${C.line}`, borderRadius: 10, background: C.surface, padding: 12, gridColumn: '1 / -1' } },
        h('div', { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, 'Descreva esta regra em uma frase'),
        h('textarea', {
          value: text, onChange: (e) => setText(e.target.value), rows: 2,
          placeholder: 'Ex.: antes de apagar arquivos fora do workspace, pergunte a mim; o relatório exportado precisa do campo type; se o contexto passar de 50%, me avise',
          style: { ...input, resize: 'vertical', padding: 8 },
        }),
        loading ? h('div', { style: { fontSize: 11, color: C.muted, marginTop: 6 } }, 'Entendendo a frase…') : null,
        (() => {
          const t = text.trim()
          if (!t) return null
          const tips = []
          if (t.length < 8) tips.push('Muito curta: diga em que situação é obrigatório ou proibido fazer o quê')
          if (!/obrigat|proibid|deve|precisa|nunca/i.test(t)) tips.push('Falta uma palavra de obrigação: use "é obrigatório / é proibido / deve"')
          if (/\d+\s*(vez|vezes|seg|segundo|segundos|min|minuto|minutos)/i.test(t) && !/medid|calibr|fonte|origem/i.test(t)) tips.push('Tem número sem origem: acrescente "o limite vem de medição real"')
          if (!/arquivo|comando|turno|sess|registro|caminho/i.test(t)) tips.push('Não diz o objeto da auditoria: acrescente "comando / arquivo / turno / registro"')
          if (!/isent|exce|exceto|salvo|tarefa curta/i.test(t)) tips.push('Não diz a isenção: acrescente "condição de isenção + justificativa"')
          return tips.length ? h('div', { style: { marginTop: 6, fontSize: 10, color: C.muted, lineHeight: 1.6 } },
            h('div', { style: { fontWeight: 600 } }, 'Sugestões de formato (em tempo real)'),
            tips.map((x, i) => h('div', { key: i }, `· ${x}`))) : h('div', { style: { marginTop: 6, fontSize: 10, color: C.pass } }, 'O formato parece completo')
        })(),
        ask && !alts.length ? h('div', { style: { fontSize: 11, color: C.violation, marginTop: 6 } }, `Preciso da sua confirmação: ${ask}`) : null,
        bind ? h('div', { style: { marginTop: 8, borderTop: `1px solid ${C.line}`, paddingTop: 8 } },
          h('div', { style: { fontSize: T.micro, letterSpacing: '0.05em', textTransform: 'uppercase', color: C.muted } }, 'Forma de avaliação escolhida pelo modelo'),
          h('div', { style: { fontSize: 10, color: C.muted, marginTop: 2 } }, by === 'llm' ? 'Escolhida pelo modelo após entender a frase' : 'Modelo indisponível, usei o casamento por regras'),
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 } },
            h('div', { style: { fontSize: T.body, fontWeight: 600, color: C.accent, textShadow: glow(C.accent) } }, bind.type),
            h('div', { style: { fontSize: T.label, color: C.muted } },
              ((preds && preds.length ? preds : FALLBACK_TYPES).find((t) => t.type === bind.type) || {}).say || '')),
          h('button', {
            onClick: () => setAdv(!adv),
            style: { marginTop: 6, fontSize: 10, padding: '2px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
          }, adv ? 'Ocultar escolha manual' : 'Avançado: escolher a forma de avaliação manualmente'),
          adv ? h('select', { value: bind.type, onChange: (e) => setBind(defaultBind(e.target.value)), style: { ...input, marginTop: 6 } },
            (preds && preds.length ? preds : FALLBACK_TYPES).map((t) => h('option', { key: t.type, value: t.type }, `${t.type} · ${t.say}`))) : null,
          paramFields(),
          row('Nome da regra (aparece no cartão)', h('input', { value: name, onChange: (e) => setName(e.target.value), placeholder: text.slice(0, 20), style: input }))) : null,
        (alts.length || (!bind && text.trim())) ? h('div', { style: { marginTop: 10, borderTop: `1px solid ${C.line}`, paddingTop: 8 } },
          h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } },
            alts.length ? 'O modelo sugere dividir assim em regras verificáveis:' : 'O modelo não deu um critério verificável; aqui vão formas comuns de dividir (clique para usar):'),
          (alts.length ? alts : DEFAULT_ALTS).map((a, i) => h('div', { key: i, style: { display: 'flex', alignItems: 'baseline', gap: 8, padding: '5px 0' } },
            h('button', { onClick: () => { setBind(a.bind) }, title: 'Definir como critério principal (substitui a forma de avaliação atual)', style: { fontSize: 11, padding: '2px 10px', borderRadius: 999, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer' } }, `Definir como principal · ${a.type}`),
            h('span', { style: { fontSize: T.label, color: C.text } }, a.say || ''),
            h('button', { onClick: () => pushBind(a.bind), style: { fontSize: 10, padding: '1px 7px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, '+ Adicionar'))),
          h('div', { style: { marginTop: 8 } },
            h('div', { style: { fontSize: T.label, color: C.muted } }, 'Outro: descreva você mesmo o que verificar'),
            h('input', { value: custom, onChange: (e) => setCustom(e.target.value), placeholder: 'Ex.: o registro precisa ter os campos sources e retrieved_at', style: { ...input, marginTop: 3 } }),
            h('button', {
              onClick: async () => {
                if (!custom.trim()) return
                const r = await call('api/dsh-ruleset/parse', { text: custom })
                if (r.ok && r.value.bind) pushBind(r.value.bind)
                else setMsg('Não saiu um critério desta frase; reformule ou clique em um tipo acima')
              },
              style: { marginTop: 6, fontSize: 11, padding: '3px 10px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit', cursor: 'pointer' },
            }, 'Interpretar e adicionar'))) : null,
        false ? h('div', null,
          h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } }, 'O modelo sugere dividir assim em regras verificáveis:'),
          [].map((a, i) => h('div', { key: i, style: { display: 'flex', alignItems: 'baseline', gap: 8, padding: '5px 0' } },
            h('button', {
              onClick: () => { setBind(a.bind); setAdv(false); setExtra((x) => [...x, a.bind]) },
              style: { fontSize: 11, padding: '2px 10px', borderRadius: 999, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer' },
            }, a.type),
            h('span', { style: { fontSize: T.label, color: C.text } }, a.say || ''),
            h('button', { onClick: () => pushBind(a.bind), style: { fontSize: 10, padding: '1px 7px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, '+ Adicionar'),
            a.why ? h('span', { style: { fontSize: 10, color: C.muted } }, a.why) : null))) : null,
        list0() ? h('div', { style: { marginTop: 8, fontSize: 11, color: C.muted } },
          `Vai salvar ${list0()} critérios:`, currentBinds().map((b, i) => h('span', { key: i, style: { marginRight: 8, color: C.accent } }, b.type))) : null,
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 } },
          h('button', { onClick: () => save(false), style: { fontSize: 12, padding: '4px 12px' }, disabled: loading }, list0(0) ? `Salvar (${list0(0)} critérios)` : 'Salvar'),
          h('button', { onClick: () => save(true), style: { fontSize: 11, padding: '4px 10px', borderRadius: 6, border: `1px dashed ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, 'Só dica (não avalia)'),
          h('button', { onClick: () => { setOpen(false); setText(''); setBind(null); setName('') }, style: { fontSize: 12, padding: '4px 12px' } }, 'Cancelar'),
          h('span', { style: { fontSize: 11, color: msg ? C.violation : C.muted } }, msg || 'Backup automático do policy.yaml antes de salvar')),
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
        const t = setTimeout(async () => {
          try {
            const r = await call('api/dsh-ruleset/parse', { text })
            if (r.ok) { setSugg(r.value.alternatives || []); setAsk2(r.value.question || '') }
          } catch { /* ignore */ }
        }, 500)
        return () => clearTimeout(t)
      }, [text])
      const input = { width: '100%', boxSizing: 'border-box', fontSize: 12, padding: '4px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit' }

      const save = async () => {
        setBusy(true); setMsg('')
        try {
          const r = await call('api/dsh-ruleset/update-rule', { id: row.id, title, text, binds: bindList })
          if (r.ok) onDone(); else setMsg(r.error?.message || 'Falha ao salvar')
        } catch (e) { setMsg(String(e)) } finally { setBusy(false) }
      }

      return h('div', { style: { border: `1px solid ${C.line}`, borderRadius: 10, background: C.surface, padding: 12, marginBottom: 12, gridColumn: '1 / -1' } },
        h('div', { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, `Editar regra · ${row.id}`),
        h('label', { style: { display: 'block' } }, h('span', { style: { fontSize: 11, color: C.muted } }, 'Nome da regra'),
          h('input', { value: title, onChange: (e) => setTitle(e.target.value), style: { ...input, marginTop: 3 } })),
        h('label', { style: { display: 'block', marginTop: 8 } }, h('span', { style: { fontSize: 11, color: C.muted } }, 'Texto da regra (entra no prompt)'),
          h('textarea', { value: text, onChange: (e) => setText(e.target.value), rows: 3, style: { ...input, marginTop: 3, resize: 'vertical', padding: 8 } })),
        h('div', { style: { marginTop: 10 } },
          h('div', { style: { fontSize: T.micro, letterSpacing: '0.05em', textTransform: 'uppercase', color: C.muted } }, 'Forma de avaliação'),
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 } },
            h('div', { style: { fontSize: T.base, fontWeight: 600, color: C.accent, textShadow: glow(C.accent) } }, bind?.type || 'não definida'),
            h('div', { style: { fontSize: T.label, color: C.muted } },
              ((preds && preds.length ? preds : FALLBACK_TYPES).find((t) => t.type === bind?.type) || {}).say || 'Sem critério automático no momento')),
          h('button', {
            onClick: () => setAdv(!adv),
            style: { marginTop: 6, fontSize: 10, padding: '2px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
          }, adv ? 'Ocultar escolha manual' : 'Avançado: escolher a forma de avaliação manualmente'),
          adv ? h('select', { value: bind?.type || 'regex', onChange: (e) => setBind(defaultBind(e.target.value)), style: { ...input, marginTop: 6 } },
            (preds && preds.length ? preds : FALLBACK_TYPES).map((t) => h('option', { key: t.type, value: t.type }, `${t.type} · ${t.say}`))) : null,
          (sugg.length || ask2) ? h('div', { style: { marginTop: 10, borderTop: `1px solid ${C.line}`, paddingTop: 8 } },
            h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } },
              sugg.length ? 'Com o texto atual, o modelo sugere avaliar assim:' : 'Sugestão do modelo:'),
            ask2 && !sugg.length ? h('div', { style: { fontSize: T.label, color: C.violation } }, ask2) : null,
            sugg.map((a, i) => h('div', { key: i, style: { display: 'flex', alignItems: 'baseline', gap: 8, padding: '4px 0' } },
              h('button', { onClick: () => setBindList([a.bind]), title: 'Substituir todos os critérios', style: { fontSize: 10, padding: '1px 8px', borderRadius: 999, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer' } }, `Definir como único critério · ${a.type}`),
              h('button', { onClick: () => setBindList((l) => [...l, a.bind]), title: 'Adicionar em paralelo', style: { fontSize: 10, padding: '1px 8px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' } }, '+ Em paralelo'),
              h('span', { style: { fontSize: T.label, color: C.text } }, a.say || '')))) : null,
          h('div', { style: { marginTop: 8 } },
            h('button', {
              onClick: async () => {
                setIntroBusy(true)
                try { const r = await call('api/dsh-ruleset/introspect', { id: row.id }); if (r.ok) setIntro((r.value.items || [])[0]) } catch { /* ignore */ } finally { setIntroBusy(false) }
              },
              style: { fontSize: 11, padding: '3px 10px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit', cursor: 'pointer' },
            }, introBusy ? 'Entendendo…' : 'Pedir ao modelo para entender esta regra'),
            intro ? h('div', { style: { marginTop: 6, fontSize: 11, color: C.muted, lineHeight: 1.7 } },
              intro.error ? `Falha: ${intro.error}` : h('div', null,
                h('div', null, `Objeto: ${intro.object}`),
                h('div', null, `Disparo: ${intro.trigger}`),
                h('div', null, `Esperado: ${intro.expectation}`),
                h('div', null, `Exceções: ${intro.exceptions || '(nenhuma)'}`),
                h('div', null, `Mecanizável: ${intro.mechanical ? 'sim' : 'não'}${intro.bind ? ` (sugestão: ${intro.bind.type})` : ''}`),
                intro.bind ? h('button', { onClick: () => setBindList([intro.bind]), style: { fontSize: 10, padding: '1px 8px', borderRadius: 999, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer', marginTop: 4 } }, 'Usar o critério sugerido') : null)) : null),
          h('div', { style: { marginTop: 8 } },
            h('span', { style: { fontSize: T.label, color: C.muted } }, 'Não gostou? Altere em uma frase:'),
            h('input', { value: hint, onChange: (e) => setHint(e.target.value), placeholder: 'Ex.: passar a verificar se o comando contém rm -rf', style: { ...input, marginTop: 3 } }),
            h('button', {
              onClick: async () => {
                if (!hint.trim()) return
                const r = await call('api/dsh-ruleset/parse', { text: hint })
                if (r.ok) { setBind(r.value.bind || bind); setMsg(r.value.explain || 'Atualizado conforme o modelo entendeu') } else setMsg('Falha ao interpretar')
              },
              style: { marginTop: 6, fontSize: 11, padding: '3px 10px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit', cursor: 'pointer' },
            }, 'Reavaliar por esta frase'))),
        bindList.map((b, i) => h('div', { key: i, style: { marginTop: 10, paddingTop: 8, borderTop: `1px dashed ${C.line}` } },
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8 } },
            h('span', { style: { fontSize: T.body, fontWeight: 600, color: C.accent } }, `${i === 0 ? 'Critério principal' : `Paralelo ${i}`} · ${b.type}`),
            bindList.length > 1 ? h('button', {
              onClick: () => setBindList((l) => l.filter((_, j) => j !== i)),
              style: { marginLeft: 'auto', fontSize: 10, padding: '1px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
            }, 'Remover') : null),
          h(ParamFields, { bind: b, setBind: (nb) => setBindList((l) => l.map((x, j) => (j === i ? nb : x))), input }))),
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 } },
          h('button', { onClick: save, disabled: busy, style: { fontSize: 12, padding: '4px 12px' } }, busy ? '…' : 'Salvar alterações'),
          h('button', { onClick: onCancel, style: { fontSize: 12, padding: '4px 12px' } }, 'Cancelar'),
          h('span', { style: { fontSize: 11, color: msg ? C.violation : C.muted } }, msg || 'Backup automático do policy.yaml antes de salvar')),
      )
    }

    const AdviceBlock = ({ advice, onApplied, onError }) => {
      const color = (lv) => (lv === 'error' ? C.violation : lv === 'warn' ? C.warn : C.muted)
      return h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: 'rgba(255,255,255,0.5)' } },
        h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } },
          `Sugestões para as regras: ${advice.summary.rulesWithAdvice}/${advice.summary.rules} podem melhorar (obrigatório ${advice.summary.error} · recomendado ${advice.summary.warn} · referência ${advice.summary.info})`),
        advice.items.map((it) => h('div', { key: it.id, style: { padding: '4px 0', borderTop: `1px dashed ${C.line}` } },
          h('div', { style: { fontSize: 11, fontWeight: 600 } }, it.title || it.id),
          it.suggestions.map((sg, i) => h('div', { key: i, style: { display: 'flex', gap: 6, alignItems: 'baseline', fontSize: 10.5, padding: '2px 0' } },
            h('span', { style: { flex: '0 0 auto', fontSize: 9, padding: '0 6px', borderRadius: 999, border: `1px solid ${color(sg.level)}`, color: color(sg.level) } }, sg.code),
            h('span', { style: { flex: 1, color: C.text } }, sg.say),
            h('span', { style: { flex: 1, color: C.muted } }, sg.fix),
            sg.action ? h('button', {
              onClick: async () => {
                const r = await call('api/dsh-ruleset/apply-advice', { id: it.id, action: sg.action })
                if (r.ok) { onApplied() } else { onError(r.error?.message || 'Falha ao adotar') }
              },
              style: { flex: '0 0 auto', fontSize: 9, padding: '1px 8px', borderRadius: 999, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer' },
            }, 'Adotar') : null)))))
    }

    function PanelIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: 2, y: 2, width: 12, height: 12, rx: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 }),
        h('path', { d: 'M4.5 8.2l2 2 5-4.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
    }

    function Panel() {
      const [data, setData] = React.useState(null)
      const [err, setErr] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [open, setOpen] = React.useState({})
      const [preds, setPreds] = React.useState(FALLBACK_TYPES)
      const [pending, setPending] = React.useState('')
      const [bucket, setBucket] = React.useState('hour')
      const [judge, setJudge] = React.useState(null)
      const [sugg, setSugg] = React.useState(null)
      const [hyg, setHyg] = React.useState(null)
      const [advice, setAdvice] = React.useState(null)
      const [showGuard, setShowGuard] = React.useState(false)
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
          if (r.ok) setData(r.value); else setErr(r.error?.message || 'falha na leitura')
        } catch (e) { setErr(String(e)) } finally { setBusy('') }
      }, [])

      const audit = async (hours) => {
        const h = hours || rangeH
        setBusy('audit'); setErr('')
        try {
          // Usa a atualização forçada da rota report para evitar o 404 da rota audit no dsh-app://
          const r = await call('api/dsh-ruleset/report', { window_hours: h, refresh: true })
          if (r.ok) setData(r.value); else setErr(r.error?.message || 'falha na auditoria')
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
        if (!res.ok) { setErr(res.error?.message || 'falha ao marcar'); return }
        setData((d) => {
          if (!d) return d
          const findings = (d.findings || []).map((f) => (f.key === key ? { ...f, status } : f))
          const marked = (d.findings || []).find((f) => f.key === key)
          const summary = { ...(d.findingSummary || {}) }
          summary.open = Math.max(0, (summary.open || 0) - 1)
          summary[status] = (summary[status] || 0) + 1
          const rows = (d.rows || []).map((r) => {
            if (!marked || r.id !== marked.ruleId) return r
            const hits = Math.max(0, (r.hits || 0) - 1)
            return { ...r, hits, rate: r.base ? hits / r.base : null, status: hits === 0 ? 'pass' : r.status }
          })
          return { ...d, findings, rows, findingSummary: summary }
        })
      }

      const removeRow = async (row) => {
        if (pending !== row.id) { setPending(row.id); setTimeout(() => setPending((cur) => (cur === row.id ? '' : cur)), 4000); return }
        setPending('')
        const res = await call('api/dsh-ruleset/remove-rule', { id: row.id })
        if (res.ok) { await audit() } else { setErr(res.error?.message || 'falha ao excluir') }
      }

      const btn = (label, onClick, key, primary) => h('button', {
        onClick, disabled: Boolean(busy),
        style: {
          fontSize: T.body, fontWeight: 500, padding: '5px 12px', borderRadius: RAD.ctrl,
          border: `1px solid ${primary ? 'transparent' : C.line}`,
          background: primary ? C.accent : 'transparent',
          color: primary ? C.canvas : 'inherit',
          cursor: busy ? 'default' : 'pointer', opacity: busy && busy !== key ? 0.5 : 1,
          transition: 'background .12s, opacity .12s',
        },
      }, busy === key ? '…' : label)

      return h('div', { style: {
        padding: '16px 18px 28px', fontSize: 13, height: '100%', overflow: 'auto',
        background: C.canvas, color: C.text, boxSizing: 'border-box',
      } },
        h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 } },
          h('div', null,
            h('div', { style: { fontSize: T.head, fontWeight: 600, letterSpacing: '-0.01em' } }, 'Ruleset'),
            h('div', { style: { fontSize: T.micro, color: C.muted, marginTop: 2 } },
              (data?.source ? `Fonte das regras ${data.source.kind}${data.source.draft ? ' (rascunho)' : ''}` : 'Observação de conformidade das regras') + ' · ' + BUILD
              + (data?.update?.outdated ? ` · nova versão v${data.update.latest} (atual v${data.update.current})` : ''))),
          h('div', { style: { marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' } },
            h('div', { style: { display: 'flex', gap: 2, marginRight: 6 } },
              [[24, 'Último 1 dia'], [168, 'Últimos 7 dias'], [720, 'Últimos 30 dias']].map(([hv, label]) => h('button', {
                key: hv, onClick: () => { setRangeH(hv); audit(hv) },
                style: {
                  fontSize: 10, padding: '3px 9px', borderRadius: 999, cursor: 'pointer',
                  border: `1px solid ${rangeH === hv ? C.accent + '55' : C.line}`,
                  background: rangeH === hv ? `${C.accent}12` : 'transparent',
                  color: rangeH === hv ? C.accent : C.muted,
                },
              }, label))),
            h('button', {
              onClick: async () => {
                setJudging(true); setErr('')
                try {
                  const r = await call('api/dsh-ruleset/judge', { window_hours: rangeH })
                  if (r.ok) { setJudge(r.value) } else { setErr(r.error?.message || 'Falha na revisão do modelo') }
                } catch (e) { setErr(String(e)) } finally { setJudging(false) }
              },
              disabled: judging,
              title: 'Revisa só as regras sem critério automático',
              style: { fontSize: 10, padding: '3px 9px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
            }, judging ? 'Revisando…' : 'Revisão do modelo'),
            h('button', {
              onClick: async () => {
                try {
                  const [r, h] = await Promise.all([call('api/dsh-ruleset/suggest'), call('api/dsh-ruleset/hygiene')])
                  if (r.ok) setSugg(r.value.items)
                  if (h.ok) setHyg(h.value)
                } catch { /* ignore */ }
              },
              title: 'Verifica quais regras ainda não têm critério automático e sugere',
              style: { fontSize: 10, padding: '3px 9px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
            }, 'Saúde das regras'),
            h('button', {
              onClick: async () => {
                try { const r = await call('api/dsh-ruleset/advise'); if (r.ok) setAdvice(r.value) } catch { /* ignore */ }
              },
              title: 'Sugere melhorias para cada regra, usando critérios como "a forma de avaliar precisa ser verificável antes de começar"',
              style: { fontSize: 10, padding: '3px 9px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
            }, 'Sugestões'),
            h('button', {
              onClick: async () => {
                try {
                  const r = await call('api/dsh-ruleset/baseline', { window_hours: rangeH })
                  if (r.ok) { setErr(''); call('api/dsh-ruleset/baseline', { action: 'get' }).then((x) => { if (x.ok) setBase(x.value) }); audit(rangeH) } else setErr('Falha ao criar a linha de base')
                } catch (e) { setErr(String(e)) }
              },
              title: 'Grava o resultado atual como linha de base; depois disso, diferenças não significativas não ficam em vermelho',
              style: { fontSize: 10, padding: '3px 9px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
            }, 'Definir linha de base'),
            h('button', {
              onClick: async () => {
                const r = await call('api/dsh-ruleset/backups')
                if (r.ok) { setBackups(r.value.items || []); setShowBackups(!showBackups) }
              },
              title: 'Ver backups do policy, reverter ou exportar para preservar as regras',
              style: { fontSize: 10, padding: '3px 9px', borderRadius: 999, border: `1px solid ${C.line}`, background: 'transparent', color: C.muted, cursor: 'pointer' },
            }, 'Backups e reversão'),
            btn('Auditar de novo', () => audit(rangeH), 'audit'), btn('Atualizar', load, 'load'))),

        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 } },
          [['Aprovado', s.pass, C.pass], ['Violação', s.violation, C.violation], ['Pendente', s.warn || 0, C.warn], ['Estatística', s.stat || 0, C.stat], ['Desconhecido', s.unknown, C.unknown]].map(([label, val, color]) =>
            h('div', { key: label, style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: '12px 14px', background: C.surface } },
              h('div', { style: { fontSize: T.micro, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.muted, fontWeight: 500 } }, label),
              h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 6 } },
                h('div', { style: { fontSize: T.kpi, fontWeight: 600, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' } }, String(val)),
                h('div', { style: { marginLeft: 'auto', opacity: 0.7 } },
                  series.length > 1 ? h(Spark, { values: series.map((x) => x.summary?.[label === 'Aprovado' ? 'pass' : label === 'Violação' ? 'violation' : 'unknown'] ?? 0), color, w: 56, hgt: 18 }) : null))))),

        h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: '12px 14px', background: C.surface, marginBottom: 14 } },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 } },
            h('span', { style: { fontSize: T.micro, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.muted, fontWeight: 500 } }, 'Tendência de violações'),
            h('span', { style: { display: 'flex', gap: 4, alignItems: 'center' } },
              ['hour', 'day', 'week'].map((k) => h('button', {
                key: k, onClick: () => setBucket(k),
                style: {
                  fontSize: 10, padding: '2px 8px', borderRadius: 999, cursor: 'pointer',
                  border: `1px solid ${bucket === k ? C.accent + '55' : C.line}`,
                  background: bucket === k ? `${C.accent}12` : 'transparent',
                  color: bucket === k ? C.accent : C.muted,
                },
              }, k === 'hour' ? 'hora' : k === 'day' ? 'dia' : 'semana')),
              h('span', { style: { marginLeft: 4, color: C.muted } },
                series.length > 1 ? `${series.length} pontos` : 'Audite mais uma vez para desenhar a linha'))),
          series.length > 1 ? h(TrendChart, { series, color: C.violation })
            : h('div', { style: { height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: C.muted } }, 'Sem dados de tendência ainda (precisa de pelo menos 2 auditorias)')),

        showBackups ? h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: 'rgba(255,255,255,0.5)' } },
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 } },
            h('strong', { style: { fontSize: 12 } }, 'Backups do policy'),
            h('span', { style: { fontSize: 10, color: C.muted } }, `${backups.length} arquivos · cópia automática antes de cada escrita de regra`),
            h('div', { style: { marginLeft: 'auto', display: 'flex', gap: 6 } },
              h('button', {
                onClick: async () => { const r = await call('api/dsh-ruleset/backup', { action: 'manual' }); if (r.ok) { const b = await call('api/dsh-ruleset/backups'); if (b.ok) setBackups(b.value.items || []) } },
                style: { fontSize: 10, padding: '2px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit', cursor: 'pointer' },
              }, 'Fazer backup agora'),
              h('button', {
                onClick: async () => { const r = await call('api/dsh-ruleset/export'); if (r.ok) setErr(`Exportado para ${r.value.dir}`) },
                style: { fontSize: 10, padding: '2px 8px', borderRadius: 6, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer' },
              }, 'Exportar policy + AGENTS.md'))),
          backups.length === 0 ? h('div', { style: { fontSize: 11, color: C.muted } }, 'Ainda sem backups') :
            backups.slice(0, 8).map((b) => h('div', { key: b.file, style: { display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 10.5, padding: '3px 0', borderTop: `1px dashed ${C.line}` } },
              h('span', { style: { color: C.muted } }, new Date(b.ts.replace(/-/g, ':')).toLocaleString?.() || b.ts),
              h('span', { style: { flex: 1 } }, b.action),
              h('button', {
                onClick: async () => {
                  const r = await call('api/dsh-ruleset/restore', { file: b.file })
                  if (r.ok) { setErr('Revertido para ' + b.file); audit(rangeH) } else setErr(r.error?.message || 'Falha ao reverter')
                },
                style: { fontSize: 10, padding: '1px 8px', borderRadius: 6, border: `1px solid ${C.line}`, background: 'transparent', color: 'inherit', cursor: 'pointer' },
              }, 'Reverter para este')))) : null,
        data?.loadError ? h('div', { style: { border: `1px solid ${C.violation}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: 'rgba(255,46,99,0.06)', fontSize: 11, color: C.violation } },
          h('div', { style: { fontWeight: 600 } }, 'As regras não carregaram (por isso não há cartões)'),
          h('div', { style: { marginTop: 4, opacity: 0.9 } }, `${data.loadError.file || ''}`),
          h('div', { style: { marginTop: 2, fontFamily: 'ui-monospace, monospace', fontSize: 10 } }, String(data.loadError.message || '').slice(0, 300)),
          h('div', { style: { marginTop: 4, color: C.muted } }, 'Causa comum: o policy usa um tipo de critério que o código em execução não conhece (após atualizar o plugin, é preciso reiniciar o host)')) : null,
        err ? h('div', { style: { color: C.violation, marginBottom: 10, fontSize: 12 } }, err) : null,
        advice ? h(AdviceBlock, { advice, onApplied: async () => { const r = await call('api/dsh-ruleset/advise'); if (r.ok) setAdvice(r.value); audit(rangeH) }, onError: (m) => setErr(m) }) : null,
        sugg && sugg.length ? h('div', { style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, marginBottom: 10, background: 'rgba(255,255,255,0.5)' } },
          h('div', { style: { fontSize: T.label, color: C.muted, marginBottom: 6 } }, `Saúde: ${sugg.length} regras sem critério automático`),
          hyg ? h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 8 } },
            [
              ['Avaliável / parcial / não avaliável', `${hyg.evidence?.ok ?? '-'} / ${hyg.evidence?.weak ?? '-'} / ${hyg.evidence?.none ?? '-'}`],
              ['Cobertura de critérios', `${Math.round((hyg.coverage?.rate || 0) * 100)}% (linha vermelha ${hyg.coverage?.byTier?.redline?.withBind ?? 0}/${hyg.coverage?.byTier?.redline?.total ?? 0})`],
              ['Taxa de avaliação nesta janela', `${Math.round((data?.summary?.judgeRate || 0) * 100)}%`],
            ].map(([label, val]) => h('div', { key: label, style: { border: `1px solid ${C.line}`, borderRadius: 8, padding: '6px 8px', background: 'rgba(255,255,255,0.6)' } },
              h('div', { style: { fontSize: 9, color: C.muted } }, label),
              h('div', { style: { fontSize: 13, fontWeight: 600 } }, val)))) : null,
          hyg ? h('div', { style: { fontSize: 10, color: C.muted, marginBottom: 6 } },
            `Regras: ${hyg.total} · cerca de ${hyg.estimatedTokens} tokens · repetidas: ${hyg.dupes.length} grupos · conflitos: ${(hyg.conflicts || []).length} grupos · sem critério: ${hyg.noBind.length}` +
            (hyg.cost[0] ? ` · mais longa: ${hyg.cost[0].id} (${hyg.cost[0].chars} caracteres)` : '')) : null,
          (hyg.conflicts || []).map((c, i) => h('div', { key: 'c' + i, style: { display: 'flex', gap: 8, alignItems: 'baseline', padding: '3px 0', color: C.violation } },
            h('span', { style: { fontSize: 10, padding: '0 6px', borderRadius: 999, border: `1px solid ${C.violation}` } }, 'Conflito'),
            h('span', { style: { fontSize: 11 } }, `${c.a} ↔ ${c.b}`),
            h('span', { style: { fontSize: 10, color: C.muted } }, c.reason))),
          sugg.map((x) => h('div', { key: x.id, style: { display: 'flex', gap: 8, alignItems: 'baseline', padding: '3px 0' } },
            h('span', { style: { flex: '0 0 auto', fontSize: 11 } }, x.title || x.id),
            h('span', { style: { flex: 1, fontSize: 10, color: C.muted } }, x.suggestion ? `Sugestão: ${x.suggestion.type}` : `Ainda não mecanizável (${x.classification})`),
            x.suggestion ? h('button', {
              onClick: async () => {
                const res = await call('api/dsh-ruleset/update-rule', { id: x.id, binds: [x.suggestion] })
                if (res.ok) { setSugg((v) => (v || []).filter((y) => y.id !== x.id)); audit() }
              },
              style: { fontSize: 10, padding: '1px 8px', borderRadius: 999, border: `1px solid ${C.accent}66`, background: 'transparent', color: C.accent, cursor: 'pointer' },
            }, 'Usar') : null))) : null,

        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(240px, 1fr))', gap: 12, alignItems: 'start' } },
          [['redline', 'Linha vermelha', C.violation], ['hard', 'Restrição rígida', C.warn], ['soft', 'Regra flexível', C.stat]].map(([tier, label, color]) => {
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
                else setErr(res.error?.message || 'Falha ao mudar o nível')
              },
              style: { border: `1px solid ${C.line}`, borderRadius: RAD.card, padding: 10, background: 'rgba(255,255,255,0.35)' },
            },
              h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 } },
                h('span', { style: { width: 8, height: 8, borderRadius: 4, background: color } }),
                h('strong', { style: { fontSize: T.body } }, label),
                h('span', { style: { fontSize: T.micro, color: C.muted } }, `${list.length} regras`)),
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
          data?.facts ? `${data.facts.sessions} sessões · ${data.facts.turns} turnos · ${data.facts.commands} comandos` : ''),
      )
    }

    class Boundary extends React.Component {
      constructor(props) { super(props); this.state = { err: null } }
      static getDerivedStateFromError(err) { return { err } }
      componentDidCatch(err) { try { console.error('[ruleset] o painel quebrou', err) } catch { /* ignore */ } }
      render() {
        if (this.state.err) {
          return h('div', { style: { padding: 16, fontFamily: 'ui-monospace, monospace', fontSize: 12, color: '#b3123f', background: '#fff', height: '100%', overflow: 'auto' } },
            h('div', { style: { fontWeight: 600, marginBottom: 8 } }, 'Falha ao desenhar o painel do Ruleset'),
            h('pre', { style: { whiteSpace: 'pre-wrap' } }, String(this.state.err && (this.state.err.stack || this.state.err.message) || this.state.err)),
            h('button', { onClick: () => this.setState({ err: null }), style: { marginTop: 8 } }, 'Tentar de novo'))
        }
        return this.props.children
      }
    }
    const SafePanel = (props) => h(Boundary, null, h(Panel, props))

    return {
      inject: ['slots'],
      apply(ctx) {
        try { remoteCommands = ctx.remote?.commands || null } catch { /* ignore */ }
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 30, label: () => 'Ruleset' }, PanelIcon))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID }, SafePanel))
      },
    }
  },
})
