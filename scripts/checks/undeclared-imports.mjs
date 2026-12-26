import fs from "node:fs";
import path from "node:path";
import { builtinModules } from "node:module";
import { appSourceFiles } from "../lib/app-src.mjs";

const specRe = /\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g;

export function check(root) {
  const appDir = path.join(root, "app");
  const pkgPath = path.join(appDir, "package.json");
  const files = appSourceFiles(root);

  if (!fs.existsSync(pkgPath)) {
    throw new Error(`FAIL: expected ${pkgPath}`);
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

  const findings = [];
  for (const name of [...missing.keys()].sort()) {
    findings.push(
      `${missing.get(name).join(", ")} imports "${name}", which is not in app/package.json`
    );
  }
  return {
    pass: findings.length === 0,
    summary: `PASS: ${files.length} files scanned, ${importCount} direct imports, all declared in app/package.json`,
    findings,
    failure:
      `FAIL: ${missing.size} package(s) imported by app/src are missing from app/package.json. ` +
      `Add each to "dependencies" in app/package.json (reuse the version already in app/yarn.lock when present) and run \`cd app && yarn install\`.`,
  };
}
