import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { MentionInput } from 'invin-uix/ui/mention-input';
import { Avatar, AvatarFallback } from 'invin-uix/ui/avatar';
import { Separator } from 'invin-uix/ui/separator';

const analystTriggers = [
  {
    char: '@',
    options: [
      { id: 'u1', label: 'alice.chen', description: 'SOC Analyst L2' },
      { id: 'u2', label: 'bob.martins', description: 'SOC Analyst L1' },
      { id: 'u3', label: 'carol.singh', description: 'Incident Commander' },
      { id: 'team-ir', label: 'team-ir', description: 'Incident Response Team' },
      { id: 'team-threat-intel', label: 'team-threat-intel', description: 'Threat Intel Team' },
    ],
  },
  {
    char: '#',
    options: [
      { id: 'sev-critical', label: 'sev-critical', description: 'Severity: Critical' },
      { id: 'sev-high', label: 'sev-high', description: 'Severity: High' },
      { id: 'sev-medium', label: 'sev-medium', description: 'Severity: Medium' },
      { id: 'playbook-ransomware', label: 'playbook-ransomware', description: 'Playbook: Ransomware Response' },
      { id: 'playbook-phishing', label: 'playbook-phishing', description: 'Playbook: Phishing Response' },
    ],
  },
];

const timelineTriggers = [
  {
    char: '@',
    options: [
      { id: 'u1', label: 'alice.chen', description: 'SOC Analyst L2' },
      { id: 'u3', label: 'carol.singh', description: 'Incident Commander' },
      { id: 'team-ir', label: 'team-ir', description: 'Incident Response Team' },
    ],
  },
];

export default function MentionInputDemo() {
  const [value, setValue] = useState('Reviewing the incident now, ');
  const [mentions, setMentions] = useState([]);

  const recordMention = (mention) => setMentions((prev) => [mention, ...prev].slice(0, 5));

  return (
    <ComponentPage
      name="Mention Input"
      description="A Textarea with an @ / # (or any configured trigger) suggestion popover for mentioning analysts and teams, or tagging severities and playbooks, inline. Reach for it anywhere a free-text note benefits from structured references — incident comments, handoff notes, and timeline entries."
      importCode={`import { MentionInput } from 'invin-uix/ui/mention-input';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >

      {/* ─── Interactive Playground ────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Type @ for analysts/teams or # for severity and playbook tags. Toggle Controlled off to see the field manage its own text while onMention still reports every insertion."
        controls={[
          { name: 'maxSuggestions', label: 'Max suggestions', type: 'number', default: 5, min: 1, max: 8 },
          { name: 'controlled', label: 'Controlled', type: 'boolean', default: true },
          { name: 'disabled', label: 'Disabled', type: 'boolean', default: false },
        ]}
      >
        {(props) => (
          <div className="space-y-3 w-full max-w-lg">
            <MentionInput
              key={props.controlled ? 'controlled' : 'uncontrolled'}
              triggers={analystTriggers}
              maxSuggestions={props.maxSuggestions}
              disabled={props.disabled}
              placeholder="Type @ to mention an analyst/team, # to tag severity or playbook..."
              minRows={3}
              onMention={recordMention}
              {...(props.controlled
                ? { value, onChange: setValue }
                : { defaultValue: 'Escalating to ' })}
            />

            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30 p-3 min-h-[96px]">
              <p className="text-[12px] font-medium text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Recent mentions log
              </p>
              {mentions.length === 0 ? (
                <p className="text-caption text-[var(--muted-foreground-faint)]">
                  Insert a mention to see its structured record (trigger, id, label, start/end offsets) here.
                </p>
              ) : (
                <ul className="space-y-1">
                  {mentions.map((m, i) => (
                    <li key={i} className="text-caption font-mono text-[var(--foreground)]">
                      {`{ trigger: '${m.trigger}', id: '${m.id}', label: '${m.label}', start: ${m.start}, end: ${m.end} }`}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Props Table ────────────────────────────────────────── */}
      <PropsTable
        props={[
          { name: 'value / defaultValue', type: 'string', default: "''", description: 'Controlled / uncontrolled text value' },
          { name: 'onChange', type: '(value: string) => void', default: '—', description: 'Fired whenever the text changes, mention insertions included' },
          { name: 'triggers', type: 'MentionTrigger[]', default: '—', description: "Trigger characters and the options each one offers, e.g. '@' for people/teams, '#' for tags" },
          { name: 'onMention', type: '(mention: Mention) => void', default: '—', description: 'Fired once, at insertion time, with the trigger, the chosen id/label, and the text offsets it occupied' },
          { name: 'maxSuggestions', type: 'number', default: '6', description: 'Max suggestions shown at once' },
          { name: 'renderOption', type: '(option: MentionOption, trigger: string) => ReactNode', default: '—', description: 'Render custom suggestion row content instead of the default label/description' },
          { name: '...rest', type: 'TextareaProps', default: '—', description: 'Every other Textarea prop passes through — size, error, success, showCount, autoResize, minRows/maxRows, clearable, disabled, etc.' },
        ]}
      />

      <Separator variant="bold" />

      {/* ─── Real-world Use Cases ───────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common incident response note-taking patterns.</p>
      </div>

      <PlaygroundSection
        title="Incident Timeline Comment"
        description="Custom suggestion rows (avatar initials + role) make it clear who or what each @ mention resolves to before it's inserted."
        code={`import { MentionInput } from 'invin-uix/ui/mention-input';
import { Avatar, AvatarFallback } from 'invin-uix/ui/avatar';

const triggers = [
  {
    char: '@',
    options: [
      { id: 'u1', label: 'alice.chen', description: 'SOC Analyst L2' },
      { id: 'u3', label: 'carol.singh', description: 'Incident Commander' },
      { id: 'team-ir', label: 'team-ir', description: 'Incident Response Team' },
    ],
  },
];

<MentionInput
  triggers={triggers}
  placeholder="Add a timeline comment, @ to mention an analyst or team..."
  renderOption={(option, trigger) => (
    <div className="flex items-center gap-2">
      <Avatar size="xs">
        <AvatarFallback>{option.label.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate">{trigger}{option.label}</p>
        <p className="truncate text-caption text-muted-foreground">{option.description}</p>
      </div>
    </div>
  )}
/>`}
      >
        <div className="w-full max-w-lg">
          <MentionInput
            triggers={timelineTriggers}
            placeholder="Add a timeline comment, @ to mention an analyst or team..."
            minRows={2}
            renderOption={(option, trigger) => (
              <div className="flex items-center gap-2">
                <Avatar size="xs">
                  <AvatarFallback>{option.label.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[length:var(--text-body)]">{trigger}{option.label}</p>
                  <p className="truncate text-[length:var(--text-caption)] text-[var(--muted-foreground)]">{option.description}</p>
                </div>
              </div>
            )}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Playbook Handoff Note"
        description="autoResize keeps the field compact until a shift-handoff note grows; showCount + maxLength keeps it bounded for the next on-call analyst."
        code={`<MentionInput
  triggers={triggers}
  placeholder="Summarize open actions for the next on-call..."
  autoResize
  minRows={2}
  maxRows={8}
  showCount
  maxLength={300}
/>`}
      >
        <div className="w-full max-w-lg">
          <MentionInput
            triggers={analystTriggers}
            placeholder="Summarize open actions for the next on-call..."
            autoResize
            minRows={2}
            maxRows={8}
            showCount
            maxLength={300}
          />
        </div>
      </PlaygroundSection>

    </ComponentPage>
  );
}
