import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Separator } from 'invin-uix/ui/separator';
import { Table, GridFour, List, Sun, Moon } from 'invin-uix/ui/icons';

export default function SegmentedControlDemo() {
  const [range, setRange] = useState('7d');
  const [view, setView] = useState('table');
  const [mode, setMode] = useState('dark');

  return (
    <ComponentPage
      name="Segmented Control"
      description="Connected pill track for mutually exclusive timeframes, view switchers, and mode selectors with roving keyboard navigation."
      importCode={`import { SegmentedControl } from 'invin-uix/ui/segmented-control';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="SegmentedControl Playground"
        description="Adjust size, fullWidth, and disabled options."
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
          { name: 'fullWidth', type: 'boolean', label: 'Full width', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-md space-y-3">
            <SegmentedControl
              aria-label="Time range"
              size={props.size}
              fullWidth={props.fullWidth}
              disabled={props.disabled}
              value={range}
              onValueChange={setRange}
              options={[
                { value: '24h', label: '24h' },
                { value: '7d', label: '7 days' },
                { value: '30d', label: '30 days' },
                { value: '90d', label: '90 days' },
              ]}
            />
            <p className="text-caption text-[var(--muted-foreground)]">Selected timeframe: <strong className="text-[var(--foreground)]">{range}</strong></p>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'options', type: 'SegmentedOption[]', default: '—', description: 'Options (`value`, `label`, `icon?`, `disabled?`, `ariaLabel?`)' },
          { name: 'value / defaultValue', type: 'string', default: 'first enabled', description: 'Controlled / uncontrolled active option' },
          { name: 'onValueChange', type: '(value: string) => void', default: '—', description: 'Fired when active segment changes' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Control height preset' },
          { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Stretch rail evenly across container width' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable all segments' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Icon View Switcher & Theme Mode"
        description="Pair icons with short labels for layout switchers or preference toggles."
        code={`<SegmentedControl
  aria-label="Layout view"
  value={view}
  onValueChange={setView}
  options={[
    { value: 'table', label: 'Table', icon: <Table weight="bold" size={14} /> },
    { value: 'grid', label: 'Grid', icon: <GridFour weight="bold" size={14} /> },
    { value: 'list', label: 'List', icon: <List weight="bold" size={14} /> },
  ]}
/>`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <SegmentedControl
            aria-label="Layout view"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'table', label: 'Table', icon: <Table weight="bold" size={14} /> },
              { value: 'grid', label: 'Grid', icon: <GridFour weight="bold" size={14} /> },
              { value: 'list', label: 'List', icon: <List weight="bold" size={14} /> },
            ]}
          />

          <SegmentedControl
            aria-label="Color theme"
            size="sm"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'light', label: 'Light', icon: <Sun weight="bold" size={14} /> },
              { value: 'dark', label: 'Dark', icon: <Moon weight="bold" size={14} /> },
            ]}
          />
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
