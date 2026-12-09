/* eslint-disable react-refresh/only-export-components */
// Shared data, field definitions, custom operators and small display helpers for
// FilterEcosystemDemo.jsx. Demo-only: nothing here is part of the library.
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Badge } from 'invin-uix/ui/badge';
import { Alert, AlertTitle, AlertDescription } from 'invin-uix/ui/alert';
import { extendOperatorRegistry, getDefaultRegistry } from 'invin-uix';

// ═══════════════════════════════════════════════════════════════════════════
// SAMPLE DATA — 24 SOC alerts covering all 7 field types and the edge cases
// (empty title, null assignee, empty tag list, score 0 and 100, same-day times).
// ═══════════════════════════════════════════════════════════════════════════

export const SECURITY_ALERTS = [
  { id: 1, title: 'Ransomware beacon to 185.220.101.4', assignee: 'Aditi Rao', riskScore: 97, detectedOn: '2026-11-17', lastSeenAt: '2026-11-17T08:15:00Z', severity: 'critical', status: 'open', tags: ['ransomware', 'exfiltration'], quarantined: true },
  { id: 2, title: 'Impossible-travel sign-in', assignee: 'Marcus Webb', riskScore: 72, detectedOn: '2026-11-16', lastSeenAt: '2026-11-17T02:40:00Z', severity: 'high', status: 'investigating', tags: ['cloud'], quarantined: false },
  { id: 3, title: 'Phishing link clicked by finance user', assignee: 'Priya Nair', riskScore: 45, detectedOn: '2026-11-15', lastSeenAt: '2026-11-15T11:05:00Z', severity: 'medium', status: 'open', tags: ['phishing'], quarantined: false },
  { id: 4, title: 'Mass file download from SharePoint', assignee: 'Aditi Rao', riskScore: 91, detectedOn: '2026-11-14', lastSeenAt: '2026-11-17T21:30:00Z', severity: 'critical', status: 'investigating', tags: ['exfiltration', 'cloud'], quarantined: true },
  { id: 5, title: 'Insider data staging on USB', assignee: null, riskScore: 20, detectedOn: '2026-11-12', lastSeenAt: '2026-11-12T16:45:00Z', severity: 'low', status: 'closed', tags: ['insider', 'exfiltration'], quarantined: false },
  { id: 6, title: '', assignee: null, riskScore: 0, detectedOn: '2026-11-10', lastSeenAt: '2026-11-10T00:00:00Z', severity: 'low', status: 'closed', tags: [], quarantined: false },
  { id: 7, title: 'Lateral movement via PsExec', assignee: 'Marcus Webb', riskScore: 88, detectedOn: '2026-11-09', lastSeenAt: '2026-11-09T13:20:00Z', severity: 'high', status: 'open', tags: ['lateral-movement'], quarantined: true },
  { id: 8, title: 'Credential dumping with Mimikatz', assignee: 'Priya Nair', riskScore: 94, detectedOn: '2026-11-08', lastSeenAt: '2026-11-08T09:10:00Z', severity: 'critical', status: 'open', tags: ['lateral-movement', 'insider'], quarantined: true },
  { id: 9, title: 'Suspicious OAuth consent grant', assignee: 'Aditi Rao', riskScore: 63, detectedOn: '2026-11-05', lastSeenAt: '2026-11-06T18:00:00Z', severity: 'medium', status: 'investigating', tags: ['cloud', 'phishing'], quarantined: false },
  { id: 10, title: 'Ransomware note dropped on file server', assignee: 'Marcus Webb', riskScore: 100, detectedOn: '2026-11-03', lastSeenAt: '2026-11-03T04:55:00Z', severity: 'critical', status: 'closed', tags: ['ransomware'], quarantined: true },
  { id: 11, title: 'Brute-force against VPN gateway', assignee: null, riskScore: 55, detectedOn: '2026-11-01', lastSeenAt: '2026-11-01T23:59:00Z', severity: 'medium', status: 'closed', tags: [], quarantined: false },
  { id: 12, title: 'DNS tunnelling to rare domain', assignee: 'Priya Nair', riskScore: 81, detectedOn: '2026-10-31', lastSeenAt: '2026-10-31T07:30:00Z', severity: 'high', status: 'open', tags: ['exfiltration'], quarantined: false },
  { id: 13, title: 'Phishing kit hosted on S3 bucket', assignee: 'Aditi Rao', riskScore: 38, detectedOn: '2026-10-29', lastSeenAt: '2026-10-30T10:00:00Z', severity: 'low', status: 'closed', tags: ['phishing', 'cloud'], quarantined: false },
  { id: 14, title: 'Disabled EDR agent on laptop', assignee: 'Marcus Webb', riskScore: 76, detectedOn: '2026-10-27', lastSeenAt: '2026-10-27T15:15:00Z', severity: 'high', status: 'investigating', tags: ['insider'], quarantined: true },
  { id: 15, title: 'Unusual admin login at 03:00', assignee: 'Priya Nair', riskScore: 67, detectedOn: '2026-10-24', lastSeenAt: '2026-10-24T03:00:00Z', severity: 'medium', status: 'open', tags: [], quarantined: false },
  { id: 16, title: 'Exfiltration over HTTPS to paste site', assignee: 'Aditi Rao', riskScore: 89, detectedOn: '2026-10-21', lastSeenAt: '2026-10-21T12:45:00Z', severity: 'high', status: 'closed', tags: ['exfiltration'], quarantined: false },
  { id: 17, title: 'Ransomware precursor: shadow copy deletion', assignee: 'Marcus Webb', riskScore: 93, detectedOn: '2026-10-18', lastSeenAt: '2026-10-18T19:05:00Z', severity: 'critical', status: 'investigating', tags: ['ransomware', 'lateral-movement'], quarantined: true },
  { id: 18, title: 'Cloud storage made public', assignee: 'Priya Nair', riskScore: 58, detectedOn: '2026-10-15', lastSeenAt: '2026-10-15T08:40:00Z', severity: 'medium', status: 'closed', tags: ['cloud'], quarantined: false },
  { id: 19, title: 'Malicious macro in invoice attachment', assignee: 'Aditi Rao', riskScore: 49, detectedOn: '2026-10-12', lastSeenAt: '2026-10-12T14:25:00Z', severity: 'medium', status: 'closed', tags: ['phishing'], quarantined: false },
  { id: 20, title: 'Service account used interactively', assignee: null, riskScore: 70, detectedOn: '2026-10-09', lastSeenAt: '2026-10-09T22:10:00Z', severity: 'high', status: 'open', tags: ['insider', 'lateral-movement'], quarantined: false },
  { id: 21, title: 'Port scan from external host', assignee: 'Marcus Webb', riskScore: 12, detectedOn: '2026-10-06', lastSeenAt: '2026-10-06T05:35:00Z', severity: 'low', status: 'closed', tags: [], quarantined: false },
  { id: 22, title: 'Token theft from developer workstation', assignee: 'Priya Nair', riskScore: 86, detectedOn: '2026-10-04', lastSeenAt: '2026-10-04T17:50:00Z', severity: 'high', status: 'investigating', tags: ['cloud', 'insider', 'exfiltration'], quarantined: true },
  { id: 23, title: 'Expired certificate on mail relay', assignee: 'Aditi Rao', riskScore: 8, detectedOn: '2026-10-02', lastSeenAt: '2026-10-02T09:00:00Z', severity: 'low', status: 'closed', tags: [], quarantined: false },
  { id: 24, title: 'Beacon to known C2 over DNS', assignee: 'Marcus Webb', riskScore: 95, detectedOn: '2026-10-01', lastSeenAt: '2026-10-01T01:15:00Z', severity: 'critical', status: 'open', tags: ['ransomware', 'exfiltration', 'lateral-movement'], quarantined: true },
];

