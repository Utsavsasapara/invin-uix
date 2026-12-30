import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { StatList, StatListItem } from 'invin-uix/ui/stat-list';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Progress } from 'invin-uix/ui/progress';
import { Separator } from 'invin-uix/ui/separator';
import { Toaster, toast } from 'invin-uix/ui/toast';
import { Buildings, Users, ShieldCheck } from 'invin-uix/ui/icons';

const topCountriesItems = [
  { id: 'us', label: 'United States', value: '42%' },
  { id: 'in', label: 'India', value: '18%' },
  { id: 'de', label: 'Germany', value: '11%' },
  { id: 'gb', label: 'United Kingdom', value: '9%' },
];

const grcOverviewItems = [
  {
    id: 'policy',
    label: 'Policy Governance Status',
    description: 'Seamless policy journey from creation to approval',
    meta: 'Draft: 1 · Under Review: 0 · Pending Approval: 0',
    value: 1,
    unit: 'Documents',
    tone: 'warning',
    tooltip: 'Tracks published policies alongside documents awaiting review or sign-off.',
  },
  {
    id: 'mitigation',
    label: 'Risk Mitigation Time',
    description: 'Weighted average across severities',
    meta: 'Critical: 40 · High: 4 · Medium: 4 · Low: 0',
    value: 30,
    unit: 'days',
    tone: 'destructive',
    tooltip: 'Average number of days to close open risks weighted by severity score.',
  },
  {
    id: 'compliance',
    label: 'Compliance Score',
    description: 'Average of all enrolled frameworks',
    meta: 'Frameworks: 14 · Passed: 80 · Pending: 3,338 · Total: 3,418',
    value: '2.5',
    unit: '%',
    tone: 'success',
  },
];

