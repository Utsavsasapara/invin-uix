import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { SettingsList, SettingsGroup, SettingsItem } from 'invin-uix/ui/settings-list';
import { Button } from 'invin-uix/ui/button';
import { Switch } from 'invin-uix/ui/switch';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from 'invin-uix/ui/drawer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from 'invin-uix/ui/dialog';
import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';
import {
  Key,
  Users,
  ListChecks,
  Sparkle,
  Envelope,
  ShieldCheck,
  ArrowSquareOut,
  CreditCard,
  WebhooksLogo,
} from 'invin-uix/ui/icons';

/* ─── Static demo data ────────────────────────────────────────────────────── */

const API_KEY_ROWS = [
  { id: 'ci-pipeline', label: 'CI/CD pipeline', description: 'Build runners push deploy status and read release metadata.' },
  { id: 'reporting-export', label: 'Reporting export', description: 'Nightly job that pulls usage and billing reports.' },
  { id: 'webhook-relay', label: 'Webhook relay', description: 'Forwards platform alerts to Slack and PagerDuty.' },
];

const API_KEY_COLUMNS = [
  { id: 'read', label: 'Read' },
  { id: 'write', label: 'Write' },
  { id: 'delete', label: 'Delete' },
];

const API_KEY_IMPLIED = { write: ['read'], delete: ['read'] };

const DEFAULT_API_KEY_GRANTS = {
  'ci-pipeline': ['read', 'write'],
  'reporting-export': ['read'],
};

const SCIM_ENDPOINT = 'https://scim.acme.example/v2';

function createScimToken() {
  const part = () => Math.random().toString(36).slice(2, 10);
  return `scim_live_${part()}${part()}`;
}

