import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { InlineEdit } from 'invin-uix/ui/inline-edit';
import { Badge } from 'invin-uix/ui/badge';
import { Timestamp } from 'invin-uix/ui/timestamp';
import { Separator } from 'invin-uix/ui/separator';

export default function InlineEditDemo() {
  const [ruleName, setRuleName] = useState('Suspicious PowerShell Encoded Execution');
  const [ruleNote, setRuleNote] = useState(
    'Triggers when powershell.exe launches with -EncodedCommand outside maintenance hours.'
  );
  const [incidentSummary, setIncidentSummary] = useState('Lateral Movement via SMB Admin Share');

  return (
    <ComponentPage
      name="Inline Edit"
      description="Click-to-edit display-to-input toggle with single-line and multiline modes, client validation, Enter/Escape handling, and async saving state."
      importCode={`import { InlineEdit } from 'invin-uix/ui/inline-edit';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="InlineEdit Playground"
        description="Click the text below to edit, press Enter to save or Escape to discard."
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
          { name: 'showActions', type: 'boolean', label: 'Show Check/Cancel buttons', default: true },
          { name: 'saveOnBlur', type: 'boolean', label: 'Save on blur', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-md rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4">
            <p className="mb-1 text-[length:var(--text-caption)] font-medium text-[var(--muted-foreground)]">
              Detection Rule Title
            </p>
            <InlineEdit
              label="Detection Rule Title"
              value={ruleName}
              size={props.size}
              showActions={props.showActions}
              saveOnBlur={props.saveOnBlur}
              disabled={props.disabled}
              validate={(val) => (!val ? 'Rule title cannot be empty' : null)}
              onSave={async (next) => {
                await new Promise((r) => setTimeout(r, 400));
                setRuleName(next);
              }}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'value / defaultValue', type: 'string', default: "''", description: 'Controlled or initial editable text' },
          { name: 'onSave', type: '(nextValue: string) => void | Promise<void>', default: '—', description: 'Commit handler with async save lock' },
          { name: 'validate', type: '(val: string) => string | null | undefined', default: '—', description: 'Sync validation error provider' },
          { name: 'multiline', type: 'boolean', default: 'false', description: 'Switches editor to multiline textarea (Ctrl/Cmd+Enter saves)' },
          { name: 'showActions', type: 'boolean', default: 'true', description: 'Render Check / Cancel buttons' },
          { name: 'saveOnBlur', type: 'boolean', default: 'false', description: 'Commit draft on blur' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Multiline Notes & Empty Fallback"
        description="Inspector drawer descriptions support multiline editing and empty placeholder copy."
        code={`<InlineEdit multiline label="Analyst Note" value={note} onSave={setNote} />`}
      >
        <div className="w-full max-w-md space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] p-4">
          <div>
            <p className="mb-1 text-[length:var(--text-caption)] font-medium text-[var(--muted-foreground)]">
              Analyst Triage Note (Multiline — Ctrl/Cmd+Enter saves)
            </p>
            <InlineEdit
              multiline
              label="Analyst Triage Note"
              value={ruleNote}
              onSave={setRuleNote}
            />
          </div>
          <Separator />
          <div>
            <p className="mb-1 text-[length:var(--text-caption)] font-medium text-[var(--muted-foreground)]">
              Optional Owner Tag
            </p>
            <InlineEdit
              label="Owner Tag"
              defaultValue=""
              emptyText="Click to assign owner..."
            />
          </div>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Real-World Example: Incident Inspector Header"
        description="Click the incident title or analyst notes directly inside a SOC alert detail panel."
        code={`<InlineEdit size="lg" label="Incident Title" value={title} onSave={setTitle} />`}
      >
        <div className="w-full max-w-lg space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="destructive" size="sm">High Severity</Badge>
              <span className="font-mono text-[length:var(--text-caption)] text-[var(--muted-foreground)]">INC-2048</span>
            </div>
            <Timestamp value={new Date(Date.now() - 14 * 60_000)} copyable />
          </div>
          <InlineEdit
            size="lg"
            label="Incident Title"
            value={incidentSummary}
            onSave={setIncidentSummary}
            validate={(v) => (!v ? 'Incident title is required' : null)}
          />
          <InlineEdit
            multiline
            size="sm"
            label="Analyst Triage Findings"
            value={ruleNote}
            onSave={setRuleNote}
          />
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
