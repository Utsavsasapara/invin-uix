import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { Badge, NotificationBadge, StatusBadge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from 'invin-uix/ui/card';
import { Separator } from 'invin-uix/ui/separator';
import { Avatar, AvatarImage, AvatarFallback } from 'invin-uix/ui/avatar';
import { Tooltip } from 'invin-uix/ui/tooltip';
import { Bell, Envelope, Star, Check, Lightning, User, Shield, Clock, Pulse, ArrowRight, Tag, Gear } from 'invin-uix/ui/icons';
import { useLibConfig } from '../../LibConfigContext.jsx';

export default function BadgeDemo() {
  const [tags, setTags] = useState(['React', 'TypeScript', 'Tailwind', 'Radix']);
  const libConfig = useLibConfig();

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const resetTags = () => {
    setTags(['React', 'TypeScript', 'Tailwind', 'Radix']);
  };

  return (
    <ComponentPage
      name="Badge"
      description="Three focused components: Badge (inline label pill with icons and removable support), NotificationBadge (count/dot on an element), and StatusBadge (status dot + text). All support pulse animation."
      importCode={`import { Badge, NotificationBadge, StatusBadge } from 'invin-uix/ui/badge';`}
    >

      {/* ─── Interactive Playground ────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground"
        description="Experiment with Badge props in real-time."
        controls={[
          {
            name: 'variant',
            label: 'Variant',
            type: 'select',
            default: 'default',
            options: [
              { value: 'default', label: 'Default' },
              { value: 'secondary', label: 'Secondary' },
              { value: 'destructive', label: 'Destructive' },
              { value: 'success', label: 'Success' },
              { value: 'warning', label: 'Warning' },
              { value: 'info', label: 'Info' },
              { value: 'outline', label: 'Outline' },
            ]
          },
          {
            name: 'size',
            label: 'Size',
            type: 'select',
            default: 'md',
            options: [
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
              { value: 'lg', label: 'Large' },
            ]
          },
          { name: 'showLeftIcon', label: 'Left Icon', type: 'boolean', default: false },
          { name: 'showRightIcon', label: 'Right Icon', type: 'boolean', default: false },
          { name: 'removable', label: 'Removable', type: 'boolean', default: false },
          { name: 'pulse', label: 'Pulse', type: 'boolean', default: false },
          { name: 'text', label: 'Text', type: 'text', default: 'Badge' },
        ]}
      >
        {(props) => (
          <Badge 
            variant={props.variant} 
            size={props.size}
            iconLeft={props.showLeftIcon ? <Star weight="bold" style={{ width: 12, height: 12 }} /> : undefined}
            iconRight={props.showRightIcon ? <ArrowRight weight="bold" style={{ width: 12, height: 12 }} /> : undefined}
            removable={props.removable}
            onRemove={() => alert('Remove clicked!')}
            pulse={props.pulse}
          >
            {props.text}
          </Badge>
        )}
      </InteractiveDemo>

      <Separator />

      {/* ─── Props Table ────────────────────────────────────────── */}
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">Badge (label pill)</p>
        <PropsTable
          props={[
            { name: 'variant', type: "'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline'", default: "'default'", description: 'Colour variant' },
            { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'sm (11px, tight), md (12px), lg (12px, roomy)' },
            { name: 'iconLeft', type: 'ReactNode', default: '—', description: 'Icon on the left side' },
            { name: 'iconRight', type: 'ReactNode', default: '—', description: 'Icon on the right side' },
            { name: 'removable', type: 'boolean', default: 'false', description: 'Show close button' },
            { name: 'onRemove', type: '() => void', default: '—', description: 'Callback when close clicked' },
            { name: 'pulse', type: 'boolean', default: 'false', description: 'Apply pulse animation' },
            { name: 'children', type: 'ReactNode', default: '—', description: 'Label text' },
          ]}
        />
      </div>
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">NotificationBadge (count / dot)</p>
        <PropsTable
          props={[
            { name: 'count', type: 'number | ReactNode', default: '—', description: 'Count bubble value' },
            { name: 'dot', type: 'boolean', default: 'false', description: 'Show a dot instead of a count' },
            { name: 'overflowCount', type: 'number', default: '99', description: 'Max before showing "99+"' },
            { name: 'showZero', type: 'boolean', default: 'false', description: 'Show even when count is 0' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Bubble size — 14px / 18px' },
            { name: 'color', type: 'string', default: '—', description: 'Custom bubble/dot colour' },
            { name: 'offset', type: '[right, top]', default: '—', description: 'Pixel offset for the bubble/dot' },
            { name: 'pulse', type: 'boolean', default: 'false', description: 'Apply pulse animation' },
            { name: 'children', type: 'ReactNode', default: '—', description: 'Element to badge' },
          ]}
        />
      </div>
      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">StatusBadge (dot + text)</p>
        <PropsTable
          props={[
            { name: 'status', type: "HealthStatus | RuleStatus", default: '—', description: "Health: 'ok' | 'degraded' | 'error' | 'offline' | 'idle' | 'pending'. Rule: 'active' | 'paused' | 'failed' | 'draft' | 'deploying' | 'pausing' | 'cancelling' | 'deleting' | 'deleted'. Legacy: 'default' | 'success' | 'processing' | 'warning'" },
            { name: 'text', type: 'string', default: 'auto', description: 'Text next to dot. Defaults to status label (e.g., "Healthy" for ok)' },
            { name: 'color', type: 'string', default: '—', description: 'Override the dot colour' },
            { name: 'pulse', type: 'boolean', default: 'auto', description: 'Override pulse. Auto: error/offline pulse by default' },
            { name: 'dotOnly', type: 'boolean', default: 'false', description: 'Hide text, show only dot' },
          ]}
        />
      </div>

      <Separator variant="bold" />

      {/* ─── Label Variants ─────────────────────────────────────── */}
      <PlaygroundSection
        title="Label Variants"
        description="Seven colour variants for status tags, categories, and metadata."
        code={`<Badge variant="default">Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Critical</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="info">Info</Badge>
<Badge variant="outline">Draft</Badge>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="default">Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="destructive">Critical</Badge>
          <Badge variant="success">Active</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="outline">Draft</Badge>
        </div>
      </PlaygroundSection>

      {/* ─── With Icons ─────────────────────────────────────────── */}
      <PlaygroundSection
        title="With Icons"
        description="Add icons to the left, right, or both sides of the badge."
        code={`<Badge iconLeft={<Star weight="bold" />}>Featured</Badge>
<Badge iconRight={<ArrowRight weight="bold" />}>Next</Badge>
<Badge iconLeft={<Check weight="bold" />} iconRight={<ArrowRight weight="bold" />} variant="success">
  Completed
</Badge>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge iconLeft={<Star weight="bold" style={{ width: 12, height: 12 }} />}>Featured</Badge>
          <Badge iconRight={<ArrowRight weight="bold" style={{ width: 12, height: 12 }} />} variant="secondary">Next</Badge>
          <Badge iconLeft={<Check weight="bold" style={{ width: 12, height: 12 }} />} variant="success">Verified</Badge>
          <Badge iconLeft={<Shield weight="bold" style={{ width: 12, height: 12 }} />} variant="info">Secure</Badge>
          <Badge iconLeft={<Lightning weight="bold" style={{ width: 12, height: 12 }} />} iconRight={<ArrowRight weight="bold" style={{ width: 12, height: 12 }} />} variant="warning">
            Upgrade
          </Badge>
        </div>
      </PlaygroundSection>

      {/* ─── Removable Badges ───────────────────────────────────── */}
      <PlaygroundSection
        title="Removable Badges"
        description="Show a close button to dismiss badges. Great for tag-like usage. Click to remove."
        code={`const [tags, setTags] = useState(['React', 'TypeScript', 'Tailwind']);

{tags.map(tag => (
  <Badge 
    key={tag} 
    removable 
    onRemove={() => setTags(tags.filter(t => t !== tag))}
  >
    {tag}
  </Badge>
))}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {tags.map(tag => (
              <Badge 
                key={tag} 
                variant="secondary"
                iconLeft={<Tag weight="bold" style={{ width: 12, height: 12 }} />}
                removable 
                onRemove={() => removeTag(tag)}
              >
                {tag}
              </Badge>
            ))}
            {tags.length === 0 && (
              <span className="text-[var(--muted-foreground)] text-sm">All tags removed</span>
            )}
          </div>
          {tags.length < 4 && (
            <Button size="sm" variant="outline" onClick={resetTags}>Reset Tags</Button>
          )}
        </div>
      </PlaygroundSection>

      {/* ─── Pulse Animation ────────────────────────────────────── */}
      <PlaygroundSection
        title="Pulse Animation"
        description="Apply pulse animation to draw attention to important badges."
        code={`<Badge variant="success" pulse>Live</Badge>
<Badge variant="destructive" pulse>Alert</Badge>
<Badge variant="info" pulse>New</Badge>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="success" pulse>Live</Badge>
          <Badge variant="destructive" pulse>Alert</Badge>
          <Badge variant="info" pulse>New</Badge>
          <Badge variant="warning" pulse iconLeft={<Lightning weight="bold" style={{ width: 12, height: 12 }} />}>
            Urgent
          </Badge>
        </div>
      </PlaygroundSection>

      {/* ─── Label Sizes ────────────────────────────────────────── */}
      <PlaygroundSection
        title="Label Sizes"
        description="Three sizes, distinct by font size and padding: sm (11px, tight), md (12px, default), lg (12px, roomy)."
        code={`<Badge variant="info" size="sm">Small</Badge>
<Badge variant="info" size="md">Medium</Badge>
<Badge variant="info" size="lg">Large</Badge>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="info" size="sm">Small</Badge>
          <Badge variant="info" size="md">Medium</Badge>
          <Badge variant="info" size="lg">Large</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Badge variant="success" size="sm">v{libConfig.version}</Badge>
          <Badge variant="outline" size="sm">React {libConfig.reactVersion}</Badge>
          <Badge variant="secondary" size="sm">Tailwind v{libConfig.tailwindVersion}</Badge>
        </div>
      </PlaygroundSection>

      <Separator />

      {/* ─── Notification Count ─────────────────────────────────── */}
      <PlaygroundSection
        title="Notification Count"
        description="NotificationBadge wraps any element (button, avatar, icon) to show a count bubble in the top-right corner."
        code={`<NotificationBadge count={5}>
  <Button size="icon" variant="outline" aria-label="Notifications"><Bell weight="bold" /></Button>
</NotificationBadge>

// Overflow (shows "99+")
<NotificationBadge count={120} overflowCount={99}>
  <Avatar size="md"><AvatarFallback>U</AvatarFallback></Avatar>
</NotificationBadge>

// With pulse animation
<NotificationBadge count={3} pulse>
  <Button size="icon" variant="outline" aria-label="Alerts"><Bell weight="bold" /></Button>
</NotificationBadge>`}
      >
        <div className="flex flex-wrap items-center gap-5">
          <NotificationBadge count={5}>
            <Button size="icon" variant="outline" aria-label="Notifications"><Bell weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </NotificationBadge>
          <NotificationBadge count={12}>
            <Button size="icon" variant="outline" aria-label="Messages"><Envelope weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </NotificationBadge>
          <NotificationBadge count={120} overflowCount={99}>
            <Avatar size="md"><AvatarImage src="https://i.pravatar.cc/100?u=badge3" /><AvatarFallback>U</AvatarFallback></Avatar>
          </NotificationBadge>
          <NotificationBadge count={3} pulse>
            <Button size="icon" variant="outline" aria-label="Alerts"><Bell weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </NotificationBadge>
        </div>
      </PlaygroundSection>

      <Separator />

      {/* ─── Dot Mode ───────────────────────────────────────────── */}
      <PlaygroundSection
        title="Dot Mode"
        description="Minimal dot indicator without a number. Shows a 7px circle in the top-right corner. Supports pulse."
        code={`<NotificationBadge dot>
  <Button size="icon" variant="outline" aria-label="Notifications"><Bell weight="bold" /></Button>
</NotificationBadge>

// With pulse
<NotificationBadge dot pulse>
  <Avatar><AvatarFallback>U</AvatarFallback></Avatar>
</NotificationBadge>

// Custom dot colour
<NotificationBadge dot color="var(--ok)">
  <Avatar><AvatarFallback>U</AvatarFallback></Avatar>
</NotificationBadge>`}
      >
        <div className="flex flex-wrap items-center gap-5">
          <NotificationBadge dot>
            <Button size="icon" variant="outline" aria-label="Notifications"><Bell weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </NotificationBadge>
          <NotificationBadge dot pulse>
            <Avatar size="sm"><AvatarImage src="https://i.pravatar.cc/100?u=dot1" /><AvatarFallback>U</AvatarFallback></Avatar>
          </NotificationBadge>
          <NotificationBadge dot color="var(--ok)">
            <Avatar size="sm"><AvatarImage src="https://i.pravatar.cc/100?u=dot2" /><AvatarFallback>U</AvatarFallback></Avatar>
          </NotificationBadge>
          <NotificationBadge dot color="var(--degraded)">
            <Avatar size="sm"><AvatarImage src="https://i.pravatar.cc/100?u=dot3" /><AvatarFallback>U</AvatarFallback></Avatar>
          </NotificationBadge>
        </div>
      </PlaygroundSection>

      <Separator />

      {/* ─── Status Dot Mode ────────────────────────────────────── */}
      <PlaygroundSection
        title="Status Dot (StatusBadge)"
        description="Standalone status indicator with an animated dot and text. 'processing' pulses automatically."
        code={`<StatusBadge status="success" text="Active" />
<StatusBadge status="processing" text="Syncing..." />
<StatusBadge status="error" text="Failed" />
<StatusBadge status="warning" text="Pending" />
<StatusBadge status="default" text="Idle" />`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <StatusBadge status="success" text="Active" />
          <StatusBadge status="processing" text="Syncing..." />
          <StatusBadge status="error" text="Failed" />
          <StatusBadge status="warning" text="Pending" />
          <StatusBadge status="default" text="Idle" />
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ═══════════════════════════════════════════════════════════════════════
          UI Guide v2.0 §13 — Status Vocabulary
          ═══════════════════════════════════════════════════════════════════════ */}
      
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">UI Guide v2.0 — Status Vocabulary</h3>
        <p className="text-[var(--muted-foreground)]">
          Standardized status indicators per §13: Health Tones for live system state, 
          Rule Status for workflows/rules lifecycle. Error and Offline states pulse automatically.
        </p>
      </div>

      {/* ─── Health Tones ───────────────────────────────────────── */}
      <PlaygroundSection
        title="Health Tones (Live System State)"
        description="Six health states for collectors, services, and data pipelines. Error and Offline pulse to indicate urgency."
        code={`// Healthy — events flowing, all good
<StatusBadge status="ok" />

// Degraded — data lands but errors present
<StatusBadge status="degraded" />

// Error — failing, nothing arriving (pulses)
<StatusBadge status="error" />

// Offline — silent past threshold (pulses)
<StatusBadge status="offline" />

// Idle — alive but nothing to send
<StatusBadge status="idle" />

// Pending — undetermined state
<StatusBadge status="pending" />`}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Health Tones Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <StatusBadge status="ok" />
                  <div>
                    <p className="font-[500] text-[var(--foreground)]">Healthy</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Events flowing, all systems operational</p>
                  </div>
                </div>
                <code className="text-xs bg-[var(--muted)] px-2 py-1 rounded">ok</code>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <StatusBadge status="degraded" />
                  <div>
                    <p className="font-[500] text-[var(--foreground)]">Degraded</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Data lands while collector errors present</p>
                  </div>
                </div>
                <code className="text-xs bg-[var(--muted)] px-2 py-1 rounded">degraded</code>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <StatusBadge status="error" />
                  <div>
                    <p className="font-[500] text-[var(--foreground)]">Error</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Failing, nothing arriving — pulses for urgency</p>
                  </div>
                </div>
                <code className="text-xs bg-[var(--muted)] px-2 py-1 rounded">error</code>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <StatusBadge status="offline" />
                  <div>
                    <p className="font-[500] text-[var(--foreground)]">Offline</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Silent past threshold — pulses for urgency</p>
                  </div>
                </div>
                <code className="text-xs bg-[var(--muted)] px-2 py-1 rounded">offline</code>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <StatusBadge status="idle" />
                  <div>
                    <p className="font-[500] text-[var(--foreground)]">Idle</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Provably alive, nothing to send</p>
                  </div>
                </div>
                <code className="text-xs bg-[var(--muted)] px-2 py-1 rounded">idle</code>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <StatusBadge status="pending" />
                  <div>
                    <p className="font-[500] text-[var(--foreground)]">Pending</p>
                    <p className="text-xs text-[var(--muted-foreground)]">Undetermined state or paused</p>
                  </div>
                </div>
                <code className="text-xs bg-[var(--muted)] px-2 py-1 rounded">pending</code>
              </div>
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      {/* ─── Rule Status ────────────────────────────────────────── */}
      <PlaygroundSection
        title="Rule Status (Workflow Lifecycle)"
        description="Nine states for rules, automations, and workflows. Transient states (deploying, pausing, etc.) indicate in-progress operations."
        code={`// Stable states
<StatusBadge status="active" />   // Running
<StatusBadge status="paused" />   // Intentionally stopped
<StatusBadge status="failed" />   // Execution failed
<StatusBadge status="draft" />    // Not yet deployed

// Transient states
<StatusBadge status="deploying" />   // Being deployed
<StatusBadge status="pausing" />     // Stopping
<StatusBadge status="cancelling" />  // Aborting
<StatusBadge status="deleting" />    // Being removed
<StatusBadge status="deleted" />     // Tombstone`}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Rule Status Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Stable states */}
              <div>
                <p className="text-xs font-[600] text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Stable States</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="active" />
                    <span className="text-sm">Active rule</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="paused" />
                    <span className="text-sm">Paused rule</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="failed" />
                    <span className="text-sm">Failed rule</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="draft" />
                    <span className="text-sm">Draft rule</span>
                  </div>
                </div>
              </div>
              {/* Transient states */}
              <div>
                <p className="text-xs font-[600] text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Transient States</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="deploying" />
                    <span className="text-sm">Deploying...</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="pausing" />
                    <span className="text-sm">Pausing...</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="cancelling" />
                    <span className="text-sm">Cancelling...</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="deleting" />
                    <span className="text-sm">Deleting...</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius)] bg-[var(--muted)]/30">
                    <StatusBadge status="deleted" />
                    <span className="text-sm">Deleted</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      {/* ─── Real-world: Service Dashboard ──────────────────────── */}
      <PlaygroundSection
        title="Service Health Dashboard"
        description="Real-world example using health tones for a service monitoring dashboard."
        code={`const services = [
  { name: 'API Gateway', status: 'ok', region: 'us-east-1' },
  { name: 'Auth Service', status: 'degraded', region: 'us-west-2' },
  { name: 'Worker Queue', status: 'error', region: 'eu-west-1' },
  { name: 'CDN Edge', status: 'offline', region: 'ap-south-1' },
];

services.map(s => <StatusBadge status={s.status} />)`}
      >
        <Card>
          <CardContent className="py-3">
            <div className="space-y-3">
              {[
                { name: 'API Gateway', status: 'ok', region: 'us-east-1', latency: '12ms' },
                { name: 'Auth Service', status: 'degraded', region: 'us-west-2', latency: '245ms' },
                { name: 'Worker Queue', status: 'error', region: 'eu-west-1', latency: '—' },
                { name: 'CDN Edge', status: 'offline', region: 'ap-south-1', latency: '—' },
                { name: 'Cache Layer', status: 'idle', region: 'us-east-1', latency: '2ms' },
              ].map(s => (
                <div key={s.name} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-3">
                    <StatusBadge status={s.status} dotOnly />
                    <div>
                      <p className="text-[var(--foreground)] font-[500]">{s.name}</p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{s.region}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-[var(--muted-foreground)] tabular-nums">{s.latency}</span>
                    <StatusBadge status={s.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      {/* ─── Real-world: Rules Table ────────────────────────────── */}
      <PlaygroundSection
        title="Automation Rules Table"
        description="Rule status in a management table with action buttons."
        code={`const rules = [
  { name: 'Block suspicious IPs', status: 'active' },
  { name: 'Rate limit API', status: 'deploying' },
  { name: 'Alert on anomaly', status: 'paused' },
];`}
      >
        <Card>
          <CardContent className="py-3">
            <div className="space-y-3">
              {[
                { name: 'Block suspicious IPs', desc: 'Auto-block IPs with >5 failed logins', status: 'active' },
                { name: 'Rate limit API calls', desc: 'Limit to 1000 req/min per client', status: 'deploying' },
                { name: 'Alert on anomaly', desc: 'ML-based traffic anomaly detection', status: 'paused' },
                { name: 'Geo-fence access', desc: 'Restrict access by region', status: 'failed' },
                { name: 'Log retention policy', desc: 'Auto-archive logs after 30 days', status: 'draft' },
              ].map(r => (
                <div key={r.name} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-[var(--foreground)] font-[500] truncate">{r.name}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)] truncate">{r.desc}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <StatusBadge status={r.status} />
                    <Button size="icon-sm" variant="ghost" aria-label="Settings">
                      <Gear weight="bold" style={{ width: 14, height: 14 }} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Real-world Use Cases ───────────────────────────────── */}
      <div className="space-y-3">
        <h3 className="text-[var(--foreground)] font-[700]">Use cases</h3>
        <p className="text-[var(--foreground)] text-[var(--muted-foreground)]">Common patterns you'll use in your project.</p>
      </div>

      <PlaygroundSection
        title="Notification header"
        description="Topbar notification bell with unread count and pulse for urgency."
        code={`<NotificationBadge count={3} size="sm" pulse>
  <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell weight="bold" /></Button>
</NotificationBadge>`}
      >
        <div className="flex items-center gap-1 p-1 rounded-[8px] border border-[var(--border)] w-fit">
          <NotificationBadge count={3} size="sm" pulse>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </NotificationBadge>
          <NotificationBadge count={7} size="sm" color="var(--accent)">
            <Button variant="ghost" size="icon-sm" aria-label="Messages"><Envelope weight="bold" style={{ width: 16, height: 16 }} /></Button>
          </NotificationBadge>
          <Button variant="ghost" size="icon-sm" aria-label="User"><User weight="bold" style={{ width: 16, height: 16 }} /></Button>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="User list with status"
        description="Avatar with online/offline dot indicator."
        code={`// Online / away / offline via token colours
<NotificationBadge dot color="var(--ok)">
  <Avatar size="sm"><AvatarFallback>SC</AvatarFallback></Avatar>
</NotificationBadge>`}
      >
        <div className="flex flex-wrap items-center gap-4">
          {[
            { name: 'Sarah C.', color: 'var(--ok)', img: 'u=team10' },
            { name: 'John R.', color: 'var(--ok)', img: 'u=team11' },
            { name: 'Lisa P.', color: 'var(--degraded)', img: 'u=team12' },
            { name: 'Mike C.', color: 'var(--muted-foreground-faint)', img: 'u=team13' },
          ].map(u => (
            <div key={u.name} className="flex items-center gap-2">
              <NotificationBadge dot color={u.color}>
                <Avatar size="sm"><AvatarImage src={`https://i.pravatar.cc/100?${u.img}`} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
              </NotificationBadge>
              <span className="text-[var(--foreground)]">{u.name}</span>
            </div>
          ))}
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Status table column"
        description="Status dots in a data list or table row using health tones."
        code={`<StatusBadge status="ok" />
<StatusBadge status="degraded" />
<StatusBadge status="error" />
<StatusBadge status="offline" />`}
      >
        <Card>
          <CardContent className="py-3">
            <div className="space-y-3">
              {[
                { name: 'API Gateway', env: 'Production', status: 'ok' },
                { name: 'Auth Service', env: 'Staging', status: 'deploying' },
                { name: 'Worker Queue', env: 'Production', status: 'error' },
                { name: 'CDN Edge', env: 'Production', status: 'degraded' },
              ].map(s => (
                <div key={s.name} className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-[var(--foreground)] font-[500]">{s.name}</p>
                    <p className="text-[10px] text-[var(--muted-foreground-faint)]">{s.env}</p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Tag labels with icons"
        description="Categorize content with badge labels and icons."
        code={`<Badge variant="info" size="sm" iconLeft={<Shield weight="bold" />}>Security</Badge>
<Badge variant="success" size="sm" iconLeft={<Check weight="bold" />}>Resolved</Badge>
<Badge variant="outline" size="sm">v2.1</Badge>`}
      >
        <Card hover>
          <CardContent className="py-4">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="info" size="sm" iconLeft={<Shield weight="bold" style={{ width: 10, height: 10 }} />}>Security</Badge>
              <Badge variant="success" size="sm" iconLeft={<Check weight="bold" style={{ width: 10, height: 10 }} />}>Resolved</Badge>
              <Badge variant="outline" size="sm">v2.1</Badge>
            </div>
            <p className="text-[var(--foreground)] font-[600]">Fix authentication bypass vulnerability</p>
            <p className="text-[var(--muted-foreground)] text-[var(--muted-foreground)] mt-1">Patched JWT validation to prevent token replay attacks on the auth service.</p>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Feature flags / permissions"
        description="Combine variants and icons to show feature status and access level."
        code={`<Badge variant="success" size="sm" iconLeft={<Check weight="bold" />}>Enabled</Badge>
<Badge variant="warning" size="sm" pulse>Beta</Badge>
<Badge variant="info" size="sm">Preview</Badge>`}
      >
        <Card>
          <CardContent className="py-3">
            <div className="space-y-3">
              {[
                { icon: Shield, label: 'Role-Based Access', badge: 'success', text: 'Enabled', iconBadge: Check },
                { icon: Pulse, label: 'Real-time Sync', badge: 'warning', text: 'Beta', pulse: true },
                { icon: Lightning, label: 'AI Copilot', badge: 'info', text: 'Preview' },
                { icon: Clock, label: 'Scheduled Reports', badge: 'secondary', text: 'Disabled' },
              ].map(f => (
                <div key={f.label} className="flex items-center gap-2">
                  <f.icon weight="bold" style={{ width: 14, height: 14, color: 'var(--muted-foreground)' }} />
                  <span className="text-[var(--foreground)] flex-1">{f.label}</span>
                  <Badge 
                    variant={f.badge} 
                    size="sm" 
                    pulse={f.pulse}
                    iconLeft={f.iconBadge ? <f.iconBadge weight="bold" style={{ width: 10, height: 10 }} /> : undefined}
                  >
                    {f.text}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

      <PlaygroundSection
        title="Provenance & Confidence Indicators"
        description="Label each metric row with how its value was derived — outline for a directly measured fact, info for a value computed from a model, warning for a rough estimate — so readers don't mistake one for another. Pair with a Tooltip to explain the basis without cluttering the row. No new Badge variant is introduced; these reuse the existing semantic set."
        code={`<Tooltip title="Pulled directly from the latest agent scan.">
  <Badge variant="outline" size="sm">Measured</Badge>
</Tooltip>

<Tooltip title="Computed from CVSS + EPSS + asset criticality.">
  <Badge variant="info" size="sm">Modeled</Badge>
</Tooltip>

<Tooltip title="Projected from the last 30 days of trend data.">
  <Badge variant="warning" size="sm">Estimated</Badge>
</Tooltip>`}
      >
        <Card>
          <CardContent className="py-3">
            <div className="space-y-3">
              {[
                { label: 'Open findings', value: '1,204', kind: 'Measured', variant: 'outline', basis: 'Pulled directly from the latest agent scan.' },
                { label: 'Composite risk score', value: '72 / 100', kind: 'Modeled', variant: 'info', basis: 'Computed from CVSS + EPSS + asset criticality.' },
                { label: 'Projected exposure (90d)', value: '$1.8M', kind: 'Estimated', variant: 'warning', basis: 'Projected from the last 30 days of trend data.' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-[var(--foreground)] font-[500]">{row.label}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">{row.value}</p>
                  </div>
                  <Tooltip title={row.basis}>
                    <Badge variant={row.variant} size="sm">{row.kind}</Badge>
                  </Tooltip>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </PlaygroundSection>

    </ComponentPage>
  );
}
