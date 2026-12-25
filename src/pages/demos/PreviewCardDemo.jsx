import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
} from '../../components/PlaygroundSection.jsx';
import { PreviewCard } from 'invin-uix/ui/preview-card';
import { Button } from 'invin-uix/ui/button';
import { Badge, StatusBadge } from 'invin-uix/ui/badge';
import { SearchInput } from 'invin-uix/ui/search-input';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Switch } from 'invin-uix/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from 'invin-uix/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
} from 'invin-uix/ui/drawer';
import { KeyValue } from 'invin-uix/ui/key-value';
import {
  Envelope,
  FilmStrip,
  Image,
  Sparkle,
  CopySimple,
  Trash,
  ArrowClockwise,
  Play,
} from 'invin-uix/ui/icons';

/* ─── Fictional poster generator — inline SVG data URIs, zero network calls ───
   Note: a data-URI <img> source is an isolated document with no access to the
   host page's CSS custom properties, so the small set of hex values below is
   unavoidable here (same carve-out as a standalone HTML srcDoc preview). */
function posterDataUri(label, from, to) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    '</linearGradient></defs>' +
    '<rect width="640" height="360" fill="url(#g)"/>' +
    `<text x="320" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="#ffffff" text-anchor="middle">${label}</text>` +
    '</svg>';
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}


/* ─── Sample sandboxed HTML — full-width, no dead side margins ─────────────── */
const WEEKLY_DIGEST_HTML = `<!doctype html>
<html>
  <body style="margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#f1f5f9;color:#0f172a;">
    <div style="width:100%;box-sizing:border-box;background:#111827;padding:18px 32px;color:#f8fafc;font-size:12px;letter-spacing:.08em;text-transform:uppercase;">Acme Platform Ops</div>
    <div style="width:100%;box-sizing:border-box;padding:32px;">
      <h1 style="margin:0 0 10px;font-size:26px;">Weekly operations digest</h1>
      <p style="margin:0 0 22px;color:#475569;line-height:1.55;font-size:15px;">Seat usage, export jobs, and workspace health for Acme Corp, Dec 15 to Dec 21.</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        <tr>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;color:#64748b;font-size:13px;">Active seats</td>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;text-align:right;font-weight:600;font-size:14px;">128 / 150</td>
        </tr>
        <tr>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;color:#64748b;font-size:13px;">Scheduled exports</td>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;text-align:right;font-weight:600;font-size:14px;">6 pending</td>
        </tr>
      </table>
      <span style="display:inline-block;background:#2563eb;color:#ffffff;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px;">Open full report</span>
    </div>
  </body>
</html>`;

const HEALTH_REPORT_HTML = `<!doctype html>
<html>
  <body style="margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#f1f5f9;color:#0f172a;">
    <div style="width:100%;box-sizing:border-box;background:#0f766e;padding:18px 32px;color:#f0fdfa;font-size:12px;letter-spacing:.08em;text-transform:uppercase;">Northwind Success</div>
    <div style="width:100%;box-sizing:border-box;padding:32px;">
      <h1 style="margin:0 0 10px;font-size:26px;">Customer health report</h1>
      <p style="margin:0 0 22px;color:#475569;line-height:1.55;font-size:15px;">Adoption and support trends for Northwind's top accounts this quarter.</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        <tr>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;color:#64748b;font-size:13px;">Healthy accounts</td>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;text-align:right;font-weight:600;font-size:14px;">212 / 240</td>
        </tr>
        <tr>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;color:#64748b;font-size:13px;">Open escalations</td>
          <td style="padding:12px 0;border-top:1px solid #e2e8f0;text-align:right;font-weight:600;font-size:14px;">3</td>
        </tr>
      </table>
      <span style="display:inline-block;background:#0f766e;color:#ffffff;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px;">View account list</span>
    </div>
  </body>
</html>`;

