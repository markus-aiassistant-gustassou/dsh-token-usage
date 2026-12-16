#!/usr/bin/env node
/**
 * Static checks for the bundle.
 *
 * No network and no Host: this verifies the manifest, the display resources,
 * the price profile, the patch row, and that the provider credential never
 * appears in the package. It is the cheap gate to run before installing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const warnings = [];
const checks = [];

function check(label, condition, detail = '') {
  checks.push(label);
  if (!condition) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
}

function warn(label, detail) {
  warnings.push(`${label}: ${detail}`);
}

const manifest = readJson('package.json');
check('manifest name', manifest.name === '@kara/dsh-token-usage');
check('manifest type module', manifest.type === 'module');
check('bundle patch declared', manifest.dsh?.bundle?.patch === './cordis.patch.yml');
check('client platform web', manifest.dsh?.client?.platform === 'web');
check('client export', typeof manifest.exports?.['./client'] === 'string');
check('icon export', typeof manifest.exports?.['./icon'] === 'string');
check('locale export', typeof manifest.exports?.['./locale/*.json'] === 'string');
check('main entry exists', fs.existsSync(path.join(ROOT, manifest.main)), manifest.main);
check('client entry exists', fs.existsSync(path.join(ROOT, 'client.js')));
check('patch exists', fs.existsSync(path.join(ROOT, 'cordis.patch.yml')));
check('license exists', fs.existsSync(path.join(ROOT, 'LICENSE')));
check('readme exists', fs.existsSync(path.join(ROOT, 'README.md')));

for (const file of manifest.files ?? []) {
  if (file.includes('*')) continue;
  check(`files entry ${file}`, fs.existsSync(path.join(ROOT, file)));
}

for (const locale of ['en', 'pt', 'es', 'zh']) {
  const dictionary = readJson(`locale/${locale}.json`);
  check(`locale ${locale} title`, typeof dictionary?.meta?.title === 'string' && dictionary.meta.title.length > 0);
  check(`locale ${locale} description`, typeof dictionary?.meta?.description === 'string' && dictionary.meta.description.length > 20);
}

const iconPath = path.join(ROOT, 'icon.svg');
if (fs.existsSync(iconPath)) {
  const icon = fs.readFileSync(iconPath, 'utf8');
  check('icon is svg', icon.trimStart().startsWith('<svg'));
  check('icon size', fs.statSync(iconPath).size < 256 * 1024, `${fs.statSync(iconPath).size} bytes`);
} else {
  check('icon exists', false);
}

const patch = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8');
check('patch inserts a row', patch.includes('- insert:'));
check('patch row id', patch.includes('id: token-usage'));
check('patch package name', patch.includes("name: '@kara/dsh-token-usage'"));
check('patch has remote block', patch.includes('remote:'));
check('patch names no credential', !/COMMAND_CODE_GOAT_API_KEY|apiKey|credential:/.test(patch));
check('patch names no provider host', !/commandcode\.ai/.test(patch));

const profile = readJson('pricing/command-code.json');
check('profile version', profile?.version === 1);
check('profile currency', profile?.currency === 'USD');
check('profile unit', profile?.unit === 1_000_000);
const models = Object.entries(profile?.models ?? {});
check('profile has models', models.length > 50, `${models.length}`);
for (const [id, model] of models) {
  if (!(typeof model.input === 'number' && typeof model.output === 'number')) failures.push(`profile model ${id} lacks numeric rates`);
  if (!Array.isArray(model.tiers) || model.tiers.length === 0) failures.push(`profile model ${id} lacks tiers`);
  for (const tier of model.tiers ?? []) {
    if (!tier.rates || typeof tier.rates.input !== 'number') failures.push(`profile model ${id} has a broken tier`);
    if (tier.maxPromptTokens !== null && typeof tier.maxPromptTokens !== 'number') failures.push(`profile model ${id} has a broken tier limit`);
  }
  if (model.peak !== null) {
    const windows = model.peak?.windows;
    if (!Array.isArray(windows) || windows.length === 0) failures.push(`profile model ${id} has a broken peak`);
  }
}

const SAMPLE = ['deepseek/deepseek-v4.1-flash-fast', 'gpt-5.6-luna', 'claude-sonnet-5-5'];
const uncovered = SAMPLE.filter((id) => profile.models[id] === undefined);
check('profile covers the common models', uncovered.length === 0, uncovered.join(', '));

const goProfile = readJson('pricing/opencode-go.json');
check('OpenCode profile version', goProfile?.version === 1);
check('OpenCode profile account', goProfile?.account === 'opencode-go');
check('OpenCode profile currency', goProfile?.currency === 'USD');
check('OpenCode profile unit', goProfile?.unit === 1_000_000);
const goModels = Object.entries(goProfile?.models ?? {});
check('OpenCode profile has models', goModels.length > 20, `${goModels.length}`);
for (const [id, model] of goModels) {
  if (!(typeof model.input === 'number' && typeof model.output === 'number')) failures.push(`OpenCode model ${id} lacks numeric rates`);
  if (!Array.isArray(model.tiers) || model.tiers.length === 0) failures.push(`OpenCode model ${id} lacks tiers`);
  if (model.peak !== null) {
    const windows = model.peak?.windows;
    if (!Array.isArray(windows) || windows.length === 0) failures.push(`OpenCode model ${id} has a broken peak`);
    if (!Array.isArray(model.peak?.days) || model.peak.days.length === 0) failures.push(`OpenCode model ${id} has a broken peak day`);
  }
}
check('OpenCode profile covers the configured chat model', goProfile?.models?.['deepseek-v4.1-flash'] !== undefined);
check('OpenCode profile has a peak window', goProfile?.models?.['deepseek-v4.1-flash']?.peak !== null);
check(
  'OpenCode skipped models give a reason',
  Array.isArray(goProfile?.skipped) && goProfile.skipped.every((item) => typeof item?.model === 'string' && typeof item?.reason === 'string'),
);

const credentials = readCredentials();
if (credentials.length > 0) {
  const leaks = [];
  for (const file of walk(ROOT)) {
    if (file.endsWith('.json') && file.includes('/pricing/')) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const secret of credentials) {
      if (text.includes(secret)) {
        leaks.push(path.relative(ROOT, file));
        break;
      }
    }
  }
  check('credentials never appear in the package', leaks.length === 0, leaks.join(', '));
} else {
  warn('credential', 'nenhuma credencial encontrada para a checagem de vazamento');
}

const client = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8');
check('client uses the module loader', client.includes('window.__ModuleLoader__.load'));
check('client registers the main slot', client.includes("name: 'main'"));
check('client registers the sidebar entry', client.includes("name: 'sidebar.panellist'"));
check('client uses theme tokens', client.includes('var(--dsw-alias-'));
check('client uses shared primitives', client.includes("require('@deepseek-ai/dsh-client-ui-primitives/client')"));
const clientRequires = [...client.matchAll(/require\(['"]([^'"]+)['"]\)/g)].map((match) => match[1]);
check(
  'client only requires React and the shared primitives',
  clientRequires.every(
    (specifier) => specifier === 'react' || specifier === '@deepseek-ai/dsh-client-ui-primitives/client',
  ),
);
check('client has no native single select', !/h\(\s*['"]select['"]/.test(client) && !client.includes('<select'));
check('client uses the searchable single select', client.includes('data-searchable-select') && client.includes('createSearchableSelect'));
check('client uses the native switch', /h\(\s*Switch,/.test(client));
check('client uses the native tabs', /h\(\s*SegmentedTabs,/.test(client) && /h\(\s*SegmentedControl,/.test(client));
check(
  'client uses native buttons, tooltips and tags',
  /h\(\s*Button,/.test(client) && /h\(\s*Tooltip,/.test(client) && /h\(\s*Tag,/.test(client),
);
check(
  'client has the settings gear shortcut',
  client.includes('data-plugin-settings-shortcut') &&
    client.includes('IconSettingsOutlineRegular') &&
    client.includes('openPluginSettings'),
);
check(
  'client registers the bundle settings page',
  client.includes("name: 'plugins.bundle.config'") && client.includes("'data-plugin-settings': true"),
);
check('client registers four dictionaries', client.includes('ctx.locale.register(NS, { en, pt, es, zh })'));
check('client has no legacy language picker', !client.includes('token-usage:language') && !client.includes('function Picker'));

// The day drill-down is a 1.1 feature; a regression here is invisible until
// someone clicks a bar. The language selector moved to the shell locale.
check('client has clickable day bars', client.includes("'data-day': item.date"));
check('client marks the picked bar', client.includes("'aria-pressed': isSelected"));
check('client renders the day card', client.includes('function DayDetail'));
const summarySource = fs.readFileSync(path.join(ROOT, 'lib/summary.js'), 'utf8');
check('summary notes are codes, not sentences', !summarySource.includes('Leitura oficial indispon'));

// 1.2: on-demand credit, the membership price list and the provider picker.
check('profile declares the membership list', profile?.membership?.label === 'MOAT');
check('profile carries member rates', Object.values(profile?.models ?? {}).some((model) => model.memberRates !== undefined));
check('profile maps every MOAT slug to a model', Object.values(profile?.priceKeys ?? {}).every((id) => profile.models[id] !== undefined));
check('client has a provider picker', client.includes('accounts.length > 1') && client.includes('chooseAccount'));
check('client remembers the provider', client.includes('token-usage:account'));
check('client renders the purchased card', client.includes('function PurchasedCard'));
check('client renders the membership card', client.includes('function MoatCard'));
check('client renders the cycle history', client.includes('function CyclesSection'));
check('the credit history module ships', fs.existsSync(path.join(ROOT, 'lib/credits-ledger.js')));
const ledgerSource = fs.readFileSync(path.join(ROOT, 'lib/credits-ledger.js'), 'utf8');
check('the credit history never stores a credential', !/api[_-]?key|bearer/i.test(ledgerSource));
const patchSource = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8');
check('the patch still names no credential or provider host', !/COMMAND_CODE|api\.commandcode|sk-/.test(patchSource));

// 1.3: OpenCode Go percentage quota, discovery without a base URL and local
// estimates from the public Go price list.
check('the OpenCode adapter ships', fs.existsSync(path.join(ROOT, 'lib/adapters/opencode-go.js')));
const adapterIndex = fs.readFileSync(path.join(ROOT, 'lib/adapters/index.js'), 'utf8');
check('the OpenCode adapter is registered', adapterIndex.includes('opencode-go'));
const discoverySource = fs.readFileSync(path.join(ROOT, 'lib/discovery.js'), 'utf8');
check('discovery accepts a provider id without a base URL', discoverySource.includes('providerIds') && discoverySource.includes('byProviderId'));
check('discovery carries the quota unit', discoverySource.includes('quotaUnit'));
const opencodeAdapter = fs.readFileSync(path.join(ROOT, 'lib/adapters/opencode-go.js'), 'utf8');
check('the OpenCode adapter identifies its client', opencodeAdapter.includes("'user-agent'"));
check('the OpenCode adapter treats a percent window as percent', opencodeAdapter.includes("unit: 'percent'"));
check('the OpenCode adapter never holds a literal key', !/sk-|OPENCODE_GO_API_KEY\s*=/.test(opencodeAdapter));
check('the summary knows percentage accounts', summarySource.includes("account.quotaUnit === 'percent'"));
const clientSource = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8');
check('the client renders percentage meters', clientSource.includes("window.unit === 'percent'") && clientSource.includes('usedPercent'));
check('the client keeps meters visible without local usage', clientSource.includes('noLocalUsage') && clientSource.includes('hasQuota'));
check('the client labels estimates on quota-only plans', clientSource.includes('footerQuota'));
check('the OpenCode price builder ships', fs.existsSync(path.join(ROOT, 'scripts/build-opencode-pricing.mjs')));
check(
  'the OpenCode price profile has no membership block',
  goProfile?.membership === null,
);

console.log(`${checks.length} checagens, ${failures.length} falha(s), ${warnings.length} aviso(s)`);
for (const warning of warnings) console.log(`aviso: ${warning}`);
for (const failure of failures) console.log(`falha: ${failure}`);
process.exit(failures.length === 0 ? 0 : 1);

function readJson(relative) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, relative), 'utf8'));
  } catch {
    return null;
  }
}

function readCredentials() {
  try {
    const text = fs.readFileSync('/root/.dsh/.credentials.yaml', 'utf8');
    const values = [];
    for (const match of text.matchAll(/^\s{2}[A-Z][A-Z0-9_]*:\s*(\S+)\s*$/gm)) {
      const value = match[1].replace(/^['"]|['"]$/g, '');
      if (value.length >= 20) values.push(value);
    }
    return values;
  } catch {
    return [];
  }
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      yield* walk(full);
    } else if (entry.isFile()) {
      yield full;
    }
  }
}
