#!/usr/bin/env node

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ADAPTERS_DIR = join(ROOT, "adapters");
const PACKAGES = ["pstack", "team-kit"];

const PI_PROMPT_SKILLS = [
  { pkg: "pstack", skill: "poteto-mode" },
  { pkg: "pstack", skill: "setup-pstack" },
  { pkg: "pstack", skill: "poteto-help" },
  { pkg: "pstack", skill: "arena" },
  { pkg: "pstack", skill: "swarm" },
  { pkg: "pstack", skill: "interrogate" },
  { pkg: "pstack", skill: "how" },
  { pkg: "pstack", skill: "why" },
  { pkg: "pstack", skill: "teach" },
  { pkg: "pstack", skill: "recall" },
  { pkg: "pstack", skill: "ketchup" },
  { pkg: "pstack", skill: "architect" },
  { pkg: "pstack", skill: "tdd" },
  { pkg: "pstack", skill: "unslop" },
  { pkg: "pstack", skill: "no-comments" },
  { pkg: "pstack", skill: "blast-radius" },
  { pkg: "team-kit", skill: "deslop" },
  { pkg: "team-kit", skill: "fix-ci" },
  { pkg: "team-kit", skill: "loop-on-ci" },
  { pkg: "team-kit", skill: "review-and-ship" },
  { pkg: "team-kit", skill: "verify-this" },
  { pkg: "team-kit", skill: "pr-review-canvas" },
  { pkg: "team-kit", skill: "thermo-nuclear-code-quality-review" },
  { pkg: "team-kit", skill: "workflow-from-chats" },
];

const CURSOR_RULE_DESCRIPTIONS = {
  "no-inline-imports": "Keep imports at top of file and avoid inline imports",
  "typescript-exhaustive-switch": "Use exhaustive switch handling for TypeScript unions and enums",
};

function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    if (entry === ".DS_Store") return [];
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
  });
}

function parseFrontmatterDescription(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return "";
  const body = match[1];
  const single = body.match(/^description:\s*(?:"([^"]+)"|'([^']+)'|([^\n>-][^\n]*))$/m);
  if (single) return (single[1] ?? single[2] ?? single[3] ?? "").trim();
  const folded = body.match(/^description:\s*>-?\n((?:[ \t]+.*\n?)+)/m);
  if (folded) {
    return folded[1]
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

function buildDesiredOutputs() {
  /** @type {Map<string, Buffer>} */
  const desired = new Map();

  // 1. Sync adapters/*.md into each package's docs/harness/
  const adapterFiles = readdirSync(ADAPTERS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();
  for (const pkg of PACKAGES) {
    for (const file of adapterFiles) {
      const content = readFileSync(join(ADAPTERS_DIR, file));
      desired.set(`${pkg}/docs/harness/${file}`, content);
    }
  }

  // 2. Generate Cursor .mdc rules from team-kit/rules/*.md (excluding AGENTS.md)
  const rulesDir = join(ROOT, "team-kit", "rules");
  const ruleFiles = readdirSync(rulesDir)
    .filter((f) => f.endsWith(".md") && f !== "AGENTS.md")
    .sort();
  for (const file of ruleFiles) {
    const stem = file.replace(/\.md$/, "");
    const raw = readFileSync(join(rulesDir, file), "utf8").trim();
    const description = CURSOR_RULE_DESCRIPTIONS[stem] ?? stem.replace(/-/g, " ");
    const mdc = `---\ndescription: ${description}\nalwaysApply: true\n---\n\n${raw}\n`;
    desired.set(`harnesses/cursor/rules/${stem}.mdc`, Buffer.from(mdc, "utf8"));
  }

  // 3. Generate pi.dev slash-command prompt templates for key entry skills
  for (const { pkg, skill } of PI_PROMPT_SKILLS) {
    const skillPath = join(ROOT, pkg, "skills", skill, "SKILL.md");
    const raw = readFileSync(skillPath, "utf8");
    const description = parseFrontmatterDescription(raw) || `Run the ${skill} skill`;
    const safeDesc = description.replace(/"/g, '\\"');
    const prompt = [
      "---",
      `description: "${safeDesc}"`,
      "---",
      "",
      `Load and follow the \`${skill}\` skill from \`${pkg}/skills/${skill}/SKILL.md\` (and the pi.dev harness adapter in \`${pkg}/docs/harness/pi.md\` when delegating or configuring models).`,
      "",
      "Task / arguments: $ARGUMENTS",
      "",
    ].join("\n");
    desired.set(`harnesses/pi/prompts/${skill}.md`, Buffer.from(prompt, "utf8"));
  }

  return desired;
}

const managedDirs = [
  "pstack/docs/harness",
  "team-kit/docs/harness",
  "harnesses/cursor/rules",
  "harnesses/pi/prompts",
];

const desired = buildDesiredOutputs();
const checkOnly = process.argv.includes("--check");

const onDisk = new Map();
for (const relDir of managedDirs) {
  for (const abs of walkFiles(join(ROOT, relDir))) {
    const rel = relative(ROOT, abs).replaceAll("\\", "/");
    onDisk.set(rel, readFileSync(abs));
  }
}

const allKeys = [...new Set([...desired.keys(), ...onDisk.keys()])].sort();
const drifted = allKeys.filter((key) => {
  const want = desired.get(key);
  const have = onDisk.get(key);
  return !want || !have || !want.equals(have);
});

if (checkOnly) {
  if (drifted.length > 0) {
    console.error("Generated harness files are out of sync:");
    for (const key of drifted) console.error(`  - ${key}`);
    console.error("Run `node scripts/sync.mjs` and commit the result.");
    process.exit(1);
  }
  console.log(`All ${desired.size} synced/generated harness files are up to date.`);
  process.exit(0);
}

for (const relDir of managedDirs) {
  rmSync(join(ROOT, relDir), { recursive: true, force: true });
}
for (const [rel, bytes] of desired) {
  const full = join(ROOT, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, bytes);
}

console.log(`Synced ${desired.size} files across adapters, Cursor .mdc rules, and Pi prompt templates.`);
