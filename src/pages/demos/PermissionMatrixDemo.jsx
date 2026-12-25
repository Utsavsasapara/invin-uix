import { useMemo, useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Input } from 'invin-uix/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Switch } from 'invin-uix/ui/switch';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { Separator } from 'invin-uix/ui/separator';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from 'invin-uix/ui/dialog';
import { Key, Trash, FloppyDisk, ArrowCounterClockwise } from 'invin-uix/ui/icons';

/* ─── Use case 1: API key scope matrix ──────────────────────────────────── */

const API_SCOPE_ROWS = [
  { id: 'projects', label: 'Projects', description: 'Workspaces and project settings', group: 'Core' },
  { id: 'members', label: 'Members', description: 'Invites, teams, and directory sync', group: 'Core' },
  { id: 'reports', label: 'Reports', description: 'Scheduled exports and analytics', group: 'Core' },
  { id: 'webhooks', label: 'Webhooks', description: 'Outbound event subscriptions', group: 'Integrations' },
  { id: 'billing', label: 'Billing', description: 'Invoices and payment methods', group: 'Administration', badge: 'Sensitive', badgeVariant: 'warning' },
  { id: 'audit-log', label: 'Audit Log', description: 'Immutable compliance trail', group: 'Administration', disabled: true, disabledReason: 'Read-only system log — not grantable via API keys' },
];

const API_SCOPE_COLUMNS = [
  { id: 'read', label: 'Read', description: 'View records and export summaries' },
  { id: 'write', label: 'Write', description: 'Create and update records (includes Read)' },
  { id: 'delete', label: 'Delete', description: 'Permanently remove records (includes Read)' },
];

const EXPIRY_LABELS = { '7': '7 days', '30': '30 days', '90': '90 days', never: 'Never' };

/** Demo-only placeholder string for the preview UI — not a real credential,
 *  so Math.random is fine here (never use this for an actual secret). */