/* ─── Gallery data (Use case 1 — browse, filter, select) ────────────────────── */
const GALLERY_ITEMS = [
  {
    id: 'g1',
    type: 'html',
    status: 'active',
    title: 'Weekly Ops Digest',
    subtitle: 'HTML layout · sandboxed',
    description: 'Scaled, sandboxed HTML preview — the iframe fills the card with no dead margins.',
    html: WEEKLY_DIGEST_HTML,
  },
  {
    id: 'g2',
    type: 'video',
    status: 'active',
    badgeLabel: 'New',
    title: 'Platform Walkthrough',
    subtitle: 'Video module',
    description: 'Interactive overview covering workspace setup, roles, and reporting.',
    duration: '4 min',
    poster: posterDataUri('WALKTHROUGH', '#1d4ed8', '#0891b2'),
  },
  {
    id: 'g3',
    type: 'image',
    status: 'draft',
    title: 'Access Review Deck',
    subtitle: 'Slide export',
    description: 'Quarterly access review slides, exported as a flattened image preview.',
    poster: posterDataUri('ACCESS REVIEW', '#7c3aed', '#db2777'),
  },
  {
    id: 'g4',
    type: 'image',
    status: 'active',
    title: 'Northwind Integration Map',
    subtitle: 'Architecture diagram',
    description: 'High-level diagram of the Northwind workspace integration surface.',
    poster: posterDataUri('INTEGRATION MAP', '#0f766e', '#65a30d'),
  },
  {
    id: 'g5',
    type: 'video',
    status: 'paused',
    title: 'Incident Response Drill',
    subtitle: 'Video module',
    description: 'Tabletop walkthrough of the on-call escalation path.',
    duration: '7 min',
    poster: posterDataUri('RESPONSE DRILL', '#b45309', '#dc2626'),
  },
  {
    id: 'g6',
    type: 'html',
    status: 'active',
    title: 'Customer Health Report',
    subtitle: 'HTML layout · sandboxed',
    description: 'Full-width account health summary rendered from a sandboxed template.',
    html: HEALTH_REPORT_HTML,
  },
];

const FORMAT_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'html', label: 'HTML' },
  { value: 'video', label: 'Video' },
  { value: 'image', label: 'Image' },
];

const ASPECT_OPTIONS = [
  { value: '16/9', label: '16:9' },
  { value: '4/3', label: '4:3' },
  { value: '3/2', label: '3:2' },
  { value: '1/1', label: '1:1' },
];

function iconForType(type) {
  if (type === 'html') return <Envelope size={15} weight="bold" />;
  if (type === 'video') return <FilmStrip size={15} weight="bold" />;
  return <Image size={15} weight="bold" />;
}

/* ─── Asset library data (Use case 2 — duplicate, delete, replace, RTL) ─────── */
const INITIAL_ASSETS = [
  {
    id: 'a1',
    type: 'html',
    title: 'Customer Health Report',
    subtitle: 'HTML layout · sandboxed',
    description: 'Duplicate this template before customizing it for another account segment.',
    html: HEALTH_REPORT_HTML,
  },
  {
    id: 'a2',
    type: 'image',
    title: 'Northwind Rollout Poster',
    subtitle: 'Image asset',
    description: 'Internal rollout announcement poster for the Northwind workspace.',
    poster: posterDataUri('ROLLOUT POSTER', '#9333ea', '#2563eb'),
  },
  {
    id: 'a3',
    type: 'image',
    title: 'Legacy Export Thumbnail',
    subtitle: 'Image asset',
    description: 'This asset reference is stale. Use Replace asset to restore a valid preview.',
    // No poster — PreviewCard renders its built-in fallback instead of a failed image load.
    broken: true,
  },
  {
    id: 'a4',
    type: 'image',
    dir: 'rtl',
    title: 'ملخص الوصول الشهري',
    subtitle: 'صورة · يمين إلى يسار',
    description: 'نموذج بيانات افتراضي يوضح دعم الاتجاه من اليمين إلى اليسار في بطاقة المعاينة.',
    poster: posterDataUri('MONTHLY ACCESS', '#0e7490', '#4338ca'),
  },
];

