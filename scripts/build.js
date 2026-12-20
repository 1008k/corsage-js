import { mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const { version, license } = await Bun.file("package.json").json();
const banner = `/*! CorsageJS v${version} | ${license} | https://github.com/1008k/corsage-js */`;

const cssFiles = new Bun.Glob("src/styles/*.css");
const styles = new Map();
for await (const path of cssFiles.scan(".")) {
  const source = Bun.file(path);
  const result = await Bun.build({
    entrypoints: [path],
    target: "browser",
    minify: true,
    write: false,
  });
  const css = result.outputs.filter((file) => file.path.endsWith(".css"));
  if (!result.success || css.length !== 1 || result.outputs.length !== 1) {
    throw new Error("Expected one CSS output: " + path);
  }
  const text = await css[0].text();
  styles.set(resolve(path), text);
  const original = new Uint8Array(await source.arrayBuffer());
  const optimized = new TextEncoder().encode(text);
  console.log(
    path,
    `${original.length} → ${optimized.length} B`,
    `(gzip ${Bun.gzipSync(original).byteLength} → ${Bun.gzipSync(optimized).byteLength} B)`,
  );
}
const inlineCSS = {
  name: "inline-optimized-css",
  setup(build) {
    build.onLoad({ filter: /\.css$/ }, ({ path }) => {
      if (!styles.has(path)) throw new Error("Unexpected CSS import: " + path);
      return { contents: styles.get(path), loader: "text" };
    });
  },
};

await rm("dist", { recursive: true, force: true });
await mkdir("dist/modules", { recursive: true });
for (const [entry, outdir, format] of [
  ["src/corsage.js", "dist", "iife"],
  ["src/ui.js", "dist/modules", "esm"],
  ["src/theme.js", "dist/modules", "esm"],
  ["src/metadata.js", "dist/modules", "esm"],
]) {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    format,
    target: "browser",
    plugins: [inlineCSS],
    minify: true,
    banner,
  });
  if (!result.success) throw new Error(result.logs.map(String).join("\n"));
  for (const file of result.outputs) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    console.log(
      file.path,
      `${file.size} B`,
      `(gzip ${Bun.gzipSync(bytes).byteLength} B)`,
    );
  }
}
