# md-lint-lite

Tiny, zero-config Markdown lint helper for docs and READMEs.

## Why

Most Markdown linters are heavy. This one is a small TypeScript CLI that flags common doc issues: trailing whitespace, missing blank lines around headings/lists, and overlong lines — without a giant rule pack.

## Install

```bash
npm install -D md-lint-lite
# or run from source
npx tsx src/cli.ts README.md
```

## Usage

```bash
md-lint-lite path/to/file.md
md-lint-lite docs/
```

Exit code `1` if any findings; `0` if clean.

## Status

Early public release. Issues and PRs welcome.

## License

MIT




















