import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { ChatPanel } from 'invin-uix/ui/chat-panel';
import { Alert, AlertDescription } from 'invin-uix/ui/alert';
import { Button } from 'invin-uix/ui/button';
import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { Popover, PopoverContent, PopoverTrigger } from 'invin-uix/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from 'invin-uix/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { StatusBadge } from 'invin-uix/ui/badge';
import { Tooltip } from 'invin-uix/ui/tooltip';
import { ChatCircle, Sparkle, Copy, Check, ThumbsUp, ThumbsDown, Gear, X } from 'invin-uix/ui/icons';

/* ─── Shared helpers ──────────────────────────────────────────────────────── */

let uidCounter = 0;
function uid(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/* ═══════════════════════════════════════════════════════════════════════════
   Use case 1 — Live Copilot Panel: word-by-word streaming, Stop, Clear,
   per-message Copy / Helpful / Not helpful actions, and a rich code-block
   bubble rendered via `renderMessage`.
   ═══════════════════════════════════════════════════════════════════════════ */

const LIVE_INITIAL_MESSAGES = [
  {
    id: 'm1',
    role: 'assistant',
    content: 'Hi! Ask me to summarize workspace activity, explain a metric, or draft a checklist.',
    timestamp: '10:02',
  },
];

const LIVE_SUGGESTIONS = [
  'Summarize weekly activity',
  'How is uptime calculated?',
  'List overdue approvals',
  'Draft release notes',
  'Show webhook retry snippet',
];

const CANNED_REPLIES = {
  'Summarize weekly activity': '42 deploys completed, 99.94% uptime across 6 regions, and 3 pending reviews from Platform Ops.',
  'How is uptime calculated?': 'Uptime = (total minutes - unplanned downtime minutes) / total minutes x 100.',
  'List overdue approvals': 'Two items are overdue: staging DB migration (2d, owner Samira Chen) and billing webhook update (1d, owner Morgan Lee).',
  'Draft release notes': 'Added bulk export, saved filters, and a faster search index. Fixed pagination on the activity feed.',
};

const CODE_PROMPT = 'Show webhook retry snippet';
const CODE_SNIPPET = `fetch(webhookUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
}).catch(() => retryWithBackoff(payload, { attempts: 3 }));`;

function MessageActions({ message, feedback, copied, onCopy, onFeedback }) {
  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => onCopy(message)}
        aria-label={copied ? 'Copied' : 'Copy message'}
        className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
      >
        {copied ? (
          <Check size={12} weight="bold" style={{ color: 'var(--ok)' }} />
        ) : (
          <Copy size={12} weight="bold" />
        )}
      </button>
      <button
        type="button"
        aria-pressed={feedback === 'up'}
        onClick={() => onFeedback(message.id, 'up')}
        aria-label="Helpful"
        className={`inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-sm)] transition-colors ${
          feedback === 'up'
            ? 'bg-[var(--ok)]/10 text-[var(--ok)]'
            : 'text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]'
        }`}
      >
        <ThumbsUp size={12} weight="bold" />
      </button>
      <button
        type="button"
        aria-pressed={feedback === 'down'}
        onClick={() => onFeedback(message.id, 'down')}
        aria-label="Not helpful"
        className={`inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-sm)] transition-colors ${
          feedback === 'down'
            ? 'bg-[var(--error)]/10 text-[var(--error)]'
            : 'text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]'
        }`}
      >
        <ThumbsDown size={12} weight="bold" />
      </button>
      {feedback && (
        <span className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
          Thanks for the feedback
        </span>
      )}
    </span>
  );
}

function CodeBubble({ code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — text stays selectable.
    }
  }, [code]);

  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-1.5">
        <span className="text-[length:var(--text-caption)] uppercase tracking-wide text-[var(--muted-foreground)]">
          javascript
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied' : 'Copy snippet'}
          className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
        >
          {copied ? (
            <Check size={12} weight="bold" style={{ color: 'var(--ok)' }} />
          ) : (
            <Copy size={12} weight="bold" />
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-[length:var(--text-caption)] leading-relaxed text-[var(--foreground)]">
        <code className="font-[family-name:var(--font-mono)]">{code}</code>
      </pre>
    </div>
  );
}

