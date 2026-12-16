import { useState } from 'react';
import { ComponentPage, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Wizard } from 'invin-uix/ui/wizard';
import { Input } from 'invin-uix/ui/input';
import { Label } from 'invin-uix/ui/label';
import { EmptyState } from 'invin-uix/ui/empty-state';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';
import { CheckCircle } from 'invin-uix/ui/icons';

export default function WizardDemo() {
  const [endpoint, setEndpoint] = useState('https://siem.invinsense.local/ingest');
  const [token, setToken] = useState('');
  const [resetKey, setResetKey] = useState(0);

  return (
    <ComponentPage
      name="Wizard"
      description="Multi-step workflow orchestrator composing Stepper with Back/Continue/Skip/Finish navigation, async per-step validation gates, and completion view."
      importCode={`import { Wizard } from 'invin-uix/ui/wizard';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Connector Onboarding Wizard"
        description="Step 1 validates endpoint URL, Step 2 is optional/skippable, Step 3 simulates async deployment."
        controls={[
          {
            name: 'stepperVariant',
            type: 'select',
            label: 'Stepper Variant',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'numbered', label: 'Numbered' },
              { value: 'dots', label: 'Dots' },
            ],
          },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-2xl">
            <Wizard
              key={resetKey}
              stepperVariant={props.stepperVariant}
              steps={[
                {
                  id: 'source',
                  title: 'Connect Endpoint',
                  description: 'Provide the collector ingest URL',
                  validateMessage: 'Please enter a valid HTTPS endpoint URL.',
                  onBeforeNext: () => endpoint.trim().startsWith('https://'),
                  content: (
                    <div className="space-y-2 max-w-md">
                      <Label htmlFor="wiz-endpoint" required>Ingest Endpoint URL</Label>
                      <Input
                        id="wiz-endpoint"
                        value={endpoint}
                        onChange={(e) => setEndpoint(e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                  ),
                },
                {
                  id: 'auth',
                  title: 'Optional Token',
                  description: 'Supply bearer auth if your endpoint requires it',
                  optional: true,
                  content: (
                    <div className="space-y-2 max-w-md">
                      <Label htmlFor="wiz-token">API Bearer Token</Label>
                      <Input
                        id="wiz-token"
                        type="password"
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="Optional secret token..."
                      />
                    </div>
                  ),
                },
                {
                  id: 'review',
                  title: 'Review & Deploy',
                  description: 'Confirm connector configuration before activation',
                  content: (
                    <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--secondary)]/50 p-3 text-body space-y-1">
                      <p><strong>Endpoint:</strong> {endpoint || '—'}</p>
                      <p><strong>Authentication:</strong> {token ? 'Bearer token configured' : 'Skipped / None'}</p>
                    </div>
                  ),
                },
              ]}
              onComplete={async () => {
                await new Promise((r) => setTimeout(r, 700));
              }}
              completedContent={
                <EmptyState
                  icon={<CheckCircle size={28} weight="bold" className="text-[var(--ok)]" />}
                  title="Connector Activated"
                  description={`Telemetry streaming enabled for ${endpoint}.`}
                  action={
                    <Button size="sm" variant="outline" onClick={() => setResetKey((k) => k + 1)}>
                      Run Wizard Again
                    </Button>
                  }
                />
              }
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'steps', type: 'WizardStepItem[]', default: '—', description: 'Step items (`id`, `title`, `description?`, `optional?`, `content`, `onBeforeNext?`)' },
          { name: 'activeStep / defaultStep', type: 'number', default: '0', description: 'Controlled / uncontrolled 0-based active index' },
          { name: 'onStepChange', type: '(step: number) => void', default: '—', description: 'Fired on step change' },
          { name: 'onComplete', type: '() => void | Promise<void>', default: '—', description: 'Final submit handler with busy lock' },
          { name: 'completedContent', type: 'ReactNode', default: '—', description: 'Rendered upon completion' },
          { name: 'clickableCompleted', type: 'boolean', default: 'true', description: 'Allow jumping back via Stepper header' },
        ]}
      />
    </ComponentPage>
  );
}
