import fs from "node:fs";
import path from "node:path";
import { listFiles } from "../lib/app-src.mjs";

const commentedCodeRe =
  /^\s*\/\/\s*(?:const|let|var|console\.|return\b|if\s*\(|for\s*\(|while\s*\(|function\b|import\b|export\b|await\b|throw\b|targetDate\.|set[A-Z]\w*\()/;

export function check(root) {
  const files = [
    ...listFiles(path.join(root, "app", "src"), /\.(ts|tsx|js|mjs)$/),
    ...listFiles(path.join(root, "scripts"), /\.(ts|tsx|js|mjs)$/),
  ].sort();

  const findings = [];
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join("/");
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      if (commentedCodeRe.test(line)) {
        findings.push(
          `${rel}:${index + 1}: commented-out code — delete it; git history keeps it`
        );
      }
    });
  }

  return {
    pass: findings.length === 0,
    summary: `PASS: ${files.length} files scanned, no commented-out code`,
    findings,
    failure: `FAIL: ${findings.length} commented-out code line(s). Delete commented-out code.`,
  };
}
