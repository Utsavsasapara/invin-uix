import { useState, useMemo, useCallback, useEffect } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable } from '../../components/PlaygroundSection.jsx';
import { DataTable } from 'invin-uix/ui/data-table';
import { Button } from 'invin-uix/ui/button';
import { Badge } from 'invin-uix/ui/badge';
import { 
  Keyboard, 
  ArrowClockwise, 
  WarningCircle, 
  CheckCircle, 
  MagnifyingGlass, 
  Sparkle 
} from 'invin-uix/ui/icons';
import { incidents, incidentColumns, bigLogData, SEVERITIES, SeverityBadge, StatusBadge } from './dataTableShared.jsx';

// ═══════════════════════════════════════════════════════════════════════════════
// SUMMARY / AGGREGATE ROW
// ═══════════════════════════════════════════════════════════════════════════════

const SUMMARY_ROW_CODE = `import { DataTable } from 'invin-uix/ui/data-table';

const columns = [
  { id: 'title', header: 'Title', accessor: 'title' },
  { id: 'affectedAssets', header: 'Assets', accessor: 'affectedAssets', align: 'right', aggregate: 'sum' },
  { id: 'riskScore', header: 'Risk Score', accessor: 'riskScore', align: 'right', aggregate: 'avg',
    summaryCell: ({ aggregate }) => <span>{Math.round(aggregate)} avg</span> },
];

const data = [
  { id: 'INC-1001', title: 'Unauthorized SSH login attempt', affectedAssets: 3, riskScore: 92 },
  { id: 'INC-1002', title: 'Malware signature detected on endpoint', affectedAssets: 1, riskScore: 78 },
];

// summaryPosition: 'top' | 'bottom' (default) | 'both'

<DataTable
  columns={columns}
  data={data}
  rowKey="id"
  showSummary
  summaryPosition="bottom"
  summaryLabel="Totals"
  summaryClassName="bg-[var(--accent)]/10 font-semibold"
  aggregateFromAllData
  paginated={false}
/>`;

function SummaryRowExample() {
  const [summaryPosition, setSummaryPosition] = useState('bottom');
  const [highlighted, setHighlighted] = useState(false);

  const columns = useMemo(() => [
    { id: 'id', header: 'ID', accessor: 'id', width: '110px' },
    { id: 'title', header: 'Title', accessor: 'title' },
    { id: 'severity', header: 'Severity', accessor: 'severity', cell: ({ value }) => <SeverityBadge value={value} /> },
    { id: 'affectedAssets', header: 'Assets', accessor: 'affectedAssets', align: 'right', aggregate: 'sum' },
    {
      id: 'riskScore', header: 'Risk Score', accessor: 'riskScore', align: 'right', aggregate: 'avg',
      summaryCell: ({ aggregate }) => <span className="font-semibold text-[var(--accent)]">{Math.round(aggregate)} avg</span>,
    },
  ], []);

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-caption text-[var(--muted-foreground)]">summaryPosition:</span>
        {['top', 'bottom', 'both'].map((pos) => (
          <Button key={pos} size="sm" variant={summaryPosition === pos ? 'secondary' : 'ghost'} onClick={() => setSummaryPosition(pos)}>
            {pos}
          </Button>
        ))}
        <Button size="sm" variant={highlighted ? 'secondary' : 'ghost'} onClick={() => setHighlighted((v) => !v)}>
          summaryClassName: {highlighted ? 'on' : 'off'}
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={incidents}
        rowKey="id"
        showSummary
        summaryPosition={summaryPosition}
        summaryLabel="Totals"
        summaryClassName={highlighted ? 'bg-[var(--accent)]/10 font-semibold' : undefined}
        aggregateFromAllData
        paginated={false}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// REST API INTEGRATION RECIPE (SERVER-SIDE MODE)
// ═══════════════════════════════════════════════════════════════════════════════

// 47 realistic records simulating a remote database
const mockIncidentDatabase = Array.from({ length: 47 }, (_, i) => {
  const titles = [
    'Unauthorized SSH login attempt',
    'Malware signature detected on endpoint',
    'Unusual outbound traffic volume',
    'Failed MFA brute-force attempt',
    'Expired TLS certificate on gateway',
    'Privilege escalation on DB host',
    'Phishing email reported by employee',
    'Ransomware behavior flagged by EDR',
    'Port scan from external IP',
    'Anomalous data exfiltration pattern',
  ];
  const departments = ['SOC', 'NetOps', 'CloudSec', 'SecOps', 'AppSec'];
  const severities = ['critical', 'high', 'medium', 'low'];
  const statuses = ['open', 'investigating', 'resolved'];
  const assignees = ['Aditi Rao', 'Marcus Webb', 'Priya Nair', 'Sara Okafor', 'Elena Rostova'];
  const riskScores = [92, 78, 61, 84, 22, 95, 48, 97, 18, 88];

  return {
    id: `INC-${1000 + i + 1}`,
    title: titles[i % titles.length],
    severity: severities[i % severities.length],
    status: statuses[i % statuses.length],
    assignee: assignees[i % assignees.length],
    department: departments[i % departments.length],
    riskScore: riskScores[i % riskScores.length],
  };
});

/**
 * Illustrative Mock REST API — Replace with your actual backend endpoint.
 *
 * Simulates:
 *   GET /api/incidents?page=1&pageSize=5&sortBy=riskScore&sortOrder=desc&search=ssh
 *
 * Response contract:
 *   {
 *     items: Incident[],
 *     totalCount: number,
 *     page: number,      // 1-indexed API convention
 *     pageSize: number,
 *     totalPages: number
 *   }
 */
async function fetchMockIncidentsApi({
  page = 1,
  pageSize = 5,
  sortBy = 'riskScore',
  sortOrder = 'desc',
  search = '',
  simulateError = false,
  signal,
}) {
  // Simulate network latency (350ms) with AbortSignal cancellation support
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 350);
    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    }
  });

  if (simulateError) {
    throw new Error('HTTP 500: Internal Server Error fetching incidents');
  }

  // 1. Backend Search Filtering
  let filtered = [...mockIncidentDatabase];
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter((item) =>
      item.title.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.department.toLowerCase().includes(q) ||
      item.assignee.toLowerCase().includes(q)
    );
  }

  // 2. Backend Sorting
  if (sortBy) {
    filtered.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (typeof aVal === 'string') {
        const cmp = aVal.localeCompare(bVal);
        return sortOrder === 'desc' ? -cmp : cmp;
      }
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });
  }

  // 3. Backend Pagination (1-indexed API convention)
  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startIndex = (page - 1) * pageSize;
  const items = filtered.slice(startIndex, startIndex + pageSize);

  // 4. Return normalized response contract
  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

