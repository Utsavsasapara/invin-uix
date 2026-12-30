import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { ActionTile } from 'invin-uix/ui/action-tile';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';
import { Toaster, toast } from 'invin-uix/ui/toast';
import {
  SquaresFour, Users, Gear, ChartBar, FileText, Plus,
  Bug, Database, ShieldCheck, Target, Plug, ClipboardText,
} from 'invin-uix/ui/icons';

const MODULES = [
  { key: 'overview', icon: SquaresFour, iconTone: 'default', title: 'Overview', description: 'Posture summary across every module' },
  { key: 'findings', icon: Bug, iconTone: 'destructive', title: 'Findings', description: 'Triage and remediate open findings', count: 124 },
  { key: 'assets', icon: Database, iconTone: 'accent', title: 'Assets', description: 'Inventory of discovered assets', count: 892 },
  { key: 'vulnerabilities', icon: ShieldCheck, iconTone: 'warning', title: 'Vulnerabilities', description: 'Risk-scored CVEs from every scanner' },
  { key: 'reports', icon: FileText, iconTone: 'info', title: 'Reports', description: 'Generate and schedule PDF exports' },
  { key: 'scans', icon: Target, iconTone: 'success', title: 'Scans', description: 'Upload results and track coverage' },
  { key: 'connectors', icon: Plug, iconTone: 'default', title: 'Connectors', description: 'Scanner and ticketing integrations' },
  { key: 'teams', icon: Users, iconTone: 'accent', title: 'Users & Teams', description: 'Manage roles and invitations', count: 24 },
  { key: 'compliance', icon: ClipboardText, iconTone: 'success', title: 'Compliance', description: 'Framework coverage and evidence' },
  { key: 'settings', icon: Gear, iconTone: 'default', title: 'Workspace Settings', description: 'Billing, security, and integrations', disabled: true },
];

