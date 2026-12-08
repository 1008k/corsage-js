import { strict as assert } from "node:assert";
import { startServer } from "./serve.js";

const server = startServer(0);
let view;
async function until(expression) {
  for (let i = 0; i < 100; i++) {
    if (await view.evaluate(expression)) return;
    await Bun.sleep(50);
  }
  throw new Error("Browser condition timed out: " + expression);
}
try {
  view = new Bun.WebView({ backend: { type: "chrome", url: false } });
  await view.navigate(new URL("/demo/minimal.html", server.url).href);
  const root = 'document.querySelector("web-corsage")?.shadowRoot';
  await until(root + '?.querySelector("button") !== null && Boolean(' + root + ')');
  assert.equal(await view.evaluate('document.querySelectorAll("web-corsage").length'), 1);
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.includes("/modules/"))'), false);
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/dialog.js"))'), true);
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => /\\/modules\\/(social|theme)\\.js$/.test(e.name))'), false);
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until('!' + root + '?.querySelector("dialog")');
  assert.equal(await view.evaluate(root + '.activeElement?.getAttribute("part")'), "trigger");
  console.log("Browser smoke test passed");
} finally {
  view?.close();
  server.stop(true);
}
