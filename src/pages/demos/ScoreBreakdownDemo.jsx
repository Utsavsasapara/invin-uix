import { useMemo, useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { ScoreBreakdown } from 'invin-uix/ui/score-breakdown';
import { DataTable } from 'invin-uix/ui/data-table';
import { Checkbox } from 'invin-uix/ui/checkbox';
import { StatusBadge } from 'invin-uix/ui/badge';

// ═══════════════════════════════════════════════════════════════════════════════
// USE CASE 1 — Multi-row expandable table (rowKey="id", expandedRowRender)
// ═══════════════════════════════════════════════════════════════════════════════

const STATUS_TONE = { 'High Risk': 'error', 'Low Risk': 'ok', 'Not Assessed': 'idle' };

const RISK_ROWS = [
  { id: 'alex-rivera', name: 'Alex Rivera', role: 'Service Owner', status: 'High Risk', scoreText: '83 / 100' },
  { id: 'samira-chen', name: 'Samira Chen', role: 'Platform Engineer', status: 'Low Risk', scoreText: '12 / 100' },
  { id: 'morgan-lee', name: 'Morgan Lee', role: 'New Hire', status: 'Not Assessed', scoreText: '—' },
];

const RISK_DETAILS = {
  'alex-rivera': {
    entries: [
      {
        id: 'q4',
        label: 'Q4 2026 assessment',
        subtitle: 'Dec 22, 2026 · weight 100%',
        score: 85,
        factors: [
          { label: 'Response delay', delta: '+15', tone: 'warning' },
          { label: 'Missing MFA', delta: '+40', tone: 'error' },
          { label: 'Public endpoint', delta: '+30', tone: 'error' },
        ],
      },
      {
        id: 'q3',
        label: 'Q3 2026 baseline',
        subtitle: 'Sep 15, 2026 · weight 100%',
        score: 50,
        factors: [
          { label: 'Response delay', delta: '+10', tone: 'warning' },
          { label: 'Missing MFA', delta: '+40', tone: 'error' },
        ],
      },
    ],
    summaryLines: [{ label: 'Weighted average', description: '2 assessments', value: '67.5' }],
    adjustments: [{ label: 'Repeat finding across quarters', value: '+15', tone: 'error' }],
    total: { label: 'Final score', value: 83, max: 100, badge: 'High Risk', tone: 'error' },
  },
  'samira-chen': {
    entries: [
      {
        id: 'q4',
        label: 'Q4 2026 assessment',
        subtitle: 'Dec 20, 2026 · weight 100%',
        score: 10,
        factors: [
          { label: 'MFA enforced', delta: '-5', tone: 'ok' },
          { label: 'Fast response (<1h)', delta: '-3', tone: 'ok' },
        ],
      },
      {
        id: 'q3',
        label: 'Q3 2026 baseline',
        subtitle: 'Sep 12, 2026 · weight 100%',
        score: 14,
        factors: [{ label: 'MFA enforced', delta: '-5', tone: 'ok' }],
      },
    ],
    summaryLines: [{ label: 'Weighted average', description: '2 assessments', value: '12' }],
    total: { label: 'Final score', value: 12, max: 100, badge: 'Low Risk', tone: 'ok' },
  },
  'morgan-lee': {
    entries: [],
    emptyMessage: 'No assessments recorded yet — Morgan Lee joined the roster on Dec 20, 2026.',
  },
};

const riskColumns = [
  { id: 'name', header: 'Person', accessor: 'name', sortable: true },
  { id: 'role', header: 'Role', accessor: 'role' },
  {
    id: 'status',
    header: 'Risk status',
    accessor: 'status',
    cell: ({ row }) => <StatusBadge status={STATUS_TONE[row.status]} text={row.status} />,
  },
  { id: 'score', header: 'Score', accessor: 'scoreText', align: 'right' },
];

const RISK_TABLE_CODE = `import { DataTable } from 'invin-uix/ui/data-table';
import { ScoreBreakdown } from 'invin-uix/ui/score-breakdown';
import { StatusBadge } from 'invin-uix/ui/badge';

const STATUS_TONE = { 'High Risk': 'error', 'Low Risk': 'ok', 'Not Assessed': 'idle' };

const rows = [
  { id: 'alex-rivera', name: 'Alex Rivera', role: 'Service Owner', status: 'High Risk', scoreText: '83 / 100' },
  { id: 'samira-chen', name: 'Samira Chen', role: 'Platform Engineer', status: 'Low Risk', scoreText: '12 / 100' },
  { id: 'morgan-lee', name: 'Morgan Lee', role: 'New Hire', status: 'Not Assessed', scoreText: '—' },
];

// Per-row ScoreBreakdown props, keyed by rowKey — Morgan Lee has no entries yet
const details = {
  'alex-rivera': {
    entries: [
      { id: 'q4', label: 'Q4 2026 assessment', subtitle: 'Dec 22, 2026 · weight 100%', score: 85, factors: [
        { label: 'Response delay', delta: '+15', tone: 'warning' },
        { label: 'Missing MFA', delta: '+40', tone: 'error' },
        { label: 'Public endpoint', delta: '+30', tone: 'error' },
      ] },
      { id: 'q3', label: 'Q3 2026 baseline', subtitle: 'Sep 15, 2026 · weight 100%', score: 50, factors: [
        { label: 'Response delay', delta: '+10', tone: 'warning' },
        { label: 'Missing MFA', delta: '+40', tone: 'error' },
      ] },
    ],
    summaryLines: [{ label: 'Weighted average', description: '2 assessments', value: '67.5' }],
    adjustments: [{ label: 'Repeat finding across quarters', value: '+15', tone: 'error' }],
    total: { label: 'Final score', value: 83, max: 100, badge: 'High Risk', tone: 'error' },
  },
  'samira-chen': {
    entries: [
      { id: 'q4', label: 'Q4 2026 assessment', subtitle: 'Dec 20, 2026 · weight 100%', score: 10, factors: [
        { label: 'MFA enforced', delta: '-5', tone: 'ok' },
        { label: 'Fast response (<1h)', delta: '-3', tone: 'ok' },
      ] },
      { id: 'q3', label: 'Q3 2026 baseline', subtitle: 'Sep 12, 2026 · weight 100%', score: 14, factors: [
        { label: 'MFA enforced', delta: '-5', tone: 'ok' },
      ] },
    ],
    summaryLines: [{ label: 'Weighted average', description: '2 assessments', value: '12' }],
    total: { label: 'Final score', value: 12, max: 100, badge: 'Low Risk', tone: 'ok' },
  },
  'morgan-lee': {
    entries: [],
    emptyMessage: 'No assessments recorded yet — Morgan Lee joined the roster on Dec 20, 2026.',
  },
};

const columns = [
  { id: 'name', header: 'Person', accessor: 'name', sortable: true },
  { id: 'role', header: 'Role', accessor: 'role' },
  {
    id: 'status',
    header: 'Risk status',
    accessor: 'status',
    cell: ({ row }) => <StatusBadge status={STATUS_TONE[row.status]} text={row.status} />,
  },
  { id: 'score', header: 'Score', accessor: 'scoreText', align: 'right' }, // mirrors the expanded total
];

<DataTable
  columns={columns}
  data={rows}
  rowKey="id"
  expandable
  expandMultiple                       // more than one row can be open at once
  defaultExpandedKeys={['alex-rivera']} // uncontrolled — opens Alex Rivera on first render
  paginated={false}                    // only 3 rows — pagination controls would be noise here
  expandedRowRender={(row) => <ScoreBreakdown {...details[row.id]} />}
/>`;

function RiskTableExample() {
  return (
    <DataTable
      columns={riskColumns}
      data={RISK_ROWS}
      rowKey="id"
      expandable
      expandMultiple
      defaultExpandedKeys={['alex-rivera']}
      paginated={false}
      expandedRowRender={(row) => <ScoreBreakdown {...RISK_DETAILS[row.id]} />}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// USE CASE 2 — SLA / Performance score (compact mode, bonuses + minor penalties)
// ═══════════════════════════════════════════════════════════════════════════════

const SLA_CODE = `import { ScoreBreakdown } from 'invin-uix/ui/score-breakdown';

<ScoreBreakdown
  compact
  labels={{ entriesTitle: 'SLA checks', summaryTitle: 'Base score', adjustmentsTitle: 'Adjustments' }}
  entries={[
    {
      id: 'sla-uptime',
      label: 'Uptime window',
      subtitle: 'Nov 2026 · target 99.9%',
      score: 98,
      factors: [
        { label: 'Zero unplanned outages', delta: '+5', tone: 'ok' },
        { label: 'One brief degraded window', delta: '-2', tone: 'warning' },
      ],
    },
    {
      id: 'sla-response',
      label: 'Incident response time',
      subtitle: 'Nov 2026 · target < 30 min',
      score: 96,
      factors: [{ label: 'Median response 18 min', delta: '+4', tone: 'ok' }],
    },
  ]}
  summaryLines={[{ label: 'Weighted average', description: '2 SLA checks', value: 97 }]}
  adjustments={[
    { label: 'Zero critical escalations this cycle', value: '+3', tone: 'ok' },
    { label: 'Postmortem filed 2 days late', value: '-1', tone: 'warning' },
  ]}
  total={{ label: 'SLA index', value: 99, max: 100, badge: 'On Target', tone: 'ok' }}
/>`;

function SlaScoreExample() {
  return (
    <ScoreBreakdown
      compact
      labels={{ entriesTitle: 'SLA checks', summaryTitle: 'Base score', adjustmentsTitle: 'Adjustments' }}
      entries={[
        {
          id: 'sla-uptime',
          label: 'Uptime window',
          subtitle: 'Nov 2026 · target 99.9%',
          score: 98,
          factors: [
            { label: 'Zero unplanned outages', delta: '+5', tone: 'ok' },
            { label: 'One brief degraded window', delta: '-2', tone: 'warning' },
          ],
        },
        {
          id: 'sla-response',
          label: 'Incident response time',
          subtitle: 'Nov 2026 · target < 30 min',
          score: 96,
          factors: [{ label: 'Median response 18 min', delta: '+4', tone: 'ok' }],
        },
      ]}
      summaryLines={[{ label: 'Weighted average', description: '2 SLA checks', value: 97 }]}
      adjustments={[
        { label: 'Zero critical escalations this cycle', value: '+3', tone: 'ok' },
        { label: 'Postmortem filed 2 days late', value: '-1', tone: 'warning' },
      ]}
      total={{ label: 'SLA index', value: 99, max: 100, badge: 'On Target', tone: 'ok' }}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// USE CASE 3 — Interactive score simulator (Checkbox factors -> live recompute)
// ═══════════════════════════════════════════════════════════════════════════════

const SIM_FACTORS = [
  { id: 'mfa', label: 'Missing MFA on critical path', delta: 40, tone: 'error', defaultOn: true },
  { id: 'public-endpoint', label: 'Publicly exposed endpoint', delta: 30, tone: 'error', defaultOn: true },
  { id: 'response-delay', label: 'Slow incident response (> 4h)', delta: 15, tone: 'warning', defaultOn: true },
  { id: 'patch-lag', label: 'Patch lag > 30 days', delta: 10, tone: 'warning', defaultOn: false },
  { id: 'training', label: 'Security training overdue', delta: 5, tone: 'info', defaultOn: false },
];

const SIMULATOR_CODE = `import { useMemo, useState } from 'react';
import { Checkbox } from 'invin-uix/ui/checkbox';
import { ScoreBreakdown } from 'invin-uix/ui/score-breakdown';

const FACTORS = [
  { id: 'mfa', label: 'Missing MFA on critical path', delta: 40, tone: 'error', defaultOn: true },
  { id: 'public-endpoint', label: 'Publicly exposed endpoint', delta: 30, tone: 'error', defaultOn: true },
  { id: 'response-delay', label: 'Slow incident response (> 4h)', delta: 15, tone: 'warning', defaultOn: true },
  { id: 'patch-lag', label: 'Patch lag > 30 days', delta: 10, tone: 'warning', defaultOn: false },
  { id: 'training', label: 'Security training overdue', delta: 5, tone: 'info', defaultOn: false },
];

function ScoreSimulator() {
  const [checked, setChecked] = useState(() =>
    Object.fromEntries(FACTORS.map((f) => [f.id, f.defaultOn]))
  );

  const active = useMemo(() => FACTORS.filter((f) => checked[f.id]), [checked]);

  // Base average recomputes from only the checked factors
  const baseAverage = useMemo(() => {
    if (active.length === 0) return 0;
    const sum = active.reduce((total, f) => total + f.delta, 0);
    return Math.round((sum / active.length) * 10) / 10;
  }, [active]);

  // Repeat-adjustment fires once 2+ high-severity (error-tone) factors are selected together
  const repeatCount = active.filter((f) => f.tone === 'error').length;
  const repeatAdjustment = repeatCount >= 2 ? 15 : 0;

  const finalScore = Math.min(100, Math.round(baseAverage) + repeatAdjustment);
  const badge = finalScore >= 70 ? 'High Risk' : finalScore >= 40 ? 'Elevated Risk' : 'Low Risk';
  const tone = finalScore >= 70 ? 'error' : finalScore >= 40 ? 'warning' : 'ok';

  return (
    <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
      <div className="space-y-2">
        {FACTORS.map((f) => (
          <label key={f.id} className="flex items-center gap-2 text-[13px] text-[var(--foreground)]">
            <Checkbox
              checked={checked[f.id]}
              onCheckedChange={(value) => setChecked((prev) => ({ ...prev, [f.id]: value === true }))}
            />
            {f.label}
          </label>
        ))}
      </div>

      <ScoreBreakdown
        labels={{ entriesTitle: 'Selected factors', summaryTitle: 'Base score', adjustmentsTitle: 'Adjustments' }}
        entries={[
          {
            id: 'live',
            label: 'Active risk factors',
            subtitle: \`\${active.length} of \${FACTORS.length} selected\`,
            score: active.length,
            factors: active.map((f) => ({ label: f.label, delta: \`+\${f.delta}\`, tone: f.tone })),
          },
        ]}
        summaryLines={[{ label: 'Base average', description: \`\${active.length} factors\`, value: baseAverage }]}
        adjustments={[
          repeatAdjustment > 0
            ? { label: 'Repeat finding across categories', value: \`+\${repeatAdjustment}\`, tone: 'error' }
            : { label: 'No repeat findings', value: '+0', tone: 'ok' },
        ]}
        total={{ label: 'Final score', value: finalScore, max: 100, badge, tone }}
      />
    </div>
  );
}`;

function ScoreSimulatorExample() {
  const [checked, setChecked] = useState(() =>
    Object.fromEntries(SIM_FACTORS.map((f) => [f.id, f.defaultOn]))
  );

  const active = useMemo(() => SIM_FACTORS.filter((f) => checked[f.id]), [checked]);

  const baseAverage = useMemo(() => {
    if (active.length === 0) return 0;
    const sum = active.reduce((total, f) => total + f.delta, 0);
    return Math.round((sum / active.length) * 10) / 10;
  }, [active]);

  const repeatCount = active.filter((f) => f.tone === 'error').length;
  const repeatAdjustment = repeatCount >= 2 ? 15 : 0;

  const finalScore = Math.min(100, Math.round(baseAverage) + repeatAdjustment);
  const badge = finalScore >= 70 ? 'High Risk' : finalScore >= 40 ? 'Elevated Risk' : 'Low Risk';
  const tone = finalScore >= 70 ? 'error' : finalScore >= 40 ? 'warning' : 'ok';

  return (
    <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
      <div className="space-y-2">
        {SIM_FACTORS.map((f) => (
          <label key={f.id} className="flex items-center gap-2 text-[13px] text-[var(--foreground)]">
            <Checkbox
              checked={checked[f.id]}
              onCheckedChange={(value) => setChecked((prev) => ({ ...prev, [f.id]: value === true }))}
            />
            {f.label}
          </label>
        ))}
      </div>

      <ScoreBreakdown
        labels={{ entriesTitle: 'Selected factors', summaryTitle: 'Base score', adjustmentsTitle: 'Adjustments' }}
        entries={[
          {
            id: 'live',
            label: 'Active risk factors',
            subtitle: `${active.length} of ${SIM_FACTORS.length} selected`,
            score: active.length,
            factors: active.map((f) => ({ label: f.label, delta: `+${f.delta}`, tone: f.tone })),
          },
        ]}
        summaryLines={[{ label: 'Base average', description: `${active.length} factors`, value: baseAverage }]}
        adjustments={[
          repeatAdjustment > 0
            ? { label: 'Repeat finding across categories', value: `+${repeatAdjustment}`, tone: 'error' }
            : { label: 'No repeat findings', value: '+0', tone: 'ok' },
        ]}
        total={{ label: 'Final score', value: finalScore, max: 100, badge, tone }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════

export default function ScoreBreakdownDemo() {
  return (
    <ComponentPage
      name="Score Breakdown"
      description="Structured ledger explaining how a computed score, risk rating, SLA index, or compliance grade adds up across contributing events, factor chips, base averages, and adjustments."
      importCode={`import { ScoreBreakdown } from 'invin-uix/ui/score-breakdown';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Multi-row expandable table"
        description="Drop ScoreBreakdown straight into DataTable's expandedRowRender to show a full score ledger per row — useful for risk rosters, SLA dashboards, or compliance tracking tables. Expand a row to see how its score is built from contributing assessments; a person with no assessments yet (Morgan Lee) falls back to the built-in emptyMessage instead of an empty ledger."
        code={RISK_TABLE_CODE}
      >
        <RiskTableExample />
      </PlaygroundSection>

      <PlaygroundSection
        title="SLA / performance score (compact)"
        description="compact tightens row padding for dense dashboards. adjustments can mix positive bonuses (zero escalations) with minor penalties (a late postmortem) feeding into one overall ok-tone total — reach for this on an SLA index or performance-score card."
        code={SLA_CODE}
      >
        <SlaScoreExample />
      </PlaygroundSection>

      <PlaygroundSection
        title="Interactive score simulator"
        description="Toggle factors on and off to see how a risk score is actually built: the base average, a conditional repeat-adjustment line, and the final score all recompute live from the checked factors via useState/useMemo — useful for explaining a scoring model to stakeholders or QA-ing the formula itself."
        code={SIMULATOR_CODE}
      >
        <ScoreSimulatorExample />
      </PlaygroundSection>

      <PropsTable
        props={[
          { name: 'entries', type: 'ScoreBreakdownEntry[]', default: '—', description: 'Itemized events/rules with factor chips and scores', required: true },
          { name: 'summaryLines', type: 'ScoreBreakdownSummary[]', default: '—', description: 'Base/intermediate calculation rows' },
          { name: 'adjustments', type: 'ScoreBreakdownSummary[]', default: '—', description: 'Bonus or penalty lines' },
          { name: 'total', type: 'ScoreBreakdownTotal', default: '—', description: 'Highlighted final score with optional max & badge' },
          { name: 'labels', type: 'Partial<ScoreBreakdownLabels>', default: "{ entriesTitle: 'Score breakdown', summaryTitle: 'Base score', adjustmentsTitle: 'Adjustments' }", description: 'Overrides for the entries/summary/adjustments section headings' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No contributing entries recorded.'", description: 'Shown instead of the entries list when entries is empty' },
          { name: 'compact', type: 'boolean', default: 'false', description: 'Tighter row padding for dense layouts' },
        ]}
      />
    </ComponentPage>
  );
}