export default function ActionTileDemo() {
  const [template, setTemplate] = useState('blank');
  const [showLoading, setShowLoading] = useState(false);
  const [lastOpened, setLastOpened] = useState(null);

  return (
    <ComponentPage
      name="Action Tile"
      description="A versatile card tile for launcher grids, settings menus, and wizard choice steps. Renders as a link, a clickable action row, or a selectable radio-card depending on which props are passed. Use for app launchers and quick-action grids (link/action modes) or template/plan pickers (selectable mode). Reach for KpiCard instead when the tile's main job is displaying a metric value, and plain Card when there is no single primary action or selection at all."
      importCode={`import { ActionTile } from 'invin-uix/ui/action-tile';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <Toaster position="top-right" />

      <InteractiveDemo
        title="Playground"
        description="Try every orientation, icon tone, and interaction state on a single tile."
        controls={[
          { name: 'orientation', type: 'select', label: 'Orientation', default: 'horizontal', options: [
            { value: 'horizontal', label: 'Horizontal' },
            { value: 'vertical', label: 'Vertical' },
          ] },
          { name: 'iconTone', type: 'select', label: 'Icon Tone', default: 'accent', options: [
            { value: 'default', label: 'Default' },
            { value: 'accent', label: 'Accent' },
            { value: 'success', label: 'Success' },
            { value: 'warning', label: 'Warning' },
            { value: 'destructive', label: 'Destructive' },
            { value: 'info', label: 'Info' },
          ] },
          { name: 'chevron', type: 'boolean', label: 'Chevron', default: true },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-sm">
            <ActionTile
              icon={<ChartBar size={props.orientation === 'vertical' ? 20 : 18} weight="bold" />}
              iconTone={props.iconTone}
              title="Usage Reports"
              description="Export monthly usage as CSV"
              orientation={props.orientation}
              chevron={props.chevron}
              disabled={props.disabled}
              loading={props.loading}
              onClick={() => toast({ title: 'Opening Usage Reports...', variant: 'info' })}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Launcher Grid (Action Mode) — Compact"
        description="Pass onClick (no href) to render an accessible button-role tile, for a quick-actions or app-launcher grid. For a full app-hub scale example (8+ tiles), see the next section."
        code={`import { ActionTile } from 'invin-uix/ui/action-tile';
import { SquaresFour, Users, ChartBar, Gear } from 'invin-uix/ui/icons';

<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
  <ActionTile
    icon={<SquaresFour size={18} weight="bold" />}
    title="Dashboards"
    description="View saved dashboards and reports"
    onClick={() => openSection('dashboards')}
  />
  <ActionTile
    icon={<Users size={18} weight="bold" />}
    title="Team Members"
    description="Manage roles and invitations"
    iconTone="accent"
    count={12}
    onClick={() => openSection('team')}
  />
  <ActionTile
    icon={<ChartBar size={18} weight="bold" />}
    title="Usage, Billing & Compliance Reports"
    description="Export monthly usage, invoices, and audit logs as CSV"
    iconTone="success"
    badge={<Badge variant="info" size="sm">New</Badge>}
    onClick={() => openSection('reports')}
  />
  <ActionTile
    icon={<Gear size={18} weight="bold" />}
    title="Workspace Settings"
    description="Billing, security, and integrations"
    disabled
  />
</div>`}
      >
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          <ActionTile
            icon={<SquaresFour size={18} weight="bold" />}
            title="Dashboards"
            description="View saved dashboards and reports"
            onClick={() => toast({ title: 'Opening Dashboards...', variant: 'info' })}
          />
          <ActionTile
            icon={<Users size={18} weight="bold" />}
            title="Team Members"
            description="Manage roles and invitations"
            iconTone="accent"
            count={12}
            onClick={() => toast({ title: 'Opening Team Members...', variant: 'info' })}
          />
          <ActionTile
            icon={<ChartBar size={18} weight="bold" />}
            title="Usage, Billing & Compliance Reports"
            description="Export monthly usage, invoices, and audit logs as CSV"
            iconTone="success"
            badge={<Badge variant="info" size="sm">New</Badge>}
            onClick={() => toast({ title: 'Opening Usage Reports...', variant: 'info' })}
          />
          <ActionTile
            icon={<Gear size={18} weight="bold" />}
            title="Workspace Settings"
            description="Billing, security, and integrations"
            disabled
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Module Launcher Grid at Scale"
        description="A real app-hub launcher — 10 equal-weight module tiles with varied icon tones, counts, and a disabled tile, laid out in a responsive 1/2/3-column grid. This is the pattern to reach for when a whole product's modules need one entry screen."
        code={`import { useState } from 'react';
import { ActionTile } from 'invin-uix/ui/action-tile';
import {
  SquaresFour, Bug, Database, ShieldCheck, FileText, Target, Plug, Users, ClipboardText, Gear,
} from 'invin-uix/ui/icons';

const MODULES = [
  { key: 'overview', icon: SquaresFour, iconTone: 'default', title: 'Overview', description: 'Posture summary across every module' },
  { key: 'findings', icon: Bug, iconTone: 'destructive', title: 'Findings', description: 'Triage and remediate open findings', count: 124 },
  { key: 'assets', icon: Database, iconTone: 'accent', title: 'Assets', description: 'Inventory of discovered assets', count: 892 },
  { key: 'vulnerabilities', icon: ShieldCheck, iconTone: 'warning', title: 'Vulnerabilities', description: 'Risk-scored CVEs from every scanner' },
  { key: 'reports', icon: FileText, iconTone: 'info', title: 'Reports', description: 'Generate and schedule PDF exports' },
  { key: 'scans', icon: Target, iconTone: 'success', title: 'Scans', description: 'Upload results and track coverage' },
  { key: 'connectors', icon: Plug, iconTone: 'default', title: 'Connectors', description: 'Scanner and ticketing integrations' },
  { key: 'teams', icon: Users, iconTone: 'accent', title: 'Users & Teams', description: 'Manage roles and invitations', count: 24 },
  { key: 'compliance', icon: ClipboardText, iconTone: 'success', title: 'Compliance', description: 'Framework coverage and evidence' },
  { key: 'settings', icon: Gear, iconTone: 'default', title: 'Workspace Settings', description: 'Billing, security, and integrations', disabled: true },
];

const [lastOpened, setLastOpened] = useState(null);

<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
  {MODULES.map((mod) => (
    <ActionTile
      key={mod.key}
      icon={<mod.icon size={18} weight="bold" />}
      iconTone={mod.iconTone}
      title={mod.title}
      description={mod.description}
      count={mod.count}
      disabled={mod.disabled}
      onClick={() => setLastOpened(mod.title)}
    />
  ))}
</div>
{lastOpened && <p>Last opened: {lastOpened}</p>}`}
      >
        <div className="w-full space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => (
              <ActionTile
                key={mod.key}
                icon={<mod.icon size={18} weight="bold" />}
                iconTone={mod.iconTone}
                title={mod.title}
                description={mod.description}
                count={mod.count}
                disabled={mod.disabled}
                onClick={() => {
                  setLastOpened(mod.title);
                  toast({ title: `Opening ${mod.title}...`, variant: 'info' });
                }}
              />
            ))}
          </div>
          <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
            {lastOpened ? `Last opened: ${lastOpened}` : 'Click any tile above.'}
          </p>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Navigation Link (Link Mode)"
        description="Pass href to render a real anchor. The whole tile becomes a navigable link, with chevron shown by default."
        code={`<ActionTile
  icon={<FileText size={18} weight="bold" />}
  title="Documentation"
  description="API reference and integration guides"
  href="https://example.com/docs"
  target="_blank"
/>`}
      >
        <div className="w-full max-w-md">
          <ActionTile
            icon={<FileText size={18} weight="bold" />}
            title="Documentation"
            description="API reference and integration guides"
            href="https://example.com/docs"
            target="_blank"
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Template Picker (Selectable Radio-Card)"
        description="Pass selected and onSelect to render selectable tiles. Compose a group of them to build a plan, template, or step-type picker for a wizard."
        code={`import { useState } from 'react';
import { ActionTile } from 'invin-uix/ui/action-tile';
import { Plus, FileText, SquaresFour } from 'invin-uix/ui/icons';

const [template, setTemplate] = useState('blank');

<div role="radiogroup" aria-label="Choose a template" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
  <ActionTile
    orientation="vertical"
    icon={<Plus size={20} weight="bold" />}
    title="Blank"
    description="Start from scratch"
    selected={template === 'blank'}
    onSelect={() => setTemplate('blank')}
  />
  <ActionTile
    orientation="vertical"
    icon={<FileText size={20} weight="bold" />}
    title="Report"
    description="Pre-built report layout"
    selected={template === 'report'}
    onSelect={() => setTemplate('report')}
  />
  <ActionTile
    orientation="vertical"
    icon={<SquaresFour size={20} weight="bold" />}
    title="Dashboard"
    description="Grid of KPI widgets"
    selected={template === 'dashboard'}
    onSelect={() => setTemplate('dashboard')}
  />
</div>`}
      >
        <div
          role="radiogroup"
          aria-label="Choose a template"
          className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <ActionTile
            orientation="vertical"
            icon={<Plus size={20} weight="bold" />}
            title="Blank"
            description="Start from scratch"
            selected={template === 'blank'}
            onSelect={() => setTemplate('blank')}
          />
          <ActionTile
            orientation="vertical"
            icon={<FileText size={20} weight="bold" />}
            title="Report"
            description="Pre-built report layout"
            selected={template === 'report'}
            onSelect={() => setTemplate('report')}
          />
          <ActionTile
            orientation="vertical"
            icon={<SquaresFour size={20} weight="bold" />}
            title="Dashboard"
            description="Grid of KPI widgets"
            selected={template === 'dashboard'}
            onSelect={() => setTemplate('dashboard')}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Footer Slot & Loading State"
        description="Use footer for a trailing CTA link below the description, and loading to show a skeleton placeholder while the tile's own data is still being fetched."
        code={`const [loading, setLoading] = useState(false);

<ActionTile
  icon={<ChartBar size={18} weight="bold" />}
  title="Usage Reports"
  description="Export monthly usage as CSV"
  footer={<Button variant="ghost" size="sm">View all reports</Button>}
  loading={loading}
/>`}
      >
        <div className="w-full max-w-md space-y-3">
          <ActionTile
            icon={<ChartBar size={18} weight="bold" />}
            title="Usage Reports"
            description="Export monthly usage as CSV"
            footer={<Button variant="ghost" size="sm">View all reports</Button>}
            loading={showLoading}
          />
          <Button variant="outline" size="sm" onClick={() => setShowLoading((v) => !v)}>
            Toggle loading
          </Button>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'title', type: 'ReactNode', default: '-', description: 'Tile title', required: true },
          { name: 'description', type: 'ReactNode', default: '-', description: 'Supporting description text below the title' },
          { name: 'icon', type: 'ReactNode', default: '-', description: 'Leading icon rendered in a tinted square' },
          { name: 'iconTone', type: "'default' | 'accent' | 'success' | 'warning' | 'destructive' | 'info'", default: "'default'", description: 'Tinted tone applied to the icon tile' },
          { name: 'badge', type: 'ReactNode', default: '-', description: 'Badge rendered beside the title' },
          { name: 'count', type: 'ReactNode', default: '-', description: 'Numeric/text count rendered beside the title' },
          { name: 'chevron', type: 'boolean', default: 'auto', description: 'Show a trailing chevron - defaults to true for link/action tiles, false otherwise' },
          { name: 'footer', type: 'ReactNode', default: '-', description: 'Footer slot rendered below the description' },
          { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Horizontal launcher-card layout, or vertical wizard-choice-card layout' },
          { name: 'href / target / rel', type: 'string', default: '-', description: 'Renders the tile as an accessible <a> (link mode)' },
          { name: 'onClick', type: '(event) => void', default: '-', description: 'Renders the tile as an accessible button role (action mode), unless href or onSelect is set' },
          { name: 'selected', type: 'boolean', default: '-', description: 'Renders a selectable radio-card' },
          { name: 'onSelect', type: '() => void', default: '-', description: 'Selection callback - also triggers selectable mode. Compose inside a radiogroup container for pickers' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable interaction and dim the tile' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Show a skeleton placeholder in place of content' },
        ]}
      />
    </ComponentPage>
  );
}
