import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * Minimal React stand-in.
 *
 * The plugin is a plain-JS client module; the browser supplies the real React
 * from its module table. This stub proves the module registers itself, that
 * `apply` installs the slots, and that the components render without touching
 * browser-only APIs at import time. It is not a real rendering test.
 */
const React = {
  Fragment: Symbol('react.fragment'),
  createElement(type, props, ...children) {
    return { type, props: { ...(props ?? {}), children: children.length === 0 ? undefined : children } };
  },
  useState(initial) {
    return [typeof initial === 'function' ? initial() : initial, () => {}];
  },
  useEffect() {},
  useMemo(factory) {
    return factory();
  },
  useCallback(fn) {
    return fn;
  },
  useRef(value) {
    return { current: value };
  },
};

function primitiveStub(name) {
  const component = function PrimitiveStub() {
    return null;
  };
  Object.defineProperty(component, 'name', { value: name });
  return component;
}

/**
 * Shared atoms supplied by @deepseek-ai/dsh-client-ui-primitives/client. The
 * stub keeps the element's props and children so tests can walk the tree.
 */
const primitives = {
  Button: primitiveStub('Button'),
  Tooltip: primitiveStub('Tooltip'),
  Tag: primitiveStub('Tag'),
  SegmentedTabs: primitiveStub('SegmentedTabs'),
  SegmentedControl: primitiveStub('SegmentedControl'),
  Switch: primitiveStub('Switch'),
  Input: primitiveStub('Input'),
  Menu: primitiveStub('Menu'),
  IconSettingsOutlineRegular: primitiveStub('IconSettingsOutlineRegular'),
};

let loadCounter = 0;

async function loadClient(reactImpl = React) {
  let captured = null;
  globalThis.window = {
    __ModuleLoader__: {
      load(definition) {
        captured = definition;
      },
    },
    localStorage: {
      getItem() {
        return null;
      },
      setItem() {},
    },
  };
  loadCounter += 1;
  const url = new URL('../client.js', import.meta.url).pathname;
  await import(`${pathToFileURL(url).href}?test=${Date.now()}-${loadCounter}`);
  assert.ok(captured !== null, 'the module registered itself with the loader');
  assert.equal(captured.id, '@kara/dsh-token-usage');
  const exports = captured.factory((specifier) => {
    if (specifier === 'react') return reactImpl;
    if (specifier === '@deepseek-ai/dsh-client-ui-primitives/client') return primitives;
    throw new Error(`unexpected require: ${specifier}`);
  });
  assert.deepEqual(exports.inject, ['slots', 'locale']);
  return exports;
}

function statefulReact() {
  const states = [];
  let cursor = 0;
  let renderedEffects = [];
  const react = {
    Fragment: Symbol('react.fragment'),
    createElement(type, props, ...children) {
      return { type, props: { ...(props ?? {}), children: children.length === 0 ? undefined : children } };
    },
    useState(initial) {
      const index = cursor;
      cursor += 1;
      if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
      const set = (value) => {
        states[index] = typeof value === 'function' ? value(states[index]) : value;
      };
      return [states[index], set];
    },
    useEffect(effect) {
      renderedEffects.push(effect);
    },
    useMemo(factory) {
      return factory();
    },
    useCallback(fn) {
      return fn;
    },
    useRef(value) {
      return { current: value };
    },
  };
  return {
    react,
    states,
    render(component, props) {
      cursor = 0;
      renderedEffects = [];
      const tree = component(props);
      return { tree, effects: [...renderedEffects] };
    },
  };
}

function textOf(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  return textOf(node.props?.children);
}

function walk(node, predicate, found = []) {
  if (node === null || node === undefined || typeof node !== 'object') return found;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, predicate, found);
    return found;
  }
  if (predicate(node)) found.push(node);
  const children = node.props?.children;
  if (children !== undefined) walk(children, predicate, found);
  return found;
}