const toOptions = (values) => values.map((v) => ({ label: v, value: v }));

export const SEVERITY_OPTIONS = toOptions(['critical', 'high', 'medium', 'low']);
export const STATUS_OPTIONS = toOptions(['open', 'investigating', 'closed']);
export const TAG_OPTIONS = toOptions(['ransomware', 'phishing', 'lateral-movement', 'exfiltration', 'insider', 'cloud']);

// ═══════════════════════════════════════════════════════════════════════════
// CUSTOM OPERATORS — one per arity (0, 1, 2, -1). evaluate() never throws.
// UI values arrive as strings, so every operator coerces explicitly.
// ═══════════════════════════════════════════════════════════════════════════

const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);

export const CUSTOM_OPERATORS = [
  {
    id: 'isCriticalRisk',
    label: 'is critical risk',
    valueArity: 0,
    fieldTypes: ['number'],
    evaluate: (cell) => {
      const n = toNum(cell);
      return Number.isFinite(n) && n >= 90;
    },
  },
  {
    id: 'matchesPattern',
    label: 'matches pattern',
    valueArity: 1,
    fieldTypes: ['text'],
    evaluate: (cell, value) => {
      try {
        return new RegExp(String(value), 'i').test(String(cell ?? ''));
      } catch {
        return false;
      }
    },
    validate: (value) => {
      try {
        new RegExp(String(value));
        return null;
      } catch (err) {
        return `Invalid pattern: ${err.message}`;
      }
    },
  },
  {
    id: 'scoreNear',
    label: 'is near',
    valueArity: 2,
    fieldTypes: ['number'],
    evaluate: (cell, value) => {
      if (!Array.isArray(value)) return false;
      const c = toNum(cell);
      const target = toNum(value[0]);
      const tolerance = toNum(value[1]);
      if (![c, target, tolerance].every(Number.isFinite)) return false;
      return Math.abs(c - target) <= tolerance;
    },
    validate: (value) => {
      const tolerance = Array.isArray(value) ? toNum(value[1]) : NaN;
      return Number.isFinite(tolerance) && tolerance >= 0 ? null : 'Tolerance must be a number ≥ 0';
    },
  },
  {
    id: 'hasAllTags',
    label: 'has all of',
    valueArity: -1,
    fieldTypes: ['multiselect'],
    evaluate: (cell, value) =>
      Array.isArray(cell) && Array.isArray(value) && value.length > 0 && value.every((t) => cell.includes(t)),
  },
];

