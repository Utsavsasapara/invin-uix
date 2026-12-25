import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { RepeatableField } from 'invin-uix/ui/repeatable-field';
import { IpInput, isValidIpv4 } from 'invin-uix/ui/ip-input';
import { Input } from 'invin-uix/ui/input';
import { Button } from 'invin-uix/ui/button';
import { Copy } from 'invin-uix/ui/icons';
import { Separator } from 'invin-uix/ui/separator';

export default function RepeatableFieldDemo() {
  const [macs, setMacs] = useState(['AA:BB:CC:DD:EE:FF', '00:1A:2B:3C:4D:5E']);
  const [ips, setIps] = useState(['192.168.1.10', '10.0.0.5']);
  const [dns, setDns] = useState(['1.1.1.1', '8.8.8.8', '9.9.9.9']);
  const [headers, setHeaders] = useState([
    { key: 'X-Tenant-Id', value: 'acme-prod' },
    { key: 'Authorization', value: 'Bearer ••••••••' },
  ]);
  const [optionalTags, setOptionalTags] = useState([]);

  const ipErrors = ips.map((ip) =>
    ip && !isValidIpv4(ip) ? 'Enter a valid IPv4 address (e.g. 192.168.1.10)' : undefined
  );

  return (
    <ComponentPage
      name="Repeatable Field"
      description="Accessible add/remove/reorder field array wrapping default Input controls or any custom library input via renderItem. Maintains stable row keys (safe for stateful inputs like IpInput), enforces min/max bounds, matches Input/IpInput heights, and manages validation errors and focus."
      importCode={`import { RepeatableField } from 'invin-uix/ui/repeatable-field';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Compare button placements ('below', 'header', 'inline'), control sizes, row numbering, and reordering."
        controls={[
          {
            name: 'addButtonPlacement',
            type: 'select',
            label: 'Add button',
            default: 'below',
            options: [
              { value: 'below', label: 'Below list (default)' },
              { value: 'header', label: 'Header row' },
              { value: 'inline', label: 'Inline on last row' },
            ],
          },
          {
            name: 'size',
            type: 'select',
            label: 'Control size',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small (28px)' },
              { value: 'md', label: 'Medium (38px)' },
              { value: 'lg', label: 'Large (44px)' },
            ],
          },
          { name: 'showIndex', type: 'boolean', label: 'Row numbers', default: false },
          { name: 'reorderable', type: 'boolean', label: 'Reorderable', default: false },
          { name: 'required', type: 'boolean', label: 'Required', default: true },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-xl">
            <RepeatableField
              label="MAC Address"
              description="Press Enter in the last row to append another interface address."
              placeholder="e.g. AA:BB:CC:DD:EE:FF"
              values={macs}
              onValuesChange={setMacs}
              addButtonPlacement={props.addButtonPlacement}
              size={props.size}
              showIndex={props.showIndex}
              reorderable={props.reorderable}
              required={props.required}
              disabled={props.disabled}
              minItems={1}
              maxItems={5}
              addLabel="Add MAC address"
              removeLabel="Remove MAC address"
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Control with Live Validation (IpInput)"
        description="Asset onboarding forms often track multiple IPv4 interfaces. RepeatableField keeps stable keys when a middle row is deleted so sibling IpInput states never get mixed up, and matches button height to IpInput (38px)."
        code={`import { RepeatableField } from 'invin-uix/ui/repeatable-field';
import { IpInput, isValidIpv4 } from 'invin-uix/ui/ip-input';

<RepeatableField
  label="IP Address"
  description="Up to 5 static IPv4 addresses assigned to this host."
  values={ips}
  onValuesChange={setIps}
  errors={ips.map((ip) => (ip && !isValidIpv4(ip) ? 'Invalid IPv4' : undefined))}
  minItems={1}
  maxItems={5}
  showIndex
  addLabel="Add IP address"
  renderItem={({ value, id, size, disabled, onChange }) => (
    <IpInput id={id} size={size} value={value} disabled={disabled} onChange={onChange} />
  )}
/>`}
      >
        <div className="w-full max-w-xl">
          <RepeatableField
            label="IP Address"
            description="Up to 5 static IPv4 addresses assigned to this host."
            values={ips}
            onValuesChange={setIps}
            errors={ipErrors}
            minItems={1}
            maxItems={5}
            showIndex
            addLabel="Add IP address"
            removeLabel="Remove IP address"
            renderItem={({ value, id, size, disabled, onChange }) => (
              <IpInput
                id={id}
                size={size}
                value={value}
                disabled={disabled}
                onChange={onChange}
              />
            )}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Composite Multi-Field Rows (Webhook Headers)"
        description="Use RepeatableField with an object array to build key/value editors such as HTTP webhook headers, environment variables, or firewall port rules."
        code={`import { RepeatableField } from 'invin-uix/ui/repeatable-field';
import { Input } from 'invin-uix/ui/input';

<RepeatableField
  label="Custom Headers"
  values={headers}
  onValuesChange={setHeaders}
  emptyValue={() => ({ key: '', value: '' })}
  addButtonPlacement="header"
  addLabel="Add header"
  renderItem={({ value, id, disabled, onChange }) => (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Input
        id={id}
        placeholder="Header name"
        value={value.key}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, key: e.target.value })}
      />
      <Input
        placeholder="Value"
        value={value.value}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, value: e.target.value })}
      />
    </div>
  )}
