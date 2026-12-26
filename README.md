# native-pstack

A **harness-neutral** distribution of [`pstack`](https://github.com/cursor/plugins/tree/main/pstack) (60 skills, 2 agents, 22 playbooks, 24 principles, verification & TLA+/Lean statechart tooling) and [`team-kit`](https://github.com/cursor/plugins/tree/main/cursor-team-kit) (18 skills, 2 agents, 2 rules — ported from `cursor-team-kit`), designed to run natively across **Claude Code, Antigravity, pi.dev, OpenAI Codex, T3 Code, Cursor**, and any Agent Skills–compatible harness.

## Why `native-pstack`?

Upstream `pstack` and `cursor-team-kit` encode Cursor-only tool names (`Task`, `AskQuestion`, `environment: "cloud"`, `cloud_base_branch`), hardcoded Cursor model slugs, Cursor-only transcript paths, and `.mdc` rules. `native-pstack` refactors both packages into a single **harness-neutral canonical source** paired with **six dedicated runtime adapters** (`adapters/*.md`), coexisting native plugin manifests, and a zero-dependency cross-harness installer CLI.

## Quick Install

### Claude Code

Install directly via Claude Code's native plugin marketplace:

```bash
/plugin marketplace add cyiafn-ai/native-pstack
/plugin install pstack@native-pstack
/plugin install team-kit@native-pstack
```

Or install directly into `~/.claude/` (or project `.claude/`) from a local clone:

```bash
node scripts/install.mjs --harness claude-code
```

### Antigravity

Install native `plugin.json` bundles globally into `~/.gemini/config/plugins/` (or project-locally into `.agents/plugins/` with `--scope project`):

```bash
node scripts/install.mjs --harness antigravity
```

### OpenAI Codex

Install via Codex's native plugin marketplace (`.agents/plugins/marketplace.json`):

```bash
codex plugin marketplace add cyiafn-ai/native-pstack
codex plugin add pstack@native-pstack
codex plugin add team-kit@native-pstack
```

Or install into `~/.codex/` (or project `.agents/`):

```bash
node scripts/install.mjs --harness codex
```

### pi.dev (Pi coding agent)

Install directly as a native Pi package (exposes all 78 skills + 24 slash-command prompt templates like `/poteto-mode`, `/arena`, `/swarm`, `/deslop`, `/fix-ci`):

```bash
pi install git:github.com/cyiafn-ai/native-pstack
```

Or install from a local clone into `~/.pi/agent/`:

```bash
node scripts/install.mjs --harness pi
```

### T3 Code

Install canonical skills, agents, and the T3 Code multi-provider adapter into `~/.t3/` and your active T3 Code providers (e.g. Antigravity, Claude Code, Codex):

```bash
node scripts/install.mjs --harness t3-code,antigravity,claude-code,codex
```

(Or run `node scripts/install.mjs --harness t3-code` for `~/.t3/` alone, or `--scope project` for `.agents/`.)

In T3 Code, the [T3 Code adapter](./adapters/t3-code.md) maps `arena`, `interrogate`, and `swarm` directly to `orchestrator_capabilities` + `delegate_task` (`isolation: "worktree"`), enabling true **cross-provider multi-model panels** (Claude + Codex/OpenAI + Gemini in parallel worktrees).

### Cursor

Install via Cursor's marketplace (`.cursor-plugin/marketplace.json`) or local installer (includes generated `.mdc` rules):

```bash
node scripts/install.mjs --harness cursor
```

### Universal (`npx skills` / OpenCode / Windsurf / Cline / Goose / Amp)

```bash
npx skills add cyiafn-ai/native-pstack
# or install into .agents/ locally:
node scripts/install.mjs --harness agents --scope project
```

### Installer CLI Options

```bash
node scripts/install.mjs \
  --harness <claude-code|antigravity|codex|pi|t3-code|cursor|agents|all> \
  --scope <user|project> \
  --pack <all|pstack|team-kit> \
  --mode <symlink|copy> \
  [--dry-run] [--uninstall]
```

Omitting `--harness` auto-detects installed harnesses in your home directory.

## First Steps After Installing

1. Run `/setup-pstack` (or `/pstack:setup-pstack` in Claude Code plugin installs) to detect models available in your active harness, pick a reasoning budget (`large`, `medium`, `small`), and write your harness's `pstack-models` rule file.
2. Start a non-trivial task with `/poteto-mode` and a concrete verification condition.
3. Read [`pstack/docs/guide/README.md`](./pstack/docs/guide/README.md) or run `/poteto-help` for a guided tour.

## Harness Adapters

Each package bundles all six adapters under `docs/harness/` (synced from [`adapters/`](./adapters/README.md)):

- [Claude Code](./adapters/claude-code.md)
- [Antigravity](./adapters/antigravity.md)
- [OpenAI Codex](./adapters/codex.md)
- [pi.dev](./adapters/pi.md)
- [T3 Code](./adapters/t3-code.md)
- [Cursor](./adapters/cursor.md)

## Packages Included

- **[`pstack/`](./pstack/README.md)** — 60 skills (`poteto-mode` with 22 playbooks, `setup-pstack`, `arena`, `swarm`, `interrogate`, `architect`, `how`, `why`, `teach`, `recall`, `ketchup`, `tdd`, `unslop`, `no-comments`, `no-prose`, `show-me-your-work`, `create-verification-skill`, `create-formal-verification-skill`, `statechart`, 24 `principle-*` skills, and more) + 2 agents (`poteto-agent`, `comment-sicko`).
- **[`team-kit/`](./team-kit/README.md)** — 18 skills (`deslop`, `control-cli`, `control-ui`, `fix-ci`, `loop-on-ci`, `review-and-ship`, `make-pr-easy-to-review`, `new-branch-and-pr`, `get-pr-comments`, `fix-merge-conflicts`, `check-compiler-errors`, `run-smoke-tests`, `verify-this`, `pr-review-canvas`, `thermo-nuclear-code-quality-review`, `weekly-review`, `what-did-i-get-done`, `workflow-from-chats`), 2 agents (`ci-watcher`, `thermo-nuclear-code-quality-review`), and 2 coding rules (`rules/AGENTS.md`, `no-inline-imports.md`, `typescript-exhaustive-switch.md`).

## Development & Validation

```bash
npm run sync      # Sync adapters into packages + regenerate Cursor .mdc rules & Pi prompts
npm test          # Check sync drift + validate all 78 skills/manifests/links + run installer tests
```

## License & Provenance

MIT ([LICENSE](./LICENSE)). See [UPSTREAM.md](./UPSTREAM.md) for upstream `cursor/plugins` commit provenance and original MIT attribution.
