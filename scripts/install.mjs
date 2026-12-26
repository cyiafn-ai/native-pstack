#!/usr/bin/env node

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const VALID_HARNESSES = [
  "claude-code",
  "antigravity",
  "codex",
  "pi",
  "t3-code",
  "cursor",
  "agents",
];
const VALID_PACKS = ["all", "pstack", "team-kit"];
const VALID_SCOPES = ["user", "project"];
const VALID_MODES = ["symlink", "copy"];

function usage() {
  console.log(`native-pstack installer

Usage:
  node scripts/install.mjs [options]

Options:
  --harness <name>     Target harness: ${VALID_HARNESSES.join(" | ")} | all
                       (comma-separated allowed; omit to auto-detect installed harnesses)
  --scope <scope>      user (default) | project
  --pack <pack>        all (default) | pstack | team-kit
  --mode <mode>        symlink (default) | copy
  --target-dir <dir>   Override home dir (user scope) or project root (project scope)
  --dry-run            Print planned changes without writing to disk
  --uninstall          Remove previously installed native-pstack items for the selected targets
  -h, --help           Show this help
`);
}

function parseArgs(argv) {
  const opts = {
    harnesses: [],
    scope: "user",
    pack: "all",
    mode: "symlink",
    targetDir: null,
    dryRun: false,
    uninstall: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      usage();
      process.exit(0);
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--uninstall") {
      opts.uninstall = true;
    } else if (arg === "--harness") {
      const val = argv[++i];
      if (!val) throw new Error("--harness requires a value");
      opts.harnesses.push(...val.split(",").map((s) => s.trim()).filter(Boolean));
    } else if (arg === "--scope") {
      opts.scope = argv[++i];
    } else if (arg === "--pack") {
      opts.pack = argv[++i];
    } else if (arg === "--mode") {
      opts.mode = argv[++i];
    } else if (arg === "--target-dir") {
      opts.targetDir = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!VALID_SCOPES.includes(opts.scope)) {
    throw new Error(`Invalid --scope "${opts.scope}". Expected: ${VALID_SCOPES.join(", ")}`);
  }
  if (!VALID_PACKS.includes(opts.pack)) {
    throw new Error(`Invalid --pack "${opts.pack}". Expected: ${VALID_PACKS.join(", ")}`);
  }
  if (!VALID_MODES.includes(opts.mode)) {
    throw new Error(`Invalid --mode "${opts.mode}". Expected: ${VALID_MODES.join(", ")}`);
  }
  return opts;
}

function detectHarnesses(home) {
  const detected = [];
  if (existsSync(join(home, ".claude"))) detected.push("claude-code");
  if (existsSync(join(home, ".gemini", "config"))) detected.push("antigravity");
  if (existsSync(join(home, ".codex"))) detected.push("codex");
  if (existsSync(join(home, ".pi"))) detected.push("pi");
  if (existsSync(join(home, ".t3"))) detected.push("t3-code");
  if (existsSync(join(home, ".cursor"))) detected.push("cursor");
  if (detected.length === 0) detected.push("agents");
  return detected;
}

function resolvePacks(pack) {
  return pack === "all" ? ["pstack", "team-kit"] : [pack];
}

function listSkills(pkg) {
  const dir = join(ROOT, pkg, "skills");
  return readdirSync(dir)
    .filter((name) => existsSync(join(dir, name, "SKILL.md")))
    .sort()
    .map((name) => ({ name, src: join(dir, name) }));
}

function listAgents(pkg) {
  const dir = join(ROOT, pkg, "agents");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => ({ name, src: join(dir, name) }));
}

function listPiPrompts(packs) {
  const dir = join(ROOT, "harnesses", "pi", "prompts");
  if (!existsSync(dir)) return [];
  const allowedSkills = new Set(packs.flatMap((pkg) => listSkills(pkg).map((s) => s.name)));
  return readdirSync(dir)
    .filter((file) => file.endsWith(".md") && allowedSkills.has(file.replace(/\.md$/, "")))
    .sort()
    .map((file) => ({ name: file, src: join(dir, file) }));
}

function listCursorRules(packs) {
  if (!packs.includes("team-kit")) return [];
  const dir = join(ROOT, "harnesses", "cursor", "rules");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith(".mdc"))
    .sort()
    .map((file) => ({ name: file, src: join(dir, file) }));
}

