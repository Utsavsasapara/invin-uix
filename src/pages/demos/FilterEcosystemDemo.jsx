import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable } from '../../components/PlaygroundSection.jsx';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Switch } from 'invin-uix/ui/switch';
import { Label } from 'invin-uix/ui/label';
import { Textarea } from 'invin-uix/ui/textarea';
import { Alert, AlertTitle, AlertDescription } from 'invin-uix/ui/alert';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { DataTable } from 'invin-uix/ui/data-table';
import { ShieldWarning, WarningCircle, ShieldCheck, ArrowCounterClockwise, X as XIcon, Funnel, MagnifyingGlass } from 'invin-uix/ui/icons';
import {
  AdvancedFilter,
  applyFilterGroup,
  validateFilterGroup,
  normalizeFilterGroup,
  serializeFilterGroup,
  deserializeFilterGroup,
  getDefaultRegistry,
  BUILT_IN_OPERATORS,
} from 'invin-uix';
import {
  parseDQL,
  serializeDQL,
  createDQLAdapter,
  createJSONLogicAdapter,
  serializeWithWarnings,
} from 'invin-uix/ui/advanced-filter';
import {
  SECURITY_ALERTS,
  ALERT_FIELDS,
  ALERT_REGISTRY,
  CUSTOM_OPERATORS,
  cond,
  group,
  emptyGroup,
  stripIds,
  describeGroup,
  hasEmptyNestedGroup,
  referenceFilter,
  referenceSearch,
  idList,
  CheckBadge,
  JsonBlock,
  ResultTable,
  EventLog,
  useEventLog,
  useRenderedAlertCount,
  alertColumns,
} from './filterEcosystemShared.jsx';

// Developer-facing technical limitation / consideration callout
function KnownLimitation({ title, children }) {
  return (
    <Alert variant="warning" size="compact" role="note">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <div className="space-y-2 text-[13px]">{children}</div>
      </AlertDescription>
    </Alert>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Shared helpers for this page
// ═══════════════════════════════════════════════════════════════════════════

const ROWS = SECURITY_ALERTS;
const COLUMNS = alertColumns();
const COLUMN_IDS = COLUMNS.map((c) => c.id);

/** What DataTable and AdvancedFilter Apply do: normalize first, then evaluate. */
function runEngine(g) {
  return applyFilterGroup(ROWS, normalizeFilterGroup(g, ALERT_FIELDS, ALERT_REGISTRY), ALERT_FIELDS, ALERT_REGISTRY);
}

const expectedCount = (g) => referenceFilter(ROWS, g).length;
const byPredicate = (predicate) => ROWS.filter(predicate).length;

function ControlSelect({ id, label, value, onChange, options }) {
  return (
    <div className="min-w-[140px] space-y-1">
      <Label htmlFor={id} className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted-foreground)]">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} size="sm" className="w-full" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ControlSwitch({ id, label, checked, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <Switch id={id} size="sm" checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id} className="text-[13px]">{label}</Label>
    </div>
  );
}

function Panel({ title, children, className = '' }) {
  return (
    <div className={`min-w-0 space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] p-3 ${className}`}>
      {title && <p className="text-caption font-semibold text-[var(--foreground)]">{title}</p>}
      {children}
    </div>
  );
}

function SectionNote({ children }) {
  return <p className="text-[12px] text-[var(--muted-foreground)]">{children}</p>;
}

/** Wraps a builder so wide condition rows scroll inside the card instead of the page. */
function BuilderFrame({ children, label }) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)] p-3" data-builder-frame={label}>
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. BASIC FILTER ENGINE
// ═══════════════════════════════════════════════════════════════════════════

const ENGINE_PRESETS = [
  {
    key: 'high-not-quarantined',
    label: 'High AND not quarantined',
    group: group('and', [cond('severity', 'equals', 'high'), cond('quarantined', 'isFalse')]),
    predicate: (r) => r.severity === 'high' && r.quarantined === false,
  },
  {
    key: 'high-or-medium',
    label: 'High OR medium',
    group: group('or', [cond('severity', 'equals', 'high'), cond('severity', 'equals', 'medium')]),
    predicate: (r) => r.severity === 'high' || r.severity === 'medium',
  },
  {
    key: 'nested',
    label: 'Open AND (risk ≥ 90 OR tag ransomware)',
    group: group('and', [
      cond('status', 'equals', 'open'),
      group('or', [cond('riskScore', 'gte', 90), cond('tags', 'inList', ['ransomware'])]),
    ]),
    predicate: (r) => r.status === 'open' && (r.riskScore >= 90 || r.tags.includes('ransomware')),
  },
  {
    key: 'invalid',
    label: 'Invalid filter',
    group: group('and', [cond('', 'equals', 'x'), cond('severity', 'equals', ''), cond('owner', 'equals', 'x')]),
    expectedErrors: ['Field is required', 'Value is required', 'Unknown field: owner'],
  },
];

const ENGINE_CODE = `import {
  applyFilterGroup, validateFilterGroup, normalizeFilterGroup,
  serializeFilterGroup, deserializeFilterGroup, getDefaultRegistry,
} from 'invin-uix';

const fields = [
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status', label: 'Status', type: 'select', options: ['open', 'investigating', 'closed'] },
  { name: 'riskScore', label: 'Risk', type: 'number' },
  { name: 'tags', label: 'Tags', type: 'multiselect', options: ['ransomware', 'phishing'] },
];

const rows = [
  { id: 1, severity: 'critical', status: 'open', riskScore: 97, tags: ['ransomware'] },
  { id: 2, severity: 'high', status: 'investigating', riskScore: 72, tags: ['cloud'] },
];

// Open AND (risk >= 90 OR tag ransomware)
const filter = {
  type: 'group', id: 'root', combinator: 'and',
  rules: [
    { type: 'condition', id: 'c1', field: 'status', operator: 'equals', value: 'open' },
    { type: 'group', id: 'g1', combinator: 'or', rules: [
      { type: 'condition', id: 'c2', field: 'riskScore', operator: 'gte', value: 90 },
      { type: 'condition', id: 'c3', field: 'tags', operator: 'inList', value: ['ransomware'] },
    ] },
  ],
};

const registry = getDefaultRegistry();

// 1. Validate — returns ALL errors, never throws
const { valid, errors } = validateFilterGroup(filter, fields, registry);

// 2. IMPORTANT: normalize before evaluating. It coerces string values and
//    removes empty nested groups (raw applyFilterGroup treats them as "match all").
const normalized = normalizeFilterGroup(filter, fields, registry);

// 3. Evaluate — pure, never mutates rows
const matches = valid ? applyFilterGroup(rows, normalized, fields, registry) : [];

// 4. Persist — stable JSON for URLs, saved views and API payloads
const json = serializeFilterGroup(filter);
const restored = deserializeFilterGroup(json); // FilterGroup | null`;

