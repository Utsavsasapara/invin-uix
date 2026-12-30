import { useCallback, useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { LiveRefreshControl } from 'invin-uix/ui/live-refresh-control';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Separator } from 'invin-uix/ui/separator';

function useIsolatedRefresh(seedCount = 0) {
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [tickCount, setTickCount] = useState(seedCount);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTickCount((c) => c + 1);
    setTimeout(() => {
      setLastUpdated(new Date());
      setRefreshing(false);
    }, 400);
  }, []);

  return { lastUpdated, tickCount, refreshing, refresh };
}

export default function LiveRefreshControlDemo() {
  const playground = useIsolatedRefresh(0);
  const feed = useIsolatedRefresh(2);
  const compact = useIsolatedRefresh(0);
  const custom = useIsolatedRefresh(0);
  const [paused, setPaused] = useState(false);
  const [events, setEvents] = useState([
    { id: 2, label: 'Health check completed', time: 'Just now' },
    { id: 1, label: 'Worker pool scaled to 6 nodes', time: '1m ago' },
  ]);

  const refreshFeed = () => {
    feed.refresh();
    const nextId = events.length + 1;
    setEvents((prev) => [
      { id: nextId, label: `Heartbeat #${nextId} received`, time: new Date().toLocaleTimeString() },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <ComponentPage
      name="Live Refresh Control"
      description="Composable polling toolbar combining a live status Badge (Off / Paused / Live), interval Select, Pause/Resume toggle, manual Refresh button, and relative Timestamp. Automatically skips background ticks when document.hidden is true and resumes when the tab becomes visible."
      importCode={`import { LiveRefreshControl } from 'invin-uix/ui/live-refresh-control';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Choose an interval to start polling (each instance keeps independent state). Switch to Off to verify the badge shows 'Off' rather than 'Paused'."
        controls={[
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'full',
            options: [
              { value: 'full', label: 'Full (icons + labels)' },
              { value: 'compact', label: 'Compact (icons only)' },
            ],
          },
          { name: 'showLiveIndicator', type: 'boolean', label: 'Live indicator', default: true },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-2xl space-y-2">
            <LiveRefreshControl
              variant={props.variant}
              showLiveIndicator={props.showLiveIndicator}
              onRefresh={playground.refresh}
              refreshing={playground.refreshing}
              lastUpdated={playground.lastUpdated}
            />
            <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
              Playground refreshes: <Badge variant="secondary" size="sm">{playground.tickCount}</Badge>
            </p>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Live Feed + Controlled Pause ──────────────────────── */}
      <PlaygroundSection
        title="Live-Updating Feed & Controlled Pause"
        description="Drive paused externally (for example, pausing auto-refresh while a user inspects a row) and append new rows on every tick."
        code={`const [paused, setPaused] = useState(false);

<Button variant="outline" size="sm" onClick={() => setPaused((p) => !p)}>
  {paused ? 'Resume stream' : 'Pause stream'}
</Button>
<LiveRefreshControl
  defaultInterval={15_000}
  paused={paused}
  onPausedChange={setPaused}
  onRefresh={fetchLatest}
  refreshing={refreshing}
  lastUpdated={lastUpdated}
/>`}
      >
        <div className="w-full max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LiveRefreshControl
              defaultInterval={15_000}
              paused={paused}
              onPausedChange={setPaused}
              onRefresh={refreshFeed}
              refreshing={feed.refreshing}
              lastUpdated={feed.lastUpdated}
            />
            <Button variant="outline" size="sm" onClick={() => setPaused((p) => !p)}>
              {paused ? 'Resume externally' : 'Pause externally'}
            </Button>
          </div>
          <Card>
            <CardContent className="divide-y divide-[var(--border)] p-0">
              {events.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-[length:var(--text-label)] text-[var(--foreground)]">{ev.label}</span>
                  <span className="font-mono text-[length:var(--text-caption)] text-[var(--muted-foreground)] tabular-nums">{ev.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Compact Variant ───────────────────────────────────── */}
      <PlaygroundSection
        title="Compact Variant"
        description="Icon-only controls for dense table or chart headers, keeping the status badge and interval selector visible."
        code={`<LiveRefreshControl variant="compact" onRefresh={refetch} refreshing={refreshing} />`}
      >
        <LiveRefreshControl
          variant="compact"
          onRefresh={compact.refresh}
          refreshing={compact.refreshing}
        />
      </PlaygroundSection>

      {/* ─── Custom Intervals & Labels ─────────────────────────── */}
      <PlaygroundSection
        title="Custom Intervals & Status Labels"
        description="Override intervals and status badge labels (live, paused, off) to match your product language."
        code={`<LiveRefreshControl
  intervals={[
    { label: 'Off', value: null },
    { label: '10s', value: 10_000 },
    { label: '1m', value: 60_000 },
  ]}
  labels={{ off: 'Manual', paused: 'Stopped', live: 'Streaming' }}
  onRefresh={refetch}
/>`}
      >
        <LiveRefreshControl
          intervals={[
            { label: 'Off', value: null },
            { label: '10s', value: 10_000 },
            { label: '1m', value: 60_000 },
          ]}
          labels={{ off: 'Manual', paused: 'Stopped', live: 'Streaming' }}
          onRefresh={custom.refresh}
          refreshing={custom.refreshing}
        />
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'intervals', type: '{ label: string; value: number | null }[]', default: 'Off/15s/30s/60s/5m', description: 'Polling interval options (null = off)' },
          { name: 'interval / defaultInterval / onIntervalChange', type: 'number | null', default: '— / null / —', description: 'Controlled/uncontrolled polling period' },
          { name: 'paused / defaultPaused / onPausedChange', type: 'boolean', default: '— / false / —', description: 'Controlled/uncontrolled pause state' },
          { name: 'onRefresh', type: '() => void | Promise<void>', default: '—', description: 'Called on each polling tick and manual refresh' },
          { name: 'refreshing', type: 'boolean', default: 'false', description: 'Shows spinner and disables manual refresh button' },
          { name: 'lastUpdated', type: 'Date | string | number', default: '—', description: "Displayed via Timestamp in variant='full'" },
          { name: 'showLiveIndicator', type: 'boolean', default: 'true', description: 'Shows Off / Paused / Live Badge (pulses when live)' },
          { name: 'variant', type: "'compact' | 'full'", default: "'full'", description: 'Icon-only vs icon+label toolbar' },
          { name: 'labels', type: '{ pause?, resume?, paused?, off?, refresh?, live?, lastUpdated? }', default: '—', description: 'Text overrides for all states' },
        ]}
      />
    </ComponentPage>
  );
}
