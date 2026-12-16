import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { LogViewer } from 'invin-uix/ui/log-viewer';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';

const INITIAL_LOGS = [
  { id: '1', timestamp: '10:00:01.102', level: 'info', source: 'soar', message: 'Playbook #482 initialized for incident INC-2026-0412' },
  { id: '2', timestamp: '10:00:01.418', level: 'debug', source: 'enrichment', message: 'Resolved asset owner: sec-ops@invinsense.local' },
  { id: '3', timestamp: '10:00:02.005', level: 'warn', source: 'dns', message: 'High resolver latency (412ms) on internal lookup' },
  { id: '4', timestamp: '10:00:02.670', level: 'info', source: 'firewall', message: 'Applying egress block rule for 185.220.101.1' },
  { id: '5', timestamp: '10:00:03.112', level: 'error', source: 'edr-agent', message: 'Host prod-edge-04 failed containment ACK (timeout 3000ms)' },
  { id: '6', timestamp: '10:00:03.890', level: 'info', source: 'soar', message: 'Escalated to Tier-2 analyst queue' },
];

export default function LogViewerDemo() {
  const [logs, setLogs] = useState(INITIAL_LOGS);

  const appendLog = () => {
    const levels = ['info', 'warn', 'error', 'debug'];
    const level = levels[logs.length % levels.length];
    const now = new Date().toTimeString().slice(0, 8);
    setLogs((prev) => [
      ...prev,
      {
        id: String(prev.length + 1),
        timestamp: now,
        level,
        source: 'stream',
        message: `Live event #${prev.length + 1} processed (${level.toUpperCase()})`,
      },
    ]);
  };

  return (
    <ComponentPage
      name="Log Viewer"
      description="Virtualized streaming log console built on @tanstack/react-virtual with search, severity filtering, timestamp toggle, pause/follow auto-scroll, and copy."
      importCode={`import { LogViewer } from 'invin-uix/ui/log-viewer';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="LogViewer Playground"
        description="Toggle search bar, severity filters, timestamps, and viewport height."
        controls={[
          { name: 'searchable', type: 'boolean', label: 'Searchable', default: true },
          { name: 'showLevelFilter', type: 'boolean', label: 'Level Filter', default: true },
          { name: 'showTimestamps', type: 'boolean', label: 'Timestamps', default: true },
          { name: 'height', type: 'number', label: 'Height (px)', default: 280, min: 180, max: 500 },
        ]}
      >
        {(props) => (
          <div className="w-full space-y-3">
            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={appendLog}>
                Append Sample Log
              </Button>
            </div>
            <LogViewer
              title="Playbook Execution Stream"
              logs={logs}
              searchable={props.searchable}
              showLevelFilter={props.showLevelFilter}
              showTimestamps={props.showTimestamps}
              height={props.height}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'logs', type: 'LogEntry[] (required)', default: '—', description: 'Array of { id?, timestamp?, level?, source?, message }' },
          { name: 'title', type: 'string', default: '—', description: 'Optional header label' },
          { name: 'height', type: 'number', default: '360', description: 'Scrollable viewport height in px' },
          { name: 'searchable', type: 'boolean', default: 'true', description: 'Show text search input' },
          { name: 'showLevelFilter', type: 'boolean', default: 'true', description: 'Show severity filter pills' },
          { name: 'showTimestamps', type: 'boolean', default: 'true', description: 'Initial timestamp visibility' },
          { name: 'follow', type: 'boolean', default: 'true', description: 'Auto-scroll on new log entries' },
          { name: 'virtualized', type: 'boolean', default: 'true', description: 'Use @tanstack/react-virtual row virtualization' },
          { name: 'copyable', type: 'boolean', default: 'true', description: 'Show copy button for filtered logs' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Compact Read-Only Stream"
        description="Hide toolbar filters for embedded drawer log previews."
        code={`<LogViewer logs={logs} searchable={false} showLevelFilter={false} height={200} />`}
      >
        <LogViewer logs={INITIAL_LOGS} searchable={false} showLevelFilter={false} height={200} />
      </PlaygroundSection>
    </ComponentPage>
  );
}