export const ALERT_REGISTRY = extendOperatorRegistry(getDefaultRegistry(), CUSTOM_OPERATORS);

// ═══════════════════════════════════════════════════════════════════════════
// FIELD DEFINITIONS — all 7 types, with metadata and field-level validate().
// IMPORTANT: a custom operator only appears in a field's operator dropdown when
// its id is listed in that field's `operators` array.
// ═══════════════════════════════════════════════════════════════════════════

const TEXT_DEFAULT_OPS = ['contains', 'notContains', 'startsWith', 'endsWith', 'equals', 'notEquals', 'isEmpty', 'isNotEmpty'];
const NUMBER_DEFAULT_OPS = ['equals', 'notEquals', 'lt', 'lte', 'gt', 'gte', 'between', 'notBetween', 'isEmpty', 'isNotEmpty'];
const MULTISELECT_DEFAULT_OPS = ['inList', 'notInList', 'isEmpty', 'isNotEmpty'];

/** Validates a 0–100 score; tuples are checked element by element. */
function validateRiskScore({ value, operator, operatorDef }) {
  if (!operatorDef || operatorDef.valueArity === 0) return null;
  // scoreNear: only the target (first value) is a score; the tolerance is checked by the operator.
  const scores = operator === 'scoreNear' ? [value?.[0]] : Array.isArray(value) ? value : [value];
  for (const s of scores) {
    const n = toNum(s);
    if (!Number.isFinite(n) || n < 0 || n > 100) return 'Risk must be a number between 0 and 100';
  }
  return null;
}

/** Requires at least 2 characters for substring / pattern operators. */
function validateTitle({ value, operator }) {
  if (['contains', 'startsWith', 'matchesPattern'].includes(operator) && String(value ?? '').trim().length < 2) {
    return 'Enter at least 2 characters';
  }
  return null;
}

export const ALERT_FIELDS = [
  { name: 'title', label: 'Title', type: 'text', operators: [...TEXT_DEFAULT_OPS, 'matchesPattern'], validate: validateTitle, metadata: { category: 'content', helpText: 'Min. 2 characters for contains / starts with / matches pattern' } },
  { name: 'assignee', label: 'Assignee', type: 'text', metadata: { category: 'ownership', helpText: 'Null when unassigned' } },
  { name: 'riskScore', label: 'Risk', type: 'number', operators: [...NUMBER_DEFAULT_OPS, 'isCriticalRisk', 'scoreNear'], validate: validateRiskScore, metadata: { category: 'scoring', unit: 'pts', helpText: '0–100 composite score' } },
  { name: 'detectedOn', label: 'Detected', type: 'date', metadata: { category: 'time', helpText: 'Calendar date (UTC)' } },
  { name: 'lastSeenAt', label: 'Last Seen', type: 'datetime', metadata: { category: 'time', helpText: 'Full timestamp (date + time)' } },
  { name: 'severity', label: 'Severity', type: 'select', options: SEVERITY_OPTIONS, metadata: { category: 'triage' } },
  { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, metadata: { category: 'triage' } },
  { name: 'tags', label: 'Tags', type: 'multiselect', options: TAG_OPTIONS, operators: [...MULTISELECT_DEFAULT_OPS, 'hasAllTags'], metadata: { category: 'classification', helpText: '"is any of" = OR; "has all of" = AND' } },
  { name: 'quarantined', label: 'Quarantined', type: 'boolean', metadata: { category: 'response' } },
];

