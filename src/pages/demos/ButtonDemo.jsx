import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Button, ButtonGroup } from 'invin-uix/ui/button';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Separator } from 'invin-uix/ui/separator';
import { DownloadSimple, Trash, Plus, Bell, MagnifyingGlass, Gear, PaperPlaneTilt, Copy, Check, ArrowRight, CaretLeft, CaretRight, TextAlignLeft, TextAlignCenter, TextAlignRight } from 'invin-uix/ui/icons';

function ButtonShowcase() {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formSubmits, setFormSubmits] = useState(0);

  const simulateLoad = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  const simulateCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ComponentPage
      name="Button"
      description="Versatile button built with CVA (Class Variance Authority). Seven variants, four sizes, pill shape, full-width, left/right icon slots, and a loading state with spinner. Pair with ButtonGroup for segmented controls."
      importCode={`import { Button, ButtonGroup } from 'invin-uix/ui/button';`}
    >

      {/* ─── Interactive Playground ────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Experiment with Button props in real-time. Adjust the controls to see how different combinations affect the component."
        controls={[
          {
            name: 'variant',
            label: 'Variant',
            type: 'select',
            default: 'primary',
            options: [
              { value: 'primary', label: 'Primary' },
              { value: 'secondary', label: 'Secondary' },
              { value: 'outline', label: 'Outline' },
              { value: 'ghost', label: 'Ghost' },
              { value: 'destructive', label: 'Destructive' },
              { value: 'destructive-solid', label: 'Destructive Solid' },
              { value: 'link', label: 'Link' },
            ]
          },
          {
            name: 'size',
            label: 'Size',
            type: 'select',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
              { value: 'icon', label: 'Icon' },
              { value: 'icon-sm', label: 'Icon Small' },
            ]
          },
          {
            name: 'shape',
            label: 'Shape',
            type: 'select',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'pill', label: 'Pill' },
            ]
          },
          { name: 'disabled', label: 'Disabled', type: 'boolean', default: false },
          { name: 'loading', label: 'Loading', type: 'boolean', default: false },
          { name: 'fullWidth', label: 'Full Width', type: 'boolean', default: false },
          { name: 'showIcon', label: 'Show Icon', type: 'boolean', default: false },
        ]}
      >
        {(props) => (
          <div className={props.fullWidth ? 'w-full' : ''}>
            <Button
              variant={props.variant}
              size={props.size}
              shape={props.shape}
              disabled={props.disabled}
              loading={props.loading}
              fullWidth={props.fullWidth}
              leftIcon={props.showIcon && !['icon', 'icon-sm'].includes(props.size) ? <DownloadSimple weight="bold" style={{ width: 14, height: 14 }} /> : undefined}
            >
              {['icon', 'icon-sm'].includes(props.size) ? (
                <Plus weight="bold" style={{ width: props.size === 'icon' ? 16 : 14, height: props.size === 'icon' ? 16 : 14 }} />
              ) : (
                'Button'
              )}
            </Button>
          </div>
        )}
      </InteractiveDemo>

      <Separator />

      {/* ─── Props Table ────────────────────────────────────────── */}
      <PropsTable
        props={[
          { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'destructive-solid' | 'link'", default: "'primary'", description: 'Visual style. primary is accent fill, secondary is neutral fill, outline is bordered, ghost is transparent, destructive is subtle danger, destructive-solid is solid red fill, link is text-link style.' },
          { name: 'size', type: "'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'", default: "'md'", description: 'Size preset — sm (32px), md (36px, default), lg (40px), icon/icon-sm for square icon buttons' },
          { name: 'shape', type: "'default' | 'pill'", default: "'default'", description: 'Border radius — pill gives fully rounded corners' },
          { name: 'leftIcon', type: 'ReactNode', default: '—', description: 'Icon before the label. Replaced by the spinner while loading (width stays stable).' },
          { name: 'rightIcon', type: 'ReactNode', default: '—', description: 'Icon after the label.' },
          { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Makes button take full container width' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Shows spinner and disables interaction' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the button (0.5 opacity)' },
          { name: 'asChild', type: 'boolean', default: 'false', description: 'Render as child element instead of <button> (for links, routing)' },
          { name: 'className', type: 'string', default: '—', description: 'Additional Tailwind/CSS classes' },
          { name: 'children', type: 'ReactNode', default: '—', description: 'Button content (text, icons, or both)' },
        ]}
      />

      <Separator variant="bold" />

      {/* ─── All Variants ───────────────────────────────────────── */}
      <PlaygroundSection
        title="Variants"
        description="Seven visual styles. Primary is the default action, secondary for second-tier actions, outline for tertiary, ghost for toolbar/subtle. Destructive comes in two weights: subtle (default danger) and solid (a confirmed, loud danger action). Link for text-link style buttons."
        code={`<Button>Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="destructive-solid">Destructive solid</Button>
<Button variant="link">Link</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="destructive-solid">Destructive solid</Button>
          <Button variant="link">Link</Button>
        </div>
      </PlaygroundSection>

      {/* ─── Sizes ──────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Sizes"
        description="md (default 16px padding), sm (compact 11px padding), lg (40px tall, roomier padding for primary calls to action), icon (36px square), icon-sm (28px square)."
        code={`<Button size="md">Medium (default)</Button>
<Button size="lg">Large</Button>
<Button variant="outline" size="lg">Large outline</Button>
<Button size="sm">Small</Button>
<Button size="icon" aria-label="Add"><Plus weight="bold" style={{ width: 16, height: 16 }} /></Button>
<Button size="icon-sm" aria-label="Add"><Plus weight="bold" style={{ width: 14, height: 14 }} /></Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button size="md">Medium</Button>
          <Button size="sm">Small</Button>
          <Button size="icon" aria-label="Add"><Plus weight="bold" style={{ width: 16, height: 16 }} /></Button>
          <Button size="icon-sm" aria-label="Add"><Plus weight="bold" style={{ width: 14, height: 14 }} /></Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button variant="outline" size="md">Medium</Button>
          <Button variant="outline" size="sm">Small</Button>
          <Button variant="outline" size="icon" aria-label="Settings"><Gear weight="bold" style={{ width: 16, height: 16 }} /></Button>
          <Button variant="outline" size="icon-sm" aria-label="Settings"><Gear weight="bold" style={{ width: 14, height: 14 }} /></Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3" data-testid="sizes-lg-row">
          <Button size="lg" data-testid="btn-size-lg">Large</Button>
          <Button variant="outline" size="lg" data-testid="btn-size-lg-outline">Large outline</Button>
        </div>
      </PlaygroundSection>

      {/* ─── With Icons ─────────────────────────────────────────── */}
      <PlaygroundSection
        title="With Icons"
        description="Icons are placed as children alongside text. The gap-[8px] is built-in."
        code={`// Icon + text
<Button><DownloadSimple weight="bold" style={{ width: 14, height: 14 }} /> Download</Button>
<Button variant="outline"><MagnifyingGlass weight="bold" style={{ width: 14, height: 14 }} /> Search</Button>
<Button variant="ghost"><Plus weight="bold" style={{ width: 14, height: 14 }} /> New</Button>
<Button variant="destructive"><Trash weight="bold" style={{ width: 14, height: 14 }} /> Delete</Button>

// Text + icon (trailing)
<Button>Next <ArrowRight weight="bold" style={{ width: 14, height: 14 }} /></Button>

// Icon-only buttons (use aria-label for accessibility)
<Button size="icon" aria-label="Download"><DownloadSimple weight="bold" style={{ width: 16, height: 16 }} /></Button>
<Button variant="outline" size="icon-sm" aria-label="Bell"><Bell weight="bold" style={{ width: 14, height: 14 }} /></Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button><DownloadSimple weight="bold" style={{ width: 14, height: 14 }} /> Download</Button>
          <Button variant="outline"><MagnifyingGlass weight="bold" style={{ width: 14, height: 14 }} /> Search</Button>
          <Button variant="ghost"><Plus weight="bold" style={{ width: 14, height: 14 }} /> New</Button>
          <Button variant="destructive"><Trash weight="bold" style={{ width: 14, height: 14 }} /> Delete</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button>Next <ArrowRight weight="bold" style={{ width: 14, height: 14 }} /></Button>
          <Button variant="outline">Send <PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} /></Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button size="icon" aria-label="Download"><DownloadSimple weight="bold" style={{ width: 16, height: 16 }} /></Button>
          <Button variant="outline" size="icon" aria-label="Search"><MagnifyingGlass weight="bold" style={{ width: 16, height: 16 }} /></Button>
          <Button variant="ghost" size="icon" aria-label="Bell"><Bell weight="bold" style={{ width: 16, height: 16 }} /></Button>
          <Button variant="outline" size="icon-sm" aria-label="Settings"><Gear weight="bold" style={{ width: 14, height: 14 }} /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Plus"><Plus weight="bold" style={{ width: 14, height: 14 }} /></Button>
        </div>
      </PlaygroundSection>

      {/* ─── Icon slots (leftIcon / rightIcon) ──────────────────── */}
      <PlaygroundSection
        title="Icon slots"
        description="Pass leftIcon / rightIcon instead of placing icons in children. The left slot doubles as the loading slot, so the button width stays stable when a spinner appears."
        code={`<Button leftIcon={<DownloadSimple weight="bold" style={{ width: 14, height: 14 }} />}>Download</Button>
<Button variant="outline" rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}>Continue</Button>
<Button
  leftIcon={<PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} />}
  rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}
>
  Send
</Button>

// While loading, leftIcon is swapped for the spinner — no width jump
<Button leftIcon={<DownloadSimple weight="bold" style={{ width: 14, height: 14 }} />} loading>Download</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button leftIcon={<DownloadSimple weight="bold" style={{ width: 14, height: 14 }} />}>Download</Button>
          <Button variant="outline" rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}>Continue</Button>
          <Button
            leftIcon={<PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} />}
            rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}
          >
            Send
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button leftIcon={<DownloadSimple weight="bold" style={{ width: 14, height: 14 }} />} loading>Download</Button>
          <Button variant="outline" leftIcon={<Gear weight="bold" style={{ width: 14, height: 14 }} />} loading>Saving</Button>
        </div>
      </PlaygroundSection>

      {/* ─── ButtonGroup ────────────────────────────────────────── */}
      <PlaygroundSection
        title="ButtonGroup"
        description="Attach a row (or column) of buttons into one segmented control. Adjacent borders collapse and only the outer corners round. Great for toolbars, view switchers, and segmented filters."
        code={`import { Button, ButtonGroup } from 'invin-uix/ui/button';

// Segmented view switcher
<ButtonGroup>
  <Button variant="outline">Day</Button>
  <Button variant="outline">Week</Button>
  <Button variant="outline">Month</Button>
</ButtonGroup>

// Icon toolbar
<ButtonGroup>
  <Button variant="outline" size="icon" aria-label="Align left"><TextAlignLeft weight="bold" /></Button>
  <Button variant="outline" size="icon" aria-label="Align center"><TextAlignCenter weight="bold" /></Button>
  <Button variant="outline" size="icon" aria-label="Align right"><TextAlignRight weight="bold" /></Button>
</ButtonGroup>

// Vertical
<ButtonGroup orientation="vertical">
  <Button variant="outline">Top</Button>
  <Button variant="outline">Middle</Button>
  <Button variant="outline">Bottom</Button>
</ButtonGroup>`}
      >
        <div className="flex flex-col gap-4">
          <ButtonGroup>
            <Button variant="outline">Day</Button>
            <Button variant="outline">Week</Button>
            <Button variant="outline">Month</Button>
          </ButtonGroup>

          <ButtonGroup>
            <Button variant="outline" size="icon" aria-label="Align left"><TextAlignLeft weight="bold" style={{ width: 16, height: 16 }} /></Button>
            <Button variant="outline" size="icon" aria-label="Align center"><TextAlignCenter weight="bold" style={{ width: 16, height: 16 }} /></Button>
            <Button variant="outline" size="icon" aria-label="Align right"><TextAlignRight weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </ButtonGroup>

          <ButtonGroup>
            <Button variant="outline" size="sm" leftIcon={<CaretLeft weight="bold" style={{ width: 14, height: 14 }} />}>Prev</Button>
            <Button variant="outline" size="sm" rightIcon={<CaretRight weight="bold" style={{ width: 14, height: 14 }} />}>Next</Button>
          </ButtonGroup>

          <ButtonGroup orientation="vertical" className="w-fit">
            <Button variant="outline">Top</Button>
            <Button variant="outline">Middle</Button>
            <Button variant="outline">Bottom</Button>
          </ButtonGroup>
        </div>
      </PlaygroundSection>

      {/* ─── Pill Shape ─────────────────────────────────────────── */}
      <PlaygroundSection
        title="Pill Shape"
        description="Fully rounded buttons for tags, filters, or chip-style selection. Works with all variants."
        code={`<Button shape="pill">Pill Primary</Button>
<Button variant="outline" shape="pill">Pill Outline</Button>
<Button variant="ghost" shape="pill">Pill Ghost</Button>
<Button variant="destructive" shape="pill">Pill Danger</Button>

// With colored dot indicators (product accent chips)
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#2769FC]" />
  ISOC Core
</Button>
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#8A3FFC]" />
  ISOC Extension
</Button>
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#B7423D]" />
  UEMP
</Button>
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#D02670]" />
  GRC
</Button>
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#FF832B]" />
  CPS Pulse
</Button>
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#0CB04A]" />
  RegimentAI
</Button>
<Button variant="outline" shape="pill">
  <span className="h-2 w-2 rounded-full bg-[#9752D9]" />
  Assentra
</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button shape="pill">Pill Primary</Button>
          <Button variant="outline" shape="pill">Pill Outline</Button>
          <Button variant="ghost" shape="pill">Pill Ghost</Button>
          <Button variant="destructive" shape="pill">Pill Danger</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#2769FC]" />
            ISOC Core
          </Button>
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#8A3FFC]" />
            ISOC Extension
          </Button>
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#B7423D]" />
            UEMP
          </Button>
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#D02670]" />
            GRC
          </Button>
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#FF832B]" />
            CPS Pulse
          </Button>
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#0CB04A]" />
            RegimentAI
          </Button>
          <Button variant="outline" shape="pill">
            <span className="h-2 w-2 rounded-full bg-[#9752D9]" />
            Assentra
          </Button>
        </div>
      </PlaygroundSection>

      {/* ─── Loading State ──────────────────────────────────────── */}
      <PlaygroundSection
        title="Loading State"
        description="Pass loading={true} to show a spinner and disable interaction. Works with all variants."
        code={`const [loading, setLoading] = useState(false);

<Button loading={loading} onClick={() => {
  setLoading(true);
  setTimeout(() => setLoading(false), 2000);
}}>
  {loading ? 'Saving...' : 'Save Changes'}
</Button>

// Static loading examples
<Button loading>Loading...</Button>
<Button variant="outline" loading>Loading...</Button>
<Button variant="ghost" loading>Loading...</Button>
<Button variant="destructive" loading>Deleting...</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button loading={loading} onClick={simulateLoad}>
            {loading ? 'Saving...' : 'Click to Save'}
          </Button>
          <Button variant="outline" loading={loading} onClick={simulateLoad}>
            {loading ? 'Fetching...' : 'Fetch Data'}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button loading>Loading...</Button>
          <Button variant="outline" loading>Loading...</Button>
          <Button variant="ghost" loading>Loading...</Button>
          <Button variant="destructive" loading>Deleting...</Button>
        </div>
      </PlaygroundSection>

      {/* ─── Disabled State ─────────────────────────────────────── */}
      <PlaygroundSection
        title="Disabled"
        description="Disabled buttons have 50% opacity and no pointer events."
        code={`<Button disabled>Primary</Button>
<Button variant="secondary" disabled>Secondary</Button>
<Button variant="outline" disabled>Outline</Button>
<Button variant="ghost" disabled>Ghost</Button>
<Button variant="destructive" disabled>Destructive</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled>Primary</Button>
          <Button variant="secondary" disabled>Secondary</Button>
          <Button variant="outline" disabled>Outline</Button>
          <Button variant="ghost" disabled>Ghost</Button>
          <Button variant="destructive" disabled>Destructive</Button>
        </div>
      </PlaygroundSection>

      {/* ─── Full Width ─────────────────────────────────────────── */}
      <PlaygroundSection
        title="Full Width"
        description="Takes the full container width. Useful for mobile layouts, form submit, and card footers."
        code={`<Button fullWidth>Save Changes</Button>
<Button variant="outline" fullWidth>Cancel</Button>
<Button variant="ghost" fullWidth>Skip for now</Button>`}
      >
        <div className="space-y-2 max-w-sm">
          <Button fullWidth>Save Changes</Button>
          <Button variant="outline" fullWidth>Cancel</Button>
          <Button variant="ghost" fullWidth>Skip for now</Button>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Real-world Use Cases ───────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common patterns you'll use in your project.</p>
      </div>

      <PlaygroundSection
        title="Form actions"
        description="Primary for submit, secondary for cancel, ghost for tertiary."
        code={`<div className="flex items-center gap-2 justify-end">
  <Button variant="ghost">Reset</Button>
  <Button variant="secondary">Cancel</Button>
  <Button>Submit</Button>
</div>`}
      >
        <Card>
          <CardContent className="py-4">
            <div className="space-y-3">
              <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Are you sure you want to save these changes?</p>
              <div className="flex items-center gap-2 justify-end">
                <Button variant="ghost">Reset</Button>
                <Button variant="secondary">Cancel</Button>
                <Button>Submit</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Toolbar buttons"
        description="Ghost icon buttons for toolbars and action bars."
        code={`<div className="flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border)]">
  <Button variant="ghost" size="icon-sm" aria-label="Search"><MagnifyingGlass weight="bold" /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell weight="bold" /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Settings"><Gear weight="bold" /></Button>
</div>`}
      >
        <div className="flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border)] w-fit">
          <Button variant="ghost" size="icon-sm" aria-label="Search"><MagnifyingGlass weight="bold" style={{ width: 14, height: 14 }} /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell weight="bold" style={{ width: 14, height: 14 }} /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Settings"><Gear weight="bold" style={{ width: 14, height: 14 }} /></Button>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Copy to clipboard"
        description="Toggle icon state on click for instant feedback."
        code={`const [copied, setCopied] = useState(false);

<Button
  variant="outline"
  size="sm"
  onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }}
