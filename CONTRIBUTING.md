# Contributing to seedmask

Thanks for helping. This guide covers everything from setting up the project to getting a pull
request merged.

## Ground rules

- `main` is protected. Every change, including the maintainers', lands through a pull request
  with green CI. Nobody pushes to `main` directly.
- For anything bigger than a small fix, open an issue first so we can agree on the approach
  before you spend time on code.
- Be kind. See the [Code of Conduct](./CODE_OF_CONDUCT.md).
- Security problems go through [SECURITY.md](./SECURITY.md), never a public issue.

## Setup

You need Node.js **26 or newer** (the current LTS) and npm 11. `.nvmrc` pins the major version,
so `nvm use`, `fnm`, `mise` and Volta pick it up automatically. `npm install` refuses to run on an
older Node (`devEngines` in `package.json`).

```sh
git clone https://github.com/<you>/seedmask.git
cd seedmask
npm install
npm run check   # lint + typecheck + tests
```

Run the CLI from source, with no build step:

```sh
npm run dev -- --help
# or
node src/cli.ts --help
```

## Scripts

| Command             | What it does                                                          |
| ------------------- | --------------------------------------------------------------------- |
| `npm run dev -- …`  | Run the CLI straight from `src/` (Node type stripping)                |
| `npm test`          | Run the test suite with `node:test`                                   |
| `npm run typecheck` | `tsc --noEmit`                                                        |
| `npm run lint`      | Biome lint and format check                                           |
| `npm run lint:fix`  | Apply Biome fixes and formatting                                      |
| `npm run check`     | All of the above. CI runs the same thing                              |
| `npm run build`     | Emit `dist/` (runs automatically before `npm pack` and `npm publish`) |

## How the code runs

The source is TypeScript that Node.js runs directly through
[type stripping](https://nodejs.org/api/typescript.html). That shapes a few rules:

- **Erasable syntax only.** No `enum`, `namespace`, or constructor parameter properties. Use
  `as const` objects instead of enums. `tsc` enforces this with `erasableSyntaxOnly`.
- **Import with the `.ts` extension**: `import { plan } from './plan.ts'`.
- **Type-only imports use `import type`** (`verbatimModuleSyntax`).
- **Published packages ship JavaScript.** Node refuses to type-strip files inside
  `node_modules`, so `npm run build` compiles `src/` into `dist/` before publishing. Locally you
  never need to build.

## Use the platform

We target only the current Node.js LTS, so prefer built-ins over dependencies and over
hand-written helpers. `tsc` targets `esnext` and emits it unchanged.

| Need                   | Use                                                                   |
| ---------------------- | --------------------------------------------------------------------- |
| CLI flags              | `parseArgs` from `node:util`                                          |
| Terminal colors        | `styleText` from `node:util` (respects `NO_COLOR` and non-TTY)        |
| SQLite                 | `node:sqlite` (`DatabaseSync`)                                        |
| Closing connections    | `using` / `await using` with `Symbol.dispose`, `DisposableStack`      |
| Dates and durations    | `Temporal` (never `Temporal.Now` in data generation)                  |
| Set algebra            | `Set.prototype.union`, `intersection`, `difference`…                  |
| Lazy pipelines         | Iterator helpers: `.map()`, `.filter()`, `.take()`, `Iterator.concat` |
| Caches and grouping    | `Map.prototype.getOrInsert`, `Map.groupBy`, `Object.groupBy`          |
| Escaping in regexes    | `RegExp.escape`                                                       |
| Checking caught errors | `Error.isError`                                                       |
| Reading JSON           | `import x from './x.json' with { type: 'json' }`                      |
| Tests                  | `node:test`, `node:assert/strict`                                     |

## Project principles

These come from the product requirements and are checked in review:

1. **Offline.** seedmask never makes network calls other than to the databases the user points
   it at. No telemetry.
2. **Zero runtime dependencies for the core.** SQLite works with `node:*` modules only. Each
   additional database driver is an `optionalDependency`, loaded lazily with a clear error if it
   is missing.
3. **Deterministic.** The same seed and schema must produce byte-for-byte identical output. Never
   use `Math.random()`, `Date.now()` or `new Date()` in data generation; use the seeded PRNG and
   a fixed reference date.
4. **Safe by default.** Never write to a database that looks like production without an explicit
   flag. Writes run in a single transaction and roll back on error.
5. **Clear errors.** User-facing failures throw `SeedmaskError` with a short English message and
   a specific exit code (see `src/errors.ts`). Anything else is reported as a bug.

## Tests

- Tests live in `tests/` and use `node:test` with `node:assert/strict`.
- Every pure function (ordering, value generation, PRNG, masking) needs unit tests.
- Every dialect needs tests against a real database: a temporary file or `:memory:` for SQLite,
  service containers in CI for server databases.
- Changes to generation must include a determinism test: same seed gives the same data, a
  different seed gives different data.

## Adding a database dialect

1. Add `src/introspect/<dialect>.ts` that maps the database catalog onto the shared types in
   `src/schema.ts`.
2. Add the driver to `optionalDependencies` and import it lazily.
3. Add `tests/<dialect>.test.ts` and, for server databases, a service container in
   `.github/workflows/ci.yml`.
4. Document the connection string format in `README.md`.

## Commits and pull requests

- Branch from `main`: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
- Write commit messages and PR titles in [Conventional Commits](https://www.conventionalcommits.org/)
  style, e.g. `feat(seed): handle self-referencing foreign keys`. PRs are squash-merged, so the
  PR title becomes the commit on `main`.
- Keep a PR to one logical change. Smaller PRs get reviewed faster.
- Add an entry under `## [Unreleased]` in [CHANGELOG.md](./CHANGELOG.md) for any user-visible
  change.
- Make sure `npm run check` passes before you ask for review.

## Releases (maintainers)

1. Move the `Unreleased` entries in `CHANGELOG.md` under a new version heading and bump
   `version` in `package.json`, in a pull request.
2. After it merges, tag the merge commit: `git tag v0.1.0 && git push origin v0.1.0`.
3. The `release` workflow runs the checks and publishes to npm with provenance.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE).
