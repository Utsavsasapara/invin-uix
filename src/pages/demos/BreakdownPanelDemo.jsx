import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { BreakdownPanel } from 'invin-uix/ui/breakdown-panel';
import { CircularProgress } from 'invin-uix/ui/progress';
import { Alert, AlertDescription } from 'invin-uix/ui/alert';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';
import { Cloud, Database, HardDrives } from 'invin-uix/ui/icons';
import { Button } from 'invin-uix/ui/button';
import { Switch } from 'invin-uix/ui/switch';
import { SearchInput } from 'invin-uix/ui/search-input';

const sources = [
  {
    id: 'itdb',
    name: 'Assentra ITDB',
    icon: <Database size={14} weight="bold" />,
    covered: 254,
    remaining: 40,
    agents: [
      { id: 'ms365', label: 'Microsoft 365 Security', primary: 240, secondary: 54 },
      { id: 'me', label: 'ManageEngine', primary: 212, secondary: 82 },
      { id: 'morph', label: 'MorphiSec', primary: 165, secondary: 129 },
      { id: 'uec', label: 'UEC', primary: 0, secondary: 294, variant: 'destructive' },
    ],
  },
  {
    id: 'vmware',
    name: 'VMware ESXi',
    icon: <HardDrives size={14} weight="bold" />,
    covered: 81,
    remaining: 68,
    agents: [
      { id: 'morph', label: 'MorphiSec', primary: 81, secondary: 68, variant: 'warning' },
      { id: 'me', label: 'ManageEngine', primary: 42, secondary: 107, variant: 'destructive' },
    ],
  },
  {
    id: 'aws',
    name: 'AWS',
    icon: <Cloud size={14} weight="bold" />,
    covered: 0,
    remaining: 5,
    agents: [
      { id: 'morph', label: 'MorphiSec', primary: 0, secondary: 5, variant: 'destructive' },
    ],
  },
];

