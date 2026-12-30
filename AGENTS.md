# AI Agent Rules — invin-uix Demo App

These rules apply to all AI coding agents working in this repository.

## 1. Manage `Unreleased` Lifecycle (Dev Only → Promote at Release)

- The `Unreleased` section in **What's New** (`src/pages/demos/WhatsNewDemo.jsx`) is for **local development before a release** and **MUST NEVER** be committed to git, pushed to `main`, or included in any production build / Vercel deployment.
- **During development:** run `pnpm sync-changelog:dev` to write upcoming changes to gitignored `src/data/changelog.preview.json`. `WhatsNewDemo.jsx` renders it **only** when `import.meta.env.DEV` is true. Whenever you add or edit entries under `## [Unreleased]` in the library's `CHANGELOG.md`, re-run `pnpm sync-changelog:dev` so local dev stays in sync.
- **At release time:**
  1. Promote `## [Unreleased]` in the library's `CHANGELOG.md` to `## [X.Y.Z] - YYYY-MM-DD` and publish `invin-uix@X.Y.Z` to npm.
  2. In `my-app`, remove any local `link:` override, update `invin-uix` to `^X.Y.Z`, and run `pnpm sync-changelog` (published-only) so the promoted version appears in `src/data/changelog.json` as `Published latest`.
  3. Delete `src/data/changelog.preview.json` once promoted so local dev matches the published release.
- `src/data/changelog.json` must contain **published npm releases only** (zero entries with `id: "unreleased"`, `version: "Unreleased"`, or `status: "preview"`).
- Never remove, bypass, or weaken `scripts/check-prod-changelog.mjs` or the `prebuild` hook in `package.json`.
- Before finishing any change touching `What's New` or `sync-changelog.mjs`, verify `pnpm build` passes and `dist/` contains no `"Not yet on npm"` or `"Preview of upcoming changes"` strings.

## 2. Keep User-Facing Changelog Consumer-Focused

- Filter out internal repository housekeeping before writing `src/data/changelog.json`:
  - Internal files/configs (`build.log`, `demo.html`, audit markdown files, `eslint.config.mjs`, `vitest.config`, `package.json` cleanup, release scripts, `@types/node` devDependency).
  - Demo app and docs maintenance entries (`* Demo`, `* Docs`, `Demo App`, `Docs`, `demo PropsTable`).
  - Test-suite churn (`Test Suite`, `Vitest Config`, `act()` warnings, lint/unused-variable renames).
  - Internal unexported components or `"Unused <Name> component"` cleanups.
- **Do** keep real consumer-facing breaking/removed API changes (for example, removed public props) honestly inside their release section — just do not highlight internal churn or invite users into a negative top-level `Removed` filter tab.

## 3. Local Library Links (`link:` / `file:`)

- **During active development:** if `pnpm-workspace.yaml` already has a local `link:` override for `invin-uix` and `my-app` imports unreleased components, **do not silently revert it** — ask the user first so their running dev server doesn't break.
- **Before committing or deploying to Vercel:** never commit or push a `link:` or `file:` override for `invin-uix` in `pnpm-workspace.yaml` or `package.json`. Confirm `invin-uix` resolves from npm (`^x.y.z`) and `pnpm build` passes cleanly.
- `scripts/check-prod-changelog.mjs` warns during local builds when a local override is active, and fails hard when `CI`, `VERCEL`, or `--strict` is set.