const REST_API_CODE = `import { useState, useEffect, useCallback } from 'react';
import { DataTable } from 'invin-uix/ui/data-table';
import { Button } from 'invin-uix/ui/button';
import { Badge } from 'invin-uix/ui/badge';

// Define columns with sortable: true to enable sort triggers
const columns = [
  { id: 'id', header: 'ID', accessor: 'id', width: '110px', sortable: true },
  { id: 'title', header: 'Title', accessor: 'title', sortable: true },
  { id: 'severity', header: 'Severity', accessor: 'severity', sortable: true },
  { id: 'status', header: 'Status', accessor: 'status', sortable: true },
  { id: 'department', header: 'Department', accessor: 'department', sortable: true },
  { id: 'riskScore', header: 'Risk Score', accessor: 'riskScore', align: 'right', sortable: true },
];

export function RestApiTable() {
  // ── Table State (DataTable uses 0-indexed page) ──
  const [page, setPage] = useState(0);              // 0 = first page in DataTable
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState('riskScore');
  const [sortDirection, setSortDirection] = useState('desc');
  const [search, setSearch] = useState('');

  // ── Data & Loading State ──
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [refreshIndex, setRefreshIndex] = useState(0);

  // ── Fetch Effect with AbortController ──
  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      // Show full loading on first load; use subtle isFetching for subsequent requests
      if (data.length === 0 && !error) {
        setInitialLoading(true);
      } else {
        setIsFetching(true);
      }

      try {
        // Map 0-indexed table page to 1-indexed REST API page
        const apiPage = page + 1;
        const queryParams = new URLSearchParams({
          page: String(apiPage),
          pageSize: String(pageSize),
          sortBy: sortColumn || '',
          sortOrder: sortDirection || 'asc',
          search: search.trim(),
        });

        // Replace with your real backend fetch call:
        // const res = await fetch('/api/incidents?' + queryParams.toString(), { signal: controller.signal });
        // const json = await res.json();
        const json = await fetchMockIncidentsApi({
          page: apiPage,
          pageSize,
          sortBy: sortColumn,
          sortOrder: sortDirection,
          search,
          signal: controller.signal,
        });

        // Check if superseded before updating state
        if (controller.signal.aborted) return;

        setData(json.items);           // Current page records only
        setTotalCount(json.totalCount); // Full database record count
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') return; // Ignore aborted requests
        setError(err.message || 'Failed to fetch incidents');
      } finally {
        // Protect state updates: do not clear loading indicators if this request was aborted/superseded
        if (!controller.signal.aborted) {
          setInitialLoading(false);
          setIsFetching(false);
        }
      }
    }

    fetchData();

    return () => {
      controller.abort(); // Cancel in-flight request when dependencies change
    };
  }, [page, pageSize, sortColumn, sortDirection, search, refreshIndex]);

  // ── Handlers ──
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage); // newPage is 0-indexed
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(0); // Reset to first page
  }, []);

  const handleSortChange = useCallback((col, dir) => {
    setSortColumn(col);
    setSortDirection(dir);
  }, []);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setPage(0); // Critical: Reset to first page whenever search changes
  }, []);

  return (
    <div className="space-y-4">
      {/* Error Banner with Retry */}
      {error && (
        <div className="p-3 rounded-[var(--radius-md)] bg-[var(--error)]/10 border border-[var(--error)]/30 flex items-center justify-between text-body text-[var(--error)]">
          <span>Failed to load incidents: {error}</span>
          <Button size="sm" variant="outline" onClick={() => setRefreshIndex((k) => k + 1)}>
            Retry
          </Button>
        </div>
      )}

      {/* DataTable in Server-Side Mode */}
      <DataTable
        columns={columns}
        data={data}                  // Current page records only
        rowKey="id"
        paginated
        page={page}                  // 0-indexed
        pageSize={pageSize}
        pageSizeOptions={[5, 10, 20]}
        manualPagination             // Disable client-side slicing
        manualSorting                // Disable client-side sorting
        manualFiltering              // Disable client-side filtering
        totalCount={totalCount}      // Total records on server
        loading={initialLoading}     // Initial skeleton loading
        isFetching={isFetching}      // Subtle non-blocking spinner on refetch
        sortable
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        searchable
        searchDebounce={300}         // Debounces onSearchChange by 300ms to avoid request churn
        searchValue={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search incidents..."
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
    </div>
  );
}`;

