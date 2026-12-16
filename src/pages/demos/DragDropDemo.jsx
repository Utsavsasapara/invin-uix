import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { DragDropList, DragDropGrid, DragDropKanban, DragHandle } from 'invin-uix/ui/drag-drop';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';
import { Image, FileText, MusicNote, VideoCamera, FilePdf, FileZip } from 'invin-uix/ui/icons';

// ─── Shared item renderers ───────────────────────────────────────────────────

function TaskRow({ item, dragHandleProps, isDragging }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] p-3 ${isDragging ? 'opacity-50' : ''}`}
    >
      <DragHandle {...dragHandleProps} />
      <span className="flex-1 text-label text-[var(--foreground)]">{item.title}</span>
      {item.priority && (
        <Badge
          variant={item.priority === 'High' ? 'destructive' : item.priority === 'Medium' ? 'warning' : 'secondary'}
          size="sm"
        >
          {item.priority}
        </Badge>
      )}
    </div>
  );
}

function TagChip({ item, isDragging }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--secondary)] px-3 py-1.5 text-label text-[var(--foreground)] cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-50' : ''}`}
    >
      {item.label}
    </span>
  );
}

const FILE_ICONS = { image: Image, doc: FileText, audio: MusicNote, video: VideoCamera, pdf: FilePdf, archive: FileZip };

function FileTile({ item, isDragging }) {
  const Icon = FILE_ICONS[item.type] || FileText;
  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4 cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-50' : ''}`}
    >
      <Icon weight="bold" style={{ width: 28, height: 28, color: 'var(--accent)' }} />
      <span className="text-caption text-[var(--foreground)] text-center truncate w-full">{item.name}</span>
    </div>
  );
}

// ─── Demo data ───────────────────────────────────────────────────────────────

const INITIAL_TASKS = [
  { id: 't1', title: 'Write release notes', priority: 'Medium' },
  { id: 't2', title: 'Review pull request', priority: 'High' },
  { id: 't3', title: 'Deploy to staging', priority: 'Low' },
  { id: 't4', title: 'Update changelog', priority: 'Low' },
];

const INITIAL_TAGS = [
  { id: 'g1', label: 'Frontend' },
  { id: 'g2', label: 'Backend' },
  { id: 'g3', label: 'Design' },
  { id: 'g4', label: 'Urgent' },
  { id: 'g5', label: 'Bug' },
];

const INITIAL_FILES = [
  { id: 'f1', name: 'hero-banner.png', type: 'image' },
  { id: 'f2', name: 'requirements.docx', type: 'doc' },
  { id: 'f3', name: 'demo-track.mp3', type: 'audio' },
  { id: 'f4', name: 'walkthrough.mp4', type: 'video' },
  { id: 'f5', name: 'invoice.pdf', type: 'pdf' },
  { id: 'f6', name: 'assets.zip', type: 'archive' },
];

const INITIAL_COLUMNS = [
  {
    id: 'todo',
    title: 'To do',
    items: [
      { id: 'k1', title: 'Design review', priority: 'Medium' },
      { id: 'k2', title: 'Write test plan', priority: 'Low' },
    ],
  },
  {
    id: 'doing',
    title: 'In progress',
    items: [{ id: 'k3', title: 'API integration', priority: 'High' }],
  },
  {
    id: 'done',
    title: 'Done',
    items: [],
  },
];