>
  {copied ? <Check weight="bold" style={{ width: 14, height: 14 }} /> : <Copy weight="bold" style={{ width: 14, height: 14 }} />}
  {copied ? 'Copied!' : 'Copy code'}
</Button>`}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={simulateCopy}
        >
          {copied ? <Check weight="bold" style={{ width: 14, height: 14, color: 'var(--ok)' }} /> : <Copy weight="bold" style={{ width: 14, height: 14 }} />}
          {copied ? 'Copied!' : 'Copy code'}
        </Button>
      </PlaygroundSection>

      <PlaygroundSection
        title="Destructive confirmation"
        description="Two danger weights. Use subtle destructive for the trigger that opens a confirmation, and destructive-solid for the final, committed action inside it."
        code={`// Trigger (subtle) — invites caution without shouting
<Button variant="destructive" leftIcon={<Trash weight="bold" style={{ width: 14, height: 14 }} />}>
  Delete Account
</Button>

// Final confirm (solid) — the committed, irreversible action
<div className="flex items-center gap-2">
  <Button variant="outline">Cancel</Button>
  <Button variant="destructive-solid" leftIcon={<Trash weight="bold" style={{ width: 14, height: 14 }} />}>
    Yes, delete permanently
  </Button>
</div>`}
      >
        <Card>
          <CardContent className="py-4">
            <div className="space-y-3">
              <div>
                <p className="text-[var(--foreground)] font-[600]">Delete account</p>
                <p className="text-[var(--foreground)] text-[var(--muted-foreground)] mt-1">This action cannot be undone. All data will be permanently removed.</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline">Cancel</Button>
                <Button variant="destructive-solid" leftIcon={<Trash weight="bold" style={{ width: 14, height: 14 }} />}>Yes, delete permanently</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="As link (asChild)"
        description="Use asChild to render Button styles on an <a> tag or router Link. The button styling transfers to the child element — no nested button-in-anchor issues."
        code={`// As a plain <a> link
