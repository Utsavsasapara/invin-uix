import { useState, useMemo } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable } from '../../components/PlaygroundSection.jsx';
import { DataTable } from 'invin-uix/ui/data-table';
import { Separator } from 'invin-uix/ui/separator';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from 'invin-uix/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { Alert, AlertTitle, AlertDescription } from 'invin-uix/ui/alert';
import {
  AdvancedFilter,
  applyFilterGroup,
  extendOperatorRegistry,
  getDefaultRegistry,
  serializeFilterGroup,
  deserializeFilterGroup,
} from 'invin-uix';
import {
  serializeDQL,
  createJSONLogicAdapter,
} from 'invin-uix/ui/advanced-filter';

// ─── Classification Badge Helper ─────────────────────────────────────────────

function CapabilityBadge({ type }) {
  const configs = {
    builtin:      { label: 'Built-in',                   variant: 'success' },
    configurable: { label: 'Configurable',               variant: 'outline' },
    extensible:   { label: 'Extensible',                 variant: 'warning' },
    custom:       { label: 'Custom Implementation',      variant: 'secondary' },
    utility:      { label: 'Adapter / Utility',          variant: 'info' },
    app:          { label: 'Application Responsibility', variant: 'destructive' },
  };
  const c = configs[type] || { label: type, variant: 'outline' };
  return <Badge variant={c.variant} size="sm">{c.label}</Badge>;
}

// ─── Sample Datasets ──────────────────────────────────────────────────────────

// Minimal dataset for Section 1 Quickstart (understandable in 30 seconds)
const QUICKSTART_INCIDENTS = [
  { id: 1, title: 'Unauthorized root access',  severity: 'critical', status: 'open' },
  { id: 2, title: 'Malware signature on host', severity: 'high',     status: 'investigating' },
  { id: 3, title: 'Unusual outbound egress',   severity: 'medium',   status: 'resolved' },
  { id: 4, title: 'Repeated failed login',     severity: 'low',      status: 'open' },
];

const QUICKSTART_FIELDS = [
  { name: 'title',    label: 'Title',    type: 'text' },
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status',   label: 'Status',   type: 'select', options: ['open', 'investigating', 'resolved'] },
];

// Production-realistic dataset for the full guide (covering all 7 field types)
const SAMPLE_INCIDENTS = [
  { id: 1, title: 'Unauthorized SSH login attempt',       severity: 'critical', status: 'open',          assignedTeam: 'Security',       count: 15, active: true,  createdAt: '2024-01-15', lastSeenAt: '2024-01-15T08:30:00Z', tags: ['auth', 'credential'] },
  { id: 2, title: 'Malware signature detected on host',  severity: 'high',     status: 'investigating', assignedTeam: 'Security',       count: 3,  active: true,  createdAt: '2024-02-10', lastSeenAt: '2024-02-10T14:15:00Z', tags: ['malware', 'endpoint'] },
  { id: 3, title: 'Unusual outbound database egress',    severity: 'medium',   status: 'resolved',      assignedTeam: 'Infrastructure', count: 8,  active: false, createdAt: '2024-03-20', lastSeenAt: '2024-03-20T11:45:00Z', tags: ['database', 'egress'] },
  { id: 4, title: 'Burst of failed API authentication',  severity: 'low',      status: 'open',          assignedTeam: 'Application',    count: 42, active: true,  createdAt: '2024-04-05', lastSeenAt: '2024-04-05T09:20:00Z', tags: ['auth', 'rate-limit'] },
  { id: 5, title: 'External port scan detected on edge', severity: 'high',     status: 'open',          assignedTeam: 'Network',        count: 1,  active: true,  createdAt: '2024-05-15', lastSeenAt: '2024-05-15T16:50:00Z', tags: ['network', 'recon'] },
  { id: 6, title: 'Phishing email quarantined by gateway', severity: 'medium', status: 'resolved',      assignedTeam: 'Security',       count: 27, active: false, createdAt: '2024-06-01', lastSeenAt: '2024-06-01T10:05:00Z', tags: ['email', 'phishing'] },
  { id: 7, title: 'Unauthorized S3 bucket data export',  severity: 'critical', status: 'investigating', assignedTeam: 'Infrastructure', count: 2,  active: true,  createdAt: '2024-07-22', lastSeenAt: '2024-07-22T19:30:00Z', tags: ['cloud', 's3', 'exfiltration'] },
];

const DEMO_FIELDS = [
  { name: 'title',        label: 'Title',         type: 'text' },
  { name: 'severity',     label: 'Severity',      type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status',       label: 'Status',        type: 'select', options: ['open', 'investigating', 'resolved'] },
  { name: 'assignedTeam', label: 'Assigned Team', type: 'select', options: ['Security', 'Infrastructure', 'Application', 'Network'] },
  { name: 'count',        label: 'Count',         type: 'number' },
  { name: 'createdAt',    label: 'Created Date',  type: 'date' },
  { name: 'lastSeenAt',   label: 'Last Seen',     type: 'datetime' },
  { name: 'tags',         label: 'Tags',          type: 'multiselect', options: ['auth', 'credential', 'malware', 'endpoint', 'database', 'egress', 'rate-limit', 'network', 'recon', 'email', 'phishing', 'cloud', 's3', 'exfiltration'] },
  { name: 'active',       label: 'Active',        type: 'boolean' },
];

const SEVERITY_VARIANT = { critical: 'destructive', high: 'warning', medium: 'info', low: 'secondary' };
const STATUS_VARIANT   = { open: 'destructive', investigating: 'warning', resolved: 'success' };

// ─── Shared UI Helpers ────────────────────────────────────────────────────────

function IncidentTable({ rows, total, showTeam = true }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[13px] text-[var(--muted-foreground)]">
        <span>
          Showing <strong className="text-[var(--foreground)]">{rows.length}</strong> of{' '}
          <strong className="text-[var(--foreground)]">{total}</strong> incidents
        </span>
      </div>
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] overflow-x-auto bg-[var(--card)]">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/50">
              <th className="text-left px-3 py-2 font-medium">Title</th>
              <th className="text-left px-3 py-2 font-medium">Severity</th>
              <th className="text-left px-3 py-2 font-medium">Status</th>
              {showTeam && <th className="text-left px-3 py-2 font-medium">Assigned Team</th>}
              <th className="text-left px-3 py-2 font-medium">Count</th>
              <th className="text-left px-3 py-2 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={showTeam ? 6 : 5} className="px-3 py-6 text-center text-[var(--muted-foreground)]">
                  No matching incidents
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--secondary)]/20 transition-colors">
                  <td className="px-3 py-2 font-medium">{r.title}</td>
                  <td className="px-3 py-2">
                    <Badge variant={SEVERITY_VARIANT[r.severity] || 'secondary'} size="sm">{r.severity}</Badge>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant={STATUS_VARIANT[r.status] || 'secondary'} size="sm">{r.status}</Badge>
                  </td>
                  {showTeam && (
                    <td className="px-3 py-2 text-[var(--muted-foreground)]">{r.assignedTeam}</td>
                  )}
                  <td className="px-3 py-2 font-mono">{r.count}</td>
                  <td className="px-3 py-2 text-[var(--muted-foreground)]">{r.createdAt}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const OPERATOR_DISPLAY = {
  equals: '==',
  notEquals: '!=',
  contains: 'CONTAINS',
  notContains: 'NOT CONTAINS',
  startsWith: 'STARTS WITH',
  endsWith: 'ENDS WITH',
  gt: '>',
  gte: '>=',
  lt: '<',
  lte: '<=',
  between: 'BETWEEN',
  notBetween: 'NOT BETWEEN',
  inList: 'IN',
  notInList: 'NOT IN',
  isEmpty: 'IS EMPTY',
  isNotEmpty: 'IS NOT EMPTY',
  dateEquals: 'ON DATE',
  dateBefore: 'BEFORE DATE',
  dateAfter: 'AFTER DATE',
  dateBetween: 'DATE BETWEEN',
  datetimeEquals: 'AT TIME',
  datetimeBefore: 'BEFORE TIME',
  datetimeAfter: 'AFTER TIME',
  datetimeBetween: 'TIME BETWEEN',
  isTrue: 'IS TRUE',
  isFalse: 'IS FALSE',
};

function formatQueryPreview(group, fields) {
  if (!group || !group.rules || group.rules.length === 0) return '';
  const connector = ` ${(group.combinator || 'and').toUpperCase()} `;
  const parts = group.rules
    .map((rule) => {
      if (rule.type === 'group') {
        const inner = formatQueryPreview(rule, fields);
        return inner ? `(${inner})` : '';
      }
      const field = fields.find((f) => f.name === rule.field);
      const fieldLabel = field ? field.label : rule.field;
      const opLabel = OPERATOR_DISPLAY[rule.operator] || rule.operator;
      const value = Array.isArray(rule.value)
        ? `[${rule.value.map((v) => `'${v}'`).join(', ')}]`
        : rule.value !== undefined && rule.value !== null
        ? `'${rule.value}'`
        : '';
      return `${fieldLabel} ${opLabel} ${value}`.trim();
    })
    .filter(Boolean);
  return parts.join(connector);
}

// ─── Section 1: Introduction & Getting Started (Quickstart) ──────────────────

const QUICKSTART_CODE = `import { useState } from 'react';
import { AdvancedFilter, applyFilterGroup } from 'invin-uix';

const FIELDS = [
  { name: 'title',    label: 'Title',    type: 'text' },
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status',   label: 'Status',   type: 'select', options: ['open', 'investigating', 'resolved'] },
];

const DATA = [
  { id: 1, title: 'Unauthorized root access',  severity: 'critical', status: 'open' },
  { id: 2, title: 'Malware signature on host', severity: 'high',     status: 'investigating' },
  { id: 3, title: 'Unusual outbound egress',   severity: 'medium',   status: 'resolved' },
  { id: 4, title: 'Repeated failed login',     severity: 'low',      status: 'open' },
];

export function QuickstartExample() {
  const [filteredRows, setFilteredRows] = useState(DATA);

  return (
    <div className="space-y-4">
      {/* 1. Render the filter builder */}
      <AdvancedFilter
        fields={FIELDS}
        mode="inline"
        onApply={(group) => {
          // 2. Evaluate with applyFilterGroup
          setFilteredRows(applyFilterGroup(DATA, group, FIELDS));
        }}
        onReset={() => setFilteredRows(DATA)}
      />

      {/* 3. Render your matching results */}
      <p className="text-sm font-medium">Matching records: {filteredRows.length}</p>
    </div>
  );
}`;