function translateFrom(dictionaries, namespace, active, key, params) {
  const raw = String(active ?? '').toLowerCase();
  const localeKey = raw.startsWith('pt') ? 'pt' : raw.startsWith('es') ? 'es' : raw.startsWith('zh') ? 'zh' : 'en';
  const table = dictionaries[namespace] ?? {};
  const template = table[localeKey]?.[key] ?? table.en?.[key] ?? key;
  if (params === undefined || typeof template !== 'string') return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

function fakeContext(options = {}) {
  const registrations = [];
  const dictionaries = {};
  let active = options.locale ?? 'pt-BR';
  const ctx = {
    locale: {
      register: (namespace, dicts) => {
        dictionaries[namespace] = dicts;
        return () => {};
      },
      bind: (namespace) => (key, params) => translateFrom(dictionaries, namespace, active, key, params),
      getLocale: () => ({ active }),
    },
    effect: (callback) => callback(),
    get: (service) => (options.services === undefined ? undefined : options.services[service]),
    slots: {
      inject: (key, callback) => callback(),
      register: (registration, component) => {
        registrations.push({ options: registration, component });
        return () => {};
      },
    },
  };
  return { ctx, registrations, dictionaries };
}

function panelProps(panel, ctx) {
  return { ...panel.options.inject(), t: ctx.locale.bind('token-usage') };
}

/** Render the main panel with a payload and return its final tree. */
async function renderWithPayload(payload, options = {}) {
  const originalFetch = globalThis.fetch;
  const originalDocument = globalThis.document;
  globalThis.document = {
    visibilityState: 'visible',
    addEventListener() {},
    removeEventListener() {},
  };
  globalThis.fetch = async () => ({ ok: true, async json() { return payload; } });
  try {
    const hooks = statefulReact();
    const { apply } = await loadClient(hooks.react);
    const { ctx, registrations } = fakeContext(options);
    apply(ctx, { refreshSeconds: 60 });
    const panel = registrations.find((item) => item.options.name === 'main');
    const props = panelProps(panel, ctx);
    const first = hooks.render(panel.component, props);
    const cleanups = first.effects.map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
    await new Promise((resolve) => setImmediate(resolve));
    await new Promise((resolve) => setImmediate(resolve));
    for (const cleanup of cleanups) cleanup();
    return hooks.render(panel.component, props).tree;
  } finally {
    globalThis.fetch = originalFetch;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
}

const percentWindows = [
  { id: 'fiveHour', unit: 'percent', usedPercent: 30, capPercent: 100, resetsAt: Date.now() + 3_600_000, exceeded: false, source: 'provider' },
  { id: 'weekly', unit: 'percent', usedPercent: 100, capPercent: 100, resetsAt: Date.now() + 86_400_000, exceeded: true, source: 'provider' },
  { id: 'monthly', unit: 'percent', usedPercent: 0, capPercent: 100, resetsAt: Date.now() + 2 * 86_400_000, exceeded: false, source: 'provider' },
];

const opencodeAccount = {
  id: 'opencode-go',
  displayName: 'OpenCode Go',
  adapter: 'opencode-go',
  quotaUnit: 'percent',
  plan: null,
  period: { start: Date.now() - 86_400_000, end: Date.now() + 2 * 86_400_000 },
  windows: percentWindows,
  credits: null,
  purchased: null,
  cycleTotals: null,
  moat: { membership: null },
  cycles: [],
  periods: {
    today: { usd: 0, usdSource: 'estimate', requests: 0, tokens: { total: 0 }, localUsd: 0 },
    last7: { usd: 0, usdSource: 'estimate', requests: 0, tokens: { total: 0 }, localUsd: 0 },
    cycle: { usd: 0, usdSource: 'estimate', requests: 0, tokens: { total: 0 }, localUsd: 0 },
    all: { usd: 0, usdSource: 'estimate', requests: 0, tokens: { total: 0 }, localUsd: 0 },
  },
  days: [],
  modelsByPeriod: { today: [], last7: [], cycle: [], all: [] },
  requests: 0,
  reconciliation: null,
  remoteStatus: 'ok',
  unpricedModels: [],
  notes: [],
};

const percentPayload = {
  generatedAt: Date.now(),
  scan: { state: 'ready', done: 1, total: 1 },
  remote: { status: 'ok', fetchedAt: Date.now(), errors: {} },
  notes: [],
  accounts: [opencodeAccount],
};

test('a percentage account renders its quota meters even without local DSH calls', async () => {
  const tree = await renderWithPayload(percentPayload);
  const meters = walk(tree, (node) => node.props?.['data-quota'] !== undefined);
  assert.equal(meters.length, 3);
  assert.ok(meters.every((node) => node.props['data-unit'] === 'percent'));
  const text = textOf(tree);
  assert.ok(text.includes('30%'), 'shows the official percentage');
  assert.ok(text.includes('limite atingido'), 'marks the limited week');
  assert.ok(text.includes('Nenhuma chamada pelo DSH registrada ainda'), 'explains the empty local breakdown');
  assert.equal(meters.some((node) => textOf(node).includes('$')), false, 'no dollar amount is invented for a percentage plan');
});

test('a local call brings the periods and the day chart below the percentage meters', async () => {
  const day = {
    date: '2026-12-15',
    usd: 0.12,
    tokens: { input: 10, output: 5, cacheRead: 0, cacheWrite: 0, total: 15 },
    requests: 1,
    models: [{ model: 'deepseek-v4.1-flash', requests: 1, usd: 0.12, unpriced: 0, tokens: { total: 15 }, providers: ['opencode-go'] }],
  };
  const account = {
    ...opencodeAccount,
    requests: 1,
    days: [day],
    periods: {
      ...opencodeAccount.periods,
      cycle: { usd: 0.12, usdSource: 'estimate', requests: 1, tokens: { total: 15 }, localUsd: 0.12 },
    },
    modelsByPeriod: { ...opencodeAccount.modelsByPeriod, cycle: day.models },
  };
  const tree = await renderWithPayload({ ...percentPayload, accounts: [account] });
  assert.equal(walk(tree, (node) => node.props?.['data-quota'] !== undefined).length, 3);
  const charts = walk(tree, (node) => Array.isArray(node.props?.days) && typeof node.props?.onSelect === 'function');
  assert.equal(charts.length, 1, 'the day chart is mounted below the meters');
  assert.equal(charts[0].props.days.length, 1);
  assert.ok(textOf(tree).includes('$'), 'shows the local estimate in dollars');
});

test('the client registers the sidebar entry, the main panel and the bundle settings page', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });

  assert.equal(registrations.length, 3);
  const panel = registrations.find((item) => item.options.name === 'main');
  const icon = registrations.find((item) => item.options.name === 'sidebar.panellist');
  const settings = registrations.find((item) => item.options.name === 'plugins.bundle.config');
  assert.ok(panel !== undefined);
  assert.ok(icon !== undefined);
  assert.ok(settings !== undefined, 'the bundle settings page is registered');
  assert.equal(panel.options.key, 'token-usage');
  assert.equal(icon.options.name, 'sidebar.panellist');
  assert.equal(icon.options.id, 'token-usage');
  assert.equal(icon.options.order, 20);
  assert.equal(typeof icon.options.label, 'function');
  assert.equal(icon.options.label(), 'Consumo');
  assert.equal(settings.options.key, '@kara/dsh-token-usage');
  assert.equal(settings.options.locale, 'token-usage');
  assert.equal(settings.options.inject().appCtx, ctx);

  const iconTree = icon.component({ size: 18, active: true });
  assert.equal(iconTree.type, 'svg');
  assert.equal(iconTree.props.width, 18);
});

