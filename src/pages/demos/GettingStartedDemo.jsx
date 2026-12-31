import React from 'react';
import { Card, CardContent } from 'invin-uix/ui/card';
import { Badge } from 'invin-uix/ui/badge';
import { Separator } from 'invin-uix/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'invin-uix/ui/tabs';
import { 
  CheckCircle, 
  Package, 
  Palette, 
  Code, 
  Stack, 
  Sparkle, 
  Info, 
  Lightning, 
  Cube
} from 'invin-uix/ui/icons';
import { useLibConfig } from '../../LibConfigContext.jsx';

function Step({ num, title, children }) {
  return (
    <div className="flex gap-4">
      <div className="h-7 w-7 rounded-full bg-[var(--accent-soft)] flex items-center justify-center shrink-0 mt-0.5">
        <span className="text-caption font-bold text-[var(--accent)]">{num}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-page-title font-semibold text-[var(--foreground)] mb-2">{title}</p>
        {children}
      </div>
    </div>
  );
}

function CodeBlock({ title, code }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border)] overflow-hidden">
      {title && (
        <div className="px-3 py-1.5 border-b border-[var(--border)] bg-[var(--card)]">
          <span className="text-caption font-semibold text-[var(--muted-foreground-faint)] uppercase tracking-[0.05em]">{title}</span>
        </div>
      )}
      <pre className="p-4 text-data font-mono text-[var(--foreground)] overflow-x-auto leading-relaxed bg-[var(--card)]/30">
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
}

function InlineCode({ children }) {
  return (
    <code className="rounded-[var(--radius-sm)] bg-[var(--secondary)] px-1.5 py-0.5 font-mono text-[length:var(--text-caption)] text-[var(--foreground)]">
      {children}
    </code>
  );
}