export const FIELD_BY_NAME = Object.fromEntries(ALERT_FIELDS.map((f) => [f.name, f]));

// ═══════════════════════════════════════════════════════════════════════════
// FILTER-TREE BUILDERS
// ═══════════════════════════════════════════════════════════════════════════

let seq = 0;
const nextId = (prefix) => `${prefix}-${++seq}`;

export const cond = (field, operator, value = null) => ({ type: 'condition', id: nextId('c'), field, operator, value });
export const group = (combinator, rules = []) => ({ type: 'group', id: nextId('g'), combinator, rules });
export const emptyGroup = () => group('and', []);

/** JSON without ids — for structural comparison and compact display. */
export const stripIds = (g) => JSON.stringify(g, (k, v) => (k === 'id' ? undefined : v));

/** Compact one-line description of a filter tree, e.g. `OR(status equals "open", AND())`. */
export function describeGroup(g) {
  const parts = g.rules.map((r) =>
    r.type === 'group' ? describeGroup(r) : `${r.field} ${r.operator}${r.value === null || r.value === undefined ? '' : ` ${JSON.stringify(r.value)}`}`
  );
  return `${g.combinator.toUpperCase()}(${parts.join(', ')})`;
}

export function hasEmptyNestedGroup(g, isRoot = true) {
  if (!isRoot && g.rules.length === 0) return true;
  return g.rules.some((r) => r.type === 'group' && hasEmptyNestedGroup(r, false));
}

// ═══════════════════════════════════════════════════════════════════════════
// REFERENCE EVALUATOR — plain JavaScript, written independently of the engine.
// It encodes the INTENDED semantics so every live result on the page can show
// "Expected N / Actual M". Intended semantics:
//   • an empty root group matches every row
//   • empty nested groups are ignored (they carry no condition)
//   • text comparisons are case-insensitive; dates compare as instants
//   • an empty value ('' for contains/startsWith/endsWith, [] for inList/notInList)
//     is an INVALID condition and matches no row. The engine treats these as
//     vacuously true (D-2), so any such value reaching a generic Expected/Actual
//     badge shows FAIL instead of a false PASS.
// ═══════════════════════════════════════════════════════════════════════════

const lower = (v) => String(v).toLowerCase();
const time = (v) => (v instanceof Date ? v.getTime() : typeof v === 'string' && v !== '' ? new Date(v).getTime() : NaN);
const isBlank = (v) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);

function sameValue(type, cell, v) {
  if (cell === null || cell === undefined) return false;
  if (type === 'number') {
    const a = toNum(cell);
    const b = toNum(v);
    return Number.isFinite(a) && Number.isFinite(b) && a === b;
  }
  if (type === 'date') return time(cell) === time(v);
  return lower(cell) === lower(v);
}

function inRange(x, a, b) {
  if (![x, a, b].every(Number.isFinite)) return false;
  return x >= Math.min(a, b) && x <= Math.max(a, b);
}

