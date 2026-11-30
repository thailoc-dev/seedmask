# seedmask

[![CI](https://github.com/thailoc-dev/seedmask/actions/workflows/ci.yml/badge.svg)](https://github.com/thailoc-dev/seedmask/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
![Node.js >= 26](https://img.shields.io/badge/node-%3E%3D26-brightgreen)

**Seed realistic, foreign-key-consistent test data and mask PII across databases. Offline,
deterministic, one CLI.**

> [!WARNING]
> seedmask is in early development. Nothing below the "Status" section works yet. Follow the
> [roadmap](#roadmap) or [contribute](./CONTRIBUTING.md).

## Why

Every backend developer needs fake data for dev and test databases, and needs to scrub real
data when copying production locally. The existing options are shut down, paid, tied to one
database, or tied to one ORM. seedmask aims to be the free, offline tool that does both jobs:

- **Reads your real schema.** No ORM, no schema-as-code. It introspects tables, columns, primary
  and foreign keys straight from the database.
- **Never breaks foreign keys.** Tables are seeded in dependency order; every foreign key points
  at a row that was actually inserted. Circular references are detected and handled.
- **Deterministic.** The same `--seed` and the same schema always produce the same data, so tests
  stop being flaky.
- **Masks PII while copying** (planned): fake, hash, null, redact or shuffle columns, with
  subsetting that keeps relationships intact.
- **Many databases, one CLI** (planned): SQLite, Postgres, MySQL, MongoDB, Elasticsearch.
- **Agent friendly** (planned): an MCP server so coding agents can seed a dev database for you,
  with safety limits on by default.
- **Offline and free.** No account, no cloud, no telemetry. MIT licensed.

## Planned usage

```sh
npx seedmask demo --db sqlite:./demo.db --rows 10
npx seedmask plan --db postgres://localhost/app_dev
npx seedmask seed --db postgres://localhost/app_dev --rows 25 --seed 42 --dry-run
npx seedmask seed --db postgres://localhost/app_dev --rows 25 --seed 42
```

## Status

| Version | Scope                                                                    | State       |
| ------- | ------------------------------------------------------------------------ | ----------- |
| 0.1.0   | SQLite and Postgres introspection, `plan` / `seed` / `demo`, `--dry-run` | In progress |
| 0.2.0   | Config file, custom generators, `--locale vi/en`                         | Planned     |
| 0.3.0   | `mask` command, 5 masking strategies, FK-aware subsetting                | Planned     |
| 0.4.0   | MySQL and MongoDB                                                        | Planned     |
| 0.5.0   | MCP server, Elasticsearch                                                | Planned     |
| 1.0.0   | Stable CLI, 5 dialects, masking and MCP                                  | Goal        |

## Roadmap

Planned work is tracked in [GitHub issues](https://github.com/thailoc-dev/seedmask/issues).
Issues labeled `good first issue` are a good place to start.

## Requirements

Node.js **26 or newer** (the current LTS). SQLite support uses the built-in `node:sqlite` module and needs no
extra install. Other databases use optional drivers that you install only when you need them
(for example `npm install pg` for Postgres).

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) to set up the project and
open your first pull request. By participating you agree to the
[Code of Conduct](./CODE_OF_CONDUCT.md). To report a security problem, follow
[SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE)