function LiveCopilotPanel() {
  const [messages, setMessages] = useState(LIVE_INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const streamTimerRef = useRef(null);

  const streamReply = useCallback((messageId, fullText) => {
    const words = fullText.split(' ');
    let index = 0;
    streamTimerRef.current = window.setInterval(() => {
      index += 1;
      const partial = words.slice(0, index).join(' ');
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: partial } : m)));
      if (index >= words.length) {
        window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status: 'sent' } : m)));
        setLoading(false);
      }
    }, 55);
  }, []);

  const sendMessage = useCallback(
    (text) => {
      const stamp = formatTime();
      const replyId = uid('a');
      const isCode = text === CODE_PROMPT;
      const fullReply = isCode
        ? 'Sure, here is the retry snippet with exponential backoff.'
        : CANNED_REPLIES[text] ??
          `Here's a draft answer for "${text}". Connect your assistant endpoint to replace this canned response.`;

      setMessages((prev) => [
        ...prev,
        { id: uid('u'), role: 'user', content: text, timestamp: stamp },
        {
          id: replyId,
          role: 'assistant',
          content: '',
          timestamp: stamp,
          status: 'streaming',
          codeSnippet: isCode ? CODE_SNIPPET : undefined,
        },
      ]);
      setLoading(true);
      streamReply(replyId, fullReply);
    },
    [streamReply]
  );

  const stopGenerating = useCallback(() => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setLoading(false);
    // Keep whatever partial text has streamed so far — just finalize the status.
    setMessages((prev) => prev.map((m) => (m.status === 'streaming' ? { ...m, status: 'sent' } : m)));
  }, []);

  const clearConversation = useCallback(() => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setLoading(false);
    setMessages(LIVE_INITIAL_MESSAGES);
    setFeedback({});
    setCopiedId(null);
    setDraft('');
  }, []);

  const handleCopy = useCallback((message) => {
    const text = typeof message.content === 'string' ? message.content : '';
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedId(message.id);
        setTimeout(() => setCopiedId(null), 1500);
      })
      .catch(() => {
        // Clipboard API unavailable — nothing to recover, the text stays visible.
      });
  }, []);

  const handleFeedback = useCallback((id, value) => {
    setFeedback((prev) => ({ ...prev, [id]: prev[id] === value ? undefined : value }));
  }, []);

  // Re-populate the composer instead of auto-sending, so the user can review
  // or edit the suggested prompt before deciding to send it.
  const handleSuggestionClick = useCallback((prompt) => {
    setDraft(prompt);
  }, []);

  const displayMessages = useMemo(
    () =>
      messages.map((m) =>
        m.role === 'assistant' && m.status !== 'streaming'
          ? {
              ...m,
              actions: (
                <MessageActions
                  message={m}
                  feedback={feedback[m.id]}
                  copied={copiedId === m.id}
                  onCopy={handleCopy}
                  onFeedback={handleFeedback}
                />
              ),
            }
          : m
      ),
    [messages, feedback, copiedId, handleCopy, handleFeedback]
  );

  const renderMessage = useCallback((message) => {
    if (message.codeSnippet && message.status !== 'streaming') {
      return (
        <div className="space-y-2">
          {message.content && <p className="m-0">{message.content}</p>}
          <CodeBubble code={message.codeSnippet} />
        </div>
      );
    }
    return message.content;
  }, []);

  return (
    <div className="w-full max-w-md">
      <ChatPanel
        title="Workspace Assistant"
        subtitle="Context-aware help"
        avatar={<Sparkle size={16} weight="bold" />}
        headerVariant="accent"
        messages={displayMessages}
        suggestions={LIVE_SUGGESTIONS}
        inputValue={draft}
        onInputValueChange={setDraft}
        onSuggestionClick={handleSuggestionClick}
        loading={loading}
        onSend={sendMessage}
        onStop={stopGenerating}
        onClear={clearConversation}
        renderMessage={renderMessage}
        showHint
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Use case 2 — Retryable Error Flow: a failed message whose Retry transitions
   through the built-in "Thinking..." generating state before resolving, and
   an errorBanner whose Configure button opens a provider setup Dialog.
   ═══════════════════════════════════════════════════════════════════════════ */

const PROVIDER_LABELS = {
  'cloud-default': 'Cloud (Default Region)',
  'cloud-eu': 'Cloud (EU Region)',
  'self-hosted': 'Self-hosted Endpoint',
};

function RetryableErrorPanel() {
  const [messages, setMessages] = useState([
    { id: 'err-1', role: 'user', content: 'Generate the weekly summary' },
    { id: 'err-2', role: 'assistant', content: 'Request could not be completed.', status: 'error', error: 'Service unavailable' },
  ]);
  const [loading, setLoading] = useState(false);
  const [providerConfigured, setProviderConfigured] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [provider, setProvider] = useState('');
  const [apiKey, setApiKey] = useState('');
  const retryTimerRef = useRef(null);

  const handleRetry = useCallback((message) => {
    setLoading(true);
    setMessages((prev) =>
      prev.map((m) => (m.id === message.id ? { ...m, content: '', status: undefined, error: undefined } : m))
    );
    retryTimerRef.current = window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === message.id
            ? {
                ...m,
                status: 'sent',
                content: 'Retried successfully - 38 deploys completed and uptime is back to 99.98% across all regions.',
              }
            : m
        )
      );
      setLoading(false);
    }, 1400);
  }, []);

  const handleSaveProvider = useCallback(() => {
    setProviderConfigured(true);
    setConfigOpen(false);
  }, []);

  return (
    <div className="w-full max-w-md space-y-2">
      {providerConfigured && (
        <StatusBadge status="ok" text={`Connected via ${PROVIDER_LABELS[provider]}`} />
      )}

      <ChatPanel
        title="Unconfigured Provider State"
        subtitle="Setup required"
        avatar={<ChatCircle size={15} weight="bold" />}
        messages={messages}
        loading={loading}
        onRetry={handleRetry}
        disabled={!providerConfigured}
        errorBanner={
          !providerConfigured && (
            <Alert variant="destructive">
              <AlertDescription className="m-0 flex items-center justify-between gap-2">
                <span>No provider configured.</span>
                <Button size="sm" variant="outline" onClick={() => setConfigOpen(true)}>
                  <Gear size={12} weight="bold" />
                  Configure
                </Button>
              </AlertDescription>
            </Alert>
          )
        }
      />

      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Configure assistant provider</DialogTitle>
            <DialogDescription>
              Pick a provider and paste its API key. This demo keeps both in local component state only.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="chat-provider-select"
                className="text-[length:var(--text-caption)] font-[var(--font-weight-medium)] text-[var(--foreground)]"
              >
                Provider
              </label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger id="chat-provider-select" className="w-full">
                  <SelectValue placeholder="Select a provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cloud-default">Cloud (Default Region)</SelectItem>
                  <SelectItem value="cloud-eu">Cloud (EU Region)</SelectItem>
                  <SelectItem value="self-hosted">Self-hosted Endpoint</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <SecretInput
              label="API key"
              placeholder="sk_live_..."
              value={apiKey}
              onValueChange={setApiKey}
              hint="Paste the key issued by your provider."
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!provider || !apiKey.trim()} onClick={handleSaveProvider}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Use case 3 — Docked FloatingActionButton + Popover: a compact "support desk
   assistant" pattern, open state shared between the FAB icon and the Popover
   so they never desync.
   ═══════════════════════════════════════════════════════════════════════════ */

