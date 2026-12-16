import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Kbd, KbdGroup } from 'invin-uix/ui/kbd';
import { Separator } from 'invin-uix/ui/separator';

export default function KbdDemo() {
  return (
    <ComponentPage
      name="Kbd"
      description="Semantic keycap and shortcut group primitives styled with monospace typography tokens."
      importCode={`import { Kbd, KbdGroup } from 'invin-uix/ui/kbd';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Kbd Playground"
        description="Experiment with keycap variant and size."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'subtle', label: 'Subtle' },
              { value: 'outline', label: 'Outline' },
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
            ],
          },
        ]}
      >
        {(props) => (
          <div className="flex flex-wrap items-center gap-4">
            <KbdGroup keys={['⌘', 'K']} variant={props.variant} size={props.size} />
            <KbdGroup keys={['Ctrl', 'Shift', 'P']} variant={props.variant} size={props.size} />
            <KbdGroup keys={['g', 'i']} separator="then" variant={props.variant} size={props.size} />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'variant', type: "'default' | 'subtle' | 'outline'", default: "'default'", description: 'Visual keycap elevation & border treatment' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Keycap height (20px or 24px)' },
          { name: 'KbdGroup / keys', type: 'ReactNode[]', default: '—', description: 'Array of keycap items rendered with separator' },
          { name: 'KbdGroup / separator', type: 'ReactNode', default: "'+'", description: 'Separator between keys (null omits separator)' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Common Security Console Shortcuts"
        description="Inline command triggers and sequence hints."
        code={`<div className="flex flex-wrap items-center gap-6">
  <span className="text-body text-[var(--muted-foreground)]">Quick Search <KbdGroup keys={['⌘', 'K']} /></span>
  <span className="text-body text-[var(--muted-foreground)]">Escalate Incident <KbdGroup keys={['Ctrl', 'Enter']} /></span>
  <span className="text-body text-[var(--muted-foreground)]">Go to Alerts <KbdGroup keys={['g', 'a']} separator="then" /></span>
</div>`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <span className="inline-flex items-center gap-2 text-body text-[var(--muted-foreground)]">
            Quick Search <KbdGroup keys={['⌘', 'K']} />
          </span>
          <span className="inline-flex items-center gap-2 text-body text-[var(--muted-foreground)]">
            Escalate Incident <KbdGroup keys={['Ctrl', 'Enter']} />
          </span>
          <span className="inline-flex items-center gap-2 text-body text-[var(--muted-foreground)]">
            Go to Alerts <KbdGroup keys={['g', 'a']} separator="then" />
          </span>
          <span className="inline-flex items-center gap-2 text-body text-[var(--muted-foreground)]">
            Close Modal <Kbd size="sm" variant="subtle">Esc</Kbd>
          </span>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