export default function PreviewCardDemo() {
  /* Gallery — search, format filter, aspect ratio, loading toggle, multi-select */
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [aspectRatio, setAspectRatio] = useState('16/9');
  const [showLoading, setShowLoading] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  /* Shared preview Dialog + insights Drawer */
  const [previewItem, setPreviewItem] = useState(null);
  const [insightsItem, setInsightsItem] = useState(null);

  /* Asset library — duplicate, delete, replace, reset */
  const [assets, setAssets] = useState(INITIAL_ASSETS);
  const [hasDeleted, setHasDeleted] = useState(false);

  const filteredGallery = GALLERY_ITEMS.filter(
    (item) =>
      (typeFilter === 'all' || item.type === typeFilter) &&
      item.title.toLowerCase().includes(query.toLowerCase())
  );

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const duplicateAsset = (id) => {
    setAssets((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      if (index === -1) return prev;
      const source = prev[index];
      const copy = {
        ...source,
        id: `${id}-copy-${Date.now().toString(36)}`,
        title: `${source.title} (Copy)`,
      };
      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)];
    });
  };

  const deleteAsset = (id) => {
    setAssets((prev) => prev.filter((item) => item.id !== id));
    setHasDeleted(true);
  };

  const replaceAsset = (id) => {
    setAssets((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              broken: false,
              poster: posterDataUri('REPLACEMENT ASSET', '#1d4ed8', '#4f46e5'),
              description: 'Preview restored after replacing the broken asset reference.',
            }
          : item
      )
    );
  };

  const resetGallery = () => {
    setAssets(INITIAL_ASSETS);
    setHasDeleted(false);
  };

  return (
    <ComponentPage
      name="Preview Card"
      description="Aspect-locked media card for galleries, template libraries, and sandboxed previews. Renders images, videos, or scaled static HTML inside a fixed-ratio frame, with graceful fallbacks, overflow actions, and composable footer slots for selection and workflow controls."
      importCode={`import { PreviewCard } from 'invin-uix/ui/preview-card';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <PlaygroundSection
        title="Media & Template Gallery"
        description="Search by name, filter by format, switch the aspect ratio applied to every card, preview the loading skeleton, and enable multi-select to build a working selection with a live selected-count bar."
        code={`import { useState } from 'react';
import { PreviewCard } from 'invin-uix/ui/preview-card';
import { SearchInput } from 'invin-uix/ui/search-input';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Switch } from 'invin-uix/ui/switch';
import { Button } from 'invin-uix/ui/button';
import { StatusBadge } from 'invin-uix/ui/badge';
import { Envelope, FilmStrip, Image } from 'invin-uix/ui/icons';

const TEMPLATES = [
  { id: 't1', type: 'html', status: 'active', title: 'Weekly Ops Digest', subtitle: 'HTML layout', description: 'Full-width, sandboxed email summary.', html: WEEKLY_DIGEST_HTML },
  { id: 't2', type: 'video', status: 'active', title: 'Platform Walkthrough', subtitle: 'Video module', description: 'Interactive workspace setup overview.', duration: '4 min', poster: '/posters/walkthrough.svg' },
  { id: 't3', type: 'image', status: 'draft', title: 'Access Review Deck', subtitle: 'Slide export', description: 'Quarterly access review slides.', poster: '/posters/access-review.svg' },
];

function TemplateGallery() {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'html' | 'video' | 'image'
  const [aspectRatio, setAspectRatio] = useState('16/9'); // '16/9' | '4/3' | '3/2' | '1/1'
  const [loading, setLoading] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [previewItem, setPreviewItem] = useState(null); // render your own <Dialog> from this
  const [insightsItem, setInsightsItem] = useState(null); // render your own <Drawer> from this

  const filtered = TEMPLATES.filter(
    (item) => (typeFilter === 'all' || item.type === typeFilter)
      && item.title.toLowerCase().includes(query.toLowerCase())
  );

  const toggleSelect = (id) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <>
      <SearchInput
        placeholder="Search templates..."
        value={query}
        onChange={setQuery}
        onClear={() => setQuery('')}
      />

      <SegmentedControl
        aria-label="Filter by format"
        options={[
          { value: 'all', label: 'All' },
          { value: 'html', label: 'HTML' },
          { value: 'video', label: 'Video' },
          { value: 'image', label: 'Image' },
        ]}
        value={typeFilter}
        onValueChange={setTypeFilter}
      />

      <SegmentedControl
        aria-label="Aspect ratio"
        options={[
          { value: '16/9', label: '16:9' },
          { value: '4/3', label: '4:3' },
          { value: '3/2', label: '3:2' },
          { value: '1/1', label: '1:1' },
        ]}
        value={aspectRatio}
        onValueChange={setAspectRatio}
      />

      <Switch checked={loading} onCheckedChange={setLoading} aria-label="Loading skeleton" />
      <Switch checked={selectMode} onCheckedChange={setSelectMode} aria-label="Select mode" />

      {selectMode && <p>{selectedIds.length} of {filtered.length} selected</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {filtered.map((item) => (
          <PreviewCard
            key={item.id}
            title={item.title}
            subtitle={item.subtitle}
            leadingIcon={
              item.type === 'html' ? <Envelope weight="bold" />
              : item.type === 'video' ? <FilmStrip weight="bold" />
              : <Image weight="bold" />
            }
            aspectRatio={aspectRatio}
            loading={loading}
            selected={selectMode && selectedIds.includes(item.id)}
            html={item.type === 'html' ? item.html : undefined}
            isVideo={item.type === 'video'}
            src={item.type !== 'html' ? item.poster : undefined}
            duration={item.duration}
            description={item.description}
            onPreview={() => setPreviewItem(item)}
            footer={
              selectMode ? (
                <Button
                  size="sm"
                  variant={selectedIds.includes(item.id) ? 'primary' : 'outline'}
                  onClick={() => toggleSelect(item.id)}
                >
                  {selectedIds.includes(item.id) ? 'Selected' : 'Select'}
                </Button>
              ) : (
                <div className="flex w-full items-center justify-between gap-2">
                  <StatusBadge status={item.status} />
                  <Button size="sm" variant="ghost" onClick={() => setInsightsItem(item)}>
                    Insights
                  </Button>
                </div>
              )
            }
          />
        ))}
      </div>
    </>
  );
}`}
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="sm:max-w-xs sm:flex-1">
            <SearchInput
              placeholder="Search templates…"
              value={query}
              onChange={setQuery}
              onClear={() => setQuery('')}
              size="sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              aria-label="Filter by format"
              options={FORMAT_FILTERS}
              value={typeFilter}
              onValueChange={setTypeFilter}
              size="sm"
            />
            <SegmentedControl
              aria-label="Aspect ratio"
              options={ASPECT_OPTIONS}
              value={aspectRatio}
              onValueChange={setAspectRatio}
              size="sm"
            />
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2">
            <Switch
              checked={showLoading}
              onCheckedChange={setShowLoading}
              size="sm"
              aria-label="Toggle loading skeleton"
            />
            <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
              Loading skeleton
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              checked={selectMode}
              onCheckedChange={(checked) => {
                setSelectMode(checked);
                if (!checked) setSelectedIds([]);
              }}
              size="sm"
              aria-label="Toggle select mode"
            />
            <span className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
              Select mode
            </span>
          </div>
        </div>

        {selectMode && (
          <div className="mb-4 flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)] px-3.5 py-2">
            <span className="text-[length:var(--text-label)] text-[var(--foreground)]">
              {selectedIds.length} of {filteredGallery.length} selected
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedIds(filteredGallery.map((item) => item.id))}
              >
                Select all
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={selectedIds.length === 0}
                onClick={() => setSelectedIds([])}
              >
                Clear
              </Button>
            </div>
          </div>
        )}

        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredGallery.map((item) => (
            <PreviewCard
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              leadingIcon={iconForType(item.type)}
              aspectRatio={aspectRatio}
              loading={showLoading}
              selected={selectMode && selectedIds.includes(item.id)}
              html={item.type === 'html' ? item.html : undefined}
              isVideo={item.type === 'video'}
              src={item.type !== 'html' ? item.poster : undefined}
              duration={item.duration}
              badge={item.badgeLabel ? <Badge variant="default" size="sm">{item.badgeLabel}</Badge> : undefined}
              description={item.description}
              onPreview={() => setPreviewItem(item)}
              footer={
                selectMode ? (
                  <Button
                    size="sm"
                    variant={selectedIds.includes(item.id) ? 'primary' : 'outline'}
                    onClick={() => toggleSelect(item.id)}
                  >
                    {selectedIds.includes(item.id) ? 'Selected' : 'Select'}
                  </Button>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2">
                    <StatusBadge status={item.status} />
                    <Button size="sm" variant="ghost" onClick={() => setInsightsItem(item)}>
                      <Sparkle size={13} weight="bold" />
                      Insights
                    </Button>
                  </div>
                )
              }
            />
          ))}
        </div>

        {filteredGallery.length === 0 && (
          <p className="m-0 text-[length:var(--text-label)] text-[var(--muted-foreground)]">
            No templates match "{query}".
          </p>
        )}
      </PlaygroundSection>

      <PlaygroundSection
        title="Duplicate, Delete & Replace Asset"
        description="Overflow actions mutate real state: Duplicate clones a card with a new id, Delete removes it and surfaces a Reset gallery control, and Replace asset swaps a broken image reference for a valid one. Includes a genuine right-to-left (dir='rtl') card."
        code={`import { useState } from 'react';
import { PreviewCard } from 'invin-uix/ui/preview-card';
import { Button } from 'invin-uix/ui/button';
import { StatusBadge } from 'invin-uix/ui/badge';
import { CopySimple, Trash, ArrowClockwise } from 'invin-uix/ui/icons';

const ASSETS = [
  { id: 'a1', type: 'html', title: 'Customer Health Report', subtitle: 'HTML layout', description: 'Duplicate before customizing for another segment.', html: HEALTH_REPORT_HTML },
  { id: 'a2', type: 'image', title: 'Northwind Rollout Poster', subtitle: 'Image asset', description: 'Internal rollout announcement poster.', poster: '/posters/rollout.svg' },
  { id: 'a3', type: 'image', title: 'Legacy Export Thumbnail', subtitle: 'Image asset', description: 'Stale reference — use Replace asset to restore it.', poster: '/posters/broken-ref.png', broken: true },
  { id: 'a4', type: 'image', dir: 'rtl', title: 'ملخص الوصول الشهري', subtitle: 'صورة · يمين إلى يسار', description: 'نموذج بيانات افتراضي للاتجاه من اليمين إلى اليسار.', poster: '/posters/monthly-ar.svg' },
];

function AssetLibrary() {
  const [assets, setAssets] = useState(ASSETS);
  const [hasDeleted, setHasDeleted] = useState(false);
  const [previewItem, setPreviewItem] = useState(null); // render your own <Dialog> from this

  const duplicate = (id) => {
    const index = assets.findIndex((a) => a.id === id);
    const copy = { ...assets[index], id: \`\${id}-copy-\${Date.now()}\`, title: \`\${assets[index].title} (Copy)\` };
    setAssets([...assets.slice(0, index + 1), copy, ...assets.slice(index + 1)]);
  };

  const remove = (id) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
    setHasDeleted(true);
  };

  const replaceAsset = (id) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, poster: '/posters/replacement.svg', broken: false } : a))
    );
  };

  const resetGallery = () => {
    setAssets(ASSETS);
    setHasDeleted(false);
  };

  return (
    <>
      {hasDeleted && (
        <Button size="sm" variant="outline" onClick={resetGallery}>
          Reset gallery
        </Button>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {assets.map((item) => (
          <PreviewCard
            key={item.id}
            title={item.title}
            subtitle={item.subtitle}
            dir={item.dir}
            src={item.poster}
            html={item.html}
            description={item.description}
            fallbackLabel="Asset unavailable — replace to restore"
            onPreview={() => setPreviewItem(item)}
            actions={[
              { id: 'dup', label: 'Duplicate', icon: <CopySimple weight="bold" />, onSelect: () => duplicate(item.id) },
              { id: 'del', label: 'Delete', icon: <Trash weight="bold" />, destructive: true, separatorBefore: true, onSelect: () => remove(item.id) },
            ]}
            footer={
              item.broken ? (
                <div className="flex w-full items-center justify-between gap-2">
                  <StatusBadge status="failed" text="Needs replacement" />
                  <Button size="sm" variant="secondary" onClick={() => replaceAsset(item.id)}>
                    <ArrowClockwise weight="bold" />
                    Replace asset
                  </Button>
                </div>
              ) : (
                <StatusBadge status="active" />
              )
            }
          />
        ))}
      </div>
    </>
  );
}`}
      >
        {hasDeleted && (
          <div className="mb-4 flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)] px-3.5 py-2">
            <span className="text-[length:var(--text-label)] text-[var(--foreground)]">
              Gallery has been edited.
            </span>
            <Button size="sm" variant="outline" onClick={resetGallery}>
              Reset gallery
            </Button>
          </div>
        )}

        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          {assets.map((item) => (
            <PreviewCard
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              dir={item.dir}
              leadingIcon={iconForType(item.type)}
              html={item.type === 'html' ? item.html : undefined}
              src={item.type !== 'html' ? item.poster : undefined}
              description={item.description}
              fallbackLabel="Asset unavailable — replace to restore"
              onPreview={() => setPreviewItem(item)}
              actions={[
                {
                  id: 'dup',
                  label: 'Duplicate',
                  icon: <CopySimple size={14} weight="bold" />,
                  onSelect: () => duplicateAsset(item.id),
                },
                {
                  id: 'del',
                  label: 'Delete',
                  icon: <Trash size={14} weight="bold" />,
                  destructive: true,
                  separatorBefore: true,
                  onSelect: () => deleteAsset(item.id),
                },
              ]}
              footer={
                item.broken ? (
                  <div className="flex w-full items-center justify-between gap-2">
                    <StatusBadge status="failed" text="Needs replacement" />
                    <Button size="sm" variant="secondary" onClick={() => replaceAsset(item.id)}>
                      <ArrowClockwise size={13} weight="bold" />
                      Replace asset
                    </Button>
                  </div>
                ) : (
                  <StatusBadge status="active" />
                )
              }
            />
          ))}
        </div>

        {assets.length === 0 && (
          <p className="m-0 text-[length:var(--text-label)] text-[var(--muted-foreground)]">
            All cards deleted.
            {' '}
            <Button size="sm" variant="ghost" className="h-auto p-0 align-baseline" onClick={resetGallery}>
              Reset gallery
            </Button>
          </p>
        )}
      </PlaygroundSection>

      <Dialog open={Boolean(previewItem)} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{previewItem?.title}</DialogTitle>
            <DialogDescription>{previewItem?.subtitle}</DialogDescription>
          </DialogHeader>

          {previewItem?.type === 'html' && (
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
              <iframe
                title={`${previewItem.title} full preview`}
                srcDoc={previewItem.html}
                sandbox=""
                className="h-[420px] w-full border-0 bg-white"
              />
            </div>
          )}

          {previewItem?.type === 'video' && (
            <div className="space-y-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
                <img src={previewItem.poster} alt={previewItem.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--foreground)]/10">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]/92 shadow-sm">
                    <Play size={22} weight="bold" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <KeyValue
                columns={3}
                size="sm"
                items={[
                  { label: 'Duration', value: previewItem.duration },
                  { label: 'Format', value: 'MP4, 1080p' },
                  { label: 'Captions', value: 'English, auto-generated' },
                ]}
              />
            </div>
          )}

          {previewItem?.type === 'image' && (
            previewItem.broken ? (
              <div className="flex h-[260px] w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-4 text-center text-[var(--muted-foreground)]">
                <Image size={28} weight="bold" aria-hidden="true" />
                <span className="text-[length:var(--text-label)]">
                  Preview unavailable — use Replace asset to restore it.
                </span>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
                <img
                  src={previewItem.poster}
                  alt={previewItem.title}
                  dir={previewItem.dir}
                  className="max-h-[420px] w-full object-contain"
                />
              </div>
            )
          )}
        </DialogContent>
      </Dialog>

      <Drawer open={Boolean(insightsItem)} onOpenChange={(open) => !open && setInsightsItem(null)}>
        <DrawerContent side="right" size="md">
          <DrawerHeader>
            <DrawerTitle>{insightsItem?.title}</DrawerTitle>
            <DrawerDescription>Usage summary for this template.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <KeyValue
              layout="horizontal"
              size="sm"
              items={[
                { label: 'Format', value: insightsItem?.type ? insightsItem.type.toUpperCase() : undefined },
                { label: 'Status', value: insightsItem?.status },
                { label: 'Views (30d)', value: '1,284' },
                { label: 'Shares', value: '42' },
                { label: 'Last opened by', value: 'Samira Chen' },
                { label: 'Workspace', value: 'Northwind', copyable: true },
                { label: 'Template ID', value: insightsItem?.id, mono: true, copyable: true },
              ]}
            />
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <PropsTable
        props={[
          { name: 'title', type: 'ReactNode', default: '—', description: 'Card heading', required: true },
          { name: 'subtitle', type: 'ReactNode', default: '—', description: 'Secondary line below the title' },
          { name: 'leadingIcon', type: 'ReactNode', default: '—', description: 'Icon shown beside the title (e.g. a format icon)' },
          { name: 'description', type: 'ReactNode', default: '—', description: 'Body text rendered below the media, clamped to 3 lines' },
          { name: 'metadata', type: 'ReactNode', default: '—', description: 'Key/value or custom block rendered under the description' },
          { name: 'src / html / media', type: 'string / string / ReactNode', default: '—', description: 'Preview source — html renders in a sandbox="" iframe' },
          { name: 'alt', type: 'string', default: "''", description: 'Accessible alt text for a src image' },
          { name: 'isVideo', type: 'boolean', default: 'false', description: 'Show centered play button overlay' },
          { name: 'duration', type: 'string', default: '—', description: 'Bottom-right duration pill' },
          { name: 'badge', type: 'ReactNode', default: '—', description: 'Badge rendered top-left of the media' },
          { name: 'aspectRatio', type: "'16/9' | '4/3' | '3/2' | '1/1'", default: "'16/9'", description: 'Locks the media container aspect ratio' },
          { name: 'actions', type: 'PreviewCardAction[]', default: '—', description: 'Overflow DropdownMenu actions (id, label, icon, onSelect, destructive, disabled, separatorBefore)' },
          { name: 'onPreview', type: '() => void', default: '—', description: 'Preview/zoom or play action callback' },
          { name: 'previewLabel', type: 'string', default: "'Preview {title}' / 'Play {title}'", description: 'Accessible label for the preview/play trigger' },
          { name: 'footer', type: 'ReactNode', default: '—', description: 'Footer slot for primary/secondary actions' },
          { name: 'selected', type: 'boolean', default: 'false', description: 'Highlights the card border for multi-select UIs' },
          { name: 'loading', type: 'boolean', default: 'false', description: 'Renders a skeleton placeholder instead of content' },
          { name: 'dir', type: "'rtl' | 'ltr'", default: '—', description: 'Right-to-left text direction for the header and body' },
          { name: 'fallbackIcon / fallbackLabel', type: "ReactNode / string", default: "— / 'Preview unavailable'", description: 'Shown when media fails to load or is absent' },
        ]}
      />
    </ComponentPage>
  );
}
