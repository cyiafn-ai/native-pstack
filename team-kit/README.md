# Team Kit

Harness-neutral engineering team workflows for CI, code review, shipping, local UI/CLI control harnesses, verification, test reliability, code cleanup (`deslop`), and work summaries. Ported from [`cursor/plugins/cursor-team-kit`](https://github.com/cursor/plugins/tree/main/cursor-team-kit) and designed to work plug-and-play across **Claude Code, Antigravity, Codex, pi.dev, T3 Code, Cursor**, and any Agent Skills–compatible harness without third-party service integrations.

## Installation

Install using your harness's native plugin/package manager or the cross-harness CLI from the `native-pstack` repository root:

```bash
node scripts/install.mjs --pack team-kit
```

For harness-specific tool, subagent, rule, and transcript mappings, see [`docs/harness/`](./docs/harness/README.md).

## Components

### Skills (18)

| Skill | Description |
| :---- | :---------- |
| [`loop-on-ci`](./skills/loop-on-ci/SKILL.md) | Watch CI runs and iterate on failures until checks pass |
| [`review-and-ship`](./skills/review-and-ship/SKILL.md) | Run a structured review, commit changes, and open a PR |
| [`pr-review-canvas`](./skills/pr-review-canvas/SKILL.md) | Generate an interactive HTML PR walkthrough with annotated, categorized diffs |
| [`verify-this`](./skills/verify-this/SKILL.md) | Prove or disprove claims with baseline/treatment artifacts and a clear verdict |
| [`control-cli`](./skills/control-cli/SKILL.md) | Build or adapt a local harness to drive and profile interactive CLIs or TUIs |
| [`control-ui`](./skills/control-ui/SKILL.md) | Build or adapt a local browser/CDP harness for web or Electron UIs |
| [`make-pr-easy-to-review`](./skills/make-pr-easy-to-review/SKILL.md) | Clean noisy PR history, improve descriptions, and add reviewer guidance |
| [`run-smoke-tests`](./skills/run-smoke-tests/SKILL.md) | Run Playwright smoke tests and triage failures |
| [`fix-ci`](./skills/fix-ci/SKILL.md) | Find failing CI jobs, inspect logs, and apply focused fixes |
| [`new-branch-and-pr`](./skills/new-branch-and-pr/SKILL.md) | Create a fresh branch, complete work, and open a pull request |
| [`get-pr-comments`](./skills/get-pr-comments/SKILL.md) | Fetch and summarize review comments from the active pull request |
| [`check-compiler-errors`](./skills/check-compiler-errors/SKILL.md) | Run compile and type-check commands and report failures |
| [`what-did-i-get-done`](./skills/what-did-i-get-done/SKILL.md) | Summarize authored commits over a given time period into a concise status update |
| [`weekly-review`](./skills/weekly-review/SKILL.md) | Generate a weekly recap of shipped work with bugfix/tech-debt/net-new highlights |
| [`fix-merge-conflicts`](./skills/fix-merge-conflicts/SKILL.md) | Resolve merge conflicts, validate build/tests, and summarize decisions |
| [`deslop`](./skills/deslop/SKILL.md) | Remove AI-generated code slop and clean up code style |
| [`workflow-from-chats`](./skills/workflow-from-chats/SKILL.md) | Extract durable working preferences from workspace chats into skills, rules, or docs |
| [`thermo-nuclear-code-quality-review`](./skills/thermo-nuclear-code-quality-review/SKILL.md) | Run an unusually strict maintainability review (code-judo, 1k-line rule, spaghetti, boundaries) |

### Agents (2)

| Agent | Description |
| :---- | :---------- |
| [`ci-watcher`](./agents/ci-watcher.md) | Monitor GitHub Actions runs and return concise pass/fail summaries |
| [`thermo-nuclear-code-quality-review`](./agents/thermo-nuclear-code-quality-review.md) | Review subagent that runs the thermo-nuclear code quality rubric against a diff |

### Rules (2)

| Rule | Description |
| :--- | :---------- |
| [`typescript-exhaustive-switch`](./rules/typescript-exhaustive-switch.md) | Require exhaustive switch handling for TypeScript unions/enums |
| [`no-inline-imports`](./rules/no-inline-imports.md) | Keep imports at module top-level for readability and consistency |

All rules are also consolidated in [`rules/AGENTS.md`](./rules/AGENTS.md).

## License

MIT ([LICENSE](./LICENSE))