function referenceCondition(row, c) {
  const field = FIELD_BY_NAME[c.field];
  if (!field) return false;
  const cell = row[c.field];
  const v = c.value;
  const type = field.type;
  switch (c.operator) {
    case 'equals': return sameValue(type, cell, v);
    case 'notEquals': return !sameValue(type, cell, v);
    case 'contains': return v === '' ? false : cell == null ? false : lower(cell).includes(lower(v));
    case 'notContains': return v === '' ? false : cell == null ? true : !lower(cell).includes(lower(v));
    case 'startsWith': return v === '' ? false : cell == null ? false : lower(cell).startsWith(lower(v));
    case 'endsWith': return v === '' ? false : cell == null ? false : lower(cell).endsWith(lower(v));
    case 'lt': return Number.isFinite(toNum(cell)) && Number.isFinite(toNum(v)) && toNum(cell) < toNum(v);
    case 'lte': return Number.isFinite(toNum(cell)) && Number.isFinite(toNum(v)) && toNum(cell) <= toNum(v);
    case 'gt': return Number.isFinite(toNum(cell)) && Number.isFinite(toNum(v)) && toNum(cell) > toNum(v);
    case 'gte': return Number.isFinite(toNum(cell)) && Number.isFinite(toNum(v)) && toNum(cell) >= toNum(v);
    case 'between': return Array.isArray(v) && inRange(toNum(cell), toNum(v[0]), toNum(v[1]));
    case 'notBetween': return Array.isArray(v) && Number.isFinite(toNum(cell)) && [toNum(v[0]), toNum(v[1])].every(Number.isFinite) && !inRange(toNum(cell), toNum(v[0]), toNum(v[1]));
    case 'inList':
      if (!Array.isArray(v) || v.length === 0) return false;
      if (Array.isArray(cell)) return cell.some((x) => v.some((y) => lower(x) === lower(y)));
      return v.some((y) => sameValue(type, cell, y));
    case 'notInList':
      if (!Array.isArray(v) || v.length === 0) return false;
      if (Array.isArray(cell)) return !cell.some((x) => v.some((y) => lower(x) === lower(y)));
      return !v.some((y) => sameValue(type, cell, y));
    case 'isEmpty': return isBlank(cell);
    case 'isNotEmpty': return !isBlank(cell);
    case 'dateEquals': return Number.isFinite(time(cell)) && Number.isFinite(time(v)) && new Date(time(cell)).toISOString().slice(0, 10) === new Date(time(v)).toISOString().slice(0, 10);
    case 'dateBefore':
    case 'datetimeBefore': return Number.isFinite(time(cell)) && Number.isFinite(time(v)) && time(cell) < time(v);
    case 'dateAfter':
    case 'datetimeAfter': return Number.isFinite(time(cell)) && Number.isFinite(time(v)) && time(cell) > time(v);
    case 'dateBetween':
    case 'datetimeBetween': return Array.isArray(v) && inRange(time(cell), time(v[0]), time(v[1]));
    case 'datetimeEquals': return Number.isFinite(time(cell)) && time(cell) === time(v);
    case 'isTrue': return cell === true;
    case 'isFalse': return cell === false;
    case 'isCriticalRisk': return Number.isFinite(toNum(cell)) && toNum(cell) >= 90;
    case 'matchesPattern':
      try { return new RegExp(String(v), 'i').test(String(cell ?? '')); } catch { return false; }
    case 'scoreNear': return Array.isArray(v) && Number.isFinite(toNum(cell)) && Math.abs(toNum(cell) - toNum(v[0])) <= toNum(v[1]);
    case 'hasAllTags': return Array.isArray(cell) && Array.isArray(v) && v.length > 0 && v.every((t) => cell.includes(t));
    default: return false;
  }
}

/** Removes groups that carry no condition (recursively). Returns null for an empty nested group. */
function pruneGroup(g, isRoot) {
  const rules = g.rules
    .map((r) => (r.type === 'group' ? pruneGroup(r, false) : r))
    .filter(Boolean);
  if (!isRoot && rules.length === 0) return null;
  return { ...g, rules };
}

function referenceGroup(row, g) {
  if (g.rules.length === 0) return true;
  const results = g.rules.map((r) => (r.type === 'group' ? referenceGroup(row, r) : referenceCondition(row, r)));
  return g.combinator === 'or' ? results.some(Boolean) : results.every(Boolean);
}

/** Rows that SHOULD match `g` under the intended semantics. */
export function referenceFilter(rows, g) {
  if (!g) return rows;
  const pruned = pruneGroup(g, true);
  return rows.filter((row) => referenceGroup(row, pruned));
}

/** DataTable-style global search over the displayed columns (case-insensitive substring). */
export function referenceSearch(rows, search, columnIds) {
  if (!search) return rows;
  const q = search.toLowerCase();
  return rows.filter((row) => columnIds.some((id) => row[id] != null && String(row[id]).toLowerCase().includes(q)));
}

export const idList = (rows) => rows.map((r) => r.id).join(', ') || '—';

