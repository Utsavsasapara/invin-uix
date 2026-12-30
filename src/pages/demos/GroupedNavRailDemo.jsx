import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { GroupedNavRail } from 'invin-uix/ui/grouped-nav-rail';
import { Separator } from 'invin-uix/ui/separator';
import { Badge } from 'invin-uix/ui/badge';
import {
  Gauge, Users, CreditCard, Gear, Bell, Shield, Plug, Key,
} from 'invin-uix/ui/icons';

const settingsGroups = [
  {
    id: 'account',
    label: 'Account',
    items: [
      { id: 'profile', label: 'Profile', description: 'Name, email, and avatar', icon: <Gauge size={16} weight="bold" /> },
      { id: 'security', label: 'Security', description: 'Password and two-factor auth', icon: <Shield size={16} weight="bold" /> },
      { id: 'notifications', label: 'Notifications', description: 'Email and in-app alerts', icon: <Bell size={16} weight="bold" /> },
    ],
  },
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'members', label: 'Members', description: 'Invite and manage teammates', icon: <Users size={16} weight="bold" />, count: 24 },
      { id: 'billing', label: 'Billing', description: 'Plan, invoices, and usage', icon: <CreditCard size={16} weight="bold" />, badge: <Badge variant="warning" size="sm">Past due</Badge> },
      { id: 'integrations', label: 'Integrations', description: 'Connected apps and webhooks', icon: <Plug size={16} weight="bold" /> },
    ],
  },
  {
    id: 'developer',
    label: 'Developer',
    items: [
      { id: 'api-keys', label: 'API Keys', description: 'Manage personal access tokens', icon: <Key size={16} weight="bold" /> },
      { id: 'advanced', label: 'Advanced', description: 'Export data, danger zone', icon: <Gear size={16} weight="bold" />, disabled: true },
    ],
  },
];

export default function GroupedNavRailDemo() {
  const [selected, setSelected] = useState('profile');

  return (
    <ComponentPage
      name="Grouped Nav Rail"
      description="A grouped vertical section navigator with roving keyboard navigation (arrow keys, Home/End) and an optional search filter. Use as the left rail of a settings page, admin console, or any master-detail layout where items are organized into labeled sections rather than a flat list. Reach for Tabs when there are only a handful of flat, ungrouped destinations, and Sidebar when you need top-level app navigation rather than a page-scoped section list."
      importCode={`import { GroupedNavRail } from 'invin-uix/ui/grouped-nav-rail';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Toggle search and loading states, and switch the mobile layout mode."
        controls={[
          { name: 'searchable', type: 'boolean', label: 'Searchable', default: true },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
          {
            name: 'mobileLayout',
            type: 'select',
            label: 'Mobile layout (<768px)',
            default: 'scroll',
            options: [
              { value: 'scroll', label: 'Horizontal scroll strip' },
              { value: 'stack', label: 'Stacked list' },
            ],
          },
        ]}
      >
        {(props) => (
          <div className="flex w-full max-w-md">
            <GroupedNavRail
              groups={settingsGroups}
              value={selected}
              onValueChange={setSelected}
              searchable={props.searchable}
              loading={props.loading}
              disabled={props.disabled}
              mobileLayout={props.mobileLayout}
              className="w-64"
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Settings Page Rail"
        description="Grouped sections with icons, descriptions, counts, and trailing badges — drive the active section from outside with value/onValueChange so the rest of the page can swap in the matching detail panel."
        code={`import { useState } from 'react';
import { GroupedNavRail } from 'invin-uix/ui/grouped-nav-rail';
import { Badge } from 'invin-uix/ui/badge';
import { Gauge, Users, CreditCard, Shield, Bell, Plug, Key, Gear } from 'invin-uix/ui/icons';

const groups = [
  {
    id: 'account',
    label: 'Account',
    items: [
      { id: 'profile', label: 'Profile', description: 'Name, email, and avatar', icon: <Gauge size={16} weight="bold" /> },
      { id: 'security', label: 'Security', description: 'Password and two-factor auth', icon: <Shield size={16} weight="bold" /> },
      { id: 'notifications', label: 'Notifications', description: 'Email and in-app alerts', icon: <Bell size={16} weight="bold" /> },
    ],
  },
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'members', label: 'Members', icon: <Users size={16} weight="bold" />, count: 24 },
      { id: 'billing', label: 'Billing', icon: <CreditCard size={16} weight="bold" />, badge: <Badge variant="warning" size="sm">Past due</Badge> },
      { id: 'integrations', label: 'Integrations', icon: <Plug size={16} weight="bold" /> },
    ],
  },
];

