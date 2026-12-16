import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { SecretInput } from 'invin-uix/ui/secret-input';
import { Separator } from 'invin-uix/ui/separator';

export default function SecretInputDemo() {
  const [apiKey, setApiKey] = useState('sk_live_51Nx9AbCdEf1234a9f2');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [rotatingCount, setRotatingCount] = useState(0);

  const handleRotate = async () => {
    await new Promise((r) => setTimeout(r, 700));
    const nextSuffix = Math.random().toString(36).slice(2, 6);
    const nextMiddle = Math.random().toString(36).slice(2, 12);
    setApiKey(`sk_live_${nextMiddle}${nextSuffix}`);
    setRotatingCount((c) => c + 1);
  };

  return (
    <ComponentPage
      name="Secret Input"
      description="Credential, API key, and secret input with visibility toggle, auto-hide timer, prefix-suffix read-only mask previews, built-in CopyButton, async rotation, strength meter, and lifecycle status."
      importCode={`import { SecretInput } from 'invin-uix/ui/secret-input';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="SecretInput Playground"
        description="Experiment with size, strength meter, clearable, and reveal options."
        controls={[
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
          { name: 'showStrength', type: 'boolean', label: 'Show strength', default: true },
          { name: 'clearable', type: 'boolean', label: 'Clearable', default: true },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="w-full max-w-md">
            <SecretInput
              label="Signing Secret"
              placeholder="Enter secret passphrase..."
              defaultValue="S3cure!Pass#2026"
              size={props.size}
              showStrength={props.showStrength}
              clearable={props.clearable}
              disabled={props.disabled}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'value / defaultValue', type: 'string', default: "''", description: 'Controlled / uncontrolled secret string' },
          { name: 'onValueChange', type: '(value: string) => void', default: '—', description: 'Callback with updated string on input or clear' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Input control height preset' },
          { name: 'maskFormat', type: "'dots' | 'prefix-suffix'", default: "'dots'", description: 'Masked preview format on readOnly credentials' },
          { name: 'revealable', type: 'boolean', default: 'true', description: 'Show / hide toggle button' },
          { name: 'autoHideMs', type: 'number', default: '—', description: 'Automatically re-mask after N ms when revealed' },
          { name: 'copyable', type: 'boolean', default: 'true', description: 'Built-in CopyButton (always copies full raw value)' },
          { name: 'clearable', type: 'boolean', default: 'false', description: 'Clear button when editable and non-empty' },
          { name: 'onRegenerate', type: '() => void | Promise<void>', default: '—', description: 'Rotation trigger with async loading lock & error handling' },
          { name: 'showStrength', type: 'boolean', default: 'false', description: '4-segment strength meter with semantic text rating' },
          { name: 'status / expiresAt', type: "'active' | 'expiring' | 'expired' | 'revoked'", default: '—', description: 'Credential lifecycle indicator & expiry timestamp' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Read-Only API Key with Rotation & Prefix Mask"
        description="Shows a recognizable prefix-suffix mask while keeping the CopyButton copying the real token, plus async key rotation."
        code={`<SecretInput
  label="Production API Key"
  value={apiKey}
  readOnly
  maskFormat="prefix-suffix"
  status="active"
  expiresAt="in 30 days"
  onRegenerate={handleRotate}
/>`}
      >
        <div className="w-full max-w-md space-y-2">
          <SecretInput
            label="Production API Key"
            value={apiKey}
            readOnly
            maskFormat="prefix-suffix"
            status="active"
            expiresAt="in 30 days"
            onRegenerate={handleRotate}
            hint={rotatingCount > 0 ? `Rotated ${rotatingCount} time(s)` : 'Click rotate to simulate async key rotation.'}
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Editable Secret with Strength, Prefix, Clear & Auto-Hide"
        description="Automatically re-masks 4 seconds after revealing and evaluates password strength live."
        code={`<SecretInput
  label="Webhook Secret"
  required
  prefix="whsec_"
  clearable
  showStrength
  autoHideMs={4000}
  value={webhookSecret}
  onValueChange={setWebhookSecret}
/>`}
      >
        <div className="w-full max-w-md space-y-4">
          <SecretInput
            label="Webhook Secret"
            required
            prefix="whsec_"
            clearable
            showStrength
            autoHideMs={4000}
            placeholder="Paste endpoint secret..."
            value={webhookSecret}
            onValueChange={setWebhookSecret}
            description="Auto-hides 4s after reveal."
          />

          <SecretInput
            label="Revoked Token"
            value="tok_revoked_0011223344"
            readOnly
            maskFormat="prefix-suffix"
            status="expired"
            expiresAt="2026-01-15"
            error="This credential has expired and can no longer authenticate requests."
          />
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
