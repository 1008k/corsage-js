import { mkdir, rm } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist/modules", { recursive: true });
for (const [entry, outdir, format] of [
  ["src/corsage.js", "dist", "iife"],
  ["src/dialog.js", "dist/modules", "esm"],
  ["src/theme.js", "dist/modules", "esm"],
  ["src/social.js", "dist/modules", "esm"],
]) {
  const result = await Bun.build({ entrypoints: [entry], outdir, format, target: "browser", loader: { ".css": "text" }, minify: true });
  if (!result.success) throw new Error(result.logs.map(String).join("\n"));
  for (const file of result.outputs) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    console.log(file.path, `${file.size} B`, `(gzip ${Bun.gzipSync(bytes).byteLength} B)`);
  }
}
