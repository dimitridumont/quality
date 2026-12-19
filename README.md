# @hexa-web/quality

Shared ESLint, Prettier, TypeScript, lint-staged and commitlint configs for Hexa Web projects.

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
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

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

### .prettierignore

```json
// package.json
{
  "scripts": {
    "postinstall": "cp node_modules/@hexa-web/quality/.prettierignore .prettierignore"
  }
}
```

### GitHub Actions

One workflow, called by every project: secret scan over the whole history, `npm audit` on production dependencies when the lockfile changed, lint, tests and knip when the project has them, then the build.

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

Pin the commit SHA of a version tag. Dependabot moves the pin when a new version is tagged: give each project a `.github/dependabot.yml` with the `github-actions` ecosystem.

Add `with: { build: false }` when the build needs variables the CI does not have: the types are then checked with `next typegen` and `tsc`.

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
