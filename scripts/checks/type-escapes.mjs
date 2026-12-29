import fs from "node:fs";
import path from "node:path";
import { appSourceFiles, listFiles } from "../lib/app-src.mjs";

const suppressionRe =
  /(@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable(?:-next-line|-line)?)\b/;
const anyRe = /(?::\s*any\b|\bas\s+any\b|<any>|\bany\s*\[\s*\])/;

export function check(root) {
  const files = [
    ...appSourceFiles(root),
    ...listFiles(path.join(root, "scripts"), /\.(ts|tsx)$/),
  ].sort();
  const today = new Date().toISOString().slice(0, 10);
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

  return {
    pass: findings.length === 0,
    summary: `PASS: ${files.length} files scanned, no bare suppressions or explicit any`,
    findings,
    failure: `FAIL: ${findings.length} type escape(s) in app/src and scripts.`,
  };
}
