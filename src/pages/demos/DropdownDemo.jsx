import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Button } from 'invin-uix/ui/button';
import { Avatar, AvatarFallback } from 'invin-uix/ui/avatar';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuLabel,
  DropdownMenuGroup, DropdownMenuSub, DropdownMenuSubTrigger,
  DropdownMenuSubContent, DropdownMenuRadioGroup,
} from 'invin-uix/ui/dropdown-menu';
import {
  User, Gear, SignOut, Envelope, Plus, CreditCard,
  Cloud, Users, Keyboard, Smiley, Copy, Scissors,
  Clipboard, PencilSimple, Trash, Archive, ShareNetwork,
  ChatCircle, Calendar, CheckSquare, Gift, Palette, CaretDown
} from 'invin-uix/ui/icons';
import { Separator } from 'invin-uix/ui/separator';

export default function DropdownDemo() {
  const [bookmarks, setBookmarks] = useState(true);
  const [urls, setUrls] = useState(false);
  const [sorting, setSorting] = useState('date');

  return (
    <ComponentPage
      name="Dropdown Menu"
      description="Action menu with icons, keyboard shortcuts, sub-menus, checkbox/radio items, descriptions, and destructive state. Built on Radix — full keyboard nav (Enter/Space to open, arrows to navigate), type-ahead search, portal rendering. Hover shows accent background and text color."
      importCode={`import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
  // Optional: DropdownMenuCheckboxItem, DropdownMenuRadioItem,
  // DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent,
  // DropdownMenuGroup, DropdownMenuRadioGroup
} from 'invin-uix/ui/dropdown-menu';`}
    >

      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Dropdown Menu Playground"
        description="Experiment with dropdown configurations. Click to open."
        controls={[
          {
            name: 'side',
            type: 'select',
            label: 'Side',
            default: 'bottom',
            options: [
              { value: 'top', label: 'Top' },
              { value: 'bottom', label: 'Bottom' },
              { value: 'left', label: 'Left' },
              { value: 'right', label: 'Right' },
            ],
          },
          {
            name: 'align',
            type: 'select',
            label: 'Align',
            default: 'start',
            options: [
              { value: 'start', label: 'Start' },
              { value: 'center', label: 'Center' },
              { value: 'end', label: 'End' },
            ],
          },
        ]}
      >
        {(props) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Open Menu</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side={props.side} align={props.align}>
              <DropdownMenuItem icon={<User weight="bold" style={{ width: 14, height: 14 }} />}>Profile</DropdownMenuItem>
              <DropdownMenuItem icon={<Gear weight="bold" style={{ width: 14, height: 14 }} />}>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<SignOut weight="bold" style={{ width: 14, height: 14 }} />} destructive>Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'icon', type: 'ReactNode', default: '—', description: 'Icon displayed before the item text (on DropdownMenuItem)' },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Badge content (number or text) after the item (on DropdownMenuItem)' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Shows spinner and disables interaction (on DropdownMenuItem)' },
          { name: 'destructive', type: 'boolean', default: 'false', description: 'Red text and hover for destructive actions (on DropdownMenuItem)' },
          { name: 'shortcut', type: 'string', default: '—', description: 'Keyboard shortcut hint, right-aligned (on DropdownMenuItem)' },
          { name: 'description', type: 'string', default: '—', description: 'Helper text below the item label (on DropdownMenuItem)' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction (on DropdownMenuItem)' },
          { name: 'align', type: "'start' | 'center' | 'end'", default: "'start'", description: 'Alignment relative to trigger (on DropdownMenuContent)' },
          { name: 'side', type: "'top' | 'bottom' | 'left' | 'right'", default: "'bottom'", description: 'Side to open on (on DropdownMenuContent)' },
          { name: 'sideOffset', type: 'number', default: '6', description: 'Gap from trigger in px (on DropdownMenuContent)' },
        ]}
      />

      <PlaygroundSection
        title="Basic"
        description="Simple dropdown with text items."
        code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Open Menu</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Settings</DropdownMenuItem>
    <DropdownMenuItem>Help</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Open Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Help</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="Icons, Shortcuts & Groups"
        description="Items with leading icons, keyboard shortcuts, and grouped sections."
        code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">My Account</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Account</DropdownMenuLabel>
    <DropdownMenuGroup>
      <DropdownMenuItem shortcut="⌘P"><User weight="bold" /> Profile</DropdownMenuItem>
      <DropdownMenuItem shortcut="⌘B"><CreditCard weight="bold" /> Billing</DropdownMenuItem>
      <DropdownMenuItem shortcut="⌘S"><Gear weight="bold" /> Settings</DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem destructive><SignOut weight="bold" /> Log out</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">My Account</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent style={{ minWidth: '220px' }}>
            <DropdownMenuLabel>Account</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem shortcut="⌘P"><User weight="bold" style={{ width: 14, height: 14 }} />Profile</DropdownMenuItem>
              <DropdownMenuItem shortcut="⌘B"><CreditCard weight="bold" style={{ width: 14, height: 14 }} />Billing</DropdownMenuItem>
              <DropdownMenuItem shortcut="⌘S"><Gear weight="bold" style={{ width: 14, height: 14 }} />Settings</DropdownMenuItem>
              <DropdownMenuItem shortcut="⌘K"><Keyboard weight="bold" style={{ width: 14, height: 14 }} />Shortcuts</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem><Users weight="bold" style={{ width: 14, height: 14 }} />Team</DropdownMenuItem>
              <DropdownMenuItem><Plus weight="bold" style={{ width: 14, height: 14 }} />New Team</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem><Cloud weight="bold" style={{ width: 14, height: 14 }} />API</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive><SignOut weight="bold" style={{ width: 14, height: 14 }} />Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="With Description"
        description="Items with descriptive text below the label."
        code={`<DropdownMenuItem description="Create a copy of this item">
  <Copy weight="bold" /> Duplicate
</DropdownMenuItem>
<DropdownMenuItem destructive description="This action cannot be undone">
  <Trash weight="bold" /> Delete
</DropdownMenuItem>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Actions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent style={{ minWidth: '240px' }}>
            <DropdownMenuItem description="Create a copy of this item"><Copy weight="bold" style={{ width: 14, height: 14 }} />Duplicate</DropdownMenuItem>
            <DropdownMenuItem description="Share with team members"><ShareNetwork weight="bold" style={{ width: 14, height: 14 }} />Share</DropdownMenuItem>
            <DropdownMenuItem description="Move to archive folder"><Archive weight="bold" style={{ width: 14, height: 14 }} />Archive</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive description="This action cannot be undone"><Trash weight="bold" style={{ width: 14, height: 14 }} />Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="Sub-menu"
        description="Nested menus for hierarchical actions. Note: Portal is built-in — do NOT wrap SubContent in DropdownMenuPortal."
        code={`<DropdownMenuSub>
  <DropdownMenuSubTrigger><Plus weight="bold" /> Invite users</DropdownMenuSubTrigger>
  {/* No Portal needed - built into SubContent */}
  <DropdownMenuSubContent>
    <DropdownMenuItem><Envelope weight="bold" /> Email</DropdownMenuItem>
    <DropdownMenuItem><Smiley weight="bold" /> Slack</DropdownMenuItem>
  </DropdownMenuSubContent>
</DropdownMenuSub>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Options</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem><PencilSimple weight="bold" style={{ width: 14, height: 14 }} />PencilSimple</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><Plus weight="bold" style={{ width: 14, height: 14 }} />Invite users</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem><Envelope weight="bold" style={{ width: 14, height: 14 }} />Email</DropdownMenuItem>
                <DropdownMenuItem><Smiley weight="bold" style={{ width: 14, height: 14 }} />Slack</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem><Plus weight="bold" style={{ width: 14, height: 14 }} />More...</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><ShareNetwork weight="bold" style={{ width: 14, height: 14 }} />Share</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Copy link</DropdownMenuItem>
                <DropdownMenuItem>Twitter</DropdownMenuItem>
                <DropdownMenuItem>LinkedIn</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive><Trash weight="bold" style={{ width: 14, height: 14 }} />Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="Checkbox Items"
        description="Toggle boolean options within the dropdown."
        code={`<DropdownMenuCheckboxItem checked={bookmarks} onCheckedChange={setBookmarks}>
  Bookmarks Bar
</DropdownMenuCheckboxItem>
<DropdownMenuCheckboxItem checked={urls} onCheckedChange={setUrls}>
  Full URLs
</DropdownMenuCheckboxItem>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">View Options</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Show</DropdownMenuLabel>
            <DropdownMenuCheckboxItem checked={bookmarks} onCheckedChange={setBookmarks}>Bookmarks Bar</DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={urls} onCheckedChange={setUrls}>Full URLs</DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Reload</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="text-caption text-muted-foreground">Bookmarks: {bookmarks ? 'on' : 'off'}, URLs: {urls ? 'on' : 'off'}</span>
      </PlaygroundSection>

      <PlaygroundSection
        title="Radio Items"
        description="Single-select radio group within a dropdown."
        code={`<DropdownMenuRadioGroup value={sorting} onValueChange={setSorting}>
  <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
  <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
  <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
</DropdownMenuRadioGroup>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Sort By</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Sort Order</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sorting} onValueChange={setSorting}>
              <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="text-caption text-muted-foreground">Current: {sorting}</span>
      </PlaygroundSection>

      <PlaygroundSection
        title="Disabled Items"
        description="Individual items can be disabled."
        code={`<DropdownMenuItem shortcut="⌘X"><Scissors weight="bold" /> Cut</DropdownMenuItem>
<DropdownMenuItem shortcut="⌘C"><Copy weight="bold" /> Copy</DropdownMenuItem>
<DropdownMenuItem shortcut="⌘V" disabled><Clipboard weight="bold" /> Paste (disabled)</DropdownMenuItem>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Edit</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem shortcut="⌘X"><Scissors weight="bold" style={{ width: 14, height: 14 }} />Cut</DropdownMenuItem>
            <DropdownMenuItem shortcut="⌘C"><Copy weight="bold" style={{ width: 14, height: 14 }} />Copy</DropdownMenuItem>
            <DropdownMenuItem shortcut="⌘V" disabled><Clipboard weight="bold" style={{ width: 14, height: 14 }} />Paste (disabled)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="Placement"
        description="Control which side the menu opens on."
        code={`<DropdownMenuContent side="bottom">...</DropdownMenuContent>
<DropdownMenuContent side="top">...</DropdownMenuContent>
<DropdownMenuContent side="right">...</DropdownMenuContent>
<DropdownMenuContent side="left">...</DropdownMenuContent>`}
      >
        <div className='flex flex-wrap gap-2'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="md">Bottom</Button></DropdownMenuTrigger>
          <DropdownMenuContent side="bottom"><DropdownMenuItem>Item 1</DropdownMenuItem><DropdownMenuItem>Item 2</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="md">Top</Button></DropdownMenuTrigger>
          <DropdownMenuContent side="top"><DropdownMenuItem>Item 1</DropdownMenuItem><DropdownMenuItem>Item 2</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="md">Right</Button></DropdownMenuTrigger>
          <DropdownMenuContent side="right"><DropdownMenuItem>Item 1</DropdownMenuItem><DropdownMenuItem>Item 2</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="md">Left</Button></DropdownMenuTrigger>
          <DropdownMenuContent side="left"><DropdownMenuItem>Item 1</DropdownMenuItem><DropdownMenuItem>Item 2</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Icon prop"
        description="Use the icon prop for consistent icon placement instead of passing icons as children."
        code={`<DropdownMenuItem icon={<User weight="bold" size={14} />}>Profile</DropdownMenuItem>
<DropdownMenuItem icon={<Gear weight="bold" size={14} />} shortcut="⌘,">Settings</DropdownMenuItem>
<DropdownMenuItem icon={<Trash weight="bold" size={14} />} destructive>Delete</DropdownMenuItem>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Icon Prop Demo</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent style={{ minWidth: '180px' }}>
            <DropdownMenuItem icon={<User weight="bold" style={{ width: 14, height: 14 }} />}>Profile</DropdownMenuItem>
            <DropdownMenuItem icon={<Gear weight="bold" style={{ width: 14, height: 14 }} />} shortcut="⌘,">Settings</DropdownMenuItem>
            <DropdownMenuItem icon={<Envelope weight="bold" style={{ width: 14, height: 14 }} />}>Messages</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<Trash weight="bold" style={{ width: 14, height: 14 }} />} destructive>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="Badge prop"
        description="Show notification counts or status indicators on menu items."
        code={`<DropdownMenuItem icon={<Bell weight="bold" />} badge={3}>Notifications</DropdownMenuItem>
<DropdownMenuItem icon={<Envelope weight="bold" />} badge="New">Messages</DropdownMenuItem>
<DropdownMenuItem icon={<Trash weight="bold" />} badge={99} destructive>Trash</DropdownMenuItem>`}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Badge Demo</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent style={{ minWidth: '200px' }}>
            <DropdownMenuItem icon={<Envelope weight="bold" style={{ width: 14, height: 14 }} />} badge={3}>Inbox</DropdownMenuItem>
            <DropdownMenuItem icon={<Users weight="bold" style={{ width: 14, height: 14 }} />} badge="New">Team Updates</DropdownMenuItem>
            <DropdownMenuItem icon={<Archive weight="bold" style={{ width: 14, height: 14 }} />}>Archived</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<Trash weight="bold" style={{ width: 14, height: 14 }} />} badge={12} destructive>Trash</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PlaygroundSection>

      <PlaygroundSection
        title="Loading state"
        description="Show a spinner while an action is in progress. The item is disabled during loading."
        code={`<DropdownMenuItem icon={<Cloud weight="bold" />} loading={syncing}>
  {syncing ? 'Syncing...' : 'Sync Now'}
</DropdownMenuItem>`}
      >
        <LoadingDropdownDemo />
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Use Cases Section ──────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-[var(--foreground)]">Use Cases</h3>
        <p className="text-[var(--muted-foreground)]">Real-world examples showing common dropdown patterns.</p>
      </div>

      <PlaygroundSection
        title="User Profile Dropdown"
        description="Avatar trigger with user info header, navigation items, and logout. Common pattern for app headers."
        code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" className="gap-2 px-2">
      <Avatar size="sm">
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <span>Workspace...</span>
      <CaretDown weight="bold" size={12} />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end" style={{ width: '280px' }}>
    {/* User Header */}
    <div className="flex items-center gap-3 p-3">
      <Avatar size="lg">
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <div>
        <p className="font-semibold">John Doe</p>
        <p className="text-sm text-muted">Admin (Workspace Name)</p>
      </div>
    </div>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon={<User weight="bold" />}>Profile</DropdownMenuItem>
    <DropdownMenuItem icon={<Gear weight="bold" />}>Settings</DropdownMenuItem>
    <DropdownMenuItem icon={<Palette weight="bold" />}>Theme</DropdownMenuItem>
    ...
    <DropdownMenuSeparator />
    <DropdownMenuItem icon={<SignOut weight="bold" />}>Logout</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
      >
        <UserProfileDropdown />
      </PlaygroundSection>
    </ComponentPage>
  );
}

