import fs from "node:fs";
import path from "node:path";
import { listFiles } from "../lib/app-src.mjs";

const defaultFunctionRe = /export\s+default\s+function\s+([A-Za-z_$][\w$]*)/;
const defaultIdentifierRe = /export\s+default\s+([A-Za-z_$][\w$]*)\s*;/;

function defaultExportName(text) {
  return (
    text.match(defaultFunctionRe)?.[1] ??
    text.match(defaultIdentifierRe)?.[1] ??
    null
  );
}

export function check(root) {
  const files = listFiles(path.join(root, "app", "src"), /\.tsx$/);
  const findings = [];

  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join("/");
    const expected = path.basename(file, ".tsx");
    const name = defaultExportName(fs.readFileSync(file, "utf8"));
    if (name && name !== expected) {
      findings.push(
        `${rel}: default export ${name} does not match the file name — rename it to ${expected}`
      );
    }
  }

  return {
    pass: findings.length === 0,
    summary: `PASS: ${files.length} component files scanned, default exports match their file names`,
    findings,
    failure: `FAIL: ${findings.length} default export name mismatch(es). Rename the default export to match its file name.`,
  };
}