<Button asChild>
  <a href="/dashboard">Go to Dashboard</a>
</Button>

// Outline link
<Button variant="outline" asChild>
  <a href="/docs">Read Docs</a>
</Button>

// Ghost link with icon
<Button variant="ghost" size="sm" asChild>
  <a href="/settings">
    <Gear weight="bold" style={{ width: 14, height: 14 }} /> Settings
  </a>
</Button>

// With React Router (or any router)
import { Link } from 'react-router-dom';

<Button asChild>
  <Link to="/dashboard">Navigate</Link>
</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild>
            <a href="#aschild-demo">Go to Dashboard</a>
          </Button>
          <Button variant="outline" asChild>
            <a href="#aschild-demo">Read Docs</a>
          </Button>
          <Button variant="ghost" size="md" asChild>
            <a href="#aschild-demo"><Gear weight="bold" style={{ width: 14, height: 14 }} /> Settings</a>
          </Button>
          <Button variant="outline" shape="pill" asChild>
            <a href="#aschild-demo"><ArrowRight weight="bold" style={{ width: 14, height: 14 }} /> Learn more</a>
          </Button>
        </div>
      </PlaygroundSection>


      <PlaygroundSection
        title="className merge"
        description="className is merged with the variant classes: your classes win on conflict (rounded-none replaces the default radius) and the base classes (inline-flex, variant colours) stay. Use it for one-off tweaks instead of a new prop."
        code={`import { Button } from 'invin-uix/ui/button';

// Default radius and no extra classes
<Button>Default class</Button>

// IMPORTANT: className is merged, not replaced. rounded-none overrides the default radius,
// uppercase / tracking-widest are added, the primary variant colours are kept.
<Button className="rounded-none uppercase tracking-widest">Custom class</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button data-testid="btn-classname-default">Default class</Button>
          <Button className="rounded-none uppercase tracking-widest" data-testid="btn-classname-merge">Custom class</Button>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Loading with rightIcon"
        description="While loading, the spinner takes the leftIcon slot and rightIcon stays. With a leftIcon the button width stays stable; without one (rightIcon only) the spinner is added before the label. Reach for this on a Continue / Next style button that shows progress without losing its arrow."
        code={`import { Button } from 'invin-uix/ui/button';
import { ArrowRight, PaperPlaneTilt } from 'invin-uix/ui/icons';

// Idle, for comparison
<Button rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}>Continue</Button>