test('the panel component runs its hooks and returns the loading shell', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });
  const panel = registrations.find((item) => item.options.name === 'main');
  const tree = panel.component(panelProps(panel, ctx));
  assert.equal(tree.type, 'section');
  assert.equal(tree.props['data-token-usage-panel'], true);
});

test('the four dictionaries exist under the exact locale ids and keep the same keys and placeholders', async () => {
  const { apply } = await loadClient();
  const { ctx, dictionaries, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });
  const registered = dictionaries['token-usage'];
  assert.ok(registered, 'the panel registers its dictionaries');
  assert.deepEqual(Object.keys(registered).sort(), ['en', 'es', 'pt', 'zh']);
  assert.equal('pt-BR' in registered, false, 'the Brazilian dictionary uses the exact DSH id pt');

  const english = registered.en;
  for (const locale of ['pt', 'es', 'zh']) {
    const other = registered[locale];
    assert.deepEqual(Object.keys(other).sort(), Object.keys(english).sort(), `${locale} has the same keys as en`);
    for (const [key, template] of Object.entries(english)) {
      assert.equal(typeof other[key], 'string', `${locale}.${key} is a string`);
      assert.ok(other[key].length > 0, `${locale}.${key} is not empty`);
      const expected = [...template.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
      const actual = [...other[key].matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
      assert.deepEqual(actual, expected, `${locale}.${key} keeps the placeholders`);
    }
  }

  for (const key of [
    'daySelected',
    'dayClear',
    'dayPosition',
    'dayModels',
    'noteRemoteError',
    'used',
    'remaining',
    'limitReached',
    'noLocalUsage',
    'footerQuota',
    'provider',
    'purchased',
    'purchasedTitle',
    'openSettings',
    'settingsUnavailable',
    'settingsTitle',
    'settingsTabGeneral',
    'settingsTabRemote',
    'fieldTimeZone',
    'fieldRemoteEnabled',
    'fieldCreditsHistory',
  ]) {
    for (const locale of ['en', 'pt', 'es', 'zh']) {
      assert.equal(typeof registered[locale][key], 'string', `${locale} has ${key}`);
    }
  }
  assert.equal(registered.en.provider, 'Provider');
  assert.equal(registered.pt.provider, 'Provedor');
  assert.equal(registered.es.provider, 'Proveedor');
  assert.equal(registered.zh.provider, '服务商');
  assert.equal(registered.en.purchasedTitle, 'Bought credit');
  assert.equal(registered.pt.purchasedTitle, 'Crédito comprado');
  assert.equal(registered.en.openSettings, 'Open settings');
  assert.equal(registered.pt.openSettings, 'Abrir configurações');

  // Every key rendered through t('...') or a field descriptor is present in
  // all four dictionaries.
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  const usedKeys = new Set();
  const conditionLiterals = new Set(['loading', 'ready', 'unavailable']);
  for (const match of source.matchAll(/\bt\(([^)]*)\)/g)) {
    for (const literal of match[1].matchAll(/'([A-Za-z0-9_]+)'/g)) {
      if (!conditionLiterals.has(literal[1])) usedKeys.add(literal[1]);
    }
  }
  for (const match of source.matchAll(/(?:label|hint|errorKey): '([A-Za-z0-9_]+)'/g)) usedKeys.add(match[1]);
  const summary = fs.readFileSync(new URL('../lib/summary.js', import.meta.url), 'utf8');
  for (const match of summary.matchAll(/code:\s*'([A-Za-z0-9_]+)'/g)) usedKeys.add(match[1]);
  for (const key of usedKeys) {
    for (const locale of ['en', 'pt', 'es', 'zh']) {
      assert.equal(typeof registered[locale][key], 'string', `${locale} has the rendered key ${key}`);
    }
  }
  assert.equal(registrations.length, 3);
});

