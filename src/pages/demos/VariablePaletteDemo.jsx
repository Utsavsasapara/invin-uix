import { useState, useRef } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { VariablePalette } from 'invin-uix/ui/variable-palette';
import { Input } from 'invin-uix/ui/input';
import { Textarea } from 'invin-uix/ui/textarea';
import { Label } from 'invin-uix/ui/label';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Envelope } from 'invin-uix/ui/icons';

/* ─── Sample data (fictional only) ──────────────────────────────────────── */

const EMAIL_VARIABLES = [
  { key: '{{firstName}}', description: 'Recipient first name', group: 'Recipient', example: 'Alex' },
  { key: '{{email}}', description: 'Recipient email address', group: 'Recipient', example: 'alex@acme.example' },
  { key: '{{teamName}}', description: 'Assigned workspace team', group: 'Workspace', example: 'Platform Ops' },
  { key: '{{currentDate}}', description: 'Formatted send date', group: 'System', example: 'Dec 23, 2026' },
  { key: '{{actionUrl}}', description: 'One-time destination link', group: 'System', example: 'https://acme.example/verify' },
];

const SAMPLE_VALUES = {
  '{{firstName}}': 'Alex',
  '{{email}}': 'alex@acme.example',
  '{{teamName}}': 'Platform Ops',
  '{{currentDate}}': 'Dec 23, 2026',
  '{{actionUrl}}': 'https://acme.example/verify',
};

function substituteVariables(text) {
  return text.replace(/\{\{\w+\}\}/g, (token) => SAMPLE_VALUES[token] ?? token);
}

const CICD_VARIABLES = [
  { key: '${BUILD_NUMBER}', description: 'CI build counter', group: 'Pipeline', example: '482' },
  { key: '${COMMIT_SHA}', description: 'Short commit hash', group: 'Pipeline', example: 'a1b2c3d' },
  { key: '${BRANCH_NAME}', description: 'Source branch', group: 'Pipeline', example: 'release/2.4' },
  { key: '${DEPLOY_ENV}', description: 'Target environment', group: 'Deployment', example: 'staging' },
  { key: '${WEBHOOK_URL}', description: 'Inbound webhook endpoint', group: 'Deployment', example: 'https://hooks.acme.example/deploy' },
];

const ROTATED_SECRET_VARIABLE = [
  {
    key: '${WEBHOOK_SECRET}',
    description: 'Rotates automatically every 24h — read-only, cannot be copied from here',
    group: 'Secrets',
    example: '(hidden)',
  },
];

/* ─── Use case 1: cursor-aware email composer with live preview ─────────── */