// ═══════════════════════════════════════════════════════════════════════════
// DISPLAY HELPERS (design tokens only)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Expected-vs-actual badge. `data-check` is "pass" / "fail", or "known-limitation"
 * when the mismatch is a documented library limitation (never shown as a pass).
 */
export function CheckBadge({ expected, actual, label, knownLimitation, compact = false }) {
  const pass = expected === actual;
  const limited = knownLimitation && !pass;
  const status = limited ? `Known limitation ${knownLimitation}` : pass ? 'PASS' : 'FAIL';
  const full = `${label ? `${label}: ` : ''}${status} — expected ${String(expected)}, actual ${String(actual)}`;
  // Compact form for table cells: "PASS 24/24" (expected/actual); the full text stays in title + aria-label.
  const text = compact ? `${limited ? knownLimitation : status} ${String(expected)}/${String(actual)}` : full;
  return (
    <Badge
      variant={limited ? 'warning' : pass ? 'success' : 'destructive'}
      size="sm"
      className={compact ? 'whitespace-nowrap' : undefined}
      title={compact ? full : undefined}
      aria-label={compact ? full : undefined}
      data-check={limited ? 'known-limitation' : pass ? 'pass' : 'fail'}
      data-expected={String(expected)}
      data-actual={String(actual)}
    >
      {text}
    </Badge>
  );
}

/** Warning panel for a reproduced library limitation. */
export function KnownLimitation({ id, title, children }) {
  return (
    <Alert variant="warning" size="compact" data-check="known-limitation" data-finding={id} role="note">
      <AlertTitle>Known limitation {id}: {title}</AlertTitle>
      <AlertDescription>
        <div className="space-y-2 text-[13px]">{children}</div>
      </AlertDescription>
    </Alert>
  );
}

export function JsonBlock({ value, label, maxHeight = 220 }) {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return (
    <div className="min-w-0 space-y-1">
      {label && <p className="text-[12px] font-medium uppercase tracking-wide text-[var(--muted-foreground)]">{label}</p>}
      <pre
        className="overflow-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 font-mono text-[12px] leading-relaxed text-[var(--foreground)]"
        style={{ maxHeight }}
      >
        {text}
      </pre>
    </div>
  );
}

const SEVERITY_VARIANT = { critical: 'destructive', high: 'warning', medium: 'info', low: 'secondary' };
const STATUS_VARIANT = { open: 'destructive', investigating: 'warning', closed: 'secondary' };

export function SeverityBadge({ value }) {
  return <Badge variant={SEVERITY_VARIANT[value] || 'secondary'} size="sm">{value}</Badge>;
}

export function StatusBadge({ value }) {
  return <Badge variant={STATUS_VARIANT[value] || 'secondary'} size="sm">{value}</Badge>;
}

