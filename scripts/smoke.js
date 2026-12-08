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
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/social.js") || e.name.endsWith("/modules/theme.js"))'), false);
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until('!' + root + '?.querySelector("dialog")');
  assert.equal(await view.evaluate(root + '.activeElement?.getAttribute("part")'), "trigger");
  await view.navigate(new URL("/demo/trigger.html", server.url).href);
  await until(root + '?.querySelector("[part~=trigger]")?.hidden === true');
  assert.equal(await view.evaluate('document.querySelectorAll("web-corsage").length'), 1);
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.includes("/modules/"))'), false);
  for (const index of [0,1]) {
    await view.evaluate('document.querySelectorAll(".site-menu")[' + index + '].click()');
    await until(root + '?.querySelector("dialog")?.open === true');
    assert.equal(await view.evaluate('location.hash'), "");
    await until(root + '?.querySelector("[part~=social] a") !== null && Boolean(' + root + '?.querySelector("[part~=social] a"))');
    assert.equal(await view.evaluate(root + '.querySelector("[part~=settings] a[aria-label=プライバシーポリシー]")?.href.endsWith("/demo/privacy.html")'), true);
    assert.equal(await view.evaluate(root + '.querySelector("[part~=settings] a[aria-label=利用規約]")?.href.endsWith("#terms")'), true);
    assert.equal(await view.evaluate(root + '.querySelector("[part~=actions] [part~=icon-github]") === null'), true);
    await view.evaluate(root + '.querySelector("dialog").close()');
    await until('!' + root + '?.querySelector("dialog")');
    assert.equal(await view.evaluate('document.activeElement === document.querySelectorAll(".site-menu")[' + index + ']'), true);
  }
  await view.navigate(new URL("/demo/index.html", server.url).href);
  await until(root + '?.querySelector("button") !== null && Boolean(' + root + ')');
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  await until(root + '?.querySelectorAll("[part~=theme-option]").length === 3');
  assert.equal(await view.evaluate(root + '.querySelector("slot").assignedElements()[0]?.getAttribute("data-item")'), "help");
  await view.evaluate(root + '.querySelector("slot").assignedElements()[0].click()');
  assert.equal(await view.evaluate('document.querySelector("[data-item=help]").textContent'), "OK");
  await view.evaluate(root + '.querySelector("[part~=theme-option][aria-label=ダーク]").click()');
  assert.equal(await view.evaluate('document.documentElement.getAttribute("data-theme")'), "dark");
  assert.equal(await view.evaluate(root + '.querySelector("[part~=theme-selected]").getAttribute("aria-label")'), "ダーク");
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until('!' + root + '?.querySelector("dialog")');
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("[part~=theme-selected]")?.getAttribute("aria-label") === "ダーク"');
  assert.equal(await view.evaluate(root + '.querySelector("slot").assignedElements()[0].textContent'), "OK");
  console.log("Browser smoke test passed");
} finally {
  view?.close();
  server.stop(true);
}
