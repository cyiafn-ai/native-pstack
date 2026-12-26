import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const INSTALL = join(ROOT, "scripts", "install.mjs");
const VALIDATE = join(ROOT, "scripts", "validate.mjs");
const SYNC = join(ROOT, "scripts", "sync.mjs");

function runNode(script, args = []) {
  return execFileSync(process.execPath, [script, ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
}

test("sync --check passes", () => {
  const out = runNode(SYNC, ["--check"]);
  assert.match(out, /up to date/);
});

test("validate passes with 78 skills and 0 Cursor leaks", () => {
  const out = runNode(VALIDATE);
  assert.match(out, /78 skills/);
  assert.match(out, /0 Cursor leaks/);
});

const HARNESS_CASES = [
  {
    harness: "claude-code",
    scope: "user",
    expectPaths: [
      ".claude/skills/poteto-mode/SKILL.md",
      ".claude/skills/deslop/SKILL.md",
      ".claude/agents/poteto-agent.md",
      ".claude/agents/ci-watcher.md",
      ".claude/rules/native-pstack-team-kit.md",
      ".claude/rules/native-pstack-adapter-claude-code.md",
    ],
  },
  {
    harness: "antigravity",
    scope: "user",
    expectPaths: [
      ".gemini/config/plugins/pstack/plugin.json",
      ".gemini/config/plugins/pstack/skills/poteto-mode/SKILL.md",
      ".gemini/config/plugins/team-kit/plugin.json",
      ".gemini/config/plugins/team-kit/rules/AGENTS.md",
    ],
  },
  {
    harness: "antigravity",
    scope: "project",
    expectPaths: [
      ".agents/plugins/pstack/plugin.json",
      ".agents/plugins/team-kit/plugin.json",
    ],
  },
  {
    harness: "codex",
    scope: "user",
    expectPaths: [
      ".codex/skills/poteto-mode/SKILL.md",
      ".codex/skills/deslop/SKILL.md",
      ".codex/agents/poteto-agent.md",
      ".codex/rules/native-pstack-adapter-codex.md",
    ],
  },
  {
    harness: "pi",
    scope: "user",
    expectPaths: [
      ".pi/agent/skills/poteto-mode/SKILL.md",
      ".pi/agent/skills/deslop/SKILL.md",
      ".pi/agent/prompts/poteto-mode.md",
      ".pi/agent/prompts/deslop.md",
      ".pi/agent/rules/native-pstack-adapter-pi.md",
    ],
  },
  {
    harness: "t3-code",
    scope: "user",
    expectPaths: [
      ".t3/skills/poteto-mode/SKILL.md",
      ".t3/skills/deslop/SKILL.md",
      ".t3/agents/poteto-agent.md",
      ".t3/rules/native-pstack-adapter-t3-code.md",
    ],
  },
  {
    harness: "cursor",
    scope: "user",
    expectPaths: [
      ".cursor/skills/poteto-mode/SKILL.md",
      ".cursor/skills/deslop/SKILL.md",
      ".cursor/agents/poteto-agent.md",
      ".cursor/rules/no-inline-imports.mdc",
      ".cursor/rules/typescript-exhaustive-switch.mdc",
    ],
  },
  {
    harness: "agents",
    scope: "project",
    expectPaths: [
      ".agents/skills/poteto-mode/SKILL.md",
      ".agents/skills/deslop/SKILL.md",
      ".agents/agents/poteto-agent.md",
      ".agents/rules/native-pstack-team-kit.md",
    ],
  },
];

for (const { harness, scope, expectPaths } of HARNESS_CASES) {
  test(`install & uninstall works for ${harness} (${scope} scope)`, () => {
    const tmp = mkdtempSync(join(tmpdir(), `native-pstack-${harness}-`));
    try {
      runNode(INSTALL, [
        "--harness",
        harness,
        "--scope",
        scope,
        "--pack",
        "all",
        "--mode",
        "symlink",
        "--target-dir",
        tmp,
      ]);
      for (const rel of expectPaths) {
        assert.ok(existsSync(join(tmp, rel)), `expected ${rel} to exist`);
      }

      runNode(INSTALL, [
        "--harness",
        harness,
        "--scope",
        scope,
        "--pack",
        "all",
        "--uninstall",
        "--target-dir",
        tmp,
      ]);
      for (const rel of expectPaths) {
        assert.ok(!existsSync(join(tmp, rel)), `expected ${rel} to be removed on uninstall`);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
}

test("copy mode installs standalone files cleanly", () => {
  const tmp = mkdtempSync(join(tmpdir(), "native-pstack-copy-"));
  try {
    runNode(INSTALL, [
      "--harness",
      "t3-code",
      "--scope",
      "user",
      "--pack",
      "team-kit",
      "--mode",
      "copy",
      "--target-dir",
      tmp,
    ]);
    assert.ok(existsSync(join(tmp, ".t3/skills/deslop/SKILL.md")));
    assert.ok(!existsSync(join(tmp, ".t3/skills/poteto-mode/SKILL.md")));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("t3-code installs into isolated T3 Antigravity provider plugin directories", () => {
  const tmp = mkdtempSync(join(tmpdir(), "native-pstack-t3-ag-"));
  try {
    const agConfig = join(tmp, ".t3", "userdata", "providers", "antigravity", "abc123", "config");
    execFileSync("mkdir", ["-p", agConfig]);
    runNode(INSTALL, [
      "--harness",
      "t3-code",
      "--scope",
      "user",
      "--pack",
      "all",
      "--mode",
      "symlink",
      "--target-dir",
      tmp,
    ]);
    assert.ok(existsSync(join(agConfig, "plugins/pstack/plugin.json")));
    assert.ok(existsSync(join(agConfig, "plugins/team-kit/plugin.json")));

    runNode(INSTALL, [
      "--harness",
      "t3-code",
      "--scope",
      "user",
      "--pack",
      "all",
      "--uninstall",
      "--target-dir",
      tmp,
    ]);
    assert.ok(!existsSync(join(agConfig, "plugins/pstack/plugin.json")));
    assert.ok(!existsSync(join(agConfig, "plugins/team-kit/plugin.json")));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
