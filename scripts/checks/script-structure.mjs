import fs from "node:fs";
import path from "node:path";
import { listFiles } from "../lib/app-src.mjs";

const scannerRe =
  /\breaddirSync\b|\bfunction\s+walk\b|\bconst\s+walk\b|["']ls-files["']/;

export function check(root) {
  const files = listFiles(path.join(root, "scripts"), /\.mjs$/);
  const findings = [];
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join("/");
    if (rel === "scripts/lib/app-src.mjs") continue;
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      if (scannerRe.test(line)) {
        findings.push(
          `${rel}:${index + 1}: duplicated file scanner — import listFiles or appSourceFiles from scripts/lib/app-src.mjs instead`
        );
      }
    });
  }

  return {
    pass: findings.length === 0,
    summary: `PASS: ${files.length} scripts scanned, one shared source-file walker`,
    findings,
    failure: `FAIL: ${findings.length} duplicated file scanner(s). Use scripts/lib/app-src.mjs.`,
  };
}
