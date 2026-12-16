import { ComponentPage, PlaygroundSection, PropsTable, InteractiveDemo } from '../../components/PlaygroundSection.jsx';
import { CodeBlock, DiffViewer } from 'invin-uix/ui/code-block';
import { Separator } from 'invin-uix/ui/separator';

const YARA_RULE = `rule detect_smb_lateral_movement {
  meta:
    author = "ISOC Threat Research"
    severity = "high"
  strings:
    $ipc = "\\\\IPC$" ascii wide
    $admin = "\\\\ADMIN$" ascii wide
  condition:
    any of ($ipc, $admin)
}`;

const OLD_POLICY = `version: 1
action: allow
port: 80
tls: false
rate_limit: 1000`;

const NEW_POLICY = `version: 2
action: deny
port: 443
tls: true
audit: true
rate_limit: 250`;

export default function CodeBlockDemo() {
  return (
    <ComponentPage
      name="Code Block & Diff Viewer"
      description="Line-numbered monospace CodeBlock for YARA, Sigma, DQL, and YAML snippets, plus unified/split DiffViewer for policy and configuration changes."
      importCode={`import { CodeBlock, DiffViewer } from 'invin-uix/ui/code-block';`}
      badges={[{ label: 'New', variant: 'accent' }]}
    >
      <InteractiveDemo
        title="CodeBlock Playground"
        description="Toggle line numbers, soft wrap, and copy controls."
        controls={[
          { name: 'showLineNumbers', type: 'boolean', label: 'Line Numbers', default: true },
          { name: 'wrap', type: 'boolean', label: 'Soft Wrap', default: false },
          { name: 'copyable', type: 'boolean', label: 'Copyable', default: true },
        ]}
      >
        {(props) => (
          <div className="w-full">
            <CodeBlock
              filename="smb_lateral.yar"
              language="yara"
              code={YARA_RULE}
              highlightLines={[3, 4]}
              showLineNumbers={props.showLineNumbers}
              wrap={props.wrap}
              copyable={props.copyable}
            />
          </div>
        )}
      </InteractiveDemo>

      <Separator variant="bold" />

      <div className="space-y-4">
        <p className="text-[var(--muted-foreground)] font-[600] uppercase tracking-[0.05em] text-[var(--muted-foreground-faint)]">CodeBlock & DiffViewer Props</p>
        <PropsTable
          props={[
            { name: 'code', type: 'string', default: '—', description: 'Source code, query, or rule text (CodeBlock)' },
            { name: 'filename / language', type: 'string', default: '—', description: 'Header filename and format badge' },
            { name: 'highlightLines', type: 'number[]', default: '—', description: '1-indexed line numbers to highlight (CodeBlock)' },
            { name: 'showLineNumbers', type: 'boolean', default: 'true', description: 'Show line number gutters' },
            { name: 'oldCode / newCode', type: 'string', default: '—', description: 'Original and updated text (DiffViewer)' },
            { name: 'mode', type: "'unified' | 'split'", default: "'unified'", description: 'Diff layout mode (DiffViewer)' },
            { name: 'allowModeToggle', type: 'boolean', default: 'true', description: 'Show Unified/Split switcher in header (DiffViewer)' },
          ]}
        />
      </div>

      <Separator variant="bold" />

      <PlaygroundSection
        title="DiffViewer (Unified & Split)"
        description="Compare firewall or detection policy revisions with automatic + / − counts."
        code={`<DiffViewer filename="firewall-policy.yaml" language="yaml" oldCode={oldPolicy} newCode={newPolicy} />`}
      >
        <DiffViewer
          filename="firewall-policy.yaml"
          language="yaml"
          oldCode={OLD_POLICY}
          newCode={NEW_POLICY}
          oldLabel="Revision 1"
          newLabel="Revision 2"
        />
      </PlaygroundSection>
    </ComponentPage>
  );
}