const DESK_INITIAL_MESSAGES = [
  {
    id: 'd1',
    role: 'assistant',
    content: "Hi, I'm the support desk assistant. How can I help?",
    timestamp: '09:58',
  },
];

const DESK_SUGGESTIONS = ['Check platform status', 'Reset my password'];

const DESK_REPLIES = {
  'Check platform status': 'All systems operational. Last incident resolved 6 days ago.',
  'Reset my password': 'A reset link was sent to the email on file for your account.',
};

function SupportDeskLauncher() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(DESK_INITIAL_MESSAGES);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  const sendMessage = useCallback((text) => {
    const stamp = formatTime();
    setMessages((prev) => [...prev, { id: uid('du'), role: 'user', content: text, timestamp: stamp }]);
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: uid('da'),
          role: 'assistant',
          content: DESK_REPLIES[text] ?? `Thanks - a teammate will confirm "${text}" shortly.`,
          timestamp: stamp,
        },
      ]);
      setLoading(false);
    }, 700);
  }, []);

  const stopGenerating = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setLoading(false);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FloatingActionButton
          position="static"
          icon={open ? <X size={20} weight="bold" /> : <ChatCircle size={20} weight="bold" />}
          aria-label={open ? 'Close support desk assistant' : 'Open support desk assistant'}
          tooltip={open ? 'Close assistant' : 'Need help?'}
        />
      </PopoverTrigger>
      <PopoverContent align="end" side="top" sideOffset={12} className="w-[320px] border-0 bg-transparent p-0 shadow-none">
        <ChatPanel
          title="Support Desk"
          subtitle="Usually replies in a few seconds"
          avatar={<ChatCircle size={15} weight="bold" />}
          messages={messages}
          suggestions={DESK_SUGGESTIONS}
          loading={loading}
          onSend={sendMessage}
          onStop={stopGenerating}
          onClose={() => setOpen(false)}
          maxBodyHeight={240}
          showHint
        />
      </PopoverContent>
    </Popover>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Use case 4 — Escape Hatches: headerActions, emptyState, footerExtra,
   maxLength counter, hideHeader (chromeless embedding), alwaysShowSuggestions,
   and labels overrides, all toggled live.
   ═══════════════════════════════════════════════════════════════════════════ */

