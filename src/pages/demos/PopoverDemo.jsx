import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Popover, PopoverTrigger, PopoverContent, PopoverClose, MetricInfoContent } from 'invin-uix/ui/popover';
import { Button } from 'invin-uix/ui/button';
import { Input } from 'invin-uix/ui/input';
import { Label } from 'invin-uix/ui/label';
import { Separator } from 'invin-uix/ui/separator';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Switch } from 'invin-uix/ui/switch';
import { StatusBadge } from 'invin-uix/ui/badge';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { Toaster, toast } from 'invin-uix/ui/toast';
import { Gear, Funnel, ShareNetwork, Bell, Info } from 'invin-uix/ui/icons';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from 'invin-uix/ui/table';

const slaRows = [
  { service: 'Northwind Ingest API', target: '99.9%', current: '99.97%', status: 'ok', statusText: 'Met' },
  { service: 'Northwind Auth Gateway', target: '99.9%', current: '99.42%', status: 'degraded', statusText: 'At risk' },
  { service: 'Acme Event Bus', target: '99.5%', current: '98.61%', status: 'error', statusText: 'Breached' },
];

export default function PopoverDemo() {
  const [controlledOpen, setControlledOpen] = useState(false);
  const [fontSize, setFontSize] = useState('13.5px');
  const [lineHeight, setLineHeight] = useState('1.5');
  const [compactMode, setCompactMode] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');

  return (
    <ComponentPage
      name="Popover"
      description="Floating panel triggered by click, positioned relative to a trigger element. Built on Radix — portal rendering, focus trap, keyboard dismiss (Escape), outside-click dismiss. For forms, settings, and contextual content."
      importCode={`import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from 'invin-uix/ui/popover';`}
    >
      <Toaster position="top-right" />

      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Popover Playground"
        description="Experiment with different popover configurations."
        controls={[
          {
            name: 'side',
            type: 'select',
            label: 'Side',
            default: 'bottom',
            options: [
              { value: 'top', label: 'Top' },
              { value: 'bottom', label: 'Bottom' },
              { value: 'left', label: 'Left' },
              { value: 'right', label: 'Right' },
            ],
          },
          {
            name: 'align',
            type: 'select',
            label: 'Align',
            default: 'center',
            options: [
              { value: 'start', label: 'Start' },
              { value: 'center', label: 'Center' },
              { value: 'end', label: 'End' },
            ],
          },
          { name: 'sideOffset', type: 'number', label: 'Side Offset', default: 4, min: 0, max: 20 },
        ]}
      >
        {(props) => (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">Open Popover</Button>
            </PopoverTrigger>
            <PopoverContent side={props.side} align={props.align} sideOffset={props.sideOffset}>
              <div className="space-y-2">
                <p className="text-[var(--foreground)] font-[600]">Popover Content</p>
                <p className="text-[var(--muted-foreground)]">This is a sample popover. Click outside or press Escape to close.</p>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'align', type: "'start' | 'center' | 'end'", default: "'center'", description: 'Horizontal alignment relative to trigger (on PopoverContent)' },
          { name: 'sideOffset', type: 'number (px)', default: '4', description: 'Gap between trigger and popover (on PopoverContent)' },
          { name: 'side', type: "'top' | 'bottom' | 'left' | 'right'", default: "'bottom'", description: 'Which side to appear on (auto-flips if no space)' },
          { name: 'open', type: 'boolean', default: '—', description: 'Controlled open state (on Popover root)' },
          { name: 'onOpenChange', type: '(open: boolean) => void', default: '—', description: 'Open/close callback (on Popover root)' },
        ]}
      />

      <Separator variant="bold" />

      {/* ─── Basic ──────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Basic"
        description="Click trigger to open. Click outside or press Escape to close."
        code={`<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Open Popover</Button>
  </PopoverTrigger>
  <PopoverContent>
    <p>Any content here — forms, lists, settings.</p>
  </PopoverContent>
</Popover>`}
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Open Popover</Button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="space-y-2">
              <p className="text-[var(--foreground)] font-[600]">Popover Title</p>
              <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Any content here — forms, lists, settings panels. Click outside or press Escape to close.</p>
            </div>
          </PopoverContent>
        </Popover>
      </PlaygroundSection>

      {/* ─── Alignment ──────────────────────────────────────────── */}
      <PlaygroundSection
        title="Alignment"
        description="Control horizontal alignment relative to the trigger."
        code={`<PopoverContent align="start">...</PopoverContent>
<PopoverContent align="center">...</PopoverContent>
<PopoverContent align="end">...</PopoverContent>`}
      >
        <div className="flex flex-wrap gap-3">
          {['start', 'center', 'end'].map(align => (
            <Popover key={align}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">{align}</Button>
              </PopoverTrigger>
              <PopoverContent align={align}>
                <p className="text-[var(--foreground)]">Aligned to <strong className="text-[var(--accent)]">{align}</strong></p>
              </PopoverContent>
            </Popover>
          ))}
        </div>
      </PlaygroundSection>

      {/* ─── Side ───────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Side"
        description="Choose which side the popover appears on. Auto-flips if no space."
        code={`<PopoverContent side="top">...</PopoverContent>
<PopoverContent side="bottom">...</PopoverContent>
<PopoverContent side="left">...</PopoverContent>
<PopoverContent side="right">...</PopoverContent>`}
      >
        <div className="flex flex-wrap gap-3">
          {['top', 'bottom', 'left', 'right'].map(side => (
            <Popover key={side}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">{side}</Button>
              </PopoverTrigger>
              <PopoverContent side={side} align="center">
                <p className="text-[var(--foreground)]">Side: <strong className="text-[var(--accent)]">{side}</strong></p>
              </PopoverContent>
            </Popover>
          ))}
        </div>
      </PlaygroundSection>

      {/* ─── Controlled ─────────────────────────────────────────── */}
      <PlaygroundSection
        title="Controlled open state"
        description="Drive the open state externally with open/onOpenChange — e.g. to open a popover from a keyboard shortcut, close it after an async action completes, or sync it with a parent form's state."
        code={`const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger asChild>
    <Button variant="outline">Open Popover</Button>
  </PopoverTrigger>
  <PopoverContent>
    <p>Controlled externally — open is {String(open)}.</p>
    <Button size="sm" onClick={() => setOpen(false)}>Close from inside</Button>
  </PopoverContent>
</Popover>
<Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Open from outside</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Popover open={controlledOpen} onOpenChange={setControlledOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline">Open Popover</Button>
            </PopoverTrigger>
            <PopoverContent>
              <div className="space-y-2">
                <p className="text-[var(--foreground)] font-[600]">Controlled</p>
                <p className="text-[var(--muted-foreground)]">
                  open is <code className="font-mono text-[var(--foreground)]">{String(controlledOpen)}</code>
                </p>
                <Button size="sm" onClick={() => setControlledOpen(false)}>Close from inside</Button>
              </div>
            </PopoverContent>
          </Popover>
          <Button variant="ghost" size="sm" onClick={() => setControlledOpen(true)}>
            Open from outside
          </Button>
          <span className="text-caption text-[var(--muted-foreground)]">
            open = <code className="font-mono">{String(controlledOpen)}</code>
          </span>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Use Cases ──────────────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common patterns.</p>
      </div>

      <PlaygroundSection
        title="Quick settings"
        description="Compact settings form in a popover — no need for a full dialog."
        code={`const [fontSize, setFontSize] = useState('13.5px');

<Popover>
  <PopoverTrigger asChild>
    <Button variant="ghost" size="icon-sm" aria-label="Display settings"><Gear weight="bold" /></Button>
  </PopoverTrigger>
  <PopoverContent align="start">
    <Label>Font size</Label>
    <Input value={fontSize} onChange={(e) => setFontSize(e.target.value)} size="sm" />
    {/* ...Line height, Compact mode... */}
    <PopoverClose asChild>
      <Button size="sm" fullWidth onClick={() => toast({ title: 'Display settings applied' })}>
        Apply
      </Button>
    </PopoverClose>
  </PopoverContent>
</Popover>`}
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Display settings"><Gear weight="bold" style={{ width: 14, height: 14 }} /></Button>
          </PopoverTrigger>
          <PopoverContent align="start">
            <div className="space-y-3">
              <p className="text-[var(--foreground)] font-[600]">Display</p>
              <div className="space-y-1.5">
                <Label>Font size</Label>
                <Input value={fontSize} onChange={(e) => setFontSize(e.target.value)} size="sm" />
              </div>
              <div className="space-y-1.5">
                <Label>Line height</Label>
                <Input value={lineHeight} onChange={(e) => setLineHeight(e.target.value)} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <Label>Compact mode</Label>
                <Switch size="sm" checked={compactMode} onCheckedChange={setCompactMode} />
              </div>
              <PopoverClose asChild>
                <Button
                  size="sm"
                  fullWidth
                  onClick={() =>
                    toast({
                      title: 'Display settings applied',
                      description: `${fontSize} · line height ${lineHeight}${compactMode ? ' · compact mode' : ''}`,
                      variant: 'success',
                    })
                  }
                >
                  Apply
                </Button>
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </PlaygroundSection>

      <PlaygroundSection
        title="Notification panel"
        description="Bell icon trigger with notification list inside."
        code={`<Popover>
  <PopoverTrigger asChild>
    <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell weight="bold" /></Button>
  </PopoverTrigger>
  <PopoverContent align="end">
    {/* notification list */}
  </PopoverContent>
</Popover>`}
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell weight="bold" style={{ width: 14, height: 14 }} /></Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[var(--foreground)] font-[600]">Notifications</p>
                <Button variant="ghost" size="sm">Mark all read</Button>
              </div>
              <Separator className="my-0" />
              {[
                { text: 'New deployment completed', time: '2m ago' },
                { text: 'Alice commented on PR #42', time: '15m ago' },
                { text: 'Security scan passed', time: '1h ago' },
              ].map((n, i) => (
                <div key={i} className="py-1.5 cursor-pointer hover:bg-[var(--secondary)] -mx-2 px-2 rounded-md">
                  <p className="text-[var(--foreground)]">{n.text}</p>
                  <p className="text-[10px] text-[var(--muted-foreground-faint)]">{n.time}</p>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </PlaygroundSection>

      <PlaygroundSection
        title="Share popover"
        description="Copy-link pattern with a share popover."
        code={`<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline" size="sm"><ShareNetwork weight="bold" /> Share</Button>
  </PopoverTrigger>
  <PopoverContent>
    <Input defaultValue="https://app.invin.io/..." readOnly />
    <CopyButton value="https://app.invin.io/..." size="sm" />
  </PopoverContent>
</Popover>`}
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm"><ShareNetwork weight="bold" style={{ width: 14, height: 14 }} /> Share</Button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="space-y-3">
              <p className="text-[var(--foreground)] font-[600]">Share link</p>
              <p className="text-[var(--muted-foreground)] text-[var(--muted-foreground)]">Anyone with this link can view.</p>
              <div className="flex gap-2">
                <Input defaultValue="https://app.invin.io/project/abc" readOnly size="sm" className="flex-1" />
                <CopyButton value="https://app.invin.io/project/abc" size="sm" />
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </PlaygroundSection>

      <PlaygroundSection
        title="Funnel popover"
        description="Compact filter form that doesn't need a full sheet."
        code={`const [status, setStatus] = useState('');

<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline" size="sm"><Funnel weight="bold" /> Funnel</Button>
  </PopoverTrigger>
  <PopoverContent align="start">
    <Input value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All" />
    {/* ...other filter inputs... */}
    <Button variant="outline" onClick={() => { setStatus(''); toast({ title: 'Filters reset' }); }}>
      Reset
    </Button>
    <PopoverClose asChild>
      <Button onClick={() => toast({ title: 'Filters applied' })}>Apply</Button>
    </PopoverClose>
  </PopoverContent>
</Popover>`}
      >
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm"><Funnel weight="bold" style={{ width: 14, height: 14 }} /> Funnel</Button>
          </PopoverTrigger>
          <PopoverContent align="start">
            <div className="space-y-3">
              <p className="text-[var(--foreground)] font-[600]">Filters</p>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Input
                  placeholder="All"
                  size="sm"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Assigned to</Label>
                <Input
                  placeholder="Anyone"
                  size="sm"
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setFilterStatus('');
                    setFilterAssignee('');
                    toast({ title: 'Filters reset', variant: 'info' });
                  }}
                >
                  Reset
                </Button>
                <PopoverClose asChild>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      toast({
                        title: 'Filters applied',
                        description: `Status: ${filterStatus || 'All'} · Assigned to: ${filterAssignee || 'Anyone'}`,
                        variant: 'success',
                      })
                    }
                  >
                    Apply
                  </Button>
                </PopoverClose>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── MetricInfoContent ──────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">MetricInfoContent</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">
          A ready-made content block for computed KPIs and composite scores — compose it inside any{' '}
          <code className="text-[length:var(--text-caption)]">PopoverContent</code>. Shows a formula block,
          color-coded threshold bands, configurable positive/negative driver lists, and a footnote. Use it to make a
          number on a dashboard explain itself without sending the viewer to a doc.
        </p>
      </div>

      <PlaygroundSection
        title="Composite KPI Cards — Standard & Inverted Tones"
        description="Pair MetricInfoContent with a KPI readout card. Use positiveTone / negativeTone to flip the semantic color when a rising number is good (Service Health Score) versus when a rising number is bad (Exposure Score)."
        code={`import { Popover, PopoverTrigger, PopoverContent, MetricInfoContent } from 'invin-uix/ui/popover';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Button } from 'invin-uix/ui/button';
import { Info } from 'invin-uix/ui/icons';

// Standard tone: higher is better, so positiveTone="ok" and negativeTone="error"
<Card>
  <CardContent className="p-4">
    <div className="flex items-center justify-between gap-2">
      <span className="text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
        Service Health Score
      </span>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="How Service Health Score is calculated">
            <Info weight="bold" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end">
          <MetricInfoContent
            title="Service Health Score"
            description="Average availability and latency rating across active production services."
            formula="sum(service_scores) / count(services)"
            scale={[
              { range: '90–100', label: 'Healthy', tone: 'ok' },
              { range: '70–89', label: 'Degraded', tone: 'warning' },
              { range: '0–69', label: 'Critical', tone: 'error' },
            ]}
            positiveLabel="Improves score"
            positiveTone="ok"
            positiveDrivers={['Fast p95 latency', 'Zero failed checks']}
            negativeLabel="Lowers score"
            negativeTone="error"
            negativeDrivers={['Error spikes', 'Unplanned downtime']}
            footnote="Refreshed every 5 minutes."
          />
        </PopoverContent>
      </Popover>
    </div>
    <p className="m-0 mt-2 text-[length:var(--text-display)] font-bold tabular-nums text-[var(--ok)]">
      94 / 100
    </p>
  </CardContent>
</Card>

// Inverted tone: higher is worse, so positiveTone="error" and negativeTone="ok"
<Card>
  <CardContent className="p-4">
    <div className="flex items-center justify-between gap-2">
      <span className="text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
        Exposure Score
      </span>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="How Exposure Score is calculated">
            <Info weight="bold" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end">
          <MetricInfoContent
            title="Exposure Score"
            description="Composite exposure index on a 0 (lowest) to 100 (highest) scale."
            formula="base_avg + repeat_adjustment"
            scale={[
              { range: '0–20', label: 'Low', tone: 'ok' },
              { range: '21–60', label: 'Moderate', tone: 'warning' },
              { range: '61–100', label: 'Critical', tone: 'error' },
            ]}
            positiveLabel="Raises exposure"
            positiveTone="error"
            positiveDrivers={['Open critical findings', 'Delayed remediation']}
            negativeLabel="Reduces exposure"
            negativeTone="ok"
            negativeDrivers={['Patched systems', 'Completed reviews']}
            footnote="Recalculated nightly from the latest exposure scan."
          />
        </PopoverContent>
      </Popover>
    </div>
    <p className="m-0 mt-2 text-[length:var(--text-display)] font-bold tabular-nums text-[var(--error)]">
      62 / 100
    </p>
  </CardContent>
</Card>`}
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                  Service Health Score
                </span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label="How Service Health Score is calculated">
                      <Info weight="bold" style={{ width: 14, height: 14 }} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end">
                    <MetricInfoContent
                      title="Service Health Score"
                      description="Average availability and latency rating across active production services."
                      formula="sum(service_scores) / count(services)"
                      scale={[
                        { range: '90–100', label: 'Healthy', tone: 'ok' },
                        { range: '70–89', label: 'Degraded', tone: 'warning' },
                        { range: '0–69', label: 'Critical', tone: 'error' },
                      ]}
                      positiveLabel="Improves score"
                      positiveTone="ok"
                      positiveDrivers={['Fast p95 latency', 'Zero failed checks']}
                      negativeLabel="Lowers score"
                      negativeTone="error"
                      negativeDrivers={['Error spikes', 'Unplanned downtime']}
                      footnote="Refreshed every 5 minutes."
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <p className="m-0 mt-2 text-[length:var(--text-display)] font-bold tabular-nums text-[var(--ok)]">
                94 / 100
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                  Exposure Score
                </span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label="How Exposure Score is calculated">
                      <Info weight="bold" style={{ width: 14, height: 14 }} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end">
                    <MetricInfoContent
                      title="Exposure Score"
                      description="Composite exposure index on a 0 (lowest) to 100 (highest) scale."
                      formula="base_avg + repeat_adjustment"
                      scale={[
                        { range: '0–20', label: 'Low', tone: 'ok' },
                        { range: '21–60', label: 'Moderate', tone: 'warning' },
                        { range: '61–100', label: 'Critical', tone: 'error' },
                      ]}
                      positiveLabel="Raises exposure"
                      positiveTone="error"
                      positiveDrivers={['Open critical findings', 'Delayed remediation']}
                      negativeLabel="Reduces exposure"
                      negativeTone="ok"
                      negativeDrivers={['Patched systems', 'Completed reviews']}
                      footnote="Recalculated nightly from the latest exposure scan."
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <p className="m-0 mt-2 text-[length:var(--text-display)] font-bold tabular-nums text-[var(--error)]">
                62 / 100
              </p>
            </CardContent>
          </Card>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Table Column Header Trigger"
        description="Drop a plain icon trigger directly inside a Table column header so viewers can check the SLA formula and threshold bands without leaving the row they're reading."
        code={`import { Popover, PopoverTrigger, PopoverContent, MetricInfoContent } from 'invin-uix/ui/popover';
import { Button } from 'invin-uix/ui/button';
import { StatusBadge } from 'invin-uix/ui/badge';
import { Info } from 'invin-uix/ui/icons';
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from 'invin-uix/ui/table';

const slaRows = [
  { service: 'Northwind Ingest API', target: '99.9%', current: '99.97%', status: 'ok', statusText: 'Met' },
  { service: 'Northwind Auth Gateway', target: '99.9%', current: '99.42%', status: 'degraded', statusText: 'At risk' },
  { service: 'Acme Event Bus', target: '99.5%', current: '98.61%', status: 'error', statusText: 'Breached' },
];

<Table bordered="outline">
  <TableHeader>
    <TableRow>
      <TableHead>Service</TableHead>
      <TableHead>
        <span className="inline-flex items-center gap-1">
          SLA Target
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="How SLA Compliance is calculated">
                <Info weight="bold" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start">
              <MetricInfoContent
                title="SLA Compliance"
                description="Percentage of total monitored minutes each service was available, measured against its committed service-level target."
                formula="(available_minutes / total_minutes) × 100"
                scale={[
                  { range: '99.9–100%', label: 'Met', tone: 'ok' },
                  { range: '99.0–99.89%', label: 'At risk', tone: 'warning' },
                  { range: '<99.0%', label: 'Breached', tone: 'error' },
                ]}
                footnote="Recalculated hourly from uptime monitor checks."
              />
            </PopoverContent>
          </Popover>
        </span>
      </TableHead>
      <TableHead>Current Uptime</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {slaRows.map((row) => (
      <TableRow key={row.service}>
        <TableCell>{row.service}</TableCell>
        <TableCell>{row.target}</TableCell>
        <TableCell className="tabular-nums">{row.current}</TableCell>
        <TableCell>
          <StatusBadge status={row.status} text={row.statusText} />
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`}
      >
        <Table bordered="outline">
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  SLA Target
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label="How SLA Compliance is calculated">
                        <Info weight="bold" style={{ width: 14, height: 14 }} />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start">
                      <MetricInfoContent
                        title="SLA Compliance"
                        description="Percentage of total monitored minutes each service was available, measured against its committed service-level target."
                        formula="(available_minutes / total_minutes) × 100"
                        scale={[
                          { range: '99.9–100%', label: 'Met', tone: 'ok' },
                          { range: '99.0–99.89%', label: 'At risk', tone: 'warning' },
                          { range: '<99.0%', label: 'Breached', tone: 'error' },
                        ]}
                        footnote="Recalculated hourly from uptime monitor checks."
                      />
                    </PopoverContent>
                  </Popover>
                </span>
              </TableHead>
              <TableHead>Current Uptime</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slaRows.map((row) => (
              <TableRow key={row.service}>
                <TableCell>{row.service}</TableCell>
                <TableCell>{row.target}</TableCell>
                <TableCell className="tabular-nums">{row.current}</TableCell>
                <TableCell>
                  <StatusBadge status={row.status} text={row.statusText} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PlaygroundSection>

      <PlaygroundSection
        title="Custom Text Trigger"
        description="Any trigger element works — here a plain text button reading exactly what a viewer would ask out loud. Pair with side='right' when the trigger sits at the left edge of a layout."
        code={`import { Popover, PopoverTrigger, PopoverContent, MetricInfoContent } from 'invin-uix/ui/popover';
import { Button } from 'invin-uix/ui/button';

<div className="flex items-center gap-3">
  <span className="text-[length:var(--text-display)] font-bold tabular-nums text-[var(--foreground)]">
    87
  </span>
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="ghost" size="sm">How is this calculated?</Button>
    </PopoverTrigger>
    <PopoverContent side="right">
      <MetricInfoContent
        title="Composite Reliability Index"
        description="Blends SLA attainment, incident recurrence, and mean time to recovery into a single 0–100 reliability score."
        formula="(sla_weight × sla_score) + (mttr_weight × mttr_score) + (recurrence_weight × recurrence_score)"
        scale={[
          { range: '85–100', label: 'Reliable', tone: 'ok' },
          { range: '60–84', label: 'Watch', tone: 'warning' },
          { range: '0–59', label: 'At risk', tone: 'error' },
        ]}
      />
    </PopoverContent>
  </Popover>
</div>`}
      >
        <div className="flex items-center gap-3">
          <span className="text-[length:var(--text-display)] font-bold tabular-nums text-[var(--foreground)]">
            87
          </span>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm">How is this calculated?</Button>
            </PopoverTrigger>
            <PopoverContent side="right">
              <MetricInfoContent
                title="Composite Reliability Index"
                description="Blends SLA attainment, incident recurrence, and mean time to recovery into a single 0–100 reliability score."
                formula="(sla_weight × sla_score) + (mttr_weight × mttr_score) + (recurrence_weight × recurrence_score)"
                scale={[
                  { range: '85–100', label: 'Reliable', tone: 'ok' },
                  { range: '60–84', label: 'Watch', tone: 'warning' },
                  { range: '0–59', label: 'At risk', tone: 'error' },
                ]}
              />
            </PopoverContent>
          </Popover>
        </div>
      </PlaygroundSection>

      <PropsTable
        title="MetricInfoContent props"
        props={[
          { name: 'title', type: 'string', default: '—', description: 'Heading', required: true },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Plain-language summary' },
          { name: 'formula', type: 'string', default: '—', description: 'Monospace formula block' },
          { name: 'scale', type: 'MetricScaleBand[]', default: '—', description: 'Color-coded legend bands (range, label, tone)' },
          { name: 'positiveDrivers / negativeDrivers', type: 'string[]', default: '—', description: 'Two-column driver bullet lists' },
          { name: 'positiveLabel / negativeLabel', type: 'string', default: "'Increases metric' / 'Decreases metric'", description: 'Headings above the driver lists' },
          { name: 'positiveTone / negativeTone', type: "'ok' | 'warning' | 'error' | 'info' | 'accent' | 'neutral'", default: "'ok' / 'error'", description: 'Customizes heading colors — flip for inverted metrics where a rising number is bad' },
          { name: 'footnote', type: 'ReactNode', default: '—', description: 'Footer helper line' },
          { name: 'className', type: 'string', default: '—', description: 'Extra classes on the root' },
        ]}
      />

    </ComponentPage>
  );
}
