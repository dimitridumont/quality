# @hexa-web/quality

Shared ESLint, Prettier, TypeScript, lint-staged, commitlint and knip configs for Hexa Web projects.

## Install

```bash
npm install dimitridumont/quality
```

## Usage

### ESLint

```js
// eslint.config.mjs
export { default } from "@hexa-web/quality/eslint"
```

TypeScript files are linted with type information. A promise must be awaited or handled, and a `switch` on a union must cover every member. A JSX event handler may be async, as in `onSubmit={handleSubmit(send)}`. Each file must belong to a `tsconfig.json`, and ESLint runs from the project root. `**/*.ts` skips folders that start with a dot, such as `src/app/.well-known`: list them in `include`.

An empty block, such as a `catch` that ignores its error, holds a comment that says why. An `interface` only augments a declaration, inside `declare global` or `declare module`: anywhere else, write a `type`.

Projects split into `src/modules/<module>/{domain,application,infrastructure,presentation}` add the boundary rules. A module reaches another one only through its `domain/**` or its `<module>.composition.ts`, and the domain imports nothing but `@/modules/shared`.

```js
// eslint.config.mjs
import quality from "@hexa-web/quality/eslint"
import modules from "@hexa-web/quality/eslint/modules"
import { defineConfig } from "eslint/config"

export default defineConfig([...quality, ...modules(import.meta.url)])
```

### Prettier

```json
// package.json
{
	"prettier": "@hexa-web/quality/prettier"
}
```

### TypeScript

```json
// tsconfig.json
{
	"extends": "@hexa-web/quality/tsconfig",
	"compilerOptions": {
		"paths": {
			"@/*": ["./src/*"]
		}
	},
	"include": [
		"next-env.d.ts",
		"**/*.ts",
		"**/*.tsx",
		".next/types/**/*.ts",
		".next/dev/types/**/*.ts"
	],
	"exclude": ["node_modules"]
}
```

`paths` and `include` stay in the project: TypeScript resolves them from the file that declares them.

### lint-staged and husky

Both tools ship with this package: do not add them to the project's `devDependencies`.

```json
// package.json
{
	"scripts": {
		"prepare": "husky"
	}
}
```

```js
// lint-staged.config.mjs
export { default } from "@hexa-web/quality/lint-staged"
```

```sh
# .husky/pre-commit
npx lint-staged
```

### commitlint

Checks each commit message against Conventional Commits. Line lengths and subject case are not checked. The `content` type is added for changes to the text or images of a site. The tool ships with this package.

```js
// commitlint.config.mjs
export { default } from "@hexa-web/quality/commitlint"
```

```sh
# .husky/commit-msg
npx commitlint --edit "$1"
```

### knip

Reports unused files, exports and dependencies. The tool ships with this package. An export used in its own file is not reported. The config already covers the commitlint and lint-staged files, the `husky` and `knip` scripts, and the exports that generated code leaves unused: shadcn components in `src/components/ui` and Supabase types in `src/lib/supabase/database.types.ts`.

```json
// package.json
{
	"scripts": {
		"knip": "knip"
	}
}
```

```ts
// knip.config.ts
export { default } from "@hexa-web/quality/knip"
```

A project that needs more spreads the shared config and adds to it, for example the scripts run by hand. A key the project sets replaces the shared one: spread it too, as in `ignoreBinaries: [...quality.ignoreBinaries, "prettier"]`. `entry` replaces knip's default entry files but keeps those of its plugins, such as Next.js pages:

```ts
// knip.config.ts
import quality from "@hexa-web/quality/knip"

const knipConfig = {
	...quality,
	entry: ["scripts/*.mjs"],
}

export default knipConfig
```

### .prettierignore

Prettier cannot extend an ignore file. Copy this package's `.prettierignore` to the project root, then add the project's own entries below its lines, such as a generated file.

### GitHub Actions

