import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { CollapsibleSection } from 'invin-uix/ui/collapsible-section';
import { Button } from 'invin-uix/ui/button';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';
import { StatList } from 'invin-uix/ui/stat-list';
import { toast } from 'invin-uix/ui/toast';
import { ArrowDown, ArrowUp, Bell, Cloud, Cpu, Globe } from 'invin-uix/ui/icons';

const INITIAL_BANDS = [
  {
    id: 'network',
    title: 'Network',
    subtitle: '12 devices monitored',
    icon: <Globe weight="bold" size={16} />,
    badge: { label: 'Healthy', variant: 'success' },
    tooltip: 'Availability and latency across edge gateways.',
    content: 'All 12 edge gateways are reporting normally (99.95% uptime).',
  },
  {
    id: 'endpoints',
    title: 'Endpoints',
    subtitle: '340 managed hosts',
    icon: <Cpu weight="bold" size={16} />,
    badge: { label: '4 pending', variant: 'warning' },
    tooltip: 'Agent heartbeat and update compliance.',
    content: '4 hosts are queued for the next maintenance window.',
  },
  {
    id: 'cloud',
    title: 'Cloud Accounts',
    subtitle: '8 connected environments',
    icon: <Cloud weight="bold" size={16} />,
    badge: { label: '0 alerts', variant: 'secondary' },
    tooltip: 'Posture checks across production and staging accounts.',
    content: 'No policy drift detected during the latest scheduled scan.',
  },
];

export default function CollapsibleSectionDemo() {
  const [bands, setBands] = useState(INITIAL_BANDS);
  const [openMap, setOpenMap] = useState({ network: true, endpoints: false, cloud: false });

  const allOpen = bands.every((b) => openMap[b.id]);

  const setAllOpen = (next) => {
    const map = {};
    for (const b of bands) map[b.id] = next;
    setOpenMap(map);
  };

  const moveBand = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= bands.length) return;
    setBands((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  return (
    <ComponentPage
      name="Collapsible Section"
      description="Reusable dashboard or settings band composing Card and Collapsible. Provides a structured header with icon, badge, tooltip, headerActions, and an optional reorderHandle slot — without coupling to any specific drag-and-drop library."
      importCode={`import { CollapsibleSection } from 'invin-uix/ui/collapsible-section';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Toggle header slots and default open state."
        controls={[
          { name: 'showIcon', type: 'boolean', label: 'Icon', default: true },
          { name: 'showBadge', type: 'boolean', label: 'Badge', default: true },
          { name: 'showTooltip', type: 'boolean', label: 'Tooltip', default: true },
          { name: 'defaultOpen', type: 'boolean', label: 'Default open', default: true },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-2xl">
            <CollapsibleSection
              key={props.defaultOpen ? 'open' : 'closed'}
              title="Notifications & Escalations"
              subtitle="12 active routing rules"
              icon={props.showIcon ? <Bell weight="bold" size={16} /> : undefined}
              badge={props.showBadge ? <Badge variant="destructive" size="sm">3</Badge> : undefined}
              tooltip={props.showTooltip ? 'Alerts triggered across all monitored workspaces in the last 24 hours.' : undefined}
              headerActions={
                <Button variant="ghost" size="sm" onClick={() => toast({ title: 'Marked all notifications as read', variant: 'success' })}>
                  Mark read
                </Button>
              }
              defaultOpen={props.defaultOpen}
            >
              <StatList
                items={[
                  { id: 'uptime', label: 'Delivery rate', value: '99.95', unit: '%', tone: 'success' },
                  { id: 'latency', label: 'Median dispatch', value: '42', unit: 'ms' },
                ]}
              />
            </CollapsibleSection>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Stacked Bands + Expand/Collapse All + Working Reorder ─ */}
      <PlaygroundSection
        title="Stacked Dashboard Bands (Expand/Collapse All + Reorder)"
        description="A complete real-world dashboard layout: control all sections at once via controlled open state, and wire accessible Move Up / Move Down buttons directly into reorderHandle."
        code={`<CollapsibleSection
  title={band.title}
  subtitle={band.subtitle}
  open={openMap[band.id]}
  onOpenChange={(next) => setOpenMap((m) => ({ ...m, [band.id]: next }))}
  reorderHandle={
    <div className="flex flex-col gap-0.5">
      <Button size="icon-sm" variant="ghost" onClick={() => moveBand(idx, -1)} aria-label="Move up">
        <ArrowUp weight="bold" size={12} />
      </Button>
      <Button size="icon-sm" variant="ghost" onClick={() => moveBand(idx, 1)} aria-label="Move down">
        <ArrowDown weight="bold" size={12} />
      </Button>
    </div>
  }
>
  {band.content}
</CollapsibleSection>`}
      >
        <div className="w-full max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Order: {bands.map((b) => b.title).join(' → ')}
            </span>
            <Button variant="outline" size="sm" onClick={() => setAllOpen(!allOpen)}>
              {allOpen ? 'Collapse all' : 'Expand all'}
            </Button>
          </div>

          <div className="space-y-3">
            {bands.map((band, idx) => (
              <CollapsibleSection
                key={band.id}
                title={band.title}
                subtitle={band.subtitle}
                icon={band.icon}
                badge={<Badge variant={band.badge.variant} size="sm">{band.badge.label}</Badge>}
                tooltip={band.tooltip}
                open={Boolean(openMap[band.id])}
                onOpenChange={(next) => setOpenMap((prev) => ({ ...prev, [band.id]: next }))}
                reorderHandle={
                  <div className="flex items-center gap-0.5 border-r border-[var(--border)] pr-2">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === 0}
                      onClick={() => moveBand(idx, -1)}
                      aria-label={`Move ${band.title} up`}
                    >
                      <ArrowUp weight="bold" size={12} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === bands.length - 1}
                      onClick={() => moveBand(idx, 1)}
                      aria-label={`Move ${band.title} down`}
                    >
                      <ArrowDown weight="bold" size={12} aria-hidden="true" />
                    </Button>
                  </div>
                }
              >
                <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                  {band.content}
                </p>
              </CollapsibleSection>
            ))}
          </div>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'title', type: 'ReactNode', default: '—', description: 'Section heading', required: true },
          { name: 'subtitle', type: 'ReactNode', default: '—', description: 'Secondary line beneath the heading' },
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Leading icon' },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Badge beside the title' },
          { name: 'tooltip', type: 'ReactNode', default: '—', description: 'Info button tooltip beside the title' },
          { name: 'headerActions', type: 'ReactNode', default: '—', description: 'Extra controls rendered before the collapse toggle' },
          { name: 'reorderHandle', type: 'ReactNode', default: '—', description: 'Leading slot for drag handle or accessible Move Up/Down buttons' },
          { name: 'open / defaultOpen / onOpenChange', type: 'boolean', default: '— / true / —', description: 'Controlled/uncontrolled open state' },
          { name: 'labels', type: '{ show?, hide? }', default: '—', description: 'Toggle button accessible label overrides' },
          { name: 'children', type: 'ReactNode', default: '—', description: 'Section body', required: true },
        ]}
      />
    </ComponentPage>
  );
}
