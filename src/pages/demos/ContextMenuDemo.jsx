import { useState } from 'react';
import { ComponentPage, PlaygroundSection, InteractiveDemo, PropsTable } from '../../components/PlaygroundSection.jsx';
import { 
  ContextMenu, 
  ContextMenuTrigger, 
  ContextMenuContent, 
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuRadioGroup,
  ContextMenuSeparator,
  ContextMenuLabel,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
} from 'invin-uix/ui/context-menu';
import { Separator } from 'invin-uix/ui/separator';
import {
  Scissors, Copy, Clipboard, Trash, PencilSimple, DownloadSimple,
  ShareNetwork, FileText, Folder, Eye, Star, Envelope, Link, Image,
} from 'invin-uix/ui/icons';

// Simple icons for demos
const CutIcon = () => <Scissors weight="bold" style={{ width: 14, height: 14 }} />;

const CopyIcon = () => <Copy weight="bold" style={{ width: 14, height: 14 }} />;

const ClipboardIcon = () => <Clipboard weight="bold" style={{ width: 14, height: 14 }} />;

const TrashIcon = () => <Trash weight="bold" style={{ width: 14, height: 14 }} />;

const EditIcon = () => <PencilSimple weight="bold" style={{ width: 14, height: 14 }} />;

const DownloadIcon = () => <DownloadSimple weight="bold" style={{ width: 14, height: 14 }} />;

const ShareIcon = () => <ShareNetwork weight="bold" style={{ width: 14, height: 14 }} />;

const FileIcon = () => <FileText weight="bold" style={{ width: 14, height: 14 }} />;

const FolderIcon = () => <Folder weight="bold" style={{ width: 14, height: 14 }} />;

const EyeIcon = () => <Eye weight="bold" style={{ width: 14, height: 14 }} />;

const StarIcon = () => <Star weight="bold" style={{ width: 14, height: 14 }} />;

const MailIcon = () => <Envelope weight="bold" style={{ width: 14, height: 14 }} />;

const LinkIcon = () => <Link weight="bold" style={{ width: 14, height: 14 }} />;

