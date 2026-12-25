import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Pagination } from 'invin-uix/ui/pagination';
import { Separator } from 'invin-uix/ui/separator';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Button } from 'invin-uix/ui/button';

export default function PaginationDemo() {
  const [page, setPage] = useState(1);
  const [page2, setPage2] = useState(5);
  const [gridPage, setGridPage] = useState(1);
  const [gridPageSize, setGridPageSize] = useState(4);
  const [singlePageTotal, setSinglePageTotal] = useState(6);
  const [resultsPage, setResultsPage] = useState(1);

  return (
    <ComponentPage
      name="Pagination"
      description="Smart pagination component with 3 variants (default, outline, simple), auto-ellipsis, controlled/uncontrolled, and size options. One prop-based API — no manual assembly needed."
      importCode={`import { Pagination } from 'invin-uix/ui/pagination';`}
    >

      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Pagination Playground"
        description="Experiment with different pagination configurations."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'outline', label: 'Outline' },
              { value: 'simple', label: 'Simple' },
            ],
          },
          {
            name: 'size',
            type: 'select',
            label: 'Size',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
            ],
          },
          { name: 'total', type: 'number', label: 'Total Items', default: 100, min: 10, max: 500 },
          { name: 'pageSize', type: 'number', label: 'Page Size', default: 10, min: 5, max: 50 },
          { name: 'showLabels', type: 'boolean', label: 'Show Labels', default: true },
        ]}
      >
        {(props) => (
          <Pagination
            variant={props.variant}
            size={props.size}
            total={props.total}
            pageSize={props.pageSize}
            showLabels={props.showLabels}
            defaultCurrent={1}
          />
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'total', type: 'number (required)', default: '—', description: 'Total number of items' },
          { name: 'pageSize', type: 'number', default: '10', description: 'Items per page' },
          { name: 'current', type: 'number', default: '—', description: 'Controlled current page (1-indexed)' },
          { name: 'defaultCurrent', type: 'number', default: '1', description: 'Uncontrolled default page' },
          { name: 'onChange', type: '(page: number) => void', default: '—', description: 'Page change callback' },
          { name: 'variant', type: "'default' | 'outline' | 'simple'", default: "'default'", description: 'Visual style' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Button size' },
          { name: 'showLabels', type: 'boolean', default: 'true', description: 'Show Prev/Next text labels' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables every control (e.g. while loading)' },
          { name: 'ariaLabel', type: 'string', default: "'pagination'", description: 'Accessible name for the nav — set a distinct one when two paginators appear on one page' },
          { name: 'showRange', type: 'boolean', default: 'false', description: 'Show item range summary (e.g. "Showing 1–5 of 18") — ideal for card grids' },
          { name: 'formatRange', type: '(start, end, total) => string', default: '"Showing X–Y of Z"', description: 'Custom formatter for the range summary' },
          { name: 'showPageSize', type: 'boolean', default: 'false', description: 'Show a page-size selector dropdown' },
          { name: 'pageSizeOptions', type: 'number[]', default: '[5, 10, 20, 50]', description: 'Selectable page-size options' },
          { name: 'pageSizeLabel', type: 'string', default: "'Per page'", description: 'Label displayed beside the page-size dropdown' },
          { name: 'onPageSizeChange', type: '(pageSize: number, nextPage: number) => void', default: '—', description: 'Called when page size changes with resulting page.' },
          { name: 'resetPageOnSizeChange', type: 'boolean', default: 'true', description: 'Reset to page 1 when page size changes.' },
          { name: 'emitPageChangeOnSizeChange', type: 'boolean', default: 'true', description: 'Set false for atomic URL/state updates to avoid stale overwrites.' },
          { name: 'showFirstLast', type: 'boolean', default: 'false', description: 'Show First / Last page buttons.' },
          { name: 'showQuickJumper', type: 'boolean', default: 'false', description: 'Show numeric jump-to-page input.' },
          { name: 'hideOnSinglePage', type: 'boolean', default: 'false', description: 'Hide paginator when total fits on 1 page.' },
          { name: 'hideWhenEmpty', type: 'boolean', default: 'false', description: 'Hide paginator when total is 0.' },
        ]}
      />

      <Separator variant="bold" />

      {/* ─── Default ────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Default"
        description="Primary filled button for active page. Ghost for inactive. Auto-generates ellipsis for large page counts."
        code={`const [page, setPage] = useState(1);

<Pagination total={100} current={page} onChange={setPage} />`}
      >
        <div className="space-y-3 w-full">
          <Pagination total={100} current={page} onChange={setPage} />
          <p className="text-[var(--muted-foreground)] text-[var(--muted-foreground)] text-center">Page: {page} of 10</p>
        </div>
      </PlaygroundSection>

      {/* ─── Outline ────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Outline"
        description="Outlined active page with accent border. Subtler than default."
        code={`<Pagination total={120} pageSize={10} current={page} onChange={setPage} variant="outline" />`}
      >
        <div className="space-y-3 w-full">
          <Pagination total={120} pageSize={10} current={page2} onChange={setPage2} variant="outline" />
          <p className="text-[var(--muted-foreground)] text-[var(--muted-foreground)] text-center">Page: {page2} of 12</p>
        </div>
      </PlaygroundSection>

      {/* ─── Simple ─────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Simple"
        description="Compact — just arrows and page counter. For tight spaces or mobile."
        code={`<Pagination total={50} current={page} onChange={setPage} variant="simple" />`}
      >
        <Pagination total={50} current={page} onChange={setPage} variant="simple" />
      </PlaygroundSection>

      {/* ─── Sizes ──────────────────────────────────────────────── */}
      <PlaygroundSection
        title="Sizes"
        description="md (default, 36px buttons) and sm (28px buttons) — matches Button's own icon sizes."
        code={`<Pagination total={80} defaultCurrent={3} size="md" />
<Pagination total={80} defaultCurrent={3} size="sm" />`}
      >
        <div className="space-y-4 w-full">
          <div>
            <p className="text-[10px] text-[var(--muted-foreground-faint)] mb-2">md (default)</p>
            <Pagination total={80} defaultCurrent={3} size="md" />
          </div>
          <div>
            <p className="text-[10px] text-[var(--muted-foreground-faint)] mb-2">sm</p>
            <Pagination total={80} defaultCurrent={3} size="sm" />
          </div>
        </div>
      </PlaygroundSection>

      {/* ─── No Labels ──────────────────────────────────────────── */}
      <PlaygroundSection
        title="Without labels"
        description="Hide Prev/Next text — just arrow icons."
        code={`<Pagination total={100} defaultCurrent={4} showLabels={false} />`}
      >
        <Pagination total={100} defaultCurrent={4} showLabels={false} />
      </PlaygroundSection>

      {/* ─── Few Pages ──────────────────────────────────────────── */}
      <PlaygroundSection
        title="Few pages (no ellipsis)"
        description="When total pages ≤ 7, all pages show without ellipsis."
        code={`<Pagination total={30} pageSize={10} defaultCurrent={2} />`}
      >
        <Pagination total={30} pageSize={10} defaultCurrent={2} />
      </PlaygroundSection>

      {/* ─── Multi-digit pages ──────────────────────────────────── */}
      <PlaygroundSection
        title="Multi-digit page numbers"
        description="Page-number buttons grow to fit 3-4 digit page numbers (min-width + padding) instead of clipping inside a fixed square."
        code={`<Pagination total={10000} pageSize={10} defaultCurrent={999} />`}
      >
        <Pagination total={10000} pageSize={10} defaultCurrent={999} />
      </PlaygroundSection>

      {/* ─── Disabled ───────────────────────────────────────────── */}
      <PlaygroundSection
        title="Disabled"
        description="Disables every control — use while the page is loading or a request is in flight."
        code={`<Pagination total={100} defaultCurrent={3} disabled />`}
      >
        <Pagination total={100} defaultCurrent={3} disabled />
      </PlaygroundSection>

      {/* ─── Hide on single page / empty ────────────────────────── */}
      <PlaygroundSection
        title="hideOnSinglePage & hideWhenEmpty"
        description="Set hideOnSinglePage so the paginator disappears once a filtered result set fits on one page, and hideWhenEmpty so it disappears entirely when total is 0 — both avoid showing a useless lone 'Page 1 of 1' control. Toggle the item count below to see the paginator appear and vanish live."
        code={`const [total, setTotal] = useState(6);

<Pagination
  total={total}
  pageSize={10}
  hideOnSinglePage
  hideWhenEmpty
/>`}
      >
        <div className="w-full space-y-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSinglePageTotal((t) => Math.max(0, t - 6))}
            >
              − 6 items
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSinglePageTotal((t) => t + 6)}
            >
              + 6 items
            </Button>
            <span className="text-[var(--muted-foreground)] tabular-nums">total={singlePageTotal}</span>
          </div>
          <Pagination total={singlePageTotal} pageSize={10} hideOnSinglePage hideWhenEmpty />
          {singlePageTotal === 0 && (
            <p className="text-[var(--muted-foreground-faint)]">Paginator hidden — total is 0 (hideWhenEmpty).</p>
          )}
          {singlePageTotal > 0 && singlePageTotal <= 10 && (
            <p className="text-[var(--muted-foreground-faint)]">Paginator hidden — fits on one page (hideOnSinglePage).</p>
          )}
        </div>
      </PlaygroundSection>

      {/* ─── Custom range formatter + distinct aria-label ──────── */}
      <PlaygroundSection
        title="Custom formatRange & distinct ariaLabel"
        description="Override formatRange to localize or restyle the summary text, and set a distinct ariaLabel when more than one paginator appears on the same page (e.g. a results list above a related-items list)."
        code={`<Pagination
  total={58}
  pageSize={10}
  current={resultsPage}
  onChange={setResultsPage}
  showRange
  ariaLabel="search results pagination"
  formatRange={(start, end, total) => \`\${start}-\${end} of \${total} results\`}
/>`}
      >
        <Card className="w-full">
          <CardContent className="py-3">
            <Pagination
              total={58}
              pageSize={10}
              current={resultsPage}
              onChange={setResultsPage}
              showRange
              ariaLabel="search results pagination"
              formatRange={(start, end, total) => `${start}-${end} of ${total} results`}
            />
          </CardContent>
        </Card>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Use Cases ──────────────────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common patterns.</p>
      </div>

      <PlaygroundSection
        title="Table footer"
        description="Pagination below a data table."
        code={`<div className="flex items-center justify-between">
  <span>Showing 1–10 of 245 results</span>
  <Pagination total={245} pageSize={10} current={page} onChange={setPage} size="sm" showLabels={false} />
</div>`}
      >
        <Card className="w-full">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)] text-[var(--muted-foreground)]">Showing 1–10 of 245 results</span>
              <Pagination total={245} pageSize={10} defaultCurrent={1} size="sm" showLabels={false} />
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Card grid (range summary & page size)"
        description="Uses the library Select (including 3-digit options like 100 without clipping), First/Last buttons, quick jump input, and atomic page-size updates."
        code={`const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(4);

<Pagination
  total={127}
  pageSize={pageSize}
  current={page}
  onChange={setPage}
  showRange
  showPageSize
  showFirstLast
  showQuickJumper
  pageSizeLabel="Cards per page"
  pageSizeOptions={[4, 8, 12, 100]}
  emitPageChangeOnSizeChange={false}
  onPageSizeChange={(nextSize, nextPage) => {
    setPageSize(nextSize);
    setPage(nextPage);
  }}
/>`}
      >
        <Card className="w-full">
          <CardContent className="py-4">
            <Pagination
              total={127}
              pageSize={gridPageSize}
              current={gridPage}
              onChange={setGridPage}
              showRange
              showPageSize
              showFirstLast
              showQuickJumper
              pageSizeLabel="Cards per page"
              pageSizeOptions={[4, 8, 12, 100]}
              emitPageChangeOnSizeChange={false}
              onPageSizeChange={(nextSize, nextPage) => {
                setGridPageSize(nextSize);
                setGridPage(nextPage);
              }}
            />
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Mobile compact"
        description="Simple variant for mobile-first layouts."
        code={`<Pagination total={100} current={page} onChange={setPage} variant="simple" size="sm" />`}
      >
        <Card className="w-full max-w-xs">
          <CardContent className="py-3 flex justify-center">
            <Pagination total={100} defaultCurrent={3} variant="simple" size="sm" />
          </CardContent>
        </Card>
      </PlaygroundSection>

    </ComponentPage>
  );
}
