import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { Separator } from 'invin-uix/ui/separator';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Sparkle, Plus, ChatCircle, Trash, LinkSimple } from 'invin-uix/ui/icons';

export default function FloatingActionButtonDemo() {
  const [clicks, setClicks] = useState(0);

  return (
    <ComponentPage
      name="Floating Action Button"
      description="Reusable circular or extended pill trigger button for quick actions, AI assistants, or creation shortcuts. Uses position='static' for inline previews and semantic z-index layering (--z-appheader) so overlays, modals, and tooltips always sit above it."
      importCode={`import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Toggle between circular icon-only and extended pill mode, switch variants, sizes, shapes, badge count, and loading state. Rendered inline with position='static'."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'primary',
            options: [
              { value: 'primary', label: 'Primary' },
              { value: 'secondary', label: 'Secondary' },
              { value: 'outline', label: 'Outline' },
              { value: 'destructive', label: 'Destructive' },
            ],
          },
          {
            name: 'size',
            type: 'select',
            label: 'Size',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
            ],
          },
          {
            name: 'shape',
            type: 'select',
            label: 'Shape',
            default: 'circle',
            options: [
              { value: 'circle', label: 'Circle / Pill' },
              { value: 'rounded', label: 'Rounded' },
            ],
          },
          { name: 'extended', type: 'boolean', label: 'Show label', default: true },
          { name: 'showBadge', type: 'boolean', label: 'Show badge', default: false },
          { name: 'dot', type: 'boolean', label: 'Dot badge', default: false },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="flex flex-col items-center gap-4">
            <FloatingActionButton
              position="static"
              variant={props.variant}
              size={props.size}
              shape={props.shape}
              label={props.extended ? 'Ask AI' : undefined}
              aria-label={props.extended ? undefined : 'Ask AI'}
              tooltip={props.disabled ? 'Temporarily disabled' : props.extended ? undefined : 'Ask AI assistant'}
              badge={props.showBadge ? 5 : undefined}
              badgeLabel={props.showBadge ? 'unread suggestions' : undefined}
              dot={props.dot}
              loading={props.loading}
              disabled={props.disabled}
              icon={<Sparkle size={18} weight="bold" />}
              onClick={() => setClicks((c) => c + 1)}
            />
            <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)] tabular-nums">
              Clicks: {clicks}
            </p>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Variants & Shapes"
        description="Use primary for the single top action on a screen, secondary/outline for auxiliary tools, and destructive for explicit emergency actions."
        code={`import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { Sparkle, Plus, ChatCircle, Trash } from 'invin-uix/ui/icons';

<div className="flex flex-wrap items-center gap-4">
  <FloatingActionButton position="static" aria-label="AI Assistant" tooltip="AI Assistant" icon={<Sparkle size={18} weight="bold" />} />
  <FloatingActionButton position="static" variant="secondary" label="New Risk" icon={<Plus size={18} weight="bold" />} />
  <FloatingActionButton position="static" variant="outline" shape="rounded" badge={12} aria-label="Messages" icon={<ChatCircle size={18} weight="bold" />} />
  <FloatingActionButton position="static" variant="destructive" aria-label="Clear queue" icon={<Trash size={18} weight="bold" />} />
</div>`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <FloatingActionButton
            position="static"
            aria-label="AI Assistant"
            tooltip="AI Assistant"
            icon={<Sparkle size={18} weight="bold" />}
          />
          <FloatingActionButton
            position="static"
            variant="secondary"
            label="New Risk"
            icon={<Plus size={18} weight="bold" />}
          />
          <FloatingActionButton
            position="static"
            variant="outline"
            shape="rounded"
            badge={12}
            aria-label="Messages"
            icon={<ChatCircle size={18} weight="bold" />}
          />
          <FloatingActionButton
            position="static"
            variant="destructive"
            aria-label="Clear queue"
            icon={<Trash size={18} weight="bold" />}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Badge Capping & Loading State"
        description="Numeric badges above 99 automatically cap to '99+' using AA-contrast --error-foreground. Setting loading displays a CircleNotch spinner and disables clicks."
        code={`import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { ChatCircle } from 'invin-uix/ui/icons';

<div className="flex flex-wrap items-center gap-6">
  <FloatingActionButton position="static" badge={120} aria-label="120 unread items" icon={<ChatCircle size={18} weight="bold" />} />
  <FloatingActionButton position="static" loading label="Syncing..." />
</div>`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <FloatingActionButton
            position="static"
            badge={120}
            aria-label="120 unread items"
            icon={<ChatCircle size={18} weight="bold" />}
          />
          <FloatingActionButton position="static" loading label="Syncing..." />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="asChild — render as a link"
        description="Set asChild to render the FAB's exact styling on a caller-supplied element (e.g. a router <a>) instead of a <button>, so navigating to a route looks identical to a same-page action."
        code={`import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { LinkSimple } from 'invin-uix/ui/icons';

<FloatingActionButton position="static" asChild aria-label="Open documentation">
  <a href="https://example.com/docs" target="_blank" rel="noreferrer">
    <LinkSimple size={18} weight="bold" />
  </a>
</FloatingActionButton>`}
      >
        <FloatingActionButton position="static" asChild aria-label="Open documentation" tooltip="Open documentation">
          <a href="#docs" onClick={(e) => e.preventDefault()}>
            <LinkSimple size={18} weight="bold" />
          </a>
        </FloatingActionButton>
      </PlaygroundSection>

      <PlaygroundSection
        title="showZero & collapseLabelOnMobile"
        description="badge={0} is hidden by default — set showZero to still render the '0' pill (e.g. a counter you want always visible). collapseLabelOnMobile hides the text label below the sm breakpoint so an extended pill becomes icon-only on narrow screens; shrink the browser to see it collapse."
        code={`import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { ChatCircle, Plus } from 'invin-uix/ui/icons';

<FloatingActionButton position="static" badge={0} aria-label="No alerts" icon={<ChatCircle size={18} weight="bold" />} />
<FloatingActionButton position="static" badge={0} showZero aria-label="0 alerts" icon={<ChatCircle size={18} weight="bold" />} />
<FloatingActionButton position="static" label="New Risk" collapseLabelOnMobile icon={<Plus size={18} weight="bold" />} />`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <FloatingActionButton position="static" badge={0} aria-label="No alerts" icon={<ChatCircle size={18} weight="bold" />} />
            <span className="text-[12px] text-[var(--muted-foreground-faint)]">showZero=false</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <FloatingActionButton position="static" badge={0} showZero aria-label="0 alerts" icon={<ChatCircle size={18} weight="bold" />} />
            <span className="text-[12px] text-[var(--muted-foreground-faint)]">showZero=true</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <FloatingActionButton position="static" label="New Risk" collapseLabelOnMobile icon={<Plus size={18} weight="bold" />} />
            <span className="text-[12px] text-[var(--muted-foreground-faint)]">collapseLabelOnMobile</span>
          </div>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Fixed viewport positions"
        description="position anchors the button to a corner of the viewport with position: fixed. The frame below overrides it to position: absolute purely so all four corners fit in this preview card — in real usage, drop position='bottom-right' (the default) straight onto a page and omit any override."
        code={`import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { Sparkle } from 'invin-uix/ui/icons';

<FloatingActionButton position="bottom-right" aria-label="Primary action" icon={<Sparkle size={18} weight="bold" />} />
<FloatingActionButton position="bottom-left" aria-label="Secondary action" variant="secondary" icon={<Sparkle size={18} weight="bold" />} />
<FloatingActionButton position="top-right" aria-label="Top action" variant="outline" icon={<Sparkle size={18} weight="bold" />} />
<FloatingActionButton position="top-left" aria-label="Top-left action" variant="destructive" icon={<Sparkle size={18} weight="bold" />} />`}
      >
        <Card className="relative h-56 w-full overflow-hidden">
          <CardContent className="flex h-full items-center justify-center p-0">
            <span className="text-[12px] text-[var(--muted-foreground-faint)]">Simulated viewport frame</span>
            <FloatingActionButton
              position="bottom-right"
              aria-label="Primary action"
              icon={<Sparkle size={18} weight="bold" />}
              className="!absolute !bottom-4 !right-4"
            />
            <FloatingActionButton
              position="bottom-left"
              variant="secondary"
              aria-label="Secondary action"
              icon={<Sparkle size={18} weight="bold" />}
              className="!absolute !bottom-4 !left-4"
            />
            <FloatingActionButton
              position="top-right"
              variant="outline"
              aria-label="Top action"
              icon={<Sparkle size={18} weight="bold" />}
              className="!absolute !top-4 !right-4"
            />
            <FloatingActionButton
              position="top-left"
              variant="destructive"
              aria-label="Top-left action"
              icon={<Sparkle size={18} weight="bold" />}
              className="!absolute !top-4 !left-4"
            />
          </CardContent>
        </Card>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="FloatingActionButton Props"
        props={[
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Icon displayed inside the button.' },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Optional text label (switches from circle to extended pill).' },
          { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'destructive'", default: "'primary'", description: 'Semantic button color style.' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size preset on the 4px spacing grid.' },
          { name: 'shape', type: "'circle' | 'rounded'", default: "'circle'", description: 'Corner radius style.' },
          { name: 'position', type: "'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'static'", default: "'bottom-right'", description: 'Viewport placement; use static for inline layout.' },
          { name: 'badge', type: 'number | string', default: '—', description: 'Top-right notification count/label (numbers > 99 cap at 99+; 0 hidden unless showZero).' },
          { name: 'badgeLabel', type: 'string', default: '—', description: 'Screen-reader context appended to badge count.' },
          { name: 'dot', type: 'boolean', default: 'false', description: 'Show a compact status dot instead of a number.' },
          { name: 'showZero', type: 'boolean', default: 'false', description: 'Display numeric badge when value is 0.' },
          { name: 'asChild', type: 'boolean', default: 'false', description: 'Render as child element (e.g. anchor link).' },
          { name: 'offset', type: '{ x?: number; y?: number }', default: '—', description: 'Extra viewport edge offset for fixed positioning.' },
          { name: 'collapseLabelOnMobile', type: 'boolean', default: 'false', description: 'Hide text label below sm breakpoint.' },
          { name: 'tooltip', type: 'ReactNode', default: '—', description: 'Optional hover tooltip (still works when disabled).' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Displays CircleNotch spinner and disables clicks.' },
        ]}
      />
    </ComponentPage>
  );
}
