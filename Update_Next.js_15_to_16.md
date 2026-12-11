# Update Next.js 15 to 16

**Codex Handoff – t4s-web_js**  
**Baseline:** 2026-12-11  
**Document date:** 2026-12-11

## 1. Objective

Upgrade the existing website from Next.js 15.5.29 to Next.js 16.5.1 while maintaining its existing functionality, appearance and architecture.

- Resolve remaining npm security vulnerabilities.
- Modernize the Next.js and ESLint configuration.
- Update compatible React dependencies.
- Align Node.js type definitions with the local runtime.
- Maintain a reproducible and stable production build.

## 2. Environment and baseline

| Parameter | Baseline |
|---|---|
| Project | `/home/marc/web_projects/t4s-web_js` |
| OS | Pop!_OS |
| Node.js | 24.24.0 |
| npm | 11.21.3 |
| Git branch | `migration/nextjs-16` |
| Git working tree | Modified before migration |
| Previous security update | Completed |
| Previous production build | Successful |
| Previous local development test | Successful |

Verify this baseline before making changes.

The pre-migration verification baseline is:

- The current Git branch is `migration/nextjs-16`.
- The worktree contains an unrelated pre-existing modification to
  `.vscode/settings.json` and the untracked migration plan itself.
- Preserve `.vscode/settings.json` unchanged; do not include it in migration
  edits or commits.
- The current commit is `0be9bb2 fix(security): update dependencies and Next.js to 15.5.29`.
- Local Node.js is `24.24.0`, not the Node.js 24.23.0 value recorded in the
  original baseline.
- The package manifest currently declares `next: ^15.5.9`, while `npm ls`
  resolves Next.js 15.5.29 and the package lock currently records 15.5.29.
- React and React DOM resolve to 19.1.1.
- Run `npm ci` before edits and record whether it succeeds. This validates the
  current lockfile before the framework migration.

## 3. Current security status

The initial `npm audit` reported 17 vulnerabilities. After running `npm audit fix`, the number of reported vulnerabilities was reduced to two.

| Severity | Before | After |
|---|---:|---:|
| Critical | 2 | 0 |
| High | 9 | 1 |
| Moderate | 6 | 1 |
| **Total** | **17** | **2** |

Both remaining audit findings relate to the transitive PostCSS dependency of Next.js:

- Next.js: 15.5.29
- Next.js internal PostCSS: 8.4.31
- Project PostCSS: 8.5.34

Next.js explicitly requires PostCSS 8.4.31. The npm audit recommends upgrading to Next.js 16.5.1.

Do not use `npm audit fix --force`.

## 4. Dependency updates

The following target versions are based on the local npm registry results supplied on 2026-12-08.

| Package | Current | Target |
|---|---|---|
| next | 15.5.29 | 16.5.1 |
| react | 19.1.1 | 19.3.1 |
| react-dom | 19.1.1 | 19.3.1 |
| eslint-config-next | 15.1.7 | 16.5.1 |
| eslint | 9.36.0 | 9.39.5 |
| @types/node | 20.19.17 | 24.19.5 |
| @types/react | 19.1.13 | 19.3.3 |
| @types/react-dom | 19.1.9 | 19.3.0 |
| typescript | 5.9.2 | 5.9.3 |
| postcss | 8.5.34 | Retain |
| tailwindcss | 3.4.17 | Retain |
| lucide-react | 0.509.0 | Retain |

Verify package availability, engine requirements and peer dependency compatibility before installation.

Do not introduce unrelated major-version updates.

Registry verification performed during plan adjustment:

- Next.js 16.5.1 requires Node.js `>=20.9.0` and supports React
  `^18.2.0 || ^19.0.0`.
- `eslint-config-next` 16.5.1 requires ESLint `>=9.0.0` and TypeScript
  `>=4.8.4 <6.1.0`.
- React 19.3.1 and React DOM 19.3.1 are available and should be aligned exactly.
- The proposed TypeScript 5.9.3 and ESLint 9.39.5 updates are available.
- The proposed React type packages and `@types/node` 24.19.5 are available.
- Do not upgrade ESLint to the currently available 10.x major.
- Pin target versions explicitly in `package.json` for migration reproducibility
  rather than introducing new broad caret ranges.

