import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { InputOTP } from 'invin-uix/ui/input-otp';
import { Label } from 'invin-uix/ui/label';
import { Separator } from 'invin-uix/ui/separator';

export default function InputOtpDemo() {
  const [code, setCode] = useState('');
  const [completed, setCompleted] = useState('');

  return (
    <ComponentPage
      name="Input OTP"
      description="Segmented one-time password / MFA verification input with paste distribution, numeric or alphanumeric filtering, mask mode, and keyboard navigation."
      importCode={`import { InputOTP } from 'invin-uix/ui/input-otp';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="InputOTP Playground"
        description="Adjust slot count, separator grouping, mask, and size."
        controls={[
          { name: 'length', type: 'number', label: 'Length', default: 6, min: 4, max: 8 },
          { name: 'groupSize', type: 'number', label: 'Group Size', default: 3, min: 0, max: 4 },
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
          { name: 'mask', type: 'boolean', label: 'Mask', default: false },
          { name: 'disabled', type: 'boolean', label: 'Disabled', default: false },
        ]}
      >
        {(props) => (
          <div className="space-y-3">
            <InputOTP
              key={`${props.length}-${props.groupSize}`}
              length={props.length}
              groupSize={props.groupSize}
              size={props.size}
              mask={props.mask}
              disabled={props.disabled}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'length', type: 'number', default: '6', description: 'Number of character slots (1–12)' },
          { name: 'value / defaultValue', type: 'string', default: "''", description: 'Controlled / uncontrolled code string' },
          { name: 'onChange', type: '(value: string) => void', default: '—', description: 'Fired on every change' },
          { name: 'onComplete', type: '(value: string) => void', default: '—', description: 'Fired once all slots are filled' },
          { name: 'type', type: "'numeric' | 'alphanumeric' | 'text'", default: "'numeric'", description: 'Character acceptance mode' },
          { name: 'mask', type: 'boolean', default: 'false', description: 'Mask characters as password dots' },
          { name: 'groupSize', type: 'number', default: '0', description: 'Insert a dash separator every N slots' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Slot dimensions' },
          { name: 'error', type: 'boolean | string', default: 'false', description: 'Error ring and optional alert message' },
          { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables all slots' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="2FA / MFA Verification Flow"
        description="Supports typing, pasting a 6-digit code, arrow navigation, and backspace."
        code={`<InputOTP value={code} onChange={setCode} onComplete={setCompleted} groupSize={3} />`}
      >
        <div className="space-y-3">
          <Label>Enter authenticator code</Label>
          <InputOTP value={code} onChange={setCode} onComplete={setCompleted} groupSize={3} />
          <p className="text-caption text-[var(--muted-foreground)]">
            Current: <strong className="font-mono text-[var(--foreground)]">{code || '—'}</strong>
            {completed ? ` · Last completed: ${completed}` : ''}
          </p>
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Alphanumeric & Error State"
        description="Accept letters and digits or display inline validation feedback."
        code={`<InputOTP length={4} type="alphanumeric" error="Invalid or expired token" />`}
      >
        <InputOTP length={4} type="alphanumeric" defaultValue="A9" error="Invalid or expired token" />
      </PlaygroundSection>
    </ComponentPage>
  );
}