/** Compact result table with the matched-row count and an optional expected-vs-actual check. */
export function ResultTable({ rows, total = SECURITY_ALERTS.length, expected, label = 'Result', maxRows = 8, knownLimitation }) {
  return (
    <div className="min-w-0 space-y-2" data-result-count={rows.length}>
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--muted-foreground)]">
        <span>
          {label}: <strong className="text-[var(--foreground)]">{rows.length}</strong> of {total} alerts
        </span>
        {expected !== undefined && <CheckBadge expected={expected} actual={rows.length} knownLimitation={knownLimitation} />}
      </div>
      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50 text-left">
              <th scope="col" className="px-2 py-1.5 font-medium">ID</th>
              <th scope="col" className="px-2 py-1.5 font-medium">Title</th>
              <th scope="col" className="px-2 py-1.5 font-medium">Severity</th>
              <th scope="col" className="px-2 py-1.5 font-medium">Risk</th>
              <th scope="col" className="px-2 py-1.5 font-medium">Tags</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-2 py-4 text-center text-[var(--muted-foreground)]">No matching alerts</td>
              </tr>
            ) : (
              rows.slice(0, maxRows).map((r) => (
                <tr key={r.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-2 py-1.5 font-mono">{r.id}</td>
                  <td className="px-2 py-1.5">{r.title || <em className="text-[var(--muted-foreground)]">(empty)</em>}</td>
                  <td className="px-2 py-1.5"><SeverityBadge value={r.severity} /></td>
                  <td className="px-2 py-1.5 font-mono">{r.riskScore}</td>
                  <td className="px-2 py-1.5">{r.tags.join(', ') || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {rows.length > maxRows && (
        <p className="text-[12px] text-[var(--muted-foreground)]">+ {rows.length - maxRows} more (IDs: {idList(rows.slice(maxRows))})</p>
      )}
    </div>
  );
}

/** Callback event log with timestamps. Announced politely to screen readers. */
export function useEventLog() {
  // `events` keeps the 12 most recent entries for display; `counts` are totals since the last clear.
  const [state, setState] = useState({ events: [], counts: {} });
  const log = useCallback((name, detail) => {
    const at = new Date().toLocaleTimeString([], { hour12: false });
    setState((prev) => ({
      events: [{ key: `${Date.now()}-${Math.random()}`, at, name, detail }, ...prev.events].slice(0, 12),
      counts: { ...prev.counts, [name]: (prev.counts[name] || 0) + 1 },
    }));
  }, []);
  const clear = useCallback(() => setState({ events: [], counts: {} }), []);
  return { events: state.events, counts: state.counts, log, clear };
}

export function EventLog({ events, counts = {}, onClear, label = 'Event log', className = '' }) {
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <div className={`min-w-0 space-y-1.5 flex flex-col ${className}`} data-event-counts={JSON.stringify(counts)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">{label}</p>
          {totalCount > 0 && (
            <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[12px] font-mono bg-[var(--primary)]/15 text-[var(--primary)]">
              {totalCount}
            </span>
          )}
        </div>
        {onClear && events.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-[var(--radius-sm)] px-1 text-[12px] text-[var(--accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            Clear log
          </button>
        )}
      </div>
      <ol
        aria-live="polite"
        aria-label={label}
        className="flex-1 min-h-[120px] max-h-56 overflow-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-2.5 font-mono text-[12px] space-y-1"
      >
        {events.length === 0 ? (
          <li className="text-[var(--muted-foreground)] italic text-center py-6 text-[12px]">
            No events captured yet. Interacting with the builder will log callbacks here.
          </li>
        ) : (
          events.map((e) => (
            <li key={e.key} data-event={e.name} className="break-all text-[12px] leading-tight pb-1 border-b border-[var(--border)]/40 last:border-0 last:pb-0">
              <span className="text-[var(--muted-foreground)]">{e.at}</span>{' '}
              <strong className="text-[var(--primary)]">{e.name}</strong>
              {e.detail ? <span className="text-[var(--foreground)] opacity-90"> {e.detail}</span> : null}
            </li>
          ))
        )}
      </ol>
    </div>
  );
}

/**
 * Counts the alert rows a DataTable actually rendered, by reading `data-alert-id`
 * markers from the DOM after each render. Use with `paginated={false}`.
 */
export function useRenderedAlertCount() {
  const ref = useRef(null);
  const [count, setCount] = useState(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const measure = () => {
      const ids = new Set(Array.from(node.querySelectorAll('[data-alert-id]')).map((n) => n.getAttribute('data-alert-id')));
      setCount(ids.size);
    };
    measure();
    const observer = new MutationObserver(measure);
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  return [ref, count];
}

/** DataTable columns for the alert dataset. The ID cell carries the DOM marker used for counting. */
export function alertColumns() {
  return [
    { id: 'id', header: 'ID', accessor: 'id', width: '64px', filterable: false, cell: ({ value }) => <span data-alert-id={value} className="font-mono">{value}</span> },
    { id: 'title', header: 'Title', accessor: 'title', sortable: true, cell: ({ value }) => value || <em className="text-[var(--muted-foreground)]">(empty)</em> },
    { id: 'severity', header: 'Severity', accessor: 'severity', sortable: true, cell: ({ value }) => <SeverityBadge value={value} /> },
    { id: 'status', header: 'Status', accessor: 'status', sortable: true, cell: ({ value }) => <StatusBadge value={value} /> },
    { id: 'riskScore', header: 'Risk', accessor: 'riskScore', sortable: true },
    { id: 'assignee', header: 'Assignee', accessor: 'assignee', cell: ({ value }) => value || '—' },
    { id: 'tags', header: 'Tags', accessor: 'tags', cell: ({ value }) => (value.length ? value.join(', ') : '—') },
    { id: 'quarantined', header: 'Quarantined', accessor: 'quarantined', cell: ({ value }) => (value ? 'Yes' : 'No') },
  ];
}
