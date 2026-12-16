import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Countdown } from 'invin-uix/ui/countdown';
import { Separator } from 'invin-uix/ui/separator';

const DEFAULT_MAINTENANCE_TARGET = new Date(Date.now() + 2 * 86400_000 + 14 * 3600_000 + 35 * 60_000);

export default function CountdownDemo() {
  return (
    <ComponentPage
      name="Countdown"
      description="Monospace SLA deadline, session timeout, OTP resend, and maintenance window timer with warning/critical thresholds and pause/reset controls."
      importCode={`import { Countdown } from 'invin-uix/ui/countdown';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Countdown Playground"
        description="Experiment with format, visual variant, size, and interactive controls."
        controls={[
          {
            name: 'format',
            type: 'select',
            label: 'Format',
            default: 'mm:ss',
            options: [
              { value: 'auto', label: 'Auto' },
              { value: 'hh:mm:ss', label: 'HH:MM:SS' },
              { value: 'mm:ss', label: 'MM:SS' },
              { value: 'compact', label: 'Compact' },
              { value: 'blocks', label: 'Blocks' },
            ],
          },
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'inline',
            options: [
              { value: 'inline', label: 'Inline' },
              { value: 'badge', label: 'Badge' },
              { value: 'card', label: 'Card' },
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
              { value: 'lg', label: 'Large' },
            ],
          },
          { name: 'showControls', type: 'boolean', label: 'Show controls', default: true },
        ]}
      >
        {(props) => (
          <div className="flex flex-col items-center gap-4">
            <Countdown
              label="SLA Response Window"
              seconds={125}
              warningThresholdSec={120}
              criticalThresholdSec={30}
              format={props.format}
              variant={props.variant}
              size={props.size}
              showControls={props.showControls}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'targetDate / seconds', type: 'Date | number | string / number', default: '—', description: 'Target timestamp or duration in seconds' },
          { name: 'format', type: "'auto' | 'hh:mm:ss' | 'mm:ss' | 'compact' | 'blocks'", default: "'auto'", description: 'Formatted output layout' },
          { name: 'variant', type: "'inline' | 'badge' | 'card'", default: "'inline'", description: 'Visual container style' },
          { name: 'warningThresholdSec', type: 'number', default: '—', description: 'Seconds left to trigger warning state + indicator' },
          { name: 'criticalThresholdSec', type: 'number', default: '—', description: 'Seconds left to trigger critical state + indicator' },
          { name: 'showControls', type: 'boolean', default: 'false', description: 'Display Pause/Resume and Reset buttons' },
          { name: 'onExpire', type: '() => void', default: '—', description: 'Fired once when timer reaches 0' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Maintenance Window & Threshold States"
        description="Compare multi-day block tiles against SLA warning and critical badges."
        code={`<Countdown variant="card" format="blocks" label="Scheduled Upgrade" targetDate={maintenanceTarget} />
<Countdown variant="badge" format="mm:ss" label="Session Timeout" seconds={95} warningThresholdSec={120} />
<Countdown variant="badge" format="mm:ss" label="Token Expiry" seconds={22} criticalThresholdSec={30} />`}
      >
        <div className="flex flex-col items-start gap-4">
          <Countdown
            variant="card"
            format="blocks"
            label="Scheduled Cluster Maintenance"
            targetDate={DEFAULT_MAINTENANCE_TARGET}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Countdown
              variant="badge"
              format="mm:ss"
              label="Session lock in"
              seconds={95}
              warningThresholdSec={120}
            />
            <Countdown
              variant="badge"
              format="mm:ss"
              label="OTP expires in"
              seconds={22}
              criticalThresholdSec={30}
            />
          </div>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
