import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { ExpandableText } from 'invin-uix/ui/expandable-text';
import { Separator } from 'invin-uix/ui/separator';

const LONG_INCIDENT_NOTE =
  'Multiple anomalous authentication attempts were observed from AS14061 toward privileged bastion hosts over a 14-minute window. Automatic IP throttling triggered at attempt 6, blocking 94% of subsequent probes while preserving legitimate VPN sessions for verified hardware-key identities across US-East and EU-Central clusters. Recommend reviewing service-account rotation audit logs and confirming MFA hardware token binding.';

export default function ExpandableTextDemo() {
  return (
    <ComponentPage
      name="Expandable Text"
      description="Multi-line clamped prose with ResizeObserver DOM overflow detection so short text omits toggles automatically."
      importCode={`import { ExpandableText } from 'invin-uix/ui/expandable-text';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="ExpandableText Playground"
        description="Adjust visible clamped lines or resize the viewport — the toggle automatically adapts to actual text overflow."
        controls={[
          { name: 'lines', type: 'number', label: 'Lines', default: 2, min: 1, max: 6 },
          { name: 'collapsible', type: 'boolean', label: 'Collapsible', default: true },
          { name: 'showIcon', type: 'boolean', label: 'Show caret icon', default: true },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-md rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4">
            <ExpandableText
              lines={props.lines}
              collapsible={props.collapsible}
              showIcon={props.showIcon}
            >
              {LONG_INCIDENT_NOTE}
            </ExpandableText>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'lines', type: 'number', default: '3', description: 'Maximum visible lines when collapsed' },
          { name: 'expanded / defaultExpanded', type: 'boolean', default: 'false', description: 'Controlled or initial expansion state' },
          { name: 'onExpandedChange', type: '(expanded: boolean) => void', default: '—', description: 'Callback on toggle' },
          { name: 'moreLabel / lessLabel', type: 'ReactNode', default: "'Show more' / 'Show less'", description: 'Toggle button labels' },
          { name: 'collapsible', type: 'boolean', default: 'true', description: 'Allow collapsing back after expansion' },
          { name: 'showIcon', type: 'boolean', default: 'true', description: 'Display CaretDown/CaretUp icon' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Short vs Overflowing Content"
        description="Short descriptions automatically suppress the toggle button."
        code={`<ExpandableText lines={2}>Short single-line incident summary.</ExpandableText>`}
      >
        <div className="w-full max-w-md space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] p-4">
          <div>
            <p className="mb-1 text-[length:var(--text-caption)] font-medium text-[var(--muted-foreground)]">
              Short note (no toggle rendered)
            </p>
            <ExpandableText lines={2}>
              Firewall rule verified with zero conflicts.
            </ExpandableText>
          </div>
          <Separator />
          <div>
            <p className="mb-1 text-[length:var(--text-caption)] font-medium text-[var(--muted-foreground)]">
              One-way reveal (collapsible=false)
            </p>
            <ExpandableText lines={2} collapsible={false} moreLabel="Read full advisory">
              {LONG_INCIDENT_NOTE}
            </ExpandableText>
          </div>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
