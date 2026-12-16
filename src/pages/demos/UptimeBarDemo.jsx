import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { UptimeBar } from 'invin-uix/ui/uptime-bar';
import { Badge } from 'invin-uix/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { Separator } from 'invin-uix/ui/separator';

const buildFleetSegments = (degradedIdx, downtimeIdx) =>
  Array.from({ length: 12 }, (_, i) => ({
    id: `day-${i + 1}`,
    label: `Dec ${String(i + 3).padStart(2, '0')}`,
    status: i === downtimeIdx ? 'downtime' : i === degradedIdx ? 'degraded' : 'operational',
    uptime: i === downtimeIdx ? 88.4 : i === degradedIdx ? 97.2 : 100,
    incidents: i === downtimeIdx ? 1 : 0,
  }));

const CONNECTOR_HEALTH = [
  { name: 'GitLab Webhook Collector', status: 'Healthy', uptime: '99.77%', latency: '42 ms', segments: buildFleetSegments(8, -1) },
  { name: 'GitHub Enterprise Audit', status: 'Healthy', uptime: '100.00%', latency: '14 ms', segments: buildFleetSegments(-1, -1) },
  { name: 'Azure Event Hub Ingest', status: 'Degraded', uptime: '99.03%', latency: '318 ms', segments: buildFleetSegments(4, 9) },
];

const SAMPLE_SEGMENTS = [
  { id: 'd1', label: 'Dec 01', status: 'operational', uptime: 100 },
  { id: 'd2', label: 'Dec 02', status: 'operational', uptime: 100 },
  { id: 'd3', label: 'Dec 03', status: 'operational', uptime: 100 },
  { id: 'd4', label: 'Dec 04', status: 'degraded', uptime: 97.4, incidents: 1, note: 'Elevated ingest latency' },
  { id: 'd5', label: 'Dec 05', status: 'operational', uptime: 100 },
  { id: 'd6', label: 'Dec 06', status: 'maintenance', uptime: 100, note: 'Planned worker upgrade' },
  { id: 'd7', label: 'Dec 07', status: 'operational', uptime: 100 },
  { id: 'd8', label: 'Dec 08', status: 'operational', uptime: 100 },
  { id: 'd9', label: 'Dec 09', status: 'downtime', uptime: 86.2, incidents: 2, note: 'Region us-east failover' },
  { id: 'd10', label: 'Dec 10', status: 'operational', uptime: 100 },
  { id: 'd11', label: 'Dec 11', status: 'operational', uptime: 100 },
  { id: 'd12', label: 'Dec 12', status: 'operational', uptime: 100 },
  { id: 'd13', label: 'Dec 13', status: 'unknown', note: 'Telemetry offline' },
  { id: 'd14', label: 'Dec 14', status: 'operational', uptime: 100 },
];

export default function UptimeBarDemo() {
  const [selectedBucket, setSelectedBucket] = useState(null);

  return (
    <ComponentPage
      name="Uptime Bar"
      description="Multi-bucket availability strip for collectors, connectors, and core services with computed uptime %, single shared hover/focus tooltip, and arrow-key navigation."
      importCode={`import { UptimeBar } from 'invin-uix/ui/uptime-bar';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="UptimeBar Playground"
        description="Hover or focus bars (use Left/Right Arrow keys) to inspect individual bucket telemetry."
        controls={[
          {
            name: 'size',
            type: 'select',
            label: 'Bar Height',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
            ],
          },
          { name: 'showSummary', type: 'boolean', label: 'Show header summary', default: true },
          { name: 'showLegend', type: 'boolean', label: 'Show legend', default: true },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-xl space-y-3">
            <UptimeBar
              title="SIEM Event Collector (US-East)"
              segments={SAMPLE_SEGMENTS}
              startLabel="14 days ago"
              endLabel="Today"
              size={props.size}
              showSummary={props.showSummary}
              showLegend={props.showLegend}
              onSegmentClick={(seg) => setSelectedBucket(seg)}
            />
            {selectedBucket && (
              <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                Selected bucket: <strong className="text-[var(--foreground)]">{selectedBucket.label}</strong> ({selectedBucket.status})
              </p>
            )}
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'segments', type: 'UptimeSegment[]', default: '—', description: 'Ordered time buckets from oldest to newest' },
          { name: 'title', type: 'ReactNode', default: '—', description: 'Left header label' },
          { name: 'statusText', type: 'ReactNode', default: 'Auto % uptime', description: 'Custom right summary text' },
          { name: 'startLabel / endLabel', type: 'string', default: '—', description: 'Footer axis boundary labels' },
          { name: 'showSummary', type: 'boolean', default: 'true', description: 'Show header summary row' },
          { name: 'showLegend', type: 'boolean', default: 'false', description: 'Show status color legend' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Bar height preset' },
          { name: 'onSegmentClick', type: '(segment, index) => void', default: '—', description: 'Fired when a bucket button is clicked' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Service Fleet Overview"
        description="Compact strips stacked across microservices or telemetry agents."
        code={`<UptimeBar title="Auth Broker" segments={segments} size="sm" />`}
      >
        <div className="w-full max-w-xl space-y-4">
          <UptimeBar
            title="Authentication Broker"
            size="sm"
            segments={SAMPLE_SEGMENTS.slice(0, 12).map((s) => ({ ...s, status: 'operational', uptime: 100 }))}
            startLabel="12 days ago"
            endLabel="Now"
          />
          <UptimeBar
            title="Webhook Dispatcher"
            size="sm"
            segments={SAMPLE_SEGMENTS.slice(2)}
            startLabel="12 days ago"
            endLabel="Now"
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Real-World Example: Connector Health Table"
        description="Compact UptimeBar strips embedded inside table rows for SIEM/SOAR integration monitoring."
        code={`<TableCell>
  <div className="flex items-center gap-3">
    <UptimeBar segments={row.segments} size="sm" showSummary={false} className="w-[120px] shrink-0" />
    <span className="font-mono text-[12px] text-[var(--muted-foreground)]">{row.uptime}</span>
  </div>
</TableCell>`}
      >
        <div className="w-full max-w-2xl overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Connector</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>12-Day History</TableHead>
                <TableHead>Avg Latency</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CONNECTOR_HEALTH.map((row) => (
                <TableRow key={row.name}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>
                    <Badge variant={row.status === 'Healthy' ? 'success' : 'warning'} size="sm">
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3 min-w-[180px]">
                      <UptimeBar
                        segments={row.segments}
                        size="sm"
                        showSummary={false}
                        className="w-[120px] shrink-0"
                      />
                      <span className="font-mono text-[length:var(--text-caption)] tabular-nums text-[var(--muted-foreground)]">
                        {row.uptime}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                    {row.latency}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
