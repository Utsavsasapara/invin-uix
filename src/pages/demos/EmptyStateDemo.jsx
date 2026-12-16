import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { EmptyState } from 'invin-uix/ui/empty-state';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';
import { MagnifyingGlass } from 'invin-uix/ui/icons';

export default function EmptyStateDemo() {
  return (
    <ComponentPage
      name="Empty State"
      description="Compact inline placeholder for cards, tables, widgets, and side panels when no records match or exist yet."
      importCode={`import { EmptyState } from 'invin-uix/ui/empty-state';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="EmptyState Playground"
        description="Adjust size, dashed border surface, and icon visibility."
        controls={[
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
          { name: 'bordered', type: 'boolean', label: 'Bordered', default: true },
          { name: 'hideIcon', type: 'boolean', label: 'Hide Icon', default: false },
        ]}
      >
        {(props) => (
          <EmptyState
            size={props.size}
            bordered={props.bordered}
            icon={props.hideIcon ? null : undefined}
            title="No incidents match your filters"
            description="Try broadening the time range or clearing active severity filters."
            action={<Button size="sm">Reset Filters</Button>}
            secondaryAction={<Button size="sm" variant="outline">View Documentation</Button>}
          />
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'title', type: 'ReactNode (required)', default: '—', description: 'Primary empty-state heading' },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Supporting guidance text' },
          { name: 'icon', type: 'ReactNode | null', default: 'FolderOpen', description: 'Custom icon or null to hide' },
          { name: 'action / secondaryAction', type: 'ReactNode', default: '—', description: 'Action buttons rendered below description' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Vertical spacing and typography scale' },
          { name: 'bordered', type: 'boolean', default: 'false', description: 'Dashed card border container' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Search Icon"
        description="Override the default folder icon for search results."
        code={`<EmptyState bordered icon={<MagnifyingGlass weight="bold" />} title="No matching rules" description="No YARA or Sigma rules matched your query." />`}
      >
        <EmptyState
          bordered
          icon={<MagnifyingGlass weight="bold" />}
          title="No matching rules"
          description="No YARA or Sigma rules matched your search query."
          action={<Button size="sm" variant="outline">Clear search</Button>}
        />
      </PlaygroundSection>
    </ComponentPage>
  );
}
