import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import { CommentThread } from 'invin-uix/ui/comment-thread';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';
import { Textarea } from 'invin-uix/ui/textarea';
import { PaperPlaneTilt } from 'invin-uix/ui/icons';

const CURRENT_USER = {
  id: 'u1',
  name: 'Alex Rivera',
  role: 'Owner',
};

const INITIAL_COMMENTS = [
  {
    id: 'c1',
    author: { id: 'u2', name: 'Samira Chen', role: 'Reviewer' },
    content: 'Please attach the latest quarterly access review export before we close R-40.',
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    replies: [
      {
        id: 'c1-r1',
        author: CURRENT_USER,
        content: 'Uploaded to the Evidence Library under E-IAM-01 and linked to this control.',
        createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
      },
    ],
  },
  {
    id: 'c2',
    author: CURRENT_USER,
    content: 'Mitigation plan reviewed with IT security. Target verification is Friday.',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
];

function appendReply(list, parentId, reply) {
  return list.map((item) => {
    if (item.id === parentId) {
      return { ...item, replies: [...(item.replies || []), reply] };
    }
    if (item.replies?.length) {
      return { ...item, replies: appendReply(item.replies, parentId, reply) };
    }
    return item;
  });
}

function editComment(list, id, content) {
  return list.map((item) => {
    if (item.id === id) {
      return { ...item, content, updatedAt: new Date().toISOString() };
    }
    if (item.replies?.length) {
      return { ...item, replies: editComment(item.replies, id, content) };
    }
    return item;
  });
}

function removeComment(list, id) {
  return list
    .filter((item) => item.id !== id)
    .map((item) =>
      item.replies?.length ? { ...item, replies: removeComment(item.replies, id) } : item
    );
}

const MENTION_INITIAL_COMMENTS = [
  {
    id: 'mn1',
    author: { id: 'u3', name: 'Morgan Lee', role: 'Analyst' },
    content: '@samira.chen can you confirm the control owner for R-18 before Friday?',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
];

function MentionComposer({ placeholder, submitLabel, disabled, autoFocus, onSubmit, onCancel }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setBusy(true);
    await onSubmit(trimmed);
    setText('');
    setBusy(false);
  };

  return (
    <div className="flex items-start gap-2">
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        disabled={disabled || busy}
        autoFocus={autoFocus}
        rows={2}
        className="flex-1"
      />
      <div className="flex shrink-0 flex-col gap-1.5">
        <Button type="button" size="sm" loading={busy} disabled={!text.trim() || disabled} onClick={submit}>
          <PaperPlaneTilt size={13} weight="bold" />
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

function renderMentionContent(comment) {
  const parts = comment.content.split(/(@[\w.]+)/g);
  return parts.map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} className="font-[var(--font-weight-semibold)] text-[var(--accent-text)]">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function MentionThreadDemo() {
  const [comments, setComments] = useState(MENTION_INITIAL_COMMENTS);

  const handleSubmit = async (content, parentId) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const next = {
      id: `mn-${Date.now()}`,
      author: { id: 'u1', name: 'Alex Rivera', role: 'Owner' },
      content,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => (parentId ? appendReply(prev, parentId, next) : [...prev, next]));
  };

  return (
    <div className="w-full max-w-2xl">
      <CommentThread
        comments={comments}
        currentUser={{ id: 'u1', name: 'Alex Rivera', role: 'Owner' }}
        onSubmit={handleSubmit}
        maxDepth={1}
        replySortOrder="newest"
        renderContent={renderMentionContent}
        renderComposer={(args) => <MentionComposer {...args} />}
        labels={{ reply: 'Add note', edit: 'Revise', delete: 'Retract', confirmDelete: 'Retract this note?' }}
      />
    </div>
  );
}

export default function CommentThreadDemo() {
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [emptyComments, setEmptyComments] = useState([]);

  const handleEmptySubmit = async (content, parentId) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const next = {
      id: `e-${Date.now()}`,
      author: CURRENT_USER,
      content,
      createdAt: new Date().toISOString(),
    };
    setEmptyComments((prev) => (parentId ? appendReply(prev, parentId, next) : [...prev, next]));
  };

  const handleEmptyEdit = async (id, content) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    setEmptyComments((prev) => editComment(prev, id, content));
  };

  const handleEmptyDelete = async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    setEmptyComments((prev) => removeComment(prev, id));
  };

  const handleSubmit = (simulateError) => async (content, parentId) => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    if (simulateError) {
      throw new Error('Failed to post comment (simulated network error).');
    }
    const next = {
      id: `c-${Date.now()}`,
      author: CURRENT_USER,
      content,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => (parentId ? appendReply(prev, parentId, next) : [...prev, next]));
  };

  const handleEdit = async (id, content) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    setComments((prev) => editComment(prev, id, content));
  };

  const handleDelete = async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    setComments((prev) => removeComment(prev, id));
  };

  return (
    <ComponentPage
      name="Comment Thread"
      description="Flat or nested discussion thread for risk reviews, control audits, cases, and approvals. Reuses Avatar, Timestamp, Badge, Button, and Textarea with async loading locks, error/draft preservation, ownership-gated edit/delete, and Ctrl+Enter / Escape shortcuts."
      importCode={`import { CommentThread } from 'invin-uix/ui/comment-thread';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Post a comment, reply inline, edit or delete your own entries, or toggle Simulate error to verify that rejected async submits preserve the user's draft."
        controls={[
          {
            name: 'sortOrder',
            type: 'select',
            label: 'Sort order',
            default: 'oldest',
            options: [
              { value: 'oldest', label: 'Oldest first' },
              { value: 'newest', label: 'Newest first' },
            ],
          },
          { name: 'allowReplies', type: 'boolean', label: 'Allow replies', default: true },
          { name: 'allowEdit', type: 'boolean', label: 'Allow edit', default: true },
          { name: 'allowDelete', type: 'boolean', label: 'Allow delete', default: true },
          { name: 'confirmDelete', type: 'boolean', label: 'Confirm delete', default: true },
          { name: 'showComposer', type: 'boolean', label: 'Show composer', default: true },
          { name: 'loading', type: 'boolean', label: 'Loading', default: false },
          { name: 'simulateError', type: 'boolean', label: 'Simulate error', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-2xl">
            <CommentThread
              comments={comments}
              currentUser={CURRENT_USER}
              sortOrder={props.sortOrder}
              allowReplies={props.allowReplies}
              allowEdit={props.allowEdit}
              allowDelete={props.allowDelete}
              confirmDelete={props.confirmDelete}
              showComposer={props.showComposer}
              loading={props.loading}
              disabled={props.disabled}
              maxLength={400}
              onSubmit={handleSubmit(props.simulateError)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Empty State"
        description="Displayed automatically when no comments exist yet, keeping the composer available below (or above when sortOrder='newest'). Post a note to see it transition live into a thread."
        code={`import { useState } from 'react';
import { CommentThread } from 'invin-uix/ui/comment-thread';

const currentUser = { id: 'u1', name: 'Alex Rivera', role: 'Owner' };
const [notes, setNotes] = useState([]);

<CommentThread
  comments={notes}
  currentUser={currentUser}
  emptyMessage="No review notes yet. Add the first comment."
  placeholder="Leave an audit note..."
  onSubmit={async (content, parentId) => {
    const next = { id: String(Date.now()), author: currentUser, content, createdAt: new Date().toISOString() };
    setNotes((prev) => (parentId ? appendReply(prev, parentId, next) : [...prev, next]));
  }}
/>`}
      >
        <div className="w-full max-w-2xl space-y-3">
          {emptyComments.length > 0 && (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEmptyComments([])}
              >
                Reset to empty
              </Button>
            </div>
          )}
          <CommentThread
            comments={emptyComments}
            currentUser={CURRENT_USER}
            emptyMessage="No review notes yet. Add the first comment."
            placeholder="Leave an audit note..."
            onSubmit={handleEmptySubmit}
            onEdit={handleEmptyEdit}
            onDelete={handleEmptyDelete}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Read-Only Thread"
        description="Omit onSubmit, onEdit, and onDelete when displaying archived audit discussion history."
        code={`import { CommentThread } from 'invin-uix/ui/comment-thread';

<CommentThread
  comments={comments}
  showComposer={false}
  allowReplies={false}
/>`}
      >
        <div className="w-full max-w-2xl">
          <CommentThread
            comments={INITIAL_COMMENTS}
            showComposer={false}
            allowReplies={false}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Mention Highlighting, Custom Composer & Relabeled Actions"
        description="renderContent lets you highlight @mentions (or any rich markup) without changing the data model. renderComposer fully replaces the built-in textarea/button pair with your own layout while still receiving the same submit/cancel contract. labels relabels Reply/Edit/Delete for domain-specific terminology, maxDepth=1 keeps replies one level deep, and replySortOrder='newest' puts the latest reply first."
        code={`import { useState } from 'react';
import { CommentThread } from 'invin-uix/ui/comment-thread';
import { Textarea } from 'invin-uix/ui/textarea';
import { Button } from 'invin-uix/ui/button';
import { PaperPlaneTilt } from 'invin-uix/ui/icons';

// renderContent highlights @mentions without touching the stored content string.
function renderMentionContent(comment) {
  const parts = comment.content.split(/(@[\\w.]+)/g);
  return parts.map((part, i) =>
    part.startsWith('@') ? <span key={i} className="font-semibold text-[var(--accent-text)]">{part}</span> : <span key={i}>{part}</span>
  );
}

// renderComposer fully replaces the built-in composer. It receives the same
// { placeholder, submitLabel, disabled, autoFocus, onSubmit, onCancel } contract.
function MentionComposer({ placeholder, submitLabel, disabled, autoFocus, onSubmit, onCancel }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!text.trim()) return;
    setBusy(true);
    await onSubmit(text.trim());
    setText('');
    setBusy(false);
  };
  return (
    <div className="flex items-start gap-2">
      <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} disabled={disabled || busy} autoFocus={autoFocus} rows={2} className="flex-1" />
      <Button type="button" size="sm" loading={busy} disabled={!text.trim()} onClick={submit}>
        <PaperPlaneTilt size={13} weight="bold" /> {submitLabel}
      </Button>
      {onCancel && <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>}
    </div>
  );
}