export default function ContextMenuDemo() {
  const [showHidden, setShowHidden] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [sortBy, setSortBy] = useState('name');
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = (action) => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1500);
  };

  const contextMenuItemProps = [
    { name: 'icon', type: 'ReactNode', default: '-', description: 'Icon displayed before item text' },
    { name: 'shortcut', type: 'string', default: '-', description: 'Keyboard shortcut hint (right-aligned)' },
    { name: 'description', type: 'string', default: '-', description: 'Description text below the item' },
    { name: 'destructive', type: 'boolean', default: 'false', description: 'Red styling for dangerous actions' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Shows spinner, disables interaction' },
    { name: 'badge', type: 'ReactNode', default: '-', description: 'Badge content after item text' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the menu item' },
    { name: 'onSelect', type: '() => void', default: '-', description: 'Called when item is selected' },
  ];

  const contextMenuCheckboxProps = [
    { name: 'checked', type: 'boolean', default: 'false', description: 'Checked state' },
    { name: 'onCheckedChange', type: '(checked: boolean) => void', default: '-', description: 'Callback when checked changes' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the checkbox item' },
  ];

  const contextMenuRadioProps = [
    { name: 'value', type: 'string', required: true, default: '-', description: 'Value for radio selection' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the radio item' },
  ];

  return (
    <ComponentPage
      name="Context Menu"
      description="A menu that appears on right-click, providing contextual actions. Supports icons, shortcuts, submenus, checkbox/radio items, and destructive actions."
      importCode={`import { 
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem,
  ContextMenuCheckboxItem, ContextMenuRadioItem, ContextMenuRadioGroup,
  ContextMenuSeparator, ContextMenuLabel, ContextMenuSub, 
  ContextMenuSubTrigger, ContextMenuSubContent 
} from 'invin-uix/ui/context-menu';`}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Context Menu Playground"
        description="Right-click in the area below to open the context menu with all features."
        controls={[]}
      >
        {() => (
          <ContextMenu>
            <ContextMenuTrigger>
              <div className="flex items-center justify-center h-40 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none bg-surface/50 hover:bg-surface transition-colors">
                <div className="text-center">
                  <div className="text-lg font-medium mb-1">Right-click here</div>
                  <div className="text-caption text-muted-foreground-faint">Opens full-featured context menu</div>
                </div>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem icon={<CutIcon />} shortcut="⌘X">Cut</ContextMenuItem>
              <ContextMenuItem icon={<CopyIcon />} shortcut="⌘C">Copy</ContextMenuItem>
              <ContextMenuItem icon={<ClipboardIcon />} shortcut="⌘V">Paste</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuSub>
                <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuItem icon={<MailIcon />}>Email</ContextMenuItem>
                  <ContextMenuItem icon={<LinkIcon />}>Copy Link</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<TrashIcon />} destructive shortcut="⌫">Delete</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        )}
      </InteractiveDemo>

      <PropsTable title="ContextMenuItem Props" props={contextMenuItemProps} />
      <PropsTable title="ContextMenuCheckboxItem Props" props={contextMenuCheckboxProps} />
      <PropsTable title="ContextMenuRadioItem Props" props={contextMenuRadioProps} />

      <Separator variant="bold" />

      {/* ─── Icons and Shortcuts ─────────────────────────────── */}
      <PlaygroundSection
        title="Icons and Shortcuts"
        description="Menu items can display icons and keyboard shortcut hints."
        code={`<ContextMenuItem icon={<CutIcon />} shortcut="⌘X">Cut</ContextMenuItem>
<ContextMenuItem icon={<CopyIcon />} shortcut="⌘C">Copy</ContextMenuItem>
<ContextMenuItem icon={<ClipboardIcon />} shortcut="⌘V">Paste</ContextMenuItem>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for icons & shortcuts
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem icon={<CutIcon />} shortcut="⌘X">Cut</ContextMenuItem>
            <ContextMenuItem icon={<CopyIcon />} shortcut="⌘C">Copy</ContextMenuItem>
            <ContextMenuItem icon={<ClipboardIcon />} shortcut="⌘V">Paste</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem icon={<EditIcon />} shortcut="⌘E">Edit</ContextMenuItem>
            <ContextMenuItem icon={<DownloadIcon />} shortcut="⌘D">Download</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Submenus ─────────────────────────────── */}
      <PlaygroundSection
        title="Submenus"
        description="Nested menus for organizing related actions."
        code={`<ContextMenuSub>
  <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
  <ContextMenuSubContent>
    <ContextMenuItem>Email</ContextMenuItem>
    <ContextMenuItem>Slack</ContextMenuItem>
    <ContextMenuItem>Copy Link</ContextMenuItem>
  </ContextMenuSubContent>
</ContextMenuSub>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for submenus
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem icon={<FileIcon />}>New File</ContextMenuItem>
            <ContextMenuSub>
              <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem icon={<MailIcon />}>Email</ContextMenuItem>
                <ContextMenuItem>Slack</ContextMenuItem>
                <ContextMenuItem>Microsoft Teams</ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem icon={<LinkIcon />}>Copy Link</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuSub>
              <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem icon={<FolderIcon />}>Documents</ContextMenuItem>
                <ContextMenuItem icon={<FolderIcon />}>Downloads</ContextMenuItem>
                <ContextMenuItem icon={<FolderIcon />}>Archive</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Checkbox Items ─────────────────────────────── */}
      <PlaygroundSection
        title="Checkbox Items"
        description={`Toggle options within the context menu. Current: Hidden=${showHidden ? 'on' : 'off'}, Preview=${showPreview ? 'on' : 'off'}`}
        code={`<ContextMenuCheckboxItem 
  checked={showHidden} 
  onCheckedChange={setShowHidden}
>
  Show Hidden Files
</ContextMenuCheckboxItem>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for checkbox items (Hidden: {showHidden ? 'ON' : 'OFF'}, Preview: {showPreview ? 'ON' : 'OFF'})
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuLabel>View Options</ContextMenuLabel>
            <ContextMenuCheckboxItem checked={showHidden} onCheckedChange={setShowHidden}>
              Show Hidden Files
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={showPreview} onCheckedChange={setShowPreview}>
              Show Preview Panel
            </ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuCheckboxItem checked disabled>
              Always Show Toolbar (locked)
            </ContextMenuCheckboxItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Radio Groups ─────────────────────────────── */}
      <PlaygroundSection
        title="Radio Groups"
        description={`Single selection within a group. Current sort: "${sortBy}"`}
        code={`<ContextMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
  <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
  <ContextMenuRadioItem value="date">Date Modified</ContextMenuRadioItem>
  <ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
</ContextMenuRadioGroup>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for radio selection (Sort: {sortBy})
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuLabel>Sort By</ContextMenuLabel>
            <ContextMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
              <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
              <ContextMenuRadioItem value="date">Date Modified</ContextMenuRadioItem>
              <ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
              <ContextMenuRadioItem value="type">Type</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Destructive Actions ─────────────────────────────── */}
      <PlaygroundSection
        title="Destructive Actions"
        description="Red styling for dangerous or irreversible actions."
        code={`<ContextMenuItem destructive icon={<TrashIcon />}>
  Delete permanently
</ContextMenuItem>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for destructive actions
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem icon={<EditIcon />}>Edit</ContextMenuItem>
            <ContextMenuItem icon={<CopyIcon />}>Duplicate</ContextMenuItem>
            <ContextMenuItem icon={<StarIcon />}>Add to Favorites</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem destructive icon={<TrashIcon />}>Move to Trash</ContextMenuItem>
            <ContextMenuItem destructive icon={<TrashIcon />} shortcut="⇧⌘⌫">Delete Permanently</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Badges ─────────────────────────────── */}
      <PlaygroundSection
        title="Badges"
        description="Display counts or status indicators on menu items."
        code={`<ContextMenuItem badge="New">New Feature</ContextMenuItem>
<ContextMenuItem badge={5}>Notifications</ContextMenuItem>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for badges
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem badge="New">New Feature</ContextMenuItem>
            <ContextMenuItem badge={5}>Notifications</ContextMenuItem>
            <ContextMenuItem badge="3">Pending Tasks</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem badge="Beta" icon={<StarIcon />}>Premium Feature</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Loading State ─────────────────────────────── */}
      <PlaygroundSection
        title="Loading State"
        description="Show a spinner while an action is processing."
        code={`<ContextMenuItem loading>Saving...</ContextMenuItem>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for loading state (click Save to trigger)
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem loading={isLoading} onSelect={() => handleAction('save')}>
              {isLoading ? 'Saving...' : 'Save'}
            </ContextMenuItem>
            <ContextMenuItem>Save As...</ContextMenuItem>
            <ContextMenuItem disabled>Export (disabled)</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── With Descriptions ─────────────────────────────── */}
      <PlaygroundSection
        title="With Descriptions"
        description="Add helpful descriptions below menu items."
        code={`<ContextMenuItem 
  icon={<DownloadIcon />}
  description="Download file to your computer"
>
  Download
</ContextMenuItem>`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-24 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none">
              Right-click for descriptions
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent style={{ minWidth: '240px' }}>
            <ContextMenuItem icon={<DownloadIcon />} description="Download file to your computer">
              Download
            </ContextMenuItem>
            <ContextMenuItem icon={<ShareIcon />} description="Share with team members">
              Share
            </ContextMenuItem>
            <ContextMenuItem icon={<EyeIcon />} description="Open in preview mode">
              Preview
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── File Browser Example ─────────────────────────────── */}
      <PlaygroundSection
        title="File Browser Example"
        description="Real-world file browser context menu with all features."
        code={`// Complete file browser context menu example`}
      >
        <div className="flex gap-4 flex-wrap">
          {/* File item */}
          <ContextMenu>
            <ContextMenuTrigger>
              <div className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border hover:bg-surface cursor-default select-none w-24">
                <FileIcon />
                <span className="text-caption truncate w-full text-center">report.pdf</span>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem icon={<EyeIcon />}>Open</ContextMenuItem>
              <ContextMenuItem icon={<EyeIcon />}>Open With...</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<CutIcon />} shortcut="⌘X">Cut</ContextMenuItem>
              <ContextMenuItem icon={<CopyIcon />} shortcut="⌘C">Copy</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuSub>
                <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuItem icon={<MailIcon />}>Email</ContextMenuItem>
                  <ContextMenuItem>AirDrop</ContextMenuItem>
                  <ContextMenuItem icon={<LinkIcon />}>Copy Link</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuItem icon={<FolderIcon />}>Documents</ContextMenuItem>
                  <ContextMenuItem icon={<FolderIcon />}>Downloads</ContextMenuItem>
                  <ContextMenuItem icon={<FolderIcon />}>Archive</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<EditIcon />}>Rename</ContextMenuItem>
              <ContextMenuItem icon={<StarIcon />}>Add to Favorites</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<TrashIcon />} destructive>Move to Trash</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>

          {/* Folder item */}
          <ContextMenu>
            <ContextMenuTrigger>
              <div className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border hover:bg-surface cursor-default select-none w-24">
                <FolderIcon />
                <span className="text-caption truncate w-full text-center">Projects</span>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem icon={<EyeIcon />}>Open</ContextMenuItem>
              <ContextMenuItem>Open in New Tab</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<FileIcon />}>New File</ContextMenuItem>
              <ContextMenuItem icon={<FolderIcon />}>New Folder</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<EditIcon />}>Rename</ContextMenuItem>
              <ContextMenuItem icon={<StarIcon />}>Add to Favorites</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<TrashIcon />} destructive>Move to Trash</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>

          {/* Image item */}
          <ContextMenu>
            <ContextMenuTrigger>
              <div className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border hover:bg-surface cursor-default select-none w-24">
                <Image weight="bold" style={{ width: 14, height: 14 }} />
                <span className="text-caption truncate w-full text-center">photo.jpg</span>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem icon={<EyeIcon />}>Preview</ContextMenuItem>
              <ContextMenuItem>Open in Editor</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem>Set as Wallpaper</ContextMenuItem>
              <ContextMenuItem>Rotate Left</ContextMenuItem>
              <ContextMenuItem>Rotate Right</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem icon={<TrashIcon />} destructive>Move to Trash</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Combined Example ─────────────────────────────── */}
      <PlaygroundSection
        title="Combined Features"
        description="A context menu showcasing all features together."
        code={`// All features combined`}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div className="flex items-center justify-center h-32 w-full border-2 border-dashed border-border rounded-lg text-label text-muted-foreground select-none bg-gradient-to-br from-surface to-transparent">
              <div className="text-center">
                <div className="text-lg font-medium mb-1">Complete Context Menu</div>
                <div className="text-caption text-muted-foreground-faint">Right-click to see all features</div>
              </div>
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent style={{ minWidth: '220px' }}>
            <ContextMenuLabel>Actions</ContextMenuLabel>
            <ContextMenuItem icon={<EditIcon />} shortcut="⌘E">Edit</ContextMenuItem>
            <ContextMenuItem icon={<CopyIcon />} shortcut="⌘D" description="Create a copy of this item">
              Duplicate
            </ContextMenuItem>
            <ContextMenuItem icon={<DownloadIcon />} badge="New">Export</ContextMenuItem>
            
            <ContextMenuSeparator />
            
            <ContextMenuLabel>View Options</ContextMenuLabel>
            <ContextMenuCheckboxItem checked={showHidden} onCheckedChange={setShowHidden}>
              Show Hidden
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem checked={showPreview} onCheckedChange={setShowPreview}>
              Preview Panel
            </ContextMenuCheckboxItem>
            
            <ContextMenuSeparator />
            
            <ContextMenuLabel>Sort</ContextMenuLabel>
            <ContextMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
              <ContextMenuRadioItem value="name">By Name</ContextMenuRadioItem>
              <ContextMenuRadioItem value="date">By Date</ContextMenuRadioItem>
              <ContextMenuRadioItem value="size">By Size</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
            
            <ContextMenuSeparator />
            
            <ContextMenuSub>
              <ContextMenuSubTrigger>More Actions</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem icon={<ShareIcon />}>Share</ContextMenuItem>
                <ContextMenuItem icon={<StarIcon />}>Favorite</ContextMenuItem>
                <ContextMenuItem icon={<LinkIcon />}>Copy Link</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
            
            <ContextMenuSeparator />
            
            <ContextMenuItem icon={<TrashIcon />} destructive shortcut="⌫">
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </PlaygroundSection>
    </ComponentPage>
  );
}
