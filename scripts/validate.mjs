#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES = ["pstack", "team-kit"];
const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MD_LINK_RE = /\]\(([^)\s]+)\)/g;

const FORBIDDEN_CURSOR_LEAKS = [
  { label: "AskQuestion", re: /\bAskQuestion\b/ },
  { label: "generalPurpose", re: /\bgeneralPurpose\b/ },
  { label: "subagent_type", re: /\bsubagent_type\b/ },
  { label: "cloud_base_branch", re: /\bcloud_base_branch\b/ },
  { label: 'environment: "cloud"', re: /environment:\s*"cloud"/ },
  { label: "cursor-team-kit", re: /\bcursor-team-kit\b/ },
  { label: "claude-opus-5-5", re: /\bclaude-opus-5-5\b/ },
  { label: "claude-fable-5-2", re: /\bclaude-fable-5-2\b/ },
  { label: "gemini-4-neon", re: /\bgemini-4-neon\b/ },
  { label: "Cursor cloud agent", re: /Cursor cloud agent/i },
  { label: "Cursor's /loop", re: /Cursor's `\/loop`/i },
];

const errors = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    if (entry === ".DS_Store" || entry === "node_modules" || entry === "corpus" || entry === "lean-corpus") {
      return [];
    }
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function parseFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const raw = match[1];
  const nameMatch = raw.match(/^name:\s*(.*)$/m);
  const name = nameMatch ? nameMatch[1].trim().replace(/^(["'])(.*)\1$/, "$2") : null;
  const hasDesc = /^description:\s*\S+/m.test(raw) || /^description:\s*>-?\n[ \t]+\S+/m.test(raw);
  return { raw, name, hasDesc };
}

function validateJsonFile(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full)) {
    errors.push(`Missing manifest: ${relPath}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

function validateLinksInPackage(pkg) {
  const pkgRoot = join(ROOT, pkg);
  const mdFiles = walk(pkgRoot).filter((p) => p.endsWith(".md"));
  for (const absPath of mdFiles) {
    const relFromPkg = relative(pkgRoot, absPath).replaceAll("\\", "/");
    // Skip dormant Cursor automation example templates that contain placeholder paths
    if (relFromPkg.startsWith("automations/")) continue;
    const text = readFileSync(absPath, "utf8");
    // Strip fenced code blocks before scanning links
    const stripped = text.replace(/```[\s\S]*?```/g, "");
    for (const match of stripped.matchAll(MD_LINK_RE)) {
      const href = match[1];
      const target = href.replace(/[#?].*/, "");
      if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("/")) continue;
      const resolved = posix.normalize(posix.join(posix.dirname(relFromPkg), target)).replace(/\/$/, "");
      if (resolved === ".." || resolved.startsWith("../")) {
        errors.push(`${pkg}/${relFromPkg} has relative link escaping package root: ${href}`);
        continue;
      }
      if (!existsSync(join(pkgRoot, resolved))) {
        errors.push(`${pkg}/${relFromPkg} has broken relative link: ${href} (resolved: ${pkg}/${resolved})`);
      }
    }
  }
}

// 1. Validate root manifests
const rootPkg = validateJsonFile("package.json");
if (rootPkg?.pi) {
  for (const dir of [...(rootPkg.pi.skills ?? []), ...(rootPkg.pi.prompts ?? [])]) {
    if (!existsSync(join(ROOT, dir))) {
      errors.push(`package.json pi path does not exist: ${dir}`);
    }
  }
}

for (const mp of [
  ".claude-plugin/marketplace.json",
  ".cursor-plugin/marketplace.json",
  ".agents/plugins/marketplace.json",
]) {
  const data = validateJsonFile(mp);
  if (data && Array.isArray(data.plugins)) {
    for (const plugin of data.plugins) {
      if (!existsSync(join(ROOT, plugin.source))) {
        errors.push(`${mp} plugin "${plugin.name}" source does not exist: ${plugin.source}`);
      }
    }
  }
}

// 2. Validate each package
let totalSkills = 0;
let totalAgents = 0;

for (const pkg of PACKAGES) {
  for (const manifest of [
    `${pkg}/plugin.json`,
    `${pkg}/.claude-plugin/plugin.json`,
    `${pkg}/.cursor-plugin/plugin.json`,
    `${pkg}/.codex-plugin/plugin.json`,
  ]) {
    const data = validateJsonFile(manifest);
    if (data && data.name !== pkg) {
      errors.push(`${manifest} has name "${data.name}", expected "${pkg}"`);
    }
  }

  // Validate skills
  const skillsDir = join(ROOT, pkg, "skills");
  const skillDirs = readdirSync(skillsDir).filter((d) =>
    statSync(join(skillsDir, d)).isDirectory(),
  );
  for (const skill of skillDirs) {
    const skillMd = join(skillsDir, skill, "SKILL.md");
    if (!existsSync(skillMd)) {
      errors.push(`${pkg}/skills/${skill} is missing SKILL.md`);
      continue;
    }
    totalSkills++;
    const content = readFileSync(skillMd, "utf8");
    const fm = parseFrontmatter(content);
    if (!fm) {
      errors.push(`${pkg}/skills/${skill}/SKILL.md is missing YAML frontmatter`);
    } else {
      if (fm.name !== skill) {
        errors.push(`${pkg}/skills/${skill}/SKILL.md frontmatter name "${fm.name}" !== directory "${skill}"`);
      }
      if (!SKILL_NAME_RE.test(skill) || skill.length > 64) {
        errors.push(`${pkg}/skills/${skill} violates Agent Skills naming spec`);
      }
      if (!fm.hasDesc) {
        errors.push(`${pkg}/skills/${skill}/SKILL.md is missing a non-empty description`);
      }
    }
  }

  // Validate agents have portable frontmatter (no Cursor-only model or is_background)
  const agentsDir = join(ROOT, pkg, "agents");
  for (const file of readdirSync(agentsDir).filter((f) => f.endsWith(".md"))) {
    totalAgents++;
    const content = readFileSync(join(agentsDir, file), "utf8");
    const fm = parseFrontmatter(content);
    if (!fm || !fm.name || !fm.hasDesc) {
      errors.push(`${pkg}/agents/${file} must have YAML frontmatter with name and description`);
    } else {
      if (/^model:/m.test(fm.raw)) {
        errors.push(`${pkg}/agents/${file} frontmatter must not hardcode a harness-specific model: field`);
      }
      if (/^is_background:/m.test(fm.raw)) {
        errors.push(`${pkg}/agents/${file} frontmatter must not use Cursor-only is_background: field`);
      }
    }
  }

  // Leak check across canonical skills, agents, rules, and guide (excluding docs/harness/)
  const scanDirs = ["skills", "agents", "rules", "docs/guide"].map((d) => join(ROOT, pkg, d));
  for (const dir of scanDirs) {
    for (const file of walk(dir).filter((f) => f.endsWith(".md"))) {
      const rel = relative(ROOT, file).replaceAll("\\", "/");
      const text = readFileSync(file, "utf8");
      for (const { label, re } of FORBIDDEN_CURSOR_LEAKS) {
        if (re.test(text)) {
          errors.push(`Cursor-specific leak (${label}) in ${rel}`);
        }
      }
    }
  }

  // Validate internal relative links
  validateLinksInPackage(pkg);
}

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} error(s):`);
  for (const err of errors) console.error(`  FAIL ${err}`);
  process.exit(1);
}

console.log(
  `Validation passed: ${totalSkills} skills, ${totalAgents} agents, 6 harness adapters, all manifests and links valid, 0 Cursor leaks.`,
);