function MentionThreadDemo() {
  const [comments, setComments] = useState([
    { id: 'mn1', author: { id: 'u3', name: 'Morgan Lee', role: 'Analyst' }, content: '@samira.chen can you confirm the control owner for R-18 before Friday?', createdAt: new Date().toISOString() },
  ]);
  const currentUser = { id: 'u1', name: 'Alex Rivera', role: 'Owner' };

  return (
    <CommentThread
      comments={comments}
      currentUser={currentUser}
      maxDepth={1}
      replySortOrder="newest"
      renderContent={renderMentionContent}
      renderComposer={(args) => <MentionComposer {...args} />}
      labels={{ reply: 'Add note', edit: 'Revise', delete: 'Retract', confirmDelete: 'Retract this note?' }}
      onSubmit={async (content, parentId) => {
        const next = { id: String(Date.now()), author: currentUser, content, createdAt: new Date().toISOString() };
        setComments((prev) => parentId ? appendReply(prev, parentId, next) : [...prev, next]);
      }}
    />
  );
}`}
      >
        <MentionThreadDemo />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="CommentThread Props"
        props={[
          { name: 'comments', type: 'CommentItem[]', default: '—', required: true, description: 'Top-level comments (each may include nested replies).' },
          { name: 'currentUser', type: 'CommentAuthor', default: '—', description: 'Active user for composer avatar and default edit/delete ownership checks.' },
          { name: 'onSubmit', type: '(content: string, parentId?: string) => void | Promise<void>', default: '—', description: 'Called for new comments or inline replies. Async promises lock controls and preserve drafts on error.' },
          { name: 'onEdit', type: '(id: string, content: string) => void | Promise<void>', default: '—', description: 'Called when saving an inline edit.' },
          { name: 'onDelete', type: '(id: string) => void | Promise<void>', default: '—', description: 'Called when deleting a comment.' },
          { name: 'showComposer', type: 'boolean', default: 'true', description: 'Show the top-level composer when onSubmit is provided.' },
          { name: 'allowReplies', type: 'boolean', default: 'true', description: 'Enable inline replies up to maxDepth.' },
          { name: 'allowEdit', type: 'boolean', default: 'true', description: 'Globally show/hide Edit even when onEdit is passed.' },
          { name: 'allowDelete', type: 'boolean', default: 'true', description: 'Globally show/hide Delete even when onDelete is passed.' },
          { name: 'confirmDelete', type: 'boolean', default: 'true', description: 'Ask inline confirmation before calling onDelete.' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Show skeleton rows while fetching initial comments.' },
          { name: 'loadingRows', type: 'number', default: '3', description: 'Number of skeleton rows shown while loading is true.' },
          { name: 'onReply', type: '(parentId: string, content: string) => void | Promise<void>', default: '—', description: 'Dedicated reply callback (falls back to onSubmit).' },
          { name: 'replySortOrder', type: "'oldest' | 'newest'", default: "'oldest'", description: 'Sort order for nested replies, independent of the top-level sortOrder.' },
          { name: 'labels', type: 'Partial<CommentThreadLabels>', default: 'English defaults', description: 'Override UI action labels and shortcut hint.' },
          { name: 'renderComposer', type: '(args) => ReactNode', default: '—', description: 'Custom composer slot (e.g. MentionInput).' },
          { name: 'sortOrder', type: "'oldest' | 'newest'", default: "'oldest'", description: 'Sort order for top-level comments (also moves composer to top for newest).' },
          { name: 'maxDepth', type: 'number', default: '3', description: 'Maximum visual reply nesting depth.' },
          { name: 'maxLength', type: 'number', default: '—', description: 'Optional character limit with live counter.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable all interactive actions.' },
          { name: 'renderContent', type: '(comment: CommentItem) => ReactNode', default: '—', description: 'Custom body renderer (e.g. @mention highlights).' },
        ]}
      />
    </ComponentPage>
  );
}
