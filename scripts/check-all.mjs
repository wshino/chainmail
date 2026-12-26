#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { listFiles, resolveRoot } from "./lib/app-src.mjs";

const root = resolveRoot();
const checksDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "checks"
);
const checks = listFiles(checksDir, /\.mjs$/);

let failed = false;
for (const file of checks) {
  const mod = await import(pathToFileURL(file).href);
  let result;
  try {
    result = mod.check(root);
  } catch (error) {
    console.log(error.message);
    failed = true;
    continue;
  }
  if (result.pass) {
    console.log(result.summary);
  } else {
    for (const finding of result.findings) console.log(finding);
    console.log(result.failure);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
