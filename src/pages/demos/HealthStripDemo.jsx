import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { HealthStrip } from 'invin-uix/ui/health-strip';
import { Alert, AlertDescription } from 'invin-uix/ui/alert';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';
import { Cloud, Database, ShieldCheck, Bug, Desktop, CheckCircle, XCircle } from 'invin-uix/ui/icons';
import { Toaster, toast } from 'invin-uix/ui/toast';

const INITIAL_GROUPS = [
  {
    id: 'inventory',
    label: 'Baseline inventory',
    dotColor: 'var(--accent)',
    items: [
      { id: 'aws', name: 'AWS', icon: <Cloud size={14} weight="bold" />, count: 6, status: 'ok', statusText: 'Updated Dec 22, 11:01 PM', tooltip: 'EC2, S3, ECS, and IAM inventory.' },
      { id: 'itdb', name: 'Assentra ITDB', icon: <Database size={14} weight="bold" />, count: 668, status: 'pending', statusText: 'Not checked yet' },
      { id: 'azure', name: 'Azure', icon: <Cloud size={14} weight="bold" />, count: 2, status: 'ok', statusText: 'Updated Dec 23, 01:02 AM' },
      { id: 'gcp', name: 'GCP', icon: <Cloud size={14} weight="bold" />, count: 5, status: 'degraded', statusText: 'Partial data' },
    ],
  },
  {
    id: 'endpoints',
    label: 'Endpoints',
    dotColor: 'var(--info)',
    items: [
      { id: 'me', name: 'ManageEngine', icon: <Desktop size={14} weight="bold" />, count: 99, status: 'ok', statusText: 'Updated Dec 22, 10:32 PM' },
      { id: 'morph', name: 'MorphiSec', icon: <ShieldCheck size={14} weight="bold" />, count: 301, status: 'ok', statusText: 'Updated Dec 23, 01:32 AM' },
      { id: 'uec', name: 'UEC', icon: <Desktop size={14} weight="bold" />, count: 0, status: 'idle', statusText: 'No runs scheduled' },
    ],
  },
  {
    id: 'vuln',
    label: 'Vulnerability',
    dotColor: 'var(--error)',
    items: [
      { id: 'me-v', name: 'ManageEngine', icon: <Bug size={14} weight="bold" />, count: 99, status: 'ok', statusText: 'Updated Dec 18, 04:16 AM' },
      { id: 'morph-v', name: 'MorphiSec', icon: <Bug size={14} weight="bold" />, count: 186, status: 'error', statusText: 'Error' },
    ],
  },
];