function EmailComposer() {
  const [subject, setSubject] = useState('Welcome to {{teamName}}, {{firstName}}!');
  const [body, setBody] = useState(
    'Hi {{firstName}},\n\nYour access to {{teamName}} is ready. Confirm your email ({{email}}) by {{currentDate}}.\n\n{{actionUrl}}'
  );
  const [lastField, setLastField] = useState('body');
  const subjectRef = useRef(null);
  const bodyRef = useRef(null);

  const insertToken = (token) => {
    const isSubject = lastField === 'subject';
    const el = isSubject ? subjectRef.current : bodyRef.current;
    const current = isSubject ? subject : body;
    const setValue = isSubject ? setSubject : setBody;

    if (!el) {
      setValue((prev) => `${prev}${token}`);
      return;
    }

    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const next = `${current.slice(0, start)}${token}${current.slice(end)}`;
    setValue(next);

    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <div className="w-full space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,300px)_1fr] gap-4 items-start">
        <VariablePalette
          title="Email Variables"
          variables={EMAIL_VARIABLES}
          onInsert={insertToken}
          searchable
          helperText={`Inserting into: ${lastField === 'subject' ? 'Subject' : 'Body'}`}
        />

        <div className="space-y-3 min-w-0">
          <div className="space-y-1.5">
            <Label htmlFor="vp-subject">Subject</Label>
            <Input
              ref={subjectRef}
              id="vp-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              onFocus={() => setLastField('subject')}
              className="font-mono text-[length:var(--text-sm)]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="vp-body">Body</Label>
            <Textarea
              ref={bodyRef}
              id="vp-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onFocus={() => setLastField('body')}
              rows={6}
              className="font-mono text-[length:var(--text-sm)]"
            />
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="pt-4 pb-4 space-y-2">
          <div className="flex items-center gap-2">
            <Envelope weight="bold" style={{ width: 14, height: 14, color: 'var(--muted-foreground)' }} />
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              Live Preview
            </p>
          </div>
          <p className="text-[13px] font-semibold text-[var(--foreground)]">
            {substituteVariables(subject)}
          </p>
          <p className="text-[13px] text-[var(--foreground)] whitespace-pre-wrap">
            {substituteVariables(body)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

/* ─── Use case 2: CI/CD & webhook ${VAR} copy list ───────────────────────── */

function WebhookCopyList() {
  return (
    <div className="w-full max-w-lg space-y-3">
      <VariablePalette
        title="Webhook & CI/CD Fields"
        variant="list"
        searchable
        copyOnClick
        variables={CICD_VARIABLES}
        helperText="Click any row to copy the ${VAR} expression to your clipboard."
      />

      <VariablePalette
        title="Rotated Secret"
        variant="list"
        disabled
        variables={ROTATED_SECRET_VARIABLE}
        helperText="Disabled — this secret rotates automatically and cannot be copied manually."
      />
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default function VariablePaletteDemo() {
  return (
    <ComponentPage
      name="Variable Palette"
      description="Clickable monospace variable chips or grouped list rows for template editors, webhook payloads, notification builders, and workflow prompts. Supports cursor-aware insert, clipboard copy fallback, search, and example tooltips."
      importCode={`import { VariablePalette } from 'invin-uix/ui/variable-palette';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Template Composer with Cursor-Aware Insert"
        description="Track which field was last focused and insert each variable chip at that field's actual caret position. A Live Preview below substitutes sample values in real time as you type or insert."
        code={`import { useState, useRef } from 'react';
import { VariablePalette } from 'invin-uix/ui/variable-palette';
import { Input } from 'invin-uix/ui/input';
import { Textarea } from 'invin-uix/ui/textarea';
import { Label } from 'invin-uix/ui/label';
import { Card, CardContent } from 'invin-uix/ui/card';

const EMAIL_VARIABLES = [
  { key: '{{firstName}}', description: 'Recipient first name', group: 'Recipient', example: 'Alex' },
  { key: '{{email}}', description: 'Recipient email address', group: 'Recipient', example: 'alex@acme.example' },
  { key: '{{teamName}}', description: 'Assigned workspace team', group: 'Workspace', example: 'Platform Ops' },
  { key: '{{currentDate}}', description: 'Formatted send date', group: 'System', example: 'Dec 23, 2026' },
  { key: '{{actionUrl}}', description: 'One-time destination link', group: 'System', example: 'https://acme.example/verify' },
];

const SAMPLE_VALUES = {
  '{{firstName}}': 'Alex',
  '{{email}}': 'alex@acme.example',
  '{{teamName}}': 'Platform Ops',
  '{{currentDate}}': 'Dec 23, 2026',
  '{{actionUrl}}': 'https://acme.example/verify',
};

function substituteVariables(text) {
  return text.replace(/\\{\\{\\w+\\}\\}/g, (token) => SAMPLE_VALUES[token] ?? token);
}

function EmailComposer() {
  const [subject, setSubject] = useState('Welcome to {{teamName}}, {{firstName}}!');
  const [body, setBody] = useState(
    'Hi {{firstName}},\\n\\nYour access to {{teamName}} is ready. Confirm your email ({{email}}) by {{currentDate}}.\\n\\n{{actionUrl}}'
  );
  const [lastField, setLastField] = useState('body'); // 'subject' | 'body'
  const subjectRef = useRef(null);
  const bodyRef = useRef(null);

  // Insert at the real caret position of whichever field was last focused
  const insertToken = (token) => {
    const isSubject = lastField === 'subject';
    const el = isSubject ? subjectRef.current : bodyRef.current;
    const current = isSubject ? subject : body;
    const setValue = isSubject ? setSubject : setBody;

    if (!el) {
      setValue((prev) => \`\${prev}\${token}\`);
      return;
    }

    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const next = \`\${current.slice(0, start)}\${token}\${current.slice(end)}\`;
    setValue(next);

    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <div className="space-y-4">
      <VariablePalette
        title="Email Variables"
        variables={EMAIL_VARIABLES}
        onInsert={insertToken}
        searchable
        helperText={\`Inserting into: \${lastField === 'subject' ? 'Subject' : 'Body'}\`}
      />

      <Label htmlFor="subject">Subject</Label>
      <Input
        ref={subjectRef}
        id="subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        onFocus={() => setLastField('subject')}
      />

      <Label htmlFor="body">Body</Label>
      <Textarea
        ref={bodyRef}
        id="body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onFocus={() => setLastField('body')}
        rows={6}
      />

      {/* Live preview — substitutes sample values as you type/insert */}
      <Card>
        <CardContent className="space-y-2 pt-4 pb-4">
          <p className="text-[13px] font-semibold">{substituteVariables(subject)}</p>
          <p className="text-[13px] whitespace-pre-wrap">{substituteVariables(body)}</p>
        </CardContent>
      </Card>
    </div>
  );
}`}
      >
        <EmailComposer />
      </PlaygroundSection>

      <PlaygroundSection
        title="CI/CD & Webhook ${VAR} Copy List"
        description="A searchable, copy-to-clipboard list for pipeline and webhook payload fields — omit onInsert and pass copyOnClick so each row copies its ${VAR} expression and shows a brief confirmation. The palette-level disabled prop freezes an entire group (e.g. a rotated secret) with a reason in its helper text."
        code={`import { VariablePalette } from 'invin-uix/ui/variable-palette';

const CICD_VARIABLES = [
  { key: '\${BUILD_NUMBER}', description: 'CI build counter', group: 'Pipeline', example: '482' },
  { key: '\${COMMIT_SHA}', description: 'Short commit hash', group: 'Pipeline', example: 'a1b2c3d' },
  { key: '\${BRANCH_NAME}', description: 'Source branch', group: 'Pipeline', example: 'release/2.4' },
  { key: '\${DEPLOY_ENV}', description: 'Target environment', group: 'Deployment', example: 'staging' },
  { key: '\${WEBHOOK_URL}', description: 'Inbound webhook endpoint', group: 'Deployment', example: 'https://hooks.acme.example/deploy' },
];

const ROTATED_SECRET_VARIABLE = [
  {
    key: '\${WEBHOOK_SECRET}',
    description: 'Rotates automatically every 24h — read-only, cannot be copied from here',
    group: 'Secrets',
    example: '(hidden)',
  },
];

// Clicking a row copies its \${VAR} token to the clipboard (no onInsert passed)
<VariablePalette
  title="Webhook & CI/CD Fields"
  variant="list"
  searchable
  copyOnClick
  variables={CICD_VARIABLES}
  helperText="Click any row to copy the \${VAR} expression to your clipboard."
/>

// palette-level \`disabled\` freezes every row — use the helper text to say why
<VariablePalette
  title="Rotated Secret"
  variant="list"
  disabled
  variables={ROTATED_SECRET_VARIABLE}
  helperText="Disabled — this secret rotates automatically and cannot be copied manually."
/>`}
      >
        <WebhookCopyList />
      </PlaygroundSection>

      <PropsTable
        props={[
          { name: 'variables', type: 'VariableItem[]', default: '—', description: 'Array of { key, description?, group?, example? } entries', required: true },
          { name: 'onInsert', type: '(key: string, variable: VariableItem) => void', default: '—', description: 'Called with the clicked variable\u2019s key and full item; when omitted, clicking copies the key to the clipboard instead' },
          { name: 'copyOnClick', type: 'boolean', default: '!onInsert', description: 'Force clipboard-copy behavior on click even if onInsert is also provided' },
          { name: 'variant', type: "'chips' | 'list'", default: "'chips'", description: 'Inline wrapping chips, or a stacked, groupable row list' },
          { name: 'searchable', type: 'boolean', default: 'false', description: 'Shows a SearchInput that filters by key, description, or group' },
          { name: 'title', type: 'string', default: "'Available Variables'", description: 'Heading label above the palette' },
          { name: 'helperText', type: 'string', default: '—', description: 'Guidance note rendered below the palette' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables every item in the palette (there is no per-item disabled field)' },
          { name: 'labels', type: 'Partial<VariablePaletteLabels>', default: '—', description: 'Overrides for built-in strings (search placeholder, Inserted/Copied labels, empty-search message)' },
        ]}
      />
    </ComponentPage>
  );
}