/>`}
      >
        <div className="w-full max-w-2xl">
          <RepeatableField
            label="Custom Headers"
            description="Sent with every outbound webhook delivery."
            values={headers}
            onValuesChange={setHeaders}
            emptyValue={() => ({ key: '', value: '' })}
            addButtonPlacement="header"
            addLabel="Add header"
            removeLabel="Remove header"
            maxItems={6}
            renderRowActions={({ duplicate, index, disabled }) => (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Duplicate header ${index + 1}`}
                disabled={disabled || headers.length >= 6}
                onClick={duplicate}
                className="h-[38px] w-[38px] shrink-0 p-0 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <Copy size={14} weight="bold" aria-hidden="true" />
              </Button>
            )}
            renderItem={({ value, id, disabled, onChange }) => (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                  id={id}
                  placeholder="Header name"
                  value={value.key}
                  disabled={disabled}
                  onChange={(e) => onChange({ ...value, key: e.target.value })}
                />
                <Input
                  placeholder="Value"
                  value={value.value}
                  disabled={disabled}
                  onChange={(e) => onChange({ ...value, value: e.target.value })}
                />
              </div>
            )}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Priority Ordered List (DNS Failover)"
        description="Enable reorderable and showIndex when row order controls evaluation priority, such as primary/secondary DNS resolvers or escalation rules."
        code={`<RepeatableField
  label="DNS Resolvers"
  values={dns}
  onValuesChange={setDns}
  showIndex
  reorderable
  keepRemoveVisibleAtMin
  minItems={1}
  maxItems={4}
  addLabel="Add resolver"
/>`}
      >
        <div className="w-full max-w-xl">
          <RepeatableField
            label="DNS Resolvers"
            description="Queried in order from top to bottom."
            values={dns}
            onValuesChange={setDns}
            showIndex
            reorderable
            keepRemoveVisibleAtMin
            minItems={1}
            maxItems={4}
            addLabel="Add resolver"
            removeLabel="Remove resolver"
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Optional Empty-Start List"
        description="Set minItems={0} when entries are optional so users start from a clean dashed empty state instead of a blank mandatory input."
        code={`<RepeatableField
  label="Alternate Hostnames"
  values={aliases}
  onValuesChange={setAliases}
  minItems={0}
  emptyMessage="No alternate hostnames configured."
  addLabel="Add alias"
/>`}
      >
        <div className="w-full max-w-xl">
          <RepeatableField
            label="Alternate Hostnames"
            values={optionalTags}
            onValuesChange={setOptionalTags}
            minItems={0}
            maxItems={5}
            placeholder="e.g. app-edge-01.internal"
            emptyMessage="No alternate hostnames configured."
            addLabel="Add alias"
            removeLabel="Remove alias"
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'values / defaultValues', type: 'T[]', default: "['']", description: 'Controlled or uncontrolled array of row values' },
          { name: 'onValuesChange', type: '(next: T[]) => void', default: '—', description: 'Called on add, remove, reorder, or edit' },
          { name: 'label / description', type: 'ReactNode', default: '—', description: 'Section label and helper text shown above the rows' },
          { name: 'required', type: 'boolean', default: 'false', description: 'Shows a required asterisk beside the label' },
          { name: 'placeholder', type: 'string', default: '—', description: 'Placeholder passed to the default Input (ignored when renderItem is set)' },
          { name: 'renderItem', type: '(props) => ReactNode', default: '—', description: 'Custom row renderer receiving value, id, size, error, onChange, onKeyDown, inputRef' },
          { name: 'renderRowActions', type: '(props) => ReactNode', default: '—', description: 'Extra per-row actions beside Remove (e.g. Duplicate), receiving value, index, disabled, duplicate(), remove()' },
          { name: 'emptyValue', type: '() => T', default: "() => ''", description: 'Factory producing the value appended on Add' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Control height preset (28px / 38px / 44px)' },
          { name: 'addButtonPlacement', type: "'below' | 'header' | 'inline'", default: "'below'", description: 'Place Add trigger below list, in header row, or on the last row' },
          { name: 'addLabel / removeLabel', type: 'string', default: "'Add item' / 'Remove item'", description: 'Accessible & visible labels for the Add and Remove controls' },
          { name: 'showIndex', type: 'boolean', default: 'false', description: 'Show monospace #1, #2 row index labels' },
          { name: 'showCount', type: 'boolean', default: 'true when maxItems set', description: 'Display row count (e.g. 2 / 5) beside label' },
          { name: 'reorderable', type: 'boolean', default: 'false', description: 'Show keyboard-accessible Move Up / Move Down buttons' },
          { name: 'keepRemoveVisibleAtMin', type: 'boolean', default: 'false', description: 'Render Remove disabled with tooltip at minItems' },
          { name: 'addOnEnter', type: 'boolean', default: 'true', description: 'Press Enter in last row to append a new row' },
          { name: 'minItems / maxItems', type: 'number', default: '1 / —', description: 'Enforced minimum and maximum row counts' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No entries yet. Click below to add one.'", description: 'Shown when minItems={0} and no rows exist' },
          { name: 'getRowKey', type: '(item: T, index: number) => string', default: '—', description: 'Stable React key extractor for controlled external sorts/deletes/resets' },
          { name: 'errors / error', type: '(string|undefined)[] / string', default: '—', description: 'Per-row and group-level validation error messages' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable all controls' },
        ]}
      />
    </ComponentPage>
  );
}