const AI_PROVIDERS = [
  { value: 'openai', label: 'OpenAI-compatible' },
  { value: 'azure', label: 'Azure OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'self-hosted', label: 'Self-hosted (Ollama)' },
];

const GUIDES = [
  {
    id: 'spf',
    title: 'SPF record guide',
    description: 'Authorize Northwind to send mail on behalf of your domain.',
    steps: [
      'Open your DNS provider and create a new TXT record on your root domain.',
      'Paste the value below exactly as shown — do not add a second SPF record.',
      'Save and allow up to 48 hours for propagation, then re-check status here.',
    ],
    configLabel: 'TXT record',
    config: 'v=spf1 include:mail.acme.example ~all',
  },
  {
    id: 'dkim',
    title: 'DKIM signing guide',
    description: 'Cryptographically sign outbound mail so inboxes can verify it.',
    steps: [
      'Generate a DKIM key pair from your mail provider if you have not already.',
      'Add the selector TXT record below to your DNS zone.',
      'Trigger a test send and confirm the "dkim=pass" header on the received message.',
    ],
    configLabel: 'TXT record (selector: default)',
    config: 'default._domainkey.acme.example TXT "v=DKIM1; k=rsa; p=MIGfMA0GCSq..."',
  },
  {
    id: 'smtp',
    title: 'Custom SMTP guide',
    description: 'Route delivery through your own relay instead of the shared pool.',
    steps: [
      'Create a dedicated sending user on your SMTP relay with a scoped password.',
      'Enter the host and credentials below in your delivery settings.',
      'Send a test digest and confirm it arrives from the expected sender address.',
    ],
    configLabel: 'Relay config',
    config: 'host: smtp.acme.example\nport: 587 (STARTTLS)\nuser: notifications@acme.example',
  },
];

const AUDIT_EVENTS = [
  { who: 'Alex Rivera', action: 'Exported workspace usage report', when: '10m ago' },
  { who: 'Samira Chen', action: 'Updated weekly digest schedule', when: '2h ago' },
  { who: 'Morgan Lee', action: 'Rotated CI/CD pipeline key', when: '1d ago' },
];

export default function SettingsListDemo() {
  /* API keys — Drawer + PermissionMatrix */
  const [apiKeyGrants, setApiKeyGrants] = useState(DEFAULT_API_KEY_GRANTS);
  const [apiKeyDraft, setApiKeyDraft] = useState(DEFAULT_API_KEY_GRANTS);
  const [apiKeysDrawerOpen, setApiKeysDrawerOpen] = useState(false);
  const activeKeyCount = Object.values(apiKeyGrants).filter((cols) => cols.length > 0).length;

  const openApiKeysDrawer = () => {
    setApiKeyDraft(apiKeyGrants);
    setApiKeysDrawerOpen(true);
  };
  const saveApiKeyGrants = () => {
    setApiKeyGrants(apiKeyDraft);
    setApiKeysDrawerOpen(false);
  };

  /* Directory sync (SCIM) — inline expand */
  const [scimConnected, setScimConnected] = useState(false);
  const [scimGenerating, setScimGenerating] = useState(false);
  const [scimToken, setScimToken] = useState('');

  const generateScimCredentials = () => {
    setScimGenerating(true);
    setTimeout(() => {
      setScimToken(createScimToken());
      setScimConnected(true);
      setScimGenerating(false);
    }, 600);
  };

  /* Weekly digest — trailing Switch */
  const [digestEnabled, setDigestEnabled] = useState(true);

  /* AI provider — inline expand */
  const [aiProvider, setAiProvider] = useState('openai');
  const [aiApiKeyDraft, setAiApiKeyDraft] = useState('');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiConfiguredLabel, setAiConfiguredLabel] = useState('');

  const saveAiProvider = () => {
    if (!aiApiKeyDraft.trim()) return;
    setAiConfigured(true);
    setAiConfiguredLabel(AI_PROVIDERS.find((p) => p.value === aiProvider)?.label ?? aiProvider);
  };

  /* Allow-listing guides — compact preview Dialog */
  const [openGuideId, setOpenGuideId] = useState(null);
  const activeGuide = GUIDES.find((g) => g.id === openGuideId) ?? null;

  /* Cross-group search */
  const [searchQuery, setSearchQuery] = useState('');

  /* Advanced group — controlled expanded row + href row + disabled row */
  const [diagnosticsExpanded, setDiagnosticsExpanded] = useState(false);

  return (
    <ComponentPage
      name="Settings List"
      description="Searchable grouped settings hub supporting navigation rows, status dots, trailing controls, and inline expandable panels for onboarding instructions, guides, or quick forms."
      importCode={`import { SettingsList, SettingsGroup, SettingsItem } from 'invin-uix/ui/settings-list';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Workspace Settings Hub"
        description="A real workspace settings page: API keys open a permission-matrix drawer, Directory sync generates live credentials, weekly digest is a persisted switch, AI provider is a connect form, and allow-listing guides open a copyable config preview. Search filters titles, descriptions, and hidden keywords across groups — try the empty-state button below."
        code={`import { useState } from 'react';
import { SettingsList, SettingsGroup, SettingsItem } from 'invin-uix/ui/settings-list';
import { Button } from 'invin-uix/ui/button';
import { Switch } from 'invin-uix/ui/switch';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from 'invin-uix/ui/drawer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from 'invin-uix/ui/dialog';
import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';
import { Key, Users, ListChecks, Sparkle, Envelope, ShieldCheck, ArrowSquareOut } from 'invin-uix/ui/icons';

// API key grant matrix — rowId -> granted column ids
const API_KEY_ROWS = [
  { id: 'ci-pipeline', label: 'CI/CD pipeline', description: 'Build runners push deploy status and read release metadata.' },
  { id: 'reporting-export', label: 'Reporting export', description: 'Nightly job that pulls usage and billing reports.' },
  { id: 'webhook-relay', label: 'Webhook relay', description: 'Forwards platform alerts to Slack and PagerDuty.' },
];
const API_KEY_COLUMNS = [
  { id: 'read', label: 'Read' },
  { id: 'write', label: 'Write' },
  { id: 'delete', label: 'Delete' },
];
const DEFAULT_GRANTS = { 'ci-pipeline': ['read', 'write'], 'reporting-export': ['read'] };

function createScimToken() {
  const part = () => Math.random().toString(36).slice(2, 10);
  return \`scim_live_\${part()}\${part()}\`;
}

const AI_PROVIDERS = [
  { value: 'openai', label: 'OpenAI-compatible' },
  { value: 'azure', label: 'Azure OpenAI' },
];

function WorkspaceSettingsHub() {
  // API keys: committed grants + a draft the drawer edits until Save
  const [apiKeyGrants, setApiKeyGrants] = useState(DEFAULT_GRANTS);
  const [apiKeyDraft, setApiKeyDraft] = useState(DEFAULT_GRANTS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeKeyCount = Object.values(apiKeyGrants).filter((cols) => cols.length > 0).length;

  // Directory sync (SCIM)
  const [scimConnected, setScimConnected] = useState(false);
  const [scimToken, setScimToken] = useState('');

  // Weekly digest
  const [digestEnabled, setDigestEnabled] = useState(true);

  // AI provider
  const [aiProvider, setAiProvider] = useState('openai');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiConfigured, setAiConfigured] = useState(false);

  // Cross-group search (controlled, so you can trigger the empty state programmatically)
  const [searchQuery, setSearchQuery] = useState('');

  // Advanced group: controlled expanded row, shared with an external toggle button
  const [diagnosticsExpanded, setDiagnosticsExpanded] = useState(false);

  return (
    <SettingsList
      title="Settings"
      description="Configure workspace access, integrations, and notifications."
      searchable
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      labels={{ searchPlaceholder: 'Search settings, keys, guides…', emptyMessage: 'Nothing matches that search.' }}
    >
      <SettingsGroup title="Access & security">
        <SettingsItem
          icon={<Key size={16} weight="bold" />}
          title="API keys"
          description="Programmatic access tokens scoped per module."
          status={{ label: \`\${activeKeyCount} active\`, tone: 'ok' }}
          keywords={['token', 'secret', 'pat']}
          onSelect={() => { setApiKeyDraft(apiKeyGrants); setDrawerOpen(true); }}
        />

        <SettingsItem
          icon={<Users size={16} weight="bold" />}
          title="Directory sync (SCIM)"
          description="Keep users and groups synced automatically from your identity provider."
          status={scimConnected ? { label: 'Connected', tone: 'ok' } : { label: 'Not set up', tone: 'warning' }}
          keywords={['okta', 'entra', 'idp']}
          defaultExpanded
        >
          {!scimConnected ? (
            <Button onClick={() => { setScimToken(createScimToken()); setScimConnected(true); }}>
              Generate credentials
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[var(--muted-foreground)]">https://scim.acme.example/v2</span>
                <CopyButton value="https://scim.acme.example/v2" size="sm" />
              </div>
              <SecretInput label="Bearer token" value={scimToken} readOnly status="active" statusLabel="Connected" />
            </div>
          )}
        </SettingsItem>
      </SettingsGroup>

      <SettingsGroup title="Integrations & delivery">
        <SettingsItem
          icon={<Sparkle size={16} weight="bold" />}
          title="AI provider"
          description="Connect a model provider for summaries and assistant chat."
          status={aiConfigured ? { label: 'Connected', tone: 'ok' } : { label: 'Not configured', tone: 'warning' }}
          keywords={['llm', 'openai', 'azure']}
        >
          <div className="space-y-3 max-w-sm">
            <Select value={aiProvider} onValueChange={setAiProvider}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {AI_PROVIDERS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <SecretInput label="API key" placeholder="sk-..." value={aiApiKey} onValueChange={setAiApiKey} />
            <Button disabled={!aiApiKey.trim()} onClick={() => setAiConfigured(true)}>Save</Button>
          </div>
        </SettingsItem>

        <SettingsItem
          icon={<ShieldCheck size={16} weight="bold" />}
          title="Weekly digest"
          description="Send a summary email to workspace admins every Monday."
          status={{ label: digestEnabled ? 'Enabled' : 'Paused', tone: digestEnabled ? 'ok' : 'warning' }}
          trailing={<Switch checked={digestEnabled} onCheckedChange={setDigestEnabled} aria-label="Toggle weekly digest" />}
        />

        <SettingsItem
          icon={<Envelope size={16} weight="bold" />}
          title="Allow-listing guides"
          description="Ensure delivery reaches inboxes without being quarantined."
          meta="3 guides"
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <ArrowSquareOut weight="bold" style={{ width: 13, height: 13 }} /> SPF record guide
            </Button>
            {/* ...additional guide buttons open the same preview Dialog with that guide's steps + config */}
          </div>
        </SettingsItem>
      </SettingsGroup>

      <SettingsGroup title="Advanced">
        {/* href makes this row a plain anchor — no onSelect/children needed */}
        <SettingsItem
          icon={<CreditCard size={16} weight="bold" />}
          title="Billing portal"
          description="Manage plan, seats, and invoices in the billing portal."
          href="#billing"
        />

        {/* Controlled expand/collapse, shared with an external button elsewhere on the page */}
        <SettingsItem
          icon={<WebhooksLogo size={16} weight="bold" />}
          title="Diagnostics mode"
          description="Stream verbose request/response logs for support escalations."
          expanded={diagnosticsExpanded}
          onExpandedChange={setDiagnosticsExpanded}
        >
          <p>Verbose logging is controlled state here — the row and any external toggle stay in sync.</p>
        </SettingsItem>

        {/* disabled dims the row and blocks navigation/selection/expand */}
        <SettingsItem
          icon={<WebhooksLogo size={16} weight="bold" />}
          title="Legacy webhook relay (migrated)"
          description="Replaced by Allow-listing guides. Read-only."
          status={{ label: 'Deprecated', tone: 'neutral' }}
          disabled
        />
      </SettingsGroup>

      {/* Drawer: API key permission matrix */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent side="right" size="lg">
          <DrawerHeader>
            <DrawerTitle>API key permissions</DrawerTitle>
            <DrawerDescription>Grant read, write, or delete access per key. Changes apply after you save.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <PermissionMatrix
              rows={API_KEY_ROWS}
              columns={API_KEY_COLUMNS}
              value={apiKeyDraft}
              onChange={setApiKeyDraft}
              impliedPermissions={{ write: ['read'], delete: ['read'] }}
              showRowSelectAll
              summary="Delete access requires read access and is granted automatically."
            />
          </DrawerBody>
          <DrawerFooter>
            <Button variant="outline" onClick={() => setDrawerOpen(false)}>Cancel</Button>
            <Button onClick={() => { setApiKeyGrants(apiKeyDraft); setDrawerOpen(false); }}>Save changes</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </SettingsList>
  );
}`}
      >
        <div className="w-full space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setSearchQuery('zzz-no-match')}>
              Preview empty search state
            </Button>
            {searchQuery && (
              <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setDiagnosticsExpanded((v) => !v)}>
              {diagnosticsExpanded ? 'Collapse diagnostics' : 'Expand diagnostics'}
            </Button>
          </div>

          <SettingsList
            title="Settings"
            description="Configure workspace access, integrations, and notifications."
            searchable
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            labels={{
              searchPlaceholder: 'Search settings, keys, guides…',
              emptyMessage: 'Nothing matches that search — try another term.',
            }}
          >
            <SettingsGroup title="Access & security">
              <SettingsItem
                icon={<Key size={16} weight="bold" />}
                title="API keys"
                description="Programmatic access tokens scoped per module."
                status={{ label: `${activeKeyCount} active`, tone: 'ok' }}
                keywords={['token', 'secret', 'pat']}
                onSelect={openApiKeysDrawer}
              />

              <SettingsItem
                icon={<Users size={16} weight="bold" />}
                title="Directory sync (SCIM)"
                description="Keep users and groups synced automatically from your identity provider."
                status={scimConnected ? { label: 'Connected', tone: 'ok' } : { label: 'Not set up', tone: 'warning' }}
                keywords={['okta', 'entra', 'idp']}
                defaultExpanded
              >
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3">
                      <p className="m-0 text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">1. Generate credentials</p>
                      <p className="m-0 mt-1 text-[length:var(--text-label)] text-[var(--muted-foreground)]">Create an endpoint URL and bearer token.</p>
                    </div>
                    <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3">
                      <p className="m-0 text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">2. Connect your IdP</p>
                      <p className="m-0 mt-1 text-[length:var(--text-label)] text-[var(--muted-foreground)]">Paste them into Okta, Entra ID, or any SCIM 2.0 app.</p>
                    </div>
                    <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3">
                      <p className="m-0 text-[length:var(--text-sm)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">3. Stay in sync</p>
                      <p className="m-0 mt-1 text-[length:var(--text-label)] text-[var(--muted-foreground)]">Updates propagate automatically on schedule.</p>
                    </div>
                  </div>

                  {!scimConnected ? (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={scimGenerating}
                      onClick={generateScimCredentials}
                    >
                      {scimGenerating ? 'Generating…' : 'Generate credentials'}
                    </Button>
                  ) : (
                    <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="m-0 text-[length:var(--text-label)] font-[var(--font-weight-medium)] text-[var(--muted-foreground)]">Endpoint URL</p>
                          <p className="m-0 font-[family-name:var(--font-mono)] text-[length:var(--text-label)] text-[var(--foreground)]">{SCIM_ENDPOINT}</p>
                        </div>
                        <CopyButton value={SCIM_ENDPOINT} size="sm" />
                      </div>
                      <SecretInput
                        label="Bearer token"
                        value={scimToken}
                        readOnly
                        maskFormat="prefix-suffix"
                        status="active"
                        statusLabel="Connected"
                        onRegenerate={generateScimCredentials}
                      />
                      <p className="m-0 text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                        Paste these into Okta, Entra ID, or any SCIM 2.0 app to finish setup.
                      </p>
                    </div>
                  )}
                </div>
              </SettingsItem>

              <SettingsItem
                icon={<ListChecks size={16} weight="bold" />}
                title="Audit log"
                description="Read-only record of workspace events and exports."
                status={{ label: 'Last event 10m ago', tone: 'ok' }}
              >
                <ul className="m-0 list-none space-y-2 p-0">
                  {AUDIT_EVENTS.map((event) => (
                    <li key={event.who + event.when} className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-label)]">
                      <span className="text-[var(--foreground)]">
                        <span className="font-[var(--font-weight-semibold)]">{event.who}</span>{' '}
                        <span className="text-[var(--muted-foreground)]">{event.action}</span>
                      </span>
                      <span className="shrink-0 text-[var(--muted-foreground)]">{event.when}</span>
                    </li>
                  ))}
                </ul>
              </SettingsItem>
            </SettingsGroup>

            <SettingsGroup title="Integrations & delivery">
              <SettingsItem
                icon={<Sparkle size={16} weight="bold" />}
                title="AI provider"
                description="Connect a model provider for summaries and assistant chat."
                status={
                  aiConfigured
                    ? { label: `Connected · ${aiConfiguredLabel}`, tone: 'ok' }
                    : { label: 'Not configured', tone: 'warning' }
                }
                keywords={['llm', 'openai', 'azure', 'anthropic']}
              >
                <div className="max-w-sm space-y-3">
                  <div className="space-y-1.5">
                    <label className="block text-[length:var(--text-label)] font-[var(--font-weight-medium)] uppercase tracking-[var(--tracking-wide)] text-[var(--muted-foreground)]">
                      Provider
                    </label>
                    <Select value={aiProvider} onValueChange={setAiProvider}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AI_PROVIDERS.map((provider) => (
                          <SelectItem key={provider.value} value={provider.value}>
                            {provider.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <SecretInput
                    label="API key"
                    placeholder="sk-..."
                    value={aiApiKeyDraft}
                    onValueChange={setAiApiKeyDraft}
                  />
                  <Button size="sm" disabled={!aiApiKeyDraft.trim()} onClick={saveAiProvider}>
                    Save
                  </Button>
                </div>
              </SettingsItem>

              <SettingsItem
                icon={<ShieldCheck size={16} weight="bold" />}
                title="Weekly digest"
                description="Send a summary email to workspace admins every Monday."
                status={{ label: digestEnabled ? 'Enabled' : 'Paused', tone: digestEnabled ? 'ok' : 'warning' }}
                trailing={
                  <Switch
                    checked={digestEnabled}
                    onCheckedChange={setDigestEnabled}
                    aria-label="Toggle weekly digest"
                  />
                }
              />

              <SettingsItem
                icon={<Envelope size={16} weight="bold" />}
                title="Allow-listing guides"
                description="Ensure delivery reaches inboxes without being quarantined."
                meta="3 guides"
              >
                <div className="flex flex-wrap gap-2">
                  {GUIDES.map((guide) => (
                    <Button
                      key={guide.id}
                      variant="outline"
                      size="sm"
                      onClick={() => setOpenGuideId(guide.id)}
                    >
                      <ArrowSquareOut weight="bold" style={{ width: 13, height: 13 }} />
                      {guide.title}
                    </Button>
                  ))}
                </div>
              </SettingsItem>
            </SettingsGroup>

            <SettingsGroup title="Advanced">
              <SettingsItem
                icon={<CreditCard size={16} weight="bold" />}
                title="Billing portal"
                description="Manage plan, seats, and invoices in the billing portal."
                href="#billing"
                keywords={['invoice', 'plan', 'seats']}
              />

              <SettingsItem
                icon={<WebhooksLogo size={16} weight="bold" />}
                title="Diagnostics mode"
                description="Stream verbose request/response logs for support escalations."
                status={{ label: diagnosticsExpanded ? 'Expanded' : 'Collapsed', tone: 'neutral' }}
                expanded={diagnosticsExpanded}
                onExpandedChange={setDiagnosticsExpanded}
              >
                <p className="m-0 text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                  Verbose logging is controlled state here — toggle it from the row itself or from the
                  "Expand diagnostics" button above the list, and both stay in sync.
                </p>
              </SettingsItem>

              <SettingsItem
                icon={<WebhooksLogo size={16} weight="bold" />}
                title="Legacy webhook relay (migrated)"
                description="Replaced by Integrations & delivery > Allow-listing guides. Read-only."
                status={{ label: 'Deprecated', tone: 'neutral' }}
                disabled
              />
            </SettingsGroup>
          </SettingsList>
        </div>

        {/* Drawer: API key permission matrix */}
        <Drawer
          open={apiKeysDrawerOpen}
          onOpenChange={(open) => {
            setApiKeysDrawerOpen(open);
            if (open) setApiKeyDraft(apiKeyGrants);
          }}
        >
          <DrawerContent side="right" size="lg">
            <DrawerHeader>
              <DrawerTitle>API key permissions</DrawerTitle>
              <DrawerDescription>
                Grant read, write, or delete access per key. Changes apply after you save.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <PermissionMatrix
                rows={API_KEY_ROWS}
                columns={API_KEY_COLUMNS}
                value={apiKeyDraft}
                onChange={setApiKeyDraft}
                impliedPermissions={API_KEY_IMPLIED}
                showRowSelectAll
                summary="Delete access requires read access and is granted automatically."
              />
            </DrawerBody>
            <DrawerFooter>
              <Button variant="outline" onClick={() => setApiKeysDrawerOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveApiKeyGrants}>Save changes</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>

        {/* Dialog: allow-listing guide preview */}
        <Dialog open={activeGuide !== null} onOpenChange={(open) => !open && setOpenGuideId(null)}>
          <DialogContent size="md">
            {activeGuide && (
              <>
                <DialogHeader>
                  <DialogTitle>{activeGuide.title}</DialogTitle>
                  <DialogDescription>{activeGuide.description}</DialogDescription>
                </DialogHeader>
                <DialogBody maxHeight="50vh">
                  <ol className="m-0 list-decimal space-y-2 pl-5 text-[length:var(--text-body)] text-[var(--foreground)]">
                    {activeGuide.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                        {activeGuide.configLabel}
                      </span>
                      <CopyButton
                        value={activeGuide.config}
                        size="sm"
                        showLabel={false}
                        aria-label={`Copy ${activeGuide.configLabel}`}
                      />
                    </div>
                    <pre className="m-0 overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 font-[family-name:var(--font-mono)] text-[length:var(--text-label)] text-[var(--foreground)]">
                      {activeGuide.config}
                    </pre>
                  </div>
                </DialogBody>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenGuideId(null)}>
                    Close
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </PlaygroundSection>

      <PropsTable
        props={[
          { name: 'searchable', type: 'boolean', default: 'false', description: 'Enables the cross-group SearchInput, matching title, description, and keywords' },
          { name: 'searchValue / onSearchChange', type: 'string / function', default: '—', description: 'Controlled search query, so you can drive the search (or the empty state) programmatically' },
          { name: 'labels', type: 'Partial<{ searchPlaceholder: string; emptyMessage: string }>', default: '—', description: 'Override the search placeholder or the no-results empty-state message' },
          { name: 'status', type: "{ label: string, tone?: 'ok' | 'warning' | 'error' | 'info' | 'neutral' }", default: '—', description: 'Semantic status dot and label on SettingsItem' },
          { name: 'meta', type: 'ReactNode', default: '—', description: 'Trailing count or timestamp metadata' },
          { name: 'trailing', type: 'ReactNode', default: '—', description: 'Interactive control (e.g. Switch) that stops row-click propagation' },
          { name: 'href / onSelect', type: 'string / function', default: '—', description: 'Navigation target or click handler when the row has no children' },
          { name: 'children', type: 'ReactNode', default: '—', description: 'Makes the row inline expandable; combine with expanded / defaultExpanded / onExpandedChange' },
          { name: 'keywords', type: 'string[]', default: '—', description: 'Extra terms matched by search, even if not shown in the visible title/description' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the row and blocks navigation, selection, and expand/collapse' },
        ]}
      />
    </ComponentPage>
  );
}
