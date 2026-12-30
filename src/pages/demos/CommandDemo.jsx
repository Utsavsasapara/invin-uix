import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import {
  Command, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem, CommandSeparator, CommandShortcut, CommandDialog,
} from 'invin-uix/ui/command';
import { Button } from 'invin-uix/ui/button';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Separator } from 'invin-uix/ui/separator';
import { Toaster, toast } from 'invin-uix/ui/toast';
import {
  SquaresFour, Users, Gear, FileText, MagnifyingGlass, Shield,
  Envelope, Calendar, CreditCard, Plus, Moon, SignOut,
} from 'invin-uix/ui/icons';

export default function CommandDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hintDialogOpen, setHintDialogOpen] = useState(false);

  return (
    <ComponentPage
      name="Command Palette"
      description="Searchable command menu with keyboard navigation. Use as an inline command list or as a ⌘K dialog overlay for quick navigation, actions, and search."
      importCode={`import {
  Command, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem, CommandSeparator, CommandShortcut,
  CommandDialog,
} from 'invin-uix/ui/command';`}
    >
      <Toaster position="top-right" />

      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Command Playground"
        description="Try a disabled item (it's skipped by arrow-key navigation) and a custom filter function (prefix-only match instead of the default substring includes)."
        controls={[
          { name: 'disableUsers', type: 'boolean', label: 'Disable "Users" item', default: false },
          { name: 'strictFilter', type: 'boolean', label: 'Prefix-only filter', default: false },
        ]}
      >
        {(props) => (
          <Card className="max-w-sm">
            <CardContent className="p-0">
              <Command
                onValueChange={(v) => toast({ title: `Selected: ${v}` })}
                filter={props.strictFilter ? (value, search) => (value.startsWith(search.toLowerCase()) ? 1 : 0) : undefined}
              >
                <CommandInput placeholder={props.strictFilter ? 'Try "das" (prefix only)...' : 'Search commands...'} />
                <CommandList>
                  <CommandEmpty>No results.</CommandEmpty>
                  <CommandGroup heading="Navigation">
                    <CommandItem value="dashboard"><SquaresFour weight="bold" style={{ width: 14, height: 14 }} /> Dashboard</CommandItem>
                    <CommandItem value="users" disabled={props.disableUsers}><Users weight="bold" style={{ width: 14, height: 14 }} /> Users</CommandItem>
                    <CommandItem value="settings"><Gear weight="bold" style={{ width: 14, height: 14 }} /> Settings</CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </CardContent>
          </Card>
        )}
      </InteractiveDemo>
      <Separator variant="bold" />

      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">Command</p>
        <PropsTable
          props={[
            { name: 'filter', type: '(value, search) => boolean', default: 'includes', description: 'Custom filter function' },
            { name: 'onValueChange', type: '(value) => void', default: '—', description: 'Callback when item is selected' },
          ]}
        />
      </div>
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">CommandDialog</p>
        <PropsTable
          props={[
            { name: 'open', type: 'boolean', default: '—', description: 'Controlled open state' },
            { name: 'onOpenChange', type: '(open) => void', default: '—', description: 'Open/close callback' },
            { name: 'shortcut', type: 'string', default: '—', description: 'Shortcut label in footer' },
            { name: 'footer', type: 'ReactNode', default: '—', description: 'Extra content rendered in its own row below the list (e.g. a result count)' },
          ]}
        />
      </div>
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">CommandInput</p>
        <PropsTable
          props={[
            { name: 'hint', type: 'ReactNode', default: '—', description: 'Short helper text rendered directly below the search input' },
          ]}
        />
      </div>
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">CommandItem</p>
        <PropsTable
          props={[
            { name: 'value', type: 'string', default: '—', description: 'Item value (used for filtering)' },
            { name: 'keywords', type: 'string[]', default: '[]', description: 'Extra search keywords' },
            { name: 'onSelect', type: '(value) => void', default: '—', description: 'Selection callback' },
            { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable item' },
          ]}
        />
      </div>

      <Separator />

      {/* ─── Dialog trigger (⌘K) ──────────────────────────────── */}
      <PlaygroundSection
        title="Command Dialog (⌘K)"
        description="Press ⌘K (or Ctrl+K) anywhere on this page, or click the button below."
      >
        <Button variant="outline" onClick={() => setDialogOpen(true)}>
          <MagnifyingGlass weight="bold" style={{ width: 14, height: 14 }} />
          Search commands...
          <CommandShortcut>⌘K</CommandShortcut>
        </Button>

        <CommandDialog open={dialogOpen} onOpenChange={setDialogOpen} shortcut="⌘K">
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Navigation">
              <CommandItem value="dashboard" onSelect={() => { toast({ title: 'Go to Dashboard' }); setDialogOpen(false); }}>
                <SquaresFour weight="bold" style={{ width: 14, height: 14 }} /> Dashboard
                <CommandShortcut>⌘D</CommandShortcut>
              </CommandItem>
              <CommandItem value="users" onSelect={() => { toast({ title: 'Go to Users' }); setDialogOpen(false); }}>
                <Users weight="bold" style={{ width: 14, height: 14 }} /> Users
                <CommandShortcut>⌘U</CommandShortcut>
              </CommandItem>
              <CommandItem value="settings" onSelect={() => { toast({ title: 'Go to Settings' }); setDialogOpen(false); }}>
                <Gear weight="bold" style={{ width: 14, height: 14 }} /> Settings
                <CommandShortcut>⌘,</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem value="new-document" onSelect={() => { toast({ title: 'New document created' }); setDialogOpen(false); }}>
                <Plus weight="bold" style={{ width: 14, height: 14 }} /> New Document
                <CommandShortcut>⌘N</CommandShortcut>
              </CommandItem>
              <CommandItem value="send-email" onSelect={() => { toast({ title: 'Email composer opened' }); setDialogOpen(false); }}>
                <Envelope weight="bold" style={{ width: 14, height: 14 }} /> Send Email
              </CommandItem>
              <CommandItem value="toggle-theme" onSelect={() => { toast({ title: 'Theme toggled' }); setDialogOpen(false); }}>
                <Moon weight="bold" style={{ width: 14, height: 14 }} /> Toggle Dark Mode
                <CommandShortcut>⌘⇧D</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Account">
              <CommandItem value="billing" onSelect={() => { toast({ title: 'Billing page' }); setDialogOpen(false); }}>
                <CreditCard weight="bold" style={{ width: 14, height: 14 }} /> Billing
              </CommandItem>
              <CommandItem value="logout" onSelect={() => { toast({ title: 'Logged out' }); setDialogOpen(false); }}>
                <SignOut weight="bold" style={{ width: 14, height: 14 }} /> Sign Out
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </PlaygroundSection>

      {/* ─── Inline command list ──────────────────────────────── */}
      <PlaygroundSection
        title="Inline command list"
        description="Command can also be used inline (not in a dialog) — great for sidebar search or embedded pickers."
      >
        <Card className="max-w-sm">
          <CardContent className="p-0">
            <Command onValueChange={(v) => toast({ title: `Selected: ${v}` })}>
              <CommandInput placeholder="Search pages..." />
              <CommandList>
                <CommandEmpty>Nothing found.</CommandEmpty>
                <CommandGroup heading="Pages">
                  <CommandItem value="dashboard">
                    <SquaresFour weight="bold" style={{ width: 14, height: 14 }} /> Dashboard
                  </CommandItem>
                  <CommandItem value="incidents">
                    <Shield weight="bold" style={{ width: 14, height: 14 }} /> Incidents
                  </CommandItem>
                  <CommandItem value="reports">
                    <FileText weight="bold" style={{ width: 14, height: 14 }} /> Reports
                  </CommandItem>
                  <CommandItem value="calendar">
                    <Calendar weight="bold" style={{ width: 14, height: 14 }} /> Calendar
                  </CommandItem>
                  <CommandItem value="team">
                    <Users weight="bold" style={{ width: 14, height: 14 }} /> Team
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </CardContent>
        </Card>
      </PlaygroundSection>

      {/* ─── With keywords ────────────────────────────────────── */}
      <PlaygroundSection
        title="Search with keywords"
        description="Items have hidden keywords — try searching 'security' or 'money'. User Management is disabled and skipped by arrow-key navigation and Enter."
      >
        <Card className="max-w-sm">
          <CardContent className="p-0">
            <Command>
              <CommandInput placeholder="Try 'security' or 'money'..." />
              <CommandList>
                <CommandEmpty>No matches.</CommandEmpty>
                <CommandItem value="shield" keywords={['security', 'protection', 'firewall']}>
                  <Shield weight="bold" style={{ width: 14, height: 14 }} /> Shield Protection
                </CommandItem>
                <CommandItem value="billing" keywords={['money', 'payment', 'invoice', 'subscription']}>
                  <CreditCard weight="bold" style={{ width: 14, height: 14 }} /> Billing & Payments
                </CommandItem>
                <CommandItem value="users" keywords={['team', 'people', 'members', 'staff']} disabled>
                  <Users weight="bold" style={{ width: 14, height: 14 }} /> User Management
                </CommandItem>
              </CommandList>
            </Command>
          </CardContent>
        </Card>
      </PlaygroundSection>

      {/* ─── Hint row & footer slot ───────────────────────────── */}
      <PlaygroundSection
        title="Hint row & footer slot"
        description="Use hint on CommandInput for a short helper line below the search field (e.g. supported search syntax), and footer on CommandDialog for a result count or action row below the list."
        code={`const [open, setOpen] = useState(false);

<CommandDialog open={open} onOpenChange={setOpen} footer={<span>3 results</span>}>
  <CommandInput placeholder="Search..." hint="Tip: prefix with '@' to search by assignee" />
  <CommandList>
    <CommandGroup heading="Pages">
      <CommandItem value="dashboard">Dashboard</CommandItem>
      <CommandItem value="incidents">Incidents</CommandItem>
      <CommandItem value="reports">Reports</CommandItem>
    </CommandGroup>
  </CommandList>
</CommandDialog>`}
      >
        <Button variant="outline" onClick={() => setHintDialogOpen(true)}>
          <MagnifyingGlass weight="bold" style={{ width: 14, height: 14 }} />
          Open with hint + footer
        </Button>

        <CommandDialog open={hintDialogOpen} onOpenChange={setHintDialogOpen} footer={<span>3 results</span>}>
          <CommandInput placeholder="Search..." hint="Tip: prefix with '@' to search by assignee" />
          <CommandList>
            <CommandEmpty>Nothing found.</CommandEmpty>
            <CommandGroup heading="Pages">
              <CommandItem value="dashboard" onSelect={() => { toast({ title: 'Go to Dashboard' }); setHintDialogOpen(false); }}>
                <SquaresFour weight="bold" style={{ width: 14, height: 14 }} /> Dashboard
              </CommandItem>
              <CommandItem value="incidents" onSelect={() => { toast({ title: 'Go to Incidents' }); setHintDialogOpen(false); }}>
                <Shield weight="bold" style={{ width: 14, height: 14 }} /> Incidents
              </CommandItem>
              <CommandItem value="reports" onSelect={() => { toast({ title: 'Go to Reports' }); setHintDialogOpen(false); }}>
                <FileText weight="bold" style={{ width: 14, height: 14 }} /> Reports
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </PlaygroundSection>

    </ComponentPage>
  );
}
