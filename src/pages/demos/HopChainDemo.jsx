import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { HopChain } from 'invin-uix/ui/hop-chain';
import { Separator } from 'invin-uix/ui/separator';
import { Toaster } from 'invin-uix/ui/toast';
import { Desktop, Globe, Database, Cloud, ArrowRight } from 'invin-uix/ui/icons';

const requestPath = [
  { id: 'client', label: 'Browser', icon: <Desktop size={11} weight="bold" /> },
  { id: 'cdn', label: 'CDN Edge' },
  { id: 'gateway', label: 'API Gateway', icon: <Globe size={11} weight="bold" /> },
  { id: 'service', label: 'Billing & Subscription Management Service', tone: 'warning', tooltip: 'p95 latency: 420ms' },
  { id: 'db', label: 'Primary DB', icon: <Database size={11} weight="bold" />, highlight: true, tone: 'destructive', tooltip: 'Connection pool exhausted at 14:02 UTC' },
  { id: 'cache', label: 'Cache Layer' },
  { id: 'storage', label: 'Object Storage', icon: <Cloud size={11} weight="bold" /> },
];

export default function HopChainDemo() {
  const [lastClicked, setLastClicked] = useState(null);

  return (
    <ComponentPage
      name="Hop Chain"
      description="A compact inline sequence trail for showing an ordered path — a request's route through services, a state machine's history, or a before/after diff. Renders as a role='list' of steps joined by an arrow separator, and collapses long sequences into first → +N → last with a popover for the full path. Reach for Breadcrumb instead when the steps are literal page/URL ancestry; HopChain is for any ordered trail that isn't a page hierarchy."
      importCode={`import { HopChain } from 'invin-uix/ui/hop-chain';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <Toaster position="top-right" />

      <InteractiveDemo
        title="Interactive Playground"
        description="Try collapsing a long sequence with maxVisible, and switch the text size."
        controls={[
          { name: 'maxVisible', type: 'number', label: 'Max visible before collapse', default: 0, min: 0, max: 7 },
          {
            name: 'size',
            type: 'select',
            label: 'Size',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
            ],
          },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-2xl">
            <HopChain
              steps={requestPath}
              size={props.size}
              maxVisible={props.maxVisible > 0 ? props.maxVisible : undefined}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Request Path Trail"
        description="Each step can carry its own icon, tone, and tooltip — useful for highlighting the hop that caused a slow trace or an error."
        code={`import { HopChain } from 'invin-uix/ui/hop-chain';
import { Desktop, Globe, Database, Cloud } from 'invin-uix/ui/icons';

const requestPath = [
  { id: 'client', label: 'Browser', icon: <Desktop size={11} weight="bold" /> },
  { id: 'cdn', label: 'CDN Edge' },
  { id: 'gateway', label: 'API Gateway', icon: <Globe size={11} weight="bold" /> },
  { id: 'service', label: 'Billing & Subscription Management Service', tone: 'warning', tooltip: 'p95 latency: 420ms' },
  { id: 'db', label: 'Primary DB', icon: <Database size={11} weight="bold" />, highlight: true, tone: 'destructive', tooltip: 'Connection pool exhausted at 14:02 UTC' },
  { id: 'cache', label: 'Cache Layer' },
  { id: 'storage', label: 'Object Storage', icon: <Cloud size={11} weight="bold" /> },
];

<HopChain steps={requestPath} />`}
      >
        <div className="w-full max-w-2xl">
          <HopChain steps={requestPath} />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Collapsed Long Sequence (maxVisible)"
        description="Past a threshold, show only the first and last hop plus a '+N' popover trigger listing the full path — keeps a trace summary readable in a table cell or toast."
        code={`<HopChain steps={requestPath} maxVisible={2} />`}
      >
        <div className="w-full max-w-md">
          <HopChain steps={requestPath} maxVisible={2} />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Clickable Steps (Breadcrumb-Style Navigation)"
        description="Pass href or onClick on a step to make it an accessible link or button — useful as a lightweight breadcrumb alternative when steps represent a drill-down path rather than a URL hierarchy."
        code={`import { useState } from 'react';
import { HopChain } from 'invin-uix/ui/hop-chain';

const [selected, setSelected] = useState(null);

<HopChain
  steps={[
    { id: 'all', label: 'All Teams', onClick: () => setSelected('All Teams') },
    { id: 'eng', label: 'Engineering', onClick: () => setSelected('Engineering') },
    { id: 'platform', label: 'Platform', tone: 'accent', onClick: () => setSelected('Platform') },
  ]}
/>`}
      >
        <div className="w-full max-w-md space-y-2">
          <HopChain
            steps={[
              { id: 'all', label: 'All Teams', onClick: () => setLastClicked('All Teams') },
              { id: 'eng', label: 'Engineering', onClick: () => setLastClicked('Engineering') },
              { id: 'platform', label: 'Platform', tone: 'accent', onClick: () => setLastClicked('Platform') },
            ]}
          />
          {lastClicked && (
            <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Last clicked: <strong className="text-[var(--foreground)]">{lastClicked}</strong>
            </p>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Separator"
        description="Pass separator to replace the default arrow glyph — useful when the trail reads more like a state history than a directional flow."
        code={`import { ArrowRight } from 'invin-uix/ui/icons';

<HopChain
  steps={[
    { id: 'draft', label: 'Draft' },
    { id: 'review', label: 'In Review' },
    { id: 'approved', label: 'Approved', tone: 'success' },
  ]}
  separator={<ArrowRight size={10} weight="bold" />}
/>`}
      >
        <div className="w-full max-w-md">
          <HopChain
            steps={[
              { id: 'draft', label: 'Draft' },
              { id: 'review', label: 'In Review' },
              { id: 'approved', label: 'Approved', tone: 'success' },
            ]}
            separator={<ArrowRight size={10} weight="bold" />}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Right-to-Left (dir='rtl')"
        description="Set dir='rtl' when the surrounding page is right-to-left — the separator mirrors direction so the trail still reads start-to-end for an RTL reader."
        code={`<HopChain
  steps={[
    { id: 'client', label: 'דפדפן' },
    { id: 'gateway', label: 'שער API' },
    { id: 'db', label: 'מסד נתונים ראשי', tone: 'destructive' },
  ]}
  dir="rtl"
/>`}
      >
        <div className="w-full max-w-md" dir="rtl">
          <HopChain
            steps={[
              { id: 'client', label: 'דפדפן' },
              { id: 'gateway', label: 'שער API' },
              { id: 'db', label: 'מסד נתונים ראשי', tone: 'destructive' },
            ]}
            dir="rtl"
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="HopChain Props"
        props={[
          { name: 'steps', type: 'HopChainStep[]', default: '—', description: 'Ordered sequence of steps (e.g. a → b → c, or before → after)', required: true },
          { name: 'maxVisible', type: 'number', default: '—', description: 'Collapse the middle of long sequences to first → +N → last beyond this many steps' },
          { name: 'separator', type: 'ReactNode', default: 'an arrow icon', description: 'Custom separator rendered between steps' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Text size' },
          { name: 'truncate', type: 'boolean', default: 'true', description: 'Truncate long step labels with an ellipsis' },
          { name: 'dir', type: "'ltr' | 'rtl'", default: "'ltr'", description: 'Text direction — flips the default separator for right-to-left layouts' },
        ]}
      />

      <PropsTable
        title="HopChainStep"
        props={[
          { name: 'id', type: 'string', default: 'index', description: 'Stable unique identifier' },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Step label', required: true },
          { name: 'href', type: 'string', default: '—', description: 'Navigation href — renders an <a>' },
          { name: 'onClick', type: '() => void', default: '—', description: 'Click handler — renders a <button>' },
          { name: 'tone', type: "'default' | 'accent' | 'warning' | 'destructive' | 'success'", default: "'default'", description: 'Semantic colour tone for the label text' },
          { name: 'highlight', type: 'boolean', default: 'false', description: 'Draw a subtle highlight pill behind this step (e.g. to mark the critical hop)' },
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Leading icon' },
          { name: 'tooltip', type: 'ReactNode', default: '—', description: 'Tooltip shown on hover/focus of this step' },
        ]}
      />
    </ComponentPage>
  );
}
