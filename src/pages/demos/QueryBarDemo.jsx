import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { QueryBar, QuerySchemaSidebar } from 'invin-uix/ui/query-bar';
import { Button } from 'invin-uix/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';

const schemaGroups = [
  {
    id: 'tables',
    label: 'Tables',
    items: [
      { id: 'orders', label: 'orders', count: 1240, insertValue: 'SELECT * FROM orders LIMIT 25' },
      { id: 'customers', label: 'customers', count: 340, insertValue: 'SELECT * FROM customers LIMIT 25' },
      { id: 'invoices', label: 'invoices', count: 980, insertValue: 'SELECT * FROM invoices LIMIT 25' },
    ],
  },
  {
    id: 'views',
    label: 'Views',
    items: [
      { id: 'daily-summary', label: 'daily_order_summary', count: 30, insertValue: 'SELECT * FROM daily_order_summary LIMIT 25' },
      { id: 'active-customers', label: 'active_customers', count: 212, insertValue: 'SELECT * FROM active_customers LIMIT 25' },
    ],
  },
];

const MOCK_RESULTS = {
  orders: [
    { id: 'ord-1042', name: 'Order #1042', region: 'us-east', state: 'shipped' },
    { id: 'ord-1043', name: 'Order #1043', region: 'eu-west', state: 'processing' },
    { id: 'ord-1044', name: 'Order #1044', region: 'us-east', state: 'delivered' },
  ],
  customers: [
    { id: 'cus-01', name: 'Acme Logistics', region: 'us-east', state: 'active' },
    { id: 'cus-02', name: 'Northwind Traders', region: 'eu-west', state: 'active' },
  ],
  invoices: [
    { id: 'inv-01', name: 'Invoice #INV-2201', region: 'us-east', state: 'paid' },
    { id: 'inv-02', name: 'Invoice #INV-2202', region: 'eu-west', state: 'overdue' },
  ],
};

function runMockQuery(q) {
  if (q.includes('customers')) return MOCK_RESULTS.customers;
  if (q.includes('invoices')) return MOCK_RESULTS.invoices;
  return MOCK_RESULTS.orders;
}

/** Custom editor slot passed to QueryBar's renderEditor — a line-numbered
 *  terminal-style textarea standing in for the default Textarea. Receives
 *  the same { value, onChange, onKeyDown, placeholder, disabled, hasError,
 *  minRows, inputRef } contract as the built-in editor. */
function TerminalEditor({ value, onChange, onKeyDown, placeholder, disabled, hasError, minRows, inputRef }) {
  const lineCount = Math.max(minRows, value.split('\n').length);
  return (
    <div
      className={`flex rounded-[var(--radius-md)] border bg-[var(--background)] ${
        hasError ? 'border-[var(--error)]/50' : 'border-transparent'
      }`}
    >
      <div
        aria-hidden="true"
        className="select-none border-r border-[var(--border)] px-2 py-1.5 text-right font-[family-name:var(--font-mono)] text-[length:var(--text-data)] text-[var(--muted-foreground-faint)]"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={minRows}
        spellCheck={false}
        className="min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-1.5 font-[family-name:var(--font-mono)] text-[length:var(--text-data)] text-[var(--ok)] outline-none placeholder:text-[var(--muted-foreground)]"
      />
    </div>
  );
}

