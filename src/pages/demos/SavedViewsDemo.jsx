import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable } from '../../components/PlaygroundSection.jsx';
import { SavedViews } from 'invin-uix/ui/saved-views';
import { Separator } from 'invin-uix/ui/separator';
import { Toaster, toast } from 'invin-uix/ui/toast';

const initialViews = [
  { id: 'default', name: 'All open items', description: 'Default workspace view', isDefault: true },
  { id: 'mine', name: 'Assigned to me', description: 'Filtered by current user', isShared: false },
  { id: 'team', name: 'Team backlog', description: 'Shared with the whole team', isShared: true },
];

export default function SavedViewsDemo() {
  const [views, setViews] = useState(initialViews);
  const [activeViewId, setActiveViewId] = useState('default');
  const [dirty, setDirty] = useState(true);
  const [nextId, setNextId] = useState(1);

  const handleSaveView = (name, options) => {
    const id = `view-${nextId}`;
    setNextId((n) => n + 1);
    setViews((prev) => [...prev, { id, name, description: options?.description }]);
    setActiveViewId(id);
    setDirty(false);
    toast({ title: `Saved view "${name}"`, variant: 'success' });
  };

  const handleRenameView = (id, name) => {
    setViews((prev) => prev.map((v) => (v.id === id ? { ...v, name } : v)));
    toast({ title: 'View renamed', variant: 'info' });
  };

  const handleDeleteView = (id) => {
    setViews((prev) => prev.filter((v) => v.id !== id));
    if (activeViewId === id) setActiveViewId(undefined);
    toast({ title: 'View deleted', variant: 'warning' });
  };

  const handleSetDefaultView = (id) => {
    setViews((prev) => prev.map((v) => ({ ...v, isDefault: v.id === id })));
  };

  return (
    <ComponentPage
      name="Saved Views"
      description="A trigger + popover for managing named filter/view presets: select, save the current filter state as a new view, update or rename an existing one, delete, and mark a default. Use wherever a filter bar, table, or query builder needs to let users save and return to a configuration (e.g. 'My open tickets', 'Last 7 days errors') — reach for this instead of hand-rolling a filter-preset dropdown whenever presets need save/rename/delete/default, not just select."
      importCode={`import { SavedViews } from 'invin-uix/ui/saved-views';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <Toaster position="top-right" />

      <PlaygroundSection
        title="Full Workflow (Select, Save, Rename, Delete, Set Default)"
        description="Wire onSelectView / onSaveView / onRenameView / onDeleteView / onSetDefaultView to a filter bar's state. dirty shows an 'Unsaved changes' badge whenever the live filter state no longer matches the active view. Try it: save with an empty name, save 'Team backlog' again to see the duplicate-name error, or click Delete once to arm the two-step confirm and again to actually delete."
        code={`import { useState } from 'react';
import { SavedViews } from 'invin-uix/ui/saved-views';

const [views, setViews] = useState([
  { id: 'default', name: 'All open items', description: 'Default workspace view', isDefault: true },
  { id: 'mine', name: 'Assigned to me', description: 'Filtered by current user' },
  { id: 'team', name: 'Team backlog', description: 'Shared with the whole team', isShared: true },
]);
const [activeViewId, setActiveViewId] = useState('default');
const [dirty, setDirty] = useState(true);

<SavedViews
  views={views}
  activeViewId={activeViewId}
  onSelectView={(id) => { setActiveViewId(id); setDirty(false); }}
  dirty={dirty}
  onSaveView={(name, options) => {
    const id = \`view-\${Date.now()}\`;
    setViews((prev) => [...prev, { id, name, description: options?.description }]);
    setActiveViewId(id);
    setDirty(false);
  }}
  onRenameView={(id, name) =>
    setViews((prev) => prev.map((v) => (v.id === id ? { ...v, name } : v)))
  }
  onDeleteView={(id) => setViews((prev) => prev.filter((v) => v.id !== id))}
  onSetDefaultView={(id) =>
    setViews((prev) => prev.map((v) => ({ ...v, isDefault: v.id === id })))
  }
/>`}
      >
        <div className="w-full max-w-xs space-y-2">
          <SavedViews
            views={views}
            activeViewId={activeViewId}
            onSelectView={(id) => {
              setActiveViewId(id);
              setDirty(false);
            }}
            dirty={dirty}
            onSaveView={handleSaveView}
            onRenameView={handleRenameView}
            onDeleteView={handleDeleteView}
            onSetDefaultView={handleSetDefaultView}
          />
          <button
            type="button"
            className="text-[length:var(--text-caption)] text-[var(--accent)] underline underline-offset-2"
            onClick={() => setDirty(true)}
          >
            Simulate a filter change (mark dirty)
          </button>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Empty, Loading & Disabled States"
        description="An empty views array shows emptyMessage inside the popover. loading renders a skeleton trigger (e.g. while views are still being fetched). disabled greys out the whole control, e.g. for users without edit permission."
        code={`<SavedViews views={[]} emptyMessage="No saved views yet — save your first one." />
<SavedViews views={views} loading />
<SavedViews views={views} disabled canSave={false} />`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <SavedViews views={[]} emptyMessage="No saved views yet — save your first one." />
          <SavedViews views={views} loading />
          <SavedViews views={views} disabled canSave={false} />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Labels"
        description="Override labels for domain-specific wording — e.g. 'Saved searches' for a log explorer, or 'Report templates' for an analytics tool. Validation copy is overridable too: try saving with an empty name to see the custom error below."
        code={`<SavedViews
  views={views}
  onSaveView={handleSaveView}
  labels={{
    trigger: 'Saved searches',
    listHeading: 'Your searches',
    saveAsNewLabel: 'Save current search',
    emptyNameError: 'Give this search a name first.',
    duplicateNameError: 'A search with that name already exists.',
  }}
/>`}
      >
        <SavedViews
          views={views}
          activeViewId={activeViewId}
          onSelectView={setActiveViewId}
          onSaveView={handleSaveView}
          labels={{
            trigger: 'Saved searches',
            listHeading: 'Your searches',
            saveAsNewLabel: 'Save current search',
            emptyNameError: 'Give this search a name first.',
            duplicateNameError: 'A search with that name already exists.',
          }}
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="SavedViews Props"
        props={[
          { name: 'views', type: 'SavedViewItem[]', default: '—', description: 'Saved view presets', required: true },
          { name: 'activeViewId', type: 'string', default: '—', description: 'Controlled active view id' },
          { name: 'defaultActiveViewId', type: 'string', default: '—', description: 'Uncontrolled initial active view id' },
          { name: 'onSelectView', type: '(id) => void', default: '—', description: 'Called when the user selects a different view' },
          { name: 'onSaveView', type: '(name, options?: { description }) => void', default: '—', description: 'Called when the user saves the current state as a new view' },
          { name: 'onRenameView', type: '(id, name) => void', default: '—', description: 'Called when the user renames an existing view' },
          { name: 'onDeleteView', type: '(id) => void', default: '—', description: 'Called when the user deletes a view, after an inline confirm step' },
          { name: 'onSetDefaultView', type: '(id) => void', default: '—', description: 'Called when the user marks a view as the default' },
          { name: 'dirty', type: 'boolean', default: 'false', description: 'Shows an "Unsaved changes" badge when the live state no longer matches the active view' },
          { name: 'canSave', type: 'boolean', default: 'true', description: 'Whether saving is permitted at all (e.g. a permission gate)' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Show a loading skeleton in place of the trigger' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the whole control' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'No saved views yet.'", description: 'Shown inside the popover when views is empty' },
          { name: 'labels', type: 'SavedViewsLabels', default: '—', description: 'Label overrides for every button, placeholder, and message in the control' },
        ]}
      />

      <PropsTable
        title="SavedViewItem"
        props={[
          { name: 'id', type: 'string', default: '—', description: 'Stable unique identifier', required: true },
          { name: 'name', type: 'string', default: '—', description: 'View name', required: true },
          { name: 'description', type: 'string', default: '—', description: 'Short description shown under the name' },
          { name: 'isDefault', type: 'boolean', default: 'false', description: 'Marks the workspace default view' },
          { name: 'isShared', type: 'boolean', default: 'false', description: 'Marks a view shared with the team (vs. private)' },
          { name: 'meta', type: 'ReactNode', default: '—', description: 'Arbitrary metadata rendered at the trailing edge of the row' },
        ]}
      />
    </ComponentPage>
  );
}
