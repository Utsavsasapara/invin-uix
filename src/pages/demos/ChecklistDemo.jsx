import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Checklist } from 'invin-uix/ui/checklist';
import { Separator } from 'invin-uix/ui/separator';

export default function ChecklistDemo() {
  const [checkedIds, setCheckedIds] = useState(['mfa']);
  const [lastAction, setLastAction] = useState('');

  return (
    <ComponentPage
      name="Checklist"
      description="Interactive task and readiness checklist with live completion progress, required badges, inline action CTAs, collapsible body, and hide-completed filtering."
      importCode={`import { Checklist } from 'invin-uix/ui/checklist';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Checklist Playground"
        description="Experiment with progress header, hide-completed filter, collapsible body, and density."
        controls={[
          { name: 'showProgress', type: 'boolean', label: 'Show progress', default: true },
          { name: 'allowHideCompleted', type: 'boolean', label: 'Hide completed filter', default: true },
          { name: 'collapsible', type: 'boolean', label: 'Collapsible', default: false },
          {
            name: 'variant',
            type: 'select',
            label: 'Density',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'compact', label: 'Compact' },
            ],
          },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-xl">
            <Checklist
              title="Security Posture Onboarding"
              description="Complete required baseline controls before activating production alerting."
              showProgress={props.showProgress}
              allowHideCompleted={props.allowHideCompleted}
              collapsible={props.collapsible}
              variant={props.variant}
              checkedIds={checkedIds}
              onCheckedChange={(ids) => setCheckedIds(ids)}
              items={[
                {
                  id: 'mfa',
                  title: 'Enforce Admin MFA',
                  description: 'Require FIDO2 or authenticator app on all operator accounts.',
                  required: true,
                  meta: '~2 min',
                },
                {
                  id: 'siem',
                  title: 'Connect CloudTrail Collector',
                  description: 'Stream AWS audit events into Invinsense ingestion.',
                  required: true,
                  meta: '~5 min',
                  actionLabel: 'Configure',
                  onAction: () => setLastAction('Opened CloudTrail setup'),
                },
                {
                  id: 'sla',
                  title: 'Define High-Severity SLA Timer',
                  description: 'Notify SOC lead if triage exceeds 15 minutes.',
                  actionLabel: 'Edit SLA',
                  onAction: () => setLastAction('Opened SLA rules'),
                },
                {
                  id: 'digest',
                  title: 'Enable Weekly Executive Digest',
                  description: 'Email automated compliance posture summary every Monday.',
                },
              ]}
            />
            {lastAction && (
              <p className="mt-2 text-caption text-[var(--muted-foreground)]">
                Action triggered: <strong className="text-[var(--foreground)]">{lastAction}</strong>
              </p>
            )}
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'items', type: 'ChecklistItem[]', default: '—', description: 'Task items (`id`, `title`, `description?`, `required?`, `actionLabel?`, `onAction?`)' },
          { name: 'checkedIds / defaultCheckedIds', type: 'string[]', default: 'from items', description: 'Controlled / uncontrolled checked item IDs' },
          { name: 'onCheckedChange', type: '(ids, item, checked) => void', default: '—', description: 'Fired when task state changes' },
          { name: 'onItemToggle', type: '(id, next) => boolean | Promise', default: '—', description: 'Async validation hook to allow or reject toggle' },
          { name: 'showProgress', type: 'boolean', default: 'true', description: 'Shows header progress bar and completion ratio' },
          { name: 'collapsible', type: 'boolean', default: 'false', description: 'Enables collapse/expand toggle in header' },
          { name: 'allowHideCompleted', type: 'boolean', default: 'false', description: 'Adds button to hide/show finished items' },
          { name: 'variant', type: "'default' | 'compact'", default: "'default'", description: 'Row vertical density' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Read-Only Audit Snapshot"
        description="Use readOnly for system-verified compliance checks where completion is driven by telemetry."
        code={`<Checklist
  title="Automated SOC 2 Gate"
  readOnly
  items={[
    { id: 'enc', title: 'Encryption at rest verified', checked: true },
    { id: 'backup', title: 'Daily immutable snapshots', checked: true },
    { id: 'pentest', title: 'Annual penetration report uploaded', checked: false, required: true },
  ]}
/>`}
      >
        <div className="w-full max-w-xl">
          <Checklist
            title="Automated SOC 2 Gate"
            readOnly
            variant="compact"
            items={[
              { id: 'enc', title: 'Encryption at rest verified', checked: true },
              { id: 'backup', title: 'Daily immutable snapshots', checked: true },
              { id: 'pentest', title: 'Annual penetration report uploaded', checked: false, required: true },
            ]}
          />
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
