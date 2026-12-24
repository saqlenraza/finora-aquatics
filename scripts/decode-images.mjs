// Decodes base64-encoded binary assets into their real files.
// This lets the repo stay text-only while still shipping real images
// (GitHub API commits via MCP cannot carry binary payloads).
// Runs automatically via the `predev` and `prebuild` npm scripts.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ASSETS = [
  { b64: join("public", "guppy.jpg.b64"), out: join("public", "guppy.jpg") },
  { b64: join("app", "favicon.ico.b64"), out: join("app", "favicon.ico") },
];

let decoded = 0;
for (const { b64, out } of ASSETS) {
  try {
    const text = readFileSync(b64, "utf8").trim();
    writeFileSync(out, Buffer.from(text, "base64"));
    decoded += 1;
  } catch {
    console.warn(`[decode-images] Skipped ${b64} (missing) — ${out} kept as-is.`);
  }
}
console.log(`[decode-images] Restored ${decoded}/${ASSETS.length} binary assets.`);