export default function HealthStripDemo() {
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [selected, setSelected] = useState(null);

  const retryFailed = (groupId, itemId) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              items: g.items.map((it) =>
                it.id !== itemId
                  ? it
                  : { ...it, status: 'ok', statusText: 'Updated just now' }
              ),
            }
      )
    );
    setSelected((prev) =>
      prev && prev.item.id === itemId
        ? { ...prev, item: { ...prev.item, status: 'ok', statusText: 'Updated just now' } }
        : prev
    );
  };

  return (
    <ComponentPage
      name="Health Strip"
      description="Categorized horizontal status matrix for grouped items — inventory, endpoints, services, anything with a per-item health state. Highlights stale, partial, or failed items immediately at the top of a dashboard."
      importCode={`import { HealthStrip } from 'invin-uix/ui/health-strip';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <Toaster position="top-right" />

      <InteractiveDemo
        title="Interactive Playground (Click Failed Tile to Retry)"
        description="Toggle density, percentages, totals, and loading/error/empty states. Click MorphiSec under Vulnerability to inspect the failure alert and trigger a live retry."
        controls={[
          {
            name: 'density',
            type: 'select',
            label: 'Density',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'compact', label: 'Compact' },
            ],
          },
          { name: 'showPercentages', type: 'boolean', label: 'Show percentages', default: true },
          { name: 'showGroupTotals', type: 'boolean', label: 'Show group totals', default: true },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
          { name: 'showError', type: 'boolean', label: 'Error state', default: false },
          { name: 'showEmpty', type: 'boolean', label: 'Empty state', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full space-y-3">
            <HealthStrip
              groups={props.showEmpty ? [] : groups}
              density={props.density}
              showPercentages={props.showPercentages}
              showGroupTotals={props.showGroupTotals}
              loading={props.loading}
              error={props.showError ? 'Unable to load health status.' : undefined}
              onRetry={() => toast({ title: 'Retrying…', description: 'Re-fetching health status.', variant: 'info' })}
              onItemClick={(item, group) => setSelected({ item, group })}
            />
            {selected && (
              <Alert variant={selected.item.status === 'error' ? 'destructive' : 'default'}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <AlertDescription className="m-0">
                    <strong className="text-[var(--foreground)]">{selected.group.label} → {selected.item.name}</strong>{' '}
                    ({selected.item.statusText ?? selected.item.status})
                  </AlertDescription>
                  {selected.item.status === 'error' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => retryFailed(selected.group.id, selected.item.id)}
                    >
                      Retry check
                    </Button>
                  )}
                </div>
              </Alert>
            )}
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Overflow Expansion for Large Item Sets"
        description="Cap visible tiles per category using maxItemsPerGroup so dashboards stay compact while allowing analysts to expand the rest on demand."
        code={`import { HealthStrip } from 'invin-uix/ui/health-strip';

<HealthStrip
  groups={groups}
  maxItemsPerGroup={2}
  onItemClick={(item) => navigate(\`/items/\${item.id}\`)}
/>`}
      >
        <HealthStrip groups={groups} maxItemsPerGroup={2} onItemClick={() => {}} />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Relabeled for a Different Domain: Microservices / CI Pipeline Health"
        description="Override labels so non-security apps display domain-accurate wording (Healthy, Queued, Outage, Services) without repeating statusText on every tile."
        code={`<HealthStrip
  groups={serviceGroups}
  showPercentages={false}
  labels={{ ok: 'Healthy', pending: 'Queued', error: 'Outage', total: 'Services' }}
/>`}
      >
        <HealthStrip
          showPercentages={false}
          labels={{ ok: 'Healthy', pending: 'Queued', error: 'Outage', total: 'Services' }}
          groups={[
            {
              id: 'core',
              label: 'Core APIs',
              dotColor: 'var(--ok)',
              total: 3,
              items: [
                { id: 'auth', name: 'Auth Gateway', status: 'ok' },
                { id: 'billing', name: 'Billing Worker', status: 'pending' },
                { id: 'pdf', name: 'Report Exporter', status: 'error' },
              ],
            },
          ]}
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Tile Renderer (renderTile)"
        description="Pass renderTile(item, group) to fully replace the default tile body — useful when a tile needs a bespoke layout (e.g. a two-line status with distinct ok/offline iconography) that the built-in name/count/status row can't express."
        code={`import { HealthStrip } from 'invin-uix/ui/health-strip';
import { CheckCircle, XCircle } from 'invin-uix/ui/icons';

<HealthStrip
  groups={groups}
  renderTile={(item) => (
    <span className="flex items-center gap-2">
      {item.status === 'ok'
        ? <CheckCircle size={14} weight="bold" className="text-[var(--ok)]" />
        : <XCircle size={14} weight="bold" className="text-[var(--error)]" />}
      <span className="font-medium">{item.name}</span>
      <span className="text-[var(--muted-foreground)]">{item.count ?? 0} hosts</span>
    </span>
  )}
/>`}
      >
        <HealthStrip
          groups={groups}
          onItemClick={() => {}}
          renderTile={(item) => (
            <span className="flex items-center gap-2">
              {item.status === 'ok' ? (
                <CheckCircle size={14} weight="bold" className="text-[var(--ok)]" />
              ) : (
                <XCircle size={14} weight="bold" className="text-[var(--error)]" />
              )}
              <span className="font-[var(--font-weight-medium)]">{item.name}</span>
              <span className="text-[var(--muted-foreground)]">{item.count ?? 0} hosts</span>
            </span>
          )}
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'groups', type: 'HealthStripGroup[]', default: '[]', description: 'Categorized groups containing health tiles', required: true },
          { name: 'variant', type: "'card' | 'plain'", default: "'card'", description: 'Wrap strip inside a Card surface or render flat' },
          { name: 'density', type: "'default' | 'compact'", default: "'default'", description: 'Row and tile padding density' },
          { name: 'showPercentages', type: 'boolean', default: 'true', description: 'Display item share percentage relative to group total' },
          { name: 'showGroupTotals', type: 'boolean', default: 'true', description: 'Show right-aligned category totals' },
          { name: 'maxItemsPerGroup', type: 'number', default: '—', description: 'Limit tiles per group with an expand/collapse toggle' },
          { name: 'renderTile', type: '(item, group) => ReactNode', default: '—', description: 'Fully replace the default tile body for custom layouts' },
          { name: 'formatCount', type: '(count: number) => string', default: 'toLocaleString()', description: 'Format numeric counts' },
          { name: 'formatPercentage', type: '(pct: number) => string', default: "'{n}%'", description: 'Format percentage values' },
          { name: 'labels', type: 'Partial<HealthStripLabels>', default: '—', description: 'Override status/legend copy for i18n or a different domain' },
          { name: 'onItemClick', type: '(item, group) => void', default: '—', description: 'Makes tiles accessible buttons and fires on click' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Render skeleton loading rows' },
          { name: 'error', type: 'ReactNode', default: '—', description: 'Inline error alert with optional onRetry button' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No items available.'", description: 'Shown when groups is empty' },
        ]}
      />
    </ComponentPage>
  );
}