export default function StatListDemo() {
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [metricsFailed, setMetricsFailed] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    setTimeout(() => {
      setMetricsFailed(false);
      setRetrying(false);
    }, 600);
  };

  return (
    <ComponentPage
      name="Stat List"
      description="Stacked metric summary rows for dashboard overview cards, SLA breakdowns, and risk summaries. Supports both a data-driven items array and composable StatListItem children, info tooltips, semantic value tones, units, interactive rows, and loading skeletons. Use StatList for ranked or trending metrics with tones, badges, and click-through rows — reach for KeyValue instead for a static label/value field grid (e.g. a record detail panel)."
      importCode={`import { StatList, StatListItem } from 'invin-uix/ui/stat-list';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <Toaster position="top-right" />

      <InteractiveDemo
        title="Interactive Playground"
        description="Preview density variants, card wrapper mode, and loading skeleton states."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'divided', label: 'Divided' },
              { value: 'compact', label: 'Compact' },
            ],
          },
          { name: 'card', type: 'boolean', label: 'Card wrapper', default: true },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
          { name: 'showError', type: 'boolean', label: 'Error state', default: false },
          { name: 'showEmpty', type: 'boolean', label: 'Empty state', default: false },
        ]}
      >
        {(props, updateProp) => (
          <div className="w-full max-w-xl">
            <StatList
              card={props.card}
              variant={props.variant}
              loading={props.loading}
              loadingRows={3}
              error={props.showError ? 'Unable to load governance metrics.' : undefined}
              onRetry={() => {
                toast({ title: 'Retrying…', description: 'Re-fetching governance metrics.', variant: 'info' });
                updateProp('showError', false);
              }}
              emptyMessage="No governance metrics recorded yet."
              title="GRC Overview"
              tooltip="Summary across policy, risk, and compliance modules."
              description="Policy governance, risk mitigation, and compliance at a glance"
              items={props.showEmpty ? [] : grcOverviewItems}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Data-Driven Overview Card"
        description="Use the items prop for concise dashboard metric summaries with tooltips, breakdown metadata, units, and semantic value tones."
        code={`import { StatList } from 'invin-uix/ui/stat-list';

const items = [
  {
    id: 'policy',
    label: 'Policy Governance Status',
    description: 'Policy journey from creation to approval',
    meta: 'Draft: 1 · Under Review: 0 · Pending Approval: 0',
    value: 1,
    unit: 'Documents',
    tone: 'warning',
    tooltip: 'Tracks published policies alongside pending reviews.',
  },
  {
    id: 'mitigation',
    label: 'Risk Mitigation Time',
    description: 'Weighted average across severities',
    meta: 'Critical: 40 · High: 4 · Medium: 4 · Low: 0',
    value: 30,
    unit: 'days',
    tone: 'destructive',
  },
  {
    id: 'compliance',
    label: 'Compliance Score',
    description: 'Average of all enrolled frameworks',
    meta: 'Frameworks: 14 · Passed: 80 · Pending: 3,338',
    value: '2.5',
    unit: '%',
    tone: 'success',
  },
];

<StatList
  card
  title="GRC Overview"
  description="Policy governance, risk mitigation, and compliance at a glance"
  items={items}
/>`}
      >
        <div className="w-full max-w-xl">
          <StatList
            card
            title="GRC Overview"
            description="Policy governance, risk mitigation, and compliance at a glance"
            items={grcOverviewItems}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Composable Interactive Rows"
        description="Use StatListItem children directly when embedding badges, inline progress bars, or click-to-drill-down handlers."
        code={`import { StatList, StatListItem } from 'invin-uix/ui/stat-list';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Progress } from 'invin-uix/ui/progress';

<StatList
  card
  variant="divided"
  title="Top Critical Risks"
  headerAction={<Button variant="ghost" size="sm">View all</Button>}
>
  <StatListItem
    variant="divided"
    label="Malware & Ransomware Exposure"
    description="Vulnerability Technique Management"
    badge={<Badge variant="destructive" size="sm">Critical</Badge>}
    value={20}
    unit="score"
    tone="destructive"
    onClick={() => select('R-01')}
  />
  <StatListItem
    variant="divided"
    label="CIS Controls v8.1"
    description="38 of 306 controls passing"
    value="12%"
    tone="accent"
    trailing={<Progress value={12} size="sm" className="w-24" />}
  />
  <StatListItem
    variant="divided"
    label="Full Compliance Report"
    description="Opens the latest PDF export in a new tab"
    value="→"
    href="/reports/compliance-latest.pdf"
    target="_blank"
  />
</StatList>`}
      >
        <div className="w-full max-w-xl space-y-2">
          <StatList
            card
            variant="divided"
            title="Top Critical Risks"
            headerAction={<Button variant="ghost" size="sm">View all</Button>}
          >
            <StatListItem
              variant="divided"
              label="Malware & Ransomware Exposure"
              description="Vulnerability Technique Management"
              badge={<Badge variant="destructive" size="sm">Critical</Badge>}
              value={20}
              unit="score"
              tone="destructive"
              onClick={() => setSelectedMetric('Malware & Ransomware Exposure (score 20)')}
            />
            <StatListItem
              variant="divided"
              label="Unclassified Customer PII"
              description="Access Management"
              badge={<Badge variant="warning" size="sm">High</Badge>}
              value={16}
              unit="score"
              tone="warning"
              onClick={() => setSelectedMetric('Unclassified Customer PII (score 16)')}
            />
            <StatListItem
              variant="divided"
              label="CIS Controls v8.1"
              description="38 of 306 controls passing"
              value="12%"
              tone="accent"
              trailing={<Progress value={12} size="sm" className="w-24" />}
            />
            <StatListItem
              variant="divided"
              label="Full Compliance Report"
              description="Opens the latest PDF export in a new tab"
              value="→"
              href="https://example.com/reports/compliance-latest.pdf"
              target="_blank"
            />
          </StatList>
          {selectedMetric && (
            <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Last clicked: {selectedMetric}
            </p>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Error State & Recovery (onRetry)"
        description="A real failed fetch, not just a visual toggle: onRetry re-runs the request and the error alert clears once it succeeds."
        code={`const [metricsFailed, setMetricsFailed] = useState(true);
const [retrying, setRetrying] = useState(false);

const handleRetry = () => {
  setRetrying(true);
  fetchGovernanceMetrics().then(() => {
    setMetricsFailed(false);
    setRetrying(false);
  });
};

<StatList
  card
  title="GRC Overview"
  description="Policy governance, risk mitigation, and compliance at a glance"
  items={grcOverviewItems}
  error={metricsFailed ? 'Unable to load governance metrics.' : undefined}
  loading={retrying}
  onRetry={handleRetry}
/>`}
      >
        <div className="w-full max-w-xl space-y-2">
          <StatList
            card
            title="GRC Overview"
            description="Policy governance, risk mitigation, and compliance at a glance"
            items={grcOverviewItems}
            error={metricsFailed ? 'Unable to load governance metrics.' : undefined}
            loading={retrying}
            onRetry={handleRetry}
          />
          {!metricsFailed && (
            <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Recovered — data loaded successfully.{' '}
              <button
                type="button"
                className="text-[var(--accent)] underline underline-offset-2"
                onClick={() => setMetricsFailed(true)}
              >
                Simulate failure again
              </button>
            </p>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Leading Icon, Chevron & Footer"
        description="Add icon for a leading glyph per row, showChevron to hint that a row drills into detail, and a card-level footer slot (with a top divider) for a 'View all' link below the rows."
        code={`import { StatList } from 'invin-uix/ui/stat-list';
import { Buildings, Users, ShieldCheck } from 'invin-uix/ui/icons';

const workspaces = [
  {
    id: 'acme',
    icon: <Buildings size={16} weight="bold" />,
    label: 'Acme Corp',
    description: '128 members',
    value: '98%',
    tone: 'success',
    showChevron: true,
    onClick: () => openWorkspace('acme'),
  },
  {
    id: 'globex',
    icon: <Users size={16} weight="bold" />,
    label: 'Globex Inc',
    description: '64 members',
    value: '72%',
    tone: 'warning',
    showChevron: true,
    onClick: () => openWorkspace('globex'),
  },
  {
    id: 'initech',
    icon: <ShieldCheck size={16} weight="bold" />,
    label: 'Initech',
    description: '12 members',
    value: '100%',
    tone: 'success',
    showChevron: true,
    onClick: () => openWorkspace('initech'),
  },
];

<StatList
  card
  title="Workspaces"
  items={workspaces}
  footer={<a href="/workspaces">View all workspaces</a>}
/>`}
      >
        <div className="w-full max-w-xl">
          <StatList
            card
            title="Workspaces"
            items={[
              {
                id: 'acme',
                icon: <Buildings size={16} weight="bold" />,
                label: 'Acme Corp',
                description: '128 members',
                value: '98%',
                tone: 'success',
                showChevron: true,
                onClick: () => toast({ title: 'Opening Acme Corp…', variant: 'info' }),
              },
              {
                id: 'globex',
                icon: <Users size={16} weight="bold" />,
                label: 'Globex Inc',
                description: '64 members',
                value: '72%',
                tone: 'warning',
                showChevron: true,
                onClick: () => toast({ title: 'Opening Globex Inc…', variant: 'info' }),
              },
              {
                id: 'initech',
                icon: <ShieldCheck size={16} weight="bold" />,
                label: 'Initech',
                description: '12 members',
                value: '100%',
                tone: 'success',
                showChevron: true,
                onClick: () => toast({ title: 'Opening Initech…', variant: 'info' }),
              },
            ]}
            footer={
              <a href="#" className="text-[length:var(--text-label)] text-[var(--accent)] underline underline-offset-2">
                View all workspaces
              </a>
            }
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Rank Badges & Row Actions ──────────────────────────── */}
      <PlaygroundSection
        title="Rank Badges & Row Actions"
        description="Set showRank for a leading rank badge (1, 2, 3…), using item.rank when set, else list position — mirrors ProgressBarList's showRank for API consistency across the two ranked-list components. Set per-item actions for a secondary row of controls (e.g. Acknowledge + a link); on interactive rows actions renders as a sibling outside the row's own <a>/<button>, so no interactive element nests inside another."
        code={`import { StatList } from 'invin-uix/ui/stat-list';
import { Button } from 'invin-uix/ui/button';

const topCountries = [
  { id: 'us', label: 'United States', value: '42%' },
  { id: 'in', label: 'India', value: '18%' },
  { id: 'de', label: 'Germany', value: '11%' },
  { id: 'gb', label: 'United Kingdom', value: '9%' },
];

<StatList card title="Top Countries by Traffic" showRank items={topCountries} />

<StatList
  card
  title="Open Incidents"
  items={[
    {
      id: 'incident-42',
      label: 'Checkout service returning 500s',
      value: 'P1',
      tone: 'destructive',
      href: '/incidents/42',
      actions: (
        <>
          <Button size="sm">Acknowledge</Button>
          <a href="/incidents/42/runbook">View runbook</a>
        </>
      ),
    },
  ]}
/>`}
      >
        <div className="w-full max-w-xl space-y-4">
          <StatList card title="Top Countries by Traffic" showRank items={topCountriesItems} />
          <StatList
            card
            title="Open Incidents"
            items={[
              {
                id: 'incident-42',
                label: 'Checkout service returning 500s',
                value: 'P1',
                tone: 'destructive',
                href: '#',
                actions: (
                  <>
                    <Button size="sm" onClick={() => toast({ title: 'Acknowledged', variant: 'success' })}>Acknowledge</Button>
                    <a href="#" className="text-[length:var(--text-caption)] text-[var(--accent)] underline underline-offset-2">View runbook</a>
                  </>
                ),
              },
            ]}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="StatList Props"
        props={[
          { name: 'items', type: 'StatListEntry[]', default: '—', description: 'Structured rows (alternative to StatListItem children).' },
          { name: 'variant', type: "'default' | 'divided' | 'compact'", default: "'default'", description: 'Row layout, spacing, and divider style.' },
          { name: 'card', type: 'boolean', default: 'false', description: 'Wrap the list in a Card container with standard padding.' },
          { name: 'title', type: 'ReactNode', default: '—', description: 'Optional heading above the rows.' },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Optional description beneath the title.' },
          { name: 'headerAction', type: 'ReactNode', default: '—', description: 'Trailing header slot (e.g. View all button).' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Render skeleton placeholder rows while loading.' },
          { name: 'loadingRows', type: 'number', default: '3', description: 'Number of skeleton rows shown when loading.' },
          { name: 'tooltip', type: 'ReactNode', default: '—', description: 'Info icon tooltip displayed beside the header title.' },
          { name: 'error', type: 'ReactNode', default: '—', description: 'Error alert displayed instead of rows when a request fails.' },
          { name: 'onRetry', type: '() => void', default: '—', description: 'Retry action shown inside the error alert.' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No metrics available.'", description: 'Shown when items is an empty array.' },
          { name: 'footer', type: 'ReactNode', default: '—', description: 'Card-level slot below the rows, with a top divider (e.g. a "View all" link).' },
          { name: 'showRank', type: 'boolean', default: 'false', description: 'Show a leading rank badge (1, 2, 3…) on every row, using item.rank when set.' },
        ]}
      />

      <PropsTable
        title="StatListEntry / StatListItem Props"
        props={[
          { name: 'label', type: 'ReactNode', default: '—', description: 'Metric title/label.', required: true },
          { name: 'value', type: 'ReactNode', default: '—', description: 'Primary value displayed on the right.', required: true },
          { name: 'unit', type: 'ReactNode', default: '—', description: 'Unit label rendered below the value (e.g. "days", "%").' },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Short descriptive subtitle below the label.' },
          { name: 'meta', type: 'ReactNode', default: '—', description: 'Secondary breakdown line (e.g. "Draft: 1 · Under Review: 0").' },
          { name: 'tooltip', type: 'ReactNode', default: '—', description: 'Info icon tooltip beside the label.' },
          { name: 'tone', type: "'default' | 'accent' | 'success' | 'warning' | 'destructive' | 'info'", default: "'default'", description: 'Semantic color tone for the value.' },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Badge rendered beside the label.' },
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Leading icon shown before the label.' },
          { name: 'showChevron', type: 'boolean', default: 'false', description: 'Show a trailing chevron for interactive rows (href or onClick).' },
          { name: 'trailing', type: 'ReactNode', default: '—', description: 'Custom content rendered below the value (e.g. an inline Progress bar).' },
          { name: 'href', type: 'string', default: '—', description: 'Navigation link — renders the row as an accessible <a>.' },
          { name: 'target / rel', type: 'string', default: '—', description: 'Anchor target/rel, used only when href is set.' },
          { name: 'onClick', type: '() => void', default: '—', description: 'Makes the row an accessible <button> when href is not set.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables row interaction.' },
          { name: 'rank', type: 'number', default: '—', description: 'Explicit rank badge number — falls back to list position when showRank is set on StatList.' },
          { name: 'actions', type: 'ReactNode', default: '—', description: 'Secondary controls rendered outside any interactive href/onClick wrapper.' },
        ]}
      />
    </ComponentPage>
  );
}
