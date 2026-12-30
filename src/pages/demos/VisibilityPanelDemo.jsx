import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import {
  VisibilityPopover,
  VisibilityPanel,
  ArrangeBar,
} from 'invin-uix/ui/visibility-panel';
import { DragDropGrid, DragHandle } from 'invin-uix/ui/drag-drop';
import { Button } from 'invin-uix/ui/button';
import { Card } from 'invin-uix/ui/card';
import { Badge } from 'invin-uix/ui/badge';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerBody } from 'invin-uix/ui/drawer';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { Separator } from 'invin-uix/ui/separator';
import {
  Cloud,
  Database,
  GitBranch,
  ShieldCheck,
  Desktop,
  Bug,
  HardDrives,
  Users,
  Lock,
} from 'invin-uix/ui/icons';

const initialItems = [
  { id: 'aws', label: 'AWS', icon: <Cloud size={14} weight="bold" />, metric: '45 assets' },
  { id: 'azure', label: 'Azure', icon: <Cloud size={14} weight="bold" />, metric: '2 assets' },
  { id: 'gcp', label: 'GCP', icon: <Cloud size={14} weight="bold" />, metric: '5 assets' },
  { id: 'itdb', label: 'Assentra ITDB', icon: <Database size={14} weight="bold" />, metric: '668 assets' },
  {
    id: 'correlation',
    label: 'Asset Correlation',
    icon: <GitBranch size={14} weight="bold" />,
    metric: '74.8% managed',
    children: [
      { id: 'corr-flow', label: 'Correlation Flow', description: 'Inventory to EDR outcome map' },
      { id: 'corr-cov', label: 'Endpoint Coverage', description: 'Installed vs missing breakdown' },
    ],
  },
  { id: 'vmware', label: 'VMware ESXi', icon: <HardDrives size={14} weight="bold" />, metric: '161 assets' },
  { id: 'manageengine', label: 'ManageEngine', icon: <Desktop size={14} weight="bold" />, metric: '99 devices' },
  { id: 'morphisec', label: 'MorphiSec', icon: <ShieldCheck size={14} weight="bold" />, metric: '301 devices' },
  { id: 'm365', label: 'Microsoft 365', icon: <Users size={14} weight="bold" />, metric: '1,241 identities' },
  { id: 'vuln', label: 'Vulnerabilities', icon: <Bug size={14} weight="bold" />, metric: '955 CVEs' },
  { id: 'secrets', label: 'API Keys', icon: <Lock size={14} weight="bold" />, metric: '14 active' },
];

const LARGE_COLUMN_GROUPS = [
  { id: 'assetName', label: 'Asset Name', group: 'Identity', disabled: true, lockedReason: 'Primary identifier — cannot be hidden.' },
  { id: 'hostname', label: 'Hostname', group: 'Identity' },
  { id: 'ipAddress', label: 'IP Address', group: 'Identity' },
  { id: 'macAddress', label: 'MAC Address', group: 'Identity' },
  { id: 'os', label: 'Operating System', group: 'Identity' },
  { id: 'domain', label: 'Domain', group: 'Identity' },
  { id: 'severity', label: 'Severity', group: 'Risk', disabled: true, lockedReason: 'Required for the default risk sort order.' },
  {
    id: 'riskScoring',
    label: 'Risk Scoring',
    group: 'Risk',
    children: [
      { id: 'cvss', label: 'CVSS Score', description: 'Base severity score (0–10)' },
      { id: 'epss', label: 'EPSS Score', description: 'Predicted exploitation probability' },
    ],
  },
  { id: 'exploitAvailable', label: 'Exploit Available', group: 'Risk' },
  { id: 'cveCount', label: 'CVE Count', group: 'Risk' },
  { id: 'exposureType', label: 'Exposure Type', group: 'Risk' },
  { id: 'firstSeen', label: 'First Seen', group: 'Risk' },
  { id: 'owner', label: 'Owner', group: 'Ownership' },
  { id: 'team', label: 'Team', group: 'Ownership' },
  { id: 'businessUnit', label: 'Business Unit', group: 'Ownership' },
  { id: 'environment', label: 'Environment', group: 'Ownership' },
  { id: 'tags', label: 'Tags', group: 'Ownership' },
  { id: 'notes', label: 'Notes', group: 'Ownership' },
  { id: 'vlan', label: 'VLAN', group: 'Network' },
  { id: 'subnet', label: 'Subnet', group: 'Network' },
  { id: 'region', label: 'Region', group: 'Network' },
  { id: 'datacenter', label: 'Datacenter', group: 'Network' },
  { id: 'zone', label: 'Zone', group: 'Network' },
  { id: 'gateway', label: 'Gateway', group: 'Network' },
  { id: 'createdAt', label: 'Created At', group: 'Metadata' },
  { id: 'updatedAt', label: 'Updated At', group: 'Metadata' },
  { id: 'lastScanned', label: 'Last Scanned', group: 'Metadata' },
  { id: 'source', label: 'Source', group: 'Metadata' },
  { id: 'confidence', label: 'Confidence', group: 'Metadata' },
];

