import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { ChartDataToggle } from 'invin-uix/ui/chart-data-toggle';
import { BarChart } from 'invin-uix/ui/chart';
import { Button } from 'invin-uix/ui/button';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { Separator } from 'invin-uix/ui/separator';

const eventsData = [
  { category: 'Malware', detected: 342, blocked: 338 },
  { category: 'Phishing', detected: 187, blocked: 180 },
  { category: 'DDoS', detected: 45, blocked: 45 },
  { category: 'Brute Force', detected: 892, blocked: 890 },
  { category: 'SQL Injection', detected: 67, blocked: 65 },
];

const CSV_TEXT = [
  'Category,Detected,Blocked',
  ...eventsData.map((r) => `${r.category},${r.detected},${r.blocked}`),
].join('\n');

function EventsChart() {
  return (
    <BarChart
      data={eventsData}
      xKey="category"
      bars={[
        { key: 'detected', name: 'Detected', color: 'var(--error)', radius: 4 },
        { key: 'blocked', name: 'Blocked', color: 'var(--ok)', radius: 4 },
      ]}
      height={220}
    />
  );
}

function EventsTable({ withCopy = false }) {
  return (
    <div className="space-y-2">
      {withCopy && (
        <div className="flex justify-end">
          <CopyButton value={CSV_TEXT} label="Copy CSV" size="sm" variant="outline" />
        </div>
      )}
      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Detected</TableHead>
              <TableHead>Blocked</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {eventsData.map((row) => (
              <TableRow key={row.category}>
                <TableCell>{row.category}</TableCell>
                <TableCell className="tabular-nums">{row.detected}</TableCell>
                <TableCell className="tabular-nums">{row.blocked}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function ChartDataToggleDemo() {
  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <ComponentPage
      name="Chart Data Toggle"
      description="Accessible disclosure control pairing any visual/chart with an exact-values data table fallback. Supports expanding the table beneath the chart ('below', default: 'Show data table' / 'Hide data table') or swapping the chart out ('replace': 'View as table' / 'View as chart')."
      importCode={`import { ChartDataToggle } from 'invin-uix/ui/chart-data-toggle';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Switch between below and replace modes, and left/right button alignment."
        controls={[
          {
            name: 'mode',
            type: 'select',
            label: 'Mode',
            default: 'below',
            options: [
              { value: 'below', label: 'Below (chart stays visible)' },
              { value: 'replace', label: 'Replace (chart swaps out)' },
            ],
          },
          {
            name: 'align',
            type: 'select',
            label: 'Toggle align',
            default: 'start',
            options: [
              { value: 'start', label: 'Start (left)' },
              { value: 'end', label: 'End (right)' },
            ],
          },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-2xl">
            <ChartDataToggle
              mode={props.mode}
              align={props.align}
              rowCount={eventsData.length}
              table={<EventsTable />}
            >
              <EventsChart />
            </ChartDataToggle>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Replace Mode + Copy CSV ───────────────────────────── */}
      <PlaygroundSection
        title="Replace Mode with Copyable CSV Table"
        description="In compact cards where vertical growth is undesirable, mode='replace' swaps the visual out for the exact-values table and pairs cleanly with a Copy CSV action."
        code={`<ChartDataToggle
  mode="replace"
  rowCount={events.length}
  table={<EventsTable withCopy />}
>
  <EventsChart />
</ChartDataToggle>`}
      >
        <div className="w-full max-w-2xl">
          <ChartDataToggle mode="replace" rowCount={eventsData.length} table={<EventsTable withCopy />}>
            <EventsChart />
          </ChartDataToggle>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Controlled + External Trigger + Custom Labels ─────── */}
      <PlaygroundSection
        title="Controlled State & Custom Labels"
        description="Drive open externally (for example, auto-revealing the table when a user clicks Inspect data) and customize toggle wording via labels."
        code={`const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Inspect exact values</Button>
<ChartDataToggle
  open={open}
  onOpenChange={setOpen}
  rowCount={events.length}
  labels={{ show: 'Inspect table', hide: 'Close table', rows: (n) => \`\${n} items\` }}
  table={table}
>
  {chart}
</ChartDataToggle>`}
      >
        <div className="w-full max-w-2xl space-y-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setControlledOpen((v) => !v)}>
              {controlledOpen ? 'Collapse externally' : 'Inspect exact values'}
            </Button>
          </div>
          <ChartDataToggle
            open={controlledOpen}
            onOpenChange={setControlledOpen}
            rowCount={eventsData.length}
            labels={{ show: 'Inspect table', hide: 'Close table', rows: (n) => `${n} items` }}
            table={<EventsTable />}
          >
            <EventsChart />
          </ChartDataToggle>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'children', type: 'ReactNode', default: '—', description: 'The chart or visual content', required: true },
          { name: 'table', type: 'ReactNode', default: '—', description: 'Accessible fallback data table', required: true },
          { name: 'rowCount', type: 'number', default: '—', description: 'Shown in toggle label (e.g. "(5 rows)")' },
          { name: 'open / defaultOpen / onOpenChange', type: '—', default: '— / false / —', description: 'Controlled/uncontrolled open state' },
          { name: 'mode', type: "'below' | 'replace'", default: "'below'", description: 'Keep chart visible or swap it out while open' },
          { name: 'align', type: "'start' | 'end'", default: "'start' / 'end'", description: "Defaults to 'start' in below mode, 'end' in replace mode" },
          { name: 'labels', type: '{ show?, hide?, rows?: (n) => string }', default: '—', description: 'Label overrides' },
          { name: 'ariaLabel', type: 'string', default: '—', description: 'Accessible name override for toggle button' },
        ]}
      />
    </ComponentPage>
  );
}