function findT3AntigravityPluginDirs(baseDir) {
  const providersDir = join(baseDir, ".t3", "userdata", "providers", "antigravity");
  if (!existsSync(providersDir)) return [];
  const results = [];
  for (const entry of readdirSync(providersDir)) {
    const configDir = join(providersDir, entry, "config");
    if (existsSync(configDir)) {
      results.push(join(configDir, "plugins"));
    }
  }
  return results.sort();
}

function buildPlan(harness, scope, packs, baseDir) {
  /** @type {Array<{ src: string, dst: string, kind: "dir" | "file" }>} */
  const items = [];

  if (harness === "antigravity") {
    // Antigravity supports native plugin bundles (`plugin.json`, `skills/`, `rules/AGENTS.md`).
    const pluginsRoot =
      scope === "user"
        ? join(baseDir, ".gemini", "config", "plugins")
        : join(baseDir, ".agents", "plugins");
    for (const pkg of packs) {
      items.push({
        src: join(ROOT, pkg),
        dst: join(pluginsRoot, pkg),
        kind: "dir",
      });
    }
    if (scope === "user") {
      for (const t3PluginsDir of findT3AntigravityPluginDirs(baseDir)) {
        for (const pkg of packs) {
          items.push({
            src: join(ROOT, pkg),
            dst: join(t3PluginsDir, pkg),
            kind: "dir",
          });
        }
      }
    }
    return {
      harness,
      stateFile: join(pluginsRoot, ".native-pstack-manifest.json"),
      items,
    };
  }

  let skillsDir;
  let agentsDir;
  let rulesDir;
  let promptsDir = null;
  let stateDir;

  if (harness === "claude-code") {
    const root = join(baseDir, ".claude");
    skillsDir = join(root, "skills");
    agentsDir = join(root, "agents");
    rulesDir = join(root, "rules");
    stateDir = root;
  } else if (harness === "codex") {
    const root = scope === "user" ? join(baseDir, ".codex") : join(baseDir, ".agents");
    skillsDir = join(root, "skills");
    agentsDir = join(root, "agents");
    rulesDir = join(root, "rules");
    stateDir = root;
  } else if (harness === "pi") {
    const root = scope === "user" ? join(baseDir, ".pi", "agent") : join(baseDir, ".pi");
    skillsDir = join(root, "skills");
    agentsDir = join(root, "agents");
    promptsDir = join(root, "prompts");
    rulesDir = join(root, "rules");
    stateDir = root;
  } else if (harness === "t3-code") {
    const root = scope === "user" ? join(baseDir, ".t3") : join(baseDir, ".agents");
    skillsDir = join(root, "skills");
    agentsDir = join(root, "agents");
    rulesDir = join(root, "rules");
    stateDir = root;
  } else if (harness === "cursor") {
    const root = join(baseDir, ".cursor");
    skillsDir = join(root, "skills");
    agentsDir = join(root, "agents");
    rulesDir = join(root, "rules");
    stateDir = root;
  } else {
    // Universal `.agents/`
    const root = join(baseDir, ".agents");
    skillsDir = join(root, "skills");
    agentsDir = join(root, "agents");
    rulesDir = join(root, "rules");
    stateDir = root;
  }

  for (const pkg of packs) {
    for (const skill of listSkills(pkg)) {
      items.push({ src: skill.src, dst: join(skillsDir, skill.name), kind: "dir" });
    }
    for (const agent of listAgents(pkg)) {
      items.push({ src: agent.src, dst: join(agentsDir, agent.name), kind: "file" });
    }
  }

  if (harness === "cursor") {
    for (const rule of listCursorRules(packs)) {
      items.push({ src: rule.src, dst: join(rulesDir, rule.name), kind: "file" });
    }
  } else if (packs.includes("team-kit")) {
    const ruleSrc = join(ROOT, "team-kit", "rules", "AGENTS.md");
    items.push({ src: ruleSrc, dst: join(rulesDir, "native-pstack-team-kit.md"), kind: "file" });
  }

  if (promptsDir) {
    for (const prompt of listPiPrompts(packs)) {
      items.push({ src: prompt.src, dst: join(promptsDir, prompt.name), kind: "file" });
    }
  }

  // Also expose the matching harness adapter right beside installed rules for quick discovery.
  const adapterFile =
    harness === "agents" ? "README.md" : `${harness}.md`;
  items.push({
    src: join(ROOT, "adapters", adapterFile),
    dst: join(rulesDir, `native-pstack-adapter-${adapterFile}`),
    kind: "file",
  });

  // T3 Code hosts Antigravity in isolated provider dirs under ~/.t3/userdata/providers/antigravity/<hash>/config/plugins/.
  if (harness === "t3-code" && scope === "user") {
    for (const t3PluginsDir of findT3AntigravityPluginDirs(baseDir)) {
      for (const pkg of packs) {
        items.push({
          src: join(ROOT, pkg),
          dst: join(t3PluginsDir, pkg),
          kind: "dir",
        });
      }
    }
  }

  return {
    harness,
    stateFile: join(stateDir, ".native-pstack-manifest.json"),
    items,
  };
}