export default function QueryBarDemo() {
  const [query, setQuery] = useState('SELECT * FROM orders LIMIT 25');
  const [error, setError] = useState(null);
  const [rows, setRows] = useState(MOCK_RESULTS.orders);
  const [resultMeta, setResultMeta] = useState('3 rows · 18ms');
  const [history, setHistory] = useState(['SELECT * FROM orders LIMIT 25']);

  const [filterQuery, setFilterQuery] = useState(
    "status = 'critical'\n  AND region IN ('us-east', 'eu-west')\n  AND acknowledged = false"
  );
  const [running, setRunning] = useState(false);

  const handleExecute = (q) => {
    setHistory((prev) => [...prev.filter((h) => h !== q).slice(-5), q]);
    if (q.toLowerCase().includes('fail')) {
      setRows([]);
      setResultMeta(null);
      setError({
        title: 'Query Failed',
        detail: 'Syntax error near unexpected token. Expected a valid FROM clause.',
      });
    } else {
      const nextRows = runMockQuery(q);
      setError(null);
      setRows(nextRows);
      setResultMeta(`${nextRows.length} rows · 18ms`);
    }
  };

  const handleInsert = (token) => {
    setQuery(token);
    handleExecute(token);
  };

  const [terminalQuery, setTerminalQuery] = useState('tail -f /var/log/app.log');
  const [terminalLog, setTerminalLog] = useState([]);
  const [terminalRunning, setTerminalRunning] = useState(false);

  const handleTerminalExecute = (q) => {
    setTerminalRunning(true);
    setTerminalLog((prev) => [...prev, `$ ${q}`, 'Streaming… (press Stop to end)']);
  };

  return (
    <ComponentPage
      name="Query Bar"
      description="Monospace prompt query editor for SQL, log-filter, and expression-based consoles. Supports Ctrl+Enter submit, inline Clear, library Select scope picker, history recall (ArrowUp/ArrowDown), Cancel/Stop state, diagnostic error cards, and a collapsible QuerySchemaSidebar."
      importCode={`import { QueryBar, QuerySchemaSidebar } from 'invin-uix/ui/query-bar';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="SQL Query Console + Live Results + Schema Sidebar"
        description="Click any schema chip on the right to insert and run a query against sample tables. Collapse the sidebar to inspect the clean icon rail, or type 'fail' and run to preview diagnostic errors."
        code={`const handleInsert = (token) => {
  setQuery(token);
  handleExecute(token);
};

<div className="flex flex-col gap-4 lg:flex-row lg:items-start">
  <QueryBar
    prompt="sql>"
    value={query}
    onValueChange={setQuery}
    scopes={[{ value: 'all', label: 'All accounts', count: 3 }]}
    footerExtra={resultMeta}
    onExecute={handleExecute}
    error={error}
    onDismissError={() => setError(null)}
  />
  <QuerySchemaSidebar groups={schemaGroups} onSelectToken={handleInsert} />
</div>`}
      >
        <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 space-y-3">
            <QueryBar
              prompt="sql>"
              value={query}
              onValueChange={setQuery}
              placeholder="Enter SQL query (e.g. SELECT * FROM orders LIMIT 25)…"
              scopes={[
                { value: 'all', label: 'All accounts', count: 3 },
                { value: 'aws-prod', label: 'Production', count: 1 },
                { value: 'gcp-dev', label: 'Sandbox', count: 2 },
              ]}
              footerExtra={resultMeta}
              toolbarStart={<Badge variant="outline" size="sm">Read-only</Badge>}
              history={history}
              error={error}
              onExecute={handleExecute}
              onDismissError={() => setError(null)}
            />

            {rows.length > 0 && (
              <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Region</TableHead>
                      <TableHead>State</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-mono text-caption">{row.id}</TableCell>
                        <TableCell className="font-medium">{row.name}</TableCell>
                        <TableCell className="text-caption text-[var(--muted-foreground)]">{row.region}</TableCell>
                        <TableCell>
                          <Badge variant={row.state === 'overdue' ? 'secondary' : 'outline'} size="sm">
                            {row.state}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          <QuerySchemaSidebar
            searchable
            searchPlaceholder="Filter tables & views…"
            groups={schemaGroups}
            onSelectToken={handleInsert}
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Multi-Line Log Filter Editor (Running / Stop)"
        description="Set minRows={3} and resizable for multi-line filter expressions. Pass loading + onCancel to let analysts abort long-running searches."
        code={`<QueryBar
  prompt="filter>"
  minRows={3}
  resizable
  value={filterQuery}
  onValueChange={setFilterQuery}
  loading={running}
  onExecute={() => setRunning(true)}
  onCancel={() => setRunning(false)}
  actions={<Button variant="outline" size="sm">Format</Button>}
/>`}
      >
        <div className="w-full">
          <QueryBar
            prompt="filter>"
            minRows={3}
            resizable
            value={filterQuery}
            onValueChange={setFilterQuery}
            loading={running}
            footerExtra={running ? 'Scanning 1.2M events…' : 'Ready · Last run returned 42 hits'}
            onExecute={() => setRunning(true)}
            onCancel={() => setRunning(false)}
            actions={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFilterQuery(filterQuery.replace(/\s+/g, ' ').trim())}
              >
                Format
              </Button>
            }
          />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Editor Slot (renderEditor)"
        description="Swap the default Textarea for any editor — here a line-numbered terminal-style textarea — while QueryBar still owns the prompt, Run/Stop button, scope picker, and Ctrl+Enter handling. renderEditor receives { value, onChange, onKeyDown, placeholder, disabled, hasError, minRows, inputRef } so a custom editor wires into the exact same contract."
        code={`import { useState } from 'react';
import { QueryBar } from 'invin-uix/ui/query-bar';

function TerminalEditor({ value, onChange, onKeyDown, placeholder, disabled, hasError, minRows, inputRef }) {
  const lineCount = Math.max(minRows, value.split('\\n').length);
  return (
    <div className={\`flex rounded-md border bg-[var(--background)] \${hasError ? 'border-[var(--error)]/50' : 'border-transparent'}\`}>
      <div aria-hidden="true" className="select-none border-r border-[var(--border)] px-2 py-1.5 text-right font-mono text-[var(--muted-foreground-faint)]">
        {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <textarea
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={minRows}
        className="min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-1.5 font-mono text-[var(--ok)] outline-none"
      />
    </div>
  );
}

function TerminalConsole() {
  const [query, setQuery] = useState('tail -f /var/log/app.log');
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);

  return (
    <>
      <QueryBar
        prompt="$"
        value={query}
        onValueChange={setQuery}
        placeholder="Enter shell command…"
        loading={running}
        renderEditor={(editorProps) => <TerminalEditor {...editorProps} />}
        onExecute={(q) => {
          setRunning(true);
          setLog((prev) => [...prev, \`$ \${q}\`, 'Streaming… (press Stop to end)']);
        }}
        onCancel={() => setRunning(false)}
      />
      <pre>{log.join('\\n')}</pre>
    </>
  );
}`}
      >
        <div className="w-full space-y-3">
          <QueryBar
            prompt="$"
            value={terminalQuery}
            onValueChange={setTerminalQuery}
            placeholder="Enter shell command…"
            loading={terminalRunning}
            showShortcutHint={false}
            renderEditor={(editorProps) => <TerminalEditor {...editorProps} />}
            onExecute={handleTerminalExecute}
            onCancel={() => setTerminalRunning(false)}
          />
          {terminalLog.length > 0 && (
            <pre className="m-0 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-3 font-[family-name:var(--font-mono)] text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              {terminalLog.join('\n')}
            </pre>
          )}
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'prompt', type: 'string', default: "'>'", description: 'Monospace prompt prefix shown before the editor' },
          { name: 'value / defaultValue', type: 'string', default: "''", description: 'Query text content (controlled / uncontrolled)' },
          { name: 'onValueChange', type: '(value: string) => void', default: '—', description: 'Called whenever the query text changes' },
          { name: 'onExecute', type: '(query: string, scope?: string) => void', default: '—', description: 'Called on Run click or Ctrl/Cmd+Enter' },
          { name: 'onCancel', type: '() => void', default: '—', description: 'Called when Stop is clicked while loading' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Shows the Stop button and disables Run' },
          { name: 'placeholder', type: 'string', default: "'Enter query…'", description: 'Placeholder text for the editor' },
          { name: 'clearable', type: 'boolean', default: 'true', description: 'Show inline Clear icon button when non-empty' },
          { name: 'resizable', type: 'boolean', default: 'false', description: 'Enable manual vertical resize handle on multi-line editors' },
          { name: 'minRows', type: 'number', default: '1', description: 'Initial textarea row count' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable query input and Run action' },
          { name: 'scopes / scopeValue / onScopeChange', type: 'QueryBarScope[] / string / (scope) => void', default: '— / — / —', description: 'Optional scope selector rendered via library Select (controlled or uncontrolled)' },
          { name: 'runLabel / stopLabel', type: 'string', default: "'Run' / 'Stop'", description: 'Labels for the Run and Stop buttons' },
          { name: 'showShortcutHint', type: 'boolean', default: 'true', description: 'Show the Ctrl+Enter keyboard hint in the footer' },
          { name: 'history', type: 'string[]', default: '—', description: 'Enables ArrowUp/ArrowDown recall when the cursor is at the start/end' },
          { name: 'actions', type: 'ReactNode', default: '—', description: 'Extra slot rendered beside the Run/Stop button (e.g. Format)' },
          { name: 'toolbarStart', type: 'ReactNode', default: '—', description: 'Extra slot in the footer before the scope picker' },
          { name: 'footerExtra', type: 'ReactNode', default: '—', description: 'Status text rendered in the footer (e.g. "25 rows · 18ms")' },
          { name: 'renderEditor', type: '(props: QueryBarEditorProps) => ReactNode', default: '—', description: 'Replace the default Textarea with a fully custom editor' },
          { name: 'error', type: 'string | { title, detail }', default: '—', description: 'Inline destructive alert with monospace detail panel' },
          { name: 'onDismissError', type: '() => void', default: '—', description: 'Shows a Dismiss button on the error card' },
        ]}
      />

      <PropsTable
        title="QuerySchemaSidebar Props"
        props={[
          { name: 'groups', type: 'QuerySchemaGroup[]', default: '—', description: 'Schema groups, each with collapsible items', required: true },
          { name: 'onSelectToken', type: '(token: string) => void', default: '—', description: 'Called with insertValue (or label) when a token chip is clicked' },
          { name: 'title', type: 'string', default: "'Reference'", description: 'Panel heading shown when expanded' },
          { name: 'open / defaultOpen', type: 'boolean', default: '— / true', description: 'Expanded/collapsed state (controlled / uncontrolled)' },
          { name: 'onOpenChange', type: '(open: boolean) => void', default: '—', description: 'Called when the collapse/expand toggle is clicked' },
          { name: 'searchable', type: 'boolean', default: 'false', description: 'Show a search input to filter schema tokens by label' },
          { name: 'searchPlaceholder', type: 'string', default: "'Filter schema…'", description: 'Placeholder for the schema search input' },
          { name: 'emptyMessage', type: 'ReactNode', default: "'Select a source to inspect available fields.'", description: 'Shown when groups is empty' },
        ]}
      />
    </ComponentPage>
  );
}
