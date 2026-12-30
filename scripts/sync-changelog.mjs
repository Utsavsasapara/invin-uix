import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const rawArgs = process.argv.slice(2);
const includeUnreleased = rawArgs.includes('--include-unreleased');
const fileArg = rawArgs.find((a) => !a.startsWith('--'));
const sourcePath = fileArg
  ? path.resolve(fileArg)
  : path.resolve(rootDir, '../../Invin-ui/invin-ui-poc/CHANGELOG.md');
const outPath = path.resolve(rootDir, 'src/data/changelog.json');
const previewOutPath = path.resolve(rootDir, 'src/data/changelog.preview.json');

// Internal repo housekeeping, demo/docs edits, and lint/test churn
// that shouldn't appear in the public, consumer-facing What's New page.
const INTERNAL_NAME_RE =
  /^(tooling|release tooling|test suite|vitest config|docs|demo app|package\.json|icon weight audit)$/i;
const INTERNAL_NAME_SUFFIX_RE = /\s+(demo|docs)$/i;
const INTERNAL_DESC_RE =
  /(\b(build\.log|demo\.html|AUDIT_TRACKER\.md|TEST_COVERAGE\.md|PERFORMANCE_AUDIT\.md|@types\/node|eslint-disable-next-line|eslint\.config\.mjs|ESLint configuration|scripts\/check-release\.mjs|invalid _disabled\/|demo PropsTable|StickyHeaderExample|All demo info bars|Search Highlighting docs)\b|^(Demo app:|Removed unused\b|Renamed (\d+ )?unused\b|Prefixed unused\b|Renamed internal\b|Unused\s+\S+\s+component\b|FilterBuilder\s*\(internal\)))/i;

// Map display names to live demo slugs in DemoLayout.jsx
const DEMO_MAP = {
  actiontile: 'action-tile',
  groupednavrail: 'grouped-nav-rail',
  savedviews: 'saved-views',
  badgegroup: 'badge-group',
  hopchain: 'hop-chain',
  breakdownpanel: 'breakdown-panel',
  datatable: 'data-table-overview',
  statlist: 'stat-list',
  progressbarlist: 'progress-bar-list',
  command: 'command',
  commanddialog: 'command',
  kpicard: 'kpi-card',
  datepicker: 'date-picker',
  daterangepicker: 'date-picker',
  calendar: 'calendar',
  permissionmatrix: 'permission-matrix',
  chatpanel: 'chat-panel',
  transferlist: 'transfer-list',
  settingslist: 'settings-list',
  previewcard: 'preview-card',
  scorebreakdown: 'score-breakdown',
  variablepalette: 'variable-palette',
  popover: 'popover',
  healthstrip: 'health-strip',
  statusfilterbar: 'status-filter-bar',
  visibilitypanel: 'visibility-panel',
  querybar: 'query-bar',
  repeatablefield: 'repeatable-field',
  flipcard: 'flip-card',
  commentthread: 'comment-thread',
  floatingactionbutton: 'floating-action-button',
  pagination: 'pagination',
  scrollarea: 'scroll-area',
  button: 'button',
  mentioninput: 'mention-input',
  splitbutton: 'split-button',
  savebar: 'save-bar',
  inlineedit: 'inline-edit',
  ipinput: 'ip-input',
  progress: 'progress',
  segmentedprogress: 'progress',
  alert: 'alert',
  uptimebar: 'uptime-bar',
  timestamp: 'timestamp',
  durationinput: 'duration-input',
  expandabletext: 'expandable-text',
  checklist: 'checklist',
  countdown: 'countdown',
  multiselect: 'multi-select',
  segmentedcontrol: 'segmented-control',
  schedulepicker: 'schedule-picker',
  kbd: 'kbd',
  wizard: 'wizard',
  secretinput: 'secret-input',
  topbar: 'topbar',
  keyvalue: 'key-value',
  codeblock: 'code-block',
  diffviewer: 'code-block',
  logviewer: 'log-viewer',
  inputotp: 'input-otp',
  confirmdialog: 'confirm-dialog',
  emptystate: 'empty-state',
  datetimepicker: 'date-time-picker',
  timepicker: 'date-time-picker',
  dragdrop: 'drag-drop',
  slider: 'slider',
  switch: 'switch',
  badge: 'badge',
  drawer: 'drawer',
  filterbuilder: 'filter-ecosystem',
  advancedfilter: 'advanced-filter',
  centralizedsearch: 'centralized-search',
  flowbuilder: 'flow-builder',
  chart: 'chart-overview',
  tooltip: 'tooltip',
  toggle: 'toggle',
  togglegroup: 'toggle',
  stepper: 'stepper',
  timeline: 'timeline',
  collapsible: 'collapsible',
  fileupload: 'file-upload',
  resizablepanels: 'resizable',
  resizable: 'resizable',
  combobox: 'combobox',
  treeview: 'tree-view',
  alertdialog: 'alert-dialog',
  sidebar: 'sidebar-demo',
  tour: 'tour',
  spinner: 'spinner',
  separator: 'separator',
  menu: 'menu',
  tabs: 'tabs',
  dialog: 'dialog',
  dropdownmenu: 'dropdown',
  contextmenu: 'context-menu',
  hovercard: 'hover-card',
  toast: 'toast',
  input: 'input',
  textarea: 'textarea',
  label: 'label',
  table: 'table',
  breadcrumb: 'breadcrumb',
  checkbox: 'checkbox',
  radiogroup: 'radio-group',
  accordion: 'accordion',
  aspectratio: 'aspect-ratio',
  avatar: 'avatar',
  card: 'card',
  skeleton: 'skeleton',
  notificationpanel: 'notification-panel',
  jsonviewer: 'json-viewer',
  copybutton: 'copy-button',
  statuspage: 'status-page',
  errorboundary: 'error-boundary',
  numberinput: 'number-input',
  form: 'form',
  searchinput: 'search-input',
  taginput: 'tag-input',
};

