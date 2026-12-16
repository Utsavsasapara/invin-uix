import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SplitButton } from 'invin-uix/ui/split-button';
import { Separator } from 'invin-uix/ui/separator';
import { ShieldCheck, BookmarkSimple, Prohibit, Download, FileCode, FilePdf, Clock } from 'invin-uix/ui/icons';

export default function SplitButtonDemo() {
  const [log, setLog] = useState([]);

  const pushLog = (entry) => setLog((prev) => [entry, ...prev].slice(0, 5));

  return (
    <ComponentPage
      name="Split Button"
      description="A primary action button with an attached caret that opens a menu of related secondary actions. Composes the library's own ButtonGroup + DropdownMenu — reach for it when one action is the common path but a few closely related actions should stay one click away without cluttering a toolbar."
      importCode={`import { SplitButton } from 'invin-uix/ui/split-button';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >

      {/* ─── Interactive Playground ────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Click the primary action or open the caret menu — both are logged below."
        controls={[
          {
            name: 'variant',
            label: 'Variant',
            type: 'select',
            default: 'primary',
            options: [
              { value: 'primary', label: 'Primary' },
              { value: 'secondary', label: 'Secondary' },
              { value: 'outline', label: 'Outline' },
              { value: 'destructive', label: 'Destructive' },
            ],
          },
          {
            name: 'size',
            label: 'Size',
            type: 'select',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
            ],
          },
          { name: 'disabled', label: 'Disabled', type: 'boolean', default: false },
        ]}
      >
        {(props) => (
          <div className="space-y-3 w-full max-w-sm">
            <SplitButton
              variant={props.variant}
              size={props.size}
              disabled={props.disabled}
              onClick={() => pushLog('Primary action: Isolate Host')}
              actions={[
                { key: 'quarantine', label: 'Quarantine & Snapshot', onSelect: () => pushLog('Action: Quarantine & Snapshot') },
                { key: 'watchlist', label: 'Add to Watchlist', onSelect: () => pushLog('Action: Add to Watchlist') },
                { key: 'terminate', label: 'Terminate Sessions', destructive: true, onSelect: () => pushLog('Action: Terminate Sessions') },
              ]}
            >
              Isolate Host
            </SplitButton>

            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/30 p-3 min-h-[96px]">
              <p className="text-[12px] font-medium text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Action log
              </p>
              {log.length === 0 ? (
                <p className="text-caption text-[var(--muted-foreground-faint)]">
                  Click the button or an action to see it logged here.
                </p>
              ) : (
                <ul className="space-y-1">
                  {log.map((entry, i) => (
                    <li key={i} className="text-caption text-[var(--foreground)]">{entry}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Props Tables ───────────────────────────────────────── */}
      <PropsTable
        title="SplitButton Props"
        props={[
          { name: 'children', type: 'ReactNode', default: '—', description: 'Label of the primary (default) action' },
          { name: 'actions', type: 'SplitButtonAction[]', default: '—', description: 'Secondary actions listed in the attached dropdown' },
          { name: 'menuLabel', type: 'string', default: "'More actions'", description: 'Accessible label for the caret trigger that opens the dropdown' },
          { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'destructive-solid' | 'link'", default: "'primary'", description: 'Visual style — shared with Button, applied to both the primary button and the caret trigger' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size preset — the caret trigger size follows automatically (icon-sm / icon)' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables both the primary button and the dropdown trigger' },
          { name: 'onClick', type: '() => void', default: '—', description: 'Fired when the primary (left) button is clicked' },
        ]}
      />

      <PropsTable
        title="SplitButtonAction Fields"
        props={[
          { name: 'key', type: 'string', default: '—', description: 'Unique key for the action, used as the React list key' },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Label shown in the dropdown' },
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Optional icon shown before the label' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable this one action without affecting the others' },
          { name: 'destructive', type: 'boolean', default: 'false', description: 'Style as a dangerous action (red text)' },
          { name: 'onSelect', type: '() => void', default: '—', description: 'Fired when this action is chosen' },
        ]}
      />

      <Separator variant="bold" />

      {/* ─── Real-world Use Cases ───────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common incident response and export patterns.</p>
      </div>

      <PlaygroundSection
        title="Incident Response Actions"
        description="One primary containment action with investigative follow-ups and a destructive action kept one click away, instead of a row of separate buttons."
        code={`import { SplitButton } from 'invin-uix/ui/split-button';
import { ShieldCheck, BookmarkSimple, Prohibit } from 'invin-uix/ui/icons';

<SplitButton
  variant="destructive-solid"
  leftIcon={<ShieldCheck weight="bold" style={{ width: 14, height: 14 }} />}
  onClick={() => isolateHost(hostId)}
  actions={[
    {
      key: 'quarantine',
      label: 'Quarantine & Snapshot',
      icon: <ShieldCheck weight="bold" style={{ width: 14, height: 14 }} />,
      onSelect: () => quarantineAndSnapshot(hostId),
    },
    {
      key: 'watchlist',
      label: 'Add to Watchlist',
      icon: <BookmarkSimple weight="bold" style={{ width: 14, height: 14 }} />,
      onSelect: () => addToWatchlist(hostId),
    },
    {
      key: 'terminate',
      label: 'Terminate Sessions',
      icon: <Prohibit weight="bold" style={{ width: 14, height: 14 }} />,
      destructive: true,
      onSelect: () => terminateSessions(hostId),
    },
  ]}
>
  Isolate Host
</SplitButton>`}
      >
        <SplitButton
          variant="destructive-solid"
          leftIcon={<ShieldCheck weight="bold" style={{ width: 14, height: 14 }} />}
          actions={[
            { key: 'quarantine', label: 'Quarantine & Snapshot', icon: <ShieldCheck weight="bold" style={{ width: 14, height: 14 }} />, onSelect: () => {} },
            { key: 'watchlist', label: 'Add to Watchlist', icon: <BookmarkSimple weight="bold" style={{ width: 14, height: 14 }} />, onSelect: () => {} },
            { key: 'terminate', label: 'Terminate Sessions', icon: <Prohibit weight="bold" style={{ width: 14, height: 14 }} />, destructive: true, onSelect: () => {} },
          ]}
        >
          Isolate Host
        </SplitButton>
      </PlaygroundSection>

      <PlaygroundSection
        title="Report Export"
        description="The most common export format as the primary action, with alternate formats and a plan-gated, disabled option in the menu."
        code={`import { SplitButton } from 'invin-uix/ui/split-button';
import { Download, FileCode, FilePdf, Clock } from 'invin-uix/ui/icons';

<SplitButton
  variant="outline"
  leftIcon={<Download weight="bold" style={{ width: 14, height: 14 }} />}
  onClick={() => exportReport('csv')}
  actions={[
    { key: 'json', label: 'Export as JSON', icon: <FileCode weight="bold" style={{ width: 14, height: 14 }} />, onSelect: () => exportReport('json') },
    { key: 'pdf', label: 'Export as PDF', icon: <FilePdf weight="bold" style={{ width: 14, height: 14 }} />, onSelect: () => exportReport('pdf') },
    { key: 'scheduled', label: 'Scheduled Export', icon: <Clock weight="bold" style={{ width: 14, height: 14 }} />, disabled: true },
  ]}
>
  Export CSV
</SplitButton>`}
      >
        <SplitButton
          variant="outline"
          leftIcon={<Download weight="bold" style={{ width: 14, height: 14 }} />}
          actions={[
            { key: 'json', label: 'Export as JSON', icon: <FileCode weight="bold" style={{ width: 14, height: 14 }} />, onSelect: () => {} },
            { key: 'pdf', label: 'Export as PDF', icon: <FilePdf weight="bold" style={{ width: 14, height: 14 }} />, onSelect: () => {} },
            { key: 'scheduled', label: 'Scheduled Export', icon: <Clock weight="bold" style={{ width: 14, height: 14 }} />, disabled: true },
          ]}
        >
          Export CSV
        </SplitButton>
      </PlaygroundSection>

      <PlaygroundSection
        title="Empty & Disabled States"
        description="With no secondary actions the caret trigger disables itself automatically. Pass disabled on the component to lock the whole control."
        code={`// No secondary actions — caret auto-disables
<SplitButton variant="secondary" actions={[]}>
  No Actions
</SplitButton>

// Entire control disabled
<SplitButton
  disabled
  actions={[{ key: 'a', label: 'Action A' }, { key: 'b', label: 'Action B' }]}
>
  Unavailable
</SplitButton>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <SplitButton variant="secondary" actions={[]}>No Actions</SplitButton>
          <SplitButton disabled actions={[{ key: 'a', label: 'Action A' }, { key: 'b', label: 'Action B' }]}>
            Unavailable
          </SplitButton>
        </div>
      </PlaygroundSection>

    </ComponentPage>
  );
}
