import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { BadgeGroup } from 'invin-uix/ui/badge-group';
import { Separator } from 'invin-uix/ui/separator';
import { Star, Flag, Crown } from 'invin-uix/ui/icons';

const tags = [
  { id: 'frontend', label: 'Frontend', variant: 'info' },
  { id: 'backend', label: 'Backend', variant: 'secondary' },
  { id: 'urgent', label: 'Urgent', variant: 'destructive', tooltip: 'Needs attention before the next release' },
  { id: 'design', label: 'Design', variant: 'outline' },
  { id: 'qa', label: 'QA', variant: 'warning' },
  { id: 'docs', label: 'Docs', variant: 'secondary' },
  { id: 'starred', label: 'Starred', variant: 'success', icon: <Star size={11} weight="bold" /> },
];

export default function BadgeGroupDemo() {
  return (
    <ComponentPage
      name="Badge Group"
      description="A row of badges that collapses extras into a '+N' overflow indicator once a maximum count is reached. Use for tag lists, label chips, or category pills on a table row or card where space is limited — a plain wrapped row of badges doesn't communicate that there's more to see. Reach for TagInput instead when the user needs to add or remove tags, not just view a fixed set."
      importCode={`import { BadgeGroup } from 'invin-uix/ui/badge-group';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Adjust how many badges show before the rest collapse, and how the overflow indicator behaves."
        controls={[
          { name: 'maxVisible', type: 'number', label: 'Max visible', default: 3, min: 0, max: 7 },
          {
            name: 'overflowMode',
            type: 'select',
            label: 'Overflow mode',
            default: 'popover',
            options: [
              { value: 'popover', label: 'Popover' },
              { value: 'tooltip', label: 'Tooltip' },
              { value: 'expand', label: 'Expand in place' },
              { value: 'none', label: 'None (static count)' },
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
        ]}
      >
        {(props) => (
          <div className="w-full max-w-lg">
            <BadgeGroup
              items={tags}
              maxVisible={props.maxVisible}
              overflowMode={props.overflowMode}
              size={props.size}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Table Row Tags (Popover Overflow)"
        description="The default overflowMode shows the first maxVisible badges and collapses the rest behind a '+N' button that opens a popover listing them — common for a tag column in a data table."
        code={`import { BadgeGroup } from 'invin-uix/ui/badge-group';

const tags = [
  { id: 'frontend', label: 'Frontend', variant: 'info' },
  { id: 'backend', label: 'Backend', variant: 'secondary' },
  { id: 'urgent', label: 'Urgent', variant: 'destructive', tooltip: 'Needs attention before the next release' },
  { id: 'design', label: 'Design', variant: 'outline' },
  { id: 'qa', label: 'QA', variant: 'warning' },
];

<BadgeGroup items={tags} maxVisible={3} />`}
      >
        <div className="w-full max-w-md">
          <BadgeGroup items={tags.slice(0, 5)} maxVisible={3} />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Per-Badge Tooltip & Icon"
        description="Individual items can carry their own tooltip and leading icon — useful for a severity or flag explanation without adding an extra column."
        code={`import { BadgeGroup } from 'invin-uix/ui/badge-group';
import { Star, Flag } from 'invin-uix/ui/icons';

const labels = [
  { id: 'starred', label: 'Starred', variant: 'success', icon: <Star size={11} weight="bold" /> },
  { id: 'flagged', label: 'Flagged', variant: 'destructive', icon: <Flag size={11} weight="bold" />, tooltip: 'Flagged by a reviewer on Dec 2' },
  { id: 'reviewed', label: 'Reviewed', variant: 'outline' },
];

<BadgeGroup items={labels} maxVisible={5} />`}
      >
        <div className="w-full max-w-md">
          <BadgeGroup
            items={[
              { id: 'starred', label: 'Starred', variant: 'success', icon: <Star size={11} weight="bold" /> },
              { id: 'flagged', label: 'Flagged', variant: 'destructive', icon: <Flag size={11} weight="bold" />, tooltip: 'Flagged by a reviewer on Dec 2' },
              { id: 'reviewed', label: 'Reviewed', variant: 'outline' },
            ]}
            maxVisible={5}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Expand-in-Place & Custom Labels"
        description="overflowMode='expand' reveals the remaining badges inline on click instead of opening a popover. labels lets you override the '+N' text and popover heading for localized or domain-specific wording."
        code={`<BadgeGroup
  items={tags}
  maxVisible={2}
  overflowMode="expand"
  labels={{ overflowLabel: (count) => \`\${count} more\` }}
/>`}
      >
        <div className="w-full max-w-md">
          <BadgeGroup
            items={[
              { id: 'founder', label: 'Founder', variant: 'default', icon: <Crown size={11} weight="bold" /> },
              ...tags,
            ]}
            maxVisible={2}
            overflowMode="expand"
            labels={{ overflowLabel: (count) => `${count} more` }}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Static Count (No Overflow Interaction)"
        description="overflowMode='none' shows a plain '+N' label instead of a clickable popover/tooltip/expand trigger — useful inside a read-only summary row where the count isn't meant to be interactive."
        code={`<BadgeGroup items={tags} maxVisible={3} overflowMode="none" />`}
      >
        <div className="w-full max-w-md">
          <BadgeGroup items={tags} maxVisible={3} overflowMode="none" />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="BadgeGroup Props"
        props={[
          { name: 'items', type: 'BadgeGroupItem[]', default: '—', description: 'Items to render as badges', required: true },
          { name: 'maxVisible', type: 'number', default: '3', description: 'Number of badges shown before collapsing the rest into the overflow indicator' },
          { name: 'overflowMode', type: "'popover' | 'tooltip' | 'expand' | 'none'", default: "'popover'", description: 'How the overflow indicator behaves when there are hidden items' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Badge size, forwarded to every badge and the overflow indicator' },
          { name: 'labels', type: 'BadgeGroupLabels', default: '—', description: 'Overrides for the overflow label text, aria-label, and popover heading' },
        ]}
      />

      <PropsTable
        title="BadgeGroupItem"
        props={[
          { name: 'id', type: 'string', default: '—', description: 'Stable unique identifier', required: true },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Badge label', required: true },
          { name: 'variant', type: "'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline'", default: "'default'", description: 'Badge colour variant' },
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Icon shown on the left side of the label' },
          { name: 'tooltip', type: 'ReactNode', default: '—', description: 'Tooltip shown on hover/focus of this badge' },
        ]}
      />
    </ComponentPage>
  );
}
