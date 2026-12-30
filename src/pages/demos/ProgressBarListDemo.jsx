import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { ProgressBarList } from 'invin-uix/ui/progress-bar-list';
import { Separator } from 'invin-uix/ui/separator';
import { Badge } from 'invin-uix/ui/badge';
import { ArrowUpRight } from 'invin-uix/ui/icons';
import { Toaster, toast } from 'invin-uix/ui/toast';

const platformItems = [
  { id: 'win', label: 'Windows', value: 1221, dotColor: 'var(--info)' },
  { id: 'android', label: 'Android', value: 17, variant: 'success', dotColor: 'var(--ok)' },
  { id: 'ios', label: 'iOS', value: 3, variant: 'warning', dotColor: 'var(--degraded)' },
];

const signInItems = [
  { id: '7d', label: 'Last 7 days', value: 127, variant: 'success' },
  { id: '30d', label: '7–30 days', value: 180, variant: 'warning' },
  { id: 'stale', label: 'Over 30 days', value: 932, variant: 'destructive' },
  { id: 'never', label: 'Never signed in', value: 2, variant: 'default' },
];

const agentItems = [
  { id: 'ms365', label: 'Microsoft 365 Security', value: 240, secondaryValue: 54, tooltip: 'MDM & Defender agent coverage' },
  { id: 'me', label: 'ManageEngine', value: 212, secondaryValue: 82, tooltip: 'Endpoint Central patch agent' },
  { id: 'morph', label: 'MorphiSec', value: 165, secondaryValue: 129 },
  { id: 'uec', label: 'UEC', value: 0, secondaryValue: 294, variant: 'destructive' },
];

