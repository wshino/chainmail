#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const files = execFileSync(
  "git",
  ["-C", root, "ls-files", "--", "app/src", "scripts"],
  { encoding: "utf8" }
)
  .split("\n")
  .filter((rel) => /\.(ts|tsx|js|mjs)$/.test(rel))
  .filter((rel) => fs.existsSync(path.join(root, rel)));

const commentedCodeRe =
  /^\s*\/\/\s*(?:const|let|var|console\.|return\b|if\s*\(|for\s*\(|while\s*\(|function\b|import\b|export\b|await\b|throw\b|targetDate\.|set[A-Z]\w*\()/;

const findings = [];
for (const rel of files) {
  const lines = fs.readFileSync(path.join(root, rel), "utf8").split("\n");
  lines.forEach((line, index) => {
    if (commentedCodeRe.test(line)) {
      findings.push(
        `${rel}:${index + 1}: commented-out code — delete it; git history keeps it`
      );
    }
  });
}

if (findings.length === 0) {
  console.log(
    `PASS: ${files.length} files scanned, no commented-out code`
  );
  process.exit(0);
}

for (const finding of findings) console.log(finding);
console.log(
  `FAIL: ${findings.length} commented-out code line(s). Delete commented-out code.`
);
process.exit(1);