function pathExistsOrSymlink(target) {
  try {
    lstatSync(target);
    return true;
  } catch {
    return false;
  }
}

function applyInstall(plan, mode, dryRun) {
  console.log(`\n[${plan.harness}] Installing ${plan.items.length} items (${mode})...`);
  if (dryRun) {
    for (const item of plan.items.slice(0, 8)) {
      console.log(`  would ${mode}: ${item.dst} <- ${item.src}`);
    }
    if (plan.items.length > 8) {
      console.log(`  ... and ${plan.items.length - 8} more items`);
    }
    return;
  }

  const installedPaths = [];
  for (const item of plan.items) {
    mkdirSync(dirname(item.dst), { recursive: true });
    if (pathExistsOrSymlink(item.dst)) {
      rmSync(item.dst, { recursive: true, force: true });
    }
    if (mode === "symlink") {
      symlinkSync(item.src, item.dst, item.kind === "dir" ? "dir" : "file");
    } else {
      cpSync(item.src, item.dst, { recursive: true });
    }
    installedPaths.push(item.dst);
  }

  mkdirSync(dirname(plan.stateFile), { recursive: true });
  writeFileSync(
    plan.stateFile,
    JSON.stringify(
      {
        harness: plan.harness,
        installedAt: new Date().toISOString(),
        mode,
        paths: installedPaths,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`  installed ${installedPaths.length} items (manifest: ${plan.stateFile})`);
}

function applyUninstall(plan, dryRun) {
  console.log(`\n[${plan.harness}] Uninstalling...`);
  let targets = plan.items.map((i) => i.dst);
  if (existsSync(plan.stateFile)) {
    try {
      const saved = JSON.parse(readFileSync(plan.stateFile, "utf8"));
      if (Array.isArray(saved.paths)) {
        targets = [...new Set([...saved.paths, ...targets])];
      }
    } catch {
      // Fall back to computed targets
    }
  }
  let removed = 0;
  for (const target of targets) {
    if (!pathExistsOrSymlink(target)) continue;
    if (dryRun) {
      console.log(`  would remove: ${target}`);
    } else {
      rmSync(target, { recursive: true, force: true });
    }
    removed++;
  }
  if (!dryRun && existsSync(plan.stateFile)) {
    rmSync(plan.stateFile, { force: true });
  }
  console.log(`  ${dryRun ? "would remove" : "removed"} ${removed} items`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const baseDir = opts.targetDir
    ? resolve(opts.targetDir)
    : opts.scope === "user"
      ? homedir()
      : process.cwd();

  let harnesses = opts.harnesses;
  if (harnesses.includes("all")) {
    harnesses = [...VALID_HARNESSES];
  } else if (harnesses.length === 0) {
    harnesses = opts.scope === "project" ? ["agents"] : detectHarnesses(baseDir);
    console.log(`Auto-detected target harness(es): ${harnesses.join(", ")}`);
  }
  for (const h of harnesses) {
    if (!VALID_HARNESSES.includes(h)) {
      throw new Error(`Invalid harness "${h}". Expected one of: ${VALID_HARNESSES.join(", ")}, all`);
    }
  }

  const packs = resolvePacks(opts.pack);
  for (const harness of harnesses) {
    const plan = buildPlan(harness, opts.scope, packs, baseDir);
    if (opts.uninstall) {
      applyUninstall(plan, opts.dryRun);
    } else {
      applyInstall(plan, opts.mode, opts.dryRun);
    }
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