// IMPORTANT: loading swaps leftIcon for the spinner; rightIcon is kept
<Button loading rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}>Continue</Button>

// leftIcon + rightIcon, idle (width reference)
<Button
  leftIcon={<PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} />}
  rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}
>
  Sending
</Button>

// leftIcon + rightIcon: spinner replaces the left icon, right icon stays, width is unchanged
<Button
  loading
  leftIcon={<PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} />}
  rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}
>
  Sending
</Button>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button data-testid="btn-righticon-idle" rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}>Continue</Button>
          <Button data-testid="btn-righticon-loading" loading rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}>Continue</Button>
          <Button
            data-testid="btn-bothicons-idle"
            leftIcon={<PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} />}
            rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}
          >
            Sending
          </Button>
          <Button
            data-testid="btn-bothicons-loading"
            loading
            leftIcon={<PaperPlaneTilt weight="bold" style={{ width: 14, height: 14 }} />}
            rightIcon={<ArrowRight weight="bold" style={{ width: 14, height: 14 }} />}
          >
            Sending
          </Button>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Form submit (type)"
        description="Buttons default to type=button so they never submit a form by accident. Set type=submit (or reset) explicitly. Enter in the field and Enter / Space on the focused submit button all submit once. The submit handler calls preventDefault, so the page does not reload. Use it for any form where a Button sits next to other actions."
        code={`import { useState } from 'react';
import { Button } from 'invin-uix/ui/button';

const [submits, setSubmits] = useState(0);

<form onSubmit={(e) => { e.preventDefault(); setSubmits((n) => n + 1); }}>
  <input name="note" defaultValue="initial" aria-label="Note" />

  {/* IMPORTANT: type="submit" must be set explicitly, the default is type="button" */}
  <Button type="submit">Submit form</Button>
  <Button type="reset" variant="outline">Reset form</Button>

  {/* Default type="button": click / Enter / Space does NOT submit the form */}
  <Button variant="ghost">Plain button</Button>
</form>

<p>Submitted: {submits}</p>`}
      >
        <form
          id="button-form-fixture"
          className="space-y-3"
          onSubmit={(e) => { e.preventDefault(); setFormSubmits((n) => n + 1); }}
        >
          <input
            name="note"
            defaultValue="initial"
            aria-label="Note"
            className="h-[36px] w-full max-w-sm rounded-[var(--radius-md,8px)] border border-[var(--border)] bg-[var(--background)] px-3 text-[var(--foreground)]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">Submit form</Button>
            <Button type="reset" variant="outline">Reset form</Button>
            <Button variant="ghost">Plain button</Button>
          </div>
          <p className="text-[var(--muted-foreground)]" aria-live="polite">Submitted: {formSubmits}</p>
        </form>
      </PlaygroundSection>
    </ComponentPage>
  );
}

