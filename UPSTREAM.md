# Upstream Provenance

`native-pstack` is a harness-neutral port and distribution of two MIT-licensed plugins from [`cursor/plugins`](https://github.com/cursor/plugins):

| Package | Upstream Path | Upstream Version | Upstream Author | License |
| --- | --- | --- | --- | --- |
| [`pstack`](./pstack/) | `pstack/` | `0.15.51` | Lauren Tan (`poteto`) | MIT ([`pstack/LICENSE`](./pstack/LICENSE)) |
| [`team-kit`](./team-kit/) | `cursor-team-kit/` | `1.2.0` | Eric Zakariasson / Cursor | MIT ([`team-kit/LICENSE`](./team-kit/LICENSE)) |

- **Pinned upstream commit:** `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1` (`cursor/plugins`, `main`)

## What Changed From Upstream

1. **Harness-neutral canonical skills, agents, playbooks, rules, and docs.** Cursor-only tool names (`Task`, `AskQuestion`, `environment: "cloud"`, `cloud_base_branch`), hardcoded Cursor model slugs, Cursor-only rule/transcript paths, and `cursor-team-kit` plugin coupling were replaced with capability-oriented language and sibling `team-kit` references.
2. **Six first-class harness adapters.** [`adapters/`](./adapters/) provides exact tool, subagent, model-config, rule, and transcript mappings for Claude Code, Antigravity, Codex, pi.dev, T3 Code, and Cursor.
3. **Coexisting native packaging + installer CLI.** Both `pstack` and `team-kit` ship universal Agent Plugins manifests (`plugin.json`), Claude Code, Cursor, and Codex marketplace/plugin manifests, a `pi.dev` package manifest in `package.json`, and a zero-dependency cross-harness installer (`scripts/install.mjs`).
4. **Unified rules & portable agent frontmatter.** `team-kit` rules ship as canonical Markdown (`rules/AGENTS.md` + per-rule `.md` files) alongside generated Cursor `.mdc` rules under `harnesses/cursor/rules/`. Agent frontmatter drops non-portable Cursor model slugs so no API rejects them.
