import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { DurationInput, formatDurationSummary } from 'invin-uix/ui/duration-input';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';

export default function DurationInputDemo() {
  const [ttlSeconds, setTtlSeconds] = useState(900);
  const [submittedPayload, setSubmittedPayload] = useState(null);

  return (
    <ComponentPage
      name="Duration Input"
      description="Normalized TTL, timeout, and retention input emitting canonical seconds while letting users switch units, type shorthands (15m, 2h), or pick presets."
      importCode={`import { DurationInput } from 'invin-uix/ui/duration-input';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="DurationInput Playground"
        description="Type a number, enter shorthand like '2h', step with ArrowUp/ArrowDown, or switch units."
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
          { name: 'presets', type: 'boolean', label: 'Quick presets', default: true },
          { name: 'showSummary', type: 'boolean', label: 'Show normalized summary', default: true },
          { name: 'clearable', type: 'boolean', label: 'Clearable', default: true },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-sm space-y-3">
            <DurationInput
              label="Session Timeout"
              description="Clamped between 60 seconds and 7 days."
              value={ttlSeconds}
              onChange={setTtlSeconds}
              minSeconds={60}
              maxSeconds={604800}
              size={props.size}
              presets={props.presets}
              showSummary={props.showSummary}
              clearable={props.clearable}
              disabled={props.disabled}
            />
            <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Canonical value: {ttlSeconds ?? 'null'} sec ({ttlSeconds ? formatDurationSummary(ttlSeconds) : 'empty'})
            </p>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'value / defaultValue', type: 'number | null', default: 'null', description: 'Duration in canonical seconds' },
          { name: 'onChange', type: '(seconds: number | null) => void', default: '—', description: 'Emits canonical seconds' },
          { name: 'units', type: "('ms' | 's' | 'm' | 'h' | 'd')[]", default: "['s','m','h','d']", description: 'Units exposed in dropdown' },
          { name: 'minSeconds / maxSeconds', type: 'number', default: '0 / —', description: 'Clamping range in canonical seconds' },
          { name: 'presets', type: 'DurationPreset[] | boolean', default: 'false', description: 'Quick preset pills (5m, 15m, 1h, 24h)' },
          { name: 'showSummary', type: 'boolean', default: 'true', description: 'Displays normalized multi-unit hint' },
          { name: 'error / success', type: 'string', default: '—', description: 'Validation message and styling' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Validation & Compact Form States"
        description="Built-in validation state parity with Input and Select."
        code={`<DurationInput label="Webhook Retry" defaultValue={30} error="Minimum retry interval is 60 seconds" />`}
      >
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
          <DurationInput
            label="Webhook Retry"
            defaultValue={30}
            error="Minimum interval is 60s"
          />
          <DurationInput
            label="Audit Log Retention"
            defaultValue={2592000}
            success="Compliant with 30-day policy"
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Real-World Example: SOAR Runner Timeout Form"
        description="Standard HTML form submission automatically posts canonical seconds via hidden inputs regardless of selected display units."
        code={`<form onSubmit={handleSubmit}>
  <DurationInput name="executionTimeoutSec" label="Playbook Timeout" defaultValue={300} presets />
  <DurationInput name="retryBackoffSec" label="Retry Backoff" defaultValue={60} />
  <Button type="submit" size="sm">Apply Policy</Button>
</form>`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            setSubmittedPayload({
              executionTimeoutSec: fd.get('executionTimeoutSec'),
              retryBackoffSec: fd.get('retryBackoffSec'),
            });
          }}
          className="w-full max-w-xl space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DurationInput
              name="executionTimeoutSec"
              label="Playbook Timeout"
              defaultValue={300}
              minSeconds={30}
              presets
            />
            <DurationInput
              name="retryBackoffSec"
              label="Retry Backoff"
              defaultValue={60}
              minSeconds={5}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button type="submit" size="sm">Apply Policy</Button>
            {submittedPayload && (
              <span className="font-mono text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                Submitted JSON: {JSON.stringify(submittedPayload)}
              </span>
            )}
          </div>
        </form>
      </PlaygroundSection>
    </ComponentPage>
  );
}