test('the four locale metadata files ship under en, pt, es and zh', () => {
  for (const locale of ['en', 'pt', 'es', 'zh']) {
    const file = new URL(`../locale/${locale}.json`, import.meta.url);
    assert.ok(fs.existsSync(file), `locale/${locale}.json exists`);
    const metadata = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(typeof metadata?.meta?.title, 'string');
    assert.ok(metadata.meta.title.length > 0);
    assert.equal(typeof metadata?.meta?.description, 'string');
    assert.ok(metadata.meta.description.length > 20);
  }
  assert.equal(fs.existsSync(new URL('../locale/pt-BR.json', import.meta.url)), false, 'the old pt-BR metadata name is gone');
});

test('an English Harness locale selects the English dictionary', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext({ locale: 'en-US' });
  apply(ctx, { refreshSeconds: 60 });
  const panel = registrations.find((item) => item.options.name === 'main');
  const tree = panel.component(panelProps(panel, ctx));
  assert.equal(tree.props['aria-label'], 'Usage and spend');
});

test('the panel renders no day bar before the first payload', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });
  const panel = registrations.find((item) => item.options.name === 'main');
  const tree = panel.component(panelProps(panel, ctx));
  assert.equal(tree.type, 'section');
  assert.equal(walk(tree, (node) => node.props?.['data-day'] !== undefined).length, 0);
});

