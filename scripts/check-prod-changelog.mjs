import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const changelogPath = path.resolve(rootDir, 'src/data/changelog.json');

if (!fs.existsSync(changelogPath)) {
  console.error(`[check-prod-changelog] Missing ${changelogPath}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(changelogPath, 'utf8'));
const releases = Array.isArray(data?.releases) ? data.releases : [];

const bad = releases.filter(
  (r) =>
    String(r?.id || '').toLowerCase() === 'unreleased' ||
    String(r?.version || '').toLowerCase() === 'unreleased' ||
    r?.status === 'preview'
);

if (bad.length > 0) {
  console.error(
    `[check-prod-changelog] BLOCKED: src/data/changelog.json contains ${bad.length} unreleased/preview release(s).`
  );
  console.error(
    'Run `pnpm sync-changelog` (without --include-unreleased) before building or pushing to production.'
  );
  process.exit(1);
}

console.log(
  `[check-prod-changelog] OK: ${releases.length} published releases, 0 unreleased/preview entries.`
);

// Check for local link:/file: overrides referencing invin-uix.
// Local dev builds allow them with a warning; CI/Vercel builds fail hard.
const isProdEnv = Boolean(process.env.VERCEL || process.env.CI || process.argv.includes('--strict'));
const pkgPath = path.resolve(rootDir, 'package.json');
const workspacePath = path.resolve(rootDir, 'pnpm-workspace.yaml');
const localOverrideHits = [];

if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const specs = [
    ['package.json dependencies.invin-uix', pkg?.dependencies?.['invin-uix']],
    ['package.json devDependencies.invin-uix', pkg?.devDependencies?.['invin-uix']],
    ['package.json pnpm.overrides.invin-uix', pkg?.pnpm?.overrides?.['invin-uix']],
  ];
  for (const [label, spec] of specs) {
    if (typeof spec === 'string' && /^(link|file):/i.test(spec.trim())) {
      localOverrideHits.push(`${label} = "${spec}"`);
    }
  }
}

if (fs.existsSync(workspacePath)) {
  const ws = fs.readFileSync(workspacePath, 'utf8');
  if (/^\s*invin-uix:\s*(link|file):/im.test(ws)) {
    localOverrideHits.push('pnpm-workspace.yaml overrides.invin-uix');
  }
}

if (localOverrideHits.length > 0) {
  const summary = localOverrideHits.join(', ');
  if (isProdEnv) {
    console.error(`[check-prod-changelog] BLOCKED: Local invin-uix override found in CI/Vercel build: ${summary}`);
    console.error('Publish invin-uix to npm, remove the link:/file: override, and update package.json before deploying.');
    process.exit(1);
  }
  console.warn(
    `[check-prod-changelog] WARN: Local invin-uix override active (${summary}) — OK for local dev, blocked on CI/Vercel.`
  );
}
