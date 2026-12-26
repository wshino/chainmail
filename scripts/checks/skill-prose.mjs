import fs from "node:fs";
import path from "node:path";

const duplicatedCommandRe =
  /\b(?:yarn\s+(?:dev|install)|curl\s|kill\s|wait\s+"?\$|DEV_PID|cd\s+app|grep\s+-q\s+['"]could not be resolved)/;

export function check(root) {
  const skillDir = path.join(root, ".cursor", "skills", "verify-chainmail");
  const entry = path.join(skillDir, "SKILL.md");
  const featureIndex = path.join(skillDir, "features", "README.md");

  if (!fs.existsSync(entry) || !fs.existsSync(featureIndex)) {
    throw new Error(`FAIL: expected ${entry} and ${featureIndex}`);
  }

  const docs = new Set([entry, featureIndex]);
  const indexText = fs.readFileSync(featureIndex, "utf8");
  for (const match of indexText.matchAll(/\]\(([^)#]+\.md)\)/g)) {
    const doc = path.resolve(path.dirname(featureIndex), match[1]);
    if (fs.existsSync(doc)) docs.add(doc);
  }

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

  return {
    pass: findings.length === 0,
    summary: `PASS: ${docs.size} skill docs scanned, drive.sh owns the commands`,
    findings,
    failure: `FAIL: ${findings.length} duplicated command(s) in skill docs. Run .cursor/skills/verify-chainmail/scripts/drive.sh instead.`,
  };
}