export default function DragDropDemo() {
  const [playItems, setPlayItems] = useState(INITIAL_TASKS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [tags, setTags] = useState(INITIAL_TAGS);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [columns, setColumns] = useState(INITIAL_COLUMNS);

  return (
    <ComponentPage
      name="Drag & Drop"
      description="Accessible drag-and-drop for sortable lists, grids, and Kanban boards, built on dnd-kit. Mouse, touch, and keyboard/screen-reader all work out of the box — there is nothing extra to wire up for accessibility."
      badges={[{ label: 'New', variant: 'accent' }]}
      importCode={`import { DragDropList, DragDropGrid, DragDropKanban, DragHandle } from 'invin-uix/ui/drag-drop';`}
    >

      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="List Playground"
        description="Experiment with DragDropList's layout props. Drag an item by its handle, or focus the handle and use the keyboard."
        controls={[
          { name: 'orientation', label: 'Orientation', type: 'select', default: 'vertical', options: [{ value: 'vertical', label: 'Vertical' }, { value: 'horizontal', label: 'Horizontal' }] },
          { name: 'gap', label: 'Gap', type: 'select', default: 'md', options: [{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }] },
          { name: 'handle', label: 'Handle Only', type: 'boolean', default: true },
        ]}
      >
        {(props) => (
          <div className={props.orientation === 'horizontal' ? 'w-full' : 'w-full max-w-md'}>
            <DragDropList
              items={playItems}
              getItemId={(item) => item.id}
              getItemLabel={(item) => item.title}
              onReorder={setPlayItems}
              orientation={props.orientation}
              gap={props.gap}
              handle={props.handle}
              renderItem={(itemProps) => <TaskRow {...itemProps} />}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">DragDropList / DragDropGrid</p>
        <PropsTable
          props={[
            { name: 'items', type: 'T[]', default: '—', description: 'Items to render, in order', required: true },
            { name: 'getItemId', type: '(item: T) => string', default: '—', description: 'Stable unique id for an item', required: true },
            { name: 'getItemLabel', type: '(item: T) => string', default: '—', description: 'Human-readable label — drives the handle\'s aria-label and all screen-reader announcements', required: true },
            { name: 'onReorder', type: '(next, meta) => void', default: '—', description: 'Called with the reordered array after a drag completes', required: true },
            { name: 'renderItem', type: '(props) => ReactNode', default: '—', description: 'Renders one item; receives drag state + handle props', required: true },
            { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'List direction (DragDropList only)' },
            { name: 'columns', type: "2 | 3 | 4 | 5 | 6 | 'auto'", default: "'auto'", description: 'Grid column count (DragDropGrid only)' },
            { name: 'gap', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Space between items' },
            { name: 'handle', type: 'boolean', default: 'true', description: 'Only DragHandle initiates a drag when true' },
            { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables all dragging' },
          ]}
        />
      </div>

      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">DragDropKanban</p>
        <PropsTable
          props={[
            { name: 'columns', type: 'DragDropColumn<T>[]', default: '—', description: 'Columns, each with its own items', required: true },
            { name: 'onColumnsChange', type: '(next, meta) => void', default: '—', description: 'Called with the next columns after a drag (within or across columns) completes', required: true },
            { name: 'renderColumnHeader', type: '(column) => ReactNode', default: "column's title", description: 'Custom column header' },
            { name: 'columnWidth', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Column width' },
          ]}
        />
      </div>

      <Separator />

      {/* ─── Basic List ─────────────────────────────────────────── */}
      <PlaygroundSection
        title="Basic List"
        description="A reorderable task list. Use for any single ordered collection — a to-do list, a priority queue, a playlist."
        code={`import { useState } from 'react';
import { DragDropList, DragHandle } from 'invin-uix/ui/drag-drop';

function TaskRow({ item, dragHandleProps, isDragging }) {
  return (
    <div className={\`flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] p-3 \${isDragging ? 'opacity-50' : ''}\`}>
      <DragHandle {...dragHandleProps} />
      <span className="flex-1">{item.title}</span>
    </div>
  );
}

function TaskList() {
  const [tasks, setTasks] = useState([
    { id: 't1', title: 'Write release notes' },
    { id: 't2', title: 'Review pull request' },
    { id: 't3', title: 'Deploy to staging' },
  ]);

  return (
    <DragDropList
      items={tasks}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.title}
      onReorder={setTasks}
      handle
      renderItem={(props) => <TaskRow {...props} />}
    />
  );
}`}
      >
        <div className="w-full max-w-md">
          <DragDropList
            items={tasks}
            getItemId={(item) => item.id}
            getItemLabel={(item) => item.title}
            onReorder={setTasks}
            handle
            renderItem={(props) => <TaskRow {...props} />}
          />
        </div>
      </PlaygroundSection>

      {/* ─── Whole-item drag ────────────────────────────────────── */}
      <PlaygroundSection
        title="Whole-item drag (handle={false})"
        description="Set handle={false} to make the whole item draggable instead of requiring a dedicated handle — use this only when the item has no other interactive content, like a plain tag chip."
        code={`<DragDropList
  items={tags}
  getItemId={(tag) => tag.id}
  getItemLabel={(tag) => tag.label}
  onReorder={setTags}
  orientation="horizontal"
  handle={false}
  renderItem={({ item, isDragging }) => (
    <span className={\`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--secondary)] px-3 py-1.5 cursor-grab active:cursor-grabbing \${isDragging ? 'opacity-50' : ''}\`}>
      {item.label}
    </span>
  )}
/>`}
      >
        <DragDropList
          items={tags}
          getItemId={(item) => item.id}
          getItemLabel={(item) => item.label}
          onReorder={setTags}
          orientation="horizontal"
          handle={false}
          renderItem={(props) => <TagChip {...props} />}
        />
      </PlaygroundSection>

      {/* ─── Grid ───────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Grid"
        description="Reorder tiles in a grid — a media library, a dashboard widget layout, an icon picker. Arrow keys move by row and column, not just forward/back through the list."
        code={`import { DragDropGrid } from 'invin-uix/ui/drag-drop';

<DragDropGrid
  items={files}
  getItemId={(file) => file.id}
  getItemLabel={(file) => file.name}
  onReorder={setFiles}
  columns={3}
  handle={false}
  renderItem={({ item, isDragging }) => (
    <div className={\`flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4 cursor-grab active:cursor-grabbing \${isDragging ? 'opacity-50' : ''}\`}>
      <FileIcon type={item.type} />
      <span className="truncate w-full text-center">{item.name}</span>
    </div>
  )}
/>`}
      >
        <DragDropGrid
          items={files}
          getItemId={(item) => item.id}
          getItemLabel={(item) => item.name}
          onReorder={setFiles}
          columns={3}
          handle={false}
          renderItem={(props) => <FileTile {...props} />}
        />
      </PlaygroundSection>

      {/* ─── Kanban ─────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Kanban Board"
        description="Drag a card within a column to reorder it, or across columns to move it — including into the empty 'Done' column. Each drag commits once via onColumnsChange."
        code={`import { useState } from 'react';
import { DragDropKanban, DragHandle } from 'invin-uix/ui/drag-drop';

function Board() {
  const [columns, setColumns] = useState([
    { id: 'todo', title: 'To do', items: [{ id: 'k1', title: 'Design review' }] },
    { id: 'doing', title: 'In progress', items: [{ id: 'k2', title: 'API integration' }] },
    { id: 'done', title: 'Done', items: [] },
  ]);

  return (
    <DragDropKanban
      columns={columns}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.title}
      onColumnsChange={setColumns}
      handle
      renderColumnHeader={(column) => (
        <h3 className="text-label font-[600]">{column.title} ({column.items.length})</h3>
      )}
      renderItem={(props) => <TaskRow {...props} />}
    />
  );
}`}
      >
        <DragDropKanban
          columns={columns}
          getItemId={(item) => item.id}
          getItemLabel={(item) => item.title}
          onColumnsChange={setColumns}
          handle
          renderColumnHeader={(column) => (
            <h3 className="text-label font-[600] text-[var(--foreground)]">
              {column.title} <span className="text-[var(--muted-foreground)] font-normal">({column.items.length})</span>
            </h3>
          )}
          renderItem={(props) => <TaskRow {...props} />}
        />
      </PlaygroundSection>

      {/* ─── Accessibility ──────────────────────────────────────── */}
      <PlaygroundSection
        title="Accessibility"
        description="Mouse, touch, and keyboard all drive the same reorder logic — none is a second-class citizen. Try it: Tab to a handle below, press Space to pick up, Arrow keys to move, Space to drop (or Escape to cancel)."
        code={`// getItemLabel is REQUIRED — it drives the handle's aria-label
// ("Reorder Write release notes") and every screen-reader
// announcement during a drag, not just a visual label.

// Keyboard shortcuts (all built in, nothing to wire up):
//   Tab              → focus the next handle
//   Space / Enter    → pick up or drop the focused item
//   Arrow keys       → move the item (Grid: by row AND column)
//   Escape           → cancel, item returns to its start position
//   Ctrl+Left/Right  → (Kanban only) move the item to the adjacent column

// Touch drags only activate from the handle, after a short press-and-hold,
// so the rest of the row keeps scrolling the page normally.

// prefers-reduced-motion is detected automatically — there is no prop for it.`}
      >
        <div className="w-full max-w-md">
          <DragDropList
            items={tasks}
            getItemId={(item) => item.id}
            getItemLabel={(item) => item.title}
            onReorder={setTasks}
            handle
            renderItem={(props) => <TaskRow {...props} />}
          />
        </div>
      </PlaygroundSection>

    </ComponentPage>
  );
}