One workflow, called by every project: secret scan over the whole history (with the project's `.betterleaks.toml`, otherwise the default rules plus Supabase secret keys), actionlint and zizmor on the workflows, `npm audit` on production dependencies when the lockfile changed, then `db:lint`, lint, the Prettier check, tests and knip when the project has them, then the build.

```yaml
# .github/workflows/verification.yml
name: Vérification

on:
    push:
        branches: [main]
    pull_request:
        branches: [main]

permissions:
    contents: read

concurrency:
    group: verification-${{ github.ref }}
    cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
    verifier:
        permissions:
            actions: read
            contents: read
        uses: dimitridumont/quality/.github/workflows/verification.yml@<commit SHA of the tag> # vX.Y.Z
```

A zizmor finding that is accepted on purpose gets a `# zizmor: ignore[<audit>]` comment on its line.

Pin the commit SHA of a version tag, the version of `@hexa-web/quality` in `package-lock.json`. Dependabot does not update that dependency, so it ignores the pins too: bump both together.

```yaml
# .github/dependabot.yml
- package-ecosystem: github-actions
  directory: /
  ignore:
      - dependency-name: "dimitridumont/quality*"
```

Add `with: { build: false }` when the build needs variables the CI does not have: the types are then checked with `next typegen` and `tsc`.

Two more inputs, both `true` by default:

- `audit: false` delivers despite a vulnerability in production dependencies, for example from a `workflow_dispatch` input.
- `typecheck: false` skips `tsc` when `build` is `false` and another job already builds the project.

Projects that test their database call a second workflow. It starts Supabase locally, fails when `npm run db:types` changes a committed file, writes its keys to `.env.local` and runs `npm run test:supabase`.

```yaml
jobs:
    eprouver:
        uses: dimitridumont/quality/.github/workflows/tests-supabase.yml@<commit SHA of the tag> # vX.Y.Z
```

A deployment job that is re-run stops when `main` has moved on since its commit:

```yaml
- uses: dimitridumont/quality/.github/actions/dernier-commit@<commit SHA of the tag> # vX.Y.Z
```

A Supabase backup dumps the linked database, fails when the dump is empty or misses `auth.users` or the business table, then encrypts it with the project's `sauvegarde.age.pub`. The Supabase CLI must be installed and linked first.

```yaml
- uses: dimitridumont/quality/.github/actions/supabase-snapshot@<commit SHA of the tag> # vX.Y.Z
  with:
      sortie: snapshot.tar.gz.age
      table: interventions
```

Before the very first migration, `base-vierge-admise: "true"` accepts a database without the business table. The daily backup never sets it.

A Supabase Storage backup downloads a bucket, fails when files are missing, encrypts it with `sauvegarde.age.pub` and publishes it as a GitHub release tagged `<bucket>-<date>`. It then deletes the releases beyond `garder`. An empty bucket fails the job, unless `bucket-vide-admis: "true"` while the project has no file yet. The Supabase CLI must be installed and linked first, and the job needs `contents: write`.

```yaml
- uses: dimitridumont/quality/.github/actions/supabase-stockage@<commit SHA of the tag> # vX.Y.Z
  with:
      bucket: photos
      garder: 2
```

A deployment job installs the Vercel CLI at the version pinned in the action, cached and added to `PATH`. Node must be set up first.

```yaml
- uses: dimitridumont/quality/.github/actions/vercel-cli@<commit SHA of the tag> # vX.Y.Z
```

### Claude Code

A `Stop` hook that sends Claude back to work until `tsc`, ESLint on the changed files and `npm test` pass. It only runs when files under `src` or `supabase` changed since the last green check.

```json
// .claude/settings.json
{
	"hooks": {
		"Stop": [
			{
				"hooks": [
					{
						"type": "command",
						"command": "sh \"$CLAUDE_PROJECT_DIR/node_modules/@hexa-web/quality/claude/verifier.sh\"",
						"timeout": 180,
						"statusMessage": "Typage, lint et tests..."
					}
				]
			}
		]
	}
}
```
