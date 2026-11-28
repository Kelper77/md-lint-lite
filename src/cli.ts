#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const MAX_LEN = 120;

interface Finding {
  file: string;
  line: number;
  message: string;
}

function walk(target: string): string[] {
  const st = statSync(target);
  if (st.isFile()) return [target];
  const out: string[] = [];
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(target, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (extname(entry.name).toLowerCase() === ".md") out.push(full);
  }
  return out;
}

function lintFile(file: string): Finding[] {
  const findings: Finding[] = [];
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  let inFence = false;
  const isHeading = (s: string) => /^#{1,6}\s/.test(s);
  lines.forEach((text, i) => {
    const n = i + 1;
    if (/^\s*```/.test(text)) inFence = !inFence;
    if (/[ \t]+$/.test(text)) findings.push({ file, line: n, message: "trailing whitespace" });
    if (text.length > MAX_LEN) {
      findings.push({ file, line: n, message: `line too long (${text.length} > ${MAX_LEN})` });
    }
    if (!inFence && isHeading(text)) {
      if (i > 0 && lines[i - 1].trim() !== "") {
        findings.push({ file, line: n, message: "heading should be preceded by a blank line" });
      }
      if (i < lines.length - 1 && lines[i + 1].trim() !== "") {
        findings.push({ file, line: n, message: "heading should be followed by a blank line" });
      }
    }
  });
  return findings;
}

function main(): number {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    console.error("Usage: md-lint-lite <file.md|dir> [...]");
    return 2;
  }
  const all: Finding[] = [];
  for (const arg of args) {
    try {
      for (const f of walk(arg)) all.push(...lintFile(f));
    } catch (err) {
      console.error(`error: cannot read ${arg}: ${(err as Error).message}`);
      return 2;
    }
  }
  for (const f of all) console.log(`${f.file}:${f.line}: ${f.message}`);
  return all.length > 0 ? 1 : 0;
}

process.exit(main());































































