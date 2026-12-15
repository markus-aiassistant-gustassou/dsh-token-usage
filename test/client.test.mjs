import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
/**
 * Minimal React stand-in.
 *
 * The plugin is a plain-JS client module; the browser supplies the real React
 * from its module table. This stub proves the module registers itself, that
 * `apply` installs the two slots, and that the components execute without
 * touching browser-only APIs at import time. It is not a rendering test.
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
  await import(`${pathToFileURL(new URL('../client.js', import.meta.url).pathname).href}?test=${Date.now()}`);
  assert.ok(captured !== null, 'the module registered itself with the loader');
  assert.equal(captured.id, '@kara/dsh-token-usage');
  const exports = captured.factory((specifier) => {
    if (specifier === 'react') return reactImpl;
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

async function renderWithPayload(payload) {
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
    const { ctx, registrations } = fakeContext();
    apply(ctx, { refreshSeconds: 60 });
    const panel = registrations.find((item) => item.options.name === 'main');
    const props = panel.options.inject();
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

function fakeContext() {
  const registrations = [];
  const ctx = {
    locale: {
      register: () => () => {},
      bind: () => (key) => key,
      getLocale: () => ({ active: 'pt-BR' }),
    },
    effect: (callback) => callback(),
    slots: {
      inject: (key, callback) => callback(),
      register: (options, component) => {
        registrations.push({ options, component });
        return () => {};
      },
    },
  };
  return { ctx, registrations };
}

test('the client registers the sidebar entry and the main panel', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });

  assert.equal(registrations.length, 2);
  const panel = registrations.find((item) => item.options.name === 'main');
  const icon = registrations.find((item) => item.options.name === 'sidebar.panellist');
  assert.ok(panel !== undefined);
  assert.ok(icon !== undefined);
  assert.equal(panel.options.key, 'token-usage');
  assert.equal(icon.options.name, 'sidebar.panellist');
  assert.equal(icon.options.id, 'token-usage');
  assert.equal(icon.options.order, 20);
  assert.equal(typeof icon.options.label, 'function');
  assert.equal(icon.options.label(), 'panel');

  const iconTree = icon.component({ size: 18, active: true });
  assert.equal(iconTree.type, 'svg');
  assert.equal(iconTree.props.width, 18);
});

test('the panel component runs its hooks and returns the loading shell', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });
  const panel = registrations.find((item) => item.options.name === 'main');
  const props = panel.options.inject();
  const tree = panel.component(props);
  assert.equal(tree.type, 'section');
  assert.equal(tree.props['data-token-usage-panel'], true);
});

/**
 * Walk a rendered tree and collect every node that satisfies a predicate.
 *
 * The stub element is `{ type, props }`, so a plain recursive walk is enough
 * to prove which controls the panel actually puts on screen.
 */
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

test('both dictionaries carry the day and language keys', async () => {
  const { apply } = await loadClient();
  const dictionaries = {};
  const { ctx, registrations } = fakeContext();
  ctx.locale.register = (namespace, dicts) => {
    dictionaries[namespace] = dicts;
    return () => {};
  };
  apply(ctx, { refreshSeconds: 60 });
  assert.ok(dictionaries['token-usage'], 'the panel registers its dictionaries');

  const { en: english, 'pt-BR': portuguese } = dictionaries['token-usage'];
  // A key present in one dictionary and missing in the other would fall back to
  // the raw key name on screen, so both must agree.
  assert.deepEqual(Object.keys(english).sort(), Object.keys(portuguese).sort());

  for (const key of [
    'daySelected',
    'dayClear',
    'dayPosition',
    'dayModels',
    'noteRemoteError',
    'language',
    'used',
    'remaining',
    'limitReached',
    'noLocalUsage',
    'footerQuota',
  ]) {
    assert.equal(typeof english[key], 'string', `en has ${key}`);
    assert.equal(typeof portuguese[key], 'string', `pt-BR has ${key}`);
  }
  assert.equal(portuguese.language, 'Idioma');
  assert.equal(english.language, 'Language');
});

test('an English Harness locale selects the English dictionary', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  // "en-US" is the shape a browser locale usually has; matching it exactly
  // against "en" would silently drop the panel back to Portuguese.
  ctx.locale.getLocale = () => ({ active: 'en-US' });
  apply(ctx, { refreshSeconds: 60 });
  const panel = registrations.find((item) => item.options.name === 'main');
  const tree = panel.component(panel.options.inject());
  assert.equal(tree.props['aria-label'], 'Usage and spend');
});

test('the panel renders no day bar before the first payload', async () => {
  const { apply } = await loadClient();
  const { ctx, registrations } = fakeContext();
  apply(ctx, { refreshSeconds: 60 });
  const panel = registrations.find((item) => item.options.name === 'main');
  const tree = panel.component(panel.options.inject());
  assert.equal(tree.type, 'section');
  assert.equal(walk(tree, (node) => node.props?.['data-day'] !== undefined).length, 0);
});

test('the dictionaries cover the on-demand and membership keys too', async () => {
  const { apply } = await loadClient();
  const dictionaries = {};
  const { ctx } = fakeContext();
  ctx.locale.register = (namespace, dicts) => {
    dictionaries[namespace] = dicts;
    return () => {};
  };
  apply(ctx, { refreshSeconds: 60 });
  const { en: english, 'pt-BR': portuguese } = dictionaries['token-usage'];
  for (const key of [
    'provider',
    'purchased',
    'purchasedTitle',
    'purchasedRemaining',
    'purchasedSpent',
    'moatSaved',
    'moatApplied',
    'moatEstimate',
    'moatListPrice',
    'moatMemberPrice',
    'cycles',
    'cycleClosed',
    'notePurchasedFromSummary',
  ]) {
    assert.equal(typeof english[key], 'string', `en has ${key}`);
    assert.equal(typeof portuguese[key], 'string', `pt-BR has ${key}`);
  }
  assert.equal(english.provider, 'Provider');
  assert.equal(portuguese.provider, 'Provedor');
  assert.equal(english.purchasedTitle, 'Bought credit');
});

test('the panel keeps the provider and language memory keys apart', async () => {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  assert.ok(source.includes("'token-usage:language'"));
  assert.ok(source.includes("'token-usage:account'"));
  // The provider picker only appears when there is more than one account.
  assert.ok(source.includes('accounts.length > 1'));
});

test('the provider picker is gated on more than one account', async () => {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  const gate = source.slice(source.indexOf('accounts.length > 1'), source.indexOf('accounts.length > 1') + 400);
  assert.ok(gate.includes('value: account?.id'), 'the picker takes the account on screen');
  assert.ok(gate.includes('onChange: chooseAccount'), 'picking one switches the page');
  // Rendering it unconditionally would add a dead control to every install.
  const header = source.slice(source.indexOf('const rightGroup'), source.indexOf('return h(\n        \'section\''));
  assert.equal(header.split('h(Picker,').length - 1, 2, 'two pickers: provider and language');
});
