#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { builtinModules } from "node:module";

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const appDir = path.join(root, "app");
const pkgPath = path.join(appDir, "package.json");
const srcDir = path.join(appDir, "src");

if (!fs.existsSync(pkgPath) || !fs.existsSync(srcDir)) {
  console.error(`FAIL: expected ${pkgPath} and ${srcDir}`);
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const declared = new Set([
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
  ...Object.keys(pkg.optionalDependencies ?? {}),
]);
const builtins = new Set([
  ...builtinModules,
  ...builtinModules.map((name) => `node:${name}`),
]);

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

const specRe = /\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g;
const missing = new Map();
let importCount = 0;

for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;
    for (const match of line.matchAll(specRe)) {
      const spec = match[1];
      if (spec.startsWith(".") || spec.startsWith("/") || spec.startsWith("@/")) continue;
      if (spec.startsWith("node:")) continue;
      const name = spec.startsWith("@")
        ? spec.split("/").slice(0, 2).join("/")
        : spec.split("/")[0];
      if (builtins.has(name) || builtins.has(spec)) continue;
      importCount += 1;
      if (declared.has(name)) continue;
      if (!missing.has(name)) missing.set(name, []);
      missing.get(name).push(`${path.relative(root, file)}:${index + 1}`);
    }
  });
}

if (missing.size === 0) {
  console.log(`PASS: ${files.length} files scanned, ${importCount} direct imports, all declared in app/package.json`);
  process.exit(0);
}

for (const name of [...missing.keys()].sort()) {
  console.log(`${missing.get(name).join(", ")} imports "${name}", which is not in app/package.json`);
}
console.log(
  `FAIL: ${missing.size} package(s) imported by app/src are missing from app/package.json. ` +
    `Add each to "dependencies" in app/package.json (reuse the version already in app/yarn.lock when present) and run \`cd app && yarn install\`.`
);
process.exit(1);