function CustomizationLab() {
  const [hideHeader, setHideHeader] = useState(false);
  const [alwaysShowSuggestions, setAlwaysShowSuggestions] = useState(true);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');

  const sendMessage = useCallback((text) => {
    setMessages((prev) => [...prev, { id: uid('cu'), role: 'user', content: text, timestamp: formatTime() }]);
  }, []);

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setHideHeader((v) => !v)}>
          {hideHeader ? 'Show header' : 'Hide header'}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => setAlwaysShowSuggestions((v) => !v)}>
          {alwaysShowSuggestions ? 'Suggestions: always on' : 'Suggestions: empty only'}
        </Button>
        {messages.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setMessages([])}>
            Reset to empty state
          </Button>
        )}
      </div>
      <ChatPanel
        title="Embedded Assistant"
        hideHeader={hideHeader}
        headerActions={
          <Tooltip title="Assistant settings">
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="Assistant settings">
              <Gear size={14} weight="bold" />
            </Button>
          </Tooltip>
        }
        messages={messages}
        emptyState={
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <Sparkle size={20} weight="bold" className="text-[var(--accent-text)]" />
            <p className="m-0 text-[length:var(--text-sm)] text-[var(--foreground)]">
              Custom empty state rendered via <code className="font-[family-name:var(--font-mono)]">emptyState</code>
            </p>
          </div>
        }
        suggestions={['Draft a status update', 'Summarize this thread']}
        alwaysShowSuggestions={alwaysShowSuggestions}
        inputValue={draft}
        onInputValueChange={setDraft}
        onSend={sendMessage}
        maxLength={160}
        footerExtra={
          <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">Model: workspace-default</span>
        }
        labels={{ placeholder: 'Ask the embedded assistant…', send: 'Submit' }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Page
   ═══════════════════════════════════════════════════════════════════════════ */

export default function ChatPanelDemo() {
  return (
    <ComponentPage
      name="Chat Panel"
      description="Reusable inline or popover chat surface for assistants, support desks, and contextual copilots. Includes header controls, streaming/stop state, retryable errors, suggested prompt chips, custom message rendering, and an Enter/Shift+Enter composer."
      importCode={`import { ChatPanel } from 'invin-uix/ui/chat-panel';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Live Copilot Panel (streaming, stop, actions)"
        description="Replies stream in word-by-word. Stop halts the stream and keeps the partial text. Each assistant reply gets Copy and Helpful / Not helpful actions via message.actions, and the 'Show webhook retry snippet' suggestion renders a copyable code block via renderMessage. Clear empties the conversation back to the suggestion chips, which re-populate the composer instead of auto-sending."
        code={`import { useCallback, useMemo, useRef, useState } from 'react';
import { ChatPanel } from 'invin-uix/ui/chat-panel';
import { Copy, Check, ThumbsUp, ThumbsDown } from 'invin-uix/ui/icons';

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    role: 'assistant',
    content: 'Hi! Ask me to summarize workspace activity, explain a metric, or draft a checklist.',
    timestamp: '10:02',
  },
];

const SUGGESTIONS = [
  'Summarize weekly activity',
  'How is uptime calculated?',
  'List overdue approvals',
  'Draft release notes',
  'Show webhook retry snippet',
];

const CANNED_REPLIES = {
  'Summarize weekly activity': '42 deploys completed, 99.94% uptime across 6 regions, and 3 pending reviews.',
  'How is uptime calculated?': 'Uptime = (total minutes - unplanned downtime minutes) / total minutes x 100.',
  'List overdue approvals': 'Two items are overdue: staging DB migration (2d) and billing webhook update (1d).',
  'Draft release notes': 'Added bulk export, saved filters, and a faster search index.',
};

const CODE_PROMPT = 'Show webhook retry snippet';
const CODE_SNIPPET = \`fetch(webhookUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
}).catch(() => retryWithBackoff(payload, { attempts: 3 }));\`;

// Renders Copy + Helpful / Not helpful under each finished assistant bubble.
function MessageActions({ message, feedback, copied, onCopy, onFeedback }) {
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" onClick={() => onCopy(message)} aria-label="Copy message">
        {copied ? <Check size={12} weight="bold" /> : <Copy size={12} weight="bold" />}
      </button>
      <button type="button" aria-pressed={feedback === 'up'} onClick={() => onFeedback(message.id, 'up')} aria-label="Helpful">
        <ThumbsUp size={12} weight="bold" />
      </button>
      <button type="button" aria-pressed={feedback === 'down'} onClick={() => onFeedback(message.id, 'down')} aria-label="Not helpful">
        <ThumbsDown size={12} weight="bold" />
      </button>
    </span>
  );
}

function LiveCopilotPanel() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const streamTimerRef = useRef(null);

  // Appends one more word to the streaming message every 55ms.
  const streamReply = useCallback((messageId, fullText) => {
    const words = fullText.split(' ');
    let index = 0;
    streamTimerRef.current = window.setInterval(() => {
      index += 1;
      const partial = words.slice(0, index).join(' ');
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: partial } : m)));
      if (index >= words.length) {
        window.clearInterval(streamTimerRef.current);
        setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status: 'sent' } : m)));
        setLoading(false);
      }
    }, 55);
  }, []);

  const sendMessage = useCallback((text) => {
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const replyId = \`a-\${Date.now()}\`;
    const isCode = text === CODE_PROMPT;
    const fullReply = isCode
      ? 'Sure, here is the retry snippet with exponential backoff.'
      : CANNED_REPLIES[text] ?? \`Here's a draft answer for "\${text}".\`;

    setMessages((prev) => [
      ...prev,
      { id: \`u-\${Date.now()}\`, role: 'user', content: text, timestamp: stamp },
      // IMPORTANT: codeSnippet is read by renderMessage below to show a code bubble
      { id: replyId, role: 'assistant', content: '', timestamp: stamp, status: 'streaming', codeSnippet: isCode ? CODE_SNIPPET : undefined },
    ]);
    setLoading(true);
    streamReply(replyId, fullReply);
  }, [streamReply]);

  // Stop keeps whatever has streamed so far — only the status flips to 'sent'.
  const stopGenerating = useCallback(() => {
    if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    setLoading(false);
    setMessages((prev) => prev.map((m) => (m.status === 'streaming' ? { ...m, status: 'sent' } : m)));
  }, []);

  const clearConversation = useCallback(() => {
    if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    setLoading(false);
    setMessages(INITIAL_MESSAGES);
    setFeedback({});
    setCopiedId(null);
    setDraft('');
  }, []);

  const handleCopy = useCallback((message) => {
    navigator.clipboard.writeText(String(message.content)).then(() => {
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  }, []);

  const handleFeedback = useCallback((id, value) => {
    setFeedback((prev) => ({ ...prev, [id]: prev[id] === value ? undefined : value }));
  }, []);

  // Suggestion chips re-populate the composer instead of auto-sending.
  const handleSuggestionClick = useCallback((prompt) => setDraft(prompt), []);

  // message.actions is injected per-message so Copy / feedback state stays live.
  const displayMessages = useMemo(
    () =>
      messages.map((m) =>
        m.role === 'assistant' && m.status !== 'streaming'
          ? { ...m, actions: (
              <MessageActions message={m} feedback={feedback[m.id]} copied={copiedId === m.id} onCopy={handleCopy} onFeedback={handleFeedback} />
            ) }
          : m
      ),
    [messages, feedback, copiedId, handleCopy, handleFeedback]
  );

  // renderMessage swaps in a copyable <pre><code> bubble for the code reply.
  const renderMessage = useCallback((message) => {
    if (message.codeSnippet && message.status !== 'streaming') {
      return (
        <div className="space-y-2">
          {message.content && <p className="m-0">{message.content}</p>}
          <pre className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 text-[length:var(--text-caption)]">
            <code>{message.codeSnippet}</code>
          </pre>
        </div>
      );
    }
    return message.content;
  }, []);

  return (
    <ChatPanel
      title="Workspace Assistant"
      subtitle="Context-aware help"
      avatar={<Sparkle size={16} weight="bold" />}
      headerVariant="accent"
      messages={displayMessages}
      suggestions={SUGGESTIONS}
      inputValue={draft}
      onInputValueChange={setDraft}
      onSuggestionClick={handleSuggestionClick}
      loading={loading}
      onSend={sendMessage}
      onStop={stopGenerating}
      onClear={clearConversation}
      renderMessage={renderMessage}
      showHint
    />
  );
}`}
      >
        <LiveCopilotPanel />
      </PlaygroundSection>

      <PlaygroundSection
        title="Retryable Error Flow + Provider Setup Dialog"
        description="A failed assistant reply shows its error and a Retry action. Retry clears the error, shows the built-in 'Thinking...' generating state, then resolves to a real reply. The errorBanner's Configure button opens a Dialog with a Select for the provider and a SecretInput for its API key; Save clears the banner and unlocks the composer."
        code={`import { useCallback, useRef, useState } from 'react';
import { ChatPanel } from 'invin-uix/ui/chat-panel';
import { Alert, AlertDescription } from 'invin-uix/ui/alert';
import { Button } from 'invin-uix/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from 'invin-uix/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { StatusBadge } from 'invin-uix/ui/badge';
import { Gear } from 'invin-uix/ui/icons';

const PROVIDER_LABELS = {
  'cloud-default': 'Cloud (Default Region)',
  'cloud-eu': 'Cloud (EU Region)',
  'self-hosted': 'Self-hosted Endpoint',
};

function RetryableErrorPanel() {
  const [messages, setMessages] = useState([
    { id: 'err-1', role: 'user', content: 'Generate the weekly summary' },
    { id: 'err-2', role: 'assistant', content: 'Request could not be completed.', status: 'error', error: 'Service unavailable' },
  ]);
  const [loading, setLoading] = useState(false);
  const [providerConfigured, setProviderConfigured] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [provider, setProvider] = useState('');
  const [apiKey, setApiKey] = useState('');
  const retryTimerRef = useRef(null);

  // onRetry receives the failed ChatMessage. Clear its error, show the
  // "Thinking..." indicator via loading, then resolve with a real reply.
  const handleRetry = useCallback((message) => {
    setLoading(true);
    setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, content: '', status: undefined, error: undefined } : m)));
    retryTimerRef.current = window.setTimeout(() => {
      setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, status: 'sent', content: 'Retried successfully.' } : m)));
      setLoading(false);
    }, 1400);
  }, []);

  return (
    <>
      {providerConfigured && <StatusBadge status="ok" text={\`Connected via \${PROVIDER_LABELS[provider]}\`} />}

      <ChatPanel
        title="Unconfigured Provider State"
        subtitle="Setup required"
        messages={messages}
        loading={loading}
        onRetry={handleRetry}
        disabled={!providerConfigured}
        errorBanner={
          !providerConfigured && (
            <Alert variant="destructive">
              <AlertDescription className="m-0 flex items-center justify-between gap-2">
                <span>No provider configured.</span>
                <Button size="sm" variant="outline" onClick={() => setConfigOpen(true)}>
                  <Gear size={12} weight="bold" /> Configure
                </Button>
              </AlertDescription>
            </Alert>
          )
        }
      />

      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Configure assistant provider</DialogTitle>
            <DialogDescription>Pick a provider and paste its API key.</DialogDescription>
          </DialogHeader>

          <Select value={provider} onValueChange={setProvider}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Select a provider" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="cloud-default">Cloud (Default Region)</SelectItem>
              <SelectItem value="cloud-eu">Cloud (EU Region)</SelectItem>
              <SelectItem value="self-hosted">Self-hosted Endpoint</SelectItem>
            </SelectContent>
          </Select>

          {/* SecretInput's onValueChange hands back a plain string, like SearchInput/IpInput */}
          <SecretInput label="API key" placeholder="sk_live_..." value={apiKey} onValueChange={setApiKey} />

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigOpen(false)}>Cancel</Button>
            <Button
              disabled={!provider || !apiKey.trim()}
              onClick={() => { setProviderConfigured(true); setConfigOpen(false); }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}`}
      >
        <RetryableErrorPanel />
      </PlaygroundSection>

      <PlaygroundSection
        title="Docked FAB + Popover (Support Desk Assistant)"
        description="A FloatingActionButton toggles a Popover containing a compact chat. Both the FAB's icon and the Popover's open state are driven from the same `open` value, so they can never fall out of sync regardless of how the popover is dismissed (Escape, outside click, or the panel's own Close button)."
        code={`import { useCallback, useRef, useState } from 'react';
import { ChatPanel } from 'invin-uix/ui/chat-panel';
import { FloatingActionButton } from 'invin-uix/ui/floating-action-button';
import { Popover, PopoverContent, PopoverTrigger } from 'invin-uix/ui/popover';
import { ChatCircle, X } from 'invin-uix/ui/icons';

const DESK_INITIAL = [
  { id: 'd1', role: 'assistant', content: "Hi, I'm the support desk assistant. How can I help?", timestamp: '09:58' },
];
const DESK_SUGGESTIONS = ['Check platform status', 'Reset my password'];
const DESK_REPLIES = {
  'Check platform status': 'All systems operational. Last incident resolved 6 days ago.',
  'Reset my password': 'A reset link was sent to the email on file for your account.',
};

function SupportDeskLauncher() {
  // Single source of truth for open/closed — both the FAB icon and the
  // Popover read from (and write to) this one piece of state.
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(DESK_INITIAL);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  const sendMessage = useCallback((text) => {
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { id: \`du-\${Date.now()}\`, role: 'user', content: text, timestamp: stamp }]);
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setMessages((prev) => [...prev, {
        id: \`da-\${Date.now()}\`,
        role: 'assistant',
        content: DESK_REPLIES[text] ?? \`Thanks - a teammate will confirm "\${text}" shortly.\`,
        timestamp: stamp,
      }]);
      setLoading(false);
    }, 700);
  }, []);

  const stopGenerating = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setLoading(false);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FloatingActionButton
          position="static"
          icon={open ? <X size={20} weight="bold" /> : <ChatCircle size={20} weight="bold" />}
          aria-label={open ? 'Close support desk assistant' : 'Open support desk assistant'}
          tooltip={open ? 'Close assistant' : 'Need help?'}
        />
      </PopoverTrigger>
      <PopoverContent align="end" side="top" sideOffset={12} className="w-[320px] border-0 bg-transparent p-0 shadow-none">
        <ChatPanel
          title="Support Desk"
          subtitle="Usually replies in a few seconds"
          avatar={<ChatCircle size={15} weight="bold" />}
          messages={messages}
          suggestions={DESK_SUGGESTIONS}
          loading={loading}
          onSend={sendMessage}
          onStop={stopGenerating}
          onClose={() => setOpen(false)}
          maxBodyHeight={240}
          showHint
        />
      </PopoverContent>
    </Popover>
  );
}`}
      >
        <div className="flex min-h-[80px] w-full items-center justify-center">
          <SupportDeskLauncher />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Escape Hatches: Header Actions, Empty State, Footer Extra, Limits & Labels"
        description="headerActions adds extra controls beside Clear/Close, emptyState replaces the default illustration before any message exists, footerExtra renders beside the character counter from maxLength, hideHeader strips all chrome for embedding inside another surface's own header, and labels overrides any built-in string for white-labeling or localization."
        code={`import { useCallback, useState } from 'react';
import { ChatPanel } from 'invin-uix/ui/chat-panel';
import { Button } from 'invin-uix/ui/button';
import { Tooltip } from 'invin-uix/ui/tooltip';
import { Gear, Sparkle } from 'invin-uix/ui/icons';

function CustomizationLab() {
  const [hideHeader, setHideHeader] = useState(false);
  const [alwaysShowSuggestions, setAlwaysShowSuggestions] = useState(true);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');

  const sendMessage = useCallback((text) => {
    setMessages((prev) => [...prev, { id: \`cu-\${Date.now()}\`, role: 'user', content: text }]);
  }, []);

  return (
    <ChatPanel
      title="Embedded Assistant"
      hideHeader={hideHeader}
      headerActions={
        <Tooltip title="Assistant settings">
          <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="Assistant settings">
            <Gear size={14} weight="bold" />
          </Button>
        </Tooltip>
      }
      messages={messages}
      emptyState={
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Sparkle size={20} weight="bold" />
          <p className="m-0">Custom empty state rendered via emptyState</p>
        </div>
      }
      suggestions={['Draft a status update', 'Summarize this thread']}
      alwaysShowSuggestions={alwaysShowSuggestions}
      inputValue={draft}
      onInputValueChange={setDraft}
      onSend={sendMessage}
      maxLength={160}
      footerExtra={<span>Model: workspace-default</span>}
      labels={{ placeholder: 'Ask the embedded assistant…', send: 'Submit' }}
    />
  );
}`}
      >
        <CustomizationLab />
      </PlaygroundSection>

      <PropsTable
        props={[
          { name: 'messages', type: 'ChatMessage[]', default: '—', description: 'Ordered message list (user, assistant, system). Each message may carry status, error, actions, and any custom fields your renderMessage reads.', required: true },
          { name: 'title / subtitle', type: 'string', default: "'Assistant'", description: 'Header text' },
          { name: 'avatar', type: 'ReactNode', default: '—', description: 'Leading icon/avatar in the header' },
          { name: 'headerVariant', type: "'default' | 'accent'", default: "'default'", description: 'Header surface style' },
          { name: 'headerActions', type: 'ReactNode', default: '—', description: 'Extra controls rendered before Clear/Close in the header' },
          { name: 'hideHeader', type: 'boolean', default: 'false', description: 'Strips the header entirely, for embedding inside another surface that already shows a title' },
          { name: 'suggestions', type: 'string[]', default: '—', description: 'Clickable prompt chips, shown when there are 0-1 messages (or always, with alwaysShowSuggestions)' },
          { name: 'alwaysShowSuggestions', type: 'boolean', default: 'false', description: 'Keep suggestion chips visible even once messages exist, instead of only at 0-1 messages' },
          { name: 'onSuggestionClick', type: '(prompt: string) => void', default: 'calls onSend', description: 'Override what a suggestion chip does — e.g. populate the composer instead of sending immediately' },
          { name: 'inputValue / onInputValueChange', type: 'string / (value: string) => void', default: 'uncontrolled', description: 'Controlled composer text, so chips, forms, or other state can drive it' },
          { name: 'loading', type: 'boolean', default: 'false', description: "Shows the 'Thinking...' indicator and swaps Send for Stop (when onStop is provided)" },
          { name: 'onSend / onStop / onClear / onClose / onRetry', type: 'function', default: '—', description: 'Action callbacks. onRetry receives the failed ChatMessage.' },
          { name: 'errorBanner', type: 'ReactNode', default: '—', description: 'Optional alert rendered above messages (e.g. unconfigured provider)' },
          { name: 'emptyState', type: 'ReactNode', default: 'built-in EmptyState', description: 'Replaces the default empty illustration shown before any message exists' },
          { name: 'renderMessage', type: '(message: ChatMessage) => ReactNode', default: '—', description: 'Custom bubble renderer — return rich content (e.g. a code block) instead of plain text' },
          { name: 'footerExtra', type: 'ReactNode', default: '—', description: 'Extra content rendered in the composer footer next to the hint/character counter' },
          { name: 'maxLength', type: 'number', default: '—', description: 'Caps composer input length and shows a live x/max counter in the footer' },
          { name: 'maxBodyHeight', type: 'number | string', default: '360', description: 'Scrollable body max height' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the composer and Send action (Retry still works)' },
          { name: 'showHint', type: 'boolean', default: 'false', description: 'Shows the keyboard shortcut hint under the composer' },
          { name: 'labels', type: 'Partial<ChatPanelLabels>', default: 'English defaults', description: 'Override any built-in string (placeholder, send, stop, clear, close, retry, empty state, hint)' },
        ]}
      />
    </ComponentPage>
  );
}