function QuickstartExample() {
  const [filtered, setFiltered] = useState(QUICKSTART_INCIDENTS);
  const [activeGroup, setActiveGroup] = useState(null);

  const handleApply = (group) => {
    setActiveGroup(group);
    setFiltered(applyFilterGroup(QUICKSTART_INCIDENTS, group, QUICKSTART_FIELDS));
  };

  const handleReset = () => {
    setActiveGroup(null);
    setFiltered(QUICKSTART_INCIDENTS);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="builtin" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Zero-configuration inline filter builder wired directly to in-memory evaluation.
        </span>
      </div>

      <AdvancedFilter
        fields={QUICKSTART_FIELDS}
        mode="inline"
        onApply={handleApply}
        onReset={handleReset}
      />

      <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] space-y-2">
        <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
          <span>Active filter: <code className="font-mono text-[var(--foreground)]">{formatQueryPreview(activeGroup, QUICKSTART_FIELDS) || '(none)'}</code></span>
          <span>Matched: <strong className="text-[var(--foreground)]">{filtered.length}</strong> / {QUICKSTART_INCIDENTS.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted-foreground)]">
                <th className="py-1 px-2 font-medium">ID</th>
                <th className="py-1 px-2 font-medium">Title</th>
                <th className="py-1 px-2 font-medium">Severity</th>
                <th className="py-1 px-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-1 px-2 font-mono">{item.id}</td>
                  <td className="py-1 px-2 font-medium">{item.title}</td>
                  <td className="py-1 px-2"><Badge variant={SEVERITY_VARIANT[item.severity]} size="sm">{item.severity}</Badge></td>
                  <td className="py-1 px-2"><Badge variant={STATUS_VARIANT[item.status]} size="sm">{item.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Section 2: Basic Usage (Incident Management) ─────────────────────────────

const BASIC_USAGE_CODE = `import { useState, useMemo } from 'react';
import { AdvancedFilter, applyFilterGroup } from 'invin-uix';

// 1. Define fields with appropriate types and options
const FIELDS = [
  { name: 'title',        label: 'Title',         type: 'text' },
  { name: 'severity',     label: 'Severity',      type: 'select', options: ['critical', 'high', 'medium', 'low'] },
  { name: 'status',       label: 'Status',        type: 'select', options: ['open', 'investigating', 'resolved'] },
  { name: 'assignedTeam', label: 'Assigned Team', type: 'select', options: ['Security', 'Infrastructure', 'Application', 'Network'] },
  { name: 'createdAt',    label: 'Created Date',  type: 'date' },
];

// Initial pre-loaded filter
const INITIAL_FILTER = {
  type: 'group',
  id: 'root',
  combinator: 'and',
  rules: [
    { type: 'condition', id: 'c1', field: 'severity', operator: 'equals', value: 'critical' },
  ],
};

export function BasicIncidentFilter() {
  const [appliedFilter, setAppliedFilter] = useState(INITIAL_FILTER);

  // 2. Filter dataset using the pure applyFilterGroup utility
  const filteredData = useMemo(() => {
    if (!appliedFilter || appliedFilter.rules.length === 0) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, appliedFilter, FIELDS);
  }, [appliedFilter]);

  return (
    <div className="space-y-4">
      {/* 3. Render AdvancedFilter with default initial value */}
      <AdvancedFilter
        fields={FIELDS}
        mode="inline"
        defaultValue={INITIAL_FILTER}
        onApply={(committedGroup) => setAppliedFilter(committedGroup)}
        onReset={() => setAppliedFilter(null)}
      />

      {/* 4. Display matching records */}
      <IncidentTable rows={filteredData} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}`;

const INITIAL_CRITICAL_FILTER = {
  type: 'group',
  id: 'root-initial',
  combinator: 'and',
  rules: [
    { type: 'condition', id: 'init-c1', field: 'severity', operator: 'equals', value: 'critical' },
  ],
};

function BasicUsageExample() {
  const [appliedFilter, setAppliedFilter] = useState(INITIAL_CRITICAL_FILTER);

  const results = useMemo(() => {
    if (!appliedFilter || appliedFilter.rules.length === 0) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, appliedFilter, DEMO_FIELDS);
  }, [appliedFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="builtin" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Standard uncontrolled lifecycle with pre-populated <code className="font-mono text-xs">defaultValue</code>.
        </span>
      </div>

      <AdvancedFilter
        fields={DEMO_FIELDS}
        mode="inline"
        defaultValue={INITIAL_CRITICAL_FILTER}
        onApply={(group) => setAppliedFilter(group)}
        onReset={() => setAppliedFilter(null)}
      />

      <IncidentTable rows={results} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}

// ─── Section 3: Built-in Capabilities Cheat Sheet ─────────────────────────────

function CapabilitiesCheatSheet() {
  const capabilities = [
    {
      title: '7 Field Types',
      badge: 'builtin',
      desc: 'Native support for text, number, date, datetime, select, multiselect, and boolean with type-specialized inputs.',
    },
    {
      title: '26 Built-in Operators',
      badge: 'builtin',
      desc: 'Canonical type-checked operators covering equality, comparison, ranges, membership, presence, and timestamps.',
    },
    {
      title: '3 Display Modes',
      badge: 'configurable',
      desc: 'Render in document flow (inline), a compact toolbar trigger (popover), or a slide-in side drawer (sheet).',
    },
    {
      title: '2 Apply Lifecycles',
      badge: 'configurable',
      desc: 'Immediate auto-apply (pending row, instant execution) or explicit Apply/Cancel/Reset buttons.',
    },
    {
      title: 'Nested Groups & Depth',
      badge: 'configurable',
      desc: 'Compound boolean trees combining rules with AND/OR logic. Control maximum nesting depth via maxDepth.',
    },
    {
      title: 'Visual Builder & Text Query',
      badge: 'configurable',
      desc: 'Bidirectional sync between UI conditions and human-readable DQL queries with live query preview.',
    },
    {
      title: 'State Ownership',
      badge: 'configurable',
      desc: 'Uncontrolled mode (defaultValue) for rapid UI wiring, or controlled mode (value + onChange) for external state.',
    },
    {
      title: 'Headless Engine Utilities',
      badge: 'utility',
      desc: 'Pure, zero-React functions: applyFilterGroup, validateFilterGroup, normalizeFilterGroup, serialize, and deserialize.',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      {capabilities.map((cap) => (
        <Card key={cap.title} className="bg-[var(--card)] border border-[var(--border)]">
          <CardHeader className="p-3 pb-1">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xs font-semibold">{cap.title}</CardTitle>
              <CapabilityBadge type={cap.badge} />
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-1 text-[12px] text-[var(--muted-foreground)]">
            {cap.desc}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Section 4: Field Configuration (7 Field Types) ───────────────────────────

const FIELD_CONFIG_CODE = `// Invin-UI supports 7 distinct field types via FilterFieldDef
export const ALL_FIELD_TYPES = [
  // 1. text — String comparisons, substring matching, case-insensitive
  { name: 'title', label: 'Title', type: 'text' },

  // 2. number — Numeric comparisons (<, <=, >, >=, between, notBetween)
  { name: 'count', label: 'Count', type: 'number' },

  // 3. date — Calendar day comparisons (YYYY-MM-DD)
  { name: 'createdAt', label: 'Created Date', type: 'date' },

  // 4. datetime — Timestamp comparisons (ISO 8601 with time precision)
  { name: 'lastSeenAt', label: 'Last Seen Timestamp', type: 'datetime' },

  // 5. select — Single choice enumeration dropdown
  { name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] },

  // 6. multiselect — Multi-token tag input with set membership
  { name: 'tags', label: 'Tags', type: 'multiselect', options: ['auth', 'endpoint', 'database', 'network'] },

  // 7. boolean — Binary flag switch (isTrue / isFalse)
  { name: 'active', label: 'Active Status', type: 'boolean' },
];`;

function FieldConfigurationSection() {
  const [selectedType, setSelectedType] = useState('text');

  const typeDetails = {
    text: {
      label: 'text',
      operators: ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'endsWith', 'isEmpty', 'isNotEmpty'],
      editor: 'Text Input',
      format: "string (e.g. 'SSH login')",
      sampleField: "{ name: 'title', label: 'Incident Title', type: 'text' }",
    },
    number: {
      label: 'number',
      operators: ['equals', 'notEquals', 'lt', 'lte', 'gt', 'gte', 'between', 'notBetween', 'isEmpty', 'isNotEmpty'],
      editor: 'Numeric Input / Dual Inputs for between',
      format: 'number or [min, max] (e.g. 15 or [5, 20])',
      sampleField: "{ name: 'count', label: 'Occurrence Count', type: 'number' }",
    },
    date: {
      label: 'date',
      operators: ['dateEquals', 'dateBefore', 'dateAfter', 'dateBetween', 'isEmpty', 'isNotEmpty'],
      editor: 'Date Picker / Range Pickers',
      format: "YYYY-MM-DD or [from, to] (e.g. '2024-01-15')",
      sampleField: "{ name: 'createdAt', label: 'Creation Date', type: 'date' }",
    },
    datetime: {
      label: 'datetime',
      operators: ['datetimeEquals', 'datetimeBefore', 'datetimeAfter', 'datetimeBetween', 'isEmpty', 'isNotEmpty'],
      editor: 'DateTime Input / ISO Timestamp Pickers',
      format: "ISO 8601 string (e.g. '2024-01-15T08:30:00Z')",
      sampleField: "{ name: 'lastSeenAt', label: 'Last Telemetry Timestamp', type: 'datetime' }",
    },
    select: {
      label: 'select',
      operators: ['equals', 'notEquals', 'inList', 'notInList', 'isEmpty', 'isNotEmpty'],
      editor: 'Dropdown Select / Multiselect for inList',
      format: "string or string[] (must provide options array)",
      sampleField: "{ name: 'severity', label: 'Severity', type: 'select', options: ['critical', 'high', 'medium', 'low'] }",
    },
    multiselect: {
      label: 'multiselect',
      operators: ['inList', 'notInList', 'isEmpty', 'isNotEmpty'],
      editor: 'Tag / Token Input Component',
      format: "string[] matching cell array items",
      sampleField: "{ name: 'tags', label: 'Security Tags', type: 'multiselect', options: ['auth', 'malware', 'network'] }",
    },
    boolean: {
      label: 'boolean',
      operators: ['isTrue', 'isFalse'],
      editor: 'No value input (nullary operator)',
      format: 'boolean (cell evaluated truthy/falsy)',
      sampleField: "{ name: 'active', label: 'Active Flag', type: 'boolean' }",
    },
  };

  const current = typeDetails[selectedType];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="configurable" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Explore all 7 supported field types and their editor bindings.
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30">
        {Object.keys(typeDetails).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSelectedType(type)}
            className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
              selectedType === type
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm font-semibold text-[var(--accent)]">type: '{current.label}'</span>
          <Badge variant="outline" size="sm">Value Editor: {current.editor}</Badge>
        </div>
        <div className="text-[13px] space-y-1.5">
          <p><strong>Expected Value Format:</strong> <code className="font-mono text-xs bg-[var(--secondary)] px-1.5 py-0.5 rounded">{current.format}</code></p>
          <div>
            <strong>Available Operators ({current.operators.length}):</strong>
            <div className="flex flex-wrap gap-1 mt-1">
              {current.operators.map((op) => (
                <code key={op} className="font-mono text-xs bg-[var(--secondary)]/70 px-1.5 py-0.5 rounded">{op}</code>
              ))}
            </div>
          </div>
          <div className="pt-2">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Field Definition Example:</span>
            <pre className="font-mono text-xs bg-[var(--secondary)]/40 p-2 rounded mt-1 overflow-x-auto text-[var(--foreground)]">{current.sampleField}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Section 5: Built-in Operators Reference (26 Operators) ───────────────────

function BuiltInOperatorsExplorer() {
  const [activeCategory, setActiveCategory] = useState('All');

  const OPERATOR_CATEGORIES = [
    {
      category: 'Equality',
      ops: [
        { id: 'equals', symbol: '==', arity: 1, types: 'text, number, select, date', desc: 'Exact case-insensitive equality' },
        { id: 'notEquals', symbol: '!=', arity: 1, types: 'text, number, select, date', desc: 'Negated equality' },
      ],
    },
    {
      category: 'Comparison',
      ops: [
        { id: 'lt', symbol: '<', arity: 1, types: 'number', desc: 'Strictly less than numeric value' },
        { id: 'lte', symbol: '<=', arity: 1, types: 'number', desc: 'Less than or equal to numeric value' },
        { id: 'gt', symbol: '>', arity: 1, types: 'number', desc: 'Strictly greater than numeric value' },
        { id: 'gte', symbol: '>=', arity: 1, types: 'number', desc: 'Greater than or equal to numeric value' },
      ],
    },
    {
      category: 'Substring',
      ops: [
        { id: 'contains', symbol: 'CONTAINS', arity: 1, types: 'text', desc: 'Case-insensitive substring match' },
        { id: 'notContains', symbol: 'NOT CONTAINS', arity: 1, types: 'text', desc: 'Negated substring match' },
        { id: 'startsWith', symbol: 'STARTS WITH', arity: 1, types: 'text', desc: 'Prefix match' },
        { id: 'endsWith', symbol: 'ENDS WITH', arity: 1, types: 'text', desc: 'Suffix match' },
      ],
    },
    {
      category: 'List Membership',
      ops: [
        { id: 'inList', symbol: 'IN', arity: -1, types: 'text, select, multiselect, number', desc: 'Scalar cell matches candidate list. For array/multiselect cells, matches if any element overlaps (any-match / set overlap, not exact array equality or subset).' },
        { id: 'notInList', symbol: 'NOT IN', arity: -1, types: 'text, select, multiselect, number', desc: 'Scalar cell is not in candidate list. For array/multiselect cells, matches if no element overlaps with candidate list.' },
      ],
    },
    {
      category: 'Numeric Range',
      ops: [
        { id: 'between', symbol: 'BETWEEN', arity: 2, types: 'number', desc: 'Inclusive range [min, max]. Reversed bounds (e.g. [100, 10]) are automatically normalized/swapped to [10, 100].' },
        { id: 'notBetween', symbol: 'NOT BETWEEN', arity: 2, types: 'number', desc: 'Outside inclusive range. Reversed bounds are automatically normalized/swapped.' },
      ],
    },
    {
      category: 'Date Range',
      ops: [
        { id: 'dateEquals', symbol: 'ON DATE', arity: 1, types: 'date', desc: 'Matches calendar day' },
        { id: 'dateBefore', symbol: 'BEFORE DATE', arity: 1, types: 'date', desc: 'Before target date' },
        { id: 'dateAfter', symbol: 'AFTER DATE', arity: 1, types: 'date', desc: 'After target date' },
        { id: 'dateBetween', symbol: 'DATE BETWEEN', arity: 2, types: 'date', desc: 'Between two calendar dates' },
      ],
    },
    {
      category: 'DateTime Range',
      ops: [
        { id: 'datetimeEquals', symbol: 'AT TIME', arity: 1, types: 'datetime', desc: 'Exact millisecond timestamp match' },
        { id: 'datetimeBefore', symbol: 'BEFORE TIME', arity: 1, types: 'datetime', desc: 'Earlier timestamp' },
        { id: 'datetimeAfter', symbol: 'AFTER TIME', arity: 1, types: 'datetime', desc: 'Later timestamp' },
        { id: 'datetimeBetween', symbol: 'TIME BETWEEN', arity: 2, types: 'datetime', desc: 'Between two ISO timestamps' },
      ],
    },
    {
      category: 'Presence',
      ops: [
        { id: 'isEmpty', symbol: 'IS EMPTY', arity: 0, types: 'text, select, number, date', desc: 'Cell is null, undefined, empty string (""), or empty array ([]). Numeric 0 and boolean false are considered non-empty.' },
        { id: 'isNotEmpty', symbol: 'IS NOT EMPTY', arity: 0, types: 'text, select, number, date', desc: 'Cell has a non-empty value. Matches numeric 0 and boolean false; excludes null, undefined, empty string (""), and empty array ([]).' },
      ],
    },
    {
      category: 'Boolean',
      ops: [
        { id: 'isTrue', symbol: 'IS TRUE', arity: 0, types: 'boolean', desc: 'Strict boolean match (true or case-insensitive "true"). Values such as 1 or "yes" are not accepted.' },
        { id: 'isFalse', symbol: 'IS FALSE', arity: 0, types: 'boolean', desc: 'Strict boolean match (false or case-insensitive "false"). Values such as 0 or "no" are not accepted.' },
      ],
    },
  ];

  const categories = ['All', ...OPERATOR_CATEGORIES.map((c) => c.category)];
  const displayedCategories = activeCategory === 'All'
    ? OPERATOR_CATEGORIES
    : OPERATOR_CATEGORIES.filter((c) => c.category === activeCategory);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CapabilityBadge type="builtin" />
          <span className="text-[13px] text-[var(--muted-foreground)]">
            Total <strong>26 built-in operators</strong> exported via <code className="font-mono text-xs">BUILT_IN_OPERATORS</code>.
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 p-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {displayedCategories.map((group) => (
          <div key={group.category} className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">{group.category}</h4>
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] overflow-x-auto bg-[var(--card)]">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--secondary)]/40 text-left">
                    <th className="py-1.5 px-3 font-medium">Operator ID</th>
                    <th className="py-1.5 px-3 font-medium">DQL Symbol</th>
                    <th className="py-1.5 px-3 font-medium">Arity</th>
                    <th className="py-1.5 px-3 font-medium">Supported Types</th>
                    <th className="py-1.5 px-3 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {group.ops.map((op) => (
                    <tr key={op.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--secondary)]/20">
                      <td className="py-1.5 px-3 font-mono font-medium text-[var(--foreground)]">{op.id}</td>
                      <td className="py-1.5 px-3 font-mono text-[var(--accent)]">{op.symbol}</td>
                      <td className="py-1.5 px-3 font-mono">{op.arity === 0 ? '0 (nullary)' : op.arity === -1 ? '-1 (list)' : op.arity}</td>
                      <td className="py-1.5 px-3 text-[var(--muted-foreground)]">{op.types}</td>
                      <td className="py-1.5 px-3 text-[var(--muted-foreground)]">{op.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Section 6: Display Modes (Inline, Popover, Sheet) ────────────────────────

const DISPLAY_MODES_CODE = `import { useState } from 'react';
import { AdvancedFilter } from 'invin-uix';

export function DisplayModesExample() {
  const [mode, setMode] = useState('inline'); // 'inline' | 'popover' | 'sheet'

  return (
    <div className="space-y-4">
      {/* Switcher to test all three display modes */}
      <div className="flex gap-2">
        <button onClick={() => setMode('inline')}>Inline</button>
        <button onClick={() => setMode('popover')}>Popover</button>
        <button onClick={() => setMode('sheet')}>Sheet</button>
      </div>

      <AdvancedFilter
        fields={FIELDS}
        mode={mode} // Renders inline, as anchored popover, or slide-over sheet
        onApply={(group) => console.log('Applied:', group)}
      />
    </div>
  );
}`;

function DisplayModesExample() {
  const [mode, setMode] = useState('inline');
  const [filterState, setFilterState] = useState(null);

  const results = useMemo(() => {
    if (!filterState || filterState.rules.length === 0) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, filterState, DEMO_FIELDS);
  }, [filterState]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]">
        <div className="flex items-center gap-2">
          <CapabilityBadge type="configurable" />
          <span className="text-[13px] text-[var(--muted-foreground)]">
            Select a display mode to see how the filter embeds or triggers:
          </span>
        </div>
        <div className="flex rounded-[var(--radius-md)] border border-[var(--border)] p-0.5 bg-[var(--secondary)]/30">
          {['inline', 'popover', 'sheet'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
                mode === m
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]/60">
          <div className="flex items-center gap-3">
            {mode !== 'inline' && (
              <AdvancedFilter
                key={mode}
                fields={DEMO_FIELDS}
                mode={mode}
                defaultValue={filterState || undefined}
                onApply={(group) => setFilterState(group)}
                onReset={() => setFilterState(null)}
              />
            )}
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <span>Active Display Mode:</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded font-mono font-medium text-[var(--foreground)] bg-[var(--secondary)]">
                {mode}
              </span>
            </div>
          </div>
          <div className="text-xs text-[var(--muted-foreground)]">
            {mode === 'inline' ? (
              <span>Filter panel embedded directly in page layout</span>
            ) : mode === 'popover' ? (
              <span>Trigger button anchors a floating popover (badge reflects committed count)</span>
            ) : (
              <span>Trigger button opens a sliding drawer from screen edge</span>
            )}
          </div>
        </div>

        {mode === 'inline' && (
          <div className="w-full">
            <AdvancedFilter
              key={mode}
              fields={DEMO_FIELDS}
              mode="inline"
              defaultValue={filterState || undefined}
              onApply={(group) => setFilterState(group)}
              onReset={() => setFilterState(null)}
            />
          </div>
        )}

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Filtered Incidents ({results.length} of {SAMPLE_INCIDENTS.length})
            </h4>
          </div>
          <IncidentTable rows={results} total={SAMPLE_INCIDENTS.length} />
        </div>
      </div>
    </div>
  );
}

// ─── Section 7: Controlled vs Uncontrolled State ─────────────────────────────

const CONTROLLED_CODE = `import { useState } from 'react';
import { AdvancedFilter } from 'invin-uix';

const EMPTY_GROUP = { type: 'group', id: 'root', combinator: 'and', rules: [] };

export function ControlledFilterExample() {
  const [filterValue, setFilterValue] = useState(EMPTY_GROUP);
  const [appliedFilter, setAppliedFilter] = useState(null);

  return (
    <AdvancedFilter
      fields={FIELDS}
      mode="inline"
      value={filterValue} // Controlled value: parent owns the state

      // onChange: fires on every draft edit (debounced by default 300ms)
      onChange={(draft) => setFilterValue(draft)}

      // onApply: fires when user clicks Apply button (commits filter)
      onApply={(committed) => setAppliedFilter(committed)}

      // onReset: fires on Reset; in controlled mode parent MUST reset value
      onReset={(empty) => {
        setFilterValue(empty || EMPTY_GROUP);
        setAppliedFilter(null);
      }}
    />
  );
}`;

function ControlledExample() {
  const emptyGroup = useMemo(() => ({ type: 'group', id: 'ctrl-root', combinator: 'and', rules: [] }), []);
  const [filterValue, setFilterValue] = useState(emptyGroup);
  const [appliedFilter, setAppliedFilter] = useState(null);
  const [events, setEvents] = useState([]);

  const addEvent = (msg) => {
    setEvents((prev) => [`${new Date().toLocaleTimeString()} — ${msg}`, ...prev].slice(0, 5));
  };

  const results = useMemo(() => {
    if (!appliedFilter || appliedFilter.rules.length === 0) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, appliedFilter, DEMO_FIELDS);
  }, [appliedFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="configurable" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Controlled state: pass <code className="font-mono text-xs">value</code>, handle <code className="font-mono text-xs">onChange</code>, <code className="font-mono text-xs">onApply</code>, and <code className="font-mono text-xs">onReset</code>.
        </span>
      </div>

      <AdvancedFilter
        fields={DEMO_FIELDS}
        mode="inline"
        value={filterValue}
        onChange={(draft) => {
          setFilterValue(draft);
          addEvent('onChange — draft changed (debounced)');
        }}
        onApply={(committed) => {
          setAppliedFilter(committed);
          addEvent('onApply — filter committed');
        }}
        onReset={(empty) => {
          setFilterValue(empty || emptyGroup);
          setAppliedFilter(null);
          addEvent('onReset — state reset to empty');
        }}
      />

      {events.length > 0 && (
        <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Callback Event Stream</p>
          {events.map((e, idx) => (
            <p key={idx} className="text-xs font-mono text-[var(--foreground)]">{e}</p>
          ))}
        </div>
      )}

      <IncidentTable rows={results} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}

// ─── Section 8: Nested Conditions and Groups ─────────────────────────────────

const NESTED_CODE = `// Nested condition tree representing compound logic:
// "Critical incidents assigned to Security OR high-priority incidents that remain unresolved"
const COMPOUND_FILTER = {
  type: 'group',
  id: 'root',
  combinator: 'or',
  rules: [
    // Branch 1: Critical AND assigned to Security
    {
      type: 'group',
      id: 'branch-1',
      combinator: 'and',
      rules: [
        { type: 'condition', id: 'c1', field: 'severity', operator: 'equals', value: 'critical' },
        { type: 'condition', id: 'c2', field: 'assignedTeam', operator: 'equals', value: 'Security' },
      ],
    },
    // Branch 2: High severity AND status != resolved
    {
      type: 'group',
      id: 'branch-2',
      combinator: 'and',
      rules: [
        { type: 'condition', id: 'c3', field: 'severity', operator: 'equals', value: 'high' },
        { type: 'condition', id: 'c4', field: 'status', operator: 'notEquals', value: 'resolved' },
      ],
    },
  ],
};

<AdvancedFilter
  fields={FIELDS}
  mode="inline"
  maxDepth={2} // Allows up to 2 levels of nested condition groups
  defaultValue={COMPOUND_FILTER}
  onApply={(group) => handleFilter(group)}
/>`;

const COMPOUND_PRESET = {
  type: 'group',
  id: 'compound-root',
  combinator: 'or',
  rules: [
    {
      type: 'group',
      id: 'branch-1',
      combinator: 'and',
      rules: [
        { type: 'condition', id: 'c1', field: 'severity', operator: 'equals', value: 'critical' },
        { type: 'condition', id: 'c2', field: 'assignedTeam', operator: 'equals', value: 'Security' },
      ],
    },
    {
      type: 'group',
      id: 'branch-2',
      combinator: 'and',
      rules: [
        { type: 'condition', id: 'c3', field: 'severity', operator: 'equals', value: 'high' },
        { type: 'condition', id: 'c4', field: 'status', operator: 'notEquals', value: 'resolved' },
      ],
    },
  ],
};

function NestedConditionsExample() {
  const [filter, setFilter] = useState(COMPOUND_PRESET);

  const results = useMemo(() => {
    if (!filter) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, filter, DEMO_FIELDS);
  }, [filter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="builtin" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Compound boolean rule tree: (Critical AND Security) OR (High AND Status != resolved).
        </span>
      </div>

      <AdvancedFilter
        fields={DEMO_FIELDS}
        mode="inline"
        maxDepth={2}
        defaultValue={COMPOUND_PRESET}
        onApply={(g) => setFilter(g)}
        onReset={() => setFilter(null)}
      />

      <IncidentTable rows={results} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}

// ─── Section 9: DataTable Integration (Official Built-in) ─────────────────────

const DATATABLE_INTEGRATION_CODE = `import { useState } from 'react';
import { DataTable } from 'invin-uix/ui/data-table';

const COLUMNS = [
  { id: 'id',           header: 'ID',            accessor: 'id', sortable: true },
  { id: 'title',        header: 'Title',         accessor: 'title', sortable: true },
  { id: 'severity',     header: 'Severity',      accessor: 'severity', sortable: true },
  { id: 'status',       header: 'Status',        accessor: 'status' },
  { id: 'assignedTeam', header: 'Assigned Team', accessor: 'assignedTeam' },
  { id: 'count',        header: 'Count',         accessor: 'count', sortable: true },
];

export function DataTableIntegratedExample() {
  const [filterMode, setFilterMode] = useState('popover'); // popover, sheet, or inline
  const [activeFilter, setActiveFilter] = useState(null);

  return (
    <DataTable
      columns={COLUMNS}
      data={SAMPLE_INCIDENTS}      // Pass raw unfiltered data
      rowKey="id"
      searchable                   // Global text search works alongside AdvancedFilter
      paginated
      pageSize={5}

      // Official Invin-UI AdvancedFilter integration:
      advancedFilterEnabled={true}
      advancedFilterFields={DEMO_FIELDS}
      advancedFilterMode={filterMode}
      advancedFilterValue={activeFilter}
      onAdvancedFilterChange={(group) => setActiveFilter(group)}
    />
  );
}`;

const DT_COLUMNS = [
  { id: 'id',           header: 'ID',            accessor: 'id', sortable: true },
  { id: 'title',        header: 'Title',         accessor: 'title', sortable: true },
  {
    id: 'severity',
    header: 'Severity',
    accessor: 'severity',
    sortable: true,
    cell: ({ value }) => <Badge variant={SEVERITY_VARIANT[value] || 'secondary'} size="sm">{value}</Badge>,
  },
  {
    id: 'status',
    header: 'Status',
    accessor: 'status',
    cell: ({ value }) => <Badge variant={STATUS_VARIANT[value] || 'secondary'} size="sm">{value}</Badge>,
  },
  { id: 'assignedTeam', header: 'Assigned Team', accessor: 'assignedTeam' },
  { id: 'count',        header: 'Count',         accessor: 'count', sortable: true },
  { id: 'createdAt',    header: 'Created',       accessor: 'createdAt' },
];

const DT_EMPTY_FILTER = {
  type: 'group',
  id: 'dt-root',
  combinator: 'and',
  rules: [],
};

function DataTableIntegratedFilterSection() {
  const [mode, setMode] = useState('popover');
  const [activeFilter, setActiveFilter] = useState(DT_EMPTY_FILTER);

  const preview = formatQueryPreview(activeFilter, DEMO_FIELDS);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <CapabilityBadge type="builtin" />
          <span className="text-[13px] text-[var(--muted-foreground)]">
            Native DataTable toolbar integration with search, pagination, and sorting.
          </span>
        </div>
        <div className="flex items-center gap-2 text-[13px]">
          <span className="font-medium text-[var(--foreground)]">Display Mode:</span>
          <div className="flex rounded-[var(--radius-md)] border border-[var(--border)] p-0.5 bg-[var(--secondary)]/30">
            {['popover', 'sheet', 'inline'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                  mode === m
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DataTable
        columns={DT_COLUMNS}
        data={SAMPLE_INCIDENTS}
        rowKey="id"
        searchable
        paginated
        pageSize={5}
        advancedFilterEnabled
        advancedFilterFields={DEMO_FIELDS}
        advancedFilterMode={mode}
        advancedFilterValue={activeFilter}
        onAdvancedFilterChange={(group) => setActiveFilter(group || DT_EMPTY_FILTER)}
      />

      <div className="flex flex-wrap items-center justify-between text-[13px] text-[var(--muted-foreground)] pt-1">
        <div>
          Active filter:{' '}
          <code className="font-mono text-xs text-[var(--foreground)] bg-[var(--secondary)]/60 px-1.5 py-0.5 rounded">
            {preview || '(none)'}
          </code>
        </div>
        <div className="text-xs">
          Total dataset: <strong className="text-[var(--foreground)]">{SAMPLE_INCIDENTS.length}</strong> incidents
        </div>
      </div>
    </div>
  );
}

// ─── Section 10: Custom Operators and Extension Points ───────────────────────

const CUSTOM_OPERATORS_CODE = `import { extendOperatorRegistry, getDefaultRegistry, applyFilterGroup } from 'invin-uix';

// 1. Define custom operator
const IMMEDIATE_ATTENTION_OP = {
  id: 'requires_attention',
  label: 'requires immediate attention',
  fieldTypes: ['select'], // Offered for select fields
  valueArity: 0,          // 0 = nullary operator (no value input)
  evaluate: (cellValue) => {
    // Custom business logic: checks whether severity is critical or high
    const val = String(cellValue || '').toLowerCase();
    return val === 'critical' || val === 'high';
  },
};

// 2. Extend the built-in registry
const customRegistry = extendOperatorRegistry(getDefaultRegistry(), [IMMEDIATE_ATTENTION_OP]);

// 3. Pass to both AdvancedFilter and applyFilterGroup
<AdvancedFilter
  fields={FIELDS}
  operatorRegistry={customRegistry}
  onApply={(group) => {
    const filtered = applyFilterGroup(DATA, group, FIELDS, customRegistry);
  }}
/>`;

const IMMEDIATE_ATTENTION_OP = {
  id: 'requires_attention',
  label: 'requires immediate attention',
  fieldTypes: ['select'],
  valueArity: 0,
  evaluate: (cellValue) => {
    const val = String(cellValue || '').toLowerCase();
    return val === 'critical' || val === 'high';
  },
};

const customOperatorRegistry = extendOperatorRegistry(getDefaultRegistry(), [IMMEDIATE_ATTENTION_OP]);

function CustomOperatorsExample() {
  const [appliedFilter, setAppliedFilter] = useState(null);

  const results = useMemo(() => {
    if (!appliedFilter) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, appliedFilter, DEMO_FIELDS, customOperatorRegistry);
  }, [appliedFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="extensible" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Extension point: <code className="font-mono text-xs">extendOperatorRegistry</code> adds custom domain evaluation rules.
        </span>
      </div>

      <AdvancedFilter
        fields={DEMO_FIELDS}
        mode="inline"
        operatorRegistry={customOperatorRegistry}
        onApply={(g) => setAppliedFilter(g)}
        onReset={() => setAppliedFilter(null)}
      />

      <IncidentTable rows={results} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}

// ─── Section 11: Headless Engine & Custom UI ──────────────────────────────────

const CUSTOM_ENGINE_CODE = `import { useState, useMemo } from 'react';
import { applyFilterGroup } from 'invin-uix';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { Button } from 'invin-uix/ui/button';

// Headless usage: Build your own bespoke UI and evaluate with applyFilterGroup()
export function CustomUIWithEngine() {
  const [selectedSeverity, setSelectedSeverity] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [appliedGroup, setAppliedGroup] = useState(null);

  const handleApply = () => {
    const rules = [];
    if (selectedSeverity) {
      rules.push({ type: 'condition', id: 'sev', field: 'severity', operator: 'equals', value: selectedSeverity });
    }
    if (selectedTeam) {
      rules.push({ type: 'condition', id: 'team', field: 'assignedTeam', operator: 'equals', value: selectedTeam });
    }
    setAppliedGroup(rules.length > 0 ? { type: 'group', id: 'root', combinator: 'and', rules } : null);
  };

  const filteredData = useMemo(() => {
    if (!appliedGroup) return RAW_DATA;
    return applyFilterGroup(RAW_DATA, appliedGroup, FIELDS);
  }, [appliedGroup]);

  return (
    <div className="space-y-4">
      {/* Bespoke form controls */}
      <div className="flex items-end gap-3">
        <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>...</Select>
        <Select value={selectedTeam} onValueChange={setSelectedTeam}>...</Select>
        <Button onClick={handleApply}>Filter</Button>
      </div>

      {/* Render results */}
      <Table rows={filteredData} />
    </div>
  );
}`;

function CustomEngineExample() {
  const [severityFilter, setSeverityFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [appliedGroup, setAppliedGroup] = useState(null);

  const handleApply = () => {
    const rules = [];
    if (severityFilter && severityFilter !== 'all') {
      rules.push({ type: 'condition', id: 'sev', field: 'severity', operator: 'equals', value: severityFilter });
    }
    if (teamFilter && teamFilter !== 'all') {
      rules.push({ type: 'condition', id: 'team', field: 'assignedTeam', operator: 'equals', value: teamFilter });
    }
    setAppliedGroup(rules.length > 0 ? { type: 'group', id: 'custom-root', combinator: 'and', rules } : null);
  };

  const handleReset = () => {
    setSeverityFilter('');
    setTeamFilter('');
    setAppliedGroup(null);
  };

  const filteredData = useMemo(() => {
    if (!appliedGroup) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, appliedGroup, DEMO_FIELDS);
  }, [appliedGroup]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="custom" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Pure headless engine: render custom form inputs, construct a <code className="font-mono text-xs">FilterGroup</code>, and evaluate directly.
        </span>
      </div>

      <div className="flex items-end gap-3 flex-wrap p-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wide">Severity</label>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger size="sm" className="w-36">
              <SelectValue placeholder="All severities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wide">Assigned Team</label>
          <Select value={teamFilter} onValueChange={setTeamFilter}>
            <SelectTrigger size="sm" className="w-40">
              <SelectValue placeholder="All teams" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All teams</SelectItem>
              <SelectItem value="Security">Security</SelectItem>
              <SelectItem value="Infrastructure">Infrastructure</SelectItem>
              <SelectItem value="Application">Application</SelectItem>
              <SelectItem value="Network">Network</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button size="sm" onClick={handleApply}>Apply Filters</Button>
          <Button size="sm" variant="outline" onClick={handleReset}>Reset</Button>
        </div>
      </div>

      <IncidentTable rows={filteredData} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}

// ─── Section 12: Query Preview and Text Query (DQL) ───────────────────────────

const TEXT_QUERY_CODE = `import { AdvancedFilter } from 'invin-uix';

export function TextQueryDemo() {
  return (
    <AdvancedFilter
      fields={FIELDS}
      mode="inline"
      showTextQuery={true}    // Adds the "Visual Builder" / "Text Query" tabs
      showQueryPreview={true}  // Renders the live DQL query preview pane below
      onApply={(group) => handleFilter(group)}
    />
  );
}`;

function TextQueryExample() {
  const [filter, setFilter] = useState(null);

  const results = useMemo(() => {
    if (!filter) return SAMPLE_INCIDENTS;
    return applyFilterGroup(SAMPLE_INCIDENTS, filter, DEMO_FIELDS);
  }, [filter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="builtin" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Bidirectional DQL text query editor with live syntax preview.
        </span>
      </div>

      <AdvancedFilter
        fields={DEMO_FIELDS}
        mode="inline"
        showTextQuery
        showQueryPreview
        onApply={(g) => setFilter(g)}
        onReset={() => setFilter(null)}
      />

      <IncidentTable rows={results} total={SAMPLE_INCIDENTS.length} />
    </div>
  );
}

// ─── Section 13: DQL and Serialization ────────────────────────────────────────

const SERIALIZATION_CODE = `import { serializeFilterGroup, deserializeFilterGroup, serializeDQL, parseDQL } from 'invin-uix';

// 1. JSON Serialization (lossless, safe for localStorage or API payloads)
const jsonString = serializeFilterGroup(filterGroup);
const restoredGroup = deserializeFilterGroup(jsonString); // Never throws, returns null on error

// 2. DQL String Serialization (human-readable string for URL query parameters)
const dqlString = serializeDQL(filterGroup, { fields: FIELDS });
const parsedGroup = parseDQL(dqlString, { fields: FIELDS });`;

function SerializationExample() {
  const [currentFilter, setCurrentFilter] = useState(INITIAL_CRITICAL_FILTER);
  const [serializedJson, setSerializedJson] = useState(() => serializeFilterGroup(INITIAL_CRITICAL_FILTER));
  const [dqlText, setDqlText] = useState(() => serializeDQL(INITIAL_CRITICAL_FILTER, { fields: DEMO_FIELDS }));

  const handleApply = (group) => {
    setCurrentFilter(group);
    setSerializedJson(serializeFilterGroup(group));
    setDqlText(serializeDQL(group, { fields: DEMO_FIELDS }));
  };

  const handleRestorePreset = () => {
    const preset = deserializeFilterGroup(serializedJson);
    if (preset) {
      setCurrentFilter(preset);
      setDqlText(serializeDQL(preset, { fields: DEMO_FIELDS }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="utility" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Persist filter state to stable JSON (<code className="font-mono text-xs">serializeFilterGroup</code>) or human-readable DQL strings.
        </span>
      </div>

      <AdvancedFilter
        fields={DEMO_FIELDS}
        mode="inline"
        defaultValue={currentFilter}
        onApply={handleApply}
        onReset={() => handleApply({ type: 'group', id: 'reset', combinator: 'and', rules: [] })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">JSON Representation</span>
            <Button size="xs" variant="outline" onClick={handleRestorePreset}>Restore from JSON</Button>
          </div>
          <pre className="font-mono text-xs bg-[var(--secondary)]/40 p-2 rounded max-h-36 overflow-y-auto">{serializedJson}</pre>
        </div>

        <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">DQL String Representation</span>
            <Badge variant="outline" size="sm">URL / Shareable</Badge>
          </div>
          <pre className="font-mono text-xs bg-[var(--secondary)]/40 p-2 rounded max-h-36 overflow-y-auto text-[var(--accent)]">{dqlText || '(empty)'}</pre>
        </div>
      </div>
    </div>
  );
}

// ─── Section 14: JSON-Logic Integration ───────────────────────────────────────

const JSON_LOGIC_CODE = `import { createJSONLogicAdapter, serializeWithWarnings } from 'invin-uix/ui/advanced-filter';

const adapter = createJSONLogicAdapter();

// Transform FilterGroup into standard JSON-Logic rules for backend evaluation
const rule = adapter.serialize(filterGroup, FIELDS);

// Detect lossy conversions (e.g., datetime operators converted to standard comparison)
const { result, warnings } = serializeWithWarnings(filterGroup);`;

function JSONLogicExample() {
  const sampleGroup = useMemo(() => ({
    type: 'group',
    id: 'jl-root',
    combinator: 'and',
    rules: [
      { type: 'condition', id: 'jl-1', field: 'severity', operator: 'equals', value: 'critical' },
      { type: 'condition', id: 'jl-2', field: 'status', operator: 'equals', value: 'open' },
    ],
  }), []);

  const adapter = useMemo(() => createJSONLogicAdapter(), []);
  const ruleJson = useMemo(() => JSON.stringify(adapter.serialize(sampleGroup, DEMO_FIELDS), null, 2), [adapter, sampleGroup]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="utility" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Export filters to standard JSON-Logic rules for server-side rule engines.
        </span>
      </div>

      <div className="p-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] space-y-3">
        <span className="text-xs font-semibold text-[var(--foreground)]">Generated JSON-Logic Rule:</span>
        <pre className="font-mono text-xs bg-[var(--secondary)]/40 p-3 rounded overflow-x-auto text-[var(--foreground)]">{ruleJson}</pre>
        <p className="text-xs text-[var(--muted-foreground)]">
          Compatible with server-side evaluators like <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">json-logic-js</code> (Node.js) or <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">json-logic-py</code> (Python).
        </p>
      </div>
    </div>
  );
}

// ─── Section 15: Server-Side Filtering ────────────────────────────────────────

const SERVER_FILTERING_CODE = `import { useState } from 'react';
import { DataTable } from 'invin-uix/ui/data-table';

export function ServerSideFilteredTable() {
  const [rows, setRows] = useState([]);
  const [isFetching, setIsFetching] = useState(false);

  const handleFilterChange = async (group) => {
    setIsFetching(true);
    // Send the structured FilterGroup to your backend search endpoint
    const response = await fetch('/api/incidents/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filter: group }),
    });
    const data = await response.json();
    setRows(data);
    setIsFetching(false);
  };

  return (
    <DataTable
      columns={COLUMNS}
      data={rows}
      manualFiltering={true} // Bypasses client filtering; data comes pre-filtered
      isFetching={isFetching}
      advancedFilterEnabled={true}
      advancedFilterFields={FIELDS}
      onAdvancedFilterChange={handleFilterChange}
    />
  );
}`;

function ServerSideFilteringExample() {
  const [rows, setRows] = useState(SAMPLE_INCIDENTS);
  const [isFetching, setIsFetching] = useState(false);
  const [lastPayload, setLastPayload] = useState(null);

  const handleServerFilter = (group) => {
    setIsFetching(true);
    setLastPayload(JSON.stringify(group, null, 2));

    // Simulate 400ms backend latency
    setTimeout(() => {
      const serverResult = applyFilterGroup(SAMPLE_INCIDENTS, group, DEMO_FIELDS);
      setRows(serverResult);
      setIsFetching(false);
    }, 400);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <CapabilityBadge type="app" />
          <span className="text-[13px] text-[var(--muted-foreground)]">
            Combine <code className="font-mono text-xs">manualFiltering</code> with <code className="font-mono text-xs">isFetching</code> to delegate filtering to your API.
          </span>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--muted)]/40 p-3 text-xs text-[var(--muted-foreground)] space-y-1.5">
          <p className="font-semibold text-[var(--foreground)]">Architecture Note: Two Distinct Server Integration Patterns</p>
          <p>
            <strong>Pattern A — Server Filter + Client Paginate (shown here):</strong> The backend evaluates filter criteria across the full dataset and returns all matching records in <code className="font-mono">data</code>. DataTable performs local pagination across those records (<code className="font-mono">manualPagination</code> defaults to <code className="font-mono">false</code>). No double pagination occurs because the server does not paginate.
          </p>
          <p>
            <strong>Pattern B — Fully Server-Side Pagination:</strong> For large datasets, the backend returns <em>only</em> the current page slice along with total count metadata. DataTable requires <code className="font-mono">manualPagination={`{true}`}</code>, <code className="font-mono">totalCount</code> (or <code className="font-mono">pageCount</code>), and fetches new pages in <code className="font-mono">onPageChange</code>. See the complete implementation in the <a href="?demo=data-table-advanced" className="font-semibold text-[var(--foreground)] underline hover:text-[var(--accent)]">DataTable REST API Integration Recipe →</a>.
          </p>
        </div>
      </div>

      <DataTable
        columns={DT_COLUMNS}
        data={rows}
        rowKey="id"
        manualFiltering
        isFetching={isFetching}
        advancedFilterEnabled
        advancedFilterFields={DEMO_FIELDS}
        advancedFilterMode="popover"
        onAdvancedFilterChange={handleServerFilter}
      />

      {lastPayload && (
        <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Last Server Request Payload</p>
          <pre className="font-mono text-xs max-h-28 overflow-y-auto text-[var(--foreground)]">{lastPayload}</pre>
        </div>
      )}
    </div>
  );
}

// ─── Section 16: Edge Cases & Best Practices ──────────────────────────────────

function EdgeCasesGuide() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CapabilityBadge type="configurable" />
        <span className="text-[13px] text-[var(--muted-foreground)]">
          Architectural considerations for resilient filter implementations.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-[var(--card)] border border-[var(--border)]">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold">Empty Nested Groups</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-[var(--muted-foreground)] space-y-2">
            <p>
              In pure boolean logic, an empty condition group inside an OR combinator short-circuits to true.
              Always call <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">normalizeFilterGroup(group, fields)</code> before evaluation in headless engines.
            </p>
            <p className="text-[var(--accent)] font-mono text-[11px]">
              AdvancedFilter and DataTable normalize automatically on Apply.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--card)] border border-[var(--border)]">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold">External JSON Validation</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-[var(--muted-foreground)] space-y-2">
            <p>
              When parsing filter JSON received from external query strings or unauthenticated API inputs, call <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">validateFilterGroup(group, fields)</code>.
            </p>
            <p>
              It returns structured errors if field names, operator identifiers, or arity counts do not match the registry.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--card)] border border-[var(--border)]">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold">Date vs DateTime Precision</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-[var(--muted-foreground)] space-y-2">
            <p>
              Use <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">'date'</code> for calendar days (YYYY-MM-DD) and <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">'datetime'</code> for timestamp logs.
            </p>
            <p>
              Mixing date strings with datetime operators can cause unexpected offset discrepancies during timezone conversion.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--card)] border border-[var(--border)]">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold">Controlled Reset Handlers</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-[var(--muted-foreground)] space-y-2">
            <p>
              In controlled mode, <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">onReset</code> passes the empty group. Callers must update their <code className="font-mono text-xs bg-[var(--secondary)] px-1 rounded">value</code> state.
            </p>
            <p>
              Omitting this causes Cancel after Reset to restore the previously cached non-empty value.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ─── Main Component Page Export ───────────────────────────────────────────────

export default function AdvancedFilterDemo() {
  return (
    <ComponentPage
      name="Advanced Filter"
      description="A standalone filter-builder component and headless evaluation engine for multi-condition rule-based filtering. Supports inline, popover, and sheet display modes; controlled and uncontrolled state; custom operator extensions; AND/OR nested groups; and JSON serialization."
      badges={[
        { label: 'Built-in Component', variant: 'success' },
        { label: 'Headless Engine', variant: 'info' },
        { label: '7 Field Types', variant: 'outline' },
        { label: '26 Operators', variant: 'secondary' },
      ]}
      importCode={`import { AdvancedFilter, applyFilterGroup, extendOperatorRegistry, getDefaultRegistry, serializeFilterGroup, deserializeFilterGroup } from 'invin-uix';`}
    >
      {/* ─── Navigation & Cross-Link Callout ─── */}
      <Alert variant="info" size="compact">
        <AlertTitle>Developer Learning Guide</AlertTitle>
        <AlertDescription className="text-xs space-y-1">
          <div>
            Explore the 17 structured sections below to master AdvancedFilter. Looking for deep engine benchmarks, custom query adapter internals, or edge-case validations?{' '}
            <a href="?demo=filter-ecosystem" className="font-semibold text-[var(--accent)] underline hover:opacity-80">
              Explore the Filter Ecosystem Demo →
            </a>
          </div>
          <div className="text-[var(--muted-foreground)]">
            New to AdvancedFilter? Start with Section 1 (Quickstart), continue to Section 2 (Basic Usage), and jump to Section 9 (DataTable Integration) when you're ready to use it in your application.
          </div>
        </AlertDescription>
      </Alert>

      {/* ─── Quick Jump Navigation Strip ─── */}
      <nav aria-label="Quick jump to key sections" className="flex flex-wrap items-center gap-2 py-1 text-xs">
        <span className="font-medium text-[var(--muted-foreground)]">Quick Jump:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href="#advanced-filter-section-1"
            className="px-2.5 py-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/40 text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors"
          >
            Quickstart
          </a>
          <span className="hidden sm:inline text-[var(--border)] select-none" aria-hidden="true">|</span>
          <a
            href="#advanced-filter-section-5"
            className="px-2.5 py-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/40 text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors"
          >
            Operators
          </a>
          <span className="hidden sm:inline text-[var(--border)] select-none" aria-hidden="true">|</span>
          <a
            href="#advanced-filter-section-9"
            className="px-2.5 py-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/40 text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors"
          >
            DataTable
          </a>
          <span className="hidden sm:inline text-[var(--border)] select-none" aria-hidden="true">|</span>
          <a
            href="#advanced-filter-section-17"
            className="px-2.5 py-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/40 text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors"
          >
            API Reference
          </a>
        </div>
      </nav>

      {/* ─── Section 1: Introduction & Getting Started ─── */}
      <div id="advanced-filter-section-1" className="scroll-mt-16 sm:scroll-mt-20">
        <PlaygroundSection
          title="1. Introduction & Getting Started"
          description="The quickest path to multi-condition filtering: import AdvancedFilter, define fields, and pass committed rules to applyFilterGroup(). Understandable in 30 seconds."
          code={QUICKSTART_CODE}
        >
          <QuickstartExample />
        </PlaygroundSection>
      </div>

      <Separator />

      {/* ─── Section 2: Basic Usage ─── */}
      <PlaygroundSection
        title="2. Basic Usage (Incident Management)"
        description="Standard production setup: define 5 incident fields (title, severity, status, assignedTeam, createdAt), mount the inline filter builder, and evaluate matches against your dataset."
        code={BASIC_USAGE_CODE}
      >
        <BasicUsageExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 3: Built-in Capabilities ─── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-label font-semibold text-[var(--foreground)]">3. Built-in Capabilities Cheat Sheet</h3>
          <CapabilityBadge type="builtin" />
        </div>
        <p className="text-caption text-[var(--muted-foreground)]">
          Summary of verified features, configurations, and extension points shipped out of the box.
        </p>
        <CapabilitiesCheatSheet />
      </div>

      <Separator />

      {/* ─── Section 4: Field Configuration ─── */}
      <PlaygroundSection
        title="4. Field Configuration (All 7 Field Types)"
        description="Deep dive into FilterFieldDef. Invin-UI automatically selects appropriate value editors and operators for text, number, date, datetime, select, multiselect, and boolean fields."
        code={FIELD_CONFIG_CODE}
      >
        <FieldConfigurationSection />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 5: Built-in Operators ─── */}
      <div id="advanced-filter-section-5" className="space-y-3 scroll-mt-16 sm:scroll-mt-20">
        <div className="flex items-center gap-2">
          <h3 className="text-label font-semibold text-[var(--foreground)]">5. Built-in Operators Reference (26 Operators)</h3>
          <CapabilityBadge type="builtin" />
        </div>
        <p className="text-caption text-[var(--muted-foreground)]">
          All 26 canonical operators organized by functional category.
        </p>
        <BuiltInOperatorsExplorer />
      </div>

      <Separator />

      {/* ─── Section 6: Display Modes ─── */}
      <PlaygroundSection
        title="6. Display Modes (Inline, Popover, Sheet)"
        description="Choose the presentation that matches your UI space: inline for dedicated views, popover for compact toolbars, or sheet for rich nested rules on small screens."
        code={DISPLAY_MODES_CODE}
      >
        <DisplayModesExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 7: Controlled vs Uncontrolled State ─── */}
      <PlaygroundSection
        title="7. Controlled vs Uncontrolled State"
        description="Take complete ownership of filter state using value and onChange, or use defaultValue to let the component self-manage internal draft changes."
        code={CONTROLLED_CODE}
      >
        <ControlledExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 8: Nested Conditions & Groups ─── */}
      <PlaygroundSection
        title="8. Nested Conditions & Boolean Logic"
        description="Construct compound boolean expressions using AND and OR combinators. Limit group nesting depth via maxDepth to match application complexity."
        code={NESTED_CODE}
      >
        <NestedConditionsExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 9: DataTable Integration ─── */}
      <div id="advanced-filter-section-9" className="scroll-mt-16 sm:scroll-mt-20">
        <PlaygroundSection
          title="9. DataTable Integration (Official Built-in)"
          description="The recommended table filtering approach: pass advancedFilterEnabled directly to DataTable. DataTable embeds the filter in the toolbar and coordinates search, pagination, and sorting automatically."
          code={DATATABLE_INTEGRATION_CODE}
        >
          <DataTableIntegratedFilterSection />
        </PlaygroundSection>
      </div>

      <Separator />

      {/* ─── Section 10: Custom Operators ─── */}
      <PlaygroundSection
        title="10. Custom Operators & Extension Points"
        description="Register domain-specific operators using extendOperatorRegistry. Custom operators integrate into the field picker dropdowns and execute during applyFilterGroup evaluation."
        code={CUSTOM_OPERATORS_CODE}
      >
        <CustomOperatorsExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 11: Headless Engine & Custom UI ─── */}
      <PlaygroundSection
        title="11. Custom UI with the Built-in Filter Engine"
        description="When your design system requires custom segmented controls, sliders, or pills rather than the visual builder, assemble a FilterGroup manually and evaluate with applyFilterGroup."
        code={CUSTOM_ENGINE_CODE}
      >
        <CustomEngineExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 12: Query Preview & Text Query ─── */}
      <PlaygroundSection
        title="12. Query Preview & Text Query (DQL)"
        description="Enable showQueryPreview to render real-time DQL syntax below the builder. Enable showTextQuery to give power users a direct textarea for writing DQL."
        code={TEXT_QUERY_CODE}
      >
        <TextQueryExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 13: DQL and Serialization ─── */}
      <PlaygroundSection
        title="13. DQL and Serialization"
        description="Save and restore filter states using serializeFilterGroup (JSON) for database storage and serializeDQL for human-readable URL query strings."
        code={SERIALIZATION_CODE}
      >
        <SerializationExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 14: JSON-Logic Integration ─── */}
      <PlaygroundSection
        title="14. JSON-Logic Integration"
        description="Transform FilterGroup objects into standard JSON-Logic rules for server-side evaluation with backend rule engines."
        code={JSON_LOGIC_CODE}
      >
        <JSONLogicExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 15: Server-Side Filtering ─── */}
      <PlaygroundSection
        title="15. Server-Side Filtering (Manual Filtering)"
        description="Set manualFiltering on DataTable to bypass client-side row reduction. Send the FilterGroup to your backend in onAdvancedFilterChange and populate data from the API response."
        code={SERVER_FILTERING_CODE}
      >
        <ServerSideFilteringExample />
      </PlaygroundSection>

      <Separator />

      {/* ─── Section 16: Edge Cases & Best Practices ─── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-label font-semibold text-[var(--foreground)]">16. Edge Cases & Best Practices</h3>
          <CapabilityBadge type="configurable" />
        </div>
        <p className="text-caption text-[var(--muted-foreground)]">
          Architectural considerations for handling empty groups, unvalidated payloads, and date formats.
        </p>
        <EdgeCasesGuide />
      </div>

      <Separator />

      {/* ─── Section 17: Complete API Reference ─── */}
      <div id="advanced-filter-section-17" className="space-y-8 scroll-mt-16 sm:scroll-mt-20">
        <div className="flex items-center gap-2">
          <h2 className="text-section font-semibold text-[var(--foreground)]">17. Complete API Reference</h2>
          <CapabilityBadge type="builtin" />
        </div>

        <PropsTable
          title="AdvancedFilter Props"
          props={[
            { name: 'fields',             type: 'FilterFieldDef[]',                                  required: true,  default: '—',                     description: 'Field definitions that determine which columns can be filtered and what operators they support.' },
            { name: 'value',              type: 'FilterGroup',                                                        default: '—',                     description: 'Controlled filter value. When provided, the component is controlled and fires onChange on draft edits.' },
            { name: 'defaultValue',       type: 'FilterGroup',                                                        default: '—',                     description: 'Uncontrolled initial filter value. Used when value is not provided.' },
            { name: 'onChange',           type: '(group: FilterGroup) => void',                                       default: '—',                     description: 'Fired on draft tree mutations (debounced by debounceMs). Does not fire on Apply, Cancel, or Reset.' },
            { name: 'onApply',            type: '(group: FilterGroup, serialized?: unknown) => void',                 default: '—',                     description: 'Fired when the user clicks Apply (or immediately on edit in immediate mode). Passes serialized payload if queryAdapter is provided.' },
            { name: 'onCancel',           type: '() => void',                                                         default: '—',                     description: 'Fired when the user clicks Cancel. Restores draft tree to last committed value and closes popover/sheet.' },
            { name: 'onReset',            type: '(emptyGroup: FilterGroup) => void',                                  default: '—',                     description: 'Fired when the user clicks Reset or Clear All. Receives empty FilterGroup ({ type: "group", combinator: "and", rules: [] }).' },
            { name: 'mode',               type: "'inline' | 'popover' | 'sheet'",                                     default: "'inline'",              description: 'Display mode. Inline renders in flow; popover opens anchored popup; sheet opens slide-over drawer.' },
            { name: 'applyMode',          type: "'immediate' | 'explicit'",                                           default: "'immediate'",           description: 'Apply mode. Immediate applies edits as soon as inputs change; explicit requires clicking the Apply button.' },
            { name: 'maxDepth',           type: 'number',                                                             default: '2',                     description: 'Maximum nesting depth for groups. 0 = flat conditions only; 1 = one level of nesting; 2 = two levels.' },
            { name: 'operatorRegistry',   type: 'OperatorRegistry',                                                   default: 'getDefaultRegistry()',  description: 'Custom operator registry from extendOperatorRegistry(). If omitted, uses built-in 26 operators.' },
            { name: 'customValueEditors', type: 'CustomValueEditorMap',                                               default: '—',                     description: 'Custom value editor components keyed by field name (e.g. "status") or type prefix (e.g. "type:select"). Field-level overrides take precedence over type-level.' },
            { name: 'queryAdapter',       type: 'QueryAdapter',                                                       default: '—',                     description: 'Query adapter for server-side serialization (e.g. createDQLAdapter() or createJSONLogicAdapter()). Called on Apply.' },
            { name: 'onAdapterError',     type: '(error: Error) => void',                                             default: '—',                     description: 'Called when queryAdapter.serialize() throws an error during Apply or commit. Defaults to development console.warn.' },
            { name: 'onAdapterWarning',   type: '(diagnostics: AdapterDiagnostic[]) => void',                         default: '—',                     description: 'Called with structured diagnostics when an adapter encounters conditions that cannot be faithfully serialized.' },
            { name: 'triggerContent',     type: 'React.ReactNode',                                                    default: '—',                     description: 'Custom trigger button content for popover and sheet modes. When omitted, renders default "Filter" button with icon.' },
            { name: 'debounceMs',         type: 'number',                                                             default: '300',                   description: 'Debounce delay in milliseconds for onChange draft mutations. Set to 0 to disable debouncing.' },
            { name: 'labels',             type: 'Partial<AdvancedFilterLabels>',                                      default: 'ADVANCED_FILTER_LABELS', description: 'Partial label overrides for all user-visible strings (buttons, tabs, placeholders, empty states).' },
            { name: 'showQueryPreview',   type: 'boolean',                                                            default: 'true',                  description: 'When true, renders a live DQL string preview of the current draft filter.' },
            { name: 'showTextQuery',      type: 'boolean',                                                            default: 'true',                  description: 'When true, adds a "Text Query" tab allowing users to write and edit DQL queries directly.' },
            { name: 'showFilterCount',    type: 'boolean',                                                            default: 'true',                  description: 'Show active condition count badge on trigger button (popover and sheet modes only).' },
            { name: 'pendingRow',         type: 'boolean',                                                            default: 'false',                 description: 'When true, shows persistent dashed pending condition row at the bottom of groups.' },
            { name: 'disabled',           type: 'boolean',                                                            default: 'false',                 description: 'Disables all interactive controls in the panel.' },
            { name: 'readOnly',           type: 'boolean',                                                            default: 'false',                 description: 'Makes the filter panel visible but non-editable without applying disabled gray-out.' },
            { name: 'loading',            type: 'boolean',                                                            default: 'false',                 description: 'Displays a loading indicator over the filter panel.' },
            { name: 'error',              type: 'string | null',                                                      default: 'null',                  description: 'Error message to display inside the panel for server query errors.' },
            { name: 'aria-label',         type: 'string',                                                             default: "'Advanced filter'",     description: 'ARIA landmark label for the filter panel container for assistive technologies.' },
            { name: 'className',          type: 'string',                                                             default: '—',                     description: 'Custom CSS class applied to the outermost container element.' },
          ]}
        />

        <PropsTable
          title="FilterFieldDef"
          props={[
            { name: 'name',      type: 'string',                                                                                  required: true, default: '—',  description: 'Machine-readable field identifier. Must match row data accessor key for applyFilterGroup.' },
            { name: 'label',     type: 'string',                                                                                  required: true, default: '—',  description: 'Human-readable label shown in the field picker dropdown.' },
            { name: 'type',      type: "'text' | 'number' | 'date' | 'datetime' | 'select' | 'multiselect' | 'boolean'",          required: true, default: '—',  description: 'Field data type. Determines which built-in operators and value editors are offered.' },
            { name: 'options',   type: 'Array<string | { value: string; label: string }>',                                                        default: '—',  description: 'Available options for select and multiselect fields shown in dropdown pickers.' },
            { name: 'operators', type: 'readonly string[]',                                                                                       default: '—',  description: 'Explicit list of operator IDs to show for this field. Overrides type-based defaults.' },
            { name: 'metadata',  type: 'TMetadata (Record<string, unknown>)',                                                                     default: '—',  description: 'Optional developer-defined metadata passed through unchanged. Useful for custom categorization, permissions, or UI hints.' },
            { name: 'validate',  type: '(ctx: FieldValidationContext) => string | null',                                                          default: '—',  description: 'Custom field-level validator function. Receives condition value, operator, and context. Returning an error string blocks Apply.' },
          ]}
        />

        <PropsTable
          title="Filter Engine Functions"
          props={[
            { name: 'applyFilterGroup(rows, group, fields, registry?, getCellValue?)', type: 'T[]', default: '—', description: 'Filters an array of rows against a FilterGroup. Pass a custom registry if using custom operators.' },
            { name: 'validateFilterGroup(group, fields, registry?)', type: 'ValidationResult', default: '—', description: 'Validates a FilterGroup against field definitions and operator arity requirements.' },
            { name: 'normalizeFilterGroup(group, fields, registry?)', type: 'FilterGroup', default: '—', description: 'Prunes empty groups, normalizes values, and coerces types. Never mutates input.' },
            { name: 'serializeFilterGroup(group)', type: 'string', default: '—', description: 'Serializes a FilterGroup to a stable JSON string. Dates are converted to ISO 8601.' },
            { name: 'deserializeFilterGroup(json)', type: 'FilterGroup | null', default: '—', description: 'Parses a JSON string back into a FilterGroup. Returns null for invalid input — never throws.' },
            { name: 'extendOperatorRegistry(base, ops)', type: 'OperatorRegistry', default: '—', description: 'Extends a base registry (e.g. getDefaultRegistry()) with custom operator definitions.' },
            { name: 'getDefaultRegistry()', type: 'OperatorRegistry', default: '—', description: 'Returns the default operator registry containing all 26 built-in operators.' },
            { name: 'BUILT_IN_OPERATORS', type: 'OperatorDef[]', default: '—', description: 'Array of all 26 canonical built-in operator definitions.' },
          ]}
        />

        <PropsTable
          title="DataTable AdvancedFilter Props"
          props={[
            { name: 'advancedFilterEnabled',            type: 'boolean',                                            default: 'false',     description: 'Enables the integrated AdvancedFilter panel in the DataTable toolbar.' },
            { name: 'advancedFilterFields',             type: 'FilterFieldDef[]',                                  default: '—',         description: 'Explicit field definitions. When omitted, DataTable derives FilterFieldDef[] automatically from filterable ColumnDefs.' },
            { name: 'advancedFilterMode',               type: "'popover' | 'sheet' | 'inline'",                    default: "'popover'", description: 'Presentation mode for the embedded filter in DataTable (toolbar popover, drawer sheet, or inline above table).' },
            { name: 'advancedFilterValue',              type: 'FilterGroup',                                       default: '—',         description: 'Controlled filter value for DataTable. Provide together with onAdvancedFilterChange for controlled state.' },
            { name: 'defaultAdvancedFilterValue',       type: 'FilterGroup',                                       default: '—',         description: 'Uncontrolled initial filter value for DataTable.' },
            { name: 'onAdvancedFilterChange',           type: '(value: FilterGroup, serialized?: unknown) => void', default: '—',         description: 'Called when user commits an advanced filter change via Apply, immediate edit, Reset, or Clear All. Receives committed FilterGroup and serialized query.' },
            { name: 'onAdvancedFilterAdapterError',     type: '(error: Error) => void',                             default: '—',         description: 'Called when advancedFilterQueryAdapter.serialize() throws an error during filter commit.' },
            { name: 'advancedFilterApplyMode',          type: "'explicit' | 'immediate'",                          default: "'explicit'", description: 'Apply lifecycle for embedded filter. Defaults to explicit (Apply button) in DataTable to preserve standard table workflows.' },
            { name: 'advancedFilterMaxDepth',           type: 'number',                                            default: '1',         description: 'Maximum nesting depth for groups in DataTable. Defaults to 1 (one level of group nesting).' },
            { name: 'advancedFilterOperatorRegistry',   type: 'OperatorRegistry',                                  default: 'default',   description: 'Custom operator registry for the embedded filter. Falls back to built-in 26 operators if omitted.' },
            { name: 'advancedFilterLabels',             type: 'Partial<AdvancedFilterLabels>',                      default: '—',         description: 'Label overrides for the embedded filter panel (trigger title, buttons, tabs).' },
            { name: 'advancedFilterQueryAdapter',       type: 'QueryAdapter',                                      default: '—',         description: 'Query adapter for server-side serialization. Serialized result is passed as second argument to onAdvancedFilterChange.' },
            { name: 'advancedFilterShowTextQuery',      type: 'boolean',                                            default: 'false',     description: 'Show the Visual Builder / Text Query tabs in the embedded filter. Defaults to false in DataTable.' },
            { name: 'advancedFilterShowQueryPreview',   type: 'boolean',                                            default: 'false',     description: 'Show the read-only DQL query preview pane in the embedded filter. Defaults to false in DataTable.' },
            { name: 'advancedFilterPendingRow',         type: 'boolean',                                            default: 'false',     description: 'Show persistent pending condition row in embedded filter (explicit mode only; immediate mode always shows it).' },
            { name: 'advancedFilterCustomValueEditors', type: 'CustomValueEditorMap',                              default: '—',         description: 'Custom value editor components for the embedded filter, keyed by field name or type prefix.' },
          ]}
        />

        <PropsTable
          title="General DataTable Server & Query Props"
          props={[
            { name: 'manualFiltering', type: 'boolean', default: 'false', description: 'When true, skips client-side filtering and expects pre-filtered data from your backend API. Use with onAdvancedFilterChange.' },
            { name: 'isFetching',      type: 'boolean', default: 'false', description: 'Shows loading spinner / overlay while server-side query or pagination request is in flight.' },
          ]}
        />
      </div>

      {/* ─── Continue Exploring (Companion Navigation) ─── */}
      <div className="space-y-3 pt-6 border-t border-[var(--border)]">
        <h3 className="text-label font-semibold text-[var(--foreground)]">Continue Exploring</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <a
            href="?demo=filter-ecosystem"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                Filter Ecosystem Hub →
              </span>
              <Badge variant="outline" size="sm">Architecture</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Complete architecture, four-tier filtering pipeline, and query adapter integration.
            </p>
          </a>

          <a
            href="?demo=data-table-advanced"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                DataTable REST API Integration →
              </span>
              <Badge variant="outline" size="sm">Server Recipe</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Full server-side pagination, sorting, search and request lifecycle with AbortController and error recovery.
            </p>
          </a>

          <a
            href="?demo=data-table-search"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                DataTable Search &amp; Filtering →
              </span>
              <Badge variant="outline" size="sm">Operational</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Global Search, debounce, highlighting and Quick Filter integration for operational tables.
            </p>
          </a>
        </div>
      </div>
    </ComponentPage>
  );
}