// Loading dropdown demo component
function LoadingDropdownDemo() {
  const [syncing, setSyncing] = useState(false);

  const handleSync = async (e) => {
    e.preventDefault();
    setSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSyncing(false);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Loading Demo</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent style={{ minWidth: '180px' }}>
        <DropdownMenuItem icon={<Cloud weight="bold" style={{ width: 14, height: 14 }} />} loading={syncing} onSelect={handleSync}>
          {syncing ? 'Syncing...' : 'Sync Now'}
        </DropdownMenuItem>
        <DropdownMenuItem icon={<Gear weight="bold" style={{ width: 14, height: 14 }} />}>Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<SignOut weight="bold" style={{ width: 14, height: 14 }} />}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// User Profile Dropdown - Real-world example for app headers
function UserProfileDropdown() {
  return (
    <div className="flex items-center gap-4">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2 px-2 h-10">
            <Avatar size="sm">
              <AvatarFallback style={{ backgroundColor: 'var(--accent)', color: 'var(--primary-foreground)', fontSize: '12px', fontWeight: 600 }}>JD</AvatarFallback>
            </Avatar>
            <span className="text-sm max-w-[120px] truncate">Workspace...</span>
            <CaretDown weight="bold" style={{ width: 12, height: 12, opacity: 0.6 }} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" style={{ width: '280px' }}>
          {/* User Header */}
          <div className="flex items-center gap-3 p-3">
            <Avatar size="lg">
              <AvatarFallback style={{ backgroundColor: 'var(--accent)', color: 'var(--primary-foreground)', fontSize: '16px', fontWeight: 600 }}>JD</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[var(--foreground)]">John Doe</p>
              <p className="text-sm text-[var(--muted-foreground)] truncate">Admin (Workspace Name)</p>
            </div>
          </div>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem icon={<User weight="bold" style={{ width: 16, height: 16 }} />}>Profile</DropdownMenuItem>
          <DropdownMenuItem icon={<Gear weight="bold" style={{ width: 16, height: 16 }} />}>Settings</DropdownMenuItem>
          <DropdownMenuItem icon={<Palette weight="bold" style={{ width: 16, height: 16 }} />}>Theme</DropdownMenuItem>
          <DropdownMenuItem icon={<ChatCircle weight="bold" style={{ width: 16, height: 16 }} />}>Share Your Feedback</DropdownMenuItem>
          <DropdownMenuItem icon={<Calendar weight="bold" style={{ width: 16, height: 16 }} />}>My Calendar</DropdownMenuItem>
          <DropdownMenuItem icon={<CheckSquare weight="bold" style={{ width: 16, height: 16 }} />}>Onboarding Checks</DropdownMenuItem>
          <DropdownMenuItem icon={<Users weight="bold" style={{ width: 16, height: 16 }} />}>Digital Onboarding</DropdownMenuItem>
          <DropdownMenuItem icon={<Gift weight="bold" style={{ width: 16, height: 16 }} />}>My Rewards</DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem icon={<SignOut weight="bold" style={{ width: 16, height: 16 }} />}>Logout</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