function stripMd(str) {
  return str
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

function findDemoSlug(title) {
  if (!title) return undefined;
  const parts = title.split(/[\/,&()]+/).map((p) => p.replace(/[^a-z0-9]/gi, '').toLowerCase());
  for (const part of parts) {
    if (DEMO_MAP[part]) return DEMO_MAP[part];
  }
  const full = title.replace(/[^a-z0-9]/gi, '').toLowerCase();
  return DEMO_MAP[full];
}

function normalizeSection(raw) {
  const lower = raw.toLowerCase();
  if (lower.startsWith('add')) return 'added';
  if (lower.startsWith('fix')) return 'fixed';
  if (lower.startsWith('chang') || lower.startsWith('enhanc') || lower.startsWith('updat')) return 'changed';
  if (lower.startsWith('remov') || lower.startsWith('deprecat')) return 'removed';
  if (lower.startsWith('secur')) return 'security';
  return 'changed';
}

function classifyAddedType(subheading, description) {
  if (/^enhancements?/i.test(subheading)) return 'enhanced';
  if (/^new\s+components?/i.test(subheading)) return 'new';
  if (/^(added|extended|enhanced|new\s+(?:optional\s+)?(?:prop|option|key|pass-through)|the\s+\w+\s+is\s+now|now\s+|in\s+range\s+mode|selection\s+is\s+now)/i.test(description)) {
    return 'enhanced';
  }
  if (/^new\s+(?!standalone|error|prop|option|key|pass-through)/i.test(description)) {
    return 'new';
  }
  if (/\b(prop|props|slot|override|mode|option|export)\b/i.test(description) && !/\bcomponent\b/i.test(description)) {
    return 'enhanced';
  }
  return 'new';
}

const markdown = fs.readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
const lines = markdown.split('\n');

const releases = [];
let current = null;
let currentSection = 'changed';
let currentSubheading = '';

for (const rawLine of lines) {
  const line = rawLine.trim();

  // Release header: ## [1.5.3] - 2026-12-25 or ## [Unreleased]
  const relMatch = line.match(/^##\s+\[([^\]]+)\](?:\s*-\s*(.+))?$/);
  if (relMatch) {
    if (current) releases.push(current);
    const ver = relMatch[1].trim();
    const date = (relMatch[2] || '').trim() || (ver.toLowerCase() === 'unreleased' ? 'In development' : '');
    current = {
      id: ver.toLowerCase() === 'unreleased' ? 'unreleased' : ver,
      version: ver.toLowerCase() === 'unreleased' ? 'Unreleased' : `v${ver}`,
      date,
      status: ver.toLowerCase() === 'unreleased' ? 'preview' : 'released',
      entries: [],
    };
    currentSection = 'changed';
    currentSubheading = '';
    continue;
  }

  if (!current) continue;

  // Section header: ### Added / ### Fixed / ### Changed
  const secMatch = line.match(/^###\s+(.+)$/);
  if (secMatch) {
    currentSection = normalizeSection(secMatch[1].trim());
    currentSubheading = '';
    continue;
  }

  // Optional bold subheading: **New Components (16):**
  const subMatch = line.match(/^\*\*([^*]+?):?\*\*:?\s*$/);
  if (subMatch) {
    currentSubheading = subMatch[1].replace(/\s*\(\d+\)\s*$/, '').trim();
    continue;
  }

  // Bullet entry
  if (/^[-*]\s+/.test(line)) {
    const body = line.replace(/^[-*]\s+/, '').trim();
    if (!body || body === '---') continue;

    // Pattern 1: **Title**: description  OR  **Title** — description
    const boldMatch = body.match(/^\*\*([^*]+)\*\*\s*(?::|—|-)\s*(.+)$/);
    // Pattern 2: `Component` — description
    const codeMatch = !boldMatch && body.match(/^`([^`]+)`\s*(?::|—|-)\s*(.+)$/);

    let name = '';
    let description = '';
    if (boldMatch) {
      name = stripMd(boldMatch[1]);
      description = stripMd(boldMatch[2]);
    } else if (codeMatch) {
      name = stripMd(codeMatch[1]);
      description = stripMd(codeMatch[2]);
    } else {
      description = stripMd(body);
      if (currentSubheading) name = currentSubheading;
    }

    // Filter out internal repo housekeeping, demo/docs edits, and test/lint churn
    if (
      INTERNAL_NAME_RE.test(name) ||
      INTERNAL_NAME_SUFFIX_RE.test(name) ||
      INTERNAL_DESC_RE.test(description)
    ) {
      continue;
    }

    const type =
      currentSection === 'added'
        ? classifyAddedType(currentSubheading, description)
        : currentSection;

    const demo = findDemoSlug(name);
    current.entries.push({
      type,
      ...(name ? { name } : {}),
      description,
      ...(demo ? { demo } : {}),
    });
  }
}

if (current) releases.push(current);

// Drop empty placeholder releases (e.g. v1.2.0)
const nonEmpty = releases.filter((r) => r.entries.length > 0);

// Split preview (Unreleased) from published releases.
// Published releases always go to src/data/changelog.json (committed / Vercel-safe).
// Preview releases NEVER enter changelog.json; with --include-unreleased they go
// to the gitignored src/data/changelog.preview.json for local dev only.
const previewReleases = nonEmpty.filter((r) => r.status === 'preview');
const publishedReleases = nonEmpty.filter((r) => r.status !== 'preview');

// Mark the first published version as 'latest'
if (publishedReleases[0]) publishedReleases[0].status = 'latest';

// Precompute counts per release
for (const r of [...previewReleases, ...publishedReleases]) {
  r.counts = {
    total: r.entries.length,
    new: r.entries.filter((e) => e.type === 'new').length,
    enhanced: r.entries.filter((e) => e.type === 'enhanced').length,
    changed: r.entries.filter((e) => e.type === 'changed').length,
    fixed: r.entries.filter((e) => e.type === 'fixed').length,
    removed: r.entries.filter((e) => e.type === 'removed').length,
    security: r.entries.filter((e) => e.type === 'security').length,
  };
}

const generatedAt = new Date().toISOString().slice(0, 10);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(
  outPath,
  JSON.stringify({ generatedAt, releases: publishedReleases }, null, 2)
);

console.log(
  `Synced ${publishedReleases.length} published releases (${publishedReleases.reduce((s, r) => s + r.counts.total, 0)} entries) -> ${outPath}`
);
for (const r of publishedReleases) {
  console.log(
    `  ${r.version.padEnd(12)} ${String(r.date).padEnd(16)} total=${String(r.counts.total).padEnd(4)} new=${r.counts.new} enh=${r.counts.enhanced} chg=${r.counts.changed} fix=${r.counts.fixed} rem=${r.counts.removed} sec=${r.counts.security}`
  );
}

if (includeUnreleased) {
  fs.writeFileSync(
    previewOutPath,
    JSON.stringify({ generatedAt, releases: previewReleases }, null, 2)
  );
  console.log(
    `Local-only preview: wrote ${previewReleases.length} unreleased release(s) -> ${previewOutPath} (gitignored, excluded from prod builds)`
  );
} else if (previewReleases.length > 0) {
  console.log(
    `Skipped ${previewReleases.length} unreleased release(s) (production-safe default; pass --include-unreleased for local dev preview).`
  );
}
