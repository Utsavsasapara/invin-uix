import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { KeyValue, KeyValueEntry } from 'invin-uix/ui/key-value';
import { Badge, StatusBadge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';

const INCIDENT_ITEMS = [
  { label: 'Incident ID', value: 'INC-2026-0412', mono: true, copyable: true },
  { label: 'Status', value: <StatusBadge status="ok" label="Contained" /> },
  { label: 'Source IP', value: '10.42.8.19', mono: true, copyable: true },
  { label: 'Destination Host', value: 'prod-db-eu-01.internal', mono: true, copyable: true },
  { label: 'Severity', value: <Badge variant="destructive" size="sm">Critical</Badge> },
  { label: 'Owner', value: '' },
  { label: 'Detection Rule', value: 'Lateral Movement via SMB Admin Share', span: 'full', helpText: 'Matched Sigma rule #SIG-4421 · 98% confidence' },
];

export default function KeyValueDemo() {
  return (
    <ComponentPage
      name="Key Value"
      description="Structured metadata and property grid for incident drawers, asset profiles, and policy summaries with monospace, copy, and responsive column support."
      importCode={`import { KeyValue, KeyValueEntry } from 'invin-uix/ui/key-value';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="KeyValue Playground"
        description="Switch columns, layout orientation, card variant, and density."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'bordered',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'bordered', label: 'Bordered' },
              { value: 'striped', label: 'Striped' },
            ],
          },
          {
            name: 'layout',
            type: 'select',
            label: 'Layout',
            default: 'vertical',
            options: [
              { value: 'vertical', label: 'Vertical' },
              { value: 'horizontal', label: 'Horizontal' },
            ],
          },
          {
            name: 'columns',
            type: 'select',
            label: 'Columns',
            default: '2',
            options: [
              { value: '1', label: '1 column' },
              { value: '2', label: '2 columns' },
              { value: '3', label: '3 columns' },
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
          <div className="w-full">
            <KeyValue
              items={INCIDENT_ITEMS}
              variant={props.variant}
              layout={props.layout}
              columns={Number(props.columns)}
              size={props.size}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'items', type: 'KeyValueItem[]', default: '—', description: 'Declarative array of key/value entries' },
          { name: 'columns', type: '1 | 2 | 3', default: '2', description: 'Responsive column count (striped uses 1)' },
          { name: 'layout', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Stack label above value or side-by-side' },
          { name: 'variant', type: "'default' | 'bordered' | 'striped'", default: "'default'", description: 'Container & divider style' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Padding density for bordered/striped' },
          { name: 'emptyValue', type: 'ReactNode', default: "'—'", description: 'Fallback when value is null/undefined/empty' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Composable KeyValueEntry Children"
        description="Use KeyValueEntry directly for custom JSX composition."
        code={`<KeyValue variant="striped" layout="horizontal" size="sm">\n  <KeyValueEntry label="Sensor" value="zeek-prod-eu-1" mono copyable />\n  <KeyValueEntry label="Protocol" value="TLSv1.3" />\n</KeyValue>`}
      >
        <KeyValue variant="striped" layout="horizontal" size="sm">
          <KeyValueEntry label="Sensor" value="zeek-prod-eu-1" mono copyable />
          <KeyValueEntry label="Protocol" value="TLSv1.3" />
          <KeyValueEntry label="SHA-256" value="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" mono truncate copyable />
        </KeyValue>
      </PlaygroundSection>
    </ComponentPage>
  );
}