export default function BreakdownPanelDemo() {
  const [drilldown, setDrilldown] = useState(null);
  const [selectedSourceId, setSelectedSourceId] = useState('vmware');
  const [showLoading, setShowLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const [sourceQuery, setSourceQuery] = useState('');

  return (
    <ComponentPage
      name="Breakdown Panel"
      description="Master-detail panel linking selectable sources (with inline coverage progress bars) to a dual-metric breakdown list. Accepts any summary visualization slot, configurable tone thresholds, and supports mobile-friendly vertical stacking."
      importCode={`import { BreakdownPanel } from 'invin-uix/ui/breakdown-panel';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Endpoint Coverage Master-Detail"
        description="Select a source on the left, then click any metric row on the right to simulate drilling into uncovered assets."
        code={`import { BreakdownPanel } from 'invin-uix/ui/breakdown-panel';
import { CircularProgress } from 'invin-uix/ui/progress';

<BreakdownPanel
  title="Endpoint coverage"
  subtitle="Inventory assets with an EDR agent installed"
  summary={<CircularProgress value={74.8} size="xl" variant="success" showValue />}
  sources={sources}
  onAgentClick={(agent, source) => openAssetList(source.id, agent.id)}
  footer="113 of 448 assets have no agent installed"
/>`}
      >
        <div className="w-full space-y-3">
          <BreakdownPanel
            title="Endpoint coverage"
            subtitle="Inventory assets with an EDR agent installed"
            summary={
              <div className="flex flex-col items-center gap-2">
                <CircularProgress value={74.8} size="xl" variant="success" showValue />
                <span className="text-caption font-medium text-[var(--foreground)]">Total fleet</span>
                <span className="text-caption text-[var(--muted-foreground)]">335 / 448 covered</span>
              </div>
            }
            sources={sources}
            onAgentClick={(agent, source) =>
              setDrilldown(
                `Filtering ${source.name} assets missing ${agent.label} (${agent.secondary} uncovered)`
              )
            }
            footer="113 of 448 assets have no agent installed."
          />

          {drilldown && (
            <Alert>
              <AlertDescription className="m-0">{drilldown}</AlertDescription>
            </Alert>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Detail Slot (Any Right-Pane Component)"
        description="Pass renderDetail(source) to replace the default progress bars with a Table, StatList, checklist, or chart for other master-detail workflows."
        code={`<BreakdownPanel
  sources={sources}
  sourcesHeading="Select a cluster (ArrowUp/ArrowDown supported)"
  renderDetail={(source) => <Table>...</Table>}
/>`}
      >
        <BreakdownPanel
          sources={sources}
          sourcesHeading="Select an environment (ArrowUp / ArrowDown supported)"
          renderDetail={(source) => (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label font-semibold text-[var(--foreground)]">{source.name} breakdown</span>
                <Badge variant="outline" size="sm">{source.agents.length} items</Badge>
              </div>
              <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Component</TableHead>
                      <TableHead>Active</TableHead>
                      <TableHead>Missing</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {source.agents.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-medium">{a.label}</TableCell>
                        <TableCell className="font-mono text-caption">{a.primary}</TableCell>
                        <TableCell className="font-mono text-caption text-[var(--muted-foreground)]">{a.secondary}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Configurable Tone Thresholds"
        description="Pass thresholds={{ ok, warning }} to tune where a source's progress bar switches from success to warning to destructive — useful when a team's acceptable coverage bar is not 75%/40%."
        code={`<BreakdownPanel
  sources={sources}
  thresholds={{ ok: 90, warning: 60 }}
/>`}
      >
        <BreakdownPanel sources={sources} thresholds={{ ok: 90, warning: 60 }} />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Controlled Selection"
        description="Drive the selected source from outside the panel with value and onValueChange — useful when a URL param, tab, or sibling filter needs to stay in sync with which source is inspected."
        code={`import { useState } from 'react';
import { BreakdownPanel } from 'invin-uix/ui/breakdown-panel';
import { Button } from 'invin-uix/ui/button';

const [selectedSourceId, setSelectedSourceId] = useState('vmware');

<div className="space-y-3">
  <div className="flex gap-2">
    {sources.map((s) => (
      <Button
        key={s.id}
        size="sm"
        variant={selectedSourceId === s.id ? 'primary' : 'outline'}
        onClick={() => setSelectedSourceId(s.id)}
      >
        {s.name}
      </Button>
    ))}
  </div>
  <BreakdownPanel
    sources={sources}
    value={selectedSourceId}
    onValueChange={setSelectedSourceId}
  />
</div>`}
      >
        <div className="w-full space-y-3">
          <div className="flex flex-wrap gap-2">
            {sources.map((s) => (
              <Button
                key={s.id}
                size="sm"
                variant={selectedSourceId === s.id ? 'primary' : 'outline'}
                onClick={() => setSelectedSourceId(s.id)}
              >
                {s.name}
              </Button>
            ))}
          </div>
          <BreakdownPanel
            sources={sources}
            value={selectedSourceId}
            onValueChange={setSelectedSourceId}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Legend Labels, Loading & Error States"
        description="Override primaryLabel/secondaryLabel for your own domain wording (the defaults are the neutral 'Covered' / 'Remaining'), and toggle loading or error to see the built-in skeleton and retry alert."
        code={`import { useState } from 'react';
import { BreakdownPanel } from 'invin-uix/ui/breakdown-panel';
import { Switch } from 'invin-uix/ui/switch';

const [loading, setLoading] = useState(false);
const [error, setError] = useState(false);

<div className="space-y-3">
  <Switch checked={loading} onCheckedChange={setLoading} aria-label="Loading" />
  <Switch checked={error} onCheckedChange={setError} aria-label="Error" />
  <BreakdownPanel
    sources={sources}
    primaryLabel="Installed"
    secondaryLabel="Not installed"
    loading={loading}
    error={error ? 'Unable to load coverage data.' : undefined}
    onRetry={() => setError(false)}
  />
</div>`}
      >
        <div className="w-full space-y-3">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2">
              <Switch checked={showLoading} onCheckedChange={setShowLoading} size="sm" aria-label="Toggle loading" />
              <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">Loading</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={showError} onCheckedChange={setShowError} size="sm" aria-label="Toggle error" />
              <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">Error</span>
            </div>
          </div>
          <BreakdownPanel
            sources={sources}
            primaryLabel="Installed"
            secondaryLabel="Not installed"
            loading={showLoading}
            error={showError ? 'Unable to load coverage data.' : undefined}
            onRetry={() => setShowError(false)}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Sidebar Header Slot"
        description="Pass sidebarHeader to add a search input, segmented filter, or any other control above the source selector list — useful when a panel has many sources to scan."
        code={`import { useState } from 'react';
import { BreakdownPanel } from 'invin-uix/ui/breakdown-panel';
import { SearchInput } from 'invin-uix/ui/search-input';

const [query, setQuery] = useState('');
const filtered = sources.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

<BreakdownPanel
  sources={filtered}
  sidebarHeader={
    <SearchInput value={query} onChange={setQuery} placeholder="Filter sources..." size="sm" />
  }
/>`}
      >
        <BreakdownPanel
          sources={sources.filter((s) => s.name.toLowerCase().includes(sourceQuery.toLowerCase()))}
          sidebarHeader={
            <SearchInput
              value={sourceQuery}
              onChange={setSourceQuery}
              placeholder="Filter sources..."
              size="sm"
            />
          }
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'sources', type: 'BreakdownSourceItem[]', default: '[]', description: 'Selectable sources with covered/remaining counts and a metric breakdown', required: true },
          { name: 'title / subtitle', type: 'ReactNode', default: '—', description: 'Optional panel header title and subtitle' },
          { name: 'summary', type: 'ReactNode', default: '—', description: 'Optional leading visualization slot (e.g. CircularProgress or DonutChart)' },
          { name: 'footer', type: 'ReactNode', default: '—', description: 'Optional footer text or node below the panel' },
          { name: 'value', type: 'string', default: '—', description: 'Controlled selected source id' },
          { name: 'defaultValue', type: 'string', default: 'first enabled source', description: 'Uncontrolled initial selected source id' },
          { name: 'onValueChange', type: '(sourceId) => void', default: '—', description: 'Called when user selects a source card' },
          { name: 'primaryLabel / secondaryLabel', type: 'string', default: "'Covered' / 'Remaining'", description: "Legend labels for the default detail pane's dual ProgressBarList" },
          { name: 'sourcesHeading', type: 'ReactNode', default: "'Select an item to inspect details'", description: 'Label shown above the source selector list' },
          { name: 'sidebarHeader', type: 'ReactNode', default: '—', description: 'Slot rendered above the source selector list (e.g. a search input or filter)' },
          { name: 'thresholds', type: '{ ok: number; warning: number }', default: '{ ok: 75, warning: 40 }', description: 'Percentage thresholds driving each source\u2019s tone' },
          { name: 'renderDetail', type: '(source) => ReactNode', default: '—', description: 'Replace the default dual ProgressBarList with a custom right-pane (Table, StatList, chart, etc.)' },
          { name: 'onAgentClick', type: '(agent, source) => void', default: '—', description: 'Makes metric breakdown rows clickable' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Render skeleton placeholders' },
          { name: 'error', type: 'ReactNode', default: '—', description: 'Inline error alert with optional onRetry button' },
          { name: 'onRetry', type: '() => void', default: '—', description: 'Retry handler shown when error is set' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No inventory sources available.'", description: 'Shown when sources is an empty array' },
        ]}
      />
    </ComponentPage>
  );
}
