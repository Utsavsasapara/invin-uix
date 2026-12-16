import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Timestamp } from 'invin-uix/ui/timestamp';
import { Badge } from 'invin-uix/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { Separator } from 'invin-uix/ui/separator';

const TWO_MINUTES_AGO = new Date(Date.now() - 2 * 60_000);
const TWO_HOURS_AGO = new Date(Date.now() - 2 * 3600_000);
const IN_THREE_HOURS = new Date(Date.now() + 3 * 3600_000);

const EXECUTION_LOGS = [
  { id: '#1042', playbook: 'GITLAB: Protected Branch Guard', status: 'Failed', trigger: 'webhook', startedAt: new Date(Date.now() - 8 * 60_000) },
  { id: '#1041', playbook: 'Office 365 Account Lockout', status: 'Success', trigger: 'async_task', startedAt: new Date(Date.now() - 45 * 60_000) },
  { id: '#1040', playbook: 'AWS GuardDuty Quarantine', status: 'Success', trigger: 'schedule', startedAt: null },
];

export default function TimestampDemo() {
  return (
    <ComponentPage
      name="Timestamp"
      description="Semantic <time> element supporting relative formatting via Intl.RelativeTimeFormat, a shared 15s live ticker, exact local/UTC hover tooltips, and ISO copy."
      importCode={`import { Timestamp } from 'invin-uix/ui/timestamp';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Timestamp Playground"
        description="Hover or focus the timestamp to inspect exact local and UTC times."
        controls={[
          {
            name: 'format',
            type: 'select',
            label: 'Format',
            default: 'relative',
            options: [
              { value: 'relative', label: 'Relative' },
              { value: 'absolute', label: 'Absolute' },
              { value: 'datetime', label: 'Datetime (w/ seconds)' },
              { value: 'iso', label: 'ISO-8601' },
            ],
          },
          {
            name: 'relativeStyle',
            type: 'select',
            label: 'Relative Style',
            default: 'long',
            options: [
              { value: 'long', label: 'Long (2 minutes ago)' },
              { value: 'short', label: 'Short (2 min. ago)' },
              { value: 'narrow', label: 'Narrow (2m ago)' },
            ],
          },
          { name: 'showTooltip', type: 'boolean', label: 'Show exact tooltip', default: true },
          { name: 'copyable', type: 'boolean', label: 'Copy ISO button', default: true },
        ]}
      >
        {(props) => (
          <div className="flex flex-col items-center gap-3 text-[length:var(--text-body)]">
            <Timestamp
              value={TWO_MINUTES_AGO}
              format={props.format}
              relativeStyle={props.relativeStyle}
              showTooltip={props.showTooltip}
              copyable={props.copyable}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'value', type: 'Date | number | string | null', default: '—', description: 'Timestamp value' },
          { name: 'format', type: "'relative' | 'absolute' | 'datetime' | 'iso'", default: "'relative'", description: 'Primary display format' },
          { name: 'relativeStyle', type: "'long' | 'short' | 'narrow'", default: "'long'", description: 'Intl.RelativeTimeFormat verbosity' },
          { name: 'timeZone', type: 'string', default: 'Local', description: 'Optional IANA timezone (e.g. UTC)' },
          { name: 'live', type: 'boolean', default: 'true', description: 'Refresh relative output via shared global interval' },
          { name: 'showTooltip', type: 'boolean', default: 'true', description: 'Show local + UTC timestamp tooltip' },
          { name: 'copyable', type: 'boolean', default: 'false', description: 'Add copy-to-ISO button' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Audit & Telemetry Matrix"
        description="Consistent alignment across past events, upcoming schedules, UTC formatting, and missing values."
        code={`<Timestamp value={eventTime} copyable />
<Timestamp value={scheduledTime} relativeStyle="short" />
<Timestamp value={null} fallback="Never synced" />`}
      >
        <div className="grid w-full max-w-lg grid-cols-2 gap-3 text-[length:var(--text-label)]">
          <span className="text-[var(--muted-foreground)]">Last Alert Triggered</span>
          <Timestamp value={TWO_MINUTES_AGO} copyable />
          <span className="text-[var(--muted-foreground)]">Previous Scan</span>
          <Timestamp value={TWO_HOURS_AGO} />
          <span className="text-[var(--muted-foreground)]">Next Key Rotation</span>
          <Timestamp value={IN_THREE_HOURS} relativeStyle="short" />
          <span className="text-[var(--muted-foreground)]">UTC Audit Stamp</span>
          <Timestamp value={TWO_HOURS_AGO} format="datetime" timeZone="UTC" />
          <span className="text-[var(--muted-foreground)]">Decommissioned Node</span>
          <Timestamp value={null} fallback="Never synced" />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Real-World Example: Execution Audit Table"
        description="Semantic relative timestamps with copyable ISO strings inside dense operational log tables."
        code={`<TableCell>
  <Timestamp value={row.startedAt} copyable fallback="Pending" />
</TableCell>`}
      >
        <div className="w-full max-w-2xl overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Run ID</TableHead>
                <TableHead>Playbook</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Started At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {EXECUTION_LOGS.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                    {row.id}
                  </TableCell>
                  <TableCell className="font-medium">{row.playbook}</TableCell>
                  <TableCell>
                    <Badge variant={row.status === 'Success' ? 'success' : 'destructive'} size="sm">
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                    <Timestamp value={row.startedAt} copyable fallback="Scheduled" />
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