## 5. Implementation tasks

### Phase A – Repository analysis

- Verify Git branch, status and baseline commit.
- Inspect application structure and relevant source files.
- Identify App Router and Pages Router usage.
- Identify Next.js 16 breaking changes affecting the project.
- Inspect existing build, routing and deployment configuration.
- Report relevant findings before implementation.

### Phase B – Framework migration

- Upgrade Next.js, React and React DOM.
- Align eslint-config-next with Next.js.
- Update compatible ESLint and TypeScript dependencies.
- Update @types/node to a compatible 24.x version.
- Update React type definitions.
- Regenerate package-lock.json using npm.
- Resolve dependency conflicts without using force or legacy-peer-deps.

### Phase C – Configuration migration

Update `next.config.js`:

- Remove the deprecated `eslint` configuration.
- Preserve any other valid configuration.

Update `package.json` scripts:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "typecheck": "next typegen && tsc --noEmit"
}
```

Update `eslint.config.mjs`:

- Replace FlatCompat with native ESLint Flat Config.
- Preserve Next.js Core Web Vitals and TypeScript rules.
- Configure appropriate generated-file exclusions.
- Remove @eslint/eslintrc as a direct dependency only if no longer required.

Use the native config shape exported by `eslint-config-next`:

```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);
```

Verify this exact import shape against the installed package before finalizing
the migration. If the package export or local ESLint version differs, use the
package-supported equivalent rather than retaining `FlatCompat`.

### Phase D – Application compatibility

Inspect and adapt application code only where necessary.

The repository is currently a Pages Router application. Relevant source areas
are [pages](/home/marc/web_projects/t4s-web_js/pages) and
[components](/home/marc/web_projects/t4s-web_js/components). No App Router,
middleware, proxy, Server Action, async request API, `cookies()`, `headers()`,
or `draftMode()` usage was found in the initial analysis.

Expected migration impact:

- Preserve `next/head`, `next/image`, Pages Router rendering and existing
  navigation.
- Do not migrate the Pages Router to the App Router.
- Review `next/image` usage for Next.js 16 image behavior, but change source
  code only for actual compatibility or build errors.
- There are no known params or searchParams changes because route parameters
  are not currently used.

Pay particular attention to:

- Async request APIs.
- params and searchParams.
- cookies(), headers() and draftMode().
- Middleware and proxy conventions.
- Server Components and Server Actions.
- Image optimization.
- Routing and caching behaviour.
- Turbopack production build compatibility.
- React compatibility.

Do not introduce new features or unrelated refactoring.

Preserve website content, layout, navigation, responsive behaviour and branding.

### Phase E – Validation

Run and document:

```bash
npm ci
npm audit
npm audit --omit=dev
npm ls
npm run lint
npm run typecheck
npm run build
```

Perform runtime smoke tests using both the development server and production server.

```bash
# Development server
npm run dev