function generateFakeSecret() {
  const chars = 'abcdef0123456789';
  let out = 'demo_key_';
  for (let i = 0; i < 24; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

/* ─── Use case 2: RBAC role presets ─────────────────────────────────────── */

const RBAC_ROWS = [
  { id: 'projects', label: 'Projects', description: 'Workspaces and project settings', group: 'Core' },
  { id: 'members', label: 'Members', description: 'Invites, teams, and directory sync', group: 'Core' },
  { id: 'billing', label: 'Billing', description: 'Invoices and payment methods', group: 'Administration', badge: 'Sensitive', badgeVariant: 'warning' },
  { id: 'audit-log', label: 'Audit Log', description: 'Immutable compliance trail', group: 'Administration' },
];

const RBAC_COLUMNS = [
  { id: 'read', label: 'Read' },
  { id: 'write', label: 'Write' },
  { id: 'delete', label: 'Delete' },
];

const RBAC_PRESETS = {
  viewer: { projects: ['read'], members: ['read'] },
  editor: { projects: ['read', 'write'], members: ['read'], billing: ['read'] },
  admin: {
    projects: ['read', 'write', 'delete'],
    members: ['read', 'write', 'delete'],
    billing: ['read', 'write', 'delete'],
    'audit-log': ['read'],
  },
};

const ROLE_OPTIONS = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
];

/** Deep-stable comparison helper: sorts keys and column arrays so two equivalent
 *  permission maps compare equal regardless of insertion order. */
function canonicalizePermissionValue(value) {
  return Object.keys(value)
    .sort()
    .reduce((acc, key) => {
      const cols = value[key];
      if (cols && cols.length > 0) acc[key] = [...cols].sort();
      return acc;
    }, {});
}

/* ─── Use case 3: Feature entitlements ──────────────────────────────────── */

const ENTITLEMENT_ROWS = [
  { id: 'sso', label: 'Single Sign-On', description: 'SAML / OIDC identity provider login' },
  { id: 'webhooks', label: 'Custom Webhooks', description: 'Outbound event delivery to your endpoints' },
  { id: 'audit-export', label: 'Audit Export', description: 'Download the full audit trail as CSV' },
  { id: 'dedicated-sla', label: 'Dedicated SLA', description: '99.95% uptime guarantee with service credits', badge: 'Enterprise', badgeVariant: 'info' },
];

const ENTITLEMENT_COLUMNS = [
  { id: 'starter', label: 'Starter' },
  { id: 'pro', label: 'Pro' },
  { id: 'enterprise', label: 'Enterprise' },
];

const ENTITLEMENT_DEFAULT_VALUE = {
  sso: ['pro', 'enterprise'],
  webhooks: ['starter', 'pro', 'enterprise'],
  'audit-export': ['pro', 'enterprise'],
  'dedicated-sla': ['enterprise'],
};

function isEntitlementCellDisabled(row, column) {
  if (row.id === 'dedicated-sla' && column.id !== 'enterprise') {
    return 'Requires the Enterprise plan';
  }
  if (row.id === 'audit-export' && column.id === 'starter') {
    return 'Upgrade to Pro or Enterprise to export audit data';
  }
  return false;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export default function PermissionMatrixDemo() {
  /* Use case 1 state */
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [draftKeyName, setDraftKeyName] = useState('');
  const [draftExpiry, setDraftExpiry] = useState('30');
  const [draftScopes, setDraftScopes] = useState({});
  const [apiKeys, setApiKeys] = useState(() => [
    {
      id: 'key-northwind-ci',
      name: 'northwind-ci-runner',
      expiryLabel: '90 days',
      scopeCount: 4,
      secret: 'demo_key_7f3a9c21d4e8b06f1a52c93d',
      createdAt: 'Dec 2, 2026',
    },
  ]);

  const grantedScopeCount = useMemo(
    () => Object.values(draftScopes).reduce((sum, cols) => sum + cols.length, 0),
    [draftScopes]
  );

  const handleDialogOpenChange = (open) => {
    setApiKeyDialogOpen(open);
    if (open) {
      setDraftKeyName('');
      setDraftExpiry('30');
      setDraftScopes({});
    }
  };

  const handleCreateKey = () => {
    if (!draftKeyName.trim()) return;
    setApiKeys((prev) => [
      {
        id: `key-${Date.now()}`,
        name: draftKeyName.trim(),
        expiryLabel: EXPIRY_LABELS[draftExpiry] ?? draftExpiry,
        scopeCount: grantedScopeCount,
        secret: generateFakeSecret(),
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    setApiKeyDialogOpen(false);
  };

  const handleDeleteKey = (id) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
  };

  /* Use case 2 state */
  const [rolePreset, setRolePreset] = useState('editor');
  const [roleValue, setRoleValue] = useState(RBAC_PRESETS.editor);
  const [roleBaseline, setRoleBaseline] = useState(RBAC_PRESETS.editor);

  const roleDirty = useMemo(
    () =>
      JSON.stringify(canonicalizePermissionValue(roleValue)) !==
      JSON.stringify(canonicalizePermissionValue(roleBaseline)),
    [roleValue, roleBaseline]
  );

  const handleRolePresetChange = (next) => {
    setRolePreset(next);
    setRoleValue(RBAC_PRESETS[next]);
    setRoleBaseline(RBAC_PRESETS[next]);
  };
  const handleRoleReset = () => setRoleValue(roleBaseline);
  const handleRoleSave = () => setRoleBaseline(roleValue);

  /* Use case 3 state */
  const [entitlementCompact, setEntitlementCompact] = useState(false);
  const [entitlementDisabled, setEntitlementDisabled] = useState(false);

  return (
    <ComponentPage
      name="Permission Matrix"
      description="Rows × columns checkbox matrix for configuring API key scopes, RBAC role policies, and feature entitlements. Supports column/row Select All with indeterminate states, implied dependencies, search filtering, and locked-cell tooltips. Scrolls cleanly with a sticky header and sticky first column when placed inside a height-constrained container such as a Dialog."
      importCode={`import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Use case 1 — Create API Key Dialog ──────────────────────────── */}
      <PlaygroundSection
        title="Create API Key"
        description="The primary real-world flow: a Dialog collects a key name and expiry, scopes it with a scrollable PermissionMatrix, and on confirm appends a real row to the key list below — complete with a masked secret, a copy action, and delete."
        code={`import { useMemo, useState } from 'react';
import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from 'invin-uix/ui/dialog';
import { Input } from 'invin-uix/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { Key, Trash } from 'invin-uix/ui/icons';

const SCOPE_ROWS = [
  { id: 'projects', label: 'Projects', group: 'Core' },
  { id: 'members', label: 'Members', group: 'Core' },
  { id: 'webhooks', label: 'Webhooks', group: 'Integrations' },
  { id: 'billing', label: 'Billing', group: 'Administration', badge: 'Sensitive', badgeVariant: 'warning' },
  { id: 'audit-log', label: 'Audit Log', group: 'Administration', disabled: true, disabledReason: 'Read-only system log' },
];
const SCOPE_COLUMNS = [
  { id: 'read', label: 'Read' },
  { id: 'write', label: 'Write' },
  { id: 'delete', label: 'Delete' },
];

function generateFakeSecret() {
  const chars = 'abcdef0123456789';
  let out = 'demo_key_';
  for (let i = 0; i < 24; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

const [open, setOpen] = useState(false);
const [keyName, setKeyName] = useState('');
const [expiry, setExpiry] = useState('30');
const [scopes, setScopes] = useState({});
const [apiKeys, setApiKeys] = useState([]);

const grantedCount = useMemo(
  () => Object.values(scopes).reduce((sum, cols) => sum + cols.length, 0),
  [scopes]
);

function handleCreateKey() {
  if (!keyName.trim()) return;
  setApiKeys((prev) => [
    { id: \`key-\${Date.now()}\`, name: keyName.trim(), scopeCount: grantedCount, secret: generateFakeSecret() },
    ...prev,
  ]);
  setOpen(false);
}

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button leftIcon={<Key weight="bold" style={{ width: 14, height: 14 }} />}>Create API key</Button>
  </DialogTrigger>
  <DialogContent size="xl">
    <DialogHeader>
      <DialogTitle>Create API key</DialogTitle>
      <DialogDescription>Write and Delete automatically include Read for the same resource.</DialogDescription>
    </DialogHeader>
    <DialogBody>
      <Input placeholder="Key name" value={keyName} onChange={(e) => setKeyName(e.target.value)} />
      <Select value={expiry} onValueChange={setExpiry}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="7">7 days</SelectItem>
          <SelectItem value="30">30 days</SelectItem>
          <SelectItem value="90">90 days</SelectItem>
          <SelectItem value="never">Never</SelectItem>
        </SelectContent>
      </Select>
      <Badge variant={grantedCount > 0 ? 'default' : 'secondary'}>{grantedCount} permissions granted</Badge>
      {/* IMPORTANT: wrap PermissionMatrix in a height-constrained, scrollable container
         inside a Dialog — the matrix's own sticky header + sticky first column then
         scroll cleanly within it. */}
      <div className="max-h-[45vh] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)]">
        <PermissionMatrix
          rows={SCOPE_ROWS}
          columns={SCOPE_COLUMNS}
          value={scopes}
          onChange={setScopes}
          impliedPermissions={{ write: ['read'], delete: ['read'] }}
          showColumnSelectAll
          showRowSelectAll
          searchable
        />
      </div>
    </DialogBody>
    <DialogFooter>
      <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      <Button disabled={!keyName.trim()} onClick={handleCreateKey}>Create key</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

{/* Keys list — each row shows a masked secret + copy + delete */}
{apiKeys.map((key) => (
  <div key={key.id} className="flex items-center gap-3">
    <span>{key.name}</span>
    <SecretInput value={key.secret} readOnly copyable={false} maskFormat="prefix-suffix" size="sm" />
    <CopyButton value={key.secret} size="sm" variant="ghost" showLabel={false} />
    <Button variant="ghost" size="icon-sm" aria-label={\`Delete \${key.name}\`} onClick={() => setApiKeys((prev) => prev.filter((k) => k.id !== key.id))}>
      <Trash weight="bold" style={{ width: 14, height: 14 }} />
    </Button>
  </div>
))}`}
      >
        <div className="w-full space-y-4">
          <Dialog open={apiKeyDialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button leftIcon={<Key weight="bold" style={{ width: 14, height: 14 }} />}>
                Create API key
              </Button>
            </DialogTrigger>
            <DialogContent size="xl">
              <DialogHeader>
                <DialogTitle>Create API key</DialogTitle>
                <DialogDescription>
                  Scope exactly what this key can read, write, or delete. Write and Delete automatically include Read.
                </DialogDescription>
              </DialogHeader>
              <DialogBody>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="pm-demo-key-name"
                        className="text-[length:var(--text-label)] font-[var(--font-weight-medium)] text-[var(--foreground)]"
                      >
                        Key name
                      </label>
                      <Input
                        id="pm-demo-key-name"
                        placeholder="e.g. northwind-ci-runner"
                        value={draftKeyName}
                        onChange={(e) => setDraftKeyName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[length:var(--text-label)] font-[var(--font-weight-medium)] text-[var(--foreground)]">
                        Expires
                      </label>
                      <Select value={draftExpiry} onValueChange={setDraftExpiry}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">7 days</SelectItem>
                          <SelectItem value="30">30 days</SelectItem>
                          <SelectItem value="90">90 days</SelectItem>
                          <SelectItem value="never">Never</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                      Scopes for this key
                    </span>
                    <Badge variant={grantedScopeCount > 0 ? 'default' : 'secondary'}>
                      {grantedScopeCount} permission{grantedScopeCount === 1 ? '' : 's'} granted
                    </Badge>
                  </div>

                  <div className="max-h-[45vh] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)]">
                    <PermissionMatrix
                      rows={API_SCOPE_ROWS}
                      columns={API_SCOPE_COLUMNS}
                      value={draftScopes}
                      onChange={setDraftScopes}
                      impliedPermissions={{ write: ['read'], delete: ['read'] }}
                      showColumnSelectAll
                      showRowSelectAll
                      searchable
                      caption="API key scope matrix"
                      summary="Leave empty for read-only access to public endpoints. Write and Delete automatically include Read for the same resource."
                    />
                  </div>
                </div>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={() => setApiKeyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  leftIcon={<Key weight="bold" style={{ width: 14, height: 14 }} />}
                  disabled={!draftKeyName.trim()}
                  onClick={handleCreateKey}
                >
                  Create key
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className="space-y-2">
            <p className="text-[length:var(--text-label)] font-[var(--font-weight-semibold)] uppercase tracking-[var(--tracking-wide)] text-[var(--muted-foreground)]">
              API keys
            </p>
            {apiKeys.length === 0 ? (
              <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] p-4 text-center text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                No API keys yet. Create one above.
              </p>
            ) : (
              <div className="space-y-2">
                {apiKeys.map((key) => (
                  <div
                    key={key.id}
                    className="flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3"
                  >
                    <div className="min-w-[160px] flex-1 space-y-0.5">
                      <p className="font-[var(--font-weight-medium)] text-[var(--foreground)]">{key.name}</p>
                      <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                        {key.scopeCount} scope{key.scopeCount === 1 ? '' : 's'} · expires {key.expiryLabel} · created {key.createdAt}
                      </p>
                    </div>
                    <SecretInput
                      value={key.secret}
                      readOnly
                      copyable={false}
                      maskFormat="prefix-suffix"
                      size="sm"
                      className="max-w-[220px]"
                      aria-label={`${key.name} secret`}
                    />
                    <CopyButton
                      value={key.secret}
                      size="sm"
                      variant="ghost"
                      showLabel={false}
                      aria-label={`Copy ${key.name} secret`}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${key.name}`}
                      onClick={() => handleDeleteKey(key.id)}
                    >
                      <Trash weight="bold" style={{ width: 14, height: 14 }} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </PlaygroundSection>

      <Separator />

      {/* ─── Use case 2 — RBAC Role Editor ───────────────────────────────── */}
      <PlaygroundSection
        title="RBAC Role Editor"
        description="Pick a role preset to load its baseline permissions, then fine-tune individual cells. An unsaved-changes indicator appears the moment the matrix deviates from the preset; Reset discards the edits and Save commits them as the new baseline."
        code={`import { useMemo, useState } from 'react';
import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';

const ROWS = [
  { id: 'projects', label: 'Projects', group: 'Core' },
  { id: 'members', label: 'Members', group: 'Core' },
  { id: 'billing', label: 'Billing', group: 'Administration', badge: 'Sensitive', badgeVariant: 'warning' },
  { id: 'audit-log', label: 'Audit Log', group: 'Administration' },
];
const COLUMNS = [
  { id: 'read', label: 'Read' },
  { id: 'write', label: 'Write' },
  { id: 'delete', label: 'Delete' },
];
const PRESETS = {
  viewer: { projects: ['read'], members: ['read'] },
  editor: { projects: ['read', 'write'], members: ['read'], billing: ['read'] },
  admin: {
    projects: ['read', 'write', 'delete'],
    members: ['read', 'write', 'delete'],
    billing: ['read', 'write', 'delete'],
    'audit-log': ['read'],
  },
};
const ROLE_OPTIONS = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
];

function canonicalize(value) {
  return Object.keys(value).sort().reduce((acc, key) => {
    if (value[key]?.length) acc[key] = [...value[key]].sort();
    return acc;
  }, {});
}

const [preset, setPreset] = useState('editor');
const [value, setValue] = useState(PRESETS.editor);
const [baseline, setBaseline] = useState(PRESETS.editor);
const dirty = JSON.stringify(canonicalize(value)) !== JSON.stringify(canonicalize(baseline));

function handlePresetChange(next) {
  setPreset(next);
  setValue(PRESETS[next]);
  setBaseline(PRESETS[next]);
}

<div className="flex items-center justify-between gap-2">
  <SegmentedControl options={ROLE_OPTIONS} value={preset} onValueChange={handlePresetChange} />
  <div className="flex items-center gap-2">
    {dirty && <Badge variant="warning" size="sm">Unsaved changes</Badge>}
    <Button variant="outline" size="sm" disabled={!dirty} onClick={() => setValue(baseline)}>Reset</Button>
    <Button size="sm" disabled={!dirty} onClick={() => setBaseline(value)}>Save</Button>
  </div>
</div>
<PermissionMatrix
  rows={ROWS}
  columns={COLUMNS}
  value={value}
  onChange={setValue}
  impliedPermissions={{ write: ['read'], delete: ['read'] }}
  showColumnSelectAll
/>`}
      >
        <div className="w-full space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl options={ROLE_OPTIONS} value={rolePreset} onValueChange={handleRolePresetChange} />
            <div className="flex items-center gap-2">
              {roleDirty && (
                <Badge variant="warning" size="sm">
                  Unsaved changes
                </Badge>
              )}
              <Button
                variant="outline"
                size="sm"
                disabled={!roleDirty}
                onClick={handleRoleReset}
                leftIcon={<ArrowCounterClockwise weight="bold" style={{ width: 14, height: 14 }} />}
              >
                Reset
              </Button>
              <Button
                size="sm"
                disabled={!roleDirty}
                onClick={handleRoleSave}
                leftIcon={<FloppyDisk weight="bold" style={{ width: 14, height: 14 }} />}
              >
                Save
              </Button>
            </div>
          </div>
          <PermissionMatrix
            rows={RBAC_ROWS}
            columns={RBAC_COLUMNS}
            value={roleValue}
            onChange={setRoleValue}
            impliedPermissions={{ write: ['read'], delete: ['read'] }}
            showColumnSelectAll
            caption={`${rolePreset} role permissions`}
            summary="Switching presets loads a fresh baseline. Edit a cell to see the unsaved-changes indicator, then Reset or Save."
          />
        </div>
      </PlaygroundSection>

      <Separator />

      {/* ─── Use case 3 — Feature Entitlements ────────────────────────────── */}
      <PlaygroundSection
        title="Feature Entitlements"
        description="Non-security framing: plan tiers as columns, features as rows. isCellDisabled locks cells that a lower tier cannot reach and shows the reason on hover. Toggle Compact and Disable below, or search for a term like “zzz” to see the built-in empty state."
        code={`import { useState } from 'react';
import { PermissionMatrix } from 'invin-uix/ui/permission-matrix';
import { Switch } from 'invin-uix/ui/switch';

const ROWS = [
  { id: 'sso', label: 'Single Sign-On', description: 'SAML / OIDC identity provider login' },
  { id: 'webhooks', label: 'Custom Webhooks', description: 'Outbound event delivery to your endpoints' },
  { id: 'audit-export', label: 'Audit Export', description: 'Download the full audit trail as CSV' },
  { id: 'dedicated-sla', label: 'Dedicated SLA', badge: 'Enterprise', badgeVariant: 'info' },
];
const COLUMNS = [
  { id: 'starter', label: 'Starter' },
  { id: 'pro', label: 'Pro' },
  { id: 'enterprise', label: 'Enterprise' },
];
const DEFAULT_VALUE = {
  sso: ['pro', 'enterprise'],
  webhooks: ['starter', 'pro', 'enterprise'],
  'audit-export': ['pro', 'enterprise'],
  'dedicated-sla': ['enterprise'],
};

function isCellDisabled(row, column) {
  if (row.id === 'dedicated-sla' && column.id !== 'enterprise') return 'Requires the Enterprise plan';
  if (row.id === 'audit-export' && column.id === 'starter') return 'Upgrade to Pro or Enterprise to export audit data';
  return false;
}

const [compact, setCompact] = useState(false);
const [disabled, setDisabled] = useState(false);

<Switch size="sm" checked={compact} onCheckedChange={setCompact} /> Compact rows
<Switch size="sm" checked={disabled} onCheckedChange={setDisabled} /> Disable matrix

<PermissionMatrix
  rows={ROWS}
  columns={COLUMNS}
  defaultValue={DEFAULT_VALUE}
  isCellDisabled={isCellDisabled}
  showColumnSelectAll={false}
  searchable
  compact={compact}
  disabled={disabled}
/>`}
      >
        <div className="w-full space-y-3">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-[length:var(--text-label)] text-[var(--foreground)]">
              <Switch size="sm" checked={entitlementCompact} onCheckedChange={setEntitlementCompact} />
              Compact rows
            </label>
            <label className="inline-flex items-center gap-2 text-[length:var(--text-label)] text-[var(--foreground)]">
              <Switch size="sm" checked={entitlementDisabled} onCheckedChange={setEntitlementDisabled} />
              Disable matrix
            </label>
          </div>
          <PermissionMatrix
            rows={ENTITLEMENT_ROWS}
            columns={ENTITLEMENT_COLUMNS}
            defaultValue={ENTITLEMENT_DEFAULT_VALUE}
            isCellDisabled={isEntitlementCellDisabled}
            showColumnSelectAll={false}
            searchable
            compact={entitlementCompact}
            disabled={entitlementDisabled}
            caption="Feature entitlement matrix"
            summary='Try searching for "zzz" — no feature matches, so the built-in empty state renders.'
          />
        </div>
      </PlaygroundSection>

      <PropsTable
        props={[
          { name: 'rows', type: 'PermissionMatrixRow[]', default: '—', description: 'Resource or capability rows', required: true },
          { name: 'columns', type: 'PermissionMatrixColumn[]', default: '—', description: 'Permission action columns', required: true },
          { name: 'value / defaultValue', type: 'Record<string, string[]>', default: '{}', description: 'Selected column IDs keyed by row ID (controlled / uncontrolled)' },
          { name: 'onChange', type: '(next) => void', default: '—', description: 'Called with the next value whenever any permission toggles' },
          { name: 'impliedPermissions', type: 'Record<string, string[]>', default: '—', description: 'Prerequisite mapping (e.g. write implies read)' },
          { name: 'showColumnSelectAll', type: 'boolean', default: 'true', description: 'Show per-column All checkbox with indeterminate state' },
          { name: 'showRowSelectAll', type: 'boolean', default: 'false', description: 'Show per-row All checkbox column' },
          { name: 'isCellDisabled', type: '(row, col) => boolean | string', default: '—', description: 'Disable a cell; return a string to show a tooltip reason' },
          { name: 'searchable', type: 'boolean', default: 'false', description: 'Show a SearchInput to filter rows, with a built-in empty state' },
          { name: 'compact', type: 'boolean', default: 'false', description: 'Denser row padding' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the entire matrix' },
          { name: 'summary', type: 'ReactNode', default: '—', description: 'Helper note rendered below the matrix' },
          { name: 'caption', type: 'string', default: '—', description: 'Accessible table caption (visually hidden)' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No resources available.'", description: 'Custom message when rows is empty' },
          { name: 'labels', type: 'Partial<PermissionMatrixLabels>', default: '—', description: 'Override any built-in label (resourceHeader, allLabel, searchPlaceholder, empty states, etc.)' },
        ]}
      />
    </ComponentPage>
  );
}