/**
 * Test-only view: /components?demo=button&fixtures=1
 * Observable counters for Kasauti / manual checks. Not linked from the sidebar.
 */
function ButtonFixtures() {
  const [formSubmits, setFormSubmits] = useState(0);
  const [submitClicks, setSubmitClicks] = useState(0);
  const [plainClicks, setPlainClicks] = useState(0);
  const [enabledClicks, setEnabledClicks] = useState(0);
  const [disabledClicks, setDisabledClicks] = useState(0);
  const [loadingClicks, setLoadingClicks] = useState(0);
  const [linkClicks, setLinkClicks] = useState(0);
  const [linkKeyDowns, setLinkKeyDowns] = useState(0);
  const [linkDisabledClicks, setLinkDisabledClicks] = useState(0);
  const [linkLoadingClicks, setLinkLoadingClicks] = useState(0);
  const [linkDisabledChildClicks, setLinkDisabledChildClicks] = useState(0);
  const [linkLoadingChildClicks, setLinkLoadingChildClicks] = useState(0);

  return (
    <ComponentPage
      name="Button"
      description="Test page: observable click and submit counters for the Button regression tests. The public examples are at /components?demo=button."
      importCode={`import { Button } from 'invin-uix/ui/button';`}
    >

      <PlaygroundSection
        title="Form submit (type)"
        description="Buttons default to type=button so they never submit a form by accident. Set type=submit (or reset) explicitly. Enter in the field and Enter / Space on the focused submit button all submit once. The submit handler calls preventDefault, so the page does not reload."
        code={`import { useState } from 'react';
import { Button } from 'invin-uix/ui/button';

const [submits, setSubmits] = useState(0);
const [submitClicks, setSubmitClicks] = useState(0);
const [plainClicks, setPlainClicks] = useState(0);

<form onSubmit={(e) => { e.preventDefault(); setSubmits((n) => n + 1); }}>
  <input name="note" defaultValue="initial" aria-label="Note" />

  {/* IMPORTANT: type="submit" must be set explicitly, the default is type="button" */}
  <Button type="submit" onClick={() => setSubmitClicks((n) => n + 1)}>Submit form</Button>
  <Button type="reset" variant="outline">Reset form</Button>

  {/* Default type="button": click / Enter / Space must NOT submit the form */}
  <Button variant="ghost" onClick={() => setPlainClicks((n) => n + 1)}>Plain button</Button>
</form>

<p>Submitted: {submits}</p>
<p>Submit button clicks: {submitClicks}</p>
<p>Plain button clicks: {plainClicks}</p>`}
      >
        <form
          id="button-form-fixture"
          data-testid="button-form-fixture"
          className="space-y-3"
          onSubmit={(e) => { e.preventDefault(); setFormSubmits((n) => n + 1); }}
        >
          <input
            name="note"
            defaultValue="initial"
            aria-label="Note"
            data-testid="form-note-input"
            className="h-[36px] w-full max-w-sm rounded-[var(--radius-md,8px)] border border-[var(--border)] bg-[var(--background)] px-3 text-[var(--foreground)]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" data-testid="btn-form-submit" onClick={() => setSubmitClicks((n) => n + 1)}>Submit form</Button>
            <Button type="reset" variant="outline" data-testid="btn-form-reset">Reset form</Button>
            <Button variant="ghost" data-testid="btn-form-plain" onClick={() => setPlainClicks((n) => n + 1)}>Plain button</Button>
          </div>
          <div className="space-y-1 text-[var(--muted-foreground)]" aria-live="polite">
            <p>Submitted: <span data-testid="form-submit-count">{formSubmits}</span></p>
            <p>Submit button clicks: <span data-testid="form-submit-click-count">{submitClicks}</span></p>
            <p>Plain button clicks: <span data-testid="form-plain-click-count">{plainClicks}</span></p>
          </div>
        </form>
      </PlaygroundSection>

      <PlaygroundSection
        title="Click counters (disabled and loading)"
        description="Disabled and loading buttons must not call onClick. Each button has a counter, and the enabled button proves the counter works. Use this to check that clicks are ignored while a button is disabled or busy."
        code={`import { useState } from 'react';
import { Button } from 'invin-uix/ui/button';

const [enabled, setEnabled] = useState(0);
const [disabledClicks, setDisabledClicks] = useState(0);
const [loadingClicks, setLoadingClicks] = useState(0);

<Button onClick={() => setEnabled((n) => n + 1)}>Enabled</Button>
{/* IMPORTANT: disabled and loading buttons must never run onClick */}
<Button disabled onClick={() => setDisabledClicks((n) => n + 1)}>Disabled</Button>
<Button loading onClick={() => setLoadingClicks((n) => n + 1)}>Loading</Button>

<p>Enabled clicks: {enabled}</p>
<p>Disabled clicks: {disabledClicks}</p>
<p>Loading clicks: {loadingClicks}</p>`}
      >
        <div className="space-y-3" data-testid="click-counters">
          <div className="flex flex-wrap items-center gap-3">
            <Button data-testid="btn-counter-enabled" onClick={() => setEnabledClicks((n) => n + 1)}>Enabled</Button>
            <Button data-testid="btn-counter-disabled" disabled onClick={() => setDisabledClicks((n) => n + 1)}>Disabled</Button>
            <Button data-testid="btn-counter-loading" loading onClick={() => setLoadingClicks((n) => n + 1)}>Loading</Button>
          </div>
          <div className="space-y-1 text-[var(--muted-foreground)]" aria-live="polite">
            <p>Enabled clicks: <span data-testid="counter-enabled-clicks">{enabledClicks}</span></p>
            <p>Disabled clicks: <span data-testid="counter-disabled-clicks">{disabledClicks}</span></p>
            <p>Loading clicks: <span data-testid="counter-loading-clicks">{loadingClicks}</span></p>
          </div>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="asChild handlers"
        description="asChild forwards onClick / onKeyDown to the child link. When the Button is disabled or loading, the link click is cancelled (the URL hash does not change), neither Button's onClick nor the <a>'s own onClick is called, and the link leaves the tab order (aria-disabled / aria-busy are set)."
        code={`import { useState } from 'react';
import { Button } from 'invin-uix/ui/button';

const [clicks, setClicks] = useState(0);
const [keyDowns, setKeyDowns] = useState(0);
const [disabledClicks, setDisabledClicks] = useState(0);
const [loadingClicks, setLoadingClicks] = useState(0);
const [disabledChildClicks, setDisabledChildClicks] = useState(0);
const [loadingChildClicks, setLoadingChildClicks] = useState(0);

// Enabled: onClick and onKeyDown reach the <a>; clicking sets the hash to #aschild-handler-enabled
<Button asChild onClick={() => setClicks((n) => n + 1)} onKeyDown={() => setKeyDowns((n) => n + 1)}>
  <a href="#aschild-handler-enabled">Enabled link</a>
</Button>

{/* IMPORTANT: disabled / loading asChild: no navigation, no Button onClick, no child
   <a> onClick either, tabindex=-1 */}
<Button asChild variant="outline" disabled onClick={() => setDisabledClicks((n) => n + 1)}>
  <a href="#aschild-handler-disabled" onClick={() => setDisabledChildClicks((n) => n + 1)}>
    Disabled link
  </a>
</Button>
<Button asChild variant="outline" loading onClick={() => setLoadingClicks((n) => n + 1)}>
  <a href="#aschild-handler-loading" onClick={() => setLoadingChildClicks((n) => n + 1)}>
    Loading link
  </a>
</Button>

{/* Plain enabled link after them: Tab goes straight from the enabled link to this one */}
<Button asChild variant="ghost">
  <a href="#aschild-handler-after">Next link</a>
</Button>

<p>Link clicks: {clicks}</p>
<p>Link keydowns: {keyDowns}</p>
<p>Disabled link clicks (Button onClick): {disabledClicks}</p>
<p>Loading link clicks (Button onClick): {loadingClicks}</p>
<p>Disabled link clicks (child onClick): {disabledChildClicks}</p>
<p>Loading link clicks (child onClick): {loadingChildClicks}</p>`}
      >
        <div className="space-y-3" data-testid="aschild-handlers">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              asChild
              onClick={() => setLinkClicks((n) => n + 1)}
              onKeyDown={() => setLinkKeyDowns((n) => n + 1)}
            >
              <a href="#aschild-handler-enabled" data-testid="link-aschild-enabled">Enabled link</a>
            </Button>
            <Button asChild variant="outline" disabled onClick={() => setLinkDisabledClicks((n) => n + 1)}>
              <a
                href="#aschild-handler-disabled"
                data-testid="link-aschild-disabled"
                onClick={() => setLinkDisabledChildClicks((n) => n + 1)}
              >
                Disabled link
              </a>
            </Button>
            <Button asChild variant="outline" loading onClick={() => setLinkLoadingClicks((n) => n + 1)}>
              <a
                href="#aschild-handler-loading"
                data-testid="link-aschild-loading"
                onClick={() => setLinkLoadingChildClicks((n) => n + 1)}
              >
                Loading link
              </a>
            </Button>
            <Button asChild variant="ghost">
              <a href="#aschild-handler-after" data-testid="link-aschild-after">Next link</a>
            </Button>
          </div>
          <div className="space-y-1 text-[var(--muted-foreground)]" aria-live="polite">
            <p>Link clicks: <span data-testid="counter-aschild-clicks">{linkClicks}</span></p>
            <p>Link keydowns: <span data-testid="counter-aschild-keydowns">{linkKeyDowns}</span></p>
            <p>Disabled link clicks (Button onClick): <span data-testid="counter-aschild-disabled-clicks">{linkDisabledClicks}</span></p>
            <p>Loading link clicks (Button onClick): <span data-testid="counter-aschild-loading-clicks">{linkLoadingClicks}</span></p>
            <p>Disabled link clicks (child onClick): <span data-testid="counter-aschild-disabled-child-clicks">{linkDisabledChildClicks}</span></p>
            <p>Loading link clicks (child onClick): <span data-testid="counter-aschild-loading-child-clicks">{linkLoadingChildClicks}</span></p>
          </div>
        </div>
      </PlaygroundSection>

    </ComponentPage>
  );
}

export default function ButtonDemo() {
  const [searchParams] = useSearchParams();
  return searchParams.get('fixtures') === '1' ? <ButtonFixtures /> : <ButtonShowcase />;
}