export default function ProgressBarListDemo() {
  const [selected, setSelected] = useState(null);
  const [fetchFailed, setFetchFailed] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    setTimeout(() => {
      setFetchFailed(false);
      setRetrying(false);
    }, 600);
  };

  return (
    <ComponentPage
      name="Progress Bar List"
      description="Labeled horizontal progress distribution rows built on the library Progress component. Use for OS breakdowns, sign-in staleness, and installed vs missing coverage lists without spinning up a full charting library."
      importCode={`import { ProgressBarList } from 'invin-uix/ui/progress-bar-list';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <Toaster position="top-right" />

      <InteractiveDemo
        title="Interactive Playground"
        description="Switch between single and dual metric modes, sorting, and loading/error states."
        controls={[
          {
            name: 'mode',
            type: 'select',
            label: 'Mode',
            default: 'single',
            options: [
              { value: 'single', label: 'Single' },
              { value: 'dual', label: 'Dual (installed / missing)' },
            ],
          },
          {
            name: 'sortBy',
            type: 'select',
            label: 'Sort',
            default: 'value-desc',
            options: [
              { value: 'none', label: 'None' },
              { value: 'value-desc', label: 'Value (desc)' },
              { value: 'value-asc', label: 'Value (asc)' },
              { value: 'label', label: 'Label (A–Z)' },
            ],
          },
          { name: 'showPercentage', type: 'boolean', label: 'Show %', default: true },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
          { name: 'showError', type: 'boolean', label: 'Error state', default: false },
          { name: 'showEmpty', type: 'boolean', label: 'Empty state', default: false },
        ]}
      >
        {(props, updateProp) => (
          <div className="w-full max-w-xl">
            <ProgressBarList
              asCard
              title={props.mode === 'dual' ? 'EDR agent coverage' : 'Platform distribution'}
              subtitle={props.mode === 'dual' ? '4 agents reporting' : '1,241 enrolled devices'}
              headerAction={<Badge variant="outline" size="sm">{props.mode}</Badge>}
              mode={props.mode}
              sortBy={props.sortBy}
              showPercentage={props.showPercentage}
              loading={props.loading}
              error={props.showError ? 'Failed to fetch distribution data.' : undefined}
              onRetry={() => {
                toast({ title: 'Retrying…', description: 'Re-fetching distribution data.', variant: 'info' });
                updateProp('showError', false);
              }}
              emptyMessage="No distribution data recorded yet."
              items={props.showEmpty ? [] : props.mode === 'dual' ? agentItems : platformItems}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Identity Health Pair (Sign-In Activity & Coverage)"
        description="Combine semantic bar variants (success/warning/destructive) with clickable drill-downs for executive security dashboards."
        code={`<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
  <ProgressBarList asCard title="Sign-in activity" items={signInItems} onItemClick={handleFilter} />
  <ProgressBarList asCard mode="dual" title="EDR agent coverage" items={agentItems} />
</div>`}
      >
        <div className="w-full space-y-2">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ProgressBarList
              asCard
              title="Sign-in activity"
              subtitle="Click a bucket to filter stale identities"
              items={signInItems}
              onItemClick={(item) => setSelected(item.label)}
            />
            <ProgressBarList
              asCard
              mode="dual"
              title="EDR agent coverage"
              primaryLabel="Installed"
              secondaryLabel="Not installed"
              items={agentItems}
            />
          </div>
          {selected && (
            <p className="text-caption text-[var(--muted-foreground)]">
              Filtering identities by: <strong className="text-[var(--foreground)]">{selected}</strong>
            </p>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Error State & Recovery (onRetry, retryLabel)"
        description="A real failed fetch, not just a visual toggle: onRetry re-runs the request and the alert clears once it succeeds. retryLabel overrides the button text for product-specific wording ('Retry data fetch' instead of the default 'Retry')."
        code={`const [fetchFailed, setFetchFailed] = useState(true);
const [retrying, setRetrying] = useState(false);

const handleRetry = () => {
  setRetrying(true);
  fetchDistribution().then(() => {
    setFetchFailed(false);
    setRetrying(false);
  });
};

<ProgressBarList
  asCard
  title="Platform distribution"
  items={platformItems}
  error={fetchFailed ? 'Unable to reach the inventory service.' : undefined}
  loading={retrying}
  onRetry={handleRetry}
  retryLabel="Retry data fetch"
/>`}
      >
        <div className="w-full max-w-xl space-y-2">
          <ProgressBarList
            asCard
            title="Platform distribution"
            subtitle="1,241 enrolled devices"
            items={platformItems}
            error={fetchFailed ? 'Unable to reach the inventory service.' : undefined}
            loading={retrying}
            onRetry={handleRetry}
            retryLabel="Retry data fetch"
          />
          {!fetchFailed && (
            <p className="text-caption text-[var(--muted-foreground)]">
              Recovered — data loaded successfully.{' '}
              <button
                type="button"
                className="text-[var(--accent)] underline underline-offset-2"
                onClick={() => setFetchFailed(true)}
              >
                Simulate failure again
              </button>
            </p>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Right-Side Renderer (renderRight)"
        description="Pass renderRight(item, percentage) to replace the default count/percentage readout — useful for a trailing drill-down link or a currency-formatted value instead of a plain tabular-nums count."
        code={`import { ProgressBarList } from 'invin-uix/ui/progress-bar-list';
import { ArrowUpRight } from 'invin-uix/ui/icons';

<ProgressBarList
  asCard
  title="Sign-in activity"
  items={signInItems}
  renderRight={(item, pct) => (
    <span className="inline-flex items-center gap-1">
      {item.value.toLocaleString()} users
      <ArrowUpRight size={12} weight="bold" />
    </span>
  )}
/>`}
      >
        <div className="w-full max-w-xl">
          <ProgressBarList
            asCard
            title="Sign-in activity"
            subtitle="Custom trailing renderer — no percentage column"
            items={signInItems}
            renderRight={(item) => (
              <span className="inline-flex items-center gap-1">
                {item.value.toLocaleString()} users
                <ArrowUpRight size={12} weight="bold" />
              </span>
            )}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Leaderboard Rank, Badge & Secondary Meta"
        description="Pass showRank to prefix each row with a numbered rank badge (or set an explicit rank per item to override list position), add an inline badge beside the label, and secondaryMeta for a second line of context under the count — useful for top-N leaderboards and trend callouts."
        code={`import { ProgressBarList } from 'invin-uix/ui/progress-bar-list';
import { Badge } from 'invin-uix/ui/badge';

const topTeams = [
  { id: 'red', label: 'Red Team', value: 980, badge: <Badge variant="success" size="sm">+12%</Badge>, secondaryMeta: '+3 this week' },
  { id: 'blue', label: 'Blue Team', value: 860, secondaryMeta: '+1 this week' },
  { id: 'green', label: 'Green Team', value: 710, secondaryMeta: 'No change' },
];

<ProgressBarList asCard title="Top performing teams" showRank items={topTeams} />`}
      >
        <div className="w-full max-w-xl">
          <ProgressBarList
            asCard
            title="Top performing teams"
            subtitle="This quarter"
            showRank
            items={[
              {
                id: 'red',
                label: 'Red Team',
                value: 980,
                variant: 'success',
                badge: <Badge variant="success" size="sm">+12%</Badge>,
                secondaryMeta: '+3 this week',
              },
              { id: 'blue', label: 'Blue Team', value: 860, secondaryMeta: '+1 this week' },
              { id: 'green', label: 'Green Team', value: 710, secondaryMeta: 'No change' },
            ]}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'items', type: 'ProgressBarListItem[]', default: '[]', description: 'Distribution rows to display', required: true },
          { name: 'showRank', type: 'boolean', default: 'false', description: 'Prefix each row with a numbered rank badge, using item.rank or list position' },
          { name: 'title / subtitle', type: 'ReactNode', default: '—', description: 'Optional header title and subtitle above the rows' },
          { name: 'headerAction', type: 'ReactNode', default: '—', description: 'Trailing header slot (e.g. a count badge)' },
          { name: 'mode', type: "'single' | 'dual'", default: "'single'", description: 'Single count or primary + secondary comparison' },
          { name: 'primaryLabel / secondaryLabel', type: 'string', default: "'Covered' / 'Remaining'", description: 'Legend labels shown in dual mode (override for your own domain wording)' },
          { name: 'primaryDotColor / secondaryDotColor', type: 'string', default: "'var(--ok)' / 'var(--secondary)'", description: 'Legend dot colors in dual mode' },
          { name: 'renderRight', type: '(item, percentage) => ReactNode', default: '—', description: 'Replaces the default count/percentage readout on the right of each row' },
          { name: 'showLegend', type: 'boolean', default: 'true', description: 'Show the dual-mode legend header' },
          { name: 'size', type: "'xs' | 'sm' | 'md'", default: "'sm'", description: 'Progress bar height preset' },
          { name: 'scale', type: "'sum' | 'max' | 'fixed'", default: "'sum'", description: 'How row percentages are computed when max is omitted' },
          { name: 'max', type: 'number', default: '—', description: 'Fixed denominator used when scale="fixed"' },
          { name: 'showPercentage', type: 'boolean', default: 'true', description: 'Show the percentage beside the count' },
          { name: 'sortBy', type: "'none' | 'value-desc' | 'value-asc' | 'label'", default: "'none'", description: 'Optional client-side row sorting' },
          { name: 'formatCount / formatPercentage', type: '(value) => string', default: '—', description: 'Custom number/percentage formatters' },
          { name: 'asCard', type: 'boolean', default: 'false', description: 'Wrap the list inside a Card container' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Show skeleton rows while fetching' },
          { name: 'error', type: 'ReactNode', default: '—', description: 'Inline error alert with optional onRetry button' },
          { name: 'onRetry', type: '() => void', default: '—', description: 'Called when the error alert\'s retry button is clicked' },
          { name: 'retryLabel', type: 'string', default: "'Retry'", description: 'Overrides the retry button text' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No data available.'", description: 'Shown when items is empty' },
          { name: 'onItemClick', type: '(item) => void', default: '—', description: 'Makes rows accessible buttons/links and fires on click' },
        ]}
      />

      <PropsTable
        title="ProgressBarListItem Fields"
        props={[
          { name: 'rank', type: 'number', default: 'list position', description: 'Overrides the auto-numbered rank badge shown when showRank is set' },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Inline badge rendered beside the label' },
          { name: 'secondaryMeta', type: 'ReactNode', default: '—', description: 'A second line of text below the count/percentage readout' },
        ]}
      />
    </ComponentPage>
  );
}
