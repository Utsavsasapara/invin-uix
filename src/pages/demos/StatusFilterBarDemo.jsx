import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { StatusFilterBar } from 'invin-uix/ui/status-filter-bar';
import { SearchInput } from 'invin-uix/ui/search-input';
import { StatusBadge } from 'invin-uix/ui/badge';
import { Card } from 'invin-uix/ui/card';
import { Separator } from 'invin-uix/ui/separator';
import { Button } from 'invin-uix/ui/button';
import { ShieldCheck, Package, Cube, Cloud as CloudIcon, Key, Browser } from 'invin-uix/ui/icons';

const bomCategories = [
  { value: 'packages', label: 'Packages', count: 6443, icon: <Package weight="bold" style={{ width: 12, height: 12 }} /> },
  { value: 'containers', label: 'Containers', count: 11800, icon: <Cube weight="bold" style={{ width: 12, height: 12 }} /> },
  { value: 'cloud', label: 'Cloud', count: 3828, icon: <CloudIcon weight="bold" style={{ width: 12, height: 12 }} /> },
  { value: 'crypto', label: 'Crypto', count: 47, icon: <Key weight="bold" style={{ width: 12, height: 12 }} /> },
  { value: 'saas', label: 'SaaS', count: 31, icon: <Browser weight="bold" style={{ width: 12, height: 12 }} /> },
];

const assetStatuses = [
  { value: 'in-stock', label: 'In-Stock', count: 142, tone: 'info' },
  { value: 'unassigned', label: 'Unassigned', count: 58, tone: 'accent' },
  { value: 'assigned', label: 'Assigned', count: 112, tone: 'success' },
  { value: 'maintenance', label: 'Under Maintenance', count: 14, tone: 'warning' },
  { value: 'scrapped', label: 'Scrapped', count: 9, tone: 'idle' },
  { value: 'lost', label: 'Lost', count: 3, tone: 'destructive' },
  { value: 'sold', label: 'Sold', count: 0, tone: 'pending' },
];

const BADGE_STATUS_MAP = {
  assigned: { status: 'ok', text: 'Assigned' },
  'in-stock': { status: 'pending', color: 'var(--info)', text: 'In-Stock' },
  maintenance: { status: 'degraded', text: 'Maintenance' },
  unassigned: { status: 'idle', color: 'var(--accent)', text: 'Unassigned' },
};

const sampleAssets = [
  { id: 'ACME-LAP-1044', status: 'assigned', owner: 'Morgan Lee' },
  { id: 'ACME-LAP-1121', status: 'in-stock', owner: 'IT Store' },
  { id: 'ACME-DT-1008', status: 'maintenance', owner: 'IT Ops' },
  { id: 'ACME-LAP-1279', status: 'unassigned', owner: '—' },
];

