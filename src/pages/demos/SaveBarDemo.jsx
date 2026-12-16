import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SaveBar } from 'invin-uix/ui/save-bar';
import { Switch } from 'invin-uix/ui/switch';
import { Separator } from 'invin-uix/ui/separator';
import { Button } from 'invin-uix/ui/button';
import { DurationInput } from 'invin-uix/ui/duration-input';
import { IpInput } from 'invin-uix/ui/ip-input';
import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerTitle, DrawerDescription } from 'invin-uix/ui/drawer';

export default function SaveBarDemo() {
  const [mfaRequired, setMfaRequired] = useState(true);
  const [auditExport, setAuditExport] = useState(false);
  const [savedState, setSavedState] = useState({ mfaRequired: true, auditExport: false });
  const [simulateError, setSimulateError] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedPolicy, setSavedPolicy] = useState({ timeoutSec: 900, cidr: '10.24.0.0/16' });
  const [draftTimeout, setDraftTimeout] = useState(900);
  const [draftCidr, setDraftCidr] = useState('10.24.0.0/16');

  const drawerDirtyCount =
    Number(draftTimeout !== savedPolicy.timeoutSec) +
    Number(draftCidr !== savedPolicy.cidr);

  const dirtyCount =
    Number(mfaRequired !== savedState.mfaRequired) +
    Number(auditExport !== savedState.auditExport);

  const handleSave = async () => {
    await new Promise((r) => setTimeout(r, 700));
    if (simulateError) {
      throw new Error('Failed to persist policy (simulated API error)');
    }
    setSavedState({ mfaRequired, auditExport });
  };

  const handleDiscard = () => {
    setMfaRequired(savedState.mfaRequired);
    setAuditExport(savedState.auditExport);
  };

  return (
    <ComponentPage
      name="Save Bar"
      description="Dirty-form confirmation bar for sticky, fixed, or inline placement with change counter, async saving lock, and error feedback."
      importCode={`import { SaveBar } from 'invin-uix/ui/save-bar';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="SaveBar Playground"
        description="Toggle settings below to trigger the dirty-state bar, test async save lock, or simulate a save rejection."
        controls={[
          { name: 'simulateError', type: 'boolean', label: 'Simulate save error', default: false },
          {
            name: 'placement',
            type: 'select',
            label: 'Placement',
            default: 'inline',
            options: [
              { value: 'inline', label: 'Inline' },
              { value: 'sticky', label: 'Sticky' },
            ],
          },
        ]}
      >
        {(props) => {
          if (simulateError !== props.simulateError) {
            setTimeout(() => setSimulateError(props.simulateError), 0);
          }
          return (
            <div className="w-full max-w-xl space-y-4">
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[length:var(--text-label)] font-medium">
                    Enforce hardware MFA for admins
                  </span>
                  <Switch checked={mfaRequired} onCheckedChange={setMfaRequired} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[length:var(--text-label)] font-medium">
                    Stream audit events to S3 archive
                  </span>
                  <Switch checked={auditExport} onCheckedChange={setAuditExport} />
                </div>
              </div>

              {dirtyCount === 0 && (
                <p className="text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                  All settings saved. Toggle a switch above to show SaveBar.
                </p>
              )}

              <SaveBar
                open={dirtyCount > 0}
                placement={props.placement}
                changedCount={dirtyCount}
                description="Review modified security settings before applying."
                onDiscard={handleDiscard}
                onSave={handleSave}
              />
            </div>
          );
        }}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'open', type: 'boolean', default: 'true', description: 'Shows or hides the bar' },
          { name: 'message', type: 'ReactNode', default: "'You have unsaved changes'", description: 'Primary unsaved notice' },
          { name: 'changedCount', type: 'number', default: '—', description: 'Badge count of modified fields' },
          { name: 'onSave / onDiscard', type: '() => void | Promise<void>', default: '—', description: 'Save (with auto async lock) and discard callbacks' },
          { name: 'placement', type: "'sticky' | 'fixed' | 'inline'", default: "'sticky'", description: 'Positioning mode' },
          { name: 'error', type: 'string | null', default: 'Auto', description: 'Validation/save failure alert text' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Custom Actions & Inline Validation Error"
        description="Supports extra action buttons and explicit server-side save errors."
        code={`<SaveBar open changedCount={2} error="2 policy rules have conflicting CIDR ranges" onDiscard={...} onSave={...} />`}
      >
        <div className="w-full max-w-xl">
          <SaveBar
            open
            placement="inline"
            message="Pending firewall ruleset draft"
            changedCount={2}
            error="Rule #4 overlaps with restricted loopback range 127.0.0.0/8."
            extraActions={<Button variant="ghost" size="sm">Preview diff</Button>}
            onDiscard={() => {}}
            onSave={() => {}}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Real-World Example: Policy Settings Drawer"
        description="Sticky SaveBar paired with DurationInput and IpInput inside a scrollable policy Drawer."
        code={`<Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
  <DrawerBody className="space-y-4">
    <DurationInput label="Playbook Timeout" ... />
    <IpInput label="Webhook Egress CIDR" allowCidr ... />
    <SaveBar open={dirtyCount > 0} placement="sticky" changedCount={dirtyCount} ... />
  </DrawerBody>
</Drawer>`}
      >
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setDrawerOpen(true)}>
            Open Egress Policy Drawer
          </Button>
          <span className="font-mono text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
            Active policy: {savedPolicy.timeoutSec}s · {savedPolicy.cidr}
          </span>
        </div>

        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerContent side="right" size="md">
            <DrawerHeader>
              <DrawerTitle>SOAR Egress Policy</DrawerTitle>
              <DrawerDescription>
                Edit playbook execution timeout or allowed egress CIDR to trigger the sticky SaveBar.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="space-y-5">
              <DurationInput
                label="Execution Timeout"
                value={draftTimeout}
                onChange={setDraftTimeout}
                minSeconds={30}
                presets
              />
              <IpInput
                label="Allowed Webhook CIDR"
                version="ipv4"
                allowCidr
                clearable
                value={draftCidr}
                onChange={setDraftCidr}
              />
              <SaveBar
                open={drawerDirtyCount > 0}
                placement="sticky"
                changedCount={drawerDirtyCount}
                description="Review modified runner policy rules."
                onDiscard={() => {
                  setDraftTimeout(savedPolicy.timeoutSec);
                  setDraftCidr(savedPolicy.cidr);
                }}
                onSave={async () => {
                  await new Promise((r) => setTimeout(r, 500));
                  setSavedPolicy({ timeoutSec: draftTimeout, cidr: draftCidr });
                }}
              />
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </PlaygroundSection>
    </ComponentPage>
  );
}
