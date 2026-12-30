import { useMemo, useRef, useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SectionMinimap } from 'invin-uix/ui/section-minimap';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';

const BASE_SECTIONS = [
  { id: 'mm-overview', label: 'Overview', body: 'Posture summary across every connected workspace, refreshed every five minutes.' },
  { id: 'mm-activity', label: 'Activity', body: 'Recent configuration changes, policy updates, and scheduled jobs over the last 7 days.' },
  { id: 'mm-usage', label: 'Usage', body: 'Seat consumption, API request volume, and storage utilization against plan quotas.' },
  { id: 'mm-billing', label: 'Billing', body: 'Current billing cycle, invoices, payment method, and renewal schedule.' },
  { id: 'mm-audit', label: 'Audit log', body: 'Immutable history of sign-ins, role changes, and export events.' },
  { id: 'mm-danger', label: 'Danger zone', body: 'Export workspace data, transfer ownership, or permanently archive this workspace.' },
];

export default function SectionMinimapDemo() {
  const containerRef = useRef(null);
  const controlledRef = useRef(null);
  const [activeId, setActiveId] = useState('mm-overview');
  const [controlledActive, setControlledActive] = useState('ctrl-billing');
  const [lockAudit, setLockAudit] = useState(true);

  const playgroundSections = useMemo(
    () =>
      BASE_SECTIONS.map((s) =>
        s.id === 'mm-audit' ? { ...s, disabled: lockAudit } : s
      ),
    [lockAudit]
  );

  return (
    <ComponentPage
      name="Section Minimap"
      description="Floating edge vertical tick-bar scroll-spy navigator with a hover/focus jump menu. Use it for long single-page dashboards, reports, or settings pages with named sections so readers keep a compact 'you are here' map and one-click jumps. Reach for GroupedNavRail instead when you want a permanently visible embedded sidebar list."
      importCode={`import { SectionMinimap } from 'invin-uix/ui/section-minimap';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Scroll-Spy Playground"
        description="Scroll the panel below, hover/focus the edge tick rail to open the jump menu, or navigate ticks with ArrowUp/ArrowDown/Home/End/Enter/Escape."
        controls={[
          {
            name: 'side',
            type: 'select',
            label: 'Side',
            default: 'right',
            options: [
              { value: 'right', label: 'Right' },
              { value: 'left', label: 'Left' },
            ],
          },
          { name: 'offset', type: 'number', label: 'Offset (px)', default: 0, min: 0, max: 100, step: 10 },
          { name: 'lockAudit', type: 'boolean', label: 'Disable "Audit log"', default: true },
        ]}
      >
        {(props) => {
          const items = BASE_SECTIONS.map((s) =>
            s.id === 'mm-audit' ? { ...s, disabled: props.lockAudit } : s
          );
          return (
            <div className="relative w-full max-w-2xl">
              <div
                ref={containerRef}
                className="h-[360px] overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]"
              >
                {items.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className={`min-h-[200px] border-b border-[var(--border)] py-8 last:border-b-0 ${props.side === 'left' ? 'pl-14 pr-6' : 'pl-6 pr-14'}`}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <h4 className="m-0 text-[length:var(--text-label)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                        {section.label}
                      </h4>
                      {section.disabled && (
                        <Badge variant="outline" size="sm">Locked</Badge>
                      )}
                    </div>
                    <p className="m-0 max-w-md text-[length:var(--text-caption)] leading-relaxed text-[var(--muted-foreground)]">
                      {section.body}
                    </p>
                  </section>
                ))}
              </div>
              <SectionMinimap
                sections={items}
                containerRef={containerRef}
                activeId={activeId}
                onActiveChange={setActiveId}
                side={props.side}
                offset={props.offset}
                showOnMobile
                className="absolute"
              />
            </div>
          );
        }}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Controlled + External Jump ─────────────────────────── */}
      <PlaygroundSection
        title="Controlled Active Section & Disabled Items"
        description="Drive activeId externally (for example from URL hashes or shortcut buttons) and toggle disabled sections dynamically — disabled ticks are skipped by keyboard navigation and active tracking."
        code={`const [activeId, setActiveId] = useState('billing');
const [lockAudit, setLockAudit] = useState(true);

<SectionMinimap
  sections={[
    { id: 'overview', label: 'Overview' },
    { id: 'usage', label: 'Usage' },
    { id: 'billing', label: 'Billing' },
    { id: 'audit', label: 'Audit log', disabled: lockAudit },
  ]}
  containerRef={containerRef}
  activeId={activeId}
  onActiveChange={setActiveId}
  offset={64}
/>`}
      >
        <div className="w-full max-w-2xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Active: <Badge variant="secondary" size="sm">{controlledActive}</Badge>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setControlledActive('ctrl-usage');
                controlledRef.current?.querySelector('#ctrl-usage')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
              }}
            >
              Jump to Usage
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setControlledActive('ctrl-billing');
                controlledRef.current?.querySelector('#ctrl-billing')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
              }}
            >
              Jump to Billing
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setLockAudit((v) => !v)}>
              {lockAudit ? 'Unlock Audit log' : 'Lock Audit log'}
            </Button>
          </div>
          <div className="relative">
            <div
              ref={controlledRef}
              className="h-[260px] overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]"
            >
              {[
                { id: 'ctrl-overview', label: 'Overview', body: 'Top-level metrics and health.' },
                { id: 'ctrl-usage', label: 'Usage', body: 'Seats, API calls, and storage.' },
                { id: 'ctrl-billing', label: 'Billing', body: 'Invoices and payment methods.' },
                { id: 'ctrl-audit', label: 'Audit log', body: 'Sign-ins and workspace events.', disabled: lockAudit },
              ].map((s) => (
                <section key={s.id} id={s.id} className="min-h-[160px] border-b border-[var(--border)] py-6 pl-6 pr-14 last:border-b-0">
                  <div className="mb-1 flex items-center gap-2">
                    <h4 className="m-0 text-[length:var(--text-label)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">{s.label}</h4>
                    {s.disabled && <Badge variant="outline" size="sm">Locked</Badge>}
                  </div>
                  <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">{s.body}</p>
                </section>
              ))}
            </div>
            <SectionMinimap
              sections={playgroundSections.slice(0, 4).map((s, i) => ({
                id: ['ctrl-overview', 'ctrl-usage', 'ctrl-billing', 'ctrl-audit'][i],
                label: ['Overview', 'Usage', 'Billing', 'Audit log'][i],
                disabled: i === 3 ? lockAudit : false,
              }))}
              containerRef={controlledRef}
              activeId={controlledActive}
              onActiveChange={setControlledActive}
              showOnMobile
              className="absolute"
            />
          </div>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'sections', type: '{ id: string; label: ReactNode; disabled?: boolean }[]', default: '—', description: 'Ordered sections — id must match a real DOM element id', required: true },
          { name: 'containerRef', type: 'RefObject<HTMLElement | null>', default: '—', description: 'Scrollable ancestor to observe/scroll within (defaults to window)' },
          { name: 'activeId / onActiveChange', type: 'string / (id: string) => void', default: '—', description: 'Controlled active section state' },
          { name: 'offset', type: 'number', default: '0', description: 'Top offset in px (e.g. sticky header height)' },
          { name: 'side', type: "'right' | 'left'", default: "'right'", description: 'Edge to anchor to (RTL-aware)' },
          { name: 'ariaLabel', type: 'string', default: "'Page sections'", description: 'Accessible name for the navigation landmark' },
          { name: 'showOnMobile', type: 'boolean', default: 'false', description: 'Show below the md breakpoint' },
        ]}
      />
    </ComponentPage>
  );
}
