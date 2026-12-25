import { useState } from 'react';
import {
  ComponentPage,
  PlaygroundSection,
  PropsTable,
  InteractiveDemo,
} from '../../components/PlaygroundSection.jsx';
import {
  FlipCard,
  FlipCardFront,
  FlipCardBack,
  FlipCardTrigger,
} from 'invin-uix/ui/flip-card';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Separator } from 'invin-uix/ui/separator';
import { ArrowsClockwise, ShieldCheck, WarningCircle } from 'invin-uix/ui/icons';

const flashcards = [
  {
    id: 'phishing',
    category: 'Awareness',
    frontTitle: 'Spear Phishing',
    frontBody: 'A targeted email attack disguised as a trusted coworker, vendor, or executive.',
    backTitle: 'How to spot & respond',
    backBody: 'Check the sender domain, hover links before clicking, verify urgent payment requests out-of-band, and report suspicious mail immediately.',
  },
  {
    id: 'byod',
    category: 'Policy',
    frontTitle: 'BYOD',
    frontBody: 'Bring Your Own Device rules for accessing corporate email, SSO, and source code from personal hardware.',
    backTitle: 'Minimum baseline',
    backBody: 'Full-disk encryption, MDM enrollment, MFA, OS patch SLA, and remote-wipe consent are required before access is granted.',
  },
  {
    id: 'least-privilege',
    category: 'Access',
    frontTitle: 'Least Privilege',
    frontBody: 'Granting every identity only the minimum permissions needed to complete its task.',
    backTitle: 'Audit check',
    backBody: 'Review admin grants quarterly, remove dormant accounts within 24 hours of offboarding, and prefer just-in-time elevation.',
  },
];

