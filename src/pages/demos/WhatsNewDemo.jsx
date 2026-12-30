import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, AlertDescription } from 'invin-uix/ui/alert';
import { Badge } from 'invin-uix/ui/badge';
import { Card } from 'invin-uix/ui/card';
import { Button } from 'invin-uix/ui/button';
import { CopyButton } from 'invin-uix/ui/copy-button';
import { SearchInput } from 'invin-uix/ui/search-input';
import { SegmentedControl } from 'invin-uix/ui/segmented-control';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from 'invin-uix/ui/select';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from 'invin-uix/ui/collapsible';
import { EmptyState } from 'invin-uix/ui/empty-state';
import { ActionTile } from 'invin-uix/ui/action-tile';
import {
  ArrowRight,
  BookOpen,
  CaretCircleRight,
  CaretDown,
  CaretRight,
  Check,
  CheckCircle,
  LinkSimple,
  Palette,
  Sparkle,
  WarningCircle,
} from 'invin-uix/ui/icons';
import changelogData from '../../data/changelog.json';
import { useLibConfig } from '../../LibConfigContext.jsx';
import { markWhatsNewSeen } from '../../lib/whatsNewSeen.js';

// Published releases are always bundled from changelog.json.
// Optional local-only unreleased preview is loaded strictly in Vite dev mode
// from gitignored changelog.preview.json and is eliminated from production builds.
const previewModules = import.meta.env.DEV
  ? import.meta.glob('../../data/changelog.preview.json', { eager: true })
  : {};
const previewReleases = import.meta.env.DEV
  ? Object.values(previewModules).flatMap((m) => m?.default?.releases ?? m?.releases ?? [])
  : [];

const ALL_RELEASES = [
  ...previewReleases,
  ...changelogData.releases.filter((r) => r.status !== 'preview'),
].filter((r) => r.entries.length > 0 && (import.meta.env.DEV || r.status !== 'preview'));

const DEFAULT_OPEN_IDS = new Set(
  ALL_RELEASES[0]?.status === 'preview'
    ? ALL_RELEASES.slice(0, 2).map((r) => r.id)
    : ALL_RELEASES.slice(0, 1).map((r) => r.id)
);
const PAGE_STEP = 40;

const TYPE_META = {
  new: { label: 'New', variant: 'default' },
  enhanced: { label: 'Enhanced', variant: 'info' },
  changed: { label: 'Changed', variant: 'secondary' },
  fixed: { label: 'Fixed', variant: 'warning' },
  removed: { label: 'Removed', variant: 'destructive' },
  security: { label: 'Security', variant: 'destructive' },
};

const TYPE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'enhanced', label: 'Enhanced' },
  { value: 'changed', label: 'Changed' },
  { value: 'fixed', label: 'Fixed' },
];

/**
 * Group entries with the same (type, name) into one scannable row
 * so e.g. 4 Button fixes appear as one "Button" card with 4 bullets.
 */
function groupEntries(entries) {
  const groups = [];
  const byKey = new Map();
  for (const entry of entries) {
    const key = entry.name ? `${entry.type}::${entry.name.toLowerCase()}` : null;
    if (key && byKey.has(key)) {
      byKey.get(key).descriptions.push(entry.description);
    } else {
      const group = {
        type: entry.type,
        name: entry.name || '',
        demo: entry.demo,
        descriptions: [entry.description],
      };
      if (key) byKey.set(key, group);
      groups.push(group);
    }
  }
  return groups;
}

