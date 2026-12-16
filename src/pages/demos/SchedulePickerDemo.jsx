import { useState } from 'react';
import { ComponentPage, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SchedulePicker } from 'invin-uix/ui/schedule-picker';
import { Separator } from 'invin-uix/ui/separator';

export default function SchedulePickerDemo() {
  const [cron, setCron] = useState('0 9 * * 1-5');

  return (
    <ComponentPage
      name="Schedule Picker"
      description="Visual 5-field cron builder for scheduled scans, compliance jobs, and SOAR playbooks with presets, human-readable summaries, and upcoming run previews."
      importCode={`import { SchedulePicker } from 'invin-uix/ui/schedule-picker';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="SchedulePicker Playground"
        description="Switch between Interval, Daily, Weekly, Monthly, and Custom cron expressions."
        controls={[
          { name: 'showPreview', type: 'boolean', label: 'Show next runs', default: true },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-xl">
            <SchedulePicker
              label="Vulnerability Scan Schedule"
              description="Configure recurring collector runs in standard 5-field POSIX cron format."
              timezone="UTC"
              value={cron}
              onValueChange={setCron}
              showPreview={props.showPreview}
              disabled={props.disabled}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'value / defaultValue', type: 'string', default: "'0 9 * * 1-5'", description: 'Controlled / uncontrolled 5-field cron expression' },
          { name: 'onValueChange', type: '(cron: string) => void', default: '—', description: 'Fired whenever schedule controls or custom cron change' },
          { name: 'timezone', type: 'string', default: "'UTC'", description: 'Displayed timezone context badge' },
          { name: 'presets', type: 'SchedulePreset[] | false', default: '4 presets', description: 'Quick preset chips above mode selector' },
          { name: 'showPreview', type: 'boolean', default: 'true', description: 'Displays next matching run timestamps' },
          { name: 'previewCount', type: 'number', default: '3', description: 'Count of preview timestamps computed' },
        ]}
      />
    </ComponentPage>
  );
}