export default function FlipCardDemo() {
  const [controlledFlipped, setControlledFlipped] = useState(false);

  return (
    <ComponentPage
      name="Flip Card"
      description="Interactive two-sided 3D flip card for flashcards, security awareness quizzes, and front/back detail reveals. Supports horizontal or vertical flips, controlled or uncontrolled state, reduced-motion safety, and hidden-face accessibility guards."
      importCode={`import { FlipCard, FlipCardFront, FlipCardBack, FlipCardTrigger } from 'invin-uix/ui/flip-card';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="Interactive Playground"
        description="Use the trigger button to flip the card. Switch rotation axis, minimum height, or enable whole-card click flipping (only recommended when faces do not contain nested interactive controls)."
        controls={[
          {
            name: 'direction',
            type: 'select',
            label: 'Direction',
            default: 'horizontal',
            options: [
              { value: 'horizontal', label: 'Horizontal (Y)' },
              { value: 'vertical', label: 'Vertical (X)' },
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
          { name: 'flipOnClick', type: 'boolean', label: 'Flip on click', default: false },
          { name: 'flipOnHover', type: 'boolean', label: 'Flip on hover', default: false },
          { name: 'fixedHeight', type: 'boolean', label: 'Fixed height', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-sm">
            <FlipCard
              direction={props.direction}
              size={props.size}
              flipOnClick={props.flipOnClick}
              flipOnHover={props.flipOnHover}
              fixedHeight={props.fixedHeight}
              disabled={props.disabled}
            >
              <FlipCardFront className="justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" size="sm">Question</Badge>
                    <FlipCardTrigger aria-label="Show answer">
                      <ArrowsClockwise size={16} weight="bold" />
                    </FlipCardTrigger>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[length:var(--text-section)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                      Clean Desk Policy
                    </p>
                    <p className="text-[length:var(--text-body)] text-[var(--muted-foreground)]">
                      What should you do before leaving your workstation unattended?
                    </p>
                  </div>
                </div>
                <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                  Click the flip icon to reveal the answer.
                </p>
              </FlipCardFront>

              <FlipCardBack className="justify-between border-[var(--primary)]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success" size="sm">Answer</Badge>
                    <FlipCardTrigger aria-label="Show question">
                      <ArrowsClockwise size={16} weight="bold" />
                    </FlipCardTrigger>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[var(--ok)]">
                      <ShieldCheck size={16} weight="bold" aria-hidden="true" />
                      <span className="text-[length:var(--text-label)] font-[var(--font-weight-semibold)]">
                        Lock &amp; Clear
                      </span>
                    </div>
                    <p className="text-[length:var(--text-body)] text-[var(--foreground)]">
                      Lock your screen, store sensitive printed documents in a locked cabinet, and remove exposed badges or sticky-note passwords.
                    </p>
                  </div>
                </div>
                <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                  Flip back to review the prompt.
                </p>
              </FlipCardBack>
            </FlipCard>
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PlaygroundSection
        title="Security Awareness Flashcard Grid"
        description="Real-world GSOS flashcard layout with FlipCardTrigger buttons so action buttons on the card footer never accidentally trigger a flip."
        code={`import { FlipCard, FlipCardFront, FlipCardBack, FlipCardTrigger } from 'invin-uix/ui/flip-card';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { ArrowsClockwise } from 'invin-uix/ui/icons';

const flashcards = [
  {
    id: 'phishing',
    category: 'Awareness',
    frontTitle: 'Spear Phishing',
    frontBody: 'A targeted email attack disguised as a trusted coworker, vendor, or executive.',
    backTitle: 'How to spot & respond',
    backBody: 'Check the sender domain, hover links before clicking, verify urgent requests out-of-band, and report suspicious mail.',
  },
];

<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  {flashcards.map((card) => (
    <FlipCard key={card.id} size="md">
      <FlipCardFront className="justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" size="sm">{card.category}</Badge>
            <FlipCardTrigger aria-label={\`Flip \${card.frontTitle}\`}>
              <ArrowsClockwise size={16} weight="bold" />
            </FlipCardTrigger>
          </div>
          <p className="font-semibold">{card.frontTitle}</p>
          <p className="text-body text-[var(--muted-foreground)]">{card.frontBody}</p>
        </div>
        <Button size="sm" variant="outline" className="w-full">
          Share Flashcard
        </Button>
      </FlipCardFront>
      <FlipCardBack className="justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent" size="sm">Guidance</Badge>
            <FlipCardTrigger aria-label={\`Flip back \${card.frontTitle}\`}>
              <ArrowsClockwise size={16} weight="bold" />
            </FlipCardTrigger>
          </div>
          <p className="font-semibold">{card.backTitle}</p>
          <p className="text-body text-[var(--muted-foreground)]">{card.backBody}</p>
        </div>
        <FlipCardTrigger className="w-full border border-[var(--border)] py-1.5">
          Back to front
        </FlipCardTrigger>
      </FlipCardBack>
    </FlipCard>
  ))}
</div>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          {flashcards.map((card) => (
            <FlipCard key={card.id} size="md">
              <FlipCardFront className="justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" size="sm">{card.category}</Badge>
                    <FlipCardTrigger aria-label={`Flip ${card.frontTitle}`}>
                      <ArrowsClockwise size={16} weight="bold" />
                    </FlipCardTrigger>
                  </div>
                  <p className="text-[length:var(--text-page-title)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                    {card.frontTitle}
                  </p>
                  <p className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                    {card.frontBody}
                  </p>
                </div>
                <Button size="sm" variant="outline" className="w-full">
                  Share Flashcard
                </Button>
              </FlipCardFront>

              <FlipCardBack className="justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent" size="sm">Guidance</Badge>
                    <FlipCardTrigger aria-label={`Flip back ${card.frontTitle}`}>
                      <ArrowsClockwise size={16} weight="bold" />
                    </FlipCardTrigger>
                  </div>
                  <p className="text-[length:var(--text-page-title)] font-[var(--font-weight-semibold)] text-[var(--foreground)]">
                    {card.backTitle}
                  </p>
                  <p className="text-[length:var(--text-label)] text-[var(--muted-foreground)]">
                    {card.backBody}
                  </p>
                </div>
                <FlipCardTrigger className="w-full border border-[var(--border)] py-1.5 text-[var(--foreground)]">
                  Back to front
                </FlipCardTrigger>
              </FlipCardBack>
            </FlipCard>
          ))}
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Controlled Mode"
        description="Drive the flipped state externally from a button, wizard step, or quiz timer using flipped and onFlippedChange."
        code={`import { useState } from 'react';
import { FlipCard, FlipCardFront, FlipCardBack } from 'invin-uix/ui/flip-card';
import { Button } from 'invin-uix/ui/button';

const [flipped, setFlipped] = useState(false);

<div className="space-y-3 max-w-sm">
  <Button size="sm" variant="outline" onClick={() => setFlipped((f) => !f)}>
    {flipped ? 'Show Risk Summary' : 'Show Mitigation Plan'}
  </Button>
  <FlipCard flipped={flipped} onFlippedChange={setFlipped} size="sm">
    <FlipCardFront>
      <p className="font-semibold">Risk R-40 — Unclassified PII</p>
      <p className="text-body text-[var(--muted-foreground)]">Inherent score: 16 (Very High)</p>
    </FlipCardFront>
    <FlipCardBack>
      <p className="font-semibold">Mitigation Plan</p>
      <p className="text-body text-[var(--muted-foreground)]">Enforce DLP labels and quarterly access reviews.</p>
    </FlipCardBack>
  </FlipCard>
</div>`}
      >
        <div className="w-full max-w-sm space-y-3">
          <Button size="sm" variant="outline" onClick={() => setControlledFlipped((f) => !f)}>
            {controlledFlipped ? 'Show Risk Summary' : 'Show Mitigation Plan'}
          </Button>
          <FlipCard flipped={controlledFlipped} onFlippedChange={setControlledFlipped} size="sm">
            <FlipCardFront className="justify-center gap-2">
              <div className="flex items-center gap-2 text-[var(--degraded)]">
                <WarningCircle size={16} weight="bold" aria-hidden="true" />
                <span className="text-[length:var(--text-label)] font-[var(--font-weight-semibold)]">
                  Risk R-40 — Unclassified PII
                </span>
              </div>
              <p className="text-[length:var(--text-body)] text-[var(--muted-foreground)]">
                Inherent score: 16 (Very High)
              </p>
            </FlipCardFront>
            <FlipCardBack className="justify-center gap-2">
              <div className="flex items-center gap-2 text-[var(--ok)]">
                <ShieldCheck size={16} weight="bold" aria-hidden="true" />
                <span className="text-[length:var(--text-label)] font-[var(--font-weight-semibold)]">
                  Mitigation Plan
                </span>
              </div>
              <p className="text-[length:var(--text-body)] text-[var(--muted-foreground)]">
                Enforce DLP labels and quarterly access reviews across all data stores.
              </p>
            </FlipCardBack>
          </FlipCard>
        </div>
      </PlaygroundSection>

      <Separator variant="bold" />

      <PropsTable
        title="FlipCard Props"
        props={[
          { name: 'flipped', type: 'boolean', default: '—', description: 'Controlled flipped state (true shows the back face).' },
          { name: 'defaultFlipped', type: 'boolean', default: 'false', description: 'Initial flipped state when uncontrolled.' },
          { name: 'onFlippedChange', type: '(flipped: boolean) => void', default: '—', description: 'Called whenever the flipped state changes.' },
          { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '3D rotation axis (Y-axis or X-axis).' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Minimum height preset (160 / 220 / 280px).' },
          { name: 'flipOnClick', type: 'boolean', default: 'false', description: 'Allow clicking or pressing Enter/Space anywhere on the card (ignores nested buttons/links).' },
          { name: 'flipOnHover', type: 'boolean', default: 'false', description: 'Flip on mouse hover (ignores touch taps).' },
          { name: 'fixedHeight', type: 'boolean', default: 'false', description: 'Keep both faces locked to size height with internal scroll.' },
          { name: 'onFlipEnd', type: '(flipped: boolean) => void', default: '—', description: 'Called after the flip transition completes.' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable all flip interactions.' },
        ]}
      />
    </ComponentPage>
  );
}
