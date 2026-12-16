import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { DateTimePicker, TimePicker } from 'invin-uix/ui/date-time-picker';
import { Label } from 'invin-uix/ui/label';
import { Separator } from 'invin-uix/ui/separator';

export default function DateTimePickerDemo() {
  const [dateTime, setDateTime] = useState(new Date(2026, 11, 14, 14, 30, 0));
  const [time, setTime] = useState('14:30');

  return (
    <ComponentPage
      name="Date Time Picker"
      description="DateTimePicker and standalone TimePicker with 12h/24h formats, optional seconds, minute steps, timezone badge, rollover-safe typed input, and Now / Clear / Done actions."
      importCode={`import { DateTimePicker, TimePicker } from 'invin-uix/ui/date-time-picker';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="DateTimePicker Playground"
        description="Configure clock format, seconds, minute increments, and timezone badge."
        controls={[
          {
            name: 'hourFormat',
            type: 'select',
            label: 'Hour Format',
            default: '24',
            options: [
              { value: '24', label: '24-hour' },
              { value: '12', label: '12-hour (AM/PM)' },
            ],
          },
          { name: 'showSeconds', type: 'boolean', label: 'Show Seconds', default: false },
          { name: 'clearable', type: 'boolean', label: 'Clearable', default: true },
          { name: 'timezoneLabel', type: 'text', label: 'Timezone Label', default: 'UTC' },
        ]}
      >
        {(props) => (
          <div className="space-y-2 w-full max-w-sm">
            <Label>Event timestamp</Label>
            <DateTimePicker
              value={dateTime}
              onChange={setDateTime}
              hourFormat={props.hourFormat}
              showSeconds={props.showSeconds}
              clearable={props.clearable}
              timezoneLabel={props.timezoneLabel || undefined}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">DateTimePicker</p>
        <PropsTable
          props={[
            { name: 'value / defaultValue', type: 'Date | null', default: 'null', description: 'Selected date and time' },
            { name: 'onChange', type: '(date: Date | null) => void', default: '—', description: 'Fired when date or time changes' },
            { name: 'hourFormat', type: "'12' | '24'", default: "'24'", description: '12-hour (AM/PM) or 24-hour clock' },
            { name: 'showSeconds', type: 'boolean', default: 'false', description: 'Include seconds column and formatting' },
            { name: 'minuteStep', type: 'number', default: '1', description: 'Minute list increment (1–30)' },
            { name: 'timezoneLabel', type: 'string', default: '—', description: 'Optional badge inside the input (e.g. UTC)' },
            { name: 'fromDate / toDate', type: 'Date', default: '—', description: 'Earliest and latest selectable dates' },
            { name: 'captionLayout', type: "'label' | 'dropdown'", default: "'label'", description: 'Calendar header navigation style' },
            { name: 'clearable', type: 'boolean', default: 'true', description: 'Show clear button when a value is set' },
            { name: 'fieldDisabled', type: 'boolean', default: 'false', description: 'Disables the input and trigger' },
          ]}
        />
      </div>

      <Separator variant="bold" />

      <PlaygroundSection
        title="12-Hour Format with Seconds & Dropdown Caption"
        description="Ideal for audit windows and maintenance schedules."
        code={`<DateTimePicker hourFormat="12" showSeconds minuteStep={5} captionLayout="dropdown" />`}
      >
        <div className="w-full max-w-sm space-y-2">
          <Label>Maintenance window</Label>
          <DateTimePicker
            defaultValue={new Date(2026, 11, 20, 9, 15, 30)}
            hourFormat="12"
            showSeconds
            minuteStep={5}
            captionLayout="dropdown"
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Standalone TimePicker"
        description="Emits canonical 24-hour 'HH:mm' or 'HH:mm:ss' strings."
        code={`<TimePicker value={time} onChange={setTime} timezoneLabel="UTC" clearable />`}
      >
        <div className="flex flex-wrap gap-6 w-full">
          <div className="w-64 space-y-2">
            <Label>24-hour (UTC)</Label>
            <TimePicker value={time} onChange={setTime} timezoneLabel="UTC" clearable />
          </div>
          <div className="w-64 space-y-2">
            <Label>12-hour (15m step)</Label>
            <TimePicker defaultValue="15:45" hourFormat="12" minuteStep={15} />
          </div>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