function RestApiRecipeExample() {
  // ── Table State (0-indexed for DataTable) ──
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState('riskScore');
  const [sortDirection, setSortDirection] = useState('desc');
  const [search, setSearch] = useState('');

  // ── Network & Response State ──
  const [rows, setRows] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [simulateError, setSimulateError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // 1-indexed page for API communication
  const apiPage = page + 1;
  const activeQuery = `/api/incidents?page=${apiPage}&pageSize=${pageSize}&sortBy=${sortColumn || 'none'}&sortOrder=${sortDirection || 'none'}&search=${encodeURIComponent(search)}`;

  // ── Data Fetching Effect with AbortController ──
  useEffect(() => {
    const controller = new AbortController();

    async function executeFetch() {
      if (rows.length === 0 && !error) {
        setInitialLoading(true);
      } else {
        setIsFetching(true);
      }

      try {
        const response = await fetchMockIncidentsApi({
          page: apiPage,
          pageSize,
          sortBy: sortColumn,
          sortOrder: sortDirection,
          search,
          simulateError,
          signal: controller.signal,
        });

        // Ensure stale or aborted request cannot update response state
        if (controller.signal.aborted) return;

        setRows(response.items);
        setTotalCount(response.totalCount);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') return;
        setError(err.message || 'Failed to fetch incidents');
      } finally {
        // Protect loading state: ensure aborted/superseded request cannot clear loading indicators
        if (!controller.signal.aborted) {
          setInitialLoading(false);
          setIsFetching(false);
        }
      }
    }

    executeFetch();

    return () => {
      controller.abort();
    };
  }, [apiPage, pageSize, sortColumn, sortDirection, search, simulateError, refreshKey]);

  // Handlers
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(0);
  }, []);

  const handleSortChange = useCallback((col, dir) => {
    setSortColumn(col);
    setSortDirection(dir);
  }, []);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setPage(0);
  }, []);

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  const columns = useMemo(
    () => [
      { id: 'id', header: 'Incident ID', accessor: 'id', width: '120px', sortable: true },
      { id: 'title', header: 'Title', accessor: 'title', sortable: true },
      { id: 'severity', header: 'Severity', accessor: 'severity', width: '110px', sortable: true, cell: ({ value }) => <SeverityBadge value={value} /> },
      { id: 'status', header: 'Status', accessor: 'status', width: '130px', sortable: true, cell: ({ value }) => <StatusBadge value={value} /> },
      { id: 'department', header: 'Department', accessor: 'department', width: '130px', sortable: true },
      { id: 'riskScore', header: 'Risk Score', accessor: 'riskScore', width: '110px', align: 'right', sortable: true },
    ],
    []
  );

  return (
    <div className="space-y-4">
      {/* Interactive Controls & API Query Inspector */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Badge variant="outline" size="sm">Mock REST Endpoint</Badge>
            <span className="text-caption font-mono text-[var(--accent)] bg-[var(--secondary)] px-2 py-0.5 rounded-[var(--radius-sm)]">
              {activeQuery}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={simulateError ? 'destructive' : 'outline'}
              onClick={() => setSimulateError((v) => !v)}
            >
              {simulateError ? 'Simulating 500 Error' : 'Simulate API Error'}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleRefresh} disabled={isFetching}>
              <ArrowClockwise size={14} weight="bold" className={isFetching ? 'animate-spin' : ''} />
              Refresh
            </Button>
          </div>
        </div>
        <p className="text-caption text-[var(--muted-foreground)]">
          <strong>Illustrative Mock REST API:</strong> Simulates backend query filtering, server-side sorting, 1-indexed pagination, network delay, and response normalization.
        </p>
      </div>

      {/* Error Banner with Retry */}
      {error && (
        <div className="p-3.5 rounded-[var(--radius-md)] bg-[var(--error)]/10 border border-[var(--error)]/30 flex items-center justify-between gap-3 text-body text-[var(--error)]">
          <div className="flex items-center gap-2">
            <WarningCircle size={18} weight="bold" className="shrink-0" />
            <span><strong>API Failure:</strong> {error}</span>
          </div>
          <Button size="sm" variant="outline" onClick={handleRefresh}>
            Retry Request
          </Button>
        </div>
      )}

      {/* DataTable in Server-Side Mode */}
      <DataTable
        columns={columns}
        data={rows}
        rowKey="id"
        paginated
        page={page}
        pageSize={pageSize}
        pageSizeOptions={[5, 10, 20]}
        manualPagination
        manualSorting
        manualFiltering
        totalCount={totalCount}
        loading={initialLoading}
        isFetching={isFetching}
        sortable
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        searchable
        searchDebounce={300}
        searchValue={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search incidents across server..."
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        emptyState={
          <div className="p-8 text-center text-body text-[var(--muted-foreground)] space-y-2">
            <p className="font-semibold text-[var(--foreground)]">No matching incidents found</p>
            <p className="text-caption">The server returned 0 results for &quot;{search}&quot;. Try adjusting your search query.</p>
          </div>
        }
      />

      {/* Comprehensive Architectural Reference Cards */}
      <div className="space-y-4 pt-2">
        {/* Comparison Table */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--border)] bg-[var(--secondary)]/30">
            <span className="text-label font-semibold text-[var(--foreground)]">Client-Side vs Server-Side Data Operations</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-body border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--card)]/60 text-caption font-semibold text-[var(--foreground)]">
                  <th className="py-2 px-4">Operation</th>
                  <th className="py-2 px-4">Client-Side Default</th>
                  <th className="py-2 px-4">Server-Side Mode</th>
                  <th className="py-2 px-4">Required DataTable Prop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-caption">
                <tr>
                  <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">Pagination</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Slices local <code className="text-data font-mono text-[var(--accent)]">data.slice(start, end)</code></td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Server returns current page; consumer supplies <code className="text-data font-mono text-[var(--accent)]">totalCount</code></td>
                  <td className="py-2.5 px-4"><code className="text-data font-mono text-[var(--accent)]">manualPagination</code></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">Sorting</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Sorts local array via <code className="text-data font-mono text-[var(--accent)]">Array.sort()</code></td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Server queries <code className="text-data font-mono text-[var(--accent)]">ORDER BY</code>; returns pre-sorted page</td>
                  <td className="py-2.5 px-4"><code className="text-data font-mono text-[var(--accent)]">manualSorting</code></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">Global Search</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Filters local array on all visible columns</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Server executes database search; resets page to 0</td>
                  <td className="py-2.5 px-4"><code className="text-data font-mono text-[var(--accent)]">manualFiltering</code></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">Data Loading</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Consumer passes full dataset to <code className="text-data font-mono text-[var(--accent)]">data</code></td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]"><code className="text-data font-mono text-[var(--accent)]">data</code> contains <em>only</em> current page records</td>
                  <td className="py-2.5 px-4"><code className="text-data font-mono text-[var(--accent)]">data={'[...pageItems]'}</code></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">Refetching UX</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]"><code className="text-data font-mono text-[var(--accent)]">loading</code> replaces entire table with skeletons</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]"><code className="text-data font-mono text-[var(--accent)]">isFetching</code> shows subtle non-blocking spinner overlay</td>
                  <td className="py-2.5 px-4"><code className="text-data font-mono text-[var(--accent)]">isFetching</code></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium text-[var(--foreground)]">Error Handling</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Local errors rarely occur once mounted</td>
                  <td className="py-2.5 px-4 text-[var(--muted-foreground)]">Consumer catches network errors; displays banner or retry UI</td>
                  <td className="py-2.5 px-4"><span className="text-[var(--muted-foreground-faint)]">Consumer state</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Backend Contract */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-label font-semibold text-[var(--foreground)]">Illustrative REST Backend Contract</span>
            <Badge variant="outline" size="sm">Backend Specification</Badge>
          </div>
          <p className="text-caption text-[var(--muted-foreground)] leading-relaxed">
            Note: This is an illustrative backend REST contract. Invin-UI DataTable does not mandate a specific API schema; your application can map any backend response format into DataTable props.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-caption">
            <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--secondary)]/40 border border-[var(--border)] space-y-1 font-mono">
              <span className="text-label font-bold text-[var(--accent)]">GET Request Example:</span>
              <pre className="text-data text-[var(--foreground)] overflow-x-auto whitespace-pre-wrap">
{`GET /api/incidents
  ?page=1
  &pageSize=10
  &sortBy=riskScore
  &sortOrder=desc
  &search=malware`}
              </pre>
            </div>
            <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--secondary)]/40 border border-[var(--border)] space-y-1 font-mono">
              <span className="text-label font-bold text-[var(--ok)]">JSON Response Example:</span>
              <pre className="text-data text-[var(--foreground)] overflow-x-auto whitespace-pre-wrap">
{`{
  "items": [ ...10 incident records ],
  "totalCount": 47,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* Technical Architecture Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-1.5 text-caption">
            <span className="text-label font-semibold text-[var(--foreground)]">0-Indexed vs 1-Indexed Pagination</span>
            <p className="text-[var(--muted-foreground)] leading-relaxed">
              DataTable represents its <code className="text-data font-mono text-[var(--accent)]">page</code> state internally as <strong>0-indexed</strong> (first page is <code className="text-data font-mono text-[var(--accent)]">0</code>). In contrast, most REST APIs use 1-indexed pagination (<code className="text-data font-mono text-[var(--accent)]">?page=1</code>). Always convert when communicating:
            </p>
            <code className="block p-2 rounded bg-[var(--secondary)] font-mono text-[var(--accent)]">
              const apiPage = tablePage + 1;
            </code>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-1.5 text-caption">
            <span className="text-label font-semibold text-[var(--foreground)]">Event Strategy: Callbacks vs onStateChange</span>
            <p className="text-[var(--muted-foreground)] leading-relaxed">
              DataTable supports individual callbacks (<code className="text-data font-mono text-[var(--accent)]">onPageChange</code>, <code className="text-data font-mono text-[var(--accent)]">onSortChange</code>, <code className="text-data font-mono text-[var(--accent)]">onSearchChange</code>) or a unified <code className="text-data font-mono text-[var(--accent)]">onStateChange</code>. Choose <strong>one</strong> strategy. Do not wire both simultaneously, as doing so triggers duplicate API requests.
            </p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-1.5 text-caption">
            <span className="text-label font-semibold text-[var(--foreground)]">Request Cancellation with AbortController</span>
            <p className="text-[var(--muted-foreground)] leading-relaxed">
              When users change pages or type search terms rapidly, previous requests can finish out-of-order and overwrite newer data. Always instantiate an <code className="text-data font-mono text-[var(--accent)]">AbortController</code> in your <code className="text-data font-mono text-[var(--accent)]">useEffect</code> cleanup to cancel superseded requests. Additionally, guard state setters and loading state resets with <code className="text-data font-mono text-[var(--accent)]">if (!controller.signal.aborted)</code> in <code className="text-data font-mono text-[var(--accent)]">finally</code> so aborted requests cannot clear active loading indicators prematurely.
            </p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-1.5 text-caption">
            <span className="text-label font-semibold text-[var(--foreground)]">Loading vs isFetching States</span>
            <p className="text-[var(--muted-foreground)] leading-relaxed">
              Use <code className="text-data font-mono text-[var(--accent)]">loading={'true'}</code> only during initial mount when no data exists. For page transitions, sorting, and refreshes, use <code className="text-data font-mono text-[var(--accent)]">isFetching={'true'}</code> so existing rows stay visible without UI flickering.
            </p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-1.5 text-caption md:col-span-2">
            <span className="text-label font-semibold text-[var(--foreground)]">Server-Side Pagination vs Server-Filtered Datasets</span>
            <p className="text-[var(--muted-foreground)] leading-relaxed">
              Clarify your backend architecture contract:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[var(--muted-foreground)]">
              <li>
                <strong>Fully Server-Side Pagination (Pattern B — shown here):</strong> Backend returns <em>only</em> the requested page slice (<code className="text-data font-mono text-[var(--accent)]">data.length === pageSize</code>) plus total record count (<code className="text-data font-mono text-[var(--accent)]">totalCount</code>). Requires <code className="text-data font-mono text-[var(--accent)]">manualPagination={`{true}`}</code>.
              </li>
              <li>
                <strong>Server-Filtered with Client Pagination (Pattern A):</strong> Backend filters the entire dataset but returns <em>all</em> matching rows in <code className="text-data font-mono text-[var(--accent)]">data</code>, and DataTable manages pagination locally (<code className="text-data font-mono text-[var(--accent)]">manualPagination={`{false}`}</code>). See <a href="?demo=advanced-filter#advanced-filter-section-15" className="text-[var(--accent)] underline hover:opacity-80">AdvancedFilter Section 15</a>.
              </li>
            </ul>
          </div>
        </div>

        {/* Integration Checklist */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5">
          <span className="text-label font-semibold text-[var(--foreground)]">Pre-Flight REST Integration Checklist</span>
          <ul className="space-y-1.5 text-caption text-[var(--muted-foreground)]">
            <li className="flex items-start gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0 mt-0.5" />
              <span>
                <strong>Configure modular server flags independently:</strong> Enable <code className="text-data font-mono text-[var(--accent)]">manualPagination</code> when pagination is handled by the backend, <code className="text-data font-mono text-[var(--accent)]">manualSorting</code> when sorting is handled by the backend, and <code className="text-data font-mono text-[var(--accent)]">manualFiltering</code> when search/filtering is handled by the backend. Each flag bypasses its corresponding client-side processing pass (this demo enables all three because the mock backend implements all three operations).
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
              <span>Configure <code className="text-data font-mono text-[var(--accent)]">searchDebounce={300}</code> on DataTable to avoid redundant network request churn while typing.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
              <span>Supply <code className="text-data font-mono text-[var(--accent)]">totalCount</code> from backend response so pagination buttons calculate total pages accurately.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
              <span>Map 0-indexed table page to 1-indexed API query: <code className="text-data font-mono text-[var(--accent)]">apiPage = page + 1</code>.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
              <span>Reset page state to <code className="text-data font-mono text-[var(--accent)]">0</code> whenever search queries or column filters change.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
              <span>Implement request cancellation via <code className="text-data font-mono text-[var(--accent)]">AbortController</code> to prevent race conditions.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
              <span>Handle API errors in consumer React state with an external Alert banner and retry mechanism.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// VIRTUALIZATION
// ═══════════════════════════════════════════════════════════════════════════════

const VIRTUALIZATION_CODE = `import { DataTable } from 'invin-uix/ui/data-table';

const columns = [
  { id: 'id', header: 'Log ID', accessor: 'id' },
  { id: 'event', header: 'Event', accessor: 'event' },
  { id: 'severity', header: 'Severity', accessor: 'severity' },
];

// logs has 1000+ rows — only the visible slice gets mounted to the DOM
<DataTable
  columns={columns}
  data={logs}
  rowKey="id"
  virtualized
  estimatedRowHeight={40}
  overscan={8}
  maxHeight="360px"
  paginated={false}
/>`;

function VirtualizationExample() {
  return (
    <div className="space-y-3">
      <p className="text-caption text-[var(--muted-foreground)]">{bigLogData.length.toLocaleString()} rows — only the visible slice is mounted to the DOM.</p>
      <DataTable
        columns={[
          { id: 'id', header: 'Log ID', accessor: 'id', width: '110px' },
          { id: 'event', header: 'Event', accessor: 'event' },
          { id: 'source', header: 'Source', accessor: 'source' },
          { id: 'severity', header: 'Severity', accessor: 'severity', cell: ({ value }) => <SeverityBadge value={value} /> },
          { id: 'timestamp', header: 'Timestamp', accessor: 'timestamp' },
        ]}
        data={bigLogData}
        rowKey="id"
        virtualized
        estimatedRowHeight={40}
        overscan={8}
        maxHeight="360px"
        paginated={false}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// INFO BAR
// ═══════════════════════════════════════════════════════════════════════════════

const INFO_BAR_CODE = `import { useState } from 'react';
import { DataTable } from 'invin-uix/ui/data-table';

const columns = [
  { id: 'id', header: 'ID', accessor: 'id' },
  { id: 'severity', header: 'Severity', accessor: 'severity',
    filterable: true, filterConfig: { type: 'select', options: ['critical', 'high', 'medium', 'low'] } },
];

const data = [
  { id: 'INC-1001', severity: 'critical' },
  { id: 'INC-1002', severity: 'high' },
];

function InfoBarTable() {
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);

  return (
    // 'auto' (the default) only shows the bar once there's something to report:
    // active filters, an active quick filter, or a non-empty selection.
    <DataTable
      columns={columns}
      data={data}
      rowKey="id"
      showInfoBar="auto"
      infoBarPosition="top"
      selectable
      selectedKeys={selectedKeys}
      onSelectionChange={setSelectedKeys}
      columnFilterable
      columnFilters={columnFilters}
      onColumnFiltersChange={setColumnFilters}
      paginated={false}
    />
  );
}`;

function InfoBarExample() {
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [showInfoBar, setShowInfoBar] = useState('auto');
  const [infoBarPosition, setInfoBarPosition] = useState('top');
  const columns = useMemo(() => incidentColumns({
    severity: { filterable: true, filterConfig: { type: 'select', options: SEVERITIES } },
  }), []);

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-caption text-[var(--muted-foreground)]">showInfoBar:</span>
        {['auto', true].map((mode) => (
          <Button key={String(mode)} size="sm" variant={showInfoBar === mode ? 'secondary' : 'ghost'} onClick={() => setShowInfoBar(mode)}>
            {String(mode)}
          </Button>
        ))}
        <span className="text-caption text-[var(--muted-foreground)] ml-2">infoBarPosition:</span>
        {['top', 'bottom'].map((pos) => (
          <Button key={pos} size="sm" variant={infoBarPosition === pos ? 'secondary' : 'ghost'} onClick={() => setInfoBarPosition(pos)}>
            {pos}
          </Button>
        ))}
      </div>
      <p className="text-caption text-[var(--muted-foreground)]">
        {showInfoBar === 'auto'
          ? "'auto' — the bar is hidden until there's something to report: select rows or add a column filter below to see it appear."
          : "true — the bar is always shown, regardless of selection or filter state."}
      </p>
      <DataTable
        columns={columns}
        data={incidents}
        rowKey="id"
        showInfoBar={showInfoBar}
        infoBarPosition={infoBarPosition}
        selectable
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        columnFilterable
        columnFilters={columnFilters}
        onColumnFiltersChange={setColumnFilters}
        paginated={false}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// KEYBOARD NAVIGATION
// ═══════════════════════════════════════════════════════════════════════════════

const KEYBOARD_NAV_CODE = `import { useState } from 'react';
import { DataTable } from 'invin-uix/ui/data-table';