export default function StatusFilterBarDemo() {
  const [singleValue, setSingleValue] = useState('in-stock');
  const [multiValue, setMultiValue] = useState(['in-stock', 'assigned']);
  const [triageStatuses, setTriageStatuses] = useState([]);
  const [search, setSearch] = useState('');
  const [reviewValue, setReviewValue] = useState('assigned');
  const [barLoading, setBarLoading] = useState(false);
  const [bomCategory, setBomCategory] = useState(null);

  const filtered = sampleAssets.filter((row) => {
    const matchesStatus = triageStatuses.length === 0 || triageStatuses.includes(row.status);
    const matchesQuery =
      !search.trim() ||
      row.id.toLowerCase().includes(search.toLowerCase()) ||
      row.owner.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <ComponentPage
      name="Status Filter Bar"
      description="Selectable status facet chip bar with semantic dot indicators and optional counts. Distinct from FilterBar, which displays dismissable applied-filter pills."
      importCode={`import { StatusFilterBar } from 'invin-uix/ui/status-filter-bar';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Toggle single vs multi-select, chip size, All option, and zero-count hiding."
        controls={[
          {
            name: 'mode',
            type: 'select',
            label: 'Selection mode',
            default: 'single',
            options: [
              { value: 'single', label: 'Single' },
              { value: 'multiple', label: 'Multiple' },
            ],
          },
          {
            name: 'size',
            type: 'select',
            label: 'Size',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
            ],
          },
          { name: 'showAllOption', type: 'boolean', label: 'Show All chip', default: true },
          { name: 'showClearButton', type: 'boolean', label: 'Show Clear', default: true },
          { name: 'hideZeroCounts', type: 'boolean', label: 'Hide zero counts', default: false },
          { name: 'allowDeselect', type: 'boolean', label: 'Allow deselect (single mode)', default: true },
          { name: 'wrap', type: 'boolean', label: 'Wrap chips', default: true },
        ]}
      >
        {(props) => (
          <div className={props.wrap ? 'w-full space-y-2' : 'w-full max-w-sm space-y-2'}>
            <StatusFilterBar
              key={props.mode}
              label="Status"
              items={assetStatuses}
              mode={props.mode}
              size={props.size}
              wrap={props.wrap}
              allowDeselect={props.allowDeselect}
              allCount={338}
              showAllOption={props.showAllOption}
              showClearButton={props.showClearButton}
              hideZeroCounts={props.hideZeroCounts}
              value={props.mode === 'multiple' ? multiValue : singleValue}
              onValueChange={(next) =>
                props.mode === 'multiple' ? setMultiValue(next) : setSingleValue(next)
              }
            />
            <p className="text-caption text-[var(--muted-foreground)]">
              Active value:{' '}
              <code className="font-mono text-[var(--foreground)]">
                {JSON.stringify(props.mode === 'multiple' ? multiValue : singleValue)}
              </code>
            </p>
            {!props.wrap && (
              <p className="text-[12px] text-[var(--muted-foreground-faint)]">
                wrap=false keeps chips on one line and scrolls horizontally — container narrowed here to show the effect.
              </p>
            )}
            {props.mode === 'single' && !props.allowDeselect && (
              <p className="text-[12px] text-[var(--muted-foreground-faint)]">
                allowDeselect=false — clicking the active chip again no longer clears the selection.
              </p>
            )}
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Multi-Select Asset Triage Toolbar"
        description="Pair StatusFilterBar (mode='multiple') with SearchInput and StatusBadge rows so analysts can combine multiple statuses live."
        code={`<StatusFilterBar
  label="Status"
  mode="multiple"
  items={statuses}
  showAllOption
  showClearButton
  value={triageStatuses}
  onValueChange={setTriageStatuses}
/>`}
      >
        <div className="w-full space-y-3">
          <div className="flex flex-col gap-3">
            <StatusFilterBar
              label="Status"
              mode="multiple"
              items={assetStatuses.slice(0, 4)}
              showAllOption
              showClearButton
              value={triageStatuses}
              onValueChange={setTriageStatuses}
            />
            <SearchInput
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Filter hostname or owner…"
              className="w-full sm:max-w-xs"
            />
          </div>

          <Card className="divide-y divide-[var(--border)] p-0">
            {filtered.length === 0 ? (
              <p className="m-0 p-4 text-center text-caption text-[var(--muted-foreground)]">
                No assets match the current filter.
              </p>
            ) : (
              filtered.map((row) => {
                const badge = BADGE_STATUS_MAP[row.status];
                return (
                  <div key={row.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-label">
                    <span className="font-mono text-[var(--foreground)]">{row.id}</span>
                    <span className="text-caption text-[var(--muted-foreground)]">{row.owner}</span>
                    <StatusBadge status={badge.status} color={badge.color} text={badge.text} />
                  </div>
                );
              })
            )}
          </Card>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom chip renderer & loading skeleton"
        description="renderChip fully replaces a chip's inner content (e.g. swap the dot for a semantic icon) while the bar still manages selection state. loading swaps every chip for a Skeleton placeholder — use while facet counts are still being fetched."
        code={`const [reviewValue, setReviewValue] = useState('assigned');
const [barLoading, setBarLoading] = useState(false);

<StatusFilterBar
  label="Review status"
  items={reviewStatuses}
  value={reviewValue}
  onValueChange={setReviewValue}
  loading={barLoading}
  loadingCount={4}
  renderChip={(item, { selected }) => (
    <>
      <ShieldCheck weight="bold" style={{ width: 12, height: 12 }} />
      <span>{item.label}</span>
      {selected && <span className="text-[10px] uppercase tracking-wide">active</span>}
    </>
  )}
/>
<Button size="sm" variant="outline" onClick={() => {
  setBarLoading(true);
  setTimeout(() => setBarLoading(false), 1200);
}}>
  Refresh facets
</Button>`}
      >
        <div className="w-full space-y-3">
          <StatusFilterBar
            label="Review status"
            items={assetStatuses.slice(1, 5)}
            value={reviewValue}
            onValueChange={setReviewValue}
            loading={barLoading}
            loadingCount={4}
            renderChip={(item, { selected }) => (
              <>
                <ShieldCheck weight="bold" style={{ width: 12, height: 12 }} />
                <span>{item.label}</span>
                {selected && <span className="text-[10px] uppercase tracking-wide">active</span>}
              </>
            )}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={barLoading}
            onClick={() => {
              setBarLoading(true);
              setTimeout(() => setBarLoading(false), 1200);
            }}
          >
            {barLoading ? 'Refreshing…' : 'Refresh facets'}
          </Button>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Per-Item Icon (replaces the dot)"
        description="Pass icon on a StatusFilterItem to swap its dot for a category icon — a compact inventory/BOM category bar is a common fit, where the icon identifies the asset type rather than a health or lifecycle tone."
        code={`<StatusFilterBar
  label="Category"
  items={[
    { value: 'packages', label: 'Packages', count: 6443, icon: <Package weight="bold" /> },
    { value: 'containers', label: 'Containers', count: 11800, icon: <Cube weight="bold" /> },
    { value: 'cloud', label: 'Cloud', count: 3828, icon: <Cloud weight="bold" /> },
    { value: 'crypto', label: 'Crypto', count: 47, icon: <Key weight="bold" /> },
    { value: 'saas', label: 'SaaS', count: 31, icon: <Browser weight="bold" /> },
  ]}
  showAllOption
  allCount={6443 + 11800 + 3828 + 47 + 31}
  value={category}
  onValueChange={setCategory}
/>`}
      >
        <StatusFilterBar
          label="Category"
          items={bomCategories}
          showAllOption
          allCount={bomCategories.reduce((sum, c) => sum + c.count, 0)}
          value={bomCategory}
          onValueChange={setBomCategory}
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'items', type: 'StatusFilterItem[]', default: '[]', description: 'Selectable facet chips (value, label, count, tone, dotColor, icon, disabled)', required: true },
          { name: 'mode', type: "'single' | 'multiple'", default: "'single'", description: 'Allow one or multiple active chips' },
          { name: 'value / defaultValue', type: 'string | string[] | null', default: '—', description: 'Controlled or uncontrolled active value(s)' },
          { name: 'onValueChange', type: '(value) => void', default: '—', description: 'Called on every selection change' },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Optional leading label (e.g. "Status")' },
          { name: 'showAllOption', type: 'boolean', default: 'false', description: 'Prepend an All reset chip' },
          { name: 'allLabel', type: 'string', default: "'All'", description: 'Label for the All chip' },
          { name: 'allCount', type: 'number', default: '—', description: 'Optional count shown on the All chip' },
          { name: 'allowDeselect', type: 'boolean', default: 'true', description: 'In single mode, clicking the active chip clears the selection' },
          { name: 'showClearButton', type: 'boolean', default: 'false', description: 'Show a trailing Clear button when filtered' },
          { name: 'clearLabel', type: 'string', default: "'Clear'", description: 'Label for the Clear button' },
          { name: 'hideZeroCounts', type: 'boolean', default: 'false', description: 'Hide chips with count === 0' },
          { name: 'renderChip', type: '(item, state) => ReactNode', default: '—', description: 'Custom chip content replacing the default dot/icon/label/count' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Chip height/padding preset' },
          { name: 'wrap', type: 'boolean', default: 'true', description: 'false keeps chips on one line with horizontal scroll' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Show skeleton placeholder chips' },
          { name: 'loadingCount', type: 'number', default: '5', description: 'Number of skeleton chips while loading' },
        ]}
      />
    </ComponentPage>
  );
}
