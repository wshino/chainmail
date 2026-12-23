#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const skillDir = path.join(root, ".cursor", "skills", "verify-chainmail");
const entry = path.join(skillDir, "SKILL.md");
const featureIndex = path.join(skillDir, "features", "README.md");

if (!fs.existsSync(entry) || !fs.existsSync(featureIndex)) {
  console.error(`FAIL: expected ${entry} and ${featureIndex}`);
  process.exit(1);
}

const docs = new Set([entry, featureIndex]);
const indexText = fs.readFileSync(featureIndex, "utf8");
for (const match of indexText.matchAll(/\]\(([^)#]+\.md)\)/g)) {
  const doc = path.resolve(path.dirname(featureIndex), match[1]);
  if (fs.existsSync(doc)) docs.add(doc);
}

const duplicatedCommandRe =
  /\b(?:yarn\s+(?:dev|install)|curl\s|kill\s|wait\s+"?\$|DEV_PID|cd\s+app|grep\s+-q\s+['"]could not be resolved)/;
const findings = [];
for (const doc of [...docs].sort()) {
  const rel = path.relative(root, doc).split(path.sep).join("/");
  const lines = fs.readFileSync(doc, "utf8").split("\n");
  lines.forEach((line, index) => {
    if (duplicatedCommandRe.test(line)) {
      findings.push(
        `${rel}:${index + 1}: duplicated drive.sh command — run .cursor/skills/verify-chainmail/scripts/drive.sh instead`
      );
    }
  });
}

if (findings.length === 0) {
  console.log(`PASS: ${docs.size} skill docs scanned, drive.sh owns the commands`);
  process.exit(0);
}

for (const finding of findings) console.log(finding);
console.log(
  `FAIL: ${findings.length} duplicated command(s) in skill docs. Run .cursor/skills/verify-chainmail/scripts/drive.sh instead.`
);
process.exit(1);