export default function GettingStartedDemo() {
  const libConfig = useLibConfig();
  const [activeTab, setActiveTab] = React.useState('vite-v4');

  return (
    <div className="space-y-10">

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="info" size="sm">Guide</Badge>
          <Badge variant="outline" size="sm">v{libConfig.version}</Badge>
        </div>
        <h2 className="text-display font-bold text-[var(--foreground)] tracking-[-0.02em]">Getting Started</h2>
        <p className="text-body text-[var(--muted-foreground)] mt-1 max-w-2xl leading-relaxed">
          Set up <strong className="text-[var(--foreground)] font-semibold">invin-uix</strong> in a new or existing React project. This guide covers build tool prerequisites, framework integration guides (Vite + Tailwind v4, Tailwind CSS v3, and Next.js App Router), theming, and import patterns.
        </p>
      </div>

      <Separator />

      {/* Requirements & Compatibility Matrix */}
      <section className="space-y-4">
        <div>
          <h3 className="text-section font-semibold text-[var(--foreground)]">Framework & Build Tool Compatibility</h3>
          <p className="text-body text-[var(--muted-foreground)] mt-1">
            Review the compatibility matrix below to determine the supported configuration, CSS engine requirements, and component boundary rules for your project stack.
          </p>
        </div>

        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
          <table className="w-full text-left text-body border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--card)]">
                <th className="py-2.5 px-4 font-semibold text-[var(--foreground)] whitespace-nowrap">Environment / Framework</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--foreground)] whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--foreground)]">Styling / Tokens</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--foreground)]">Component Boundary</th>
                <th className="py-2.5 px-4 font-semibold text-[var(--foreground)]">Integration & Setup Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr className="hover:bg-[var(--card)]/50 transition-colors">
                <td className="py-3.5 px-4 font-medium text-[var(--foreground)] whitespace-nowrap align-middle">
                  <div className="flex items-center gap-2">
                    <Lightning size={16} weight="bold" className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span>Vite + Tailwind CSS v4</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                  <Badge variant="success" size="sm" className="whitespace-nowrap">Recommended</Badge>
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Native Tailwind v4 <InlineCode>@theme</InlineCode> + <InlineCode>@source</InlineCode> scanner
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Client-side SPA (React 18 / 19)
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Primary build target; verified in Demo App production build and live runtime.
                </td>
              </tr>
              <tr className="hover:bg-[var(--card)]/50 transition-colors">
                <td className="py-3.5 px-4 font-medium text-[var(--foreground)] whitespace-nowrap align-middle">
                  <div className="flex items-center gap-2">
                    <Code size={16} weight="bold" className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span>Tailwind CSS v3</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                  <Badge variant="success" size="sm" className="whitespace-nowrap">Supported</Badge>
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  PostCSS + CSS Custom Properties; requires explicit <InlineCode>content</InlineCode> scanning
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Client-side React 18 / 19
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Fully compatible via PostCSS. Add <InlineCode>node_modules/invin-uix/dist/**/*.&#123;js,mjs&#125;</InlineCode> to your <InlineCode>tailwind.config.js</InlineCode> content array.
                </td>
              </tr>
              <tr className="hover:bg-[var(--card)]/50 transition-colors">
                <td className="py-3.5 px-4 font-medium text-[var(--foreground)] whitespace-nowrap align-middle">
                  <div className="flex items-center gap-2">
                    <Cube size={16} weight="bold" className="shrink-0 text-[var(--info)]" aria-hidden="true" />
                    <span>Next.js App Router</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                  <Badge variant="success" size="sm" className="whitespace-nowrap">Supported</Badge>
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Import <InlineCode>tokens.css</InlineCode> in root <InlineCode>app/layout.tsx</InlineCode>
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Server Components render directly; interactive callbacks require Client boundaries
                </td>
                <td className="py-3.5 px-4 text-caption text-[var(--muted-foreground)] align-middle leading-relaxed">
                  Fully compatible with App Router and Pages Router. All components declare <InlineCode>&apos;use client&apos;;</InlineCode> in dist. Import <InlineCode>invin-uix/tokens.css</InlineCode> in root <InlineCode>app/layout.tsx</InlineCode>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          {[
            { label: 'Node.js', value: '18+', desc: 'LTS recommended' },
            { label: 'React', value: '18 or 19', desc: 'With react-dom' },
            { label: 'Tailwind CSS', value: 'v4+', desc: 'Recommended (v3 requires config)' },
            { label: 'Package Manager', value: 'npm / pnpm', desc: 'pnpm or npm supported' },
          ].map(r => (
            <Card key={r.label} className="h-full">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-body font-medium text-[var(--foreground)]">{r.label}</span>
                  <Badge variant="outline" size="sm" className="shrink-0 whitespace-nowrap">{r.value}</Badge>
                </div>
                <p className="text-caption text-[var(--muted-foreground)] mt-1">{r.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      {/* Framework Integration Guides */}
      <section className="space-y-6">
        <div>
          <h3 className="text-section font-semibold text-[var(--foreground)]">Integration Guides</h3>
          <p className="text-body text-[var(--muted-foreground)] mt-1">
            Select your target framework and styling configuration below for step-by-step installation and configuration instructions.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} variant="enclosed" className="w-full">
          <div className="max-w-full overflow-x-auto mb-6">
            <TabsList>
              <TabsTrigger value="vite-v4">
                <span className="flex items-center gap-1.5">
                  <Lightning size={14} weight="bold" className="text-[var(--accent)]" />
                  Vite + Tailwind v4 (Recommended)
                </span>
              </TabsTrigger>
              <TabsTrigger value="tailwind-v3">
                <span className="flex items-center gap-1.5">
                  <Code size={14} weight="bold" className="text-[var(--degraded)]" />
                  Tailwind CSS v3 Setup
                </span>
              </TabsTrigger>
              <TabsTrigger value="nextjs">
                <span className="flex items-center gap-1.5">
                  <Cube size={14} weight="bold" className="text-[var(--info)]" />
                  Next.js App Router
                </span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: Vite + Tailwind v4 */}
          <TabsContent value="vite-v4" className="space-y-6 focus-visible:outline-none">
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-page-title font-semibold text-[var(--foreground)]">Vite + Tailwind CSS v4 Setup</span>
                  <Badge variant="success" size="sm">Verified</Badge>
                </div>
                <p className="text-body text-[var(--muted-foreground)]">
                  The recommended, zero-config integration for Invin-UI. Tailwind v4 native <code className="text-data font-mono text-[var(--accent)]">@theme</code> utilities and <code className="text-data font-mono text-[var(--accent)]">@source</code> scanning deliver instant compilation without separate config files or presets.
                </p>
              </div>
            </div>

            <Step num="1" title="Create a Vite + React project">
              <CodeBlock code={`npm create vite@latest my-app -- --template react
cd my-app`} />
            </Step>

            <Step num="2" title="Install dependencies">
              <CodeBlock code={`npm install invin-uix
npm install tailwindcss @tailwindcss/vite`} />
            </Step>

            <Step num="3" title="Configure Vite">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                Edit <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">vite.config.js</code> to include the Tailwind v4 plugin:
              </p>
              <CodeBlock title="vite.config.js" code={`import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})`} />
            </Step>

            <Step num="4" title="Setup CSS">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                Replace <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">src/index.css</code> with these lines. The <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">@source</code> directive instructs Tailwind v4 to scan compiled <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">invin-uix</code> components for utility classes. Geist + Geist Mono are <strong className="text-[var(--foreground)]">local static .woff2 assets distributed with the package</strong> and load automatically via relative paths in <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">tokens.css</code>. No external font install is required.
              </p>
              <CodeBlock title="src/index.css" code={`@import "tailwindcss";
@import "invin-uix/tokens.css";
@source "../node_modules/invin-uix/dist";

/* Base reset */
html, body, #root {
  min-height: 100vh;
  background-color: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans), system-ui, sans-serif;
}

body { margin: 0; }`} />
            </Step>

            <Step num="5" title="Set theme + accent">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                In <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">src/main.jsx</code>, set <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">data-theme</code> and optional <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">data-accent</code> before rendering. Note that <code className="text-data font-mono text-[var(--accent)]">:root</code> defaults to the <code className="text-data font-mono text-[var(--accent)]">xdr</code> accent family automatically:
              </p>
              <CodeBlock title="src/main.jsx" code={`import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Set theme: 'dark' (default) | 'light'
document.documentElement.setAttribute('data-theme', 'dark')

// Optional product accent: defaults to 'xdr' if omitted.
// Set to customize product branding: 'xdr' | 'xdrplus' | 'oxdr' | 'gsos' | 'pulse' | 'regimentAI' | 'assentra'
document.documentElement.setAttribute('data-accent', 'xdr')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`} />
            </Step>

            <Step num="6" title="Use components">
              <CodeBlock title="src/App.jsx" code={`import { Button } from 'invin-uix/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from 'invin-uix/ui/card'

function App() {
  return (
    <div style={{ padding: '40px' }}>
      <Card style={{ maxWidth: '400px' }}>
        <CardHeader>
          <CardTitle>Welcome to invin-uix</CardTitle>
        </CardHeader>
        <CardContent>
          <Button>Get Started</Button>
          <Button variant="outline" style={{ marginLeft: '8px' }}>Learn More</Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default App`} />
            </Step>

            <Step num="7" title="Run development server">
              <CodeBlock code={`npm run dev`} />
            </Step>
          </TabsContent>

          {/* TAB 2: Tailwind CSS v3 Setup */}
          <TabsContent value="tailwind-v3" className="space-y-6 focus-visible:outline-none">
            {/* Setup Callout */}
            <div className="rounded-[var(--radius-md)] border-l-4 border-l-[var(--accent)] border border-[var(--border)] bg-[var(--card)] p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Info size={18} weight="bold" className="text-[var(--accent)]" />
                <span className="text-page-title font-semibold text-[var(--foreground)]">Tailwind CSS v3 Configuration Requirements</span>
                <Badge variant="success" size="sm">Supported</Badge>
              </div>
              <p className="text-body text-[var(--foreground)] font-medium leading-relaxed">
                <em>Ensure your Tailwind configuration scans the compiled distribution files for arbitrary utility classes.</em>
              </p>
              <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                Invin-UI components use arbitrary Tailwind utility classes (such as <code className="text-data font-mono text-[var(--accent)]">bg-[var(--card)]</code>, <code className="text-data font-mono text-[var(--accent)]">rounded-[var(--radius-md)]</code>, and <code className="text-data font-mono text-[var(--accent)]">border-[var(--border)]</code>). In Tailwind v3, these classes are generated by configuring the Tailwind JIT scanner to scan the <code className="text-data font-mono text-[var(--accent)]">invin-uix</code> distribution package in your <code className="text-data font-mono text-[var(--accent)]">tailwind.config.js</code> <code className="text-data font-mono text-[var(--accent)]">content</code> array.
              </p>
              <p className="text-caption text-[var(--muted-foreground-faint)] leading-relaxed">
                Note: Standard Tailwind v3 JIT requirement for scanning pre-compiled component library dependencies.
              </p>
            </div>

            <Step num="1" title="Install dependencies">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                Install <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">invin-uix</code> alongside Tailwind v3, PostCSS, and Autoprefixer:
              </p>
              <CodeBlock code={`npm install invin-uix
npm install -D tailwindcss@^3 postcss autoprefixer
npx tailwindcss init -p`} />
            </Step>

            <Step num="2" title="Configure PostCSS">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                Ensure <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">postcss.config.js</code> enables Tailwind and Autoprefixer:
              </p>
              <CodeBlock title="postcss.config.js" code={`export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`} />
            </Step>

            <Step num="3" title="Configure tailwind.config.js (Mandatory Content Scanning)">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                In <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">tailwind.config.js</code>, you <strong>must add</strong> the path to the <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">invin-uix/dist</code> folder. Without this, Tailwind v3 will not generate the utility classes needed by Invin-UI components:
              </p>
              <CodeBlock title="tailwind.config.js" code={`/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    // MANDATORY: Scan invin-uix compiled distribution chunks for arbitrary utility classes
    // (e.g. bg-[var(--card)], border-[var(--border)], text-[var(--foreground)])
    './node_modules/invin-uix/dist/**/*.{js,mjs}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`} />
            </Step>

            <Step num="4" title="Setup CSS and PostCSS pipeline handling">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                In your primary stylesheet (e.g. <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">src/index.css</code>), import Tailwind directives and Invin-UI tokens:
              </p>
              <CodeBlock title="src/index.css" code={`@tailwind base;
@tailwind components;
@tailwind utilities;

/* Invin-UI design tokens & CSS custom properties */
@import "invin-uix/tokens.css";

/* Base reset */
html, body, #root {
  min-height: 100vh;
  background-color: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans), system-ui, sans-serif;
}

body { margin: 0; }`} />
              <div className="mt-3 p-3 rounded-[var(--radius-sm)] bg-[var(--secondary)]/40 border border-[var(--border)] text-caption text-[var(--muted-foreground)] leading-relaxed space-y-1.5">
                <div>
                  <strong className="text-[var(--foreground)] font-semibold">PostCSS & CSS Minifier Notice:</strong>
                </div>
                <p>
                  <code className="text-data font-mono text-[var(--accent)]">invin-uix/tokens.css</code> contains an <code className="text-data font-mono text-[var(--accent)]">@theme inline</code> directive authored for Tailwind v4. How this directive is handled depends on your specific PostCSS and CSS minification toolchain.
                </p>
                <p>
                  Standard PostCSS processes typically pass unknown at-rules through without halting. However, modern CSS minifiers or strict AST linters (such as LightningCSS) may emit warnings or errors regarding unknown at-rules (e.g. <code className="text-data font-mono text-[var(--degraded)]">[lightningcss minify] Unknown at rule: @theme</code>). If your pipeline rejects unknown at-rules, configure your parser to ignore <code className="text-data font-mono text-[var(--accent)]">@theme</code>, or load <code className="text-data font-mono text-[var(--accent)]">tokens.css</code> via a standard HTML <code className="text-data font-mono text-[var(--accent)]">&lt;link&gt;</code> tag outside of PostCSS.
                </p>
              </div>
            </Step>

            <Step num="5" title="Initialize theme + optional accent">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                In your app entry point (e.g. <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">src/main.jsx</code>), set the root data attributes:
              </p>
              <CodeBlock title="src/main.jsx" code={`import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Theme: 'dark' (default) | 'light'
document.documentElement.setAttribute('data-theme', 'dark')

// Optional product accent: defaults to 'xdr' if omitted.
// Set only if you need an alternative product theme (e.g. 'gsos', 'pulse', 'regimentAI')
document.documentElement.setAttribute('data-accent', 'xdr')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`} />
            </Step>

            <Step num="6" title="Verify rendering">
              <CodeBlock title="src/App.jsx" code={`import { Button } from 'invin-uix/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from 'invin-uix/ui/card'

export default function App() {
  return (
    <div style={{ padding: '40px' }}>
      <Card style={{ maxWidth: '400px' }}>
        <CardHeader>
          <CardTitle>Tailwind v3 Integration</CardTitle>
        </CardHeader>
        <CardContent>
          <Button>Action Button</Button>
          <Button variant="outline" style={{ marginLeft: '8px' }}>Secondary</Button>
        </CardContent>
      </Card>
    </div>
  )
}`} />
            </Step>
          </TabsContent>

          {/* TAB 3: Next.js App Router */}
          <TabsContent value="nextjs" className="space-y-6 focus-visible:outline-none">
            {/* Architectural Info Box */}
            <div className="rounded-[var(--radius-md)] border-l-4 border-l-[var(--info)] border border-[var(--border)] bg-[var(--card)] p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Info size={18} weight="bold" className="text-[var(--info)]" />
                <span className="text-page-title font-semibold text-[var(--foreground)]">Next.js App Router Boundary & Hydration Architecture</span>
                <Badge variant="success" size="sm">Supported</Badge>
              </div>
              <p className="text-body text-[var(--foreground)] font-medium leading-relaxed">
                <em>Status: Fully Supported — all component entry points ship with pre-configured <code className="text-data font-mono text-[var(--accent)]">'use client';</code> directives for seamless Server and Client Component interop.</em>
              </p>
              <div className="text-body text-[var(--muted-foreground)] leading-relaxed space-y-2">
                <p>
                  Every compiled component entry file in <code className="text-data font-mono text-[var(--accent)]">invin-uix/dist/components/*/index.js</code> explicitly declares <code className="text-data font-mono text-[var(--accent)]">'use client';</code>. Because of this, Next.js recognizes Invin-UI components as Client Component boundaries automatically.
                </p>
                <p>
                  <strong className="text-[var(--foreground)] font-semibold">Server Components can render Invin-UI components directly:</strong> You do <em>not</em> need to mark your entire page (<code className="text-data font-mono text-[var(--accent)]">app/page.tsx</code>) with <code className="text-data font-mono text-[var(--accent)]">'use client';</code> just to render static Invin-UI cards, badges, or layout elements.
                </p>
                <p>
                  <strong className="text-[var(--foreground)] font-semibold">When is a Client Component required?</strong> Next.js Server Components cannot pass functions or event callbacks (such as <code className="text-data font-mono text-[var(--accent)]">onClick={'{...}'}</code> or <code className="text-data font-mono text-[var(--accent)]">onChange={'{...}'}</code>) to Client Components. When you need interactive event handlers, local React state (<code className="text-data font-mono text-[var(--accent)]">useState</code>), or browser APIs, isolate those interactive controls inside a dedicated Client Component leaf or wrapper.
                </p>
              </div>
            </div>

            <Step num="1" title="Install dependencies">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                Install <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">invin-uix</code> into your Next.js application:
              </p>
              <CodeBlock code={`npm install invin-uix`} />
              <p className="text-caption text-[var(--muted-foreground-faint)] mt-1.5">
                Note: Phosphor icons are supplied via the <code className="text-data font-mono text-[var(--accent)]">@phosphor-icons/react</code> npm package dependency, which is installed automatically with <code className="text-data font-mono text-[var(--accent)]">invin-uix</code>. <code className="text-data font-mono text-[var(--accent)]">recharts</code> is only required as a peer dependency if you import charting components.
              </p>
            </Step>

            <Step num="2" title="Import global CSS in root layout">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                In Next.js App Router, global stylesheets must be imported in the root layout (<code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">app/layout.tsx</code>):
              </p>
              <CodeBlock title="app/layout.tsx" code={`import type { Metadata } from 'next'
import 'invin-uix/tokens.css'
import './globals.css'

export const metadata: Metadata = {
  title: 'Invin-UI Next.js App',
  description: 'Enterprise React UI with Next.js App Router',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-theme="dark">
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased">
        {children}
      </body>
    </html>
  )
}`} />
            </Step>

            <Step num="3" title="Hydration & theme attributes guidance">
              <div className="space-y-3 text-body text-[var(--muted-foreground)]">
                <p>
                  Understand the exact conditions for theme attributes and hydration suppression:
                </p>
                <ul className="list-disc list-inside space-y-2 pl-2 text-caption text-[var(--muted-foreground)]">
                  <li>
                    <strong className="text-[var(--foreground)] font-semibold">Static Theme Configurations:</strong> If your root layout statically sets <code className="text-data font-mono text-[var(--accent)]">data-theme="dark"</code>, server-rendered HTML and client HTML match identically. <strong className="text-[var(--foreground)] font-semibold">No suppressHydrationWarning is needed.</strong>
                  </li>
                  <li>
                    <strong className="text-[var(--foreground)] font-semibold">Dynamic Pre-Hydration Themes:</strong> If you use an inline script, cookie/storage check, or a theme manager (such as <code className="text-data font-mono text-[var(--accent)]">next-themes</code>) that synchronizes or mutates <code className="text-data font-mono text-[var(--accent)]">data-theme</code> on <code className="text-data font-mono text-[var(--accent)]">&lt;html&gt;</code> before React hydrates, add <code className="text-data font-mono text-[var(--accent)]">suppressHydrationWarning</code> <strong>strictly to the &lt;html&gt; tag</strong>. This prevents React from warning about attribute changes on that specific root tag.
                  </li>
                  <li>
                    <strong className="text-[var(--foreground)] font-semibold">Avoid Blanket Suppression:</strong> Do <em>not</em> place <code className="text-data font-mono text-[var(--accent)]">suppressHydrationWarning</code> on child components or page elements. Blanket suppression masks genuine hydration bugs (such as invalid DOM nesting or client-only state leaks).
                  </li>
                  <li>
                    <strong className="text-[var(--foreground)] font-semibold">Local Static Typography:</strong> Geist Sans and Geist Mono are local static <code className="text-data font-mono text-[var(--accent)]">.woff2</code> font files distributed inside the package and loaded via relative CSS paths. No external font configuration is needed unless you choose to override the typeface.
                  </li>
                </ul>
              </div>
            </Step>

            <Step num="4" title="Server Component & Client Component integration example">
              <p className="text-body text-[var(--muted-foreground)] mb-2">
                Demonstrating the correct Next.js App Router boundary: the page is a standard Server Component rendering Invin-UI components directly, while interactive buttons with callbacks are isolated in a Client Component:
              </p>
              <div className="space-y-3">
                <CodeBlock title="components/InteractiveActions.tsx (Client Component)" code={`'use client';

import { Button } from 'invin-uix/ui/button';

export function InteractiveActions() {
  return (
    <div className="flex gap-3">
      <Button onClick={() => alert('Client interaction triggered!')}>
        Interactive Action
      </Button>
      <Button variant="outline" onClick={() => console.log('Secondary action')}>
        Secondary
      </Button>
    </div>
  );
}`} />
                <CodeBlock title="app/page.tsx (Server Component — no 'use client' required)" code={`// This is a standard Next.js Server Component
import { Card, CardHeader, CardTitle, CardContent } from 'invin-uix/ui/card';
import { Badge } from 'invin-uix/ui/badge';
import { Sparkle } from 'invin-uix/ui/icons';
import { InteractiveActions } from '../components/InteractiveActions';

export default function HomePage() {
  return (
    <main className="p-8 max-w-2xl mx-auto space-y-6">
      {/* Invin-UI Card and Badge rendered directly in a Server Component */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkle size={18} weight="bold" className="text-[var(--accent)]" />
              Server Component with Invin-UI
            </CardTitle>
            <Badge variant="outline" size="sm">Server Component Page</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-body text-[var(--muted-foreground)]">
            Static Invin-UI components render directly on the server. Interactive controls with callbacks are isolated in client components.
          </p>
          {/* Client Component leaf handling event callbacks */}
          <InteractiveActions />
        </CardContent>
      </Card>
    </main>
  );
}`} />
              </div>
            </Step>

            <Step num="5" title="Next.js App Router Checklist">
              <div className="rounded-[var(--radius-md)] border border-[var(--border)] p-4 bg-[var(--card)]/40 space-y-2">
                <span className="text-label font-semibold text-[var(--foreground)]">Pre-Deployment Verification Checklist:</span>
                <ul className="space-y-1.5 text-caption text-[var(--muted-foreground)]">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
                    <span><code className="text-data font-mono text-[var(--accent)]">import 'invin-uix/tokens.css'</code> is located in the root <code className="text-data font-mono text-[var(--accent)]">app/layout.tsx</code>.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
                    <span>Root <code className="text-data font-mono text-[var(--accent)]">&lt;html&gt;</code> has <code className="text-data font-mono text-[var(--accent)]">data-theme</code>; add <code className="text-data font-mono text-[var(--accent)]">suppressHydrationWarning</code> only if mutating theme before hydration.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
                    <span>Interactive controls with <code className="text-data font-mono text-[var(--accent)]">onClick</code> or local state hooks are isolated inside Client Components marked with <code className="text-data font-mono text-[var(--accent)]">'use client';</code>.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={14} weight="bold" className="text-[var(--ok)] shrink-0" />
                    <span>If using Tailwind with Next.js, <code className="text-data font-mono text-[var(--accent)]">content</code> includes <code className="text-data font-mono text-[var(--accent)]">{"./node_modules/invin-uix/dist/**/*.{js,mjs}"}</code>.</span>
                  </li>
                </ul>
              </div>
            </Step>
          </TabsContent>
        </Tabs>
      </section>

      <Separator />

      {/* Theming */}
      <section className="space-y-4">
        <h3 className="text-section font-semibold text-[var(--foreground)]">Theming & Token Architecture</h3>
        <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
          The library supports <strong className="text-[var(--foreground)] font-semibold">dark/light themes</strong> via <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">html[data-theme]</code> and <strong className="text-[var(--foreground)] font-semibold">{libConfig.accentCount} product accents</strong> via <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">html[data-accent]</code>. Setting <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">data-accent</code> is optional; <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">:root</code> defaults to <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">xdr</code> automatically. Structure and spacing remain constant across themes.
        </p>
        <CodeBlock title="Theme & accent switching" code={`// Theme: 'dark' (default) | 'light'
document.documentElement.setAttribute('data-theme', 'dark')

// Accent (one per product):
// Defaults to 'xdr' if omitted. Set to select a product branding family:
// xdr        → ISOC Core      (blue)
// xdrplus    → ISOC Extension (purple)
// oxdr       → UEMP           (red)
// gsos       → GRC            (magenta)
// pulse      → CPS Pulse      (orange)
// regimentAI → RegimentAI     (green)
// assentra   → Assentra       (violet)
document.documentElement.setAttribute('data-accent', 'xdr')`} />
      </section>

      <Separator />

      {/* Import patterns */}
      <section className="space-y-4">
        <h3 className="text-section font-semibold text-[var(--foreground)]">Import patterns</h3>
        <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
          Every component is available under its own subpath for optimal tree-shaking:
        </p>
        <CodeBlock code={`// Components — each on its own subpath
import { Button } from 'invin-uix/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from 'invin-uix/ui/card'
import { Badge } from 'invin-uix/ui/badge'
import { Dialog, DialogTrigger, DialogContent } from 'invin-uix/ui/dialog'
import { Input } from 'invin-uix/ui/input'
import { Select, SelectTrigger, SelectContent, SelectItem } from 'invin-uix/ui/select'

// Icons — all ~1500 Phosphor icons re-exported from @phosphor-icons/react, tree-shakeable
// Use the Phosphor name (MagnifyingGlass, not Search; House, not Home)
import { MagnifyingGlass, Bell, Gear, House } from 'invin-uix/ui/icons'
// Custom product icons (26 Invinsense product SVGs)
import { ProductIcon } from 'invin-uix/ui/icons'

// Layout components
import { Sidebar } from 'invin-uix/ui/sidebar'
import { Topbar } from 'invin-uix/ui/topbar'
import { Menu } from 'invin-uix/ui/menu'

// Design tokens + Tailwind @theme utilities (no config needed for Tailwind v4)
import 'invin-uix/tokens.css'`} />
      </section>

      <Separator />

      {/* What's included */}
      <section className="space-y-4">
        <h3 className="text-section font-semibold text-[var(--foreground)]">What's included</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { icon: Stack, title: `${libConfig.componentCountDisplay} Components`, desc: 'Button, Card, Dialog, DataTable, Sidebar, and more' },
            { icon: Palette, title: 'Design Tokens', desc: 'Colours, typography, spacing, borders, motion; local woff2 fonts' },
            { icon: Sparkle, title: `${libConfig.accentCount} Product Accents`, desc: 'ISOC Core (default), UEMP, GRC, CPS Pulse, RegimentAI, Assentra' },
            { icon: Code, title: 'Zero Config (v4)', desc: `Tailwind v${libConfig.tailwindVersion} @theme utilities — no preset or config file` },
            { icon: Package, title: 'Tree-shakeable', desc: 'Subpath imports, ESM only, @phosphor-icons/react re-exported' },
            { icon: CheckCircle, title: 'Dark + Light', desc: 'Full theme support — switch via data-theme' },
          ].map(f => (
            <Card key={f.title} hover>
              <CardContent className="py-3">
                <div className="flex items-center gap-2 mb-1">
                  <f.icon weight="bold" style={{ width: 14, height: 14, color: 'var(--accent)' }} />
                  <span className="text-label font-semibold text-[var(--foreground)]">{f.title}</span>
                </div>
                <p className="text-caption text-[var(--muted-foreground)]">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      {/* Next steps */}
      <section className="space-y-3">
        <h3 className="text-section font-semibold text-[var(--foreground)]">Next steps</h3>
        <ul className="space-y-2 text-body text-[var(--muted-foreground)]">
          <li className="flex items-center gap-2"><CheckCircle weight="bold" style={{ width: 14, height: 14, color: 'var(--ok)' }} /> Browse the component demos in the sidebar</li>
          <li className="flex items-center gap-2"><CheckCircle weight="bold" style={{ width: 14, height: 14, color: 'var(--ok)' }} /> Read the UI Guide for design principles and token reference</li>
          <li className="flex items-center gap-2"><CheckCircle weight="bold" style={{ width: 14, height: 14, color: 'var(--ok)' }} /> Switch theme and accent in the topbar to see live token updates</li>
          <li className="flex items-center gap-2"><CheckCircle weight="bold" style={{ width: 14, height: 14, color: 'var(--ok)' }} /> Override <code className="text-data font-mono text-[var(--accent)] bg-[var(--secondary)] px-1 py-0.5 rounded-[var(--radius-sm)]">--font-sans</code> in your CSS to use a different typeface</li>
        </ul>
      </section>

    </div>
  );
}
