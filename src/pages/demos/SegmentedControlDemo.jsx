import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Separator } from 'invin-uix/ui/separator';
import { Table, GridFour, List, Sun, Moon } from 'invin-uix/ui/icons';

const RANGE_METRICS = {
  '7d': { newFindings: 42, avgTimeToFix: '1.8d', scansRun: 9 },
  '30d': { newFindings: 168, avgTimeToFix: '2.4d', scansRun: 34 },
  '90d': { newFindings: 511, avgTimeToFix: '3.1d', scansRun: 97 },
};

const STATUS_COUNTS = {
  active: { count: 86, caption: 'Still exposed — needs remediation' },
  mitigated: { count: 214, caption: 'Resolved or accepted since last review' },
};

export default function SegmentedControlDemo() {
  const [range, setRange] = useState('7d');
  const [view, setView] = useState('table');
  const [mode, setMode] = useState('dark');
  const [summaryRange, setSummaryRange] = useState('30d');
  const [summaryStatus, setSummaryStatus] = useState('active');

  return (
    <ComponentPage
      name="Segmented Control"
      description="Connected pill track for mutually exclusive timeframes, view switchers, and mode selectors with roving keyboard navigation."
      importCode={`import { SegmentedControl } from 'invin-uix/ui/segmented-control';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="SegmentedControl Playground"
        description="Adjust size, fullWidth, and disabled options."
        controls={[
          {
            name: 'size',
            type: 'select',
            label: 'Size',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
            ],
          },
          { name: 'fullWidth', type: 'boolean', label: 'Full width', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-md space-y-3">
            <SegmentedControl
              aria-label="Time range"
              size={props.size}
              fullWidth={props.fullWidth}
              disabled={props.disabled}
              value={range}
              onValueChange={setRange}
              options={[
                { value: '24h', label: '24h' },
                { value: '7d', label: '7 days' },
                { value: '30d', label: '30 days' },
                { value: '90d', label: '90 days' },
              ]}
            />
            <p className="text-caption text-[var(--muted-foreground)]">Selected timeframe: <strong className="text-[var(--foreground)]">{range}</strong></p>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'options', type: 'SegmentedOption[]', default: '—', description: 'Options (`value`, `label`, `icon?`, `disabled?`, `ariaLabel?`)' },
          { name: 'value / defaultValue', type: 'string', default: 'first enabled', description: 'Controlled / uncontrolled active option' },
          { name: 'onValueChange', type: '(value: string) => void', default: '—', description: 'Fired when active segment changes' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Control height preset' },
          { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Stretch rail evenly across container width' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable all segments' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Icon View Switcher & Theme Mode"
        description="Pair icons with short labels for layout switchers or preference toggles."
        code={`<SegmentedControl
  aria-label="Layout view"
  value={view}
  onValueChange={setView}
  options={[
    { value: 'table', label: 'Table', icon: <Table weight="bold" size={14} /> },
    { value: 'grid', label: 'Grid', icon: <GridFour weight="bold" size={14} /> },
    { value: 'list', label: 'List', icon: <List weight="bold" size={14} /> },
  ]}
/>`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <SegmentedControl
            aria-label="Layout view"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'table', label: 'Table', icon: <Table weight="bold" size={14} /> },
              { value: 'grid', label: 'Grid', icon: <GridFour weight="bold" size={14} /> },
              { value: 'list', label: 'List', icon: <List weight="bold" size={14} /> },
            ]}
          />

          <SegmentedControl
            aria-label="Color theme"
            size="sm"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'light', label: 'Light', icon: <Sun weight="bold" size={14} /> },
              { value: 'dark', label: 'Dark', icon: <Moon weight="bold" size={14} /> },
            ]}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Time-Range & Status Toggles"
        description="Drive a summary card's figures directly off a segment's value — the classic 7D / 30D / 90D timeframe switch and an Active / Mitigated status toggle, each a small fixed set of 2–4 mutually exclusive options. Reach for SegmentedControl when the choices are few and always visible; see the note below for when StatusFilterBar is the better fit instead."
        code={`import { useState } from 'react';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';

const RANGE_METRICS = {
  '7d': { newFindings: 42, avgTimeToFix: '1.8d', scansRun: 9 },
  '30d': { newFindings: 168, avgTimeToFix: '2.4d', scansRun: 34 },
  '90d': { newFindings: 511, avgTimeToFix: '3.1d', scansRun: 97 },
};

const STATUS_COUNTS = {
  active: { count: 86, caption: 'Still exposed — needs remediation' },
  mitigated: { count: 214, caption: 'Resolved or accepted since last review' },
};

const [summaryRange, setSummaryRange] = useState('30d');
const [summaryStatus, setSummaryStatus] = useState('active');
const metrics = RANGE_METRICS[summaryRange];
const status = STATUS_COUNTS[summaryStatus];

<div className="flex flex-wrap items-center gap-4">
  <SegmentedControl
    aria-label="Time range"
    value={summaryRange}
    onValueChange={setSummaryRange}
    options={[
      { value: '7d', label: '7D' },
      { value: '30d', label: '30D' },
      { value: '90d', label: '90D' },
    ]}
  />
  <SegmentedControl
    aria-label="Finding status"
    value={summaryStatus}
    onValueChange={setSummaryStatus}
    options={[
      { value: 'active', label: 'Active' },
      { value: 'mitigated', label: 'Mitigated' },
    ]}
  />
</div>

<div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4">
  <p className="text-[length:var(--text-h2)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
    {status.count} {summaryStatus} findings
  </p>
  <p className="text-caption text-[var(--muted-foreground)]">{status.caption}</p>
  <div className="mt-3 flex gap-6 text-caption text-[var(--muted-foreground)]">
    <span>New in {summaryRange.toUpperCase()}: <strong className="text-[var(--foreground)]">{metrics.newFindings}</strong></span>
    <span>Avg time to fix: <strong className="text-[var(--foreground)]">{metrics.avgTimeToFix}</strong></span>
    <span>Scans run: <strong className="text-[var(--foreground)]">{metrics.scansRun}</strong></span>
  </div>
</div>`}
      >
        <div className="w-full max-w-xl space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <SegmentedControl
              aria-label="Time range"
              value={summaryRange}
              onValueChange={setSummaryRange}
              options={[
                { value: '7d', label: '7D' },
                { value: '30d', label: '30D' },
                { value: '90d', label: '90D' },
              ]}
            />
            <SegmentedControl
              aria-label="Finding status"
              value={summaryStatus}
              onValueChange={setSummaryStatus}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'mitigated', label: 'Mitigated' },
              ]}
            />
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4">
            <p className="text-[length:var(--text-h2)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
              {STATUS_COUNTS[summaryStatus].count} {summaryStatus} findings
            </p>
            <p className="text-caption text-[var(--muted-foreground)]">{STATUS_COUNTS[summaryStatus].caption}</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-caption text-[var(--muted-foreground)]">
              <span>New in {summaryRange.toUpperCase()}: <strong className="text-[var(--foreground)]">{RANGE_METRICS[summaryRange].newFindings}</strong></span>
              <span>Avg time to fix: <strong className="text-[var(--foreground)]">{RANGE_METRICS[summaryRange].avgTimeToFix}</strong></span>
              <span>Scans run: <strong className="text-[var(--foreground)]">{RANGE_METRICS[summaryRange].scansRun}</strong></span>
            </div>
          </div>

          <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
            <strong className="text-[var(--foreground)]">SegmentedControl vs StatusFilterBar:</strong> use SegmentedControl for a small fixed set of mutually-exclusive states (a timeframe, a binary toggle); use StatusFilterBar when options are category counts users filter a list by, often more than 4, with tones/icons per item.
          </p>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
