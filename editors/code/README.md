<p align="center">
  <a href="https://quary.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://utfs.io/f/30765a8e-3dd9-4dc3-b905-11de822e71e4-yajpew.png">
      <img src="https://utfs.io/f/30765a8e-3dd9-4dc3-b905-11de822e71e4-yajpew.png" height="128">
    </picture>
    <h1 align="center">sqruff</h1>
  </a>
</p>

<p align="center">
  <a aria-label="Quary logo" href="https://quary.dev/">
    <img src="https://img.shields.io/badge/MADE%20BY%20Quary-000000.svg?style=for-the-badge&logo=Quary&labelColor=000">
  </a>
  <a aria-label="CodSpeed" href="https://codspeed.io/quarylabs/sqruff?utm_source=badge">
    <img src="https://img.shields.io/endpoint?url=https://codspeed.io/badge.json?utm_source=badge" alt="CodSpeed Badge"/>
  </a>
</p>

`sqruff` is a SQL linter and formatter written in Rust.

- Linting: advanced, configurable SQL linting
- Formatting: automated, configurable formatting
- Speed: fast and efficient
- Portability: easy to integrate into dev workflows

Try it in the browser: https://playground.quary.dev

## Table of contents

1. [Quickstart](#quickstart)
2. [Editor integrations](#editor-integrations)
3. [Documentation](#documentation)

## Quickstart

### Install (macOS)

```bash
brew install sqruff
```

For other platforms (pip, cargo, binary downloads), see the [installation guide](https://playground.quary.dev/docs/getting-started/installation/).

### Lint a project

```bash
sqruff lint . --dialect postgres
```

### Configure a project

Create a `.sqruff` file in your project root:

```ini
[sqruff]
dialect = postgres
```

Then run without the `--dialect` flag:

```bash
sqruff lint .
```

## Editor integrations

`sqruff` ships an LSP server (`sqruff lsp`) usable from any editor. This repo
maintains two integrations:

- VS Code: [`editors/code`](editors/code)
- Zed: [`editors/zed`](editors/zed)

### Use sqruff only for PostgreSQL on desktop

Set `"sqruff.postgresOnly": true` in VS Code user settings, then reload the
window. Sqruff provides formatting, diagnostics, and semantic highlighting
only for the `postgres`, `postgresql`, `pgsql`, and `plpgsql` language IDs.
It always uses the PostgreSQL dialect for those documents, regardless of
`sqruff.dialectMap` or the dialect in `.sqruff`. Other languages keep their
existing editor providers. No file associations or CLI behavior change.

A PostgreSQL language extension must register the language mode. For a `.sql`
file that contains PostgreSQL, select **Postgres** in the status bar. Generic
**SQL** mode does not use sqruff when this option is enabled.

### Desktop language-mode dialects

The desktop extension passes `sqruff.dialectMap` to the LSP. Each document uses
its own VS Code language ID, including after switching language modes. Diagnostics,
semantic highlighting, document formatting and range formatting use the same dialect.

For SQL Server in generic **SQL** mode and PostgreSQL in **Postgres** mode, add to
VS Code user settings (no project config required):

```json
"sqruff.dialectMap": {
  "sql": "tsql",
  "postgres": "postgres",
  "postgresql": "postgres",
  "pgsql": "postgres",
  "plpgsql": "postgres"
}
```

By default, Postgres aliases map to `postgres`, and `tsql`/`mssql` map to `tsql`.
Generic `sql` has no default mapping: it uses the dialect from configuration files.
An explicit language mapping overrides the dialect in global and project config
files for that document only. All other settings (indentation, line length, rules)
still come from configuration files. CLI behavior is unchanged.

Mapping changes restart the language server. Reload the window after adding a new
language ID to update the document selector. The mapped language must be registered
by VS Code or another extension. This setting applies to the desktop/native extension,
not the browser/WASM extension. Invalid dialect names are logged and fall back to
configuration files.

## Documentation

Full documentation: [playground.quary.dev/docs](https://playground.quary.dev/docs/)

Key entry points:

- [Installation](https://playground.quary.dev/docs/getting-started/installation/)
- [Usage](https://playground.quary.dev/docs/usage/lint/)
- [Configuration](https://playground.quary.dev/docs/usage/configuration/)
- [Rules](https://playground.quary.dev/docs/reference/rules/)
- [CLI reference](https://playground.quary.dev/docs/reference/cli/)
