import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function loadClient() {
  const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
  let spec = null
  const windowStub = { __ModuleLoader__: { load(loaded) { spec = loaded } } }
  vm.runInNewContext(source, { window: windowStub, console }, { filename: 'client.js' })
  assert.ok(spec && typeof spec.factory === 'function', 'client.js precisa chamar window.__ModuleLoader__.load com factory')
  const primitiveNames = [
    'Button', 'Tooltip', 'Menu', 'Input', 'Checkbox', 'SegmentedControl', 'SegmentedTabs',
    'SettingsForm', 'SettingsValueField', 'Switch', 'Tag', 'IconSettingsOutlineRegular',
    'IconCloseOutlineRegular', 'IconTrashOutlineRegular', 'IconEditOutlineRegular',
  ]
  const primitives = Object.fromEntries(primitiveNames.map((name) => [name, function Primitive() { return null }]))
  const React = {
    createElement: () => null,
    useState: () => [undefined, () => {}],
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: () => ({ current: null }),
    useCallback: (fn) => fn,
    Component: class Component {
      constructor(props) { this.props = props }
    },
  }
  const requireStub = (name) => {
    if (name === 'react') return React
    if (name === '@deepseek-ai/dsh-client-ui-primitives/client') return primitives
    throw new Error(`módulo inesperado no cliente: ${name}`)
  }
  const plugin = spec.factory(requireStub)
  return { source, plugin }
}

function createApplyContext() {
  const state = { registered: null, slots: [], injections: [], dictionaries: null, navigation: undefined, opened: null }
  const ctx = {
    remote: {},
    effect: (fn) => fn(),
    locale: {
      bind: (ns) => (key, params) => {
        if (!state.dictionaries) return key
        let text = state.dictionaries.pt[key] ?? state.dictionaries.en[key] ?? key
        if (params) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m))
        return text
      },
      register: (ns, dicts) => {
        state.registered = { ns, dicts }
        state.dictionaries = dicts
        return () => {}
      },
    },
    slots: {
      inject: (name, cb) => { state.injections.push(name); cb(); return () => {} },
      register: (opts, component) => { state.slots.push({ opts, component }); return () => {} },
    },
    get: (name) => (name === 'pluginNavigation' ? state.navigation : undefined),
  }
  return { ctx, state }
}

test('o cliente registra dicionários en, pt, es e zh com as chaves idênticas', () => {
  const { plugin } = loadClient()
  const { ctx, state } = createApplyContext()
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])
  plugin.apply(ctx)
  assert.ok(state.registered, 'ctx.locale.register não foi chamado')
  assert.equal(state.registered.ns, 'ruleset')
  assert.deepEqual(Object.keys(state.registered.dicts).sort(), ['en', 'es', 'pt', 'zh'])
  const base = state.registered.dicts.en
  const baseKeys = Object.keys(base).sort()
  assert.ok(baseKeys.length > 100, 'o dicionário en precisa cobrir a interface')
  for (const locale of ['pt', 'es', 'zh']) {
    const dict = state.registered.dicts[locale]
    assert.deepEqual(Object.keys(dict).sort(), baseKeys, `chaves diferentes em ${locale}`)
    for (const key of baseKeys) {
      assert.equal(typeof dict[key], 'string', `${locale}.${key} precisa ser texto`)
      assert.ok(dict[key].trim().length > 0, `${locale}.${key} está vazio`)
      const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
      assert.deepEqual(placeholders(dict[key]), placeholders(base[key]), `placeholders diferentes em ${locale}.${key}`)
    }
  }
})

