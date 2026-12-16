import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { MultiSelect } from 'invin-uix/ui/multi-select';
import { Separator } from 'invin-uix/ui/separator';

const frameworkOptions = [
  { value: 'iso27001', label: 'ISO 27001', group: 'Compliance', description: 'Information security management' },
  { value: 'soc2', label: 'SOC 2 Type II', group: 'Compliance', description: 'Trust services criteria' },
  { value: 'hipaa', label: 'HIPAA', group: 'Compliance', description: 'Healthcare security rule' },
  { value: 'nist', label: 'NIST CSF 2.0', group: 'Standards', description: 'Cybersecurity framework' },
  { value: 'cis', label: 'CIS v8', group: 'Standards', description: 'Critical security controls' },
  { value: 'pci', label: 'PCI-DSS 4.0', group: 'Standards', description: 'Payment card security', disabled: true },
];

export default function MultiSelectDemo() {
  const [frameworks, setFrameworks] = useState(['iso27001', 'soc2', 'nist']);
  const [channels, setChannels] = useState(['slack']);

  return (
    <ComponentPage
      name="Multi Select"
      description="Structured multi-selection dropdown with grouped options, Select All / Clear actions, search, +N more chip overflow collapse, and form validation."
      importCode={`import { MultiSelect } from 'invin-uix/ui/multi-select';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="MultiSelect Playground"
        description="Toggle overflow collapse, Select All toolbar, and clearable state."
        controls={[
          { name: 'maxVisibleTags', type: 'number', label: 'Max visible tags', default: 2, min: 1, max: 5 },
          { name: 'selectAll', type: 'boolean', label: 'Select all toolbar', default: true },
          { name: 'clearable', type: 'boolean', label: 'Clearable', default: true },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-md">
            <MultiSelect
              label="Target Compliance Frameworks"
              required
              options={frameworkOptions}
              value={frameworks}
              onValueChange={setFrameworks}
              maxVisibleTags={props.maxVisibleTags}
              selectAll={props.selectAll}
              clearable={props.clearable}
              disabled={props.disabled}
              placeholder="Choose frameworks..."
              hint={`${frameworks.length} selected`}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'options', type: 'MultiSelectOption[]', default: '—', description: 'Options (`value`, `label`, `group?`, `description?`, `disabled?`)' },
          { name: 'value / defaultValue', type: 'string[]', default: '[]', description: 'Controlled / uncontrolled selected values' },
          { name: 'onValueChange', type: '(values: string[], options) => void', default: '—', description: 'Callback on toggle, select-all, or clear' },
          { name: 'maxVisibleTags', type: 'number', default: '2', description: 'Collapse excess chips into `+{count} more`' },
          { name: 'selectAll', type: 'boolean', default: 'true', description: 'Show Select All / Clear toolbar inside dropdown' },
          { name: 'clearable', type: 'boolean', default: 'true', description: 'Show trigger clear icon when non-empty' },
          { name: 'maxSelections', type: 'number', default: '—', description: 'Cap total number of selectable items' },
          { name: 'label / error / hint', type: 'string | ReactNode', default: '—', description: 'Form label and inline feedback messages' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Max Selection Cap & Validation State"
        description="Enforce a maximum limit on alert routing channels and surface inline form errors."
        code={`<MultiSelect
  label="Escalation Channels (Max 2)"
  options={channelOptions}
  value={channels}
  onValueChange={setChannels}
  maxSelections={2}
  error={channels.length === 0 ? 'Select at least one notification channel.' : undefined}
/>`}
      >
        <div className="w-full max-w-md">
          <MultiSelect
            label="Escalation Channels (Max 2)"
            options={[
              { value: 'slack', label: 'Slack #sec-alerts' },
              { value: 'pagerduty', label: 'PagerDuty On-Call' },
              { value: 'email', label: 'SOC Distribution List' },
              { value: 'jira', label: 'Jira Security Project' },
            ]}
            value={channels}
            onValueChange={setChannels}
            maxSelections={2}
            error={channels.length === 0 ? 'Select at least one notification channel.' : undefined}
          />
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
