import { useRef } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { BackToTop } from 'invin-uix/ui/back-to-top';
import { Separator } from 'invin-uix/ui/separator';

function FillerEntries({ count = 14 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5 last:border-b-0"
        >
          <span className="text-[length:var(--text-label)] font-[var(--font-weight-medium)] text-[var(--foreground)]">
            Report Section {i + 1}
          </span>
          <span className="text-[length:var(--text-caption)] text-[var(--muted-foreground)] tabular-nums">
            Row {i + 1} / {count}
          </span>
        </div>
      ))}
    </>
  );
}

export default function BackToTopDemo() {
  const containerRef = useRef(null);
  const pillRef = useRef(null);

  return (
    <ComponentPage
      name="Back to Top"
      description="Scroll-threshold return-to-top button composing FloatingActionButton directly. Hidden and removed from the tab order until the scroll position passes threshold; respects prefers-reduced-motion."
      importCode={`import { BackToTop } from 'invin-uix/ui/back-to-top';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      {/* ─── Interactive Playground ─────────────────────────────── */}
      <InteractiveDemo
        title="Interactive Playground (Scoped Container)"
        description="Scroll the panel below past threshold to reveal the button. Use variant, size, and label to customize the composed FloatingActionButton."
        controls={[
          { name: 'threshold', type: 'number', label: 'Threshold (px)', default: 120, min: 0, max: 500, step: 40 },
          {
            name: 'variant',
            type: 'select',
            label: 'Variant',
            default: 'secondary',
            options: [
              { value: 'secondary', label: 'Secondary' },
              { value: 'primary', label: 'Primary' },
              { value: 'outline', label: 'Outline' },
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
              { value: 'lg', label: 'Large' },
            ],
          },
          { name: 'smooth', type: 'boolean', label: 'Smooth scroll', default: true },
          { name: 'label', type: 'text', label: 'Extended label', default: '' },
        ]}
      >
        {(props) => (
          <div
            ref={containerRef}
            className="relative h-[300px] w-full max-w-xl overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]"
          >
            <FillerEntries count={14} />
            <div className="sticky bottom-3 flex justify-end pr-3">
              <BackToTop
                containerRef={containerRef}
                threshold={props.threshold}
                variant={props.variant}
                size={props.size}
                smooth={props.smooth}
                label={props.label || undefined}
                position="static"
              />
            </div>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      {/* ─── Extended Pill + Low Threshold ─────────────────────── */}
      <PlaygroundSection
        title="Extended Pill Label (Zero-Threshold Always Ready)"
        description="Pass label to render an extended pill instead of an icon-only circle. Setting threshold={0} keeps it visible as soon as the container scrolls even 1px."
        code={`<BackToTop
  containerRef={containerRef}
  threshold={0}
  label="Top"
  variant="primary"
  size="sm"
/>`}
      >
        <div
          ref={pillRef}
          className="relative h-[220px] w-full max-w-xl overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]"
        >
          <FillerEntries count={10} />
          <div className="sticky bottom-3 flex justify-end pr-3">
            <BackToTop
              containerRef={pillRef}
              threshold={0}
              label="Top"
              variant="primary"
              size="sm"
              position="static"
            />
          </div>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      {/* ─── Window-Level Recipe ───────────────────────────────── */}
      <PlaygroundSection
        title="Whole-Page Usage (Default Fixed Mode)"
        description="On a real long page, omit containerRef and position — BackToTop tracks window scroll and floats fixed at bottom-right with safe-area offset from FloatingActionButton."
        code={`import { BackToTop } from 'invin-uix/ui/back-to-top';

export function LongReportPage() {
  return (
    <main>
      <ReportSections />
      <BackToTop threshold={400} offset={{ bottom: 24, right: 24 }} />
    </main>
  );
}`}
      >
        <p className="m-0 text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
          Mount once near the bottom of your page root; omit <code className="rounded bg-[var(--secondary)] px-1 py-0.5 font-mono">containerRef</code> to track <code className="rounded bg-[var(--secondary)] px-1 py-0.5 font-mono">window.scrollY</code>.
        </p>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'containerRef', type: 'RefObject<HTMLElement | null>', default: '—', description: 'Scrollable container to observe/scroll (defaults to window)' },
          { name: 'threshold', type: 'number', default: '400', description: 'Scroll distance (px) before the button mounts' },
          { name: 'smooth', type: 'boolean', default: 'true', description: 'Smooth scrolling (auto-disables under prefers-reduced-motion)' },
          { name: 'ariaLabel', type: 'string', default: "'Back to top'", description: 'Accessible button label' },
          { name: 'label', type: 'ReactNode', default: '—', description: 'Renders an extended pill button' },
          { name: 'position', type: "'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'static'", default: "'bottom-right'", description: 'Forwarded to FloatingActionButton' },
          { name: 'variant / size / offset', type: '—', default: "'secondary' / 'md' / —", description: 'Forwarded to FloatingActionButton' },
        ]}
      />
    </ComponentPage>
  );
}
