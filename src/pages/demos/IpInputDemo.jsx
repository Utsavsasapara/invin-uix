import { useState } from 'react';
import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { IpInput, isValidIpCidr } from 'invin-uix/ui/ip-input';
import { Badge } from 'invin-uix/ui/badge';
import { Button } from 'invin-uix/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from 'invin-uix/ui/table';
import { Separator } from 'invin-uix/ui/separator';

export default function IpInputDemo() {
  const [ipValue, setIpValue] = useState('10.24.0.0/16');
  const [ipv6Value, setIpv6Value] = useState('2001:db8:85a3::/48');
  const [ruleInput, setRuleInput] = useState('192.168.50.0/24');
  const [rules, setRules] = useState([
    { cidr: '10.24.0.0/16', scope: 'Corporate VPC' },
    { cidr: '172.16.10.5', scope: 'Bastion Jump Host' },
  ]);

  return (
    <ComponentPage
      name="IP Input"
      description="Segmented 4-octet IPv4/CIDR field with dot/slash/backspace navigation and clipboard paste distribution, plus IPv6/dual-stack modes and validators."
      importCode={`import { IpInput, isValidIpv4, isValidIpCidr } from 'invin-uix/ui/ip-input';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="IpInput Playground"
        description="Paste an address like '192.168.10.0/24', press '.' or '/' to advance slots, or toggle CIDR/IPv6 options."
        controls={[
          {
            name: 'version',
            type: 'select',
            label: 'Version',
            default: 'ipv4',
            options: [
              { value: 'ipv4', label: 'IPv4' },
              { value: 'ipv6', label: 'IPv6' },
              { value: 'any', label: 'Any (IPv4 or IPv6)' },
            ],
          },
          { name: 'allowCidr', type: 'boolean', label: 'Allow CIDR prefix', default: true },
          { name: 'segmented', type: 'boolean', label: 'Segmented octets (IPv4)', default: true },
          { name: 'clearable', type: 'boolean', label: 'Clearable', default: true },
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
        ]}
      >
        {(props) => {
          const val = props.version === 'ipv6' ? ipv6Value : ipValue;
          const setVal = props.version === 'ipv6' ? setIpv6Value : setIpValue;
          const valid = val ? isValidIpCidr(val, props.version, props.allowCidr) : false;

          return (
            <div className="w-full max-w-sm space-y-3">
              <IpInput
                label="Ingress Allowlist"
                description="Supports pasting full IP/CIDR strings."
                value={val}
                onChange={setVal}
                version={props.version}
                allowCidr={props.allowCidr}
                segmented={props.segmented}
                clearable={props.clearable}
                size={props.size}
              />
              <p className="font-[family-name:var(--font-mono)] text-[length:var(--text-caption)] text-[var(--muted-foreground)]">
                Value: "{val}" · Valid: {valid ? 'true' : 'false'}
              </p>
            </div>
          );
        }}
      </InteractiveDemo>

      <Separator variant="bold" />

      <PropsTable
        props={[
          { name: 'value / defaultValue', type: 'string', default: "''", description: 'Controlled or initial IP / CIDR string' },
          { name: 'onChange', type: '(value: string) => void', default: '—', description: 'Emits current IP/CIDR string' },
          { name: 'version', type: "'ipv4' | 'ipv6' | 'any'", default: "'ipv4'", description: 'Validation & editor address family' },
          { name: 'allowCidr', type: 'boolean', default: 'false', description: 'Enable /prefix subnet mask entry' },
          { name: 'segmented', type: 'boolean', default: 'true', description: 'Use 4-octet editor when version=ipv4' },
          { name: 'validateOnBlur', type: 'boolean', default: 'true', description: 'Validate IP/CIDR automatically on blur' },
          { name: 'error / success', type: 'string', default: '—', description: 'Validation feedback messages' },
        ]}
      />

      <Separator variant="bold" />

      <PlaygroundSection
        title="Validation States & Dual-Stack Modes"
        description="Pair with explicit error/success messages for firewall policy forms."
        code={`<IpInput label="Bastion Host" defaultValue="172.16.0.10" success="Reachable via private VPC" />
<IpInput label="Blocked Peer" defaultValue="999.1.1.1" error="Octet out of 0-255 range" />`}
      >
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
          <IpInput
            label="Bastion Host"
            defaultValue="172.16.0.10"
            success="Verified internal static IP"
          />
          <IpInput
            label="Restricted Loopback"
            defaultValue="127.0.0.1"
            error="Loopback addresses cannot be whitelisted"
          />
        </div>
      </PlaygroundSection>

      <PlaygroundSection
        title="Real-World Example: Firewall Egress Allowlist"
        description="Interactive allowlist rule builder validating IPv4 and CIDR ranges before adding entries."
        code={`<IpInput label="Allowlist CIDR" allowCidr clearable value={ruleInput} onChange={setRuleInput} />
<Button size="sm" disabled={!isValidIpCidr(ruleInput, 'ipv4', true)}>Add Rule</Button>`}
      >
        <div className="w-full max-w-xl space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <IpInput
                label="Add Trusted Subnet / Host"
                allowCidr
                clearable
                value={ruleInput}
                onChange={setRuleInput}
              />
            </div>
            <Button
              size="md"
              disabled={!isValidIpCidr(ruleInput, 'ipv4', true)}
              onClick={() => {
                if (!rules.some((r) => r.cidr === ruleInput)) {
                  setRules((prev) => [...prev, { cidr: ruleInput, scope: 'Custom Policy' }]);
                }
              }}
            >
              Add Rule
            </Button>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>CIDR / Host</TableHead>
                  <TableHead>Scope</TableHead>
                  <TableHead className="w-[90px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((r) => (
                  <TableRow key={r.cidr}>
                    <TableCell className="font-mono text-[length:var(--text-caption)]">{r.cidr}</TableCell>
                    <TableCell>
                      <Badge variant="outline" size="sm">{r.scope}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRules((prev) => prev.filter((item) => item.cidr !== r.cidr))}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </PlaygroundSection>
    </ComponentPage>
  );
}
