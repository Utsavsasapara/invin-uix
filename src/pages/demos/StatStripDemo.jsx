import { useMemo, useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { StatStrip, MetricSummaryStrip } from 'invin-uix/ui/stat-strip';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { ShieldWarning, Bug, CheckCircle, Clock, Archive } from 'invin-uix/ui/icons';

const ITEMS_DATA = [
  { id: 'ISS-101', title: 'Expired TLS certificate', status: 'critical', owner: 'Platform Team', age: '2h ago' },
  { id: 'ISS-102', title: 'Elevated API error rate', status: 'open', owner: 'Core API', age: '5h ago' },
  { id: 'ISS-103', title: 'Backup verification passed', status: 'resolved', owner: 'Infra Ops', age: '1d ago' },
  { id: 'ISS-104', title: 'Deprecated webhook endpoint', status: 'open', owner: 'Integrations', age: '2d ago' },
  { id: 'ISS-105', title: 'Quarterly access review done', status: 'resolved', owner: 'Identity Team', age: '4d ago' },
];

const STATUS_BADGE = {
  critical: { label: 'Critical', variant: 'destructive' },
  open: { label: 'Open', variant: 'warning' },
  resolved: { label: 'Resolved', variant: 'success' },
};

const kpiItems = [
  { id: 'all', label: 'Total', value: '5', sublabel: 'last 7 days', icon: <Clock size={14} weight="bold" />, dot: true, tooltip: 'All tracked items in the current window' },
  { id: 'open', label: 'Open', value: '2', sublabel: 'needs triage', tone: 'warning', icon: <Bug size={14} weight="bold" />, dot: true },
  { id: 'resolved', label: 'Resolved', value: '2', sublabel: 'closed cleanly', tone: 'success', icon: <CheckCircle size={14} weight="bold" />, dot: true },
  { id: 'critical', label: 'Critical', value: '1', sublabel: 'SLA active', tone: 'destructive', icon: <ShieldWarning size={14} weight="bold" />, dot: true },
  { id: 'archived', label: 'Archived', value: '0', sublabel: 'disabled segment', icon: <Archive size={14} weight="bold" />, disabled: true },
];

export default function StatStripDemo() {
  const [filter, setFilter] = useState(null);
  const [activeMetric, setActiveMetric] = useState('alerts');

  const visibleRows = useMemo(() => {
    if (!filter || filter === 'all') return ITEMS_DATA;
    return ITEMS_DATA.filter((row) => row.status === filter);
  }, [filter]);

  return (
    <ComponentPage
      name="Stat Strip"
      description="Unified 1px-divided horizontal KPI summary bar with built-in bordered surface, optional filter mode, and optional collapsible header. Reach for KpiCard when you want standalone boxed metric cards with footers or trends; use StatStrip when related totals belong in one compact bar above a table or list."
      importCode={`import { StatStrip, MetricSummaryStrip } from 'invin-uix/ui/stat-strip';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Toggle filter mode, compact density, loading skeletons, bordered chrome, and collapsible wrapper."
        controls={[
          { name: 'asFilter', type: 'boolean', label: 'Filter mode', default: true },
          { name: 'allowDeselect', type: 'boolean', label: 'Allow deselect', default: true },
          { name: 'compact', type: 'boolean', label: 'Compact', default: false },
          { name: 'bordered', type: 'boolean', label: 'Bordered', default: true },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-3xl">
            <StatStrip
              items={kpiItems.slice(0, 4)}
              compact={props.compact}
              bordered={props.bordered}
              loading={props.loading}
              allowDeselect={props.allowDeselect}
              {...(props.asFilter ? { value: filter, onValueChange: setFilter } : {})}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Real-World Filter Mode Driving a Table ────────────── */}
      <PlaygroundSection
        title="Filter Mode Driving a Live Table (Odd Count, Disabled Segment & Tooltips)"
        description="Click any active segment (Total / Open / Resolved / Critical) to filter the table below; click again to clear. Includes sublabels, status dots, tooltip on Total, a disabled segment, and responsive 2-column stacking where the 5th item spans cleanly at 375px."
        code={`const [filter, setFilter] = useState(null);
const visibleRows = filter && filter !== 'all'
  ? rows.filter((r) => r.status === filter)
  : rows;

<StatStrip
  items={kpiItems}
  value={filter}
  onValueChange={setFilter}
  allowDeselect
/>
<Table>{/* render visibleRows */}</Table>`}
      >
        <div className="w-full max-w-3xl space-y-3">
          <StatStrip
            items={kpiItems}
            value={filter}
            onValueChange={setFilter}
            allowDeselect
          />
          <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-[length:var(--text-caption)]">{row.id}</TableCell>
                    <TableCell className="font-[var(--font-weight-medium)]">{row.title}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[row.status].variant} size="sm">
                        {STATUS_BADGE[row.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[var(--muted-foreground)]">{row.owner}</TableCell>
                    <TableCell className="text-[var(--muted-foreground)] tabular-nums">{row.age}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Collapsible Band ──────────────────────────────────── */}
      <PlaygroundSection
        title="Collapsible Summary Header"
        description="Set collapsible to tuck KPI segments behind a Show/Hide toggle while keeping a concise headline count visible (or omit summary to use the automatic item-count fallback)."
        code={`<StatStrip
  items={items}
  collapsible
  defaultOpen={false}
  summary="2 open · 1 critical"
  labels={{ show: 'Show summary', hide: 'Hide summary' }}
/>`}
      >
        <div className="w-full max-w-3xl">
          <StatStrip
            items={kpiItems.slice(0, 4)}
            collapsible
            defaultOpen={false}
            summary={<span><strong>2 open</strong> · 1 critical</span>}
            labels={{ show: 'Show summary', hide: 'Hide summary' }}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── MetricSummaryStrip ────────────────────────────────── */}
      <PlaygroundSection
        title="MetricSummaryStrip — Inline Header Chips with Decoupled Arrow Direction"
        description="Lives beside StatStrip for compact chart/card headers. Use deltaDirection independently from deltaTone — for example, Alerts down 92% uses a downward arrow with a green positive tone."
        code={`import { MetricSummaryStrip } from 'invin-uix/ui/stat-strip';
import { Badge } from 'invin-uix/ui/badge';

<MetricSummaryStrip
  items={[
    {
      id: 'alerts',
      label: 'Alerts',
      value: '55',
      badge: <Badge variant="destructive" size="sm">Crit</Badge>,
      delta: '92%',
      deltaTone: 'positive',
      deltaDirection: 'down',
      active: activeMetric === 'alerts',
      onClick: () => setActiveMetric('alerts'),
    },
    {
      id: 'latency',
      label: 'Latency',
      value: '184ms',
      delta: '18%',
      deltaTone: 'negative',
      deltaDirection: 'up',
      active: activeMetric === 'latency',
      onClick: () => setActiveMetric('latency'),
    },
    { id: 'uptime', label: 'Uptime', value: '99.98%', deltaTone: 'neutral' },
  ]}
/>`}
      >
        <div className="w-full max-w-3xl space-y-2">
          <MetricSummaryStrip
            items={[
              {
                id: 'alerts',
                label: 'Alerts',
                value: '55',
                badge: <Badge variant="destructive" size="sm">Crit</Badge>,
                delta: '92%',
                deltaTone: 'positive',
                deltaDirection: 'down',
                active: activeMetric === 'alerts',
                onClick: () => setActiveMetric('alerts'),
              },
              {
                id: 'latency',
                label: 'Latency',
                value: '184ms',
                delta: '18%',
                deltaTone: 'negative',
                deltaDirection: 'up',
                active: activeMetric === 'latency',
                onClick: () => setActiveMetric('latency'),
              },
              { id: 'uptime', label: 'Uptime', value: '99.98%', deltaTone: 'neutral' },
            ]}
          />
          <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
            Active series: <code className="rounded bg-[var(--secondary)] px-1 py-0.5 font-mono">{activeMetric}</code>
          </p>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="StatStrip Props"
        props={[
          { name: 'items', type: 'StatStripItem[]', default: '—', description: '{ id, label, value, sublabel?, icon?, tone?, dot?, disabled?, tooltip?, href? }', required: true },
          { name: 'value / defaultValue / onValueChange', type: 'string | null', default: '—', description: 'Enables interactive filter mode when any is set' },
          { name: 'allowDeselect', type: 'boolean', default: 'true', description: 'Clicking the active segment clears selection' },
          { name: 'bordered', type: 'boolean', default: 'true', description: 'Renders the outer rounded border container' },
          { name: 'collapsible / open / defaultOpen / onOpenChange', type: '—', default: 'false / — / true / —', description: 'Wraps the strip in a collapsible header band' },
          { name: 'summary', type: 'ReactNode', default: 'count fallback', description: 'Headline summary shown beside the collapse toggle' },
          { name: 'labels', type: '{ show?, hide? }', default: '—', description: 'Overrides for toggle button labels' },
          { name: 'compact', type: 'boolean', default: 'false', description: 'Tighter spacing for dense toolbars' },
          { name: 'loading / loadingCount', type: 'boolean / number', default: 'false / 4', description: 'Skeleton segments' },
        ]}
      />

      <PropsTable
        title="MetricSummaryStrip Props"
        props={[
          { name: 'items', type: 'MetricSummaryStripItem[]', default: '—', description: '{ id, label, value, badge?, delta?, deltaTone?, deltaDirection?, active?, onClick? }', required: true },
        ]}
      />
    </ComponentPage>
  );
}
