import { resolve, sep } from "node:path";
const root = resolve(".");
export function startServer(port = 4173) {
return Bun.serve({ port, hostname: "127.0.0.1", fetch(request) {
  const url = new URL(request.url);
  let path;
  try { path = resolve(root, "." + decodeURIComponent(url.pathname === "/" ? "/demo/index.html" : url.pathname)); }
  catch { return new Response("Bad request", { status: 400 }); }
  if (!["demo", "dist"].some(dir => path.startsWith(resolve(root, dir) + sep))) return new Response("Not found", { status: 404 });
  const file = Bun.file(path);
  return file.exists().then(exists => exists ? new Response(file) : new Response("Not found", { status: 404 }));
}});
}
if (import.meta.main) console.log(startServer().url.href);