test('todo t(\'chave\') literal usado no cliente existe no dicionário en', () => {
  const { source, plugin } = loadClient()
  const { ctx, state } = createApplyContext()
  plugin.apply(ctx)
  const keys = new Set(Object.keys(state.registered.dicts.en))
  const used = new Set([...source.matchAll(/\bt\('([A-Za-z0-9_]+)'/g)].map((m) => m[1]))
  const missing = [...used].filter((key) => !keys.has(key)).sort()
  assert.deepEqual(missing, [], `chaves usadas sem tradução: ${missing.join(', ')}`)
})

test('a sidebar usa locale e o label vem do dicionário ativo', () => {
  const { plugin } = loadClient()
  const { ctx, state } = createApplyContext()
  plugin.apply(ctx)
  assert.deepEqual(state.injections, ['sidebar.panellist', 'main', 'plugins.bundle.config'])
  const sidebar = state.slots.find((slot) => slot.opts.name === 'sidebar.panellist')
  const main = state.slots.find((slot) => slot.opts.name === 'main')
  const settings = state.slots.find((slot) => slot.opts.name === 'plugins.bundle.config')
  assert.ok(sidebar && main && settings, 'slots da sidebar, main e plugins.bundle.config precisam ser registrados')
  assert.equal(sidebar.opts.locale, 'ruleset')
  assert.equal(main.opts.locale, 'ruleset')
  assert.equal(sidebar.opts.label(), 'Conjunto de regras')
  assert.equal(main.opts.key, 'dsh-ruleset')
  assert.equal(settings.opts.key, 'dsh-ruleset')
  assert.equal(settings.opts.locale, 'ruleset')
  assert.equal(typeof settings.opts.inject().t, 'function')
  assert.equal(typeof settings.component, 'function')

  const face = main.opts.inject()
  assert.equal(typeof face.t, 'function')
  assert.equal(face.openSettings(), false, 'sem pluginNavigation não pode lançar exceção')
  state.navigation = {
    openBundle(name) { state.opened = name; return true },
  }
  assert.equal(face.openSettings(), true)
  assert.equal(state.opened, 'dsh-ruleset')
  state.navigation = { openBundle() { return false } }
  assert.equal(face.openSettings(), false)
  state.navigation = { openBundle() { throw new Error('refused') } }
  assert.equal(face.openSettings(), false)
})

test('o cliente não usa select/option nativos nem ids de locale regionais', () => {
  const { source } = loadClient()
  assert.equal(/h\(\s*['"]select['"]/.test(source), false, 'há um <select> nativo no cliente')
  assert.equal(/h\(\s*['"]option['"]/.test(source), false, 'há um <option> nativo no cliente')
  assert.equal(/\bpt-BR\b|\bzh-CN\b/.test(source), false, 'ids de locale regionais não podem ser chaves de dicionário')
  assert.equal(source.includes('@deepseek-ai/dsh-client-ui-primitives/client'), true, 'o cliente precisa requerer os átomos nativos')
  assert.equal(source.includes('createSearchableSelect'), true, 'falta o select pesquisável local')
  assert.equal(source.includes('createSearchableMultiSelect'), true, 'falta o multi-select pesquisável local')
  assert.equal(source.includes('SegmentedControl'), true, 'as abas/filtros precisam do controle segmentado nativo')
})

test('a página da sidebar tem engrenagem e a página de settings usa os átomos nativos', () => {
  const { source } = loadClient()
  for (const needle of [
    "'data-plugin-settings': true",
    "'data-plugin-settings-shortcut': true",
    "'plugins.bundle.config'",
    "SETTINGS_NAMESPACE = 'dsh-ruleset'",
    'configForms.get(SETTINGS_NAMESPACE)',
    'SegmentedTabs',
    'SettingsForm',
    'SettingsValueField',
    'Switch',
    'IconSettingsOutlineRegular',
    'createSearchableSelect',
    "openPluginSettings(ctx, PACKAGE_NAME)",
    'form.getSnapshot()',
    'form.subscribe(',
    'form.mutate(',
  ]) {
    assert.ok(source.includes(needle), `o cliente precisa conter ${needle}`)
  }
  assert.match(source, /openBundle\(packageName\)/)
  assert.equal(/h\(\s*['"]input['"]/.test(source), false, 'campos de texto devem usar Input/SettingsValueField nativos')
  assert.equal(/type:\s*['"]checkbox['"]/.test(source), false, 'booleano não pode ser checkbox nativo')
})

test('metadados locale/*.json cobrem en, pt, es e zh com o mesmo formato', () => {
  const dir = path.join(root, 'locale')
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.json')).sort()
  assert.deepEqual(files, ['en.json', 'es.json', 'pt.json', 'zh.json'])
  const dicts = {}
  for (const file of files) {
    dicts[file.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
  }
  const base = dicts.en
  for (const locale of ['pt', 'es', 'zh']) {
    assert.deepEqual(Object.keys(dicts[locale]).sort(), Object.keys(base).sort(), `estrutura diferente em locale/${locale}.json`)
    assert.deepEqual(Object.keys(dicts[locale].meta).sort(), ['description', 'title'])
    assert.equal(typeof dicts[locale].meta.title, 'string')
    assert.equal(dicts[locale].meta.title.trim().length > 0, true)
    assert.equal(typeof dicts[locale].meta.description, 'string')
    assert.equal(dicts[locale].meta.description.trim().length > 0, true)
  }
  assert.equal(typeof base.meta.title, 'string')
  assert.equal(typeof base.meta.description, 'string')
})
