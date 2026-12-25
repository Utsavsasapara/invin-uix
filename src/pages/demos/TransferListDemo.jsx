import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { TransferList } from 'invin-uix/ui/transfer-list';
import { Badge } from 'invin-uix/ui/badge';
import { Checkbox } from 'invin-uix/ui/checkbox';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Alert, AlertDescription } from 'invin-uix/ui/alert';
import { StatusBadge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from 'invin-uix/ui/table';
import { ChartBar, UsersThree } from 'invin-uix/ui/icons';

const telemetryItems = [
  { id: 'edr-endpoints', label: 'EDR — Endpoints', description: 'Windows/macOS/Linux agents' },
  { id: 'firewall-logs', label: 'Firewall Logs', description: 'Perimeter & internal segmentation' },
  { id: 'dns-logs', label: 'DNS Query Logs', description: 'Recursive resolver telemetry' },
  { id: 'cloudtrail', label: 'AWS CloudTrail', description: 'Control-plane API activity' },
  { id: 'azure-activity', label: 'Azure Activity Log', description: 'Subscription-level events' },
  { id: 'k8s-audit', label: 'Kubernetes Audit Logs', description: 'API server audit trail' },
  { id: 'vpn-sessions', label: 'VPN Session Logs', description: 'Remote access sessions' },
  { id: 'email-gateway', label: 'Email Security Gateway', description: 'Inbound/outbound mail telemetry' },
  { id: 'legacy-syslog', label: 'Legacy Syslog Relay', description: 'Deprecated — read-only', disabled: true },
];

const permissionItems = [
  { id: 'read-alerts', label: 'Read Alerts', description: 'View triggered detections' },
  { id: 'ack-alerts', label: 'Acknowledge Alerts', description: 'Mark alerts as seen/triaged' },
  { id: 'edit-rules', label: 'Edit Detection Rules', description: 'Create/modify correlation rules' },
  { id: 'manage-users', label: 'Manage Users', description: 'Invite, suspend, or remove analysts' },
  { id: 'export-data', label: 'Export Raw Data', description: 'Download unredacted event data' },
  { id: 'admin-core', label: 'Core Admin Access', description: 'Protected system permission', disabled: true },
  { id: 'billing', label: 'Billing & Licensing', description: 'Protected system permission', disabled: true },
];

/* ─── Picker-layout use case 1 data: release comparison ────────────────── */

const RELEASES = [
  { id: 'r1', label: 'Release v2.4 — Checkout', description: 'Dec 21 · 1,240 users', badge: 'Web', channel: 'web', users: 1240, latencyMs: 182, errorRate: 0.42 },
  { id: 'r2', label: 'Release v2.3 — Checkout', description: 'Dec 14 · 1,180 users', badge: 'Web', channel: 'web', users: 1180, latencyMs: 196, errorRate: 0.58 },
  { id: 'r3', label: 'Release v2.2 — Onboarding', description: 'Dec 07 · 960 users', badge: 'Web', channel: 'web', users: 960, latencyMs: 210, errorRate: 0.71 },
  { id: 'r4', label: 'Release v2.1 — Search', description: 'Nov 30 · 840 users', badge: 'Web', channel: 'web', users: 840, latencyMs: 174, errorRate: 0.39 },
  { id: 'r5', label: 'Mobile v1.9 — Push Flow', description: 'Dec 18 · 610 users', badge: 'Mobile', channel: 'mobile', users: 610, latencyMs: 265, errorRate: 1.12 },
  { id: 'r6', label: 'Mobile v1.8 — Deep Links', description: 'Dec 11 · 590 users', badge: 'Mobile', channel: 'mobile', users: 590, latencyMs: 248, errorRate: 0.95 },
];

/* ─── Picker-layout use case 2 data: assign reviewers ──────────────────── */

const REVIEWERS = [
  { id: 'rev1', label: 'Alex Rivera', description: 'Platform Ops · 4 reviews this week', badge: 'Platform' },
  { id: 'rev2', label: 'Samira Chen', description: 'Security Eng · 2 reviews this week', badge: 'Security' },
  {
    id: 'rev3',
    label: 'Morgan Lee',
    description: 'Out of office until Dec 29',
    badge: <StatusBadge status="idle" text="OOO" />,
    disabled: true,
    disabledReason: 'Morgan is out of office until Dec 29 and cannot be assigned.',
  },
  { id: 'rev4', label: 'Priya Patel', description: 'Platform Ops · 1 review this week', badge: 'Platform' },
  { id: 'rev5', label: 'Jordan Kim', description: 'Security Eng · 3 reviews this week', badge: 'Security' },
];

/* ─── Picker-layout use case 3 data: escalation contacts ───────────────── */

const ESCALATION_CONTACTS = [
  { id: 'c1', label: 'Alex Rivera', description: 'Primary on-call · Platform Ops' },
  { id: 'c2', label: 'Samira Chen', description: 'Secondary on-call · Security Eng' },
  { id: 'c3', label: 'Morgan Lee', description: 'Backup on-call · Platform Ops' },
  { id: 'c4', label: 'Jordan Kim', description: 'Backup on-call · Security Eng' },
];

const DEMO_STATE_OPTIONS = [
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty list' },
  { value: 'maxed', label: 'Max reached' },
];

export default function TransferListDemo() {
  // Shuttle layout
  const [targetKeys, setTargetKeys] = useState(['firewall-logs', 'dns-logs', 'cloudtrail']);
  const [lastMove, setLastMove] = useState(null);
  const [permissions, setPermissions] = useState(['read-alerts', 'ack-alerts']);

  // Picker layout — release comparison
  const [selectedReleases, setSelectedReleases] = useState(['r1', 'r2']);
  const [includeLatency, setIncludeLatency] = useState(true);
  const [includeErrors, setIncludeErrors] = useState(true);
  const [comparisonItems, setComparisonItems] = useState(null);

  // Picker layout — assign reviewers
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [assignedReviewers, setAssignedReviewers] = useState(null);

  // Picker layout — loading / empty / max-reached states
  const [demoState, setDemoState] = useState('loading');

  const handleChange = (next, info) => {
    setTargetKeys(next);
    setLastMove(info);
  };

  return (
    <ComponentPage
      name="Transfer List"
      description="Dual-pane searchable shuttle list (default) or a click-to-select list with a selected chips tray (layout=&quot;picker&quot;) for moving items between an available set and a selected set. Reach for the shuttle layout for collector/log-source assignment or RBAC permission grants; reach for the picker layout when you need min/max bounds, numbered order badges, or compatibility locking (e.g. compare only items of the same channel or type)."
      importCode={`import { TransferList } from 'invin-uix/ui/transfer-list';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >

      {/* ─── Interactive Playground (shuttle layout) ────────────────── */}
      <InteractiveDemo
        title="Interactive Playground — Shuttle Layout"
        description="Assign telemetry collectors and log sources to an ingestion pipeline. Check items and use the middle controls, or search within a pane and use Move All to shuttle only the filtered results."
        controls={[
          { name: 'searchable', label: 'Searchable', type: 'boolean', default: true },
          { name: 'disabled', label: 'Disabled', type: 'boolean', default: false },
          { name: 'listHeight', label: 'List height', type: 'number', default: 220, min: 140, max: 360, step: 20 },
        ]}
      >
        {(props) => (
          <div className="space-y-3 w-full max-w-2xl">
            <TransferList
              items={telemetryItems}
              targetKeys={targetKeys}
              onChange={handleChange}
              titles={['Available Sources', 'Pipeline Sources']}
              searchable={props.searchable}
              disabled={props.disabled}
              listHeight={props.listHeight}
            />

            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30 p-3">
              <p className="text-[12px] font-medium text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Pipeline state
              </p>
              <p className="text-caption font-mono text-[var(--foreground)] break-words">
                targetKeys: [{targetKeys.join(', ')}]
              </p>
              {lastMove && (
                <p className="text-caption font-mono text-[var(--muted-foreground)] mt-1">
                  last move: {lastMove.direction} — [{lastMove.movedKeys.join(', ')}]
                </p>
              )}
            </div>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Props Table (shuttle layout) ──────────────────────────── */}
      <PropsTable
        props={[
          { name: 'items', type: 'TransferListItem[]', default: '—', description: 'The full set of items, split between panes by targetKeys' },
          { name: 'layout', type: "'shuttle' | 'picker'", default: "'shuttle'", description: 'Dual-pane shuttle (default) or single-list picker with a selected chips tray' },
          { name: 'targetKeys', type: 'string[]', default: '—', description: 'Controlled ids currently in the right (target) pane — shuttle layout only' },
          { name: 'defaultTargetKeys', type: 'string[]', default: '[]', description: 'Uncontrolled initial ids in the right pane — shuttle layout only' },
          { name: 'onChange', type: "(targetKeys: string[], info) => void  /  (ids: string[], items: T[]) => void", default: '—', description: 'Fired whenever items move (shuttle) or selection changes (picker)' },
          { name: 'titles', type: '[ReactNode, ReactNode]', default: "['Available', 'Selected']", description: 'Titles for the source and target panes — shuttle layout only' },
          { name: 'searchable', type: 'boolean', default: 'true (shuttle) / false (picker)', description: 'Show a search field' },
          { name: 'searchPlaceholder', type: 'string', default: "'Search...'", description: 'Placeholder for both search boxes — shuttle layout only' },
          { name: 'filterOption', type: '(query: string, item: TransferListItem) => boolean', default: 'label/description match', description: 'Override the default search matcher — shuttle layout only' },
          { name: 'listHeight', type: 'number', default: '260', description: "Height (px) of each pane's scrollable list — shuttle layout only" },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the whole control' },
          { name: 'renderItem', type: '(item: TransferListItem) => ReactNode', default: '—', description: 'Render custom row content instead of label/description' },
        ]}
      />

      <PropsTable
        title="TransferListItem Fields"
        props={[
          { name: 'id', type: 'string', default: '—', description: 'Unique, stable identifier' },
          { name: 'label', type: 'string', default: '—', description: 'Primary label shown in the row' },
          { name: 'description', type: 'string', default: '—', description: 'Optional secondary text shown below the label' },
          { name: 'disabled', type: 'boolean', default: 'false', description: "Item can't be checked or moved" },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Optional trailing badge — picker layout only' },
          { name: 'group', type: 'string', default: '—', description: 'Optional group header — picker layout only' },
          { name: 'disabledReason', type: 'ReactNode', default: '—', description: 'Tooltip reason shown when disabled — picker layout only' },
        ]}
      />

      <Separator variant="bold" />

      {/* ─── Real-world Use Cases (shuttle layout) ─────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases — Shuttle Layout</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common bulk-assignment patterns.</p>
      </div>

      <PlaygroundSection
        title="RBAC Permission Assignment"
        description="Grant or revoke permissions for a custom role. Protected system permissions are disabled so they can't be moved out of the Granted pane, and a custom renderItem shows each permission's grant type as a badge."
        code={`import { TransferList } from 'invin-uix/ui/transfer-list';
import { Badge } from 'invin-uix/ui/badge';

const permissions = [
  { id: 'read-alerts', label: 'Read Alerts', description: 'View triggered detections' },
  { id: 'ack-alerts', label: 'Acknowledge Alerts', description: 'Mark alerts as seen/triaged' },
  { id: 'edit-rules', label: 'Edit Detection Rules', description: 'Create/modify correlation rules' },
  { id: 'manage-users', label: 'Manage Users', description: 'Invite, suspend, or remove analysts' },
  { id: 'export-data', label: 'Export Raw Data', description: 'Download unredacted event data' },
  { id: 'admin-core', label: 'Core Admin Access', description: 'Protected system permission', disabled: true },
  { id: 'billing', label: 'Billing & Licensing', description: 'Protected system permission', disabled: true },
];

<TransferList
  items={permissions}
  targetKeys={granted}
  onChange={(next) => setGranted(next)}
  titles={['Available Permissions', 'Granted Permissions']}
  renderItem={(item) => (
    <div className="flex items-center gap-2 min-w-0">
      <Badge size="sm" variant={item.disabled ? 'outline' : 'secondary'}>
        {item.disabled ? 'System' : 'Grant'}
      </Badge>
      <div className="min-w-0">
        <p className="truncate">{item.label}</p>
        <p className="truncate text-caption text-muted-foreground">{item.description}</p>
      </div>
    </div>
  )}
/>`}
      >
        <div className="w-full max-w-2xl">
          <TransferList
            items={permissionItems}
            targetKeys={permissions}
            onChange={(next) => setPermissions(next)}
            titles={['Available Permissions', 'Granted Permissions']}
            listHeight={220}
            renderItem={(item) => (
              <div className="flex items-center gap-2 min-w-0">
                <Badge size="sm" variant={item.disabled ? 'outline' : 'secondary'}>
                  {item.disabled ? 'System' : 'Grant'}
                </Badge>
                <div className="min-w-0">
                  <p className="truncate text-[length:var(--text-body)]">{item.label}</p>
                  <p className="truncate text-[length:var(--text-caption)] text-[var(--muted-foreground)]">{item.description}</p>
                </div>
              </div>
            )}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Picker layout ──────────────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases — Picker Layout (layout=&quot;picker&quot;)</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">
          A single filterable list plus a selected-chips tray, with min/max bounds, numbered order badges, and optional compatibility locking.
        </p>
      </div>

      <PlaygroundSection
        title="Release Comparison (min 2, max 4, channel-locked)"
        description="Pick 2–4 releases to compare side by side. lockBy derives a compatibility key per item (here, the channel) — once a Web release is selected, Mobile releases are disabled until the selection is cleared, so you can never mix incompatible channels. Run Comparison renders a real table; the two footer checkboxes toggle which metric columns are visible."
        code={`import { useState } from 'react';
import { TransferList } from 'invin-uix/ui/transfer-list';
import { Checkbox } from 'invin-uix/ui/checkbox';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';

const RELEASES = [
  { id: 'r1', label: 'Release v2.4 — Checkout', description: 'Dec 21 · 1,240 users', badge: 'Web', channel: 'web', users: 1240, latencyMs: 182, errorRate: 0.42 },
  { id: 'r2', label: 'Release v2.3 — Checkout', description: 'Dec 14 · 1,180 users', badge: 'Web', channel: 'web', users: 1180, latencyMs: 196, errorRate: 0.58 },
  { id: 'r5', label: 'Mobile v1.9 — Push Flow', description: 'Dec 18 · 610 users', badge: 'Mobile', channel: 'mobile', users: 610, latencyMs: 265, errorRate: 1.12 },
  // ...more releases
];

function ReleaseComparison() {
  const [selected, setSelected] = useState(['r1', 'r2']);
  const [includeLatency, setIncludeLatency] = useState(true);
  const [includeErrors, setIncludeErrors] = useState(true);
  const [comparisonItems, setComparisonItems] = useState(null);

  return (
    <>
      <TransferList
        layout="picker"
        title="Compare Releases"
        description="Select 2 to 4 releases from the same channel (all Web or all Mobile)."
        items={RELEASES}
        value={selected}
        onChange={(ids) => setSelected(ids)}
        min={2}
        max={4}
        lockBy={(item) => item.channel}
        searchable
        showOrder
        footer={
          <>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <Checkbox checked={includeLatency} onCheckedChange={(v) => setIncludeLatency(v === true)} />
              <span>Latency</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <Checkbox checked={includeErrors} onCheckedChange={(v) => setIncludeErrors(v === true)} />
              <span>Error rate</span>
            </label>
          </>
        }
        primaryAction={{
          label: 'Run Comparison',
          onClick: (_ids, items) => setComparisonItems(items),
        }}
      />

      {comparisonItems && (
        <Table bordered="outline">
          <TableHeader>
            <TableRow>
              <TableHead>Release</TableHead>
              <TableHead align="right">Users</TableHead>
              {includeLatency && <TableHead align="right">Latency</TableHead>}
              {includeErrors && <TableHead align="right">Error rate</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {comparisonItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell isRowHeader>{item.label}</TableCell>
                <TableCell align="right">{item.users.toLocaleString()}</TableCell>
                {includeLatency && <TableCell align="right">{item.latencyMs} ms</TableCell>}
                {includeErrors && <TableCell align="right">{item.errorRate}%</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}`}
      >
        <div className="w-full space-y-4">
          <TransferList
            layout="picker"
            title="Compare Releases"
            description="Select 2 to 4 releases from the same channel (all Web or all Mobile)."
            items={RELEASES}
            value={selectedReleases}
            onChange={(ids) => setSelectedReleases(ids)}
            min={2}
            max={4}
            lockBy={(item) => item.channel}
            searchable
            showOrder
            footer={
              <>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[length:var(--text-label)] text-[var(--foreground)]">
                  <Checkbox checked={includeLatency} onCheckedChange={(v) => setIncludeLatency(v === true)} />
                  <span>Latency</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[length:var(--text-label)] text-[var(--foreground)]">
                  <Checkbox checked={includeErrors} onCheckedChange={(v) => setIncludeErrors(v === true)} />
                  <span>Error rate</span>
                </label>
              </>
            }
            primaryAction={{
              label: 'Run Comparison',
              onClick: (_ids, items) => setComparisonItems(items),
            }}
          />

          {comparisonItems && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[length:var(--text-label)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                <ChartBar weight="bold" style={{ width: 14, height: 14, color: 'var(--accent)' }} />
                Comparison results
              </div>
              <Table bordered="outline">
                <TableHeader>
                  <TableRow>
                    <TableHead>Release</TableHead>
                    <TableHead align="right">Users</TableHead>
                    {includeLatency && <TableHead align="right">Latency</TableHead>}
                    {includeErrors && <TableHead align="right">Error rate</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell isRowHeader>{item.label}</TableCell>
                      <TableCell align="right">{item.users.toLocaleString()}</TableCell>
                      {includeLatency && <TableCell align="right">{item.latencyMs} ms</TableCell>}
                      {includeErrors && <TableCell align="right">{item.errorRate}%</TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Assign Reviewers (stacked, searchable, min 1, max 3)"
        description="A stacked (single-column) arrangement with search, unnumbered chips (showOrder={false}), and a per-item disabledReason tooltip for teammates who can't be assigned right now."
        code={`import { useState } from 'react';
import { TransferList } from 'invin-uix/ui/transfer-list';
import { StatusBadge } from 'invin-uix/ui/badge';

const REVIEWERS = [
  { id: 'rev1', label: 'Alex Rivera', description: 'Platform Ops · 4 reviews this week', badge: 'Platform' },
  { id: 'rev2', label: 'Samira Chen', description: 'Security Eng · 2 reviews this week', badge: 'Security' },
  {
    id: 'rev3',
    label: 'Morgan Lee',
    description: 'Out of office until Dec 29',
    badge: <StatusBadge status="idle" text="OOO" />,
    disabled: true,
    disabledReason: 'Morgan is out of office until Dec 29 and cannot be assigned.',
  },
  { id: 'rev4', label: 'Priya Patel', description: 'Platform Ops · 1 review this week', badge: 'Platform' },
  { id: 'rev5', label: 'Jordan Kim', description: 'Security Eng · 3 reviews this week', badge: 'Security' },
];

function AssignReviewers() {
  const [selected, setSelected] = useState([]);
  const [assigned, setAssigned] = useState(null);

  return (
    <>
      <TransferList
        layout="picker"
        title="Assign Reviewers"
        description="Choose 1 to 3 reviewers for this change request."
        items={REVIEWERS}
        value={selected}
        onChange={(ids) => setSelected(ids)}
        min={1}
        max={3}
        arrangement="stacked"
        searchable
        showOrder={false}
        primaryAction={{
          label: 'Assign Reviewers',
          onClick: (_ids, items) => setAssigned(items),
        }}
      />
      {assigned && (
        <p>Assigned: {assigned.map((r) => r.label).join(', ')}</p>
      )}
    </>
  );
}`}
      >
        <div className="w-full max-w-xl space-y-3">
          <TransferList
            layout="picker"
            title="Assign Reviewers"
            description="Choose 1 to 3 reviewers for this change request."
            items={REVIEWERS}
            value={selectedReviewers}
            onChange={(ids) => setSelectedReviewers(ids)}
            min={1}
            max={3}
            arrangement="stacked"
            searchable
            showOrder={false}
            primaryAction={{
              label: 'Assign Reviewers',
              onClick: (_ids, items) => setAssignedReviewers(items),
            }}
          />
          {assignedReviewers && (
            <Alert>
              <AlertDescription className="m-0 flex items-center gap-2">
                <UsersThree weight="bold" style={{ width: 14, height: 14, color: 'var(--accent)' }} />
                Assigned{' '}
                <strong className="text-[var(--foreground)]">
                  {assignedReviewers.map((r) => r.label).join(', ')}
                </strong>{' '}
                to this change request.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Loading, Empty & Max-Reached States"
        description="Switch between the three edge-case states a picker commonly needs: a loading skeleton while candidates are fetched, an empty list when nothing is selectable, and the disabled/tooltip feedback shown once max is already reached."
        code={`import { useState } from 'react';
import { TransferList } from 'invin-uix/ui/transfer-list';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';

const ESCALATION_CONTACTS = [
  { id: 'c1', label: 'Alex Rivera', description: 'Primary on-call · Platform Ops' },
  { id: 'c2', label: 'Samira Chen', description: 'Secondary on-call · Security Eng' },
  { id: 'c3', label: 'Morgan Lee', description: 'Backup on-call · Platform Ops' },
  { id: 'c4', label: 'Jordan Kim', description: 'Backup on-call · Security Eng' },
];

function PickerStates() {
  const [demoState, setDemoState] = useState('loading');

  return (
    <>
      <SegmentedControl
        options={[
          { value: 'loading', label: 'Loading' },
          { value: 'empty', label: 'Empty list' },
          { value: 'maxed', label: 'Max reached' },
        ]}
        value={demoState}
        onValueChange={setDemoState}
      />

      {demoState === 'loading' && (
        <TransferList layout="picker" title="Escalation Contacts" items={ESCALATION_CONTACTS} loading />
      )}

      {demoState === 'empty' && (
        <TransferList
          layout="picker"
          title="Escalation Contacts"
          description="No on-call engineers are available for this window."
          items={[]}
        />
      )}

      {demoState === 'maxed' && (
        // Uncontrolled: defaultValue pre-selects 2 of 2 max, so every
        // remaining row is disabled and shows the "Maximum of 2 items
        // selected" tooltip reason out of the box.
        <TransferList
          layout="picker"
          title="Escalation Contacts"
          description="Already at the 2-contact limit for this incident."
          items={ESCALATION_CONTACTS}
          defaultValue={['c1', 'c2']}
          max={2}
        />
      )}
    </>
  );
}`}
      >
        <div className="w-full space-y-4">
          <SegmentedControl
            options={DEMO_STATE_OPTIONS}
            value={demoState}
            onValueChange={setDemoState}
          />

          {demoState === 'loading' && (
            <TransferList layout="picker" title="Escalation Contacts" items={ESCALATION_CONTACTS} loading />
          )}

          {demoState === 'empty' && (
            <TransferList
              layout="picker"
              title="Escalation Contacts"
              description="No on-call engineers are available for this window."
              items={[]}
            />
          )}

          {demoState === 'maxed' && (
            <TransferList
              key="maxed"
              layout="picker"
              title="Escalation Contacts"
              description="Already at the 2-contact limit for this incident."
              items={ESCALATION_CONTACTS}
              defaultValue={['c1', 'c2']}
              max={2}
            />
          )}
        </div>
      </PlaygroundSection>

      <PropsTable
        title="Picker-layout-only props"
        props={[
          { name: 'value / defaultValue', type: 'string[]', default: '[]', description: 'Selected item IDs (controlled / uncontrolled)' },
          { name: 'min / max', type: 'number', default: '0 / —', description: 'Min required for primaryAction; max disables extra options once reached' },
          { name: 'lockBy', type: '(item) => string | undefined', default: '—', description: 'Disables items whose key differs from the first selected item' },
          { name: 'showOrder', type: 'boolean', default: 'true', description: 'Prefix selected chips with 1., 2., …' },
          { name: 'arrangement', type: "'split' | 'stacked'", default: "'split'", description: 'Side-by-side (split) or single-column (stacked) arrangement' },
          { name: 'incompatibleReason', type: 'string | (item, lockedKey) => ReactNode', default: '—', description: 'Custom tooltip reason when an item is blocked by lockBy' },
          { name: 'maxListHeight', type: 'number | string', default: '264', description: 'Maximum height of the scrollable option list' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Renders a skeleton in place of the list and selected tray' },
          { name: 'primaryAction', type: 'TransferListAction', default: '—', description: 'Footer action button; disabled until min selections are met' },
          { name: 'footer', type: 'ReactNode', default: '—', description: 'Extra controls rendered in the footer beside the primary action' },
          { name: 'title / description', type: 'ReactNode', default: '—', description: 'Optional heading and helper text above the picker' },
          { name: 'labels', type: 'Partial<TransferListLabels>', default: '—', description: 'Override any built-in label (selectedTitle, searchPlaceholder, clear, empty states, etc.)' },
        ]}
      />
    </ComponentPage>
  );
}
