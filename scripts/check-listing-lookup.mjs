#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const srcDir = path.join(root, "app", "src");

if (!fs.existsSync(srcDir)) {
  console.error(`FAIL: expected ${srcDir}`);
  process.exit(1);
}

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
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].includes(".find(")) continue;
    const window = lines.slice(i, i + 5).join("\n");
    if (/=== params\.id\b/.test(window)) {
      findings.push(
        `${rel}:${i + 1}: inline listing lookup by params.id — call useListingById(listings, params.id) from "@/lib/hooks/useListingById" instead`
      );
    }
  }
}

if (findings.length === 0) {
  console.log(`PASS: ${files.length} files scanned, listing lookup has one owner`);
  process.exit(0);
}

for (const finding of findings) console.log(finding);
console.log(
  `FAIL: ${findings.length} inline listing lookup(s). Use useListingById from app/src/lib/hooks/useListingById.ts.`
);
process.exit(1);
