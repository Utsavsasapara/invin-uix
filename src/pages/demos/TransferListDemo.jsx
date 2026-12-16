import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { TransferList } from 'invin-uix/ui/transfer-list';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';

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

export default function TransferListDemo() {
  const [targetKeys, setTargetKeys] = useState(['firewall-logs', 'dns-logs', 'cloudtrail']);
  const [lastMove, setLastMove] = useState(null);

  const [permissions, setPermissions] = useState(['read-alerts', 'ack-alerts']);

  const handleChange = (next, info) => {
    setTargetKeys(next);
    setLastMove(info);
  };

  return (
    <ComponentPage
      name="Transfer List"
      description="Dual-pane searchable shuttle list for moving items between an available set and a selected set. Reach for it for collector/log-source assignment, RBAC permission grants, or any other bulk membership-editing task where a plain multi-select would get unwieldy."
      importCode={`import { TransferList } from 'invin-uix/ui/transfer-list';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >

      {/* ─── Interactive Playground ────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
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

      {/* ─── Props Table ────────────────────────────────────────── */}
      <PropsTable
        props={[
          { name: 'items', type: 'TransferListItem[]', default: '—', description: 'The full set of items, split between panes by targetKeys' },
          { name: 'targetKeys', type: 'string[]', default: '—', description: 'Controlled ids currently in the right (target) pane' },
          { name: 'defaultTargetKeys', type: 'string[]', default: '[]', description: 'Uncontrolled initial ids in the right pane' },
          { name: 'onChange', type: "(targetKeys: string[], info: { direction: 'left' | 'right'; movedKeys: string[] }) => void", default: '—', description: 'Fired whenever items move between panes' },
          { name: 'titles', type: '[ReactNode, ReactNode]', default: "['Available', 'Selected']", description: 'Titles for the source and target panes' },
          { name: 'searchable', type: 'boolean', default: 'true', description: 'Show a search box in each pane' },
          { name: 'searchPlaceholder', type: 'string', default: "'Search...'", description: 'Placeholder for both search boxes' },
          { name: 'filterOption', type: '(query: string, item: TransferListItem) => boolean', default: 'label/description match', description: 'Override the default search matcher' },
          { name: 'listHeight', type: 'number', default: '260', description: "Height (px) of each pane's scrollable list" },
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
        ]}
      />

      <Separator variant="bold" />

      {/* ─── Real-world Use Cases ───────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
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

    </ComponentPage>
  );
}
