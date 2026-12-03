import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const destination = new URL("../public/fonts/wanted-sans/WantedSansVariable.woff2", import.meta.url);
const expected = "4259e7e9a172e634c2cb419d793b84148990316341e910443e5d10965b2c8f16";
let bytes;
try { bytes = await readFile(destination); } catch (error) {
 if (error.code !== "ENOENT") throw error;
 const response = await fetch("https://raw.githubusercontent.com/wanteddev/wanted-sans/f4f2f8fd93c19f1399cf5a7d17d05bb4b103ac14/packages/wanted-sans/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2", { signal: AbortSignal.timeout(30000) });
 if (!response.ok) throw new Error(`Font download failed: ${response.status}`);
 bytes = Buffer.from(await response.arrayBuffer());
}
if (createHash("sha256").update(bytes).digest("hex") !== expected) throw new Error("Wanted Sans checksum mismatch");
await mkdir(new URL("../public/fonts/wanted-sans/",import.meta.url),{recursive:true});
await writeFile(destination,bytes);
console.log("Wanted Sans: pinned original asset verified.");
