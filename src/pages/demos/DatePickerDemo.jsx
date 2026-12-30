import { useMemo, useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { DatePicker, DateRangePicker } from 'invin-uix/ui/date-picker';
import { Label } from 'invin-uix/ui/label';
import { Separator } from 'invin-uix/ui/separator';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Button } from 'invin-uix/ui/button';

export default function DatePickerDemo() {
  const [date, setDate] = useState(null);
  const [range, setRange] = useState({ from: null, to: null });
  const [filterStart, setFilterStart] = useState(null);
  const [filterEnd, setFilterEnd] = useState(null);
  const [appliedFilter, setAppliedFilter] = useState(null);
  const presets = useMemo(() => {
    const today = new Date();
    return [
      { label: 'Last 7 days', range: { from: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7), to: today } },
      { label: 'Last 30 days', range: { from: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30), to: today } },
      { label: 'This month', range: { from: new Date(today.getFullYear(), today.getMonth(), 1), to: today } },
    ];
  }, []);

  return (
    <ComponentPage
      name="Date Picker"
      description="Input trigger + Calendar popover. Single date or range selection. Supports min/max, disabled dates, dropdowns, and custom format. Also includes DateRangePicker for dual-month range selection."
      importCode={`import { DatePicker, DateRangePicker } from 'invin-uix/ui/date-picker';`}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Date Picker Playground"
        description="Experiment with Date Picker configurations."
        controls={[
          { name: 'captionLayout', type: 'select', label: 'Caption Layout', default: 'label', options: [{ value: 'label', label: 'Label' }, { value: 'dropdown', label: 'Dropdown' }] },
        ]}
      >
        {(props) => (
          <div className="space-y-2 w-full max-w-xs">
            <Label>Select date</Label>
            <DatePicker value={date} onChange={setDate} captionLayout={props.captionLayout} toDate={props.captionLayout === 'dropdown' ? new Date() : undefined} />
          </div>
        )}
      </InteractiveDemo>
      <Separator variant="bold" />

      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">DatePicker</p>
        <PropsTable
          props={[
            { name: 'value', type: 'Date | null', default: '—', description: 'Selected date' },
            { name: 'onChange', type: '(date: Date | null) => void', default: '—', description: 'Selection callback' },
            { name: 'placeholder', type: 'string', default: "'Pick a date'", description: 'Placeholder text' },
            { name: 'fromDate', type: 'Date', default: '—', description: 'Earliest selectable' },
            { name: 'toDate', type: 'Date', default: '—', description: 'Latest selectable' },
            { name: 'disabled', type: '(date) => boolean', default: '—', description: 'Disable specific dates' },
            { name: 'captionLayout', type: "'label' | 'dropdown'", default: "'label'", description: 'Month/year nav style' },
            { name: 'formatDate', type: '(date) => string', default: 'locale-aware "MMM d, yyyy"', description: 'Custom display format' },
            { name: 'parseDate', type: '(text: string) => Date | null', default: 'ISO yyyy-MM-dd, then new Date(text)', description: 'Custom typed-text parser' },
            { name: 'locale', type: 'string', default: "'en-US'", description: 'BCP 47 locale for calendar + default format' },
            { name: 'weekStartsOn', type: '0 | 1 | 2 | 3 | 4 | 5 | 6', default: '0', description: 'First day of week in the popover calendar' },
            { name: 'error', type: 'string', default: '—', description: 'Overrides the built-in "invalid date" message' },
            { name: 'fieldDisabled', type: 'boolean', default: 'false', description: 'Disables the whole field (input + button)' },
          ]}
        />
      </div>
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">DateRangePicker</p>
        <PropsTable
          props={[
            { name: 'value', type: '{ from, to }', default: '—', description: 'Selected range' },
            { name: 'onChange', type: '(range) => void', default: '—', description: 'Range callback' },
            { name: 'numberOfMonths', type: 'number', default: '2', description: 'Months shown side-by-side' },
            { name: 'fromPlaceholder', type: 'string', default: "'From'", description: 'Placeholder for the start field' },
            { name: 'toPlaceholder', type: 'string', default: "'To'", description: 'Placeholder for the end field' },
            { name: 'captionLayout', type: "'label' | 'dropdown'", default: "'label'", description: 'Month/year nav style in the popover calendar' },
            { name: 'presets', type: '{ label, range }[]', default: '—', description: 'Quick-select shortcuts shown beside the calendar' },
            { name: 'inlinePresets', type: 'boolean', default: 'false', description: 'Show presets as a pill row below the input instead of inside the popover' },
            { name: 'parseDate', type: '(text: string) => Date | null', default: 'ISO yyyy-MM-dd, then new Date(text)', description: 'Custom typed-text parser' },
            { name: 'locale', type: 'string', default: "'en-US'", description: 'BCP 47 locale for calendar + default format' },
            { name: 'weekStartsOn', type: '0 | 1 | 2 | 3 | 4 | 5 | 6', default: '0', description: 'First day of week in the popover calendar' },
            { name: 'error', type: 'string', default: '—', description: 'Sets aria-invalid on both fields' },
            { name: 'fieldDisabled', type: 'boolean', default: 'false', description: 'Disables both inputs and the calendar trigger' },
          ]}
        />
      </div>

      <Separator variant="bold" />

      {/* ─── Basic ──────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Basic DatePicker"
        description="Click to open calendar. Select a date, auto-closes."
        code={`const [date, setDate] = useState(null);

<DatePicker value={date} onChange={setDate} />`}
      >
        <div className="space-y-2 w-full max-w-xs">
          <Label>Event date</Label>
          <DatePicker value={date} onChange={setDate} />
          {date && <p className="text-[var(--muted-foreground)] text-[var(--muted-foreground)]">Selected: {date.toLocaleDateString()}</p>}
        </div>
      </PlaygroundSection>

      {/* ─── With dropdown ──────────────────────────────────────── */}
      <PlaygroundSection
        title="With month/year dropdown"
        description="captionLayout='dropdown' for quick year navigation — e.g. date of birth."
        code={`<DatePicker
  value={date}
  onChange={setDate}
  captionLayout="dropdown"
  toDate={new Date()}
  placeholder="Date of birth"
/>`}
      >
        <div className="space-y-2 w-full max-w-xs">
          <Label>Date of birth</Label>
          <DatePicker value={date} onChange={setDate} captionLayout="dropdown" toDate={new Date()} placeholder="Date of birth" />
        </div>
      </PlaygroundSection>

      {/* ─── Future only ────────────────────────────────────────── */}
      <PlaygroundSection
        title="Future dates only"
        description="fromDate={new Date()} blocks past dates."
        code={`<DatePicker value={date} onChange={setDate} fromDate={new Date()} placeholder="Select future date" />`}
      >
        <div className="space-y-2 w-full max-w-xs">
          <Label>Deadline</Label>
          <DatePicker value={date} onChange={setDate} fromDate={new Date()} placeholder="Select future date" />
        </div>
      </PlaygroundSection>

      {/* ─── Weekends disabled ──────────────────────────────────── */}
      <PlaygroundSection
        title="Weekends disabled"
        description="Block Saturday and Sunday."
        code={`<DatePicker
  value={date}
  onChange={setDate}
  disabled={(d) => d.getDay() === 0 || d.getDay() === 6}
  placeholder="Weekdays only"
/>`}
      >
        <div className="space-y-2 w-full max-w-xs">
          <Label>Meeting date</Label>
          <DatePicker value={date} onChange={setDate} disabled={(d) => d.getDay() === 0 || d.getDay() === 6} placeholder="Weekdays only" />
        </div>
      </PlaygroundSection>

      {/* ─── Custom format ──────────────────────────────────────── */}
      <PlaygroundSection
        title="Custom format (ISO)"
        description="Override display format with formatDate prop."
        code={`<DatePicker
  value={date}
  onChange={setDate}
  formatDate={(d) => d.toISOString().split('T')[0]}
  placeholder="YYYY-MM-DD"
/>`}
      >
        <div className="space-y-2 w-full max-w-xs">
          <Label>ISO format</Label>
          <DatePicker value={date} onChange={setDate} formatDate={(d) => d.toISOString().split('T')[0]} placeholder="YYYY-MM-DD" />
        </div>
      </PlaygroundSection>

      {/* ─── Typed input & validation ───────────────────────────── */}
      <PlaygroundSection
        title="Typed input & validation"
        description="The field is a real text input — type a date (e.g. 2026-03-05) instead of clicking through the calendar. Invalid or out-of-range text shows an inline error on blur."
        code={`<DatePicker
  value={date}
  onChange={setDate}
  fromDate={new Date(2026, 0, 1)}
  placeholder="Type or pick a date"
/>`}
      >
        <div className="space-y-2 w-full max-w-xs">
          <Label>Start date (2026 onward)</Label>
          <DatePicker value={date} onChange={setDate} fromDate={new Date(2026, 0, 1)} placeholder="Type or pick a date" />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── DateRangePicker ────────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Date Range Picker</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Two months side-by-side for selecting a start and end date.</p>
      </div>

      <PlaygroundSection
        title="Basic range"
        description="Type a date directly in either field, or click the calendar icon — click start date, then end date. Shows 2 months. Auto-closes after both selected."
        code={`const [range, setRange] = useState({ from: null, to: null });

<DateRangePicker
  value={range}
  onChange={setRange}
  fromPlaceholder="Check-in"
  toPlaceholder="Check-out"
/>`}
      >
        <div className="space-y-2 w-full max-w-md">
          <Label>Trip dates</Label>
          <DateRangePicker value={range} onChange={setRange} fromPlaceholder="Check-in" toPlaceholder="Check-out" />
          {range.from && range.to && (
            <p className="text-[var(--muted-foreground)] text-[var(--muted-foreground)]">
              {range.from.toLocaleDateString()} – {range.to.toLocaleDateString()} ({Math.ceil((range.to - range.from) / 86400000)} nights)
            </p>
          )}
        </div>
      </PlaygroundSection>

      {/* ─── Presets ────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Quick-select presets"
        description="presets renders a shortcuts sidebar beside the calendar — common for analytics/report date filters (e.g. 'Last 7 days', 'This month')."
        code={`const presets = [
  { label: 'Last 7 days', range: { from: addDays(new Date(), -7), to: new Date() } },
  { label: 'Last 30 days', range: { from: addDays(new Date(), -30), to: new Date() } },
  { label: 'This month', range: { from: startOfMonth(new Date()), to: new Date() } },
];

<DateRangePicker value={range} onChange={setRange} presets={presets} />`}
      >
        <div className="space-y-2 w-full max-w-md">
          <Label>Report range</Label>
          <DateRangePicker value={range} onChange={setRange} presets={presets} />
        </div>
      </PlaygroundSection>

      {/* ─── Inline presets ─────────────────────────────────────── */}
      <PlaygroundSection
        title="Inline presets"
        description="Set inlinePresets to show the same shortcuts as a row of pill buttons directly below the input instead of inside the popover — keeps common ranges visible without opening the calendar."
        code={`<DateRangePicker
  value={range}
  onChange={setRange}
  presets={presets}
  inlinePresets
/>`}
      >
        <div className="space-y-2 w-full max-w-md">
          <Label>Report range</Label>
          <DateRangePicker value={range} onChange={setRange} presets={presets} inlinePresets />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Use Cases ──────────────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common patterns.</p>
      </div>

      <PlaygroundSection
        title="Booking form"
        description="Check-in/check-out with range picker + submit."
        code={`<DateRangePicker value={range} onChange={setRange} fromDate={new Date()} />
<Button>Book Now</Button>`}
      >
        <Card className="w-full max-w-md">
          <CardContent className="py-4 space-y-3">
            <div className="space-y-1.5">
              <Label>Stay dates</Label>
              <DateRangePicker value={range} onChange={setRange} fromDate={new Date()} />
            </div>
            <Button fullWidth disabled={!range.from || !range.to}>Book Now</Button>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Filter by date"
        description="Date range filter for reports or analytics — pick both dates, then Apply to run the filter."
        code={`const [start, setStart] = useState(null);
const [end, setEnd] = useState(null);
const [appliedFilter, setAppliedFilter] = useState(null);

<div className="flex gap-2 items-end">
  <DatePicker value={start} onChange={setStart} placeholder="From" />
  <DatePicker value={end} onChange={setEnd} placeholder="To" />
  <Button size="sm" disabled={!start || !end} onClick={() => setAppliedFilter({ start, end })}>
    Apply
  </Button>
</div>`}
      >
        <div className="w-full space-y-2">
          <div className="flex flex-wrap gap-2 items-end">
            <div className="space-y-1.5">
              <Label>From</Label>
              <DatePicker value={filterStart} onChange={setFilterStart} placeholder="Start date" />
            </div>
            <div className="space-y-1.5">
              <Label>To</Label>
              <DatePicker value={filterEnd} onChange={setFilterEnd} placeholder="End date" />
            </div>
            <Button
              size="sm"
              disabled={!filterStart || !filterEnd}
              onClick={() => setAppliedFilter({ start: filterStart, end: filterEnd })}
            >
              Apply
            </Button>
          </div>
          <p className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
            {appliedFilter
              ? `Filtering ${appliedFilter.start.toLocaleDateString()} – ${appliedFilter.end.toLocaleDateString()}`
              : 'Pick a start and end date, then click Apply.'}
          </p>
        </div>
      </PlaygroundSection>

    </ComponentPage>
  );
}