const columns = [
  { id: 'id', header: 'ID', accessor: 'id' },
  { id: 'title', header: 'Title', accessor: 'title' },
  { id: 'status', header: 'Status', accessor: 'status' },
];

const data = [
  { id: 'INC-1001', title: 'Unauthorized SSH login attempt', status: 'open' },
  { id: 'INC-1002', title: 'Malware signature detected on endpoint', status: 'investigating' },
];

function KeyboardNavTable() {
  const [focusedCell, setFocusedCell] = useState(null);

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey="id"
      keyboardNavigation
      focusedCell={focusedCell}
      onFocusedCellChange={setFocusedCell}
      paginated={false}
    />
  );
}`;

const KBD_CLASS = 'px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--secondary)] text-xs font-mono';

function KeyboardNavExample() {
  const [focusedCell, setFocusedCell] = useState(null);

  return (
    <div className="space-y-3">
      <p className="text-caption text-[var(--muted-foreground)] flex items-center gap-1.5">
        <Keyboard size={14} weight="bold" /> Click a cell, then use the keyboard to move focus:
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-[var(--muted-foreground)]">
        <span className="flex items-center gap-1"><kbd className={KBD_CLASS}>↑</kbd><kbd className={KBD_CLASS}>↓</kbd><kbd className={KBD_CLASS}>←</kbd><kbd className={KBD_CLASS}>→</kbd> move one cell</span>
        <span className="flex items-center gap-1"><kbd className={KBD_CLASS}>Tab</kbd> / <kbd className={KBD_CLASS}>Shift+Tab</kbd> next / previous cell</span>
        <span className="flex items-center gap-1"><kbd className={KBD_CLASS}>Home</kbd> / <kbd className={KBD_CLASS}>End</kbd> first / last cell in row</span>
        <span className="flex items-center gap-1"><kbd className={KBD_CLASS}>Page Up</kbd> / <kbd className={KBD_CLASS}>Page Down</kbd> jump a page</span>
        <span className="flex items-center gap-1"><kbd className={KBD_CLASS}>Esc</kbd> clear focus</span>
      </div>
      <DataTable columns={incidentColumns()} data={incidents} rowKey="id" keyboardNavigation focusedCell={focusedCell} onFocusedCellChange={setFocusedCell} paginated={false} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN DEMO PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function DataTableAdvancedDemo() {
  return (
    <ComponentPage
      name="DataTable — Advanced"
      description="Aggregate summary rows, fully server-driven pagination/sorting/filtering, row virtualization for large datasets, the unified info bar, and arrow-key keyboard navigation."
      importCode={`import { DataTable } from 'invin-uix/ui/data-table';`}
    >
      <PlaygroundSection title="Summary / Aggregate Row" description="Built-in aggregate functions plus fully custom summary cells." code={SUMMARY_ROW_CODE}>
        <SummaryRowExample />
      </PlaygroundSection>

      <PlaygroundSection
        title="REST API Integration Recipe"
        description="Comprehensive integration guide for connecting DataTable to a REST API backend with server-side pagination, sorting, global search, background fetching (isFetching), abort cancellation, and consumer-handled error recovery."
        code={REST_API_CODE}
      >
        <RestApiRecipeExample />
      </PlaygroundSection>

      <PlaygroundSection title="Virtualization" description="Render only the visible rows for very large datasets." code={VIRTUALIZATION_CODE}>
        <VirtualizationExample />
      </PlaygroundSection>

      <PlaygroundSection title="Info Bar" description="A unified status bar for filter/selection context — shown automatically by default." code={INFO_BAR_CODE}>
        <InfoBarExample />
      </PlaygroundSection>

      <PlaygroundSection title="Keyboard Navigation" description="Arrow-key cell navigation with Tab, Home, End, and Page Up/Down." code={KEYBOARD_NAV_CODE}>
        <KeyboardNavExample />
      </PlaygroundSection>

      <div className="space-y-8">
        <h2 className="text-[var(--foreground)] font-[700] tracking-[-0.02em] text-lg">API Reference</h2>

        <PropsTable
          title="Summary Row"
          props={[
            { name: 'showSummary', type: 'boolean', default: 'false', description: 'Show the summary/aggregate row' },
            { name: 'summaryPosition', type: "'top' | 'bottom' | 'both'", default: "'bottom'", description: 'Summary row placement' },
            { name: 'summaryData', type: 'Record<string, unknown>', default: '—', description: 'Override auto-calculated values' },
            { name: 'summaryLabel', type: 'string', default: "'Summary'", description: "First cell's label" },
            { name: 'summaryClassName', type: 'string', default: '—', description: 'Class for the summary row' },
            { name: 'aggregateFromAllData', type: 'boolean', default: 'false', description: 'Aggregate full data vs. visible/filtered only' },
          ]}
        />

        <PropsTable
          title="Server-Side Mode"
          props={[
            { name: 'manualPagination', type: 'boolean', default: 'false', description: 'Disable client-side pagination' },
            { name: 'manualSorting', type: 'boolean', default: 'false', description: 'Disable client-side sorting' },
            { name: 'manualFiltering', type: 'boolean', default: 'false', description: 'Disable client-side filtering' },
            { name: 'totalCount', type: 'number', default: '—', description: 'Total row count for server pagination' },
            { name: 'pageCount', type: 'number', default: '—', description: 'Total page count (alternative to totalCount)' },
            { name: 'isFetching', type: 'boolean', default: 'false', description: 'Shows non-blocking background fetch indicator during refetch without hiding existing rows' },
            { name: 'onStateChange', type: '(state: TableState) => void', default: '—', description: 'Fires on any state change with the full table state: { pagination: { page, pageSize }, sorting, search, selectedKeys, columnFilters, advancedFilter? }. advancedFilter is present when advancedFilterEnabled is true.' },
          ]}
        />

        <PropsTable
          title="Virtualization"
          props={[
            { name: 'virtualized', type: 'boolean', default: 'false', description: 'Virtualize row rendering' },
            { name: 'estimatedRowHeight', type: 'number', default: '48 / 40 dense', description: 'Estimated row height in px' },
            { name: 'overscan', type: 'number', default: '5', description: 'Rows rendered outside the viewport' },
          ]}
        />

        <PropsTable
          title="Info Bar"
          props={[
            { name: 'showInfoBar', type: "boolean | 'auto'", default: "'auto'", description: "'auto' shows the bar only when there's active context (selection, quick filter, or column filters); true always shows it; false disables it entirely" },
            { name: 'infoBarPosition', type: "'top' | 'bottom'", default: "'top'", description: 'Info bar placement' },
          ]}
        />

        <PropsTable
          title="Keyboard Navigation"
          props={[
            { name: 'keyboardNavigation', type: 'boolean', default: 'false', description: 'Enable arrow-key cell navigation' },
            { name: 'focusedCell', type: '{ rowIndex, columnId } | null', default: '—', description: 'Controlled focused cell' },
            { name: 'onFocusedCellChange', type: '(cell) => void', default: '—', description: 'Focused cell change callback' },
          ]}
        />
      </div>

      {/* ─── Related Filtering & Search Guides ─── */}
      <div className="space-y-3 pt-6 border-t border-[var(--border)]">
        <h3 className="text-label font-semibold text-[var(--foreground)]">Related Filtering &amp; Search Guides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <a
            href="?demo=filter-ecosystem"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                Filter Ecosystem Hub →
              </span>
              <Badge variant="outline" size="sm">Architecture</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Complete filtering architecture, combined four-tier integration, query adapters and serialization.
            </p>
          </a>

          <a
            href="?demo=data-table-search"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                DataTable Search &amp; Filtering →
              </span>
              <Badge variant="outline" size="sm">Operational</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Global Search, debounce, highlighting and Quick Filters.
            </p>
          </a>

          <a
            href="?demo=advanced-filter"
            className="group block rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                AdvancedFilter Component →
              </span>
              <Badge variant="outline" size="sm">Component Manual</Badge>
            </div>
            <p className="text-caption text-[var(--muted-foreground)]">
              Standalone AdvancedFilter UI, display modes, field configuration and custom editors.
            </p>
          </a>
        </div>
      </div>
    </ComponentPage>
  );
}
