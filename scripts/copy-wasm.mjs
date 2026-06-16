// Copies the web-ifc WASM binary into /public so it can be fetched at runtime by
// the browser IFC parser (SetWasmPath -> "/wasm/"). Runs on postinstall + prebuild.
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "web-ifc", "web-ifc.wasm");
const destDir = join(root, "public", "wasm");
const dest = join(destDir, "web-ifc.wasm");

if (!existsSync(src)) {
  console.warn("[copy-wasm] web-ifc.wasm not found (is web-ifc installed?). Skipping.");
  process.exit(0);
}
mkdirSync(destDir, { recursive: true });
copyFileSync(src, dest);
console.log("[copy-wasm] web-ifc.wasm -> public/wasm/");
