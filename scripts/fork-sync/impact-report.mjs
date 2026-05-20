#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

function git(args, options = {}) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", options.allowFailure ? "pipe" : "inherit"]
  }).trim();
}

function gitMaybe(args) {
  try {
    return git(args, { allowFailure: true });
  } catch {
    return "";
  }
}

function listGit(args) {
  const output = gitMaybe(args);
  return output ? output.split(/\r?\n/).filter(Boolean) : [];
}

function escapeRegex(value) {
  return value.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
}

function globToRegex(pattern) {
  let source = "";
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern[i];
    const next = pattern[i + 1];
    if (char === "*" && next === "*") {
      source += ".*";
      i += 1;
    } else if (char === "*") {
      source += "[^/]*";
    } else {
      source += escapeRegex(char);
    }
  }
  return new RegExp(`^${source}$`);
}

function matches(pattern, file) {
  if (pattern.endsWith("/**")) {
    const prefix = pattern.slice(0, -3);
    return file === prefix || file.startsWith(`${prefix}/`);
  }
  if (!pattern.includes("*")) {
    return file === pattern;
  }
  return globToRegex(pattern).test(file);
}

function hits(patterns, files) {
  return files.filter((file) => patterns.some((pattern) => matches(pattern, file)));
}

function unique(values) {
  return [...new Set(values)].sort();
}

const root = git(["rev-parse", "--show-toplevel"]);
process.chdir(root);

const upstreamRef = process.argv[2] ?? "upstream/main";
const localRef = process.argv[3] ?? "HEAD";
const manifestPath = path.join(root, "docs/fork/FORK_DELTA_MANIFEST.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

const base = git(["merge-base", localRef, upstreamRef]);
const upstreamSha = git(["rev-parse", upstreamRef]);
const localSha = git(["rev-parse", localRef]);
const upstreamChanged = listGit(["diff", "--name-only", `${base}..${upstreamRef}`]);
const localChanged = listGit(["diff", "--name-only", `${base}..${localRef}`]);
const statusToUpstream = listGit(["diff", "--name-status", `${localRef}..${upstreamRef}`]);
const deletedByUpstream = statusToUpstream
  .filter((line) => line.startsWith("D\t"))
  .map((line) => line.slice(2));
const preserveDeletions = hits(manifest.preserve_paths, deletedByUpstream);

const localSet = new Set(localChanged);
const overlappingChanged = upstreamChanged.filter((file) => localSet.has(file));

console.log("# Fork Sync Impact Report");
console.log("");
console.log(`- Local ref: ${localRef} (${localSha})`);
console.log(`- Upstream ref: ${upstreamRef} (${upstreamSha})`);
console.log(`- Merge base: ${base}`);
console.log(`- Upstream changed files since base: ${upstreamChanged.length}`);
console.log(`- Fork changed files since base: ${localChanged.length}`);
console.log(`- Direct changed-file overlap: ${overlappingChanged.length}`);
console.log("");

if (preserveDeletions.length > 0) {
  console.log("## Preserve-Local Deletions");
  console.log("");
  console.log("Upstream does not carry these fork-owned paths. Preserve them unless a plan explicitly says otherwise.");
  console.log("");
  for (const file of preserveDeletions.slice(0, 80)) {
    console.log(`- ${file}`);
  }
  if (preserveDeletions.length > 80) {
    console.log(`- ... ${preserveDeletions.length - 80} more`);
  }
  console.log("");
}

console.log("## Delta Impact");
console.log("");

for (const delta of manifest.deltas) {
  const upstreamHits = unique(hits(delta.owned_paths, upstreamChanged));
  const localHits = unique(hits(delta.owned_paths, localChanged));
  const overlapHits = upstreamHits.filter((file) => localHits.includes(file));
  const preserveHits = unique(hits(delta.owned_paths, preserveDeletions));

  if (upstreamHits.length === 0 && localHits.length === 0 && preserveHits.length === 0) {
    continue;
  }

  console.log(`### ${delta.name}`);
  console.log("");
  console.log(`- Delta id: ${delta.id}`);
  console.log(`- Owner: ${delta.owner_phase}`);
  console.log(`- Upstream hits: ${upstreamHits.length}`);
  console.log(`- Fork hits: ${localHits.length}`);
  console.log(`- Direct overlap: ${overlapHits.length}`);
  console.log(`- Preserve-local hits: ${preserveHits.length}`);

  if (upstreamHits.length > 0) {
    console.log("- Upstream touched:");
    for (const file of upstreamHits.slice(0, 40)) {
      console.log(`  - ${file}`);
    }
  }

  if (overlapHits.length > 0) {
    console.log("- Direct overlap requiring review:");
    for (const file of overlapHits.slice(0, 40)) {
      console.log(`  - ${file}`);
    }
  }

  if (preserveHits.length > 0) {
    console.log("- Preserve-local paths:");
    for (const file of preserveHits.slice(0, 40)) {
      console.log(`  - ${file}`);
    }
  }

  if (delta.preserve_rules?.length) {
    console.log("- Preserve rules:");
    for (const rule of delta.preserve_rules) {
      console.log(`  - ${rule}`);
    }
  }

  if (delta.required_tests?.length) {
    console.log("- Required tests:");
    for (const test of delta.required_tests) {
      console.log(`  - ${test}`);
    }
  }

  console.log("");
}

if (overlappingChanged.length > 0) {
  console.log("## Direct Overlap Files");
  console.log("");
  for (const file of overlappingChanged.slice(0, 120)) {
    console.log(`- ${file}`);
  }
  if (overlappingChanged.length > 120) {
    console.log(`- ... ${overlappingChanged.length - 120} more`);
  }
  console.log("");
}

console.log("## Next Step");
console.log("");
console.log("Create or use a sync worktree, merge the upstream ref there, resolve impacted deltas using the preserve rules above, then run `bash scripts/fork-sync/verify-local-first.sh`.");
