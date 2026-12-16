import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { ConfirmDialog } from 'invin-uix/ui/confirm-dialog';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';

export default function ConfirmDialogDemo() {
  const [status, setStatus] = useState('');

  return (
    <ComponentPage
      name="Confirm Dialog"
      description="Async-safe confirmation dialog built on AlertDialog with loading lock, inline error recovery on rejection, and optional typed-text confirmation guard."
      importCode={`import { ConfirmDialog } from 'invin-uix/ui/confirm-dialog';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="ConfirmDialog Playground"
        description="Test destructive vs. standard variants and optional typed confirmation."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'destructive',
            options: [
              { value: 'destructive', label: 'Destructive' },
              { value: 'default', label: 'Default' },
            ],
          },
          { name: 'confirmText', type: 'text', label: 'Require Typed Text', default: 'DELETE' },
          { name: 'simulateError', type: 'boolean', label: 'Simulate Rejection', default: false },
        ]}
      >
        {(props) => (
          <ConfirmDialog
            trigger={
              <Button variant={props.variant === 'destructive' ? 'destructive' : 'primary'}>
                Open Confirm Dialog
              </Button>
            }
            variant={props.variant}
            title={props.variant === 'destructive' ? 'Delete detection rule?' : 'Apply policy changes?'}
            description="Async actions lock the modal until resolved and keep it open if an error occurs."
            confirmText={props.confirmText || undefined}
            confirmLabel={props.variant === 'destructive' ? 'Delete' : 'Apply'}
            onConfirm={() =>
              new Promise((resolve, reject) => {
                setTimeout(() => {
                  if (props.simulateError) reject(new Error('Permission denied by policy engine'));
                  else resolve();
                }, 900);
              })
            }
          />
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'open / defaultOpen', type: 'boolean', default: 'false', description: 'Controlled / uncontrolled open state' },
          { name: 'onOpenChange', type: '(open: boolean) => void', default: '—', description: 'Open state change callback' },
          { name: 'trigger', type: 'ReactNode', default: '—', description: 'Optional trigger element wrapped with AlertDialogTrigger' },
          { name: 'title', type: 'ReactNode (required)', default: '—', description: 'Modal heading' },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Supporting explanation' },
          { name: 'variant', type: "'default' | 'destructive'", default: "'default'", description: 'Visual tone and button style' },
          { name: 'confirmText', type: 'string', default: '—', description: 'Exact string required before confirm unlocks' },
          { name: 'onConfirm', type: '() => void | Promise<void>', default: '—', description: 'Sync or async confirmation handler' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'External loading lock' },
          { name: 'error', type: 'string', default: '—', description: 'External error message override' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Async Destructive Guard"
        description="Requires typing 'REVOKE' and simulates a 1-second API call."
        code={`<ConfirmDialog trigger={<Button variant="destructive">Revoke Key</Button>} title="Revoke API key?" variant="destructive" confirmText="REVOKE" onConfirm={async () => { await api.revoke(); }} />`}
      >
        <div className="flex items-center gap-4">
          <ConfirmDialog
            trigger={<Button variant="destructive">Revoke API Key</Button>}
            title="Revoke production API key?"
            description="All integrations using this token will immediately lose access."
            variant="destructive"
            confirmText="REVOKE"
            confirmLabel="Revoke Key"
            onConfirm={async () => {
              await new Promise((r) => setTimeout(r, 800));
              setStatus('API key revoked at ' + new Date().toLocaleTimeString());
            }}
          />
          {status && <span className="text-label text-[var(--ok)]">{status}</span>}
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
