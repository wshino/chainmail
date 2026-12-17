#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const srcDir = path.join(root, "app", "src");

if (!fs.existsSync(srcDir)) {
  console.error(`FAIL: expected ${srcDir}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const suppressionRe =
  /(@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable(?:-next-line|-line)?)\b/;
const anyRe = /(?::\s*any\b|\bas\s+any\b|<any>|\bany\s*\[\s*\])/;

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
}
walk(srcDir);
files.sort();

const findings = [];
for (const file of files) {
  const rel = path.relative(root, file);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    const loc = `${rel}:${index + 1}`;
    const trimmed = line.trim();
    const isComment = trimmed.startsWith("//") || trimmed.startsWith("*");

    if (suppressionRe.test(line)) {
      const reason = /reason=\S+/.test(line);
      const expires = line.match(/expires=(\d{4}-\d{2}-\d{2})/);
      const approver = /approved-by=\S+/.test(line);
      if (!reason || !expires || !approver) {
        findings.push(
          `${loc}: ${trimmed} — fix the underlying type and delete this suppression, or add reason=<why> expires=YYYY-MM-DD approved-by=<who>`
        );
      } else if (expires[1] < today) {
        findings.push(
          `${loc}: suppression expired on ${expires[1]} — fix the underlying type and delete it`
        );
      }
    }

    if (!isComment) {
      const code = line.replace(/\/\/.*$/, "");
      if (anyRe.test(code)) {
        findings.push(
          `${loc}: explicit any — replace it with the real type (use unknown at boundaries and narrow it)`
        );
      }
    }
  });
}

if (findings.length === 0) {
  console.log(`PASS: ${files.length} files scanned, no bare suppressions or explicit any`);
  process.exit(0);
}

for (const finding of findings) console.log(finding);
console.log(`FAIL: ${findings.length} type escape(s) in app/src.`);
process.exit(1);