const LARGE_COLUMN_DEFAULTS = Object.fromEntries(
  LARGE_COLUMN_GROUPS.flatMap((item) => [
    [item.id, !['macAddress', 'gateway', 'notes', 'confidence'].includes(item.id)],
    ...(item.children ?? []).map((c) => [c.id, true]),
  ])
);

const DEFAULT_VISIBILITY = {
  aws: true,
  azure: true,
  gcp: false,
  itdb: true,
  correlation: true,
  'corr-flow': true,
  'corr-cov': true,
  vmware: true,
  manageengine: true,
  morphisec: true,
  m365: false,
  vuln: true,
  secrets: false,
};

export default function VisibilityPanelDemo() {
  const [visibility, setVisibility] = useState(DEFAULT_VISIBILITY);
  const [order, setOrder] = useState(() => initialItems.map((s) => s.id));
  const [arranging, setArranging] = useState(false);
  const [orderSnapshot, setOrderSnapshot] = useState(null);

  const [instantVisibility, setInstantVisibility] = useState({
    aws: true,
    azure: true,
    vuln: true,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [customRenderVisibility, setCustomRenderVisibility] = useState({
    aws: true,
    azure: true,
    gcp: false,
    itdb: true,
    vuln: true,
  });
  const [savingCustomRender, setSavingCustomRender] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState({
    name: true,
    owner: true,
    region: true,
    ip: false,
    updated: true,
  });

  const [largeColumnVisibility, setLargeColumnVisibility] = useState(LARGE_COLUMN_DEFAULTS);

  const [notifPrefs, setNotifPrefs] = useState({
    security: true,
    billing: true,
    digest: false,
    exports: true,
  });
  const [notifFreq, setNotifFreq] = useState({
    security: 'instant',
    billing: 'daily',
    digest: 'weekly',
    exports: 'instant',
  });

  const columnItems = [
    { id: 'name', label: 'Hostname', group: 'Identity', disabled: true, lockedReason: 'Primary identifier column cannot be hidden.' },
    { id: 'owner', label: 'Owner', group: 'Identity' },
    { id: 'region', label: 'Region', group: 'Infrastructure' },
    { id: 'ip', label: 'IP Address', group: 'Infrastructure' },
    { id: 'updated', label: 'Last Synced', group: 'Metadata' },
  ];

  const notifItems = [
    {
      id: 'security',
      label: 'Critical security alerts',
      description: 'Mandatory breach and credential alerts.',
      group: 'Alerts',
      disabled: true,
      lockedReason: 'Required by workspace security policy.',
      trailing: (
        <Badge variant="outline" size="sm">Required</Badge>
      ),
    },
    {
      id: 'billing',
      label: 'Quota & billing notices',
      description: 'Usage threshold warnings above 80%.',
      group: 'Alerts',
      trailing: (
        <Select value={notifFreq.billing} onValueChange={(v) => setNotifFreq((p) => ({ ...p, billing: v }))}>
          <SelectTrigger className="h-7 w-[92px] text-caption">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="instant">Instant</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
    {
      id: 'digest',
      label: 'Weekly posture digest',
      description: 'Summary emailed every Monday.',
      group: 'Reports',
      trailing: (
        <Select value={notifFreq.digest} onValueChange={(v) => setNotifFreq((p) => ({ ...p, digest: v }))}>
          <SelectTrigger className="h-7 w-[92px] text-caption">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
    {
      id: 'exports',
      label: 'Export ready',
      description: 'Notify when CSV/PDF downloads finish.',
      group: 'Reports',
    },
  ];

  const orderedVisibleWidgets = order
    .map((id) => initialItems.find((s) => s.id === id))
    .filter((s) => s && visibility[s.id]);

  const startArrange = () => {
    setOrderSnapshot([...order]);
    setArranging(true);
  };

  const cancelArrange = () => {
    if (orderSnapshot) setOrder(orderSnapshot);
    setOrderSnapshot(null);
    setArranging(false);
  };

  const doneArrange = () => {
    setOrderSnapshot(null);
    setArranging(false);
  };

  const resetAll = () => {
    setOrder(initialItems.map((s) => s.id));
    setVisibility(
      Object.fromEntries(
        initialItems.flatMap((s) => [
          [s.id, true],
          ...(s.children ?? []).map((c) => [c.id, true]),
        ])
      )
    );
  };

  const handleReorder = (nextVisible) => {
    // Splice reordered visible ids back into the full order list while keeping hidden positions intact.
    const visibleIds = nextVisible.map((item) => item.id);
    let cursor = 0;
    setOrder((prev) => prev.map((id) => (visibility[id] ? visibleIds[cursor++] : id)));
  };

  return (
    <ComponentPage
      name="Visibility Panel"
      description="Scrollable popover control for toggling view sections and nested sub-items with draft Save/Reset semantics, SearchInput filtering, and ArrangeBar paired with DragDropGrid for live card reordering."
      importCode={`import { VisibilityPopover, ArrangeBar } from 'invin-uix/ui/visibility-panel';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Full Working Flow: Search, Scroll, Toggle & Live Drag-Drop Arrange"
        description="Open Customize to scroll all 11 items, filter with search, expand Asset Correlation, and Save. Click Arrange to drag cards into a new order with Cancel (revert) and Done (commit)."
        code={`import { VisibilityPopover, ArrangeBar } from 'invin-uix/ui/visibility-panel';
import { DragDropGrid, DragHandle } from 'invin-uix/ui/drag-drop';

<VisibilityPopover
  items={items}
  value={visibility}
  searchable
  onSave={setVisibility}
  onArrange={startArrange}
/>
{arranging && (
  <ArrangeBar onCancel={cancelArrange} onDone={doneArrange} onReset={resetAll} />
)}
<DragDropGrid
  items={visibleWidgets}
  columns={3}
  handle={arranging}
  disabled={!arranging}
  getItemId={(w) => w.id}
  getItemLabel={(w) => w.label}
  onReorder={handleReorder}
  renderItem={({ item, dragHandleProps, isDragging }) => (
    <Card className={isDragging ? 'opacity-60' : ''}>
      {arranging && <DragHandle {...dragHandleProps} />}
      <span>{item.label}</span>
    </Card>
  )}
/>`}
      >
        <div className="w-full space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="m-0 text-label text-[var(--muted-foreground)]">
                Showing <strong className="text-[var(--foreground)]">{orderedVisibleWidgets.length}</strong> of {initialItems.length} widgets
              </p>
              {arranging && <Badge variant="default" size="sm">Arrange mode</Badge>}
            </div>

            <VisibilityPopover
              items={initialItems}
              value={visibility}
              searchable
              onSave={setVisibility}
              onReset={resetAll}
              onArrange={startArrange}
            />
          </div>

          {arranging && (
            <ArrangeBar
              hint="Drag any card by its handle to reorder your view. Click Done to keep or Cancel to revert."
              onCancel={cancelArrange}
              onDone={doneArrange}
              onReset={resetAll}
            />
          )}

          <div className="w-full">
            <DragDropGrid
              items={orderedVisibleWidgets}
              columns={3}
              gap="md"
              handle
              disabled={!arranging}
              className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              getItemId={(item) => item.id}
              getItemLabel={(item) => item.label}
              onReorder={handleReorder}
              renderItem={({ item, dragHandleProps, isDragging }) => (
                <Card
                  className={`p-4 transition-colors duration-150 ${
                    arranging ? 'border-[var(--accent-line)] border-dashed' : ''
                  } ${isDragging ? 'opacity-60 ring-2 ring-[var(--ring)]' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-label font-semibold text-[var(--foreground)]">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </div>
                      <p className="m-0 mt-1 text-caption text-[var(--muted-foreground)]">
                        {item.children
                          ? `${item.children.filter((c) => visibility[c.id]).length}/${item.children.length} sub-items visible · ${item.metric}`
                          : item.metric}
                      </p>
                    </div>
                    {arranging && <DragHandle {...dragHandleProps} aria-label={`Reorder ${item.label}`} />}
                  </div>
                </Card>
              )}
            />
          </div>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Beyond Widgets: Notification Preferences (Inline Panel)"
        description="Use VisibilityPanel directly inside Settings pages or tabs with flat group headers, item descriptions, lockedReason tooltips, trailing controls (like frequency Select), and Select all / Clear all."
        code={`<VisibilityPanel
  items={notifItems}
  value={notifPrefs}
  labels={{
    title: 'Notification Preferences',
    formatCount: (v, t) => \`\${v}/\${t} enabled\`,
  }}
  showSelectAll
  showCancel
  onSave={setNotifPrefs}
/>`}
      >
        <div className="w-full max-w-lg">
          <VisibilityPanel
            items={notifItems}
            value={notifPrefs}
            labels={{
              title: 'Notification Preferences',
              formatCount: (v, t) => `${v}/${t} enabled`,
              selectAll: 'Enable all',
              clearAll: 'Mute optional',
            }}
            showSelectAll
            showCancel
            onSave={setNotifPrefs}
            onReset={() => setNotifPrefs({ security: true, billing: true, digest: true, exports: true })}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Beyond Widgets: Table Columns Inside a Drawer"
        description="Embed VisibilityPanel inside a Drawer or Dialog when configuring table columns, export fields, or sidebar links."
        code={`<Drawer open={open} onOpenChange={setOpen}>
  <DrawerContent>
    <DrawerHeader><DrawerTitle>Configure Columns</DrawerTitle></DrawerHeader>
    <DrawerBody>
      <VisibilityPanel
        items={columnItems}
        value={columnVisibility}
        labels={{ title: 'Table Columns', formatCount: (v, t) => \`\${v}/\${t} columns\` }}
        searchable
        showSelectAll
        onSave={setColumnVisibility}
      />
    </DrawerBody>
  </DrawerContent>
</Drawer>`}
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {columnItems.map((col) => (
              <Badge key={col.id} variant={columnVisibility[col.id] ? 'default' : 'secondary'} size="sm">
                {col.label}
              </Badge>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setDrawerOpen(true)}>
            Configure columns
          </Button>
          <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Table Column Settings</DrawerTitle>
              </DrawerHeader>
              <DrawerBody>
                <VisibilityPanel
                  items={columnItems}
                  value={columnVisibility}
                  labels={{
                    title: 'Table Columns',
                    searchPlaceholder: 'Filter columns…',
                    formatCount: (v, t) => `${v}/${t} columns`,
                  }}
                  searchable
                  showSelectAll
                  showCancel
                  maxListHeight="60vh"
                  onSave={(next) => {
                    setColumnVisibility(next);
                    setDrawerOpen(false);
                  }}
                  onCancel={() => setDrawerOpen(false)}
                />
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Instant Apply Mode (No Save Button)"
        description="Use applyMode='instant' for lightweight views where toggling a switch immediately shows or hides sections without requiring confirmation."
        code={`<VisibilityPopover
  items={compactItems}
  value={instantVisibility}
  applyMode="instant"
  onValueChange={setInstantVisibility}
  triggerLabel="Columns"
/>`}
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {Object.entries(instantVisibility).map(([id, visible]) => (
              <Badge key={id} variant={visible ? 'default' : 'secondary'} size="sm">
                {id.toUpperCase()}: {visible ? 'Shown' : 'Hidden'}
              </Badge>
            ))}
          </div>
          <VisibilityPopover
            items={initialItems.slice(0, 2).concat([initialItems[9]])}
            value={instantVisibility}
            applyMode="instant"
            triggerLabel="Visible widgets"
            onValueChange={setInstantVisibility}
            onReset={() => setInstantVisibility({ aws: true, azure: true, vuln: true })}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Row Renderer (renderItem) & Async Saving State"
        description="renderItem fully replaces the built-in row layout — here each row becomes a label plus a Shown/Hidden Badge instead of the default description/count text — while toggleControl still wires up the real switch. onSave simulates a network write: the Save button shows its loading lock via `saving` until the request resolves."
        code={`import { useState } from 'react';
import { VisibilityPanel } from 'invin-uix/ui/visibility-panel';
import { Badge } from 'invin-uix/ui/badge';

const items = [
  { id: 'aws', label: 'AWS', icon: <Cloud size={14} weight="bold" /> },
  { id: 'azure', label: 'Azure', icon: <Cloud size={14} weight="bold" /> },
  { id: 'gcp', label: 'GCP', icon: <Cloud size={14} weight="bold" /> },
];

function CustomRenderPanel() {
  const [visibility, setVisibility] = useState({ aws: true, azure: true, gcp: false });
  const [saving, setSaving] = useState(false);

  return (
    <VisibilityPanel
      items={items}
      value={visibility}
      saving={saving}
      renderItem={({ item, checked, toggleControl }) => (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {item.icon}
            <span>{item.label}</span>
            <Badge size="sm" variant={checked ? 'default' : 'secondary'}>{checked ? 'Shown' : 'Hidden'}</Badge>
          </div>
          {toggleControl}
        </div>
      )}
      onSave={(next) => {
        setSaving(true);
        // Simulated network write — Save stays locked until this resolves.
        setTimeout(() => { setVisibility(next); setSaving(false); }, 700);
      }}
    />
  );
}`}
      >
        <div className="w-full max-w-md">
          <VisibilityPanel
            items={initialItems.filter((item) => ['aws', 'azure', 'gcp', 'itdb', 'vuln'].includes(item.id))}
            value={customRenderVisibility}
            saving={savingCustomRender}
            renderItem={({ item, checked, toggleControl }) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {item.icon}
                  <span className="text-[length:var(--text-label)] font-[var(--font-weight-medium)] text-[var(--foreground)]">
                    {item.label}
                  </span>
                  <Badge size="sm" variant={checked ? 'default' : 'secondary'}>
                    {checked ? 'Shown' : 'Hidden'}
                  </Badge>
                </div>
                {toggleControl}
              </div>
            )}
            onSave={(next) => {
              setSavingCustomRender(true);
              setTimeout(() => {
                setCustomRenderVisibility(next);
                setSavingCustomRender(false);
              }, 700);
            }}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Large Grouped Column Picker (5 Groups, 29 Items)"
        description="A real-scale column picker — 29 columns across 5 groups (Identity, Risk, Ownership, Network, Metadata), one collapsible parent with 2 sub-columns, 2 locked required columns, and a capped list height so the panel scrolls internally instead of overflowing the viewport on mobile. The header's live count updates as you toggle; Save commits as a draft, Reset restores the defaults."
        code={`import { useState } from 'react';
import { VisibilityPanel } from 'invin-uix/ui/visibility-panel';

const COLUMN_GROUPS = [
  { id: 'assetName', label: 'Asset Name', group: 'Identity', disabled: true, lockedReason: 'Primary identifier — cannot be hidden.' },
  { id: 'hostname', label: 'Hostname', group: 'Identity' },
  // ...29 total columns across 5 groups
  {
    id: 'riskScoring',
    label: 'Risk Scoring',
    group: 'Risk',
    children: [
      { id: 'cvss', label: 'CVSS Score', description: 'Base severity score (0–10)' },
      { id: 'epss', label: 'EPSS Score', description: 'Predicted exploitation probability' },
    ],
  },
  { id: 'severity', label: 'Severity', group: 'Risk', disabled: true, lockedReason: 'Required for the default risk sort order.' },
];

const [visibility, setVisibility] = useState(DEFAULT_COLUMN_VISIBILITY);

<VisibilityPanel
  items={COLUMN_GROUPS}
  value={visibility}
  labels={{ title: 'Table Columns', formatCount: (v, t) => \`\${v}/\${t} columns\` }}
  searchable
  showSelectAll
  showCancel
  maxListHeight="50vh"
  onSave={setVisibility}
  onReset={() => setVisibility(DEFAULT_COLUMN_VISIBILITY)}
/>`}
      >
        <div className="w-full max-w-lg">
          <VisibilityPanel
            items={LARGE_COLUMN_GROUPS}
            value={largeColumnVisibility}
            labels={{
              title: 'Table Columns',
              searchPlaceholder: 'Filter columns…',
              formatCount: (v, t) => `${v}/${t} columns`,
            }}
            searchable
            showSelectAll
            showCancel
            maxListHeight="50vh"
            onSave={setLargeColumnVisibility}
            onReset={() => setLargeColumnVisibility(LARGE_COLUMN_DEFAULTS)}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'items', type: 'VisibilityItem[]', default: '[]', description: 'Toggleable items and optional nested sub-items', required: true },
          { name: 'value / defaultValue', type: 'Record<string, boolean>', default: '—', description: 'Visibility map keyed by item/sub-item id' },
          { name: 'searchable', type: 'boolean', default: 'false', description: 'Adds a SearchInput inside the popover for 8+ items' },
          { name: 'applyMode', type: "'draft' | 'instant'", default: "'draft'", description: 'Commit on Save click or immediately per toggle' },
          { name: 'onSave', type: '(next) => void', default: '—', description: 'Called when changes are committed' },
          { name: 'onArrange', type: '() => void', default: '—', description: 'Enters card rearrange mode when provided' },
          { name: 'saving', type: 'boolean', default: 'false', description: 'Shows loading lock on Save button' },
          { name: 'renderItem', type: '(props: VisibilityItemRenderProps) => ReactNode', default: '—', description: 'Fully replaces the built-in row layout; receives { item, checked, onCheckedChange, toggleControl }' },
        ]}
      />
    </ComponentPage>
  );
}