const [selected, setSelected] = useState('profile');

<GroupedNavRail groups={groups} value={selected} onValueChange={setSelected} />`}
      >
        <div className="flex w-full max-w-md">
          <GroupedNavRail
            groups={settingsGroups}
            value={selected}
            onValueChange={setSelected}
            className="w-64"
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Searchable, with Header & Footer Slots"
        description="searchable adds a filter input above the groups. header and footer add custom slots around the list — e.g. a workspace switcher above, and a 'Back to dashboard' link below."
        code={`<GroupedNavRail
  groups={groups}
  value={selected}
  onValueChange={setSelected}
  searchable
  header={<p className="px-1 text-caption font-semibold text-[var(--foreground)]">Settings</p>}
  footer={<a href="/dashboard" className="px-1 text-caption text-[var(--accent)]">← Back to dashboard</a>}
/>`}
      >
        <div className="flex w-full max-w-md">
          <GroupedNavRail
            groups={settingsGroups}
            value={selected}
            onValueChange={setSelected}
            searchable
            header={
              <p className="px-1 m-0 text-[length:var(--text-caption)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                Settings
              </p>
            }
            footer={
              <a
                href="#"
                className="px-1 text-[length:var(--text-caption)] text-[var(--accent)] underline underline-offset-2"
              >
                ← Back to dashboard
              </a>
            }
            className="w-64"
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Empty State"
        description="Pass an empty groups array (e.g. before the first section has been configured for a new workspace) to show emptyMessage instead of a blank rail."
        code={`<GroupedNavRail groups={[]} emptyMessage="No sections configured yet." />`}
      >
        <div className="flex w-full max-w-md">
          <GroupedNavRail groups={[]} emptyMessage="No sections configured yet." className="w-64" />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="GroupedNavRail Props"
        props={[
          { name: 'groups', type: 'GroupedNavRailGroup[]', default: '—', description: 'Grouped sections of navigable items', required: true },
          { name: 'value', type: 'string', default: '—', description: 'Controlled selected item id' },
          { name: 'defaultValue', type: 'string', default: '—', description: 'Uncontrolled initial selected item id' },
          { name: 'onValueChange', type: '(id) => void', default: '—', description: 'Called when the user selects a different item (non-href items only)' },
          { name: 'searchable', type: 'boolean', default: 'false', description: 'Show a search filter above the groups' },
          { name: 'header', type: 'ReactNode', default: '—', description: 'Optional slot rendered above the search input / groups' },
          { name: 'footer', type: 'ReactNode', default: '—', description: 'Optional slot rendered below the groups' },
          { name: 'mobileLayout', type: "'scroll' | 'stack'", default: "'scroll'", description: 'Mobile (<768px) layout: a horizontally-scrollable strip, or the same stacked list' },
          { name: 'labels', type: 'GroupedNavRailLabels', default: '—', description: 'Overrides for the search placeholder and no-results message' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Show a loading skeleton in place of groups' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the entire rail' },
          { name: 'emptyMessage', type: 'ReactNode', default: '—', description: 'Shown when groups contains no items' },
        ]}
      />

      <PropsTable
        title="GroupedNavRailItem"
        props={[
          { name: 'id', type: 'string', default: '—', description: 'Stable unique identifier', required: true },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Item label', required: true },
          { name: 'searchText', type: 'string', default: '—', description: 'Plain-text override used for searchable filtering when label is JSX' },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Short supporting description shown below the label on wide layouts' },
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Leading icon' },
          { name: 'iconTone', type: "'default' | 'accent' | 'success' | 'warning' | 'destructive' | 'info'", default: '—', description: 'Tinted tone applied to the icon — renders a tile instead of a plain glyph' },
          { name: 'count', type: 'ReactNode', default: '—', description: 'Numeric/text count rendered at the trailing edge' },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Badge rendered at the trailing edge, after count' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable this item (still rendered, excluded from selection and keyboard navigation)' },
          { name: 'href', type: 'string', default: '—', description: 'Navigation href — renders an <a> instead of a selectable <button>' },
        ]}
      />
    </ComponentPage>
  );
}
