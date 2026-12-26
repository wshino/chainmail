import fs from "node:fs";
import path from "node:path";
import { appSourceFiles } from "../lib/app-src.mjs";

export function check(root) {
  const files = appSourceFiles(root);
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

  return {
    pass: findings.length === 0,
    summary: `PASS: ${files.length} files scanned, listing lookup has one owner`,
    findings,
    failure: `FAIL: ${findings.length} inline listing lookup(s). Use useListingById from app/src/lib/hooks/useListingById.ts.`,
  };
}