# Production server (after a successful build, with the development server stopped)
npm run start
```

Check all relevant pages, navigation, images, styling, markdown rendering and browser console errors.

Required route smoke-test checklist:

| Area | Routes |
|---|---|
| Landing and navigation | `/`, `/impressum`, `/privacy` |
| Questionnaire | `/fragebogen_start`, `/fragebogen_de`, `/fragebogen_fr` |
| Use cases | `/use-cases/ProduktionsCase`, `/use-cases/HeizungsCase`, `/use-cases/KostenTabelle_1`, `/use-cases/AboutStatistics` |
| API | `/api/hello` |

For each route:

- Verify HTTP success and no server-side render error.
- Verify expected page text and primary navigation.
- Verify desktop and mobile layout.
- Verify `next/image` assets and their loading behavior.
- Check the browser console and network panel for migration-induced errors.
- Exercise internal links and back/forward navigation.
- Verify questionnaire language selection and form behavior.
- Verify markdown rendering where present.
- Exercise `/api/hello` and verify its response.

Distinguish pre-existing issues from migration-induced regressions.

## 6. GitHub workflow – analysis only

Inspect:

- `.github/workflows/dev-status.yml`
- `scripts/build_status.py`
- `public/chatgpt-status.json`

Evaluate:

- Whether npm installation is required.
- Node.js 20 versus Node.js 24.
- Suppressed npm installation errors (`|| true`).
- Workflow trigger configuration.
- GitHub token permissions.
- Automatic commit and push behaviour.
- Potential concurrent update conflicts.
- Whether a separate build and validation workflow should be introduced.

Provide recommendations but do not modify this workflow during the framework migration.

Recorded workflow assessment:

- The workflow is a status side effect, not a framework build workflow.
- Node.js 20 is still compatible with Next.js 16.5.1, but Node.js 24 should be
  used for migration parity unless a separate workflow intentionally validates
  another runtime.
- `npm ci --ignore-scripts --fund=false || true` must not suppress dependency
  installation failures. A later fix should run `npm ci` without `|| true` and
  require it to succeed.
- The workflow does not trigger on `migration/**`, only `main`, `dev`, and
  `feature/**`.
- The status script [scripts/build_status.py](/home/marc/web_projects/t4s-web_js/scripts/build_status.py)
  does not execute a build or typecheck. Its `next_build_ok: true` is currently
  a default, not verified build evidence.
- The workflow grants `contents: write`, commits status JSON, and pushes it
  back. It should continue to run only with the permissions it requires.
- Concurrent pushes and `git fetch origin`/branch comparison in
  `build_status.py` create a possible race or stale-status risk.
- Introduce a separate pull-request build and validation workflow after this
  migration. It should run Node.js 24, `npm ci`, lint, typecheck and build,
  and should not automatically commit or push on pull requests.
- Keep this workflow unchanged while implementing the framework migration.

## 7. Restrictions

- Work exclusively on `migration/nextjs-16`.
- Do not modify or merge into main.
- Do not push changes to GitHub.
- Do not create Git commits without approval.
- Do not use `npm audit fix --force`.
- Do not use `--legacy-peer-deps`.
- Do not introduce permanent dependency overrides without approval.
- Do not change Tailwind CSS to version 4.
- Do not change TypeScript or ESLint to a new major version.
- Do not suppress lint or TypeScript errors to achieve a successful build.

## 8. Acceptance criteria

- [ ] Next.js 16.5.1 or an explicitly approved compatible target is installed.
- [ ] React and React DOM versions are aligned.
- [ ] No unresolved dependency conflicts.
- [ ] No critical or high npm audit findings.
- [ ] Preferably zero npm audit findings overall.
- [ ] ESLint and TypeScript validation successful.
- [ ] Production build successful.
- [ ] Development and production runtime smoke tests successful.
- [ ] Existing website functionality and appearance preserved.
- [ ] package.json and package-lock.json consistent.
- [ ] All changes documented.
- [ ] The pre-existing `.vscode/settings.json` modification remains excluded
  from migration commits.

If an acceptance criterion cannot be met, report the reason and proposed remediation rather than bypassing the requirement.

## 9. Final report

Provide a structured migration report containing:

1. Executive summary.
2. Dependency versions before and after.
3. Modified files and reasons.
4. Breaking changes identified and resolved.
5. Security audit results before and after.
6. Build, lint, typecheck and runtime test results.
7. GitHub workflow assessment.
8. Remaining issues and risks.
9. Recommended next steps.
10. Git diff summary.

## 10. References

- [Next.js – Upgrading to Version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Next.js – ESLint configuration](https://nextjs.org/docs/app/api-reference/config/eslint)

## 11. Known limitations and scope decisions

- Target package versions and their compatibility must be verified against the registry before installation.
- The application source code and production hosting environment have not yet been fully assessed.
- Tailwind CSS remains on its existing major version to isolate the migration.
- GitHub workflow changes, Dependabot review and GitHub synchronization are deferred until after migration validation and approval.