export default function WhatsNewDemo() {
  const libConfig = useLibConfig();
  const [searchParams] = useSearchParams();
  const targetVersion = searchParams.get('version');

  const [typeFilter, setTypeFilter] = useState('all');
  const [fromVersion, setFromVersion] = useState('all');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState(() => {
    const next = new Set(DEFAULT_OPEN_IDS);
    if (targetVersion) next.add(targetVersion);
    return next;
  });
  const [visibleLimits, setVisibleLimits] = useState({});
  const [copiedVersion, setCopiedVersion] = useState(null);

  // Clear the topbar unread dot once the user visits What's New
  useEffect(() => {
    markWhatsNewSeen(libConfig.version);
  }, [libConfig.version]);

  // Scroll to permalink version (?demo=whats-new&version=1.5.3)
  useEffect(() => {
    if (!targetVersion) return;
    const el = document.getElementById(`release-${targetVersion}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [targetVersion]);

  const isFiltering = typeFilter !== 'all' || fromVersion !== 'all' || query.trim().length > 0;

  const releasedVersions = useMemo(
    () => ALL_RELEASES.filter((r) => r.status !== 'preview'),
    []
  );

  // "Upgrading from X" shows every release strictly newer than X
  const filteredReleases = useMemo(() => {
    const q = query.trim().toLowerCase();
    const fromIdx =
      fromVersion === 'all' ? ALL_RELEASES.length : ALL_RELEASES.findIndex((r) => r.id === fromVersion);
    const slice = fromIdx > 0 ? ALL_RELEASES.slice(0, fromIdx) : fromIdx === 0 ? [] : ALL_RELEASES;

    return slice
      .map((release) => {
        const entries = release.entries.filter((entry) => {
          if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
          if (!q) return true;
          return (
            (entry.name && entry.name.toLowerCase().includes(q)) ||
            entry.description.toLowerCase().includes(q) ||
            release.version.toLowerCase().includes(q)
          );
        });
        return { ...release, entries, grouped: groupEntries(entries) };
      })
      .filter((r) => r.entries.length > 0);
  }, [typeFilter, fromVersion, query]);

  const totalMatches = useMemo(
    () => filteredReleases.reduce((sum, r) => sum + r.entries.length, 0),
    [filteredReleases]
  );

  const toggleRelease = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded =
    filteredReleases.length > 0 && filteredReleases.every((r) => openIds.has(r.id));

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(filteredReleases.map((r) => r.id)));
    }
  };

  const handleLoadMore = (id) => {
    setVisibleLimits((prev) => ({
      ...prev,
      [id]: (prev[id] ?? PAGE_STEP) + PAGE_STEP,
    }));
  };

  const handleCopyLink = async (e, id) => {
    e.stopPropagation();
    const url = `${window.location.origin}/components?demo=whats-new&version=${encodeURIComponent(id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedVersion(id);
      setTimeout(() => setCopiedVersion((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[var(--foreground)] font-[700] tracking-[-0.02em] text-xl">
            What&apos;s New &amp; Changelog
          </h2>
          <Badge variant="default" size="sm">
            v{libConfig.version} latest
          </Badge>
          <Badge variant="secondary" size="sm">
            {libConfig.componentCountDisplay} components
          </Badge>
        </div>
        <p className="max-w-3xl text-[length:var(--text-body)] leading-relaxed text-[var(--muted-foreground)]">
          Release notes for new and upgrading developers. Jump into guides if you&apos;re new,
          or pick your installed version below to see everything released since then.
        </p>
      </div>

      {/* Onboarding Quick Paths (New Users) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <ActionTile
          icon={<CaretCircleRight size={18} weight="bold" />}
          iconTone="accent"
          title="New to invin-uix?"
          description="Install tokens, fonts, and build your first screen."
          href="/components?demo=getting-started"
        />
        <ActionTile
          icon={<BookOpen size={18} weight="bold" />}
          iconTone="info"
          title="UI Guide & Tokens"
          description="Semantic OKLCH colors, icons, motion, and a11y rules."
          href="/components?demo=ui-guide"
        />
        <ActionTile
          icon={<Palette size={18} weight="bold" />}
          iconTone="success"
          title="Live Showcase"
          description="Explore components composed in real layouts."
          href="/components?demo=showcase"
        />
      </div>

      {/* Upgrade Callout (Existing Users) */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5">
            <CheckCircle
              size={18}
              weight="bold"
              className="mt-0.5 shrink-0 text-[var(--ok)]"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="m-0 text-[length:var(--text-label)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                Upgrading to latest published (v{libConfig.version})
              </p>
              <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                Recent releases are additive and backward-compatible.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--secondary)]/60 px-3 py-1.5">
            <code className="font-mono text-[12px] text-[var(--foreground)]">
              npm i invin-uix@latest
            </code>
            <CopyButton value="npm i invin-uix@latest" size="xs" aria-label="Copy install command" />
          </div>
        </div>
      </Card>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="max-w-full overflow-x-auto pb-0.5">
            <SegmentedControl
              options={TYPE_OPTIONS}
              value={typeFilter}
              onValueChange={setTypeFilter}
              size="sm"
              aria-label="Filter by change type"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Upgrading from
            </span>
            <Select value={fromVersion} onValueChange={setFromVersion}>
              <SelectTrigger size="sm" className="w-[144px]" aria-label="Upgrading from version">
                <SelectValue placeholder="All history" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All history</SelectItem>
                {releasedVersions.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.version}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="w-full sm:w-64">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search all versions..."
              size="sm"
            />
          </div>
          {filteredReleases.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleToggleAll} className="shrink-0">
              {allExpanded ? 'Collapse all' : 'Expand all'}
            </Button>
          )}
        </div>
      </div>

      {/* Live Summary — minimal when unfiltered, exact count when filtering */}
      <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
        {isFiltering ? (
          <>
            <span className="font-medium text-[var(--foreground)] tabular-nums">{totalMatches}</span>{' '}
            matching {totalMatches === 1 ? 'change' : 'changes'} across{' '}
            <span className="font-medium text-[var(--foreground)] tabular-nums">
              {filteredReleases.length}
            </span>{' '}
            {filteredReleases.length === 1 ? 'release' : 'releases'}
          </>
        ) : (
          <>{filteredReleases.length} releases · newest first</>
        )}
      </p>

      {/* Release Timeline */}
      {filteredReleases.length === 0 ? (
        <EmptyState
          icon={<Sparkle size={20} weight="bold" />}
          title={
            fromVersion === releasedVersions[0]?.id
              ? "You're already on the newest release"
              : 'No matching updates'
          }
          description="Try clearing your search term or selecting an earlier version in Upgrading from."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTypeFilter('all');
                setFromVersion('all');
                setQuery('');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredReleases.map((release) => {
            const isOpen = isFiltering || release.id === targetVersion || openIds.has(release.id);
            const limit = visibleLimits[release.id] ?? PAGE_STEP;
            const visibleGroups = release.grouped.slice(0, limit);
            const remainingGroups = release.grouped.length - visibleGroups.length;
            const isCopied = copiedVersion === release.id;

            return (
              <Card
                key={release.id}
                id={`release-${release.id}`}
                className="scroll-mt-20 overflow-hidden p-0"
              >
                <Collapsible open={isOpen} onOpenChange={() => toggleRelease(release.id)}>
                  <div className="flex items-center justify-between gap-2 bg-[var(--secondary)]/30 px-5 py-3.5 transition-colors hover:bg-[var(--secondary)]/50">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 flex-col gap-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-[var(--radius-sm)] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          {isOpen ? (
                            <CaretDown size={14} weight="bold" className="shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
                          ) : (
                            <CaretRight size={14} weight="bold" className="shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
                          )}
                          <h3 className="m-0 text-[length:var(--text-section)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                            {release.version}
                          </h3>
                          {release.status === 'latest' && (
                            <Badge variant="success" size="sm">Published latest</Badge>
                          )}
                          {import.meta.env.DEV && release.status === 'preview' && (
                            <Badge variant="warning" size="sm">Not yet on npm</Badge>
                          )}
                        </div>
                        <span className="shrink-0 pl-5 font-mono text-[12px] text-[var(--muted-foreground)] tabular-nums sm:pl-0">
                          {release.date || '—'}
                        </span>
                      </button>
                    </CollapsibleTrigger>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(e) => handleCopyLink(e, release.id)}
                      aria-label={isCopied ? `Copied link to ${release.version}` : `Copy link to ${release.version}`}
                      title={`Copy link to ${release.version}`}
                      className="shrink-0"
                    >
                      {isCopied ? (
                        <Check size={14} weight="bold" className="text-[var(--ok)]" aria-hidden="true" />
                      ) : (
                        <LinkSimple size={14} weight="bold" aria-hidden="true" />
                      )}
                    </Button>
                  </div>

                  <CollapsibleContent>
                    {import.meta.env.DEV && release.status === 'preview' && (
                      <div className="border-t border-[var(--border)] px-5 py-3">
                        <Alert
                          variant="warning"
                          size="compact"
                          icon={<WarningCircle size={16} weight="bold" />}
                        >
                          <AlertDescription className="text-[length:var(--text-caption)]">
                            Preview of upcoming changes — not yet published to npm. Running{' '}
                            <code className="font-mono text-[12px]">npm i invin-uix@latest</code>{' '}
                            installs <strong>v{libConfig.version}</strong>.
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}

                    <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                      {visibleGroups.map((group, idx) => {
                        const meta = TYPE_META[group.type] || TYPE_META.changed;
                        return (
                          <div
                            key={`${release.id}-${group.type}-${group.name || idx}`}
                            className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-[var(--secondary)]/20 sm:flex-row sm:items-start sm:justify-between"
                          >
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant={meta.variant} size="sm">
                                  {meta.label}
                                </Badge>
                                {group.name && (
                                  <span className="text-[length:var(--text-label)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                                    {group.name}
                                  </span>
                                )}
                                {group.descriptions.length > 1 && (
                                  <span className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                                    ({group.descriptions.length})
                                  </span>
                                )}
                              </div>
                              {group.descriptions.length === 1 ? (
                                <p className="m-0 break-words text-[length:var(--text-caption)] leading-snug text-[var(--muted-foreground)]">
                                  {group.descriptions[0]}
                                </p>
                              ) : (
                                <ul className="m-0 list-disc space-y-1 pl-5 text-[length:var(--text-caption)] leading-snug text-[var(--muted-foreground)]">
                                  {group.descriptions.map((desc, dIdx) => (
                                    <li key={dIdx} className="break-words">{desc}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                            {group.demo && (
                              <Button asChild variant="ghost" size="sm" className="shrink-0 self-start">
                                <Link to={`/components?demo=${group.demo}`}>
                                  Demo
                                  <ArrowRight size={14} weight="bold" className="ml-1" aria-hidden="true" />
                                </Link>
                              </Button>
                            )}
                          </div>
                        );
                      })}
                      {remainingGroups > 0 && (
                        <div className="flex items-center justify-center px-5 py-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleLoadMore(release.id)}
                          >
                            Load {Math.min(PAGE_STEP, remainingGroups)} more ({remainingGroups} remaining)
                          </Button>
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