test('the header uses the native controls, the searchable provider select and the settings gear', async () => {
  const first = { ...opencodeAccount, requests: 1 };
  const second = { ...opencodeAccount, id: 'second', displayName: 'Second' };
  const tree = await renderWithPayload({ ...percentPayload, accounts: [first, second] });

  const selects = walk(tree, (node) => node.type?.name === 'SearchableSelect');
  assert.equal(selects.length, 1, 'one provider picker when there are two accounts');
  assert.equal(selects[0].props.label, 'Provedor');
  assert.equal(selects[0].props.placeholder, 'Escolha um provedor');
  assert.equal(selects[0].props.searchLabel, 'Buscar provedores');
  assert.equal(selects[0].props.emptyMessage, 'Nenhuma opção encontrada');
  assert.equal(selects[0].props.clearLabel, 'Limpar busca');
  assert.deepEqual(selects[0].props.options.map((option) => option.value), ['opencode-go', 'second']);

  const controls = walk(tree, (node) => node.type === primitives.SegmentedControl);
  assert.equal(controls.length, 1);
  assert.equal(controls[0].props.id, 'token-usage-period');
  assert.equal(controls[0].props.label, 'Período');
  assert.deepEqual(controls[0].props.options.map((option) => option.value), ['today', 'last7', 'cycle', 'all']);
  const panels = walk(tree, (node) => node.props?.role === 'tabpanel');
  assert.equal(panels.length, 1);
  assert.equal(panels[0].props.id, 'token-usage-period-cycle-panel');
  assert.equal(panels[0].props['aria-labelledby'], 'token-usage-period-cycle');

  const buttons = walk(tree, (node) => node.type === primitives.Button);
  const refresh = buttons.find((node) => node.props['data-refresh'] === true);
  assert.ok(refresh !== undefined, 'refresh is a native Button');
  assert.equal(textOf(refresh), 'Atualizar');
  const gear = buttons.find((node) => node.props['data-plugin-settings-shortcut'] === true);
  assert.ok(gear !== undefined, 'the gear shortcut is a native Button');
  assert.equal(gear.props['aria-label'], 'Abrir configurações');
  assert.equal(gear.props.icon.type, primitives.IconSettingsOutlineRegular);
  assert.equal(gear.props.icon.props.size, 18);
  const tooltips = walk(tree, (node) => node.type === primitives.Tooltip);
  assert.ok(tooltips.some((node) => node.props.label === 'Abrir configurações' && node.props.side === 'bottom'));

  const tags = walk(tree, (node) => node.type === primitives.Tag);
  assert.ok(tags.some((node) => textOf(node) === 'dados do provedor'), 'the status is a native Tag');

  const treeText = textOf(tree);
  assert.ok(treeText.includes('Provedor'), 'localized provider label');
  assert.equal(walk(tree, (node) => node.type === 'select').length, 0, 'no native select element');
  assert.equal(walk(tree, (node) => node.type === 'input').length, 0, 'no raw input element');
});

