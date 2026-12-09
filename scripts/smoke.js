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
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until('!' + root + '?.querySelector("dialog")');
  await until('document.querySelector("#open-preview")?.disabled === false');
  await view.evaluate(`(() => {
    const input = document.getElementById("--corsage-border-radius");
    input.value = "24px";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  })()`);
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.documentElement.style.getPropertyValue("--corsage-border-radius")'), "24px");
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes("--corsage-border-radius: 24px;")'), true);
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentWindow.getComputedStyle(document.querySelector("#preview").contentDocument.querySelector("web-corsage").shadowRoot.querySelector("dialog")).borderTopLeftRadius'), "24px");
  await view.evaluate('document.querySelector("#reset-customizer").click()');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.documentElement.style.getPropertyValue("--corsage-border-radius")'), "");
  await view.evaluate(`(() => {
    const input = document.getElementById("--corsage-icon-size");
    input.value = "large";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  })()`);
  assert.equal(await view.evaluate('document.getElementById("--corsage-icon-size").getAttribute("aria-invalid")'), "true");
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes("--corsage-icon-size")'), false);
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value'), '<script src="/corsage.js" defer></script>');
  await view.evaluate(`(() => {
    const placement = document.querySelector("#placement");
    placement.value = "top-left";
    placement.dispatchEvent(new Event("change", { bubbles: true }));
    const theme = document.querySelector("#theme-mode");
    theme.value = "color-scheme";
    theme.dispatchEvent(new Event("change", { bubbles: true }));
    const exclude = document.querySelector("#exclude-options select[data-item=rss]");
    exclude.value = "exclude";
    exclude.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.getAttribute("data-corsage-position") === "top-left"');
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(await view.evaluate('Boolean(document.querySelector("#preview").contentDocument.querySelector("web-corsage").shadowRoot.querySelector("dialog")?.open)'), false);
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-position="top-left"\')'), true);
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-theme="color-scheme"\')'), true);
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-exclude="rss"\')'), true);
  await view.evaluate('document.querySelector("#reset-integration").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.getAttribute("data-corsage-position") === "bottom-right"');
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value'), '<script src="/corsage.js" defer></script>');
  await view.evaluate(`(() => {
    const placement = document.querySelector("#placement");
    placement.value = "trigger";
    placement.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await until('document.querySelector("#preview").contentDocument.querySelector(".site-menu") !== null');
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-trigger=".site-menu"\')'), true);
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  await view.evaluate(`(() => {
    const input = document.querySelector("#preview-head");
    input.value = input.value.replace("CorsageJS preview", "Edited preview");
    document.querySelector("#apply-head").click();
  })()`);
  await until('document.querySelector("#preview").contentDocument.title === "Edited preview"');
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  await view.evaluate(`(() => {
    const input = document.getElementById("--corsage-border-radius");
    input.value = "24px";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const doc = document.querySelector("#preview").contentDocument;
    const select = doc.querySelector("web-corsage").shadowRoot.querySelector('select[aria-label="言語"]');
    select.value = [...select.options].find(option => option.value.includes("lang=en")).value;
    select.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
  })()`);
  await until('document.querySelector("#preview").contentDocument?.documentElement.lang === "en" && document.querySelector("#preview").contentDocument?.documentElement.style.getPropertyValue("--corsage-border-radius") === "24px"');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.querySelector(".site-menu") !== null'), true);
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-trigger=".site-menu"\')'), true);
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.querySelector("web-corsage").shadowRoot.querySelector("[part~=close]").getAttribute("aria-label")'), "Close");
  await view.evaluate(`(() => {
    const doc = document.querySelector("#preview").contentDocument;
    const select = doc.querySelector("web-corsage").shadowRoot.querySelector('select[aria-label="Language"]');
    select.value = [...select.options].find(option => option.value && !option.value.includes("lang=en")).value;
    select.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
  })()`);
  await until('document.querySelector("#preview").contentDocument?.documentElement.lang === "ja" && document.querySelector("#preview").contentDocument?.documentElement.style.getPropertyValue("--corsage-border-radius") === "24px"');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.title'), "Edited preview");
  await view.navigate(new URL("/demo/en.html", server.url).href);
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(await view.evaluate('document.documentElement.lang'), "en");
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.documentElement.lang'), "en");
  assert.equal(await view.evaluate('document.querySelector("#customizer-fields").querySelectorAll(".field").length'), 10);
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value'), '<script src="/corsage.js" defer></script>');
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.querySelector("web-corsage").shadowRoot.querySelector("[part~=close]").getAttribute("aria-label")'), "Close");
  await view.evaluate(`(() => {
    const input = document.querySelector("#preview-head");
    input.value = '<title>Metadata test</title><link rel="privacy-policy" href="https://example.com/privacy"><meta name="twitter:site" content="@example">';
    document.querySelector("#apply-head").click();
  })()`);
  await until('document.querySelector("#preview").contentDocument.title === "Metadata test"');
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.querySelector("web-corsage").shadowRoot.querySelector("[part~=icon-rss]") === null'), true);
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.querySelector("web-corsage").shadowRoot.querySelector("[part~=icon-privacy]") !== null'), true);
  await view.evaluate(`(() => {
    document.querySelector("#preview-head").value = '<script>window.metadataExecuted = true</script>';
    document.querySelector("#apply-head").click();
  })()`);
  assert.equal(await view.evaluate('document.querySelector("#preview").contentDocument.title'), "Metadata test");
  assert.equal(await view.evaluate('Boolean(document.querySelector("#preview").contentWindow.metadataExecuted)'), false);
  assert.equal(await view.evaluate('document.querySelector("#head-status").textContent.length > 0'), true);
  await view.evaluate('document.querySelector("#reset-head").click()');
  await until('document.querySelector("#preview").contentDocument.title === "CorsageJS preview" && !document.querySelector("#open-preview").disabled');
  console.log("Browser smoke test passed");
} finally {
  view?.close();
  server.stop(true);
}
