import fs from "node:fs";
import path from "node:path";

export function resolveRoot(argv = process.argv) {
  return argv[2] ? path.resolve(argv[2]) : process.cwd();
}

export function listFiles(dir, pattern) {
  const files = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (pattern.test(entry.name)) files.push(full);
    }
  };
  walk(dir);
  return files.sort();
}

export function appSourceFiles(root) {
  const srcDir = path.join(root, "app", "src");
  if (!fs.existsSync(srcDir)) {
    throw new Error(`FAIL: expected ${srcDir}`);
  }
  return listFiles(srcDir, /\.(ts|tsx)$/);
}