test('the settings shortcut reports false when pluginNavigation is missing and routes when present', async () => {
  const { apply } = await loadClient();
  const missing = fakeContext();
  apply(missing.ctx, { refreshSeconds: 60 });
  const panel = missing.registrations.find((item) => item.options.name === 'main');
  assert.equal(panel.options.inject().openSettings(), false);

  let opened = null;
  const withNavigation = fakeContext({
    services: {
      pluginNavigation: {
        openBundle(packageName) {
          opened = packageName;
          return true;
        },
      },
    },
  });
  apply(withNavigation.ctx, { refreshSeconds: 60 });
  const routed = withNavigation.registrations.find((item) => item.options.name === 'main');
  assert.equal(routed.options.inject().openSettings(), true);
  assert.equal(opened, '@kara/dsh-token-usage');
});

function fakeConfigForms(snapshot) {
  let current = snapshot;
  const calls = [];
  const form = {
    getSnapshot: () => current,
    subscribe: (listener) => {
      listener();
      return () => {};
    },
    mutate: async (ops, revision) => {
      calls.push({ ops, revision });
      current = { ...current, revision: (current.revision ?? 0) + 1 };
      return true;
    },
  };
  return {
    service: {
      get(namespace) {
        return namespace === 'token-usage' ? form : undefined;
      },
    },
    calls,
    form,
  };
}

const settingsSnapshot = {
  status: 'ready',
  value: {
    timeZone: 'America/Sao_Paulo',
    refreshSeconds: 60,
    remote: {
      enabled: true,
      credential: '',
      baseURL: '',
      timeoutMs: 8000,
      cacheSeconds: 60,
      creditsHistory: true,
      cyclesKept: 24,
    },
  },
  base: null,
  user: {},
  writable: true,
  revision: 4,
};

async function renderSettings(options = {}) {
  const hooks = statefulReact();
  const { apply } = await loadClient(hooks.react);
  const { ctx, registrations } = fakeContext({
    locale: options.locale ?? 'pt-BR',
    services: options.services,
  });
  apply(ctx, { refreshSeconds: 60 });
  const settings = registrations.find((item) => item.options.name === 'plugins.bundle.config');
  assert.ok(settings !== undefined, 'the settings registration exists');
  const props = {
    ...settings.options.inject(),
    t: ctx.locale.bind('token-usage'),
    view: 'page',
  };
  return { hooks, settings, props };
}

test('the settings page renders tabs, text and numeric inputs, and native switches for boolean fields', async () => {
  const forms = fakeConfigForms(settingsSnapshot);
  const { hooks, settings, props } = await renderSettings({ services: { configForms: forms.service } });
  const first = hooks.render(settings.component, props).tree;
  const root = walk(first, (node) => node.props?.['data-plugin-settings'] === true);
  assert.equal(root.length, 1, 'root carries data-plugin-settings');
  assert.ok(textOf(first).includes('Configurações do consumo'));

  const tabs = walk(first, (node) => node.type === primitives.SegmentedTabs);
  assert.equal(tabs.length, 1, 'two categories use SegmentedTabs');
  assert.equal(tabs[0].props.label, 'Categorias de configuração');
  assert.deepEqual(tabs[0].props.items.map((item) => item.value), ['general', 'remote']);
  assert.equal(tabs[0].props.items[0].id, 'token-usage-settings-tab-general');
  assert.equal(tabs[0].props.items[0].panelId, 'token-usage-settings-panel-general');

  const generalInputs = walk(first, (node) => node.type === primitives.Input);
  assert.deepEqual(generalInputs.map((node) => node.props['aria-label']), [
    'Fuso horário',
    'Intervalo de atualização (segundos)',
  ]);
  assert.equal(walk(first, (node) => node.type === primitives.Switch).length, 0, 'no boolean on the general tab');
  const tabPanel = walk(first, (node) => node.props?.role === 'tabpanel');
  assert.equal(tabPanel.length, 1);
  assert.equal(tabPanel[0].props.id, 'token-usage-settings-panel-general');
  assert.equal(tabPanel[0].props['aria-labelledby'], 'token-usage-settings-tab-general');

  // Switch the parent tab state and render the remote category: booleans are
  // native Switches and the text/number fields are native Inputs.
  hooks.states[1] = 'remote';
  const second = hooks.render(settings.component, props).tree;
  const switches = walk(second, (node) => node.type === primitives.Switch);
  assert.deepEqual(switches.map((node) => node.props.label), [
    'Leituras oficiais do provedor',
    'Guardar histórico de ciclos',
  ]);
  assert.ok(switches.every((node) => node.props.checked === true));
  const remoteInputs = walk(second, (node) => node.type === primitives.Input);
  assert.deepEqual(remoteInputs.map((node) => node.props['aria-label']), [
    'Referência da credencial',
    'Host da API do provedor',
    'Tempo limite da requisição (milissegundos)',
    'Validade do cache (segundos)',
    'Ciclos guardados',
  ]);
  assert.equal(walk(second, (node) => node.type === 'select').length, 0);
  assert.equal(walk(second, (node) => node.type === 'input').length, 0);

  const buttons = walk(second, (node) => node.type === primitives.Button);
  assert.deepEqual(buttons.map((node) => textOf(node)), ['Salvar', 'Descartar']);
  assert.equal(buttons[0].props.disabled, true, 'save stays disabled until a draft changes');
});