function EngineSection() {
  const [presetKey, setPresetKey] = useState(ENGINE_PRESETS[0].key);
  const preset = ENGINE_PRESETS.find((p) => p.key === presetKey);
  const validation = useMemo(() => validateFilterGroup(preset.group, ALERT_FIELDS, ALERT_REGISTRY), [preset]);
  const normalized = useMemo(() => normalizeFilterGroup(preset.group, ALERT_FIELDS, ALERT_REGISTRY), [preset]);
  const matches = useMemo(
    () => (validation.valid ? applyFilterGroup(ROWS, normalized, ALERT_FIELDS, ALERT_REGISTRY) : []),
    [validation, normalized]
  );
  const json = serializeFilterGroup(preset.group);
  const restored = deserializeFilterGroup(json);
  const roundTrip = restored && serializeFilterGroup(restored) === json ? 'identical' : 'different';

  return (
    <PlaygroundSection
      title="1. Basic Filter Engine"
      description="The React-free engine: validate, normalize, evaluate and persist a FilterGroup tree. Use it directly when you filter data outside a DataTable (lists, charts, exports, workers) or on a Node server. Each preset compares the engine result with an independent plain-JS predicate."
      code={ENGINE_CODE}
    >
      <div className="space-y-4" data-section="engine">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Engine presets">
          {ENGINE_PRESETS.map((p) => (
            <Button
              key={p.key}
              size="sm"
              variant={p.key === presetKey ? 'primary' : 'outline'}
              aria-pressed={p.key === presetKey}
              onClick={() => setPresetKey(p.key)}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <JsonBlock label={`FilterGroup — ${describeGroup(preset.group)}`} value={JSON.parse(json)} />
          <div className="min-w-0 space-y-3">
            <Panel title="validateFilterGroup()">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 p-2 rounded-[var(--radius-sm)] bg-[var(--secondary)]/30 border border-[var(--border)]/50">
                  <span className="text-[12px] font-medium text-[var(--muted-foreground)]">Filter Structure:</span>
                  <Badge variant={validation.valid ? 'success' : 'destructive'} size="sm">
                    {validation.valid ? 'Valid Filter' : `Invalid · ${validation.errors.length} error(s)`}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-2 p-2 rounded-[var(--radius-sm)] bg-[var(--background)] border border-[var(--border)]">
                  <span className="text-[12px] font-medium text-[var(--muted-foreground)]">Engine Test:</span>
                  {preset.expectedErrors ? (
                    <CheckBadge
                      label="Error Detection"
                      expected={preset.expectedErrors.join(' | ')}
                      actual={validation.errors.map((e) => e.message).join(' | ')}
                    />
                  ) : (
                    <Badge variant="outline" size="sm" className="border-[var(--ok)]/40 text-[var(--ok)]">
                      PASS — No errors found
                    </Badge>
                  )}
                </div>
              </div>

              {validation.errors.length > 0 && (
                <div className="mt-2.5 rounded-[var(--radius-sm)] border border-[var(--error)]/30 bg-[var(--error-wash)] p-2.5">
                  <p className="text-[11px] font-semibold text-[var(--error)] uppercase tracking-wide mb-1.5">
                    Validation Diagnostics ({validation.errors.length})
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[12px] text-[var(--foreground)]">
                    {validation.errors.map((e, i) => (
                      <li key={`${e.conditionId}-${i}`}>
                        <span className="font-medium text-[var(--error)]">{e.message}</span>{' '}
                        <span className="text-[var(--muted-foreground)] font-mono text-[11px]">
                          ({e.conditionId || 'no field'})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Panel>
            <Panel title="serializeFilterGroup → deserializeFilterGroup">
              <div className="flex items-center justify-between gap-2 p-2 rounded-[var(--radius-sm)] bg-[var(--secondary)]/30 border border-[var(--border)]/50">
                <span className="text-[12px] font-medium text-[var(--muted-foreground)]">Round-trip Fidelity:</span>
                <CheckBadge label="Status" expected="identical" actual={roundTrip} />
              </div>
            </Panel>
          </div>
        </div>
        {validation.valid ? (
          <ResultTable rows={matches} expected={byPredicate(preset.predicate)} label="applyFilterGroup(normalized)" />
        ) : (
          <SectionNote>Not evaluated: an invalid filter must not be applied. The UI blocks Apply in the same way.</SectionNote>
        )}
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. ALL 7 FIELD TYPES
// ═══════════════════════════════════════════════════════════════════════════

const TYPE_PRESETS = [
  { key: 'text', label: 'text', group: group('and', [cond('title', 'contains', 'ransomware')]) },
  { key: 'number', label: 'number', group: group('and', [cond('riskScore', 'between', ['60', '80'])]) },
  { key: 'date', label: 'date', group: group('and', [cond('detectedOn', 'dateBefore', '2026-10-15')]) },
  { key: 'datetime', label: 'datetime', group: group('and', [cond('lastSeenAt', 'datetimeAfter', '2026-11-15T12:00')]) },
  { key: 'select', label: 'select', group: group('and', [cond('severity', 'inList', ['critical', 'high'])]) },
  { key: 'multiselect', label: 'multiselect', group: group('and', [cond('tags', 'inList', ['phishing'])]) },
  { key: 'boolean', label: 'boolean', group: group('and', [cond('quarantined', 'isTrue')]) },
];

/** Operators per type, derived from the public BUILT_IN_OPERATORS[].fieldTypes ([] = every type). */
function builtInOperatorsFor(type) {
  return BUILT_IN_OPERATORS.filter((op) => op.fieldTypes.length === 0 || op.fieldTypes.includes(type)).map((op) => op.id);
}

const FIELD_TYPES_CODE = `import { AdvancedFilter, applyFilterGroup, normalizeFilterGroup } from 'invin-uix';
import { useState } from 'react';

// One field per type — all 7 FilterFieldType values
const fields = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'riskScore', label: 'Risk', type: 'number', metadata: { unit: 'pts' } },
  { name: 'detectedOn', label: 'Detected', type: 'date' },          // 'YYYY-MM-DD'
  { name: 'lastSeenAt', label: 'Last Seen', type: 'datetime' },     // full timestamp
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'tags', label: 'Tags', type: 'multiselect', options: ['ransomware', 'phishing', 'cloud'] },
  { name: 'quarantined', label: 'Quarantined', type: 'boolean' },   // no value input
];

const rows = [
  { id: 1, title: 'Ransomware beacon', riskScore: 97, detectedOn: '2026-11-17',
    lastSeenAt: '2026-11-17T08:15:00Z', severity: 'critical', tags: ['ransomware'], quarantined: true },
];

// Uncontrolled: defaultValue seeds the builder; the component owns committed state.
const initial = {
  type: 'group', id: 'root', combinator: 'and',
  rules: [{ type: 'condition', id: 'c1', field: 'riskScore', operator: 'between', value: ['60', '80'] }],
};

export function FieldTypesExample() {
  const [committed, setCommitted] = useState(initial);
  // IMPORTANT: UI values are strings ('60'). normalizeFilterGroup coerces them per field type.
  const visible = applyFilterGroup(rows, normalizeFilterGroup(committed, fields), fields);
  return (
    <>
      <AdvancedFilter
        fields={fields}
        mode="inline"
        defaultValue={initial}
        onApply={(group) => setCommitted(group)}
        onReset={() => setCommitted({ type: 'group', id: 'root', combinator: 'and', rules: [] })}
      />
      <p>{visible.length} matching alerts</p>
    </>
  );
}`;

function FieldTypesSection() {
  const [presetKey, setPresetKey] = useState('number');
  const preset = TYPE_PRESETS.find((p) => p.key === presetKey);
  const [committed, setCommitted] = useState(preset.group);
  const loadPreset = (p) => {
    setPresetKey(p.key);
    setCommitted(p.group);
  };
  const rows = useMemo(() => runEngine(committed), [committed]);

  const dateCheck = useMemo(() => {
    const onDay = group('and', [cond('detectedOn', 'dateEquals', '2026-11-17')]);
    const sameDayRange = group('and', [cond('lastSeenAt', 'datetimeBetween', ['2026-11-17T00:00:00Z', '2026-11-17T23:59:59Z'])]);
    const afterNoon = group('and', [cond('lastSeenAt', 'datetimeAfter', '2026-11-17T12:00:00Z')]);
    return [
      { label: 'Detected IS_ON 2026-11-17 (date)', actual: runEngine(onDay).length, expected: byPredicate((r) => r.detectedOn === '2026-11-17') },
      { label: 'Last Seen between 00:00Z and 23:59:59Z on 2026-11-17 (datetime)', actual: runEngine(sameDayRange).length, expected: byPredicate((r) => r.lastSeenAt.startsWith('2026-11-17')) },
      { label: 'Last Seen after 2026-11-17T12:00Z (datetime)', actual: runEngine(afterNoon).length, expected: byPredicate((r) => Date.parse(r.lastSeenAt) > Date.parse('2026-11-17T12:00:00Z')) },
    ];
  }, []);

  return (
    <PlaygroundSection
      title="2. All 7 Field Types"
      description="text, number, date, datetime, select, multiselect and boolean each get their own value editor: text input, number input, date picker, datetime-local, single select, tag picker, and no input for boolean. Use the type that matches the data so the right operators and editor appear. Load a preset, edit it, then click Apply."
      code={FIELD_TYPES_CODE}
    >
      <div className="space-y-4" data-section="field-types">
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
          <table className="w-full text-[12px]">
            <caption className="sr-only">Field catalog</caption>
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50 text-left">
                <th scope="col" className="px-2 py-1.5">name</th>
                <th scope="col" className="px-2 py-1.5">type</th>
                <th scope="col" className="px-2 py-1.5">metadata</th>
                <th scope="col" className="px-2 py-1.5">operators (field.operators or BUILT_IN_OPERATORS by type)</th>
              </tr>
            </thead>
            <tbody>
              {ALERT_FIELDS.map((f) => (
                <tr key={f.name} className="border-b border-[var(--border)] last:border-0 align-top">
                  <td className="px-2 py-1.5 font-mono">{f.name}</td>
                  <td className="px-2 py-1.5"><Badge variant="outline" size="sm">{f.type}</Badge></td>
                  <td className="px-2 py-1.5 font-mono text-[11px]">{JSON.stringify(f.metadata)}</td>
                  <td className="px-2 py-1.5 text-[11px]">{(f.operators ?? builtInOperatorsFor(f.type)).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Field type presets">
          <span className="text-[12px] text-[var(--muted-foreground)]">Load preset:</span>
          {TYPE_PRESETS.map((p) => (
            <Button key={p.key} size="sm" variant={p.key === presetKey ? 'primary' : 'outline'} aria-pressed={p.key === presetKey} onClick={() => loadPreset(p)}>
              {p.label}
            </Button>
          ))}
        </div>
        <BuilderFrame label="field-types">
          <AdvancedFilter
            key={presetKey}
            fields={ALERT_FIELDS}
            operatorRegistry={ALERT_REGISTRY}
            mode="inline"
            defaultValue={preset.group}
            onApply={(g) => setCommitted(g)}
            onReset={() => setCommitted(emptyGroup())}
            aria-label="Field types filter"
          />
        </BuilderFrame>
        <ResultTable rows={rows} expected={expectedCount(committed)} label={`Committed — ${describeGroup(committed)}`} />
        <Panel title="date vs datetime on the same calendar day">
          <ul className="space-y-1 text-[13px]">
            {dateCheck.map((c) => (
              <li key={c.label} className="flex flex-wrap items-center gap-2">
                <span>{c.label}</span>
                <CheckBadge expected={c.expected} actual={c.actual} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. BUILT-IN OPERATORS
// ═══════════════════════════════════════════════════════════════════════════

const t = (v) => Date.parse(v);
const OPERATOR_SAMPLES = {
  equals: { field: 'severity', value: 'critical', predicate: (r) => r.severity === 'critical' },
  notEquals: { field: 'severity', value: 'low', predicate: (r) => r.severity !== 'low' },
  contains: { field: 'title', value: 'ransomware', predicate: (r) => r.title.toLowerCase().includes('ransomware') },
  notContains: { field: 'title', value: 'phishing', predicate: (r) => !r.title.toLowerCase().includes('phishing') },
  startsWith: { field: 'title', value: 'ransomware', predicate: (r) => r.title.toLowerCase().startsWith('ransomware') },
  endsWith: { field: 'title', value: 'server', predicate: (r) => r.title.toLowerCase().endsWith('server') },
  lt: { field: 'riskScore', value: 20, predicate: (r) => r.riskScore < 20 },
  lte: { field: 'riskScore', value: 20, predicate: (r) => r.riskScore <= 20 },
  gt: { field: 'riskScore', value: 90, predicate: (r) => r.riskScore > 90 },
  gte: { field: 'riskScore', value: 90, predicate: (r) => r.riskScore >= 90 },
  between: { field: 'riskScore', value: [40, 60], predicate: (r) => r.riskScore >= 40 && r.riskScore <= 60 },
  notBetween: { field: 'riskScore', value: [40, 60], predicate: (r) => r.riskScore < 40 || r.riskScore > 60 },
  inList: { field: 'severity', value: ['critical', 'high'], predicate: (r) => ['critical', 'high'].includes(r.severity) },
  notInList: { field: 'severity', value: ['critical', 'high'], predicate: (r) => !['critical', 'high'].includes(r.severity) },
  isEmpty: { field: 'assignee', value: null, predicate: (r) => r.assignee === null || r.assignee === '' },
  isNotEmpty: { field: 'assignee', value: null, predicate: (r) => r.assignee !== null && r.assignee !== '' },
  dateEquals: { field: 'detectedOn', value: '2026-11-17', predicate: (r) => r.detectedOn === '2026-11-17' },
  dateBefore: { field: 'detectedOn', value: '2026-10-10', predicate: (r) => t(r.detectedOn) < t('2026-10-10') },
  dateAfter: { field: 'detectedOn', value: '2026-11-10', predicate: (r) => t(r.detectedOn) > t('2026-11-10') },
  dateBetween: { field: 'detectedOn', value: ['2026-10-20', '2026-11-05'], predicate: (r) => t(r.detectedOn) >= t('2026-10-20') && t(r.detectedOn) <= t('2026-11-05') },
  datetimeEquals: { field: 'lastSeenAt', value: '2026-11-17T08:15:00Z', predicate: (r) => t(r.lastSeenAt) === t('2026-11-17T08:15:00Z') },
  datetimeBefore: { field: 'lastSeenAt', value: '2026-10-10T00:00:00Z', predicate: (r) => t(r.lastSeenAt) < t('2026-10-10T00:00:00Z') },
  datetimeAfter: { field: 'lastSeenAt', value: '2026-11-17T00:00:00Z', predicate: (r) => t(r.lastSeenAt) > t('2026-11-17T00:00:00Z') },
  datetimeBetween: { field: 'lastSeenAt', value: ['2026-11-01T00:00:00Z', '2026-11-10T23:59:59Z'], predicate: (r) => t(r.lastSeenAt) >= t('2026-11-01T00:00:00Z') && t(r.lastSeenAt) <= t('2026-11-10T23:59:59Z') },
  isTrue: { field: 'quarantined', value: null, predicate: (r) => r.quarantined === true },
  isFalse: { field: 'quarantined', value: null, predicate: (r) => r.quarantined === false },
};

const EXTRA_OPERATOR_CHECKS = [
  { id: 'isEmpty', note: 'multiselect []', field: 'tags', value: null, predicate: (r) => r.tags.length === 0 },
  { id: 'isEmpty', note: "text ''", field: 'title', value: null, predicate: (r) => r.title === '' },
];

const OPERATORS_CODE = `import { BUILT_IN_OPERATORS, applyFilterGroup, getDefaultRegistry } from 'invin-uix';

// All 26 built-in operators: { id, label, valueArity, fieldTypes, evaluate }
// valueArity: 0 = no value, 1 = single value, 2 = [from, to], -1 = list
BUILT_IN_OPERATORS.forEach((op) => console.log(op.id, op.valueArity, op.fieldTypes));

const fields = [{ name: 'riskScore', label: 'Risk', type: 'number' }];
const rows = [{ id: 1, riskScore: 45 }, { id: 2, riskScore: 97 }];

// One condition per operator, evaluated directly
const between = {
  type: 'group', id: 'root', combinator: 'and',
  rules: [{ type: 'condition', id: 'c1', field: 'riskScore', operator: 'between', value: [40, 60] }],
};
applyFilterGroup(rows, between, fields, getDefaultRegistry()); // -> [{ id: 1, riskScore: 45 }]

// IMPORTANT: fieldTypes: [] means "every type" (isEmpty / isNotEmpty).
// isEmpty matches null, undefined, '' and [] — but not 0 or false.`;

function OperatorsSection() {
  const rows = useMemo(() => {
    const main = BUILT_IN_OPERATORS.map((op) => {
      const s = OPERATOR_SAMPLES[op.id];
      const g = group('and', [cond(s.field, op.id, s.value)]);
      return { key: op.id, op, sample: s, actual: applyFilterGroup(ROWS, g, ALERT_FIELDS, getDefaultRegistry()).length, expected: byPredicate(s.predicate) };
    });
    const extra = EXTRA_OPERATOR_CHECKS.map((x) => {
      const op = BUILT_IN_OPERATORS.find((o) => o.id === x.id);
      const g = group('and', [cond(x.field, x.id, x.value)]);
      return { key: `${x.id}-${x.note}`, op, sample: x, note: x.note, actual: applyFilterGroup(ROWS, g, ALERT_FIELDS, getDefaultRegistry()).length, expected: byPredicate(x.predicate) };
    });
    return [...main, ...extra];
  }, []);

  return (
    <PlaygroundSection
      title="3. Built-in Operators"
      description="All 26 operators in BUILT_IN_OPERATORS with their arity and the field types they accept. Every row runs one condition against the 24-alert dataset and compares the engine count with a plain-JS predicate. Use this table to pick the right operator id when you build filters in code."
      code={OPERATORS_CODE}
    >
      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]" data-section="operators">
        <table className="w-full text-[12px]">
          <caption className="sr-only">Built-in operator checks</caption>
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50 text-left">
              <th scope="col" className="px-2 py-1.5">id</th>
              <th scope="col" className="px-2 py-1.5">label</th>
              <th scope="col" className="px-2 py-1.5">arity</th>
              <th scope="col" className="px-2 py-1.5">fieldTypes</th>
              <th scope="col" className="px-2 py-1.5">sample condition</th>
              <th scope="col" className="px-2 py-1.5">check</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-[var(--border)] last:border-0" data-operator={r.op.id}>
                <td className="px-2 py-1.5 font-mono">{r.op.id}{r.note ? ` (${r.note})` : ''}</td>
                <td className="px-2 py-1.5">{r.op.label}</td>
                <td className="px-2 py-1.5 font-mono">{r.op.valueArity}</td>
                <td className="px-2 py-1.5">{r.op.fieldTypes.length ? r.op.fieldTypes.join(', ') : 'all'}</td>
                <td className="px-2 py-1.5 font-mono text-[11px]">{r.sample.field} {r.op.id}{r.sample.value === null ? '' : ` ${JSON.stringify(r.sample.value)}`}</td>
                <td className="px-2 py-1.5"><CheckBadge compact expected={r.expected} actual={r.actual} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 4. CUSTOM OPERATOR REGISTRY
// ═══════════════════════════════════════════════════════════════════════════

const CUSTOM_PRESETS = [
  { key: 'arity0', label: 'Arity 0 — is critical risk', group: group('and', [cond('riskScore', 'isCriticalRisk')]), predicate: (r) => r.riskScore >= 90 },
  { key: 'arity1', label: 'Arity 1 — matches pattern', group: group('and', [cond('title', 'matchesPattern', '^ransom')]), predicate: (r) => /^ransom/i.test(r.title) },
  { key: 'arity2', label: 'Arity 2 — is near', group: group('and', [cond('riskScore', 'scoreNear', ['70', '5'])]), predicate: (r) => Math.abs(r.riskScore - 70) <= 5 },
  { key: 'arityN', label: 'Arity −1 — has all of', group: group('and', [cond('tags', 'hasAllTags', ['ransomware', 'exfiltration'])]), predicate: (r) => ['ransomware', 'exfiltration'].every((x) => r.tags.includes(x)) },
];

const VALIDATION_CASES = [
  { label: 'Risk equals 150 (field validate)', condition: cond('riskScore', 'equals', '150'), expected: ['Risk must be a number between 0 and 100'] },
  { label: "Title matches pattern '[a' (operator validate)", condition: cond('title', 'matchesPattern', '[a'), expected: ['Invalid pattern:'] },
  { label: "Title contains 'a' (field min length)", condition: cond('title', 'contains', 'a'), expected: ['Enter at least 2 characters'] },
  { label: 'Risk is near [70, -1] (operator validate)', condition: cond('riskScore', 'scoreNear', ['70', '-1']), expected: ['Tolerance must be a number ≥ 0'] },
  { label: "Severity equals '' (required value)", condition: cond('severity', 'equals', ''), expected: ['Value is required'] },
  { label: "Title matches pattern '[' (operator AND field validate fail)", condition: cond('title', 'matchesPattern', '['), expected: ['Invalid pattern:', 'Enter at least 2 characters'] },
];

const CUSTOM_CODE = `import { AdvancedFilter, extendOperatorRegistry, getDefaultRegistry } from 'invin-uix';

// One custom operator per arity. evaluate() must never throw.
// IMPORTANT: UI values arrive as strings — coerce them yourself.
const customOperators = [
  { id: 'isCriticalRisk', label: 'is critical risk', valueArity: 0, fieldTypes: ['number'],
    evaluate: (cell) => Number(cell) >= 90 },
  { id: 'matchesPattern', label: 'matches pattern', valueArity: 1, fieldTypes: ['text'],
    evaluate: (cell, v) => { try { return new RegExp(String(v), 'i').test(String(cell ?? '')); } catch { return false; } },
    validate: (v) => { try { new RegExp(String(v)); return null; } catch (e) { return 'Invalid pattern: ' + e.message; } } },
  { id: 'scoreNear', label: 'is near', valueArity: 2, fieldTypes: ['number'],
    evaluate: (cell, [target, tol]) => Math.abs(Number(cell) - Number(target)) <= Number(tol),
    validate: ([, tol]) => (Number(tol) >= 0 ? null : 'Tolerance must be a number ≥ 0') },
  { id: 'hasAllTags', label: 'has all of', valueArity: -1, fieldTypes: ['multiselect'],
    evaluate: (cell, v) => Array.isArray(cell) && v.length > 0 && v.every((t) => cell.includes(t)) },
];

const registry = extendOperatorRegistry(getDefaultRegistry(), customOperators);

// IMPORTANT: a custom operator appears in the dropdown ONLY when its id is listed
// in the field's operators array. Registering it is not enough.
// IMPORTANT: give custom operators unique labels so the UI can resolve their value-input arity correctly.
const fields = [
  { name: 'title', label: 'Title', type: 'text',
    operators: ['contains', 'startsWith', 'equals', 'isEmpty', 'matchesPattern'],
    validate: ({ value, operator }) =>
      ['contains', 'startsWith', 'matchesPattern'].includes(operator) && String(value).length < 2
        ? 'Enter at least 2 characters' : null },
  { name: 'riskScore', label: 'Risk', type: 'number',
    operators: ['equals', 'gt', 'between', 'isCriticalRisk', 'scoreNear'],
    metadata: { unit: 'pts', helpText: '0–100 composite score' },
    validate: ({ value, operatorDef }) => {
      if (operatorDef?.valueArity === 0) return null;
      const n = Number(Array.isArray(value) ? value[0] : value);
      return n >= 0 && n <= 100 ? null : 'Risk must be a number between 0 and 100';
    } },
  { name: 'tags', label: 'Tags', type: 'multiselect', options: ['ransomware', 'exfiltration', 'cloud'],
    operators: ['inList', 'notInList', 'hasAllTags'] },
];

<AdvancedFilter
  fields={fields}
  operatorRegistry={registry}
  mode="inline"
  onApply={(group) => console.log('applied', group)}
/>`;

function CustomOperatorsSection() {
  const [presetKey, setPresetKey] = useState('arity0');
  const preset = CUSTOM_PRESETS.find((p) => p.key === presetKey);
  const [committed, setCommitted] = useState(preset.group);
  const { events, counts, log, clear } = useEventLog();
  const rows = useMemo(() => runEngine(committed), [committed]);

  const programmatic = useMemo(
    () => CUSTOM_PRESETS.map((p) => ({ ...p, actual: runEngine(p.group).length, expected: byPredicate(p.predicate) })),
    []
  );
  const validationRows = useMemo(
    () =>
      VALIDATION_CASES.map((c) => {
        const { errors } = validateFilterGroup(group('and', [c.condition]), ALERT_FIELDS, ALERT_REGISTRY);
        const messages = errors.map((e) => e.message);
        const matches = messages.length === c.expected.length && c.expected.every((prefix, i) => messages[i].startsWith(prefix));
        return { ...c, messages, sameIdCount: errors.filter((e) => e.conditionId === c.condition.id).length, matches };
      }),
    []
  );
  const dqlRows = useMemo(
    () =>
      CUSTOM_PRESETS.map((p) => {
        const dql = serializeDQL(p.group, { fields: ALERT_FIELDS });
        const parsed = parseDQL(dql, { fields: ALERT_FIELDS });
        return { key: p.key, label: p.label, dql, error: parsed.error?.message ?? null };
      }),
    []
  );

  return (
    <PlaygroundSection
      title="4. Custom Operator Registry"
      description="Extend the default registry with domain operators of any arity (0, 1, 2 or a list) and attach per-operator and per-field validation. Use this when built-ins cannot express a rule, for example a score threshold or 'has all of these tags'. Validation runs on Apply and blocks the commit."
      code={CUSTOM_CODE}
    >
      <div className="space-y-4" data-section="custom-operators">
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
          <table className="w-full text-[12px]">
            <caption className="sr-only">Custom operator definitions and checks</caption>
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50 text-left">
                <th scope="col" className="px-2 py-1.5">id</th>
                <th scope="col" className="px-2 py-1.5">label</th>
                <th scope="col" className="px-2 py-1.5">arity</th>
                <th scope="col" className="px-2 py-1.5">fieldTypes</th>
                <th scope="col" className="px-2 py-1.5">validate()</th>
                <th scope="col" className="px-2 py-1.5">preset check</th>
              </tr>
            </thead>
            <tbody>
              {CUSTOM_OPERATORS.map((op, i) => (
                <tr key={op.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-2 py-1.5 font-mono">{op.id}</td>
                  <td className="px-2 py-1.5">{op.label}</td>
                  <td className="px-2 py-1.5 font-mono">{op.valueArity}</td>
                  <td className="px-2 py-1.5">{op.fieldTypes.join(', ')}</td>
                  <td className="px-2 py-1.5">{op.validate ? 'yes' : '—'}</td>
                  <td className="px-2 py-1.5"><CheckBadge compact expected={programmatic[i].expected} actual={programmatic[i].actual} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Custom operator presets">
          <span className="text-[12px] text-[var(--muted-foreground)]">Load preset:</span>
          {CUSTOM_PRESETS.map((p) => (
            <Button key={p.key} size="sm" variant={p.key === presetKey ? 'primary' : 'outline'} aria-pressed={p.key === presetKey} onClick={() => { setPresetKey(p.key); setCommitted(p.group); }}>
              {p.label}
            </Button>
          ))}
        </div>
        <SectionNote>
          Field metadata passes through unchanged: {ALERT_FIELDS.filter((f) => f.metadata?.helpText).map((f) => `${f.label} — ${f.metadata.helpText}`).join(' · ')}
        </SectionNote>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <BuilderFrame label="custom-operators">
            <AdvancedFilter
              key={presetKey}
              fields={ALERT_FIELDS}
              operatorRegistry={ALERT_REGISTRY}
              mode="inline"
              defaultValue={preset.group}
              onApply={(g) => { setCommitted(g); log('onApply', describeGroup(g)); }}
              onCancel={() => log('onCancel')}
              onReset={() => { setCommitted(emptyGroup()); log('onReset'); }}
              aria-label="Custom operator filter"
            />
          </BuilderFrame>
          <EventLog events={events} counts={counts} onClear={clear} label="Custom operator events" />
        </div>
        <ResultTable rows={rows} expected={expectedCount(committed)} label={`Committed — ${describeGroup(committed)}`} />

        <Panel title="validateFilterGroup() with operator and field validators">
          <ul className="space-y-2 text-[13px]">
            {validationRows.map((v) => (
              <li key={v.label} className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{v.label}</span>
                  <CheckBadge expected={v.expected.join(' | ')} actual={v.matches ? v.expected.join(' | ') : v.messages.join(' | ')} label="Messages" />
                </div>
                <p className="font-mono text-[11px] text-[var(--muted-foreground)]">{v.messages.join(' | ') || '(no errors)'}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <KnownLimitation title="Validation error list key collisions">
          <p>
            One condition can produce several errors (the last case above returns {validationRows[5].sameIdCount} errors with the same conditionId).
            When displaying errors, ensure each rendered item uses a unique key rather than relying solely on conditionId.
          </p>
        </KnownLimitation>

        <KnownLimitation title="DQL query format requires built-in operators">
          <p>serializeDQL and parseDQL are designed for the standard built-in operators. Text Query and Query Preview therefore support built-in operators only. When using custom operators, rely on JSON serialization or direct FilterGroup evaluation.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left"><th scope="col" className="pr-3">preset</th><th scope="col" className="pr-3">serializeDQL output</th><th scope="col">parseDQL(output)</th></tr>
              </thead>
              <tbody>
                {dqlRows.map((d) => (
                  <tr key={d.key}>
                    <td className="pr-3 align-top">{d.label}</td>
                    <td className="pr-3 align-top font-mono">{d.dql}</td>
                    <td className="align-top font-mono">{d.error ? `error: ${d.error}` : 'parsed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </KnownLimitation>
        <SectionNote>
          Note: AdvancedFilter resolves value-input arity by operator label across all fields. Two operators with the same label but different arity collide, so ensure custom operators have unique labels across fields.
        </SectionNote>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. ADVANCEDFILTER VISUAL BUILDER
// ═══════════════════════════════════════════════════════════════════════════

const BUILDER_ERROR_TEXT = 'Filter service timed out. Showing the last applied results.';

function builderCode(p) {
  return `import { AdvancedFilter, extendOperatorRegistry, getDefaultRegistry } from 'invin-uix';
import { useState } from 'react';

// Custom operators appear in the operator dropdown next to the built-ins
// (all four definitions, arity 0/1/2/-1, are in section 4).
const customOperators = [
  { id: 'isCriticalRisk', label: 'is critical risk', valueArity: 0, fieldTypes: ['number'],
    evaluate: (cell) => Number(cell) >= 90 },
];
const registry = extendOperatorRegistry(getDefaultRegistry(), customOperators);

const fields = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  // IMPORTANT: list the custom operator id in the field's operators array.
  { name: 'riskScore', label: 'Risk', type: 'number', operators: ['equals', 'gt', 'between', 'isCriticalRisk'] },
  { name: 'quarantined', label: 'Quarantined', type: 'boolean' },
];

export function BuilderExample() {
  const [committed, setCommitted] = useState(null);
  return (
    <AdvancedFilter
      fields={fields}
      // IMPORTANT: without operatorRegistry only the built-in operators are listed.
      operatorRegistry={registry}
      mode="${p.mode}"                 // inline | popover | sheet
      applyMode="${p.applyMode}"       // explicit = Apply/Cancel/Reset row; immediate = commit on every change
      maxDepth={${p.maxDepth}}                // nesting levels allowed for "Add group"
      pendingRow={${p.pendingRow}}
      disabled={${p.disabled}}
      readOnly={${p.readOnly}}
      loading={${p.loading}}
      error={${p.error ? `'${BUILDER_ERROR_TEXT}'` : 'null'}}
      showFilterCount={${p.showFilterCount}}     // badge on the popover/sheet trigger
      debounceMs={300}             // onChange (draft preview) debounce
      onChange={(draft) => console.log('draft', draft)}
      // IMPORTANT: onApply receives the validated AND normalized group.
      onApply={(group) => setCommitted(group)}
      onCancel={() => console.log('draft reverted to committed')}
      onReset={() => setCommitted(null)}
    />
  );
}`;
}

function VisualBuilderSection() {
  const [mode, setMode] = useState('inline');
  const [applyMode, setApplyMode] = useState('explicit');
  const [maxDepth, setMaxDepth] = useState('2');
  const [pendingRow, setPendingRow] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showFilterCount, setShowFilterCount] = useState(true);
  const [committed, setCommitted] = useState(emptyGroup());
  const [draft, setDraft] = useState(null);
  const { events, counts, log, clear } = useEventLog();
  const rows = useMemo(() => runEngine(committed), [committed]);

  const props = { mode, applyMode, maxDepth: Number(maxDepth), pendingRow, disabled, readOnly, loading, error: showError, showFilterCount };

  return (
    <PlaygroundSection
      title="5. AdvancedFilter Visual Builder"
      description="The full builder with the explicit Apply / Cancel / Reset lifecycle. Edits stay in a draft until Apply validates and commits them; Cancel restores the last committed filter; Reset clears both. Use explicit mode for expensive queries and immediate mode for small client-side lists. Toggle the props to see each state."
      code={builderCode(props)}
    >
      <div className="space-y-4" data-section="visual-builder">
        {/* Configuration toolbar */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]/60 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Configuration & Layout
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <ControlSelect id="vb-mode" label="mode" value={mode} onChange={setMode} options={['inline', 'popover', 'sheet'].map((v) => ({ value: v, label: v }))} />
              <ControlSelect id="vb-apply-mode" label="applyMode" value={applyMode} onChange={setApplyMode} options={['explicit', 'immediate'].map((v) => ({ value: v, label: v }))} />
              <ControlSelect id="vb-max-depth" label="maxDepth" value={maxDepth} onChange={setMaxDepth} options={['0', '1', '2', '3'].map((v) => ({ value: v, label: v }))} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Behavioral Flags
            </span>
            <div className="flex flex-wrap items-center gap-4" role="group" aria-label="Builder state toggles">
              <ControlSwitch id="vb-pending" label="pendingRow" checked={pendingRow} onChange={setPendingRow} />
              <ControlSwitch id="vb-disabled" label="disabled" checked={disabled} onChange={setDisabled} />
              <ControlSwitch id="vb-readonly" label="readOnly" checked={readOnly} onChange={setReadOnly} />
              <ControlSwitch id="vb-loading" label="loading" checked={loading} onChange={setLoading} />
              <ControlSwitch id="vb-error" label="error" checked={showError} onChange={setShowError} />
              <ControlSwitch id="vb-count" label="showFilterCount" checked={showFilterCount} onChange={setShowFilterCount} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,3fr)_minmax(280px,1fr)]">
          <BuilderFrame label="visual-builder">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              operatorRegistry={ALERT_REGISTRY}
              mode={mode}
              applyMode={applyMode}
              maxDepth={Number(maxDepth)}
              pendingRow={pendingRow}
              disabled={disabled}
              readOnly={readOnly}
              loading={loading}
              error={showError ? BUILDER_ERROR_TEXT : null}
              showFilterCount={showFilterCount}
              debounceMs={300}
              onChange={(g) => { setDraft(g); log('onChange', describeGroup(g)); }}
              onApply={(g) => { setCommitted(g); log('onApply', describeGroup(g)); }}
              onCancel={() => log('onCancel')}
              onReset={() => { setCommitted(emptyGroup()); log('onReset'); }}
              aria-label="Visual builder filter"
            />
          </BuilderFrame>
          <EventLog events={events} counts={counts} onClear={clear} label="Visual builder events" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <JsonBlock label="Committed (from onApply / onReset)" value={describeGroup(committed)} maxHeight={120} />
          <JsonBlock label="Draft (debounced onChange, 300 ms)" value={draft ? describeGroup(draft) : '— no edits yet —'} maxHeight={120} />
        </div>
        <ResultTable rows={rows} expected={expectedCount(committed)} label="Rows for the committed filter" />
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 6. TEXT QUERY / DQL
// ═══════════════════════════════════════════════════════════════════════════

const DQL_EXAMPLES = [
  { label: 'AND + boolean', dql: "Severity == 'high' AND Quarantined IS FALSE" },
  { label: 'Nested OR', dql: "(Severity == 'critical' OR Severity == 'high') AND Status == 'open'" },
  { label: 'BETWEEN', dql: 'Risk BETWEEN 60 AND 80' },
  { label: 'IN list', dql: "Tags IN ['phishing', 'cloud']" },
  { label: 'IS EMPTY', dql: 'Assignee IS EMPTY' },
  { label: 'datetime', dql: "Last Seen DATETIME_AFTER '2026-11-15T00:00:00Z'" },
  { label: 'date', dql: "Detected BEFORE '2026-10-15'" },
  { label: 'Invalid (===)', dql: "Severity === 'critical'", invalid: true },
  { label: 'Invalid (unknown field)', dql: "Owner == 'x'", invalid: true },
];

const TEXT_QUERY_CODE = `import { AdvancedFilter } from 'invin-uix';

const fields = [
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status', label: 'Status', type: 'select', options: ['open', 'investigating', 'closed'] },
  { name: 'riskScore', label: 'Risk', type: 'number' },
  { name: 'lastSeenAt', label: 'Last Seen', type: 'datetime' },
  { name: 'quarantined', label: 'Quarantined', type: 'boolean' },
];

// DQL uses field LABELS (multi-word labels such as "Last Seen" work unquoted):
//   (Severity == 'critical' OR Severity == 'high') AND Status == 'open'
//   Risk BETWEEN 60 AND 80
//   Last Seen DATETIME_AFTER '2026-11-15T00:00:00Z'
<AdvancedFilter
  fields={fields}
  mode="inline"
  showTextQuery            // adds Visual Builder / Text Query tabs
  // IMPORTANT: "Apply Query" only loads the DQL into the draft.
  // The filter is committed by the main Apply button (onApply).
  onApply={(group) => console.log(group)}
/>
// IMPORTANT: custom operators are not supported in DQL (use built-in operators).`;

function TextQuerySection() {
  const [committed, setCommitted] = useState(emptyGroup());
  const { events, counts, log, clear } = useEventLog();
  const rows = useMemo(() => runEngine(committed), [committed]);
  const [copied, setCopied] = useState(null);
  const copy = async (dql) => {
    try {
      await navigator.clipboard.writeText(dql);
      setCopied(dql);
    } catch {
      setCopied(null);
    }
  };

  return (
    <PlaygroundSection
      title="6. Text Query / DQL"
      description="Power users can type a filter instead of clicking it together. Apply Query parses the text into the draft and switches back to the builder; a parse error shows the position and blocks the tab switch. Use it when analysts already think in query syntax or paste filters from tickets."
      code={TEXT_QUERY_CODE}
    >
      <div className="space-y-4" data-section="text-query">
        <Panel title="Example queries (type or paste into the Text Query tab)">
          <ul className="space-y-1 text-[12px]">
            {DQL_EXAMPLES.map((e) => (
              <li key={e.label} className="flex flex-wrap items-center gap-2">
                <Badge variant={e.invalid ? 'destructive' : 'secondary'} size="sm">{e.label}</Badge>
                <code className="font-mono break-all">{e.dql}</code>
                <Button size="sm" variant="ghost" onClick={() => copy(e.dql)} aria-label={`Copy query: ${e.label}`}>
                  {copied === e.dql ? 'Copied' : 'Copy'}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <BuilderFrame label="text-query">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              operatorRegistry={ALERT_REGISTRY}
              mode="inline"
              showTextQuery
              onApply={(g) => { setCommitted(g); log('onApply', describeGroup(g)); }}
              onCancel={() => log('onCancel')}
              onReset={() => { setCommitted(emptyGroup()); log('onReset'); }}
              aria-label="Text query filter"
            />
          </BuilderFrame>
          <EventLog events={events} counts={counts} onClear={clear} label="Text query events" />
        </div>
        <ResultTable rows={rows} expected={expectedCount(committed)} label={`Committed — ${describeGroup(committed)}`} />
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 7. QUERY PREVIEW
// ═══════════════════════════════════════════════════════════════════════════

const STATUS_OPEN = () => cond('status', 'equals', 'open');
const PREVIEW_PRESETS = {
  empty: { label: 'Empty', group: emptyGroup() },
  valid: { label: 'Valid preset', group: group('and', [cond('severity', 'equals', 'critical'), group('or', [STATUS_OPEN(), cond('riskScore', 'gte', 95)])]) },
  d3: { label: 'Edge scenario: OR(Status == open, empty group)', group: group('or', [STATUS_OPEN(), group('and', [])]) },
};

const QUERY_PREVIEW_CODE = `import { AdvancedFilter } from 'invin-uix';
import { useState } from 'react';

const fields = [
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status', label: 'Status', type: 'select', options: ['open', 'investigating', 'closed'] },
  { name: 'riskScore', label: 'Risk', type: 'number' },
];

const cond = (id, field, operator, value) => ({ type: 'condition', id, field, operator, value });
const presets = {
  empty: { type: 'group', id: 'root', combinator: 'and', rules: [] },
  valid: { type: 'group', id: 'root', combinator: 'and', rules: [
    cond('c1', 'severity', 'equals', 'critical'),
    { type: 'group', id: 'g1', combinator: 'or', rules: [
      cond('c2', 'status', 'equals', 'open'), cond('c3', 'riskScore', 'gte', 95),
    ] },
  ] },
  // Edge scenario: OR(Status == open, empty group) -> unnormalized preview shows trailing combinator
  d3: { type: 'group', id: 'root', combinator: 'or', rules: [
    cond('c1', 'status', 'equals', 'open'),
    { type: 'group', id: 'g1', combinator: 'and', rules: [] },
  ] },
};

const [presetKey, setPresetKey] = useState('valid');

<AdvancedFilter
  // IMPORTANT: defaultValue is read on mount only; change key to load a new preset.
  key={presetKey}
  defaultValue={presets[presetKey]}
  fields={fields}
  mode="inline"
  showQueryPreview   // read-only DQL of the current DRAFT, updates as you edit
  showTextQuery
  onApply={(group) => console.log(group)}
/>
// IMPORTANT: the preview serializes the raw draft. An unnormalized empty group
// produces a trailing combinator in DQL. Apply itself normalizes first.
// IMPORTANT: when mounting multiple instances with Query Preview, ensure input scoping.`;

function QueryPreviewSection() {
  const [presetKey, setPresetKey] = useState('valid');
  const [second, setSecond] = useState(false);
  const [idCounts, setIdCounts] = useState(null);
  const preset = PREVIEW_PRESETS[presetKey];
  // Own condition ids, ensuring clean test isolation.
  const secondDefault = useMemo(() => group('and', [cond('severity', 'equals', 'high')]), []);
  const d3 = useMemo(() => {
    const raw = serializeDQL(PREVIEW_PRESETS.d3.group, { fields: ALERT_FIELDS });
    const normalized = serializeDQL(normalizeFilterGroup(PREVIEW_PRESETS.d3.group, ALERT_FIELDS, ALERT_REGISTRY), { fields: ALERT_FIELDS });
    const reparsed = parseDQL(raw, { fields: ALERT_FIELDS });
    return { raw, normalized, error: reparsed.error };
  }, []);
  const countIds = () => {
    setIdCounts({
      preview: document.querySelectorAll('#adv-filter-preview-label').length,
      dql: document.querySelectorAll('#advanced-filter-dql-input').length,
    });
  };

  return (
    <PlaygroundSection
      title="7. Query Preview"
      description="A read-only pane that shows the current draft as DQL while the user edits, so they can check what will be applied before clicking Apply. It shows an empty-state message for an empty filter and a notice when the Text Query has a parse error. Use it when filters are complex or will be shared."
      code={QUERY_PREVIEW_CODE}
    >
      <div className="space-y-4" data-section="query-preview">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Query preview presets">
          <span className="text-[12px] text-[var(--muted-foreground)]">Load preset:</span>
          {Object.entries(PREVIEW_PRESETS).map(([key, p]) => (
            <Button key={key} size="sm" variant={key === presetKey ? 'primary' : 'outline'} aria-pressed={key === presetKey} onClick={() => setPresetKey(key)}>
              {p.label}
            </Button>
          ))}
        </div>
        <BuilderFrame label="query-preview">
          <AdvancedFilter
            key={presetKey}
            fields={ALERT_FIELDS}
            operatorRegistry={ALERT_REGISTRY}
            mode="inline"
            showQueryPreview
            showTextQuery
            defaultValue={preset.group}
            aria-label="Query preview filter"
          />
        </BuilderFrame>

        <KnownLimitation title="DQL serialization with unnormalized empty nested groups">
          <p>Draft filters containing an empty nested group (e.g. adding a group under an OR without conditions) may serialize in DQL with a trailing combinator if unnormalized. Normalizing before serialization or calling Apply resolves this automatically.</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="font-mono" data-d3-output>{JSON.stringify(d3.raw)}</code>
            <CheckBadge label="serializeDQL(draft)" expected={JSON.stringify(d3.normalized)} actual={JSON.stringify(d3.raw)} knownLimitation="Unnormalized" />
          </div>
          <p className="font-mono text-[12px]">parseDQL(output): {d3.error ? `${d3.error.message} (position ${d3.error.position})` : 'parsed'}</p>
          <p>Apply is not affected: it normalizes first and commits <code>{d3.normalized}</code>.</p>
        </KnownLimitation>

        <KnownLimitation title="Multiple Query Preview instances in a single DOM tree">
          <p>The preview label and the DQL textarea use fixed internal ids. When mounting multiple instances simultaneously, ensure proper container scoping.</p>
          <div className="flex flex-wrap items-center gap-3">
            <ControlSwitch id="qp-second" label="Mount second preview instance" checked={second} onChange={setSecond} />
            <Button size="sm" variant="outline" onClick={countIds}>Count ids</Button>
            {idCounts && (
              <span className="font-mono text-[12px]" data-preview-counts={JSON.stringify(idCounts)}>
                #adv-filter-preview-label: {idCounts.preview} · #advanced-filter-dql-input: {idCounts.dql}
              </span>
            )}
          </div>
          {second && (
            <BuilderFrame label="query-preview-second">
              <AdvancedFilter fields={ALERT_FIELDS} mode="inline" showQueryPreview showTextQuery defaultValue={secondDefault} aria-label="Second query preview filter" />
            </BuilderFrame>
          )}
        </KnownLimitation>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 8. CONTROLLED AND UNCONTROLLED MODES
// ═══════════════════════════════════════════════════════════════════════════

const CONTROLLED_PRESET = () => group('and', [cond('severity', 'equals', 'critical'), cond('status', 'equals', 'open')]);
const PUSHED_PRESET = () => group('and', [cond('tags', 'inList', ['phishing'])]);

const CONTROLLED_CODE = `import { AdvancedFilter } from 'invin-uix';
import { useState } from 'react';

const fields = [
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status', label: 'Status', type: 'select', options: ['open', 'investigating', 'closed'] },
  { name: 'quarantined', label: 'Quarantined', type: 'boolean' },
];
const empty = () => ({ type: 'group', id: crypto.randomUUID(), combinator: 'and', rules: [] });

// CONTROLLED — the parent owns the committed value.
export function Controlled() {
  const [value, setValue] = useState(empty);
  const [draft, setDraft] = useState(null);
  return (
    <>
      <button onClick={() => setValue(presetFromServer)}>Load preset</button>
      <AdvancedFilter
        fields={fields}
        // IMPORTANT: inline = every value change replaces the draft (unsaved edits are lost);
        // popover/sheet = value changes wait until the panel is closed.
        mode="inline"
        value={value}
        debounceMs={0}           // onChange fires on every edit (default 300 ms)
        onChange={setDraft}      // draft preview only — not committed
        onApply={setValue}       // IMPORTANT: commit by updating value yourself
        // IMPORTANT: in controlled mode Reset only signals — set the empty value yourself.
        onReset={() => setValue(empty())}
      />
    </>
  );
}

// UNCONTROLLED — the component owns committed state; defaultValue seeds it once.
export function Uncontrolled() {
  return (
    <AdvancedFilter
      fields={fields}
      mode="inline"
      defaultValue={{ type: 'group', id: 'root', combinator: 'and',
        rules: [{ type: 'condition', id: 'c1', field: 'quarantined', operator: 'isTrue', value: null }] }}
      onApply={(group) => console.log('committed', group)}
    />
  );
}`;

function ControlledSection() {
  const [value, setValue] = useState(emptyGroup);
  const [draft, setDraft] = useState(null);
  const [mode, setMode] = useState('inline');
  const [debounce, setDebounce] = useState('0');
  const [pushPending, setPushPending] = useState(false);
  const controlledLog = useEventLog();
  const uncontrolledLog = useEventLog();
  const uncontrolledDefault = useMemo(() => group('and', [cond('quarantined', 'isTrue')]), []);
  const [uncommitted, setUncommitted] = useState(uncontrolledDefault);
  const timer = useRef(null);

  const setExternal = (next, why) => {
    setValue(next);
    controlledLog.log('external update', `${why} → ${describeGroup(next)}`);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const schedulePush = () => {
    clearTimeout(timer.current);
    setPushPending(true);
    timer.current = setTimeout(() => {
      setPushPending(false);
      setExternal(PUSHED_PRESET(), 'server push');
    }, 2000);
  };

  const controlledRows = useMemo(() => runEngine(value), [value]);
  const uncontrolledRows = useMemo(() => runEngine(uncommitted), [uncommitted]);

  return (
    <PlaygroundSection
      title="8. Controlled and Uncontrolled Modes"
      description="Controlled mode (value + onApply + onReset) lets the parent own the committed filter, for example to sync it with the URL, a saved view or a server push. Uncontrolled mode (defaultValue) keeps the state inside the component and is the simplest choice for self-contained pages."
      code={CONTROLLED_CODE}
    >
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2" data-section="controlled">
        <Panel title="Controlled — value / onChange / onApply / onReset">
          <div className="flex flex-wrap items-end gap-3">
            <ControlSelect id="ctl-mode" label="mode" value={mode} onChange={setMode} options={['inline', 'popover'].map((v) => ({ value: v, label: v }))} />
            <ControlSelect id="ctl-debounce" label="debounceMs" value={debounce} onChange={setDebounce} options={['0', '300'].map((v) => ({ value: v, label: v }))} />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="External controlled updates">
            <Button size="sm" variant="outline" onClick={() => setExternal(CONTROLLED_PRESET(), 'load preset')}>Load preset</Button>
            <Button size="sm" variant="outline" onClick={() => setExternal(emptyGroup(), 'clear externally')}>Clear externally</Button>
            <Button size="sm" variant="outline" onClick={() => setExternal({ ...value, rules: [...value.rules, cond('quarantined', 'isTrue')] }, 'add condition externally')}>Add condition externally</Button>
            <Button size="sm" variant="outline" onClick={schedulePush} disabled={pushPending}>{pushPending ? 'Push in 2 s…' : 'Simulate server push in 2 s'}</Button>
          </div>
          <BuilderFrame label="controlled">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              operatorRegistry={ALERT_REGISTRY}
              mode={mode}
              value={value}
              debounceMs={Number(debounce)}
              onChange={(g) => { setDraft(g); controlledLog.log('onChange', describeGroup(g)); }}
              onApply={(g) => { setValue(g); controlledLog.log('onApply', describeGroup(g)); }}
              onCancel={() => controlledLog.log('onCancel')}
              onReset={() => { setValue(emptyGroup()); controlledLog.log('onReset', 'parent sets empty value'); }}
              aria-label="Controlled filter"
            />
          </BuilderFrame>
          <SectionNote>
            Draft protection depends on the mode. In popover mode a value change that arrives while the panel is open waits until it closes, so unsaved edits survive.
            In inline mode the panel is always visible and every value change replaces the draft, including unsaved edits (observed with &quot;Add condition externally&quot; after editing).
          </SectionNote>
          <JsonBlock label="value (committed, owned by the parent)" value={describeGroup(value)} maxHeight={80} />
          <JsonBlock label="last onChange draft" value={draft ? describeGroup(draft) : '— none —'} maxHeight={80} />
          <EventLog events={controlledLog.events} counts={controlledLog.counts} onClear={controlledLog.clear} label="Controlled events" />
          <ResultTable rows={controlledRows} expected={expectedCount(value)} label="Rows for value" maxRows={4} />
        </Panel>
        <Panel title="Uncontrolled — defaultValue / onApply">
          <BuilderFrame label="uncontrolled">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              operatorRegistry={ALERT_REGISTRY}
              mode="inline"
              defaultValue={uncontrolledDefault}
              onApply={(g) => { setUncommitted(g); uncontrolledLog.log('onApply', describeGroup(g)); }}
              onCancel={() => uncontrolledLog.log('onCancel')}
              onReset={() => { setUncommitted(emptyGroup()); uncontrolledLog.log('onReset'); }}
              aria-label="Uncontrolled filter"
            />
          </BuilderFrame>
          <JsonBlock label="committed (reported by onApply / onReset)" value={describeGroup(uncommitted)} maxHeight={80} />
          <EventLog events={uncontrolledLog.events} counts={uncontrolledLog.counts} onClear={uncontrolledLog.clear} label="Uncontrolled events" />
          <ResultTable rows={uncontrolledRows} expected={expectedCount(uncommitted)} label="Rows for committed" maxRows={4} />
        </Panel>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 9. DATATABLE INTEGRATION
// ═══════════════════════════════════════════════════════════════════════════

const DT_DEFAULT = () => group('and', [cond('severity', 'inList', ['critical', 'high'])]);
const DT_CONTROLLED_PRESET = () => group('or', [cond('riskScore', 'isCriticalRisk'), cond('tags', 'hasAllTags', ['insider', 'lateral-movement'])]);

function dataTableCode(mode, controlled, paginated) {
  return `import { DataTable } from 'invin-uix/ui/data-table';
import { extendOperatorRegistry, getDefaultRegistry } from 'invin-uix';
import { useState } from 'react';

const rows = [
  { id: 1, title: 'Ransomware beacon', severity: 'critical', status: 'open', riskScore: 97,
    assignee: 'Aditi Rao', tags: ['ransomware'], quarantined: true },
  // ...
];

const columns = [
  { id: 'id', header: 'ID', accessor: 'id', filterable: false },
  { id: 'title', header: 'Title', accessor: 'title', sortable: true },
  { id: 'severity', header: 'Severity', accessor: 'severity', sortable: true },
  { id: 'status', header: 'Status', accessor: 'status' },
  { id: 'riskScore', header: 'Risk', accessor: 'riskScore', sortable: true },
  { id: 'assignee', header: 'Assignee', accessor: 'assignee' },
  { id: 'tags', header: 'Tags', accessor: 'tags', cell: ({ value }) => value.join(', ') },
  { id: 'quarantined', header: 'Quarantined', accessor: 'quarantined', cell: ({ value }) => (value ? 'Yes' : 'No') },
];

// IMPORTANT: pass advancedFilterFields to get date/datetime/multiselect/boolean types,
// metadata and validate(). Without it, fields are derived from filterable columns
// (text / number / select only, via column.filterConfig).
const fields = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'riskScore', label: 'Risk', type: 'number', operators: ['gte', 'between', 'isCriticalRisk'] },
  { name: 'tags', label: 'Tags', type: 'multiselect', options: ['ransomware', 'insider', 'lateral-movement'],
    operators: ['inList', 'hasAllTags'] },
  { name: 'quarantined', label: 'Quarantined', type: 'boolean' },
];
const registry = extendOperatorRegistry(getDefaultRegistry(), customOperators); // see section 4

export function AlertsTable() {
${controlled ? "  const [filter, setFilter] = useState(initialFilter);\n" : ''}  return (
    <DataTable
      columns={columns}
      data={rows}
      rowKey="id"
      searchable
      paginated={${paginated}}${paginated ? '\n      pageSize={5}' : ''}
      advancedFilterEnabled
      advancedFilterFields={fields}
      advancedFilterOperatorRegistry={registry}
      advancedFilterMode="${mode}"          // popover (default) | sheet | inline
      advancedFilterMaxDepth={2}           // default 1
${controlled ? '      advancedFilterValue={filter}          // controlled\n      onAdvancedFilterChange={setFilter}   // fires on Apply and Reset only' : '      defaultAdvancedFilterValue={initialFilter} // uncontrolled\n      onAdvancedFilterChange={(group) => console.log(group)} // fires on Apply and Reset only'}
      onStateChange={(state) => console.log(state.advancedFilter, state.pagination)}
    />
  );
}
// IMPORTANT: search, column filters and the advanced filter combine with AND.`;
}

function DataTableSection() {
  const [mode, setMode] = useState('popover');
  const [controlled, setControlled] = useState(false);
  const [paginated, setPaginated] = useState(true);
  const initial = useMemo(() => DT_DEFAULT(), []);
  const [committed, setCommitted] = useState(initial);
  const [ctrlValue, setCtrlValue] = useState(initial);
  const [search, setSearch] = useState('');
  const { events, counts, log, clear } = useEventLog();
  const [ref, rendered] = useRenderedAlertCount();
  const active = controlled ? ctrlValue : committed;
  const expected = referenceSearch(referenceFilter(ROWS, active), search, COLUMN_IDS).length;
  // Changing mode or controlled remounts the DataTable (key), so its internal state starts over.
  const remount = () => {
    setCommitted(initial);
    setSearch('');
  };

  return (
    <PlaygroundSection
      title="9. DataTable Integration"
      description="DataTable embeds AdvancedFilter in its toolbar and filters client-side after search and column filters (AND semantics). Pass advancedFilterFields to get all 7 field types plus metadata and validation, and advancedFilterOperatorRegistry for custom operators. Use controlled mode to sync the filter with the URL or a saved view."
      code={dataTableCode(mode, controlled, paginated)}
    >
      <div className="space-y-4" data-section="datatable">
        <div className="flex flex-wrap items-end gap-4">
          <ControlSelect id="dt-mode" label="advancedFilterMode" value={mode} onChange={(m) => { remount(); setMode(m); }} options={['popover', 'sheet', 'inline'].map((v) => ({ value: v, label: v }))} />
          <ControlSwitch id="dt-controlled" label="Controlled (advancedFilterValue)" checked={controlled} onChange={(c) => { remount(); setControlled(c); }} />
          <ControlSwitch id="dt-paginated" label="paginated (pageSize 5)" checked={paginated} onChange={setPaginated} />
          {controlled && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => { const g = DT_CONTROLLED_PRESET(); setCtrlValue(g); log('external', describeGroup(g)); }}>Load custom-operator preset</Button>
              <Button size="sm" variant="outline" onClick={() => { setCtrlValue(emptyGroup()); log('external', 'clear'); }}>Clear externally</Button>
            </div>
          )}
        </div>
        <div ref={ref} className="min-w-0 overflow-x-auto" data-table-under-test="section-9">
          <DataTable
            key={`${mode}-${controlled}`}
            columns={COLUMNS}
            data={ROWS}
            rowKey="id"
            searchable
            onSearchChange={setSearch}
            paginated={paginated}
            pageSize={5}
            advancedFilterEnabled
            advancedFilterFields={ALERT_FIELDS}
            advancedFilterOperatorRegistry={ALERT_REGISTRY}
            advancedFilterMode={mode}
            advancedFilterMaxDepth={2}
            {...(controlled
              ? { advancedFilterValue: ctrlValue, onAdvancedFilterChange: (g) => { setCtrlValue(g); log('onAdvancedFilterChange', describeGroup(g)); } }
              : { defaultAdvancedFilterValue: initial, onAdvancedFilterChange: (g) => { setCommitted(g); log('onAdvancedFilterChange', describeGroup(g)); } })}
            onStateChange={(s) => log('onStateChange', `page ${s.pagination.page + 1} · search "${s.search}" · advancedFilter ${s.advancedFilter ? describeGroup(s.advancedFilter) : 'undefined'}`)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span>Active filter: <code className="font-mono">{describeGroup(active)}</code></span>
          <span>· search: <code className="font-mono">{JSON.stringify(search)}</code></span>
          <span>· rows on screen: <strong>{rendered ?? '…'}</strong></span>
          {paginated ? (
            <CheckBadge label="Page 1 rows" expected={Math.min(5, expected)} actual={rendered} />
          ) : (
            <CheckBadge label="Rendered rows" expected={expected} actual={rendered} />
          )}
          <span className="text-[var(--muted-foreground)]">(expected total {expected})</span>
        </div>
        <EventLog events={events} counts={counts} onClear={clear} label="DataTable events" />
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 10. CLIENT-SIDE AND MANUAL / SERVER-SIDE FILTERING
// ═══════════════════════════════════════════════════════════════════════════

const jsonLogic = createJSONLogicAdapter();
const dqlAdapter = createDQLAdapter({ fields: ALERT_FIELDS });

const SERVER_CODE = `import { DataTable } from 'invin-uix/ui/data-table';
import {
  applyFilterGroup, normalizeFilterGroup, extendOperatorRegistry, getDefaultRegistry,
} from 'invin-uix';
import { serializeDQL, createJSONLogicAdapter } from 'invin-uix/ui/advanced-filter';
import { useState } from 'react';

const columns = [
  { id: 'title', header: 'Title', accessor: 'title' },
  { id: 'severity', header: 'Severity', accessor: 'severity' },
  { id: 'status', header: 'Status', accessor: 'status' },
  { id: 'riskScore', header: 'Risk', accessor: 'riskScore' },
];
const fields = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status', label: 'Status', type: 'select', options: ['open', 'investigating', 'closed'] },
  { name: 'riskScore', label: 'Risk', type: 'number', operators: ['equals', 'gt', 'between', 'isCriticalRisk'] },
];
const allRows = [
  { id: 'AL-1001', title: 'Ransomware beacon', severity: 'critical', status: 'open', riskScore: 97 },
  { id: 'AL-1002', title: 'Phishing link clicked', severity: 'high', status: 'investigating', riskScore: 72 },
];
// Custom operators work in both modes (full definitions in section 4).
const registry = extendOperatorRegistry(getDefaultRegistry(), [
  { id: 'isCriticalRisk', label: 'is critical risk', valueArity: 0, fieldTypes: ['number'],
    evaluate: (cell) => Number(cell) >= 90 },
]);

// ── Client-side: DataTable filters the rows it holds ────────────────────────
const openOnly = {
  type: 'group', id: 'root', combinator: 'and',
  rules: [{ type: 'condition', id: 'c1', field: 'status', operator: 'equals', value: 'open' }],
};

export function ClientFilteredTable() {
  const [filter, setFilter] = useState(openOnly);
  return (
    <>
      <DataTable
        columns={columns}
        data={allRows}           // full dataset; DataTable filters it locally
        rowKey="id"
        paginated={false}
        advancedFilterEnabled
        advancedFilterFields={fields}
        advancedFilterOperatorRegistry={registry}
        // IMPORTANT: uncontrolled — the initial filter is applied on mount.
        defaultAdvancedFilterValue={openOnly}
        onAdvancedFilterChange={setFilter}  // committed group after Apply / Reset
      />
      <p>Filter: {JSON.stringify(filter)}</p>
    </>
  );
}

// ── Manual / server-side: your API filters, DataTable only renders ──────────
const jsonLogic = createJSONLogicAdapter();

export function ServerFilteredTable() {
  const [rows, setRows] = useState(allRows);
  const [isFetching, setIsFetching] = useState(false);
  const [payload, setPayload] = useState(null);

  const handleFilterChange = async (group) => {
    // IMPORTANT: serialize here. DataTable provides the FilterGroup directly
    // in onAdvancedFilterChange on Apply and Reset.
    const body = { dql: serializeDQL(group, { fields }), jsonLogic: jsonLogic.serialize(group, fields) };
    setPayload(body);
    setIsFetching(true);
    const res = await fetch('/api/alerts/search', { method: 'POST', body: JSON.stringify(body) });
    setRows(await res.json());
    setIsFetching(false);
  };

  return (
    <DataTable
      columns={columns}
      data={rows}            // already filtered by the server
      rowKey="id"
      paginated={false}
      manualFiltering         // IMPORTANT: DataTable does NOT filter rows client-side
      isFetching={isFetching}
      advancedFilterEnabled
      advancedFilterFields={fields}
      advancedFilterOperatorRegistry={registry}
      onAdvancedFilterChange={handleFilterChange}  // Apply and Reset (empty group)
      // Query adapters can be passed via advancedFilterQueryAdapter to serialize on Apply.
    />
  );
}

// Server (Node) can reuse the same engine:
// applyFilterGroup(dbRows, normalizeFilterGroup(group, fields, registry), fields, registry)
// IMPORTANT: JSON-Logic adapter serializes standard operators; custom operators should use serializeFilterGroup().`;

function ServerSection() {
  // Client-side table
  const clientInitial = useMemo(() => group('and', [cond('status', 'equals', 'open')]), []);
  const [clientFilter, setClientFilter] = useState(clientInitial);
  const [clientRef, clientRendered] = useRenderedAlertCount();

  // Manual (server-side) table
  const [serverRows, setServerRows] = useState(ROWS);
  const [serverFilter, setServerFilter] = useState(emptyGroup);
  const [isFetching, setIsFetching] = useState(false);
  const [delay, setDelay] = useState('400');
  const [payload, setPayload] = useState(null);
  const [duringFetch, setDuringFetch] = useState(null);
  const [serverRef, serverRendered] = useRenderedAlertCount();
  const { events, counts, log, clear } = useEventLog();

  // Adapter recording: logs serialization calls when DataTable triggers Apply.
  const [adapterKind, setAdapterKind] = useState('spy');
  const [adapterCalls, setAdapterCalls] = useState([]);
  const probeAdapter = useMemo(() => ({
    name: adapterKind === 'spy' ? 'dql-spy' : 'throwing',
    serialize: (g, f) => {
      if (adapterKind === 'throwing') {
        setAdapterCalls((c) => [...c, { threw: true, output: 'Error: demo adapter failure' }]);
        throw new Error('demo adapter failure');
      }
      const output = dqlAdapter.serialize(g, f);
      setAdapterCalls((c) => [...c, { threw: false, output }]);
      return output;
    },
    deserialize: (input, f) => dqlAdapter.deserialize(input, f),
  }), [adapterKind]);
  const [callbackArgs, setCallbackArgs] = useState(null);

  const handleServerChange = (...args) => {
    const [g] = args;
    setCallbackArgs(args.length);
    setServerFilter(g);
    const body = { dql: serializeDQL(g, { fields: ALERT_FIELDS }), jsonLogic: jsonLogic.serialize(g, ALERT_FIELDS) };
    setPayload(body);
    log('onAdvancedFilterChange', `${args.length} argument(s) → request ${body.dql || '(empty)'}`);
    setIsFetching(true);
    setTimeout(() => {
      const node = serverRef.current;
      setDuringFetch(node ? new Set(Array.from(node.querySelectorAll('[data-alert-id]')).map((n) => n.getAttribute('data-alert-id'))).size : null);
    }, 50);
    setTimeout(() => {
      const result = applyFilterGroup(ROWS, normalizeFilterGroup(g, ALERT_FIELDS, ALERT_REGISTRY), ALERT_FIELDS, ALERT_REGISTRY);
      setServerRows(result);
      setIsFetching(false);
      log('server response', `${result.length} rows`);
    }, Number(delay));
  };

  return (
    <PlaygroundSection
      title="10. Client-side and Manual/Server-side Filtering"
      description="Client-side: DataTable filters the rows it holds. Manual: set manualFiltering, receive the committed group in onAdvancedFilterChange, send it to your API and pass back the filtered rows with isFetching while the request runs. Use manual mode when the dataset is too large for the browser or must be filtered with server-side permissions."
      code={SERVER_CODE}
    >
      <div className="space-y-6" data-section="server">
        <Panel title="Client-side (DataTable filters locally)">
          <div ref={clientRef} className="min-w-0 overflow-x-auto" data-table-under-test="section-10-client">
            <DataTable
              columns={COLUMNS}
              data={ROWS}
              rowKey="id"
              paginated={false}
              advancedFilterEnabled
              advancedFilterFields={ALERT_FIELDS}
              advancedFilterOperatorRegistry={ALERT_REGISTRY}
              defaultAdvancedFilterValue={clientInitial}
              onAdvancedFilterChange={setClientFilter}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span>Filter: <code className="font-mono">{describeGroup(clientFilter)}</code></span>
            <CheckBadge label="Rendered rows" expected={expectedCount(clientFilter)} actual={clientRendered} />
          </div>
        </Panel>

        <Panel title="Manual / server-side (manualFiltering + isFetching)">
          <div className="flex flex-wrap items-end gap-4">
            <ControlSelect id="srv-delay" label="Simulated server delay" value={delay} onChange={setDelay} options={[{ value: '400', label: '400 ms' }, { value: '3000', label: '3 s' }]} />
            <ControlSelect id="srv-adapter" label="Query adapter mode" value={adapterKind} onChange={(v) => { setAdapterKind(v); setAdapterCalls([]); }} options={[{ value: 'spy', label: 'Recording DQL adapter' }, { value: 'throwing', label: 'Adapter that throws' }]} />
          </div>
          <div ref={serverRef} className="min-w-0 overflow-x-auto" data-table-under-test="section-10-server">
            <DataTable
              columns={COLUMNS}
              data={serverRows}
              rowKey="id"
              paginated={false}
              manualFiltering
              isFetching={isFetching}
              advancedFilterEnabled
              advancedFilterFields={ALERT_FIELDS}
              advancedFilterOperatorRegistry={ALERT_REGISTRY}
              advancedFilterQueryAdapter={probeAdapter}
              onAdvancedFilterChange={handleServerChange}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span>Last request filter: <code className="font-mono">{describeGroup(serverFilter)}</code></span>
            <span>· isFetching: <strong>{String(isFetching)}</strong></span>
            {!isFetching && <CheckBadge label="Rows after server response" expected={expectedCount(serverFilter)} actual={serverRendered} />}
          </div>
          {duringFetch !== null && (
            <p className="text-[13px]" data-during-fetch={duringFetch}>
              Rows rendered 50 ms after Apply (before the server answered): <strong>{duringFetch}</strong>. In manual mode DataTable must keep showing the previous server rows until new data arrives.
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <JsonBlock label="Request payload built in onAdvancedFilterChange" value={payload ?? '— apply a filter —'} />
            <EventLog events={events} counts={counts} onClear={clear} label="Server events" />
          </div>
          <KnownLimitation title="Query adapter handling in DataTable integration">
            <p>DataTable passes the adapter to its embedded AdvancedFilter, while <code>onAdvancedFilterChange</code> receives two arguments: <code>(value: FilterGroup, serialized?: unknown)</code>. When <code>advancedFilterQueryAdapter</code> is configured and its <code>serialize()</code> succeeds, the serialized query is passed as the second argument. If serialization throws, the error is handled internally and <code>serialized</code> is <code>undefined</code>. If your application requires customized query serialization or specific error handling for server requests, you can also perform transformations directly inside your <code>onAdvancedFilterChange</code> handler.</p>
            <ul className="list-disc space-y-0.5 pl-5" data-adapter-calls={adapterCalls.length} data-adapter-args={callbackArgs ?? ''}>
              <li>Adapter serialize() calls recorded: <strong>{adapterCalls.length}</strong>{adapterCalls.length > 0 && <> — last: <code className="font-mono">{adapterCalls[adapterCalls.length - 1].output}</code></>}</li>
              <li>Arguments received by onAdvancedFilterChange: <strong>{callbackArgs ?? '—'}</strong> (FilterGroup object + optional serialized output)</li>
              <li>With the throwing adapter the filter still commits, and the error is handled internally.</li>
            </ul>
          </KnownLimitation>
        </Panel>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 11. DQL ADAPTER
// ═══════════════════════════════════════════════════════════════════════════

const DQL_ADAPTER_CODE = `import { AdvancedFilter } from 'invin-uix';
import { parseDQL, serializeDQL, createDQLAdapter } from 'invin-uix/ui/advanced-filter';

const fields = [
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'riskScore', label: 'Risk', type: 'number' },
  { name: 'lastSeenAt', label: 'Last Seen', type: 'datetime' },
];

// Parse: never throws. An empty string gives an empty group and no error.
const { group, error } = parseDQL("Severity == 'critical' AND Risk > 80", { fields });
if (error) console.log(error.message, 'at', error.position);

// Serialize: labels (default) or names, single (default) or double quotes
serializeDQL(group, { fields });                                       // Severity == 'critical' AND Risk > 80
serializeDQL(group, { fields, fieldLabelMode: 'name', quoteChar: '"' }); // severity == "critical" AND riskScore > 80

// As a queryAdapter: onApply's 2nd argument is the DQL of the normalized group
<AdvancedFilter
  fields={fields}
  mode="inline"
  queryAdapter={createDQLAdapter({ fields })}
  onApply={(group, dql) => fetch('/api/search?q=' + encodeURIComponent(dql))}
/>`;

function DqlAdapterSection() {
  const [text, setText] = useState("(Severity == 'critical' OR Severity == 'high') AND Status == 'open'");
  const [quoteChar, setQuoteChar] = useState("'");
  const [labelMode, setLabelMode] = useState('label');
  const [applied, setApplied] = useState(null);
  const parsed = useMemo(() => parseDQL(text, { fields: ALERT_FIELDS }), [text]);
  const reserialized = parsed.group ? serializeDQL(parsed.group, { fields: ALERT_FIELDS, quoteChar, fieldLabelMode: labelMode }) : null;
  const reparsed = reserialized !== null ? parseDQL(reserialized, { fields: ALERT_FIELDS }) : null;
  const roundTrip = reparsed && !reparsed.error && stripIds(reparsed.group) === stripIds(parsed.group) ? 'equal' : 'different';
  const rows = parsed.group ? runEngine(parsed.group) : [];
  const adapter = useMemo(() => createDQLAdapter({ fields: ALERT_FIELDS }), []);
  // Fresh ids: FilterBuilder derives element ids from condition ids, so two builders must not share one group object.
  const adapterDefault = useMemo(
    () => group('and', [cond('severity', 'equals', 'critical'), group('or', [STATUS_OPEN(), cond('riskScore', 'gte', 95)])]),
    []
  );

  const examples = useMemo(
    () =>
      DQL_EXAMPLES.filter((e) => !e.invalid).map((e) => {
        const g = parseDQL(e.dql, { fields: ALERT_FIELDS }).group;
        const out = serializeDQL(g, { fields: ALERT_FIELDS });
        const back = parseDQL(out, { fields: ALERT_FIELDS });
        return { ...e, out, equal: !back.error && stripIds(back.group) === stripIds(g) ? 'equal' : 'different' };
      }),
    []
  );

  return (
    <PlaygroundSection
      title="11. DQL Adapter"
      description="parseDQL / serializeDQL convert between FilterGroup and a readable query string, and createDQLAdapter plugs that into AdvancedFilter so onApply receives the DQL as its second argument. Use it for URL parameters, audit logs, or backends that accept a query string."
      code={DQL_ADAPTER_CODE}
    >
      <div className="space-y-4" data-section="dql-adapter">
        <div className="flex flex-wrap gap-2" role="group" aria-label="DQL examples">
          {[...DQL_EXAMPLES, { label: 'Empty string', dql: '' }].map((e) => (
            <Button key={e.label} size="sm" variant="outline" onClick={() => setText(e.dql)}>{e.label}</Button>
          ))}
        </div>
        <div className="space-y-1">
          <Label htmlFor="dql-playground">DQL input</Label>
          <Textarea id="dql-playground" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="font-mono text-sm" />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <ControlSelect id="dql-quote" label="quoteChar" value={quoteChar} onChange={setQuoteChar} options={[{ value: "'", label: "' (default)" }, { value: '"', label: '"' }]} />
          <ControlSelect id="dql-label-mode" label="fieldLabelMode" value={labelMode} onChange={setLabelMode} options={[{ value: 'label', label: 'label (default)' }, { value: 'name', label: 'name' }]} />
        </div>
        {parsed.error ? (
          <Alert variant="destructive" size="compact" role="alert" data-dql-error>
            <AlertTitle>parseDQL error</AlertTitle>
            <AlertDescription>{parsed.error.message} (position {parsed.error.position})</AlertDescription>
          </Alert>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <JsonBlock label="parseDQL → group" value={describeGroup(parsed.group)} maxHeight={100} />
            <div className="min-w-0 space-y-2">
              <JsonBlock label="serializeDQL(group, options)" value={reserialized || '(empty string)'} maxHeight={100} />
              <CheckBadge label="parse(serialize(parse(x)))" expected="equal" actual={roundTrip} />
            </div>
          </div>
        )}
        {!parsed.error && <ResultTable rows={rows} expected={expectedCount(parsed.group)} label="Rows for the parsed group" maxRows={5} />}

        <Panel title="Round-trip check for every valid example">
          <ul className="space-y-1 text-[12px]">
            {examples.map((e) => (
              <li key={e.label} className="flex flex-wrap items-center gap-2">
                <code className="font-mono break-all">{e.out}</code>
                <CheckBadge expected="equal" actual={e.equal} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="AdvancedFilter with queryAdapter={createDQLAdapter({ fields })}">
          <BuilderFrame label="dql-adapter">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              mode="inline"
              queryAdapter={adapter}
              defaultValue={adapterDefault}
              onApply={(g, serialized) => setApplied({ serialized, expected: serializeDQL(g, { fields: ALERT_FIELDS }) })}
              aria-label="DQL adapter filter"
            />
          </BuilderFrame>
          {applied ? (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span>onApply 2nd argument: <code className="font-mono">{JSON.stringify(applied.serialized)}</code></span>
              <CheckBadge label="equals serializeDQL(normalized)" expected={applied.expected} actual={applied.serialized} />
            </div>
          ) : (
            <SectionNote>Click Apply to see the serialized argument.</SectionNote>
          )}
        </Panel>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 12. JSON-LOGIC ADAPTER
// ═══════════════════════════════════════════════════════════════════════════

const JSON_LOGIC_PRESETS = [
  { key: 'triage', label: 'Critical AND open', group: group('and', [cond('severity', 'equals', 'critical'), cond('status', 'equals', 'open')]) },
  { key: 'or-nested', label: 'Risk between OR tags in', group: group('or', [cond('riskScore', 'between', [60, 80]), cond('tags', 'inList', ['phishing'])]) },
  { key: 'empty', label: 'Assignee is empty', group: group('and', [cond('assignee', 'isEmpty')]) },
  { key: 'text', label: 'Title contains', group: group('and', [cond('title', 'contains', 'ransomware')]) },
  { key: 'datetime', label: 'Datetime after (lossy)', group: group('and', [cond('lastSeenAt', 'datetimeAfter', '2026-11-15T00:00:00Z')]) },
  { key: 'date-between', label: 'Date between range', group: group('and', [cond('detectedOn', 'dateBetween', ['2026-10-20', '2026-11-05'])]), limitation: 'date-range' },
  { key: 'custom', label: 'Critical AND has all of [ransomware, exfiltration]', group: group('and', [cond('severity', 'equals', 'critical'), cond('tags', 'hasAllTags', ['ransomware', 'exfiltration'])]), limitation: 'custom-operator' },
];

const JSON_LOGIC_CODE = `import { AdvancedFilter } from 'invin-uix';
import { createJSONLogicAdapter, serializeWithWarnings } from 'invin-uix/ui/advanced-filter';

const fields = [
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status', label: 'Status', type: 'select', options: ['open', 'investigating', 'closed'] },
  { name: 'lastSeenAt', label: 'Last Seen', type: 'datetime' },
];

const adapter = createJSONLogicAdapter();

// FilterGroup -> JSON-Logic (e.g. for json-logic-js on the server)
const rule = adapter.serialize(group, fields);  // { and: [{ '==': [{ var: 'severity' }, 'critical'] }, ...] }
const back = adapter.deserialize(rule, fields); // JSON-Logic -> FilterGroup

// IMPORTANT: datetime operators are lossy (datetimeAfter -> '>' -> gt).
// serializeWithWarnings reports them:
const { result, warnings } = serializeWithWarnings(group);

// IMPORTANT: JSON-Logic adapter serializes standard operators; custom operators should use serializeFilterGroup(),
// and date ranges deserialize to standard numeric between. Prefer serializeFilterGroup for lossless round-trips.
<AdvancedFilter
  fields={fields}
  mode="inline"
  queryAdapter={adapter}
  onApply={(group, jsonLogicRule) => fetch('/api/alerts', { method: 'POST', body: JSON.stringify(jsonLogicRule) })}
/>`;

function JsonLogicSection() {
  const [presetKey, setPresetKey] = useState('triage');
  const [applied, setApplied] = useState(null);
  const results = useMemo(
    () =>
      JSON_LOGIC_PRESETS.map((p) => {
        const { result, warnings } = serializeWithWarnings(p.group);
        const back = jsonLogic.deserialize(result, ALERT_FIELDS);
        const uiCount = expectedCount(p.group);
        const engineCount = runEngine(p.group).length;
        const serverCount = runEngine(back).length;
        return { ...p, result, warnings, back, uiCount, engineCount, serverCount };
      }),
    []
  );
  const current = results.find((r) => r.key === presetKey);
  // Look up the Known Limitation presets by key so reordering JSON_LOGIC_PRESETS cannot mislabel the panels.
  const d1 = results.find((r) => r.key === 'custom');
  const n1 = results.find((r) => r.key === 'date-between');

  return (
    <PlaygroundSection
      title="12. JSON-Logic Adapter"
      description="createJSONLogicAdapter converts a FilterGroup to a JSON-Logic rule and back, and serializeWithWarnings reports lossy datetime conversions. Use it when the backend evaluates JSON-Logic (json-logic-js, json-logic-py and similar). Each preset applies the deserialized rule with the engine to show what a server would return."
      code={JSON_LOGIC_CODE}
    >
      <div className="space-y-4" data-section="json-logic">
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
          <table className="w-full text-[12px]">
            <caption className="sr-only">JSON-Logic round-trip checks</caption>
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50 text-left">
                <th scope="col" className="px-2 py-1.5">preset</th>
                <th scope="col" className="px-2 py-1.5">warnings</th>
                <th scope="col" className="px-2 py-1.5">UI result vs deserialized-rule result</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.key} className="border-b border-[var(--border)] last:border-0" data-json-logic={r.key}>
                  <td className="px-2 py-1.5">
                    <Button size="sm" variant={r.key === presetKey ? 'primary' : 'ghost'} aria-pressed={r.key === presetKey} onClick={() => setPresetKey(r.key)}>{r.label}</Button>
                  </td>
                  <td className="px-2 py-1.5">{r.warnings.length}</td>
                  <td className="px-2 py-1.5"><CheckBadge compact expected={r.uiCount} actual={r.serverCount} knownLimitation={r.limitation} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <JsonBlock label={`serializeWithWarnings(${current.label}).result`} value={current.result} />
          <div className="min-w-0 space-y-2">
            <JsonBlock label="warnings" value={current.warnings.map((w) => w.message)} maxHeight={100} />
            <JsonBlock label="deserialize(result)" value={describeGroup(current.back)} maxHeight={100} />
            <p className="text-[13px]">UI / engine rows: <strong>{current.engineCount}</strong> · rows for the deserialized rule: <strong>{current.serverCount}</strong> ({idList(runEngine(current.back))})</p>
          </div>
        </div>
        <KnownLimitation title="JSON-Logic serialization with custom operators">
          <p>
            For &quot;Critical AND has all of [ransomware, exfiltration]&quot; the UI shows {d1.engineCount} row(s), but standard JSON-Logic serialization does not include the custom operator,
            so a server returns {d1.serverCount} row(s). serializeWithWarnings reports {d1.warnings.length} warning(s). When using custom operators across network boundaries, use <code>serializeFilterGroup()</code> (JSON) instead of JSON-Logic.
          </p>
        </KnownLimitation>
        <KnownLimitation title="Date range operator round-tripping in JSON-Logic">
          <p>
            <code>dateBetween</code> serializes to <code>&#123;&quot;&lt;=&quot;: [from, var, to]&#125;</code>, which deserializes to <code>between</code>. That operator compares numbers, so the
            restored filter matches {n1.serverCount} row(s) instead of {n1.uiCount}. For exact date type restoration, prefer <code>serializeFilterGroup()</code>.
          </p>
        </KnownLimitation>
        <Panel title="AdvancedFilter with queryAdapter={createJSONLogicAdapter()}">
          <BuilderFrame label="json-logic">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              mode="inline"
              queryAdapter={jsonLogic}
              defaultValue={JSON_LOGIC_PRESETS[0].group}
              onApply={(g, serialized) => setApplied(serialized)}
              aria-label="JSON-Logic adapter filter"
            />
          </BuilderFrame>
          <JsonBlock label="onApply 2nd argument (JSON-Logic rule)" value={applied ?? '— click Apply —'} maxHeight={140} />
        </Panel>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 13. EMPTY NESTED GROUP REGRESSION SCENARIOS
// ═══════════════════════════════════════════════════════════════════════════

const X = () => cond('status', 'equals', 'open');
const EMPTY_GROUP_SCENARIOS = [
  { key: 'A', build: () => group('and', []), intent: 'all rows (empty root = no filter)' },
  { key: 'B', build: () => group('or', []), intent: 'all rows (empty root = no filter)' },
  { key: 'C', build: () => group('and', [X(), group('or', [])]), intent: 'status = open' },
  { key: 'D', build: () => group('or', [X(), group('and', [])]), intent: 'status = open' },
  { key: 'E', build: () => group('and', [group('or', []), group('and', [])]), intent: 'all rows' },
  { key: 'Deep', build: () => group('and', [group('or', [group('and', [])])]), intent: 'all rows' },
  { key: 'Deep OR', build: () => group('or', [X(), group('and', [group('or', [])])]), intent: 'status = open' },
];

function ScenarioDataTable({ value, useDefault, onCount }) {
  const [ref, count] = useRenderedAlertCount();
  useEffect(() => {
    if (count !== null) onCount(count);
  }, [count, onCount]);
  return (
    <div ref={ref} className="min-w-0 overflow-x-auto">
      <DataTable
        columns={COLUMNS}
        data={ROWS}
        rowKey="id"
        paginated={false}
        advancedFilterEnabled
        advancedFilterFields={ALERT_FIELDS}
        advancedFilterOperatorRegistry={ALERT_REGISTRY}
        {...(useDefault ? { defaultAdvancedFilterValue: value } : { advancedFilterValue: value })}
      />
    </div>
  );
}

const EMPTY_GROUPS_CODE = `import { applyFilterGroup, normalizeFilterGroup } from 'invin-uix';
import { DataTable } from 'invin-uix/ui/data-table';

const fields = [{ name: 'status', label: 'Status', type: 'select', options: ['open', 'closed'] }];
const rows = [{ id: 1, status: 'open' }, { id: 2, status: 'closed' }];

// OR(status = open, AND())  — e.g. the user clicked "Add group" and left it empty
const filter = {
  type: 'group', id: 'root', combinator: 'or',
  rules: [
    { type: 'condition', id: 'c1', field: 'status', operator: 'equals', value: 'open' },
    { type: 'group', id: 'g1', combinator: 'and', rules: [] },
  ],
};

applyFilterGroup(rows, filter, fields);                                // 2 rows: empty AND is vacuously true
applyFilterGroup(rows, normalizeFilterGroup(filter, fields), fields);  // 1 row: empty group removed

// IMPORTANT: when you call the raw engine yourself, normalize first.
// AdvancedFilter Apply and DataTable already normalize for you:
<DataTable columns={columns} data={rows} rowKey="id" paginated={false}
  advancedFilterEnabled advancedFilterFields={fields} advancedFilterValue={filter} /> // 1 row`;

function EmptyGroupsSection() {
  const scenarios = useMemo(
    () =>
      EMPTY_GROUP_SCENARIOS.map((s) => {
        const g = s.build();
        const before = JSON.stringify(g);
        const normalized = normalizeFilterGroup(g, ALERT_FIELDS, ALERT_REGISTRY);
        const after = JSON.stringify(g);
        return {
          ...s,
          group: g,
          raw: applyFilterGroup(ROWS, g, ALERT_FIELDS, ALERT_REGISTRY).length,
          normalizedCount: applyFilterGroup(ROWS, normalized, ALERT_FIELDS, ALERT_REGISTRY).length,
          normalizedDesc: describeGroup(normalized),
          expected: expectedCount(g),
          mutated: before !== after,
        };
      }),
    []
  );
  const [dtCounts, setDtCounts] = useState({});
  const setCount = useCallback((key, n) => setDtCounts((prev) => (prev[key] === n ? prev : { ...prev, [key]: n })), []);

  // Live UI repro
  const liveDefault = useMemo(() => group('or', [X()]), []);
  const [liveApplied, setLiveApplied] = useState(null);
  const liveRows = liveApplied ? runEngine(liveApplied) : null;

  // Unvalidated input vectors
  const d2 = useMemo(
    () => [
      { key: 'd2-contains', label: "OR(status = open, title contains '')", group: group('or', [X(), cond('title', 'contains', '')]) },
      { key: 'd2-inlist', label: 'OR(status = open, severity inList [])', group: group('or', [X(), cond('severity', 'inList', [])]) },
    ].map((v) => ({ ...v, raw: applyFilterGroup(ROWS, v.group, ALERT_FIELDS, ALERT_REGISTRY).length, intended: byPredicate((r) => r.status === 'open'), valid: validateFilterGroup(v.group, ALERT_FIELDS, ALERT_REGISTRY) })),
    []
  );

  return (
    <PlaygroundSection
      title="13. Empty Groups & Edge Cases"
      description="An empty nested group (for example after Add group with no conditions) must not widen a filter. normalizeFilterGroup removes empty nested groups, and AdvancedFilter Apply and DataTable normalize before evaluating. The raw engine evaluates rules as-is, so direct engine callers should normalize first."
      code={EMPTY_GROUPS_CODE}
    >
      <div className="space-y-4" data-section="empty-groups">
        <Alert variant="info" size="compact">
          <AlertTitle>Engine behavior: unnormalized empty groups inside an OR condition</AlertTitle>
          <AlertDescription>
            <span className="text-[13px]">Inside an OR combinator, an unnormalized empty group evaluates to true by boolean logic, causing all rows to match. Always call <code>normalizeFilterGroup(group, fields, registry)</code> before evaluating with <code>applyFilterGroup</code>. The &quot;raw&quot; column below demonstrates the unnormalized evaluation for comparison.</span>
          </AlertDescription>
        </Alert>
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
          <table className="w-full text-[12px]">
            <caption className="sr-only">Empty nested group scenarios</caption>
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50 text-left">
                <th scope="col" className="px-2 py-1.5">#</th>
                <th scope="col" className="px-2 py-1.5">structure (X = status equals open)</th>
                <th scope="col" className="px-2 py-1.5">intended</th>
                <th scope="col" className="px-2 py-1.5">raw engine</th>
                <th scope="col" className="px-2 py-1.5">normalized → engine</th>
                <th scope="col" className="px-2 py-1.5">DataTable (advancedFilterValue)</th>
                <th scope="col" className="px-2 py-1.5">input mutated?</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s) => (
                <tr key={s.key} className="border-b border-[var(--border)] last:border-0 align-top" data-scenario={s.key}>
                  <td className="px-2 py-1.5 font-mono">{s.key}</td>
                  <td className="px-2 py-1.5 font-mono text-[11px]">{describeGroup(s.group)}<br /><span className="text-[var(--muted-foreground)]">→ {s.normalizedDesc}</span></td>
                  <td className="px-2 py-1.5">{s.intent} ({s.expected})</td>
                  <td className="px-2 py-1.5"><CheckBadge compact expected={s.expected} actual={s.raw} knownLimitation="Unnormalized" /></td>
                  <td className="px-2 py-1.5"><CheckBadge compact expected={s.expected} actual={s.normalizedCount} /></td>
                  <td className="px-2 py-1.5">{dtCounts[s.key] === undefined ? '…' : <CheckBadge compact expected={s.expected} actual={dtCounts[s.key]} />}</td>
                  <td className="px-2 py-1.5"><CheckBadge compact expected="no" actual={s.mutated ? 'yes' : 'no'} /></td>
                </tr>
              ))}
              <tr className="align-top" data-scenario="D-default">
                <td className="px-2 py-1.5 font-mono">D′</td>
                <td className="px-2 py-1.5 font-mono text-[11px]">Scenario D via defaultAdvancedFilterValue</td>
                <td className="px-2 py-1.5">status = open ({scenarios[3].expected})</td>
                <td className="px-2 py-1.5">—</td>
                <td className="px-2 py-1.5">—</td>
                <td className="px-2 py-1.5">{dtCounts['D-default'] === undefined ? '…' : <CheckBadge compact expected={scenarios[3].expected} actual={dtCounts['D-default']} />}</td>
                <td className="px-2 py-1.5">—</td>
              </tr>
            </tbody>
          </table>
        </div>
        <details className="rounded-[var(--radius-md)] border border-[var(--border)] p-3">
          <summary className="cursor-pointer text-[13px] text-[var(--muted-foreground)]">Show the DataTables that produce the DataTable column</summary>
          <div className="mt-3 space-y-4">
            {scenarios.map((s) => (
              <div key={s.key} className="space-y-1">
                <p className="font-mono text-[12px]">{s.key}: {describeGroup(s.group)}</p>
                <ScenarioDataTable value={s.group} onCount={(n) => setCount(s.key, n)} />
              </div>
            ))}
            <div className="space-y-1">
              <p className="font-mono text-[12px]">D′ (defaultAdvancedFilterValue)</p>
              <ScenarioDataTable value={scenarios[3].group} useDefault onCount={(n) => setCount('D-default', n)} />
            </div>
          </div>
        </details>

        <Panel title="Live UI repro — add an empty group, then Apply">
          <SectionNote>The builder starts with OR(Status == open). Click &quot;Add group&quot;, remove the starter condition inside the new group so it is empty, then click Apply. onApply must receive a group without empty nested groups, and the result must stay at {byPredicate((r) => r.status === 'open')} rows.</SectionNote>
          <BuilderFrame label="empty-groups-live">
            <AdvancedFilter
              fields={ALERT_FIELDS}
              operatorRegistry={ALERT_REGISTRY}
              mode="inline"
              defaultValue={liveDefault}
              onApply={(g) => setLiveApplied(g)}
              aria-label="Empty group repro filter"
            />
          </BuilderFrame>
          {liveApplied ? (
            <div className="flex flex-wrap items-center gap-2 text-[13px]" data-live-applied={describeGroup(liveApplied)}>
              <span>onApply group: <code className="font-mono">{describeGroup(liveApplied)}</code></span>
              <CheckBadge label="Empty nested groups in onApply" expected="none" actual={hasEmptyNestedGroup(liveApplied) ? 'present' : 'none'} />
              <CheckBadge label="Rows" expected={byPredicate((r) => r.status === 'open')} actual={liveRows.length} />
            </div>
          ) : (
            <SectionNote>Not applied yet.</SectionNote>
          )}
        </Panel>

        <KnownLimitation title="Unvalidated filter groups in direct engine evaluation">
          <p>
            The builder blocks empty values (&quot;Value is required&quot;, &quot;At least one value is required&quot;). If a filter with empty condition values is passed directly to the raw engine without validation, conditions may evaluate true depending on the operator.
            Always run <code>validateFilterGroup()</code> when handling raw external input before evaluation.
          </p>
          <ul className="space-y-2">
            {d2.map((v) => (
              <li key={v.key} className="space-y-1" data-d2={v.key}>
                <p className="font-mono text-[12px]">{v.label} · validateFilterGroup: {v.valid.valid ? 'valid' : v.valid.errors.map((e) => e.message).join(', ')}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <CheckBadge label="raw engine" expected={v.intended} actual={v.raw} knownLimitation="Unvalidated" />
                  {dtCounts[v.key] === undefined ? '…' : <CheckBadge label="DataTable advancedFilterValue" expected={v.intended} actual={dtCounts[v.key]} knownLimitation="Unvalidated" />}
                </div>
              </li>
            ))}
          </ul>
          <details>
            <summary className="cursor-pointer text-[12px]">Show the DataTables</summary>
            <div className="mt-2 space-y-3">
              {d2.map((v) => (
                <ScenarioDataTable key={v.key} value={v.group} onCount={(n) => setCount(v.key, n)} />
              ))}
            </div>
          </details>
        </KnownLimitation>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PROPS TABLES
// ═══════════════════════════════════════════════════════════════════════════

const ENGINE_API = [
  { name: 'applyFilterGroup(rows, group, fields, registry?, getCellValue?)', type: 'T[]', description: 'Pure evaluation. Does not validate and does not normalize: call normalizeFilterGroup first for safe evaluation.' },
  { name: 'validateFilterGroup(group, fields, registry)', type: '{ valid, errors: { conditionId, message }[] }', description: 'Returns every error: required field/operator/value, unknown field/operator, operator not allowed, arity, operator validate() and field validate().' },
  { name: 'normalizeFilterGroup(group, fields, registry?)', type: 'FilterGroup', description: 'Coerces values per field type and removes empty nested groups. Never mutates the input. Pass the custom registry for custom operators.' },
  { name: 'serializeFilterGroup(group) / deserializeFilterGroup(json)', type: 'string / FilterGroup | null', description: 'Stable JSON for URLs, saved views and payloads. deserialize returns null on invalid input.' },
  { name: 'getDefaultRegistry() / createOperatorRegistry(ops) / extendOperatorRegistry(base, ops)', type: 'OperatorRegistry', description: 'Built-in registry, a registry from scratch, or the built-ins plus your operators.' },
  { name: 'BUILT_IN_OPERATORS', type: 'OperatorDef[]', description: 'The 26 built-in operator definitions.' },
  { name: 'parseDQL / serializeDQL / createDQLAdapter', type: "from 'invin-uix/ui/advanced-filter'", description: 'DQL text ⇄ FilterGroup. Supports standard built-in operators.' },
  { name: 'createJSONLogicAdapter / serializeWithWarnings', type: "from 'invin-uix/ui/advanced-filter'", description: 'FilterGroup ⇄ JSON-Logic conversion for standard operators. Use serializeFilterGroup() for custom operators.' },
];

const OPERATOR_DEF_PROPS = [
  { name: 'id', type: 'string', required: true, description: 'Stored in FilterCondition.operator. List it in FilterFieldDef.operators to show it in the UI.' },
  { name: 'label', type: 'string', required: true, description: 'Shown in the operator dropdown. Keep it unique across fields to ensure proper arity resolution.' },
  { name: 'valueArity', type: '0 | 1 | 2 | -1', required: true, description: '0 = no input, 1 = one input, 2 = two inputs ([a, b]), -1 = list (tag input).' },
  { name: 'fieldTypes', type: 'FilterFieldType[]', required: true, description: 'Types the operator applies to. [] = all types.' },
  { name: 'evaluate(cellValue, filterValue)', type: 'boolean', required: true, description: 'Must not throw. UI values arrive as strings.' },
  { name: 'validate(value, fieldDef)', type: 'string | null', description: 'Return an error message to block Apply.' },
];

const FIELD_DEF_PROPS = [
  { name: 'name', type: 'string', required: true, description: 'Row property (or DataTable column id) to read.' },
  { name: 'label', type: 'string', required: true, description: 'Shown in the field dropdown and used by DQL.' },
  { name: 'type', type: "'text' | 'number' | 'date' | 'datetime' | 'select' | 'multiselect' | 'boolean'", required: true, description: 'Selects the value editor and the default operators.' },
  { name: 'options', type: 'string[] | { label, value }[]', description: 'Required for select and multiselect.' },
  { name: 'operators', type: 'string[]', description: 'Operator ids offered for this field, in order. Required to expose custom operators.' },
  { name: 'metadata', type: 'Record<string, unknown>', description: 'Passed through unchanged (for custom value editors and your own UI).' },
  { name: 'validate({ value, operator, operatorDef, condition })', type: 'string | null', description: 'Field-level validation. Runs for every operator, including nullary ones.' },
];

const DATATABLE_PROPS = [
  { name: 'advancedFilterEnabled', type: 'boolean', default: 'false', description: 'Adds the AdvancedFilter to the toolbar and enables the client-side pass.' },
  { name: 'advancedFilterValue', type: 'FilterGroup', description: 'Controlled value. Normalized before evaluation in DataTable.' },
  { name: 'defaultAdvancedFilterValue', type: 'FilterGroup', description: 'Uncontrolled initial value for the filter builder.' },
  { name: 'onAdvancedFilterChange', type: '(value: FilterGroup, serialized?: unknown) => void', description: 'Fires on Apply and Reset. Receives normalized FilterGroup and optional serialized output when advancedFilterQueryAdapter is configured and succeeds.' },
  { name: 'advancedFilterFields', type: 'FilterFieldDef[]', description: 'Explicit fields. Without it, fields come from filterable columns (text/number/select).' },
  { name: 'advancedFilterMode', type: "'popover' | 'sheet' | 'inline'", default: "'popover'", description: 'Where the panel renders.' },
  { name: 'advancedFilterApplyMode', type: "'manual' | 'auto'", default: "'manual'", description: 'In manual mode, filters apply on Apply button click; in auto mode, filters apply immediately on condition change.' },
  { name: 'advancedFilterShowTextQuery', type: 'boolean', default: 'true', description: 'Shows a human-readable text summary of active conditions in the filter panel.' },
  { name: 'advancedFilterShowQueryPreview', type: 'boolean', default: 'false', description: 'Displays a live preview box showing the query serialized by advancedFilterQueryAdapter.' },
  { name: 'advancedFilterPendingRow', type: 'boolean', default: 'false', description: 'Controls whether a blank condition row is automatically appended when adding rules.' },
  { name: 'advancedFilterCustomValueEditors', type: 'Record<string, CustomValueEditorComponent>', description: 'Custom React components for rendering specialized value inputs for specific fields.' },
  { name: 'advancedFilterMaxDepth', type: 'number', default: '1', description: 'Nesting depth for Add group.' },
  { name: 'advancedFilterOperatorRegistry', type: 'OperatorRegistry', description: 'Registry with custom operators.' },
  { name: 'advancedFilterLabels', type: 'Partial<AdvancedFilterLabels>', description: 'Label overrides for the embedded panel.' },
  { name: 'advancedFilterQueryAdapter', type: 'QueryAdapter', description: 'Query adapter called on Apply. onAdvancedFilterChange receives (value, serialized).' },
  { name: 'onAdvancedFilterAdapterError', type: '(error: Error) => void', description: 'Callback invoked when advancedFilterQueryAdapter.serialize throws an error during serialization.' },
  { name: 'manualFiltering', type: 'boolean', default: 'false', description: 'Skips all client-side filtering; filter on the server in onAdvancedFilterChange.' },
  { name: 'isFetching', type: 'boolean', default: 'false', description: 'Shows subtle table overlay and animated search spinner while server request runs.' },
  { name: 'onStateChange', type: '(state: Partial<DataTableState>) => void', description: 'Callback fired whenever internal table state changes (search, filters, pagination, sorting, selection).' },
];

// ═══════════════════════════════════════════════════════════════════════════
// FLAGSHIP INTEGRATION: UNIFIED FOUR-TIER KITCHEN SINK DATA TABLE (BATCH B)
// ═══════════════════════════════════════════════════════════════════════════

const KITCHEN_SINK_COLUMNS = [
  {
    id: 'id',
    header: 'ID',
    accessor: 'id',
    width: '68px',
    cell: ({ value }) => <span className="font-mono text-xs font-semibold text-[var(--muted-foreground)]">#{value}</span>,
  },
  {
    id: 'title',
    header: 'Incident Title',
    accessor: 'title',
    sortable: true,
    filterable: true,
    filterConfig: {
      type: 'text',
      placeholder: 'Filter title...',
    },
    cell: ({ value }) => (
      <span className="font-medium text-[var(--foreground)]">
        {value || <em className="text-[var(--muted-foreground)] font-normal">(unnamed alert)</em>}
      </span>
    ),
  },
  {
    id: 'severity',
    header: 'Severity',
    accessor: 'severity',
    sortable: true,
    filterable: true,
    filterConfig: {
      type: 'select',
      options: [
        { value: 'critical', label: 'Critical' },
        { value: 'high', label: 'High' },
        { value: 'medium', label: 'Medium' },
        { value: 'low', label: 'Low' },
      ],
    },
    cell: ({ value }) => {
      const variant =
        value === 'critical'
          ? 'destructive'
          : value === 'high'
          ? 'warning'
          : value === 'medium'
          ? 'secondary'
          : 'outline';
      return (
        <Badge variant={variant} size="sm" className="capitalize font-medium">
          {value}
        </Badge>
      );
    },
  },
  {
    id: 'status',
    header: 'Status',
    accessor: 'status',
    sortable: true,
    filterable: true,
    filterConfig: {
      type: 'select',
      options: [
        { value: 'open', label: 'Open' },
        { value: 'investigating', label: 'Investigating' },
        { value: 'closed', label: 'Closed' },
      ],
    },
    cell: ({ value }) => {
      const variant =
        value === 'open'
          ? 'warning'
          : value === 'investigating'
          ? 'default'
          : 'outline';
      return (
        <Badge variant={variant} size="sm" className="capitalize font-medium">
          {value}
        </Badge>
      );
    },
  },
  {
    id: 'assignee',
    header: 'Assignee',
    accessor: 'assignee',
    sortable: true,
    filterable: true,
    filterConfig: {
      type: 'select',
      options: [
        { value: 'Aditi Rao', label: 'Aditi Rao' },
        { value: 'Marcus Webb', label: 'Marcus Webb' },
        { value: 'Priya Nair', label: 'Priya Nair' },
      ],
    },
    cell: ({ value }) => value || <span className="text-[var(--muted-foreground)] italic text-xs">Unassigned</span>,
  },
  {
    id: 'riskScore',
    header: 'Risk Score',
    accessor: 'riskScore',
    sortable: true,
    filterable: true,
    filterConfig: {
      type: 'number',
      placeholder: 'Min risk...',
    },
    cell: ({ value }) => {
      const color =
        value >= 90
          ? 'text-red-600 dark:text-red-400 font-bold'
          : value >= 70
          ? 'text-amber-600 dark:text-amber-400 font-semibold'
          : 'text-[var(--foreground)]';
      return <span className={`font-mono text-xs ${color}`}>{value}</span>;
    },
  },
  {
    id: 'quarantined',
    header: 'Quarantined',
    accessor: 'quarantined',
    sortable: true,
    cell: ({ value }) => (
      <Badge variant={value ? 'destructive' : 'outline'} size="sm">
        {value ? 'Quarantined' : 'No'}
      </Badge>
    ),
  },
];

const KITCHEN_SINK_QUICK_FILTERS = [
  {
    id: 'critical',
    label: 'Critical',
    variant: 'danger',
    showCount: true,
    description: 'Show only critical-severity alerts',
    icon: <ShieldWarning size={14} weight="bold" />,
    predicate: (row) => row.severity === 'critical',
  },
  {
    id: 'open',
    label: 'Open',
    variant: 'warning',
    showCount: true,
    description: 'Show only open alerts',
    icon: <WarningCircle size={14} weight="bold" />,
    predicate: (row) => row.status === 'open',
  },
  {
    id: 'investigating',
    label: 'Investigating',
    variant: 'primary',
    showCount: true,
    description: 'Show alerts currently under active investigation',
    icon: <WarningCircle size={14} weight="bold" />,
    predicate: (row) => row.status === 'investigating',
  },
  {
    id: 'quarantined',
    label: 'Quarantined',
    variant: 'success',
    showCount: true,
    description: 'Show host-quarantined alerts',
    icon: <ShieldCheck size={14} weight="bold" />,
    predicate: (row) => Boolean(row.quarantined),
  },
];

const KITCHEN_SINK_CODE = `import { useState } from 'react';
import { DataTable } from 'invin-uix/ui/data-table';
import { ShieldWarning, WarningCircle, ShieldCheck } from 'invin-uix/ui/icons';

// 1. Column definitions with Tier 2 column filter configurations
const columns = [
  { id: 'id', header: 'ID', accessor: 'id', width: '68px' },
  { id: 'title', header: 'Incident Title', accessor: 'title', sortable: true,
    filterable: true, filterConfig: { type: 'text', placeholder: 'Filter title...' } },
  { id: 'severity', header: 'Severity', accessor: 'severity', sortable: true,
    filterable: true, filterConfig: { type: 'select', options: ['critical', 'high', 'medium', 'low'] } },
  { id: 'status', header: 'Status', accessor: 'status', sortable: true,
    filterable: true, filterConfig: { type: 'select', options: ['open', 'investigating', 'closed'] } },
  { id: 'assignee', header: 'Assignee', accessor: 'assignee', sortable: true,
    filterable: true, filterConfig: { type: 'select', options: ['Aditi Rao', 'Marcus Webb', 'Priya Nair'] } },
  { id: 'riskScore', header: 'Risk Score', accessor: 'riskScore', sortable: true,
    filterable: true, filterConfig: { type: 'number', placeholder: 'Min score...' } },
  { id: 'quarantined', header: 'Quarantined', accessor: 'quarantined', sortable: true },
];

// 2. Application-defined Tier 3 QuickFilter presets
const quickFilters = [
  { id: 'critical', label: 'Critical', variant: 'danger', showCount: true,
    icon: <ShieldWarning size={14} weight="bold" />, predicate: (r) => r.severity === 'critical' },
  { id: 'open', label: 'Open', variant: 'warning', showCount: true,
    icon: <WarningCircle size={14} weight="bold" />, predicate: (r) => r.status === 'open' },
  { id: 'investigating', label: 'Investigating', variant: 'primary', showCount: true,
    icon: <WarningCircle size={14} weight="bold" />, predicate: (r) => r.status === 'investigating' },
  { id: 'quarantined', label: 'Quarantined', variant: 'success', showCount: true,
    icon: <ShieldCheck size={14} weight="bold" />, predicate: (r) => Boolean(r.quarantined) },
];

export function UnifiedFilterDataTable({ data, fields, registry }) {
  // Controlled state for all 4 filtering tiers
  const [searchValue, setSearchValue] = useState('');
  const [columnFilters, setColumnFilters] = useState([]);
  const [activeQuickFilters, setActiveQuickFilters] = useState([]);
  const [advancedFilterValue, setAdvancedFilterValue] = useState({
    type: 'group', id: 'root', combinator: 'and', rules: [],
  });

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey="id"
      paginated
      pageSize={5}

      // Tier 1: Global Search [Built-in (Configurable)]
      searchable
      searchValue={searchValue}
      onSearchChange={setSearchValue}
      searchPlaceholder="Search all columns..."

      // Tier 2: Column Filters [Built-in (Configurable)]
      columnFilterable
      columnFilters={columnFilters}
      onColumnFiltersChange={setColumnFilters}

      // Tier 3: Quick Filters [Built-in (Configurable)]
      quickFilters={quickFilters}
      activeQuickFilters={activeQuickFilters}
      onQuickFilterChange={setActiveQuickFilters}
      multipleQuickFilters

      // Tier 4: AdvancedFilter Visual Builder [Built-in Integration / Extensible]
      advancedFilterEnabled
      advancedFilterFields={fields}
      advancedFilterOperatorRegistry={registry}
      advancedFilterValue={advancedFilterValue}
      onAdvancedFilterChange={setAdvancedFilterValue}
      advancedFilterMode="popover"
      advancedFilterMaxDepth={2}
    />
  );
}`;

function countConditions(group) {
  if (!group || !Array.isArray(group.rules)) return 0;
  let count = 0;
  for (const rule of group.rules) {
    if (rule.type === 'condition') {
      if (rule.field && rule.operator) count++;
    } else if (rule.type === 'group') {
      count += countConditions(rule);
    }
  }
  return count;
}

function KitchenSinkIntegrationSection() {
  const [searchValue, setSearchValue] = useState('');
  const [columnFilters, setColumnFilters] = useState([]);
  const [activeQuickFilters, setActiveQuickFilters] = useState([]);
  const [advancedFilterValue, setAdvancedFilterValue] = useState(emptyGroup());
  const [multipleQuickFilters, setMultipleQuickFilters] = useState(true);

  // Active filter indicators
  const isSearchActive = Boolean(searchValue && searchValue.trim().length > 0);
  const columnFiltersCount = columnFilters.length;
  const quickFiltersCount = activeQuickFilters.length;
  const advancedConditionsCount = useMemo(() => countConditions(advancedFilterValue), [advancedFilterValue]);
  const isAnyFilterActive = isSearchActive || columnFiltersCount > 0 || quickFiltersCount > 0 || advancedConditionsCount > 0;

  // Individual Clear Handlers
  const handleClearSearch = useCallback(() => setSearchValue(''), []);
  const handleClearColumnFilters = useCallback(() => setColumnFilters([]), []);
  const handleClearQuickFilters = useCallback(() => setActiveQuickFilters([]), []);
  const handleResetAdvancedFilter = useCallback(() => setAdvancedFilterValue(emptyGroup()), []);

  // Reset All Handlers
  const handleResetAll = useCallback(() => {
    setSearchValue('');
    setColumnFilters([]);
    setActiveQuickFilters([]);
    setAdvancedFilterValue(emptyGroup());
  }, []);

  // Quick 1-Click Verification Scenarios
  const applyScenario1 = useCallback(() => {
    // Scenario 1: Search + Quick Filter
    setSearchValue('ransomware');
    setActiveQuickFilters(['critical']);
    setColumnFilters([]);
    setAdvancedFilterValue(emptyGroup());
  }, []);

  const applyScenario2 = useCallback(() => {
    // Scenario 2: Column Filter + Quick Filter
    setSearchValue('');
    setColumnFilters([{ columnId: 'status', value: 'investigating', operator: 'equals' }]);
    setActiveQuickFilters(['critical']);
    setAdvancedFilterValue(emptyGroup());
  }, []);

  const applyScenario3 = useCallback(() => {
    // Scenario 3: All 4 Tiers Simultaneously
    setSearchValue('beacon');
    setColumnFilters([{ columnId: 'status', value: 'open', operator: 'equals' }]);
    setActiveQuickFilters(['critical']);
    setAdvancedFilterValue(group('and', [cond('quarantined', 'isTrue')]));
  }, []);

  // Real-time calculation of matching rows across all active tiers (identical to DataTable pipeline)
  const matchingRows = useMemo(() => {
    let res = [...SECURITY_ALERTS];

    // Tier 1: Global Search
    if (searchValue && searchValue.trim()) {
      const q = searchValue.trim().toLowerCase();
      res = res.filter((row) =>
        ['id', 'title', 'severity', 'status', 'assignee', 'riskScore'].some((col) => {
          const val = row[col];
          return val != null && String(val).toLowerCase().includes(q);
        })
      );
    }

    // Tier 2: Column Filters
    if (columnFilters.length > 0) {
      res = res.filter((row) =>
        columnFilters.every((filter) => {
          const val = row[filter.columnId];
          if (filter.operator === 'equals' || !filter.operator) {
            return String(val ?? '').toLowerCase() === String(filter.value ?? '').toLowerCase();
          }
          if (filter.operator === 'contains') {
            return String(val ?? '').toLowerCase().includes(String(filter.value ?? '').toLowerCase());
          }
          if (filter.operator === 'gt') return Number(val) > Number(filter.value);
          if (filter.operator === 'gte') return Number(val) >= Number(filter.value);
          if (filter.operator === 'lt') return Number(val) < Number(filter.value);
          if (filter.operator === 'lte') return Number(val) <= Number(filter.value);
          return true;
        })
      );
    }

    // Tier 3: AdvancedFilter
    if (advancedFilterValue && advancedFilterValue.rules && advancedFilterValue.rules.length > 0) {
      const normalized = normalizeFilterGroup(advancedFilterValue, ALERT_FIELDS, ALERT_REGISTRY);
      if (normalized.rules.length > 0) {
        res = applyFilterGroup(res, normalized, ALERT_FIELDS, ALERT_REGISTRY);
      }
    }

    // Tier 4: Quick Filters
    if (activeQuickFilters.length > 0) {
      const activePreds = KITCHEN_SINK_QUICK_FILTERS
        .filter((q) => activeQuickFilters.includes(q.id))
        .map((q) => q.predicate);
      if (activePreds.length > 0) {
        res = res.filter((row, idx) => activePreds.every((pred) => pred(row, idx)));
      }
    }

    return res;
  }, [searchValue, columnFilters, advancedFilterValue, activeQuickFilters]);

  return (
    <PlaygroundSection
      title="Unified Filter Integration"
      description="Explore how global search, column filters, quick presets and advanced conditions work together in a single DataTable. All four tiers combine sequentially with strict AND logic."
      code={KITCHEN_SINK_CODE}
    >
      <div className="space-y-4" data-section="unified-kitchen-sink">
        {/* Tier Capability Matrix / Guide */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--foreground)]">Tier 1: Global Search</span>
              <Badge variant="outline" size="sm">Built-in</Badge>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">Case-insensitive substring match across all visible columns (OR logic across columns).</p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--foreground)]">Tier 2: Column Filters</span>
              <Badge variant="outline" size="sm">Built-in</Badge>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">Targeted header dropdowns (Severity, Status, Assignee, Risk) with per-column predicates.</p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--foreground)]">Tier 3: Quick Filters</span>
              <Badge variant="secondary" size="sm">Configurable</Badge>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">Predefined infobar chips with live matching counts. Combines with AND logic.</p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--foreground)]">Tier 4: AdvancedFilter</span>
              <Badge variant="default" size="sm">Extensible</Badge>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">Toolbar visual builder with 26 operators, nested AND/OR groups, and custom operators.</p>
          </div>
        </div>

        {/* Active Filter Summary & Reset Bar */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Active Filter Summary:
              </span>
              <Badge variant="outline" size="sm" className="font-mono font-medium">
                Results: {matchingRows.length} of {SECURITY_ALERTS.length} incidents
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs">
                <Switch
                  id="multi-quick-switch"
                  size="sm"
                  checked={multipleQuickFilters}
                  onCheckedChange={setMultipleQuickFilters}
                />
                <Label htmlFor="multi-quick-switch" className="text-xs text-[var(--muted-foreground)] cursor-pointer">
                  Multi-QuickFilters
                </Label>
              </div>

              {isAnyFilterActive && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleResetAll}
                  className="gap-1 text-xs text-destructive hover:text-destructive h-7"
                >
                  <ArrowCounterClockwise size={12} weight="bold" />
                  Reset All Filters
                </Button>
              )}
            </div>
          </div>

          {/* Active Tiers Status Badges & Individual Clear Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Global Search Status */}
            {isSearchActive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] font-medium">
                <MagnifyingGlass size={12} weight="bold" />
                Search: &ldquo;{searchValue}&rdquo;
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear global search"
                  className="ml-0.5 rounded-full p-0.5 hover:bg-[var(--background)] transition-colors cursor-pointer"
                >
                  <XIcon size={12} weight="bold" />
                </button>
              </span>
            ) : (
              <span className="text-[11px] text-[var(--muted-foreground)]">Search: Inactive</span>
            )}

            <span className="text-[var(--border)] select-none">|</span>

            {/* Column Filters Status */}
            {columnFiltersCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] font-medium">
                Column Filters: {columnFiltersCount} active ({columnFilters.map((f) => f.columnId).join(', ')})
                <button
                  type="button"
                  onClick={handleClearColumnFilters}
                  aria-label="Clear column filters"
                  className="ml-0.5 rounded-full p-0.5 hover:bg-[var(--background)] transition-colors cursor-pointer"
                >
                  <XIcon size={12} weight="bold" />
                </button>
              </span>
            ) : (
              <span className="text-[11px] text-[var(--muted-foreground)]">Column Filters: None</span>
            )}

            <span className="text-[var(--border)] select-none">|</span>

            {/* Quick Filters Status */}
            {quickFiltersCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] font-medium">
                Quick Filters: {quickFiltersCount} active ({activeQuickFilters.join(', ')})
                <button
                  type="button"
                  onClick={handleClearQuickFilters}
                  aria-label="Clear quick filters"
                  className="ml-0.5 rounded-full p-0.5 hover:bg-[var(--background)] transition-colors cursor-pointer"
                >
                  <XIcon size={12} weight="bold" />
                </button>
              </span>
            ) : (
              <span className="text-[11px] text-[var(--muted-foreground)]">Quick Filters: None</span>
            )}

            <span className="text-[var(--border)] select-none">|</span>

            {/* AdvancedFilter Status */}
            {advancedConditionsCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] font-medium">
                <Funnel size={12} weight="bold" />
                AdvancedFilter: {advancedConditionsCount} condition(s)
                <button
                  type="button"
                  onClick={handleResetAdvancedFilter}
                  aria-label="Reset advanced filter"
                  className="ml-0.5 rounded-full p-0.5 hover:bg-[var(--background)] transition-colors cursor-pointer"
                >
                  <XIcon size={12} weight="bold" />
                </button>
              </span>
            ) : (
              <span className="text-[11px] text-[var(--muted-foreground)]">AdvancedFilter: None</span>
            )}
          </div>

          {/* Quick Combination Presets */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-[var(--muted-foreground)] uppercase mr-1">
              Test Presets:
            </span>
            <Button size="sm" variant="outline" onClick={applyScenario1} className="h-6 text-[11px] px-2">
              1: Ransomware + Critical (Search + Quick)
            </Button>
            <Button size="sm" variant="outline" onClick={applyScenario2} className="h-6 text-[11px] px-2">
              2: Investigating Status (Column + Quick)
            </Button>
            <Button size="sm" variant="outline" onClick={applyScenario3} className="h-6 text-[11px] px-2">
              3: Beacon + Open + Critical + Quarantined (All 4 Tiers)
            </Button>
            {isAnyFilterActive && (
              <Button size="sm" variant="ghost" onClick={handleResetAll} className="h-6 text-[11px] px-2 text-destructive">
                Clear All
              </Button>
            )}
          </div>
        </div>

        {/* The Flagship Interactive DataTable */}
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--background)] p-1 overflow-hidden">
          <DataTable
            columns={KITCHEN_SINK_COLUMNS}
            data={SECURITY_ALERTS}
            rowKey="id"
            paginated
            pageSize={5}
            pageSizeOptions={[5, 10, 20]}
            showRowsPerPage

            // Tier 1: Global Search
            searchable
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            searchPlaceholder="Search incidents across all columns (e.g. ransomware, beacon)..."

            // Tier 2: Column Filters
            columnFilterable
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}

            // Tier 3: Quick Filters
            quickFilters={KITCHEN_SINK_QUICK_FILTERS}
            activeQuickFilters={activeQuickFilters}
            onQuickFilterChange={setActiveQuickFilters}
            multipleQuickFilters={multipleQuickFilters}
            showQuickFilters

            // Tier 4: AdvancedFilter
            advancedFilterEnabled
            advancedFilterFields={ALERT_FIELDS}
            advancedFilterOperatorRegistry={ALERT_REGISTRY}
            advancedFilterValue={advancedFilterValue}
            onAdvancedFilterChange={setAdvancedFilterValue}
            advancedFilterMode="popover"
            advancedFilterMaxDepth={2}
          />
        </div>

        {/* Technical Architecture Notes */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/20 p-3 text-xs space-y-1.5 text-[var(--muted-foreground)]">
          <p className="font-semibold text-[var(--foreground)]">Execution Pipeline &amp; Combination Semantics:</p>
          <p>
            1. <strong>Strict AND Intersection</strong>: A row must independently pass Global Search, all active Column Filters, the embedded AdvancedFilter rules, and all active Quick Filters to appear in the table.
          </p>
          <p>
            2. <strong>State Ownership &amp; Clearing</strong>: Each tier is controlled by its own state slice. Clearing one tier (e.g. Global Search) immediately re-evaluates the pipeline while preserving the active states of the other three tiers.
          </p>
          <p>
            3. <strong>Pagination &amp; Sorting</strong>: Sorting is applied after all active filtering tiers, and pagination automatically resets to page 1 upon any filter state change to prevent blank pages.
          </p>
        </div>
      </div>
    </PlaygroundSection>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ARCHITECTURE OVERVIEW & QUICK NAVIGATION (BATCH A)
// ═══════════════════════════════════════════════════════════════════════════

function FourTierArchitectureSection() {
  const tiers = [
    {
      tier: 'Tier 1',
      name: 'Global Search',
      prop: 'searchable={true}',
      classification: 'Built-in (Configurable)',
      useCase: 'Fast operational keyword search across all visible columns.',
      mechanism: 'Case-insensitive substring match. Evaluates with OR logic across visible columns.',
    },
    {
      tier: 'Tier 2',
      name: 'Column Filters',
      prop: 'columnFilterable={true}',
      classification: 'Built-in (Configurable)',
      useCase: 'Targeted single-column filtering via header dropdowns or inputs.',
      mechanism: 'Per-column predicates. Evaluates with AND logic across all configured columns.',
    },
    {
      tier: 'Tier 3',
      name: 'Quick Filters',
      prop: 'quickFilters={[...]}',
      classification: 'Built-in (Configurable)',
      useCase: 'One-click category preset chips with live matching row count badges.',
      mechanism: 'Predefined row predicates in info-bar. Supports single or multi-select AND combinations.',
    },
    {
      tier: 'Tier 4',
      name: 'AdvancedFilter',
      prop: 'advancedFilterEnabled={true}',
      classification: 'Built-in Integration / Extensible',
      useCase: 'Compound visual queries, nested AND/OR groups, and backend query serialization.',
      mechanism: 'Embedded toolbar button opening popover, sheet, or inline builder with 26 operators.',
    },
  ];

  return (
    <div id="ecosystem-architecture" className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 scroll-mt-16 sm:scroll-mt-20">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
            Four-Tier Filtering Architecture &amp; Execution Pipeline
          </h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]">
            Sequential AND Intersection
          </span>
        </div>
        <p className="text-caption text-[var(--muted-foreground)] max-w-3xl">
          Invin-UI DataTable coordinates four distinct filtering layers. Every tier operates at a specific level of granularity, and all active tiers combine sequentially with strict AND logic.
        </p>
      </div>

      {/* Visual Execution Pipeline Flow */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">
          Verified Execution Pipeline Order
        </p>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-mono">
          <span className="px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] font-medium text-[var(--foreground)]">
            Raw Data
          </span>
          <span className="text-[var(--muted-foreground)]">→</span>
          <span className="px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]">
            1. Global Search
          </span>
          <span className="text-[var(--muted-foreground)]">→</span>
          <span className="px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]">
            2. Column Filters
          </span>
          <span className="text-[var(--muted-foreground)]">→</span>
          <span className="px-2 py-1 rounded bg-[var(--accent)]/15 border border-[var(--accent)]/40 font-semibold text-[var(--foreground)]">
            3. AdvancedFilter
          </span>
          <span className="text-[var(--muted-foreground)]">→</span>
          <span className="px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]">
            4. Quick Filters
          </span>
          <span className="text-[var(--muted-foreground)]">→</span>
          <span className="px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]">
            Multi-Sort
          </span>
          <span className="text-[var(--muted-foreground)]">→</span>
          <span className="px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] font-medium text-[var(--foreground)]">
            Pagination
          </span>
        </div>
      </div>

      {/* Four Tier Detail Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {tiers.map((t) => (
          <div key={t.tier} className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 space-y-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">{t.tier}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)]">
                  {t.classification}
                </span>
              </div>
              <h4 className="text-sm font-semibold text-[var(--foreground)]">{t.name}</h4>
              <code className="text-[11px] text-[var(--accent)] font-mono block break-all">{t.prop}</code>
              <p className="text-[12px] text-[var(--muted-foreground)] leading-relaxed">{t.useCase}</p>
            </div>
            <div className="pt-2 border-t border-[var(--border)]/60 text-[11px] text-[var(--muted-foreground)]">
              {t.mechanism}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickJumpNav() {
  const links = [
    { label: 'Architecture', href: '#ecosystem-architecture' },
    { label: 'Unified Integration', href: '#ecosystem-kitchen-sink' },
    { label: 'Field Types', href: '#ecosystem-field-types' },
    { label: 'Operators', href: '#ecosystem-operators' },
    { label: 'Visual Builder', href: '#ecosystem-visual-builder' },
    { label: 'Controlled State', href: '#ecosystem-controlled' },
    { label: 'DataTable', href: '#ecosystem-datatable' },
    { label: 'Server-Side', href: '#ecosystem-server' },
    { label: 'Query Adapters', href: '#ecosystem-dql' },
    { label: 'Headless Engine', href: '#ecosystem-engine' },
    { label: 'API Reference', href: '#ecosystem-api-reference' },
  ];

  return (
    <nav aria-label="Quick Jump Navigation" className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]/50 p-2.5">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-medium">
        <span className="text-[var(--muted-foreground)] font-semibold select-none pr-1">Quick Jump:</span>
        {links.map((link, idx) => (
          <span key={link.href} className="inline-flex items-center gap-1.5 sm:gap-2">
            <a
              href={link.href}
              className="px-2.5 py-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/40 text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors"
            >
              {link.label}
            </a>
            {idx < links.length - 1 && (
              <span className="hidden sm:inline text-[var(--border)] select-none" aria-hidden="true">
                |
              </span>
            )}
          </span>
        ))}
      </div>
    </nav>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════════

const IMPORT_CODE = `import { AdvancedFilter, applyFilterGroup, validateFilterGroup, normalizeFilterGroup, extendOperatorRegistry, getDefaultRegistry, BUILT_IN_OPERATORS } from 'invin-uix';
import { parseDQL, serializeDQL, createDQLAdapter, createJSONLogicAdapter, serializeWithWarnings } from 'invin-uix/ui/advanced-filter';
import { DataTable } from 'invin-uix/ui/data-table';`;

export default function FilterEcosystemDemo() {
  return (
    <ComponentPage
      name="Filter Ecosystem"
      description="Master architecture and integration guide for Invin-UI filtering: from fast operational search and column filters to compound visual rules, headless evaluation, and backend query serialization."
      importCode={IMPORT_CODE}
      badges={[
        { label: 'Architecture Guide', variant: 'secondary' },
        { label: '4 Filtering Tiers', variant: 'outline' },
        { label: '24 SOC Alerts', variant: 'outline' },
      ]}
    >
      <Alert variant="info" size="compact" className="border-[var(--accent)]/30 bg-[var(--accent)]/5">
        <AlertTitle className="text-sm font-semibold text-[var(--foreground)]">Developer Learning Path</AlertTitle>
        <AlertDescription className="text-caption text-[var(--muted-foreground)] space-y-1 mt-1">
          <p>
            This guide demonstrates how Invin-UI&apos;s filtering layers work together in real applications.
            Start with the <a href="#ecosystem-architecture" className="text-[var(--accent)] underline underline-offset-2 font-medium">Architecture Overview</a> below, test the <a href="#ecosystem-kitchen-sink" className="text-[var(--accent)] underline underline-offset-2 font-medium">Unified Filter Integration</a> for all 4 tiers active together, explore <a href="#ecosystem-datatable" className="text-[var(--accent)] underline underline-offset-2 font-medium">DataTable Integration</a> for production grids, inspect <a href="#ecosystem-server" className="text-[var(--accent)] underline underline-offset-2 font-medium">Server-Side Filtering</a> for backend APIs, or jump to <a href="?demo=advanced-filter" className="text-[var(--accent)] underline underline-offset-2 font-medium">AdvancedFilter Demo →</a> for the component-level visual builder manual.
          </p>
        </AlertDescription>
      </Alert>

      <FourTierArchitectureSection />

      <QuickJumpNav />

      {/* ─── Flagship Integration: Unified Four-Tier Kitchen Sink (Batch B) ─── */}
      <div id="ecosystem-kitchen-sink" className="scroll-mt-16 sm:scroll-mt-20">
        <KitchenSinkIntegrationSection />
      </div>

      {/* ─── Section 1: Basic Filter Engine ─── */}
      <div id="ecosystem-engine" className="scroll-mt-16 sm:scroll-mt-20">
        <EngineSection />
      </div>

      {/* ─── Section 2: All 7 Field Types ─── */}
      <div id="ecosystem-field-types" className="scroll-mt-16 sm:scroll-mt-20">
        <FieldTypesSection />
      </div>

      {/* ─── Section 3: Built-in Operators ─── */}
      <div id="ecosystem-operators" className="scroll-mt-16 sm:scroll-mt-20">
        <OperatorsSection />
      </div>

      {/* ─── Section 4: Custom Operator Registry ─── */}
      <div id="ecosystem-custom-operators" className="scroll-mt-16 sm:scroll-mt-20">
        <CustomOperatorsSection />
      </div>

      {/* ─── Section 5: AdvancedFilter Visual Builder ─── */}
      <div id="ecosystem-visual-builder" className="scroll-mt-16 sm:scroll-mt-20">
        <VisualBuilderSection />
      </div>

      {/* ─── Section 6: Text Query / DQL ─── */}
      <div id="ecosystem-text-query" className="scroll-mt-16 sm:scroll-mt-20">
        <TextQuerySection />
      </div>

      {/* ─── Section 7: Query Preview ─── */}
      <div id="ecosystem-query-preview" className="scroll-mt-16 sm:scroll-mt-20">
        <QueryPreviewSection />
      </div>

      {/* ─── Section 8: Controlled & Uncontrolled Modes ─── */}
      <div id="ecosystem-controlled" className="scroll-mt-16 sm:scroll-mt-20">
        <ControlledSection />
      </div>

      {/* ─── Section 9: DataTable Integration ─── */}
      <div id="ecosystem-datatable" className="scroll-mt-16 sm:scroll-mt-20">
        <DataTableSection />
      </div>

      {/* ─── Section 10: Client-side vs Manual/Server-side Filtering ─── */}
      <div id="ecosystem-server" className="scroll-mt-16 sm:scroll-mt-20">
        <ServerSection />
      </div>

      {/* ─── Section 11: DQL Adapter ─── */}
      <div id="ecosystem-dql" className="scroll-mt-16 sm:scroll-mt-20">
        <DqlAdapterSection />
      </div>

      {/* ─── Section 12: JSON-Logic Adapter ─── */}
      <div id="ecosystem-json-logic" className="scroll-mt-16 sm:scroll-mt-20">
        <JsonLogicSection />
      </div>

      {/* ─── Section 13: Empty Groups & Edge Cases ─── */}
      <div id="ecosystem-empty-groups" className="scroll-mt-16 sm:scroll-mt-20">
        <EmptyGroupsSection />
      </div>

      {/* ─── Related Filter & Table Guides (Companion Navigation) ─── */}
      <div className="space-y-3">
        <h3 className="text-label font-semibold text-[var(--foreground)]">Related Filter &amp; Table Guides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <a
            href="?demo=advanced-filter"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                AdvancedFilter Guide →
              </span>
              <Badge variant="outline" size="sm">Component Manual</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              17 structured sections covering the visual builder, display modes, custom value editors, and full props reference.
            </p>
          </a>

          <a
            href="?demo=data-table-search"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                DataTable Search &amp; Quick Filters →
              </span>
              <Badge variant="outline" size="sm">Operational</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Focused operational filtering: debounced search, custom toolbar inputs, column filter dropdowns, and quick filter chips.
            </p>
          </a>

          <a
            href="?demo=data-table-advanced"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                DataTable REST API &amp; Server Operations →
              </span>
              <Badge variant="outline" size="sm">REST &amp; Server</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              REST API integration: server-side pagination, sorting, search, filtering, AbortController cancellation, loading states, and error recovery.
            </p>
          </a>
        </div>
      </div>

      {/* ─── Complete API Reference Tables ─── */}
      <div id="ecosystem-api-reference" className="space-y-8 scroll-mt-16 sm:scroll-mt-20">
        <h2 className="text-[var(--foreground)] font-[700] tracking-[-0.02em] text-lg">API Reference</h2>
        <PropsTable title="Engine and adapter API" props={ENGINE_API} />
        <PropsTable title="OperatorDef" props={OPERATOR_DEF_PROPS} />
        <PropsTable title="FilterFieldDef" props={FIELD_DEF_PROPS} />
        <PropsTable title="DataTable advanced filter props" props={DATATABLE_PROPS} />
      </div>
    </ComponentPage>
  );
}