test('the settings page shows a localized unavailable state when configForms is absent', async () => {
  const { hooks, settings, props } = await renderSettings({ services: undefined });
  const tree = hooks.render(settings.component, props).tree;
  assert.equal(walk(tree, (node) => node.props?.['data-plugin-settings'] === true).length, 1);
  assert.ok(textOf(tree).includes('As configurações não estão disponíveis porque o serviço de configurações não foi carregado.'));
  assert.equal(walk(tree, (node) => node.type === primitives.SegmentedTabs).length, 0);
});

test('the client follows the browser UI standards in source', () => {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  assert.ok(source.includes("require('@deepseek-ai/dsh-client-ui-primitives/client')"));
  const requires = [...source.matchAll(/require\(['"]([^'"]+)['"]\)/g)].map((match) => match[1]);
  assert.deepEqual(requires, ['react', '@deepseek-ai/dsh-client-ui-primitives/client']);
  assert.equal(/import\s+.*from/.test(source), false, 'lazy-CJS client has no ESM imports');
  assert.equal(source.includes('data-searchable-select'), true, 'single select is the local searchable select');
  assert.equal(/h\(\s*['"]select['"]/.test(source), false, 'no native select element');
  assert.equal(/type:\s*['"]checkbox['"]/.test(source), false, 'no checkbox for booleans');
  assert.ok(/h\(\s*Switch,/.test(source), 'boolean settings use native Switch');
  assert.ok(/h\(\s*SegmentedTabs,/.test(source), 'settings categories use native SegmentedTabs');
  assert.ok(/h\(\s*SegmentedControl,/.test(source), 'the period view switcher uses native SegmentedControl');
  assert.ok(
    /h\(\s*Button,/.test(source) && /h\(\s*Tooltip,/.test(source) && /h\(\s*Tag,/.test(source),
    'native Button, Tooltip and Tag',
  );
  assert.ok(source.includes("'data-plugin-settings-shortcut': true"), 'gear shortcut attribute');
  assert.ok(source.includes('IconSettingsOutlineRegular'), 'gear icon comes from the primitives');
  assert.ok(source.includes("'data-plugin-settings': true"), 'settings root attribute');
  assert.ok(source.includes('function openPluginSettings'), 'the settings helper follows the asset');
  assert.ok(source.includes('function createSearchableSelect'), 'the searchable select asset is adapted into the factory');
  assert.equal(/rgba?\(/.test(source), false, 'no fixed rgb/rgba color');
  assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(source), false, 'no fixed hex color');
});
