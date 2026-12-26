import { strict as assert } from "node:assert";
import { startServer } from "./serve.js";

const server = startServer(0, true);
let view;
function closeClearsGroup(close, group) {
  const a = close.getBoundingClientRect();
  const b = group.getBoundingClientRect();
  return a.left + a.width / 2 >= b.right && a.top + a.height / 2 <= b.top;
}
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
  const root = 'document.querySelector("#corsage-js")?.shadowRoot';
  await until(
    root + '?.querySelector("button") !== null && Boolean(' + root + ")",
  );
  assert.equal(
    await view.evaluate('document.querySelectorAll("#corsage-js").length'),
    1,
  );
  assert.equal(
    await view.evaluate(
      'performance.getEntriesByType("resource").some(e => e.name.includes("/modules/"))',
    ),
    false,
  );
  assert.equal(await view.evaluate("document.adoptedStyleSheets.length"), 0);
  // Site layers declared before the library must override both immediate and lazy defaults.
  await view.evaluate(`(() => {
    const style = document.createElement("style");
    style.textContent = '@layer vendor, base; @layer base { #corsage-js::part(trigger) { border-radius: 50%; box-shadow: none; } #corsage-js::part(dialog) { border-radius: 24px; } }';
    document.head.prepend(style);
  })()`);
  assert.equal(
    await view.evaluate(
      "getComputedStyle(" + root + '.querySelector("button")).borderRadius',
    ),
    "50%",
  );
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  assert.equal(
    await view.evaluate(
      "getComputedStyle(" + root + '.querySelector("dialog")).borderRadius',
    ),
    "24px",
  );
  assert.equal(await view.evaluate(root + '.querySelector("[part~=item-search]") === null'), true);
  assert.equal(await view.evaluate(`Array.from(${root}.querySelectorAll("dialog [hidden]")).every(element => getComputedStyle(element).display === "none")`), true, "Hidden dialog content stays hidden");
  // The title-free panel must keep its accessible name and avoid overlapping the first group.
  assert.equal(
    await view.evaluate(`(() => {
    const dialog = ${root}.querySelector("dialog");
    const close = dialog.querySelector('[part~="close"]');
    const group = dialog.querySelector('[role="group"]:not([hidden])');
    const a = close.getBoundingClientRect();
    return dialog.getAttribute("aria-label") === "Utilities" &&
      !dialog.querySelector("header") && a.width >= 44 && a.height >= 44 &&
      (${closeClearsGroup})(close, group);
  })()`),
    true,
  );
  assert.equal(await view.evaluate("document.adoptedStyleSheets.length"), 0);
  assert.equal(
    await view.evaluate(
      'performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/ui.js"))',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/metadata.js") || e.name.endsWith("/modules/theme.js"))',
    ),
    false,
  );
  await view.evaluate(`(() => {
    const dialog = ${root}.querySelector("dialog");
    const rect = dialog.getBoundingClientRect();
    const press = (x,y) => dialog.dispatchEvent(new PointerEvent("pointerdown",{button:0,isPrimary:true,clientX:x,clientY:y}));
    const click = (x,y) => dialog.dispatchEvent(new MouseEvent("click",{clientX:x,clientY:y}));
    press(rect.left+5,rect.top+5);
    click(0,0);
    if (!dialog.open) throw new Error("Drag from dialog must not dismiss");
    press(rect.left+5,rect.top+5);
    click(rect.left+5,rect.top+5);
    if (!dialog.open) throw new Error("Dialog padding must not dismiss");
    press(0,0);
    click(0,0);
  })()`);
  await until("!" + root + '?.querySelector("dialog")');
  assert.equal(
    await view.evaluate(root + '.activeElement?.getAttribute("part")'),
    "trigger",
  );
  // Native modal positioning is progressively enhanced only in supported wide, fine-pointer viewports.
  await view.evaluate(`(() => {
    const frame = document.createElement("iframe");
    frame.id = "anchor-test";
    frame.style.cssText = "width: 800px; height: 600px; border: 0; max-width: none";
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write('<!doctype html><html><body></body></html>');
    doc.close();
    const script = doc.createElement("script");
    script.src = new URL("/dist/corsage.js", location.href).href;
    script.dataset.include = "copy";
    doc.head.append(script);
  })()`);
  const anchorDoc = 'document.querySelector("#anchor-test").contentDocument';
  const anchorHost = anchorDoc + '.querySelector("#corsage-js")';
  const anchorRoot = anchorHost + '?.shadowRoot';
  await until(anchorRoot + '?.querySelector("[part~=trigger]") != null');
  await view.evaluate(anchorRoot + '.querySelector("[part~=trigger]").click()');
  await until(anchorRoot + '?.querySelector("dialog")?.open === true');
  for (const position of ["bottom-right", "bottom-left", "top-right", "top-left"]) {
    await view.evaluate(anchorHost + '.setAttribute("data-corsage-js-position", ' + JSON.stringify(position) + ')');
    assert.equal(await view.evaluate(`(() => {
      const doc = ${anchorDoc};
      const win = doc.defaultView;
      const root = ${anchorRoot};
      const a = root.querySelector("[part~=trigger]").getBoundingClientRect();
      const b = root.querySelector("dialog").getBoundingClientRect();
      const supported = win.CSS.supports("anchor-name", "--corsage-trigger") &&
        win.CSS.supports("position-anchor", "--corsage-trigger") &&
        win.CSS.supports("position-area", "bottom span-left") &&
        win.CSS.supports("position-try-fallbacks", "flip-block flip-inline, --corsage-center") &&
        win.matchMedia("(width >= 40rem) and (height >= 30rem) and (pointer: fine)").matches;
      const centered = Math.abs((b.left + b.right) / 2 - win.innerWidth / 2) < 2 &&
        Math.abs((b.top + b.bottom) / 2 - win.innerHeight / 2) < 2;
      if (!supported) return centered;
      const verticalGap = ${JSON.stringify(position.startsWith("top"))} ? b.top - a.bottom : a.top - b.bottom;
      const horizontalGap = ${JSON.stringify(position.endsWith("right"))} ? Math.abs(b.right - a.right) : Math.abs(b.left - a.left);
      return verticalGap >= 0 && verticalGap < 36 && horizontalGap < 30 &&
        b.left >= 0 && b.top >= 0 && b.right <= win.innerWidth && b.bottom <= win.innerHeight;
    })()`), true, "Dialog placement: " + position);
  }
  await view.evaluate('document.querySelector("#anchor-test").style.width = "320px"');
  await until(`(() => {
    const win = ${anchorDoc}.defaultView;
    const rect = ${anchorRoot}.querySelector("dialog").getBoundingClientRect();
    return win.innerWidth === 320 &&
      Math.abs((rect.left + rect.right) / 2 - win.innerWidth / 2) < 2 &&
      Math.abs((rect.top + rect.bottom) / 2 - win.innerHeight / 2) < 2;
  })()`);
  await view.evaluate('document.querySelector("#anchor-test").remove()');
  // Invalid placement must not load modules or move custom nodes.
  for (const invalid of ["inline", "trigger", "inline-empty", "trigger-empty", "custom"]) {
    await view.evaluate(`new Promise((resolve,reject) => {
      const frame = document.createElement("iframe");
      frame.id = "invalid-test";
      document.body.append(frame);
      const doc = frame.contentDocument;
      doc.open();
      doc.write('<!doctype html><html><body><div id="utilities" hidden><button>Custom</button></div></body></html>');
      doc.close();
      const script = doc.createElement("script");
      script.src = new URL("/dist/corsage.js", location.href).href;
      script.dataset.themeColorMode = "attribute:data-theme";
      script.dataset.custom = "#utilities";
      const mode = ${JSON.stringify(invalid)};
      script.dataset.placement = mode === "custom" ? "inline" : mode.replace("-empty", "");
      if (mode === "custom") script.dataset.placementTarget = "#utilities";
      else if (!mode.endsWith("-empty")) script.dataset.placementTarget = "#missing";
      script.onload = resolve;
      script.onerror = reject;
      doc.head.append(script);
    })`);
    const doc = 'document.querySelector("#invalid-test").contentDocument';
    assert.equal(
      await view.evaluate(doc + '.getElementById("corsage-js")'),
      null,
    );
    assert.equal(
      await view.evaluate(
        doc +
          '.defaultView.performance.getEntriesByType("resource").some(e => e.name.includes("/modules/"))',
      ),
      false,
    );
    assert.equal(
      await view.evaluate(doc + '.getElementById("utilities").children.length'),
      1,
    );
    await view.evaluate('document.querySelector("#invalid-test").remove()');
  }
  // Disabled theme must neither fetch the module nor restore a saved preference.
  for (const mode of ["excluded", "replaced"]) {
    await view.evaluate(`new Promise((resolve,reject) => {
      const frame = document.createElement("iframe");
      frame.id = "theme-test";
      document.body.append(frame);
      const doc = frame.contentDocument;
      doc.open();
      doc.write('<!doctype html><html><body><div id="utilities" hidden><button data-item="color-mode">Custom</button></div></body></html>');
      doc.close();
      doc.defaultView.localStorage.setItem("corsage-js:theme", JSON.stringify({ implementation: "attribute:data-theme", mode: "dark" }));
      const script = doc.createElement("script");
      script.src = new URL("/dist/corsage.js", location.href).href;
      script.dataset.themeColorMode = "attribute:data-theme";
      if (${JSON.stringify(mode)} === "excluded") script.dataset.include = "copy";
      else script.dataset.custom = "#utilities";
      script.onload = resolve;
      script.onerror = reject;
      doc.head.append(script);
    })`);
    const doc = 'document.querySelector("#theme-test").contentDocument';
    await until("Boolean(" + doc + '.getElementById("corsage-js"))');
    await view.evaluate(
      doc +
        '.getElementById("corsage-js").shadowRoot.querySelector("button").click()',
    );
    await until(
      doc +
        '.getElementById("corsage-js").shadowRoot.querySelector("dialog")?.open === true',
    );
    assert.equal(
      await view.evaluate(doc + '.documentElement.hasAttribute("data-theme")'),
      false,
    );
    assert.equal(
      await view.evaluate(
        doc + '.defaultView.localStorage.getItem("corsage-js:theme")',
      ),
      JSON.stringify({ implementation: "attribute:data-theme", mode: "dark" }),
    );
    assert.equal(
      await view.evaluate(
        doc +
          '.defaultView.performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/theme.js"))',
      ),
      false,
    );
    await view.evaluate('document.querySelector("#theme-test").remove()');
  }
  await view.evaluate('localStorage.removeItem("corsage-js:theme")');
  // Use fresh documents so listeners exist before CorsageJS moves custom nodes.
  for (const placement of ["fixed", "inline", "trigger"]) {
    await view.navigate(new URL("/demo/minimal.html", server.url).href);
    // A same-origin iframe supplies an isolated page without an existing CorsageJS instance.
    await view.evaluate(`(() => {
      const frame = document.createElement("iframe");
      frame.id = "custom-test";
      document.body.append(frame);
      const doc = frame.contentDocument;
      doc.open();
      doc.write('<!doctype html><html lang="en"><body><header id="mount"><button id="external">Menu</button></header><div id="utilities" hidden><button id="plain">Plain</button><button data-item="privacy" id="keyed" slot="settings">Privacy</button><button id="follow-extra" data-item="follow-extra" slot="follow">More</button></div></body></html>');
      doc.close();
      const button = doc.getElementById("plain");
      button.addEventListener("click", () => { button.textContent = "Clicked"; });
      const script = doc.createElement("script");
      script.src = new URL("/dist/corsage.js", location.href).href;
      script.dataset.custom = "#utilities";
      script.dataset.placement = ${JSON.stringify(placement)} === "fixed" ? "bottom-right" : ${JSON.stringify(placement)};
      script.dataset.placementTarget = ${JSON.stringify(placement)} === "inline" ? "#mount" : ${JSON.stringify(placement)} === "trigger" ? "#external" : "#missing";
      if (${JSON.stringify(placement)} === "trigger") {
        script.dataset.include = "privacy";
      }
      doc.head.append(script);
    })()`);
    const doc = 'document.querySelector("#custom-test").contentDocument';
    const host = doc + '.getElementById("corsage-js")';
    const shadow = host + "?.shadowRoot";
    await until("Boolean(" + shadow + ")");
    assert.equal(
      await view.evaluate(doc + '.getElementById("utilities").children.length'),
      0,
    );
    assert.equal(
      await view.evaluate(host + ".parentElement.id"),
      placement === "inline" ? "mount" : "",
    );
    assert.equal(
      await view.evaluate(host + '.getAttribute("data-corsage-js-position")'),
      placement === "fixed" ? "bottom-right" : null,
    );
    await view.evaluate(
      placement === "trigger"
        ? doc + '.getElementById("external").click()'
        : shadow + '.querySelector("[part~=trigger]").click()',
    );
    await until(shadow + '?.querySelector("dialog")?.open === true');
    const assigned =
      "[...(" +
      shadow +
      ').querySelectorAll("slot")].flatMap(slot => slot.assignedElements()).map(node => node.id)';
    assert.equal(await view.evaluate(assigned + '.includes("keyed")'), true);
    assert.equal(await view.evaluate(shadow + '.querySelector("[part~=settings] slot").assignedElements()[0].id'), "keyed");
    if (placement !== "trigger") {
      assert.equal(await view.evaluate(shadow + '.querySelector("[part~=information] slot").assignedElements()[0].id'), "plain");
      assert.equal(await view.evaluate(shadow + '.querySelector("[part~=follow] slot").assignedElements()[0].id'), "follow-extra");
    }
    assert.equal(
      await view.evaluate(assigned + '.includes("plain")'),
      placement !== "trigger",
    );
    if (placement !== "trigger") {
      await view.evaluate(doc + '.getElementById("plain").click()');
      assert.equal(
        await view.evaluate(doc + '.getElementById("plain").textContent'),
        "Clicked",
      );
    }
    if (placement === "trigger") {
      assert.equal(
        await view.evaluate(`(() => {
        const dialog = ${shadow}.querySelector("dialog");
        const close = dialog.querySelector('[part~="close"]');
        const group = dialog.querySelector('[part~="settings"]');
        return dialog.getAttribute("aria-label") === "Utilities" &&
          (${closeClearsGroup})(close, group);
      })()`),
        true,
      );
    }
    await view.evaluate(shadow + '.querySelector("[part~=close]").click()');
    await until("!" + shadow + '?.querySelector("dialog")');
    await view.evaluate('document.querySelector("#custom-test").remove()');
  }
  await view.navigate(new URL("/demo/trigger.html", server.url).href);
  await until(root + '?.querySelector("[part~=trigger]")?.hidden === true');
  assert.equal(
    await view.evaluate('document.querySelectorAll("#corsage-js").length'),
    1,
  );
  assert.equal(
    await view.evaluate(
      'performance.getEntriesByType("resource").some(e => e.name.includes("/modules/"))',
    ),
    false,
  );
  for (const index of [0, 1]) {
    await view.evaluate(
      'document.querySelectorAll(".site-menu")[' + index + "].click()",
    );
    await until(root + '?.querySelector("dialog")?.open === true');
    assert.equal(await view.evaluate("location.hash"), "");
    if (index === 0) {
      await until(
        root +
          '?.querySelector("[part~=follow] a") !== null && Boolean(' +
          root +
          '?.querySelector("[part~=follow] a"))',
      );
      assert.equal(
        await view.evaluate(
          root +
            '.querySelector("[part~=information] a[part~=item-privacy]")?.href.endsWith("/demo/privacy.html")',
        ),
        true,
      );
      assert.equal(
        await view.evaluate(
          root +
            '.querySelector("[part~=information] a[part~=item-terms]")?.href.endsWith("#terms")',
        ),
        true,
      );
      assert.equal(
        await view.evaluate(
          root +
            '.querySelector("[part~=actions] [part~=icon-github]") === null',
        ),
        true,
      );
      assert.equal(
        await view.evaluate(
          root +
            '.querySelector("[part~=follow] [part~=label]").textContent',
        ),
        "GitHub",
      );
      assert.equal(
        await view.evaluate(
          root +
            '.querySelector("[part~=actions] [part~=label]").textContent.length > 0',
        ),
        true,
      );
    }
    await view.evaluate(root + '.querySelector("dialog").close()');
    await until("!" + root + '?.querySelector("dialog")');
    assert.equal(
      await view.evaluate(
        'document.activeElement === document.querySelectorAll(".site-menu")[' +
          index +
          "]",
      ),
      true,
    );
  }
  await view.navigate(new URL("/demo/index.html", server.url).href);
  await until(
    root + '?.querySelector("button") !== null && Boolean(' + root + ")",
  );
  await view.evaluate(`(() => {
    const feed = document.createElement("link");
    feed.rel = "alternate";
    feed.type = "application/atom+xml";
    feed.href = "./feed.xml?format=atom";
    feed.title = "Atom";
    feed.hreflang = "ja";
    document.head.append(feed);
  })()`);
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  await until(root + '?.querySelectorAll("[part~=theme-option]").length === 3');
  // The public item parts allow hiding a complete control, not just its icon.
  await view.evaluate(`(() => {
    const style = document.createElement("style");
    style.id = "item-part-test";
    style.textContent = "#corsage-js::part(item-copy), #corsage-js::part(item-color-mode) { display: none; }";
    document.head.append(style);
  })()`);
  assert.equal(
    await view.evaluate(`["copy", "color-mode"].every(id => {
      const node = ${root}.querySelector("[part~=item-" + id + "]");
      return node && getComputedStyle(node).display === "none";
    })`),
    true,
  );
  await view.evaluate('document.querySelector("#item-part-test").remove()');
  assert.equal(
    await view.evaluate(
      root +
        ".querySelector('select[aria-label=\"Language\"]').querySelector('option[value=\"\"]') === null",
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      root +
        ".querySelector('select[aria-label=\"Language\"]').value === location.href",
    ),
    true,
  );
  assert.equal(
    await view.evaluate(root + '.querySelectorAll("[part~=icon-feed]").length'),
    1,
  );
  const feedButton =
    root + ".querySelector('button[part~=item-feed]')";
  const copyButton =
    root + ".querySelector('button[aria-label=\"Copy URL\"]')";
  // Exercise share, cancellation, clipboard fallback and manual copy without OS UI.
  await view.evaluate(`(() => {
    window.feedCalls=[];
    Object.defineProperty(navigator,"canShare",{configurable:true,value:()=>true});
    Object.defineProperty(navigator,"share",{configurable:true,value:async data=>{window.feedCalls.push(data.url);}});
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async url=>{window.feedCalls.push(url);}}});
  })()`);
  const feedWidth = await view.evaluate(
    feedButton + ".getBoundingClientRect().width",
  );
  await view.evaluate(feedButton + ".click()");
  await until("window.feedCalls.length === 1");
  assert.equal(
    await view.evaluate(
      'window.feedCalls[0].endsWith("/feed.xml?format=atom")',
    ),
    true,
  );
  await view.evaluate(
    'Object.defineProperty(navigator,"share",{configurable:true,value:async()=>{throw new DOMException("Cancelled","AbortError");}})',
  );
  await view.evaluate(feedButton + ".click()");
  await view.evaluate("Promise.resolve()");
  assert.equal(await view.evaluate("window.feedCalls.length"), 1);
  await view.evaluate(
    'Object.defineProperty(navigator,"share",{configurable:true,value:async()=>{throw new Error("Share failed");}})',
  );
  await view.evaluate(feedButton + ".click()");
  await until("window.feedCalls.length === 2");
  await until(feedButton + '.querySelector("[part~=icon-check]") !== null');
  assert.equal(
    await view.evaluate(feedButton + ".getBoundingClientRect().width"),
    feedWidth,
  );
  assert.equal(
    await view.evaluate(root + '.querySelector("p[role=status]").textContent'),
    "",
  );
  assert.equal(
    await view.evaluate("window.feedCalls[1] === window.feedCalls[0]"),
    true,
  );
  await view.evaluate(
    'Object.defineProperty(navigator,"share",{configurable:true,value:undefined})',
  );
  await view.evaluate(feedButton + ".click()");
  await until("window.feedCalls.length === 3");
  await view.evaluate(copyButton + ".click()");
  await until(copyButton + '.querySelector("[part~=icon-check]") !== null');
  await until(copyButton + '.querySelector("[part~=icon-copy]") !== null');
  await until(feedButton + '.querySelector("[part~=icon-feed]") !== null');
  await view.evaluate(
    'Object.defineProperty(navigator,"clipboard",{configurable:true,value:undefined})',
  );
  await view.evaluate(feedButton + ".click()");
  await until(
    root +
      '?.querySelector("[role=status] input")?.value.endsWith("/feed.xml?format=atom") === true',
  );
  await view.evaluate(
    "(() => { delete navigator.share; delete navigator.canShare; delete navigator.clipboard; delete window.feedCalls; })()",
  );
  assert.equal(
    await view.evaluate(
      root +
        '.querySelector("slot").assignedElements()[0]?.getAttribute("data-item")',
    ),
    "help",
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#corsage-js").parentElement === document.querySelector("body > header")',
    ),
    true,
  );
  await view.evaluate(
    root + '.querySelector("slot").assignedElements()[0].click()',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("[data-item=help]").textContent',
    ),
    "OK",
  );
  await view.evaluate(
    root + '.querySelector("[part~=theme-option][aria-label=Dark]").click()',
  );
  assert.equal(
    await view.evaluate('document.documentElement.getAttribute("data-theme")'),
    "dark",
  );
  assert.equal(
    await view.evaluate(
      root +
        '.querySelector("[part~=theme-selected]").getAttribute("aria-label")',
    ),
    "Dark",
  );
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until("!" + root + '?.querySelector("dialog")');
  await view.evaluate(root + '.querySelector("button").click()');
  await until(
    root +
      '?.querySelector("[part~=theme-selected]")?.getAttribute("aria-label") === "Dark"',
  );
  assert.equal(
    await view.evaluate(
      root + '.querySelector("slot").assignedElements()[0].textContent',
    ),
    "OK",
  );
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until("!" + root + '?.querySelector("dialog")');
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(
    await view.evaluate('document.querySelector("#integration-code").value'),
    '<script src="/corsage.js" defer></script>',
  );
  assert.equal(
    await view.evaluate('document.querySelector("#integration-code").readOnly'),
    true,
  );
  await view.evaluate(`(() => {
    const select = document.querySelector("#style-preset");
    select.value = "sakura";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  assert.equal(
    await view.evaluate('document.querySelector("#integration-code").value.includes("#fff7fa")'),
    true,
  );
  assert.equal(
    await view.evaluate('document.querySelector("#preview").contentDocument.querySelector("#preview-custom-css").textContent.includes("#30232b")'),
    true,
  );
  await view.evaluate(`(() => {
    const input = document.querySelector("#preview-css");
    input.value = "#corsage-js { --corsage-border-radius: 24px; --corsage-background: light-dark(#fff, #202020); } @layer base { #corsage-js::part(label) { font-size: 12px; } }";
    // code-input forwards input listeners to its underlying textarea.
    const textarea = input.querySelector("textarea") ?? input;
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    const select = document.querySelector("#style-preset");
    if (select.value !== "custom") throw new Error("Custom CSS was not recorded");
    for (const id of ["lavender", "default", "custom"]) {
      select.value = id;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    document.querySelector("#apply-css").click();
  })()`);
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes("--corsage-border-radius: 24px;")',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview-custom-css") === null',
    ),
    true,
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  assert.equal(
    await view.evaluate(`(() => {
    const doc = document.querySelector("#preview").contentDocument;
    const root = doc.querySelector("#corsage-js").shadowRoot;
    const dialog = root.querySelector("dialog");
    doc.documentElement.style.colorScheme = "light";
    const light = doc.defaultView.getComputedStyle(dialog).backgroundColor;
    doc.documentElement.style.colorScheme = "dark";
    const dark = doc.defaultView.getComputedStyle(dialog).backgroundColor;
    doc.documentElement.style.removeProperty("color-scheme");
    return light === "rgb(255, 255, 255)" && dark === "rgb(32, 32, 32)" &&
      doc.defaultView.getComputedStyle(dialog).borderTopLeftRadius === "24px" &&
      doc.defaultView.getComputedStyle(root.querySelector("[part~=label]")).fontSize === "12px";
  })()`),
    true,
  );
  await view.evaluate('document.querySelector("#reset-customizer").click()');
  assert.equal(await view.evaluate('document.querySelector("#style-preset").value'), "default");
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#preview-custom-css") === null',
    ),
    true,
  );
  assert.equal(
    await view.evaluate('document.querySelector("#integration-code").value'),
    '<script src="/corsage.js" defer></script>',
  );
  await view.evaluate(`(() => {
    const placement = document.querySelector("#placement");
    placement.value = "top-left";
    placement.dispatchEvent(new Event("change", { bubbles: true }));
    const theme = document.querySelector("#theme-mode");
    theme.value = "color-scheme";
    theme.dispatchEvent(new Event("change", { bubbles: true }));
    document.querySelector("#use-items").click();
    for (const check of document.querySelectorAll("#item-options input")) {
      check.checked = ["copy", "language", "color-mode"].includes(check.dataset.item);
    }
    document.querySelector('#item-options input[data-item=copy]').dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.getAttribute("data-corsage-js-position") === "top-left"',
  );
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(
    await view.evaluate(
      'Boolean(document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("dialog")?.open)',
    ),
    false,
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-placement="top-left"\')',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-theme-color-mode="color-scheme"\')',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-include="color-mode language copy"\')',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      `document.querySelector('#item-options button[data-move="1"]') === null`,
    ),
    true,
  );
  await view.evaluate(
    `document.querySelector("#item-options input[data-item=language]").closest(".item-row").querySelector('button[data-move="-1"]').click()`,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-include="language color-mode copy"\')',
    ),
    true,
  );
  await until(
    'new URL(document.querySelector("#preview").contentDocument.URL).searchParams.get("include") === "language color-mode copy" && !document.querySelector("#open-preview").disabled',
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("[part~=theme-option]") !== null && Boolean(document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("[part~=theme-option]"))',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("[part~=icon-feed]") === null',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("[part~=icon-copy]") !== null',
    ),
    true,
  );
  await view.evaluate(`(() => {
    for (const check of document.querySelectorAll("#item-options input")) check.checked = false;
    document.querySelector('#item-options input[data-item=copy]').dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await until(
    'new URL(document.querySelector("#preview").contentDocument.URL).searchParams.get("include") === "" && !document.querySelector("#open-preview").disabled',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-include=""\')',
    ),
    true,
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelectorAll("[part~=item]").length',
    ),
    0,
  );
  await view.evaluate('document.querySelector("#reset-integration").click()');
  assert.equal(
    await view.evaluate('document.querySelector("#use-items").checked'),
    false,
  );
  assert.equal(
    await view.evaluate(
      '[...document.querySelectorAll("#item-options input")].every(check => check.checked)',
    ),
    true,
  );
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.getAttribute("data-corsage-js-position") === "bottom-right"',
  );
  assert.equal(
    await view.evaluate('document.querySelector("#integration-code").value'),
    '<script src="/corsage.js" defer></script>',
  );
  // The custom item follows its selected group in the editor, generated HTML and preview.
  await view.evaluate(`(() => {
    document.querySelector("#custom-item").click();
    document.querySelector("#use-items").click();
    const slot = document.querySelector("#custom-slot");
    slot.value = "settings";
    slot.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  assert.equal(await view.evaluate('document.querySelector("#item-options input[data-item=help]").closest("[role=group]") === document.querySelector("#item-options input[data-item=color-mode]").closest("[role=group]")'), true);
  await view.evaluate('document.querySelector("#item-options input[data-item=help]").closest(".item-row").querySelector("button").click()');
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-item="help" slot="settings"\') && document.querySelector("#integration-code").value.includes("color-mode help language")'), true);
  await until('new URL(document.querySelector("#preview").contentDocument.URL).searchParams.get("custom-slot") === "settings" && !document.querySelector("#open-preview").disabled');
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until('document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("[part~=settings] slot")?.assignedElements()[0]?.dataset.item === "help"');
  await view.evaluate('document.querySelector("#reset-integration").click()');
  assert.equal(await view.evaluate('document.querySelector("#custom-slot").value === "" && document.querySelector("#custom-slot-row").hidden && document.querySelector("#item-options input[data-item=help]").closest("[role=group]") === document.querySelector("#item-options input[data-item=contact]").closest("[role=group]")'), true);
  await view.evaluate(`(() => {
    const placement = document.querySelector("#placement");
    placement.value = "trigger";
    placement.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await until(
    'document.querySelector("#preview").contentDocument.querySelector(".site-menu") !== null',
  );
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-placement="trigger"\') && document.querySelector("#integration-code").value.includes(\'data-placement-target=".site-menu"\')',
    ),
    true,
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  await view.evaluate(`(() => {
    const input = document.querySelector("#preview-head");
    input.value = input.value.replace("CorsageJS preview", "Edited preview");
    document.querySelector("#apply-head").click();
  })()`);
  await until(
    'document.querySelector("#preview").contentDocument.title === "Edited preview"',
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  await view.evaluate(`(() => {
    document.querySelector("#preview-css").value = "#corsage-js { --corsage-border-radius: 24px; }";
    document.querySelector("#apply-css").click();
    const doc = document.querySelector("#preview").contentDocument;
    const select = doc.querySelector("#corsage-js").shadowRoot.querySelector('select[aria-label="Language"]');
    select.value = [...select.options].find(option => option.value.includes("lang=en")).value;
    select.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
  })()`);
  await until(
    'document.querySelector("#preview").contentDocument?.documentElement.lang === "en" && document.querySelector("#preview").contentDocument?.querySelector("#preview-custom-css")?.textContent.includes("--corsage-border-radius: 24px;")',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector(".site-menu") !== null',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#integration-code").value.includes(\'data-placement="trigger"\') && document.querySelector("#integration-code").value.includes(\'data-placement-target=".site-menu"\')',
    ),
    true,
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("[part~=close]").getAttribute("aria-label")',
    ),
    "Close",
  );
  await view.evaluate(`(() => {
    const doc = document.querySelector("#preview").contentDocument;
    const select = doc.querySelector("#corsage-js").shadowRoot.querySelector('select[aria-label="Language"]');
    select.value = [...select.options].find(option => option.value && !option.value.includes("lang=en")).value;
    select.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
  })()`);
  await until(
    'document.querySelector("#preview").contentDocument?.documentElement.lang === "ja" && document.querySelector("#preview").contentDocument?.querySelector("#preview-custom-css")?.textContent.includes("--corsage-border-radius: 24px;")',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.title',
    ),
    "Edited preview",
  );
  await view.navigate(new URL("/demo/en.html", server.url).href);
  await until('document.querySelector("#open-preview")?.disabled === false');
  assert.equal(await view.evaluate("document.documentElement.lang"), "en");
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.documentElement.lang',
    ),
    "en",
  );
  assert.equal(
    await view.evaluate('document.querySelector("#integration-code").value'),
    '<script src="/corsage.js" defer></script>',
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("[part~=close]").getAttribute("aria-label")',
    ),
    "Close",
  );
  await view.evaluate(`(() => {
    const input = document.querySelector("#preview-head");
    input.value = '<title>Metadata test</title><link rel="privacy-policy" href="https://example.com/privacy"><meta name="twitter:site" content="@example">';
    document.querySelector("#apply-head").click();
  })()`);
  await until(
    'document.querySelector("#preview").contentDocument.title === "Metadata test"',
  );
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(
    'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")?.shadowRoot?.querySelector("dialog")?.open === true',
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("[part~=icon-feed]") === null',
    ),
    true,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.querySelector("#corsage-js").shadowRoot.querySelector("[part~=icon-privacy]") !== null',
    ),
    true,
  );
  await view.evaluate(`(() => {
    document.querySelector("#preview-head").value = '<script>window.metadataExecuted = true</script>';
    document.querySelector("#apply-head").click();
  })()`);
  assert.equal(
    await view.evaluate(
      'document.querySelector("#preview").contentDocument.title',
    ),
    "Metadata test",
  );
  assert.equal(
    await view.evaluate(
      'Boolean(document.querySelector("#preview").contentWindow.metadataExecuted)',
    ),
    false,
  );
  assert.equal(
    await view.evaluate(
      'document.querySelector("#head-status").textContent.length > 0',
    ),
    true,
  );
  await view.evaluate('document.querySelector("#reset-head").click()');
  await until(
    'document.querySelector("#preview").contentDocument.title === "CorsageJS preview" && !document.querySelector("#open-preview").disabled',
  );
  await view.evaluate(`(() => {
    document.querySelector("#reset-integration").click();
    document.querySelector("#use-config").click();
    document.querySelector("#config-json").value = JSON.stringify({
      placement: "top-left", include: "copy contact", contact: "./contact"
    });
    document.querySelector("#apply-config").click();
  })()`);
  const sharedHost = 'document.querySelector("#preview").contentDocument.querySelector("#corsage-js")';
  await until(sharedHost + '?.getAttribute("data-corsage-js-position") === "top-left" && !document.querySelector("#open-preview").disabled');
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-config="#corsage-config"\')'), true);
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(sharedHost + '?.shadowRoot?.querySelector("[part~=item-contact]")?.href === new URL("./contact", document.querySelector("#preview").contentDocument.baseURI).href');
  await view.evaluate(`(() => {
    const placement = document.querySelector("#placement");
    placement.value = "bottom-right";
    placement.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await until(sharedHost + '?.getAttribute("data-corsage-js-position") === "bottom-right" && !document.querySelector("#open-preview").disabled');
  await view.evaluate('document.querySelector("#generate-config").click()');
  assert.equal(await view.evaluate('JSON.parse(document.querySelector("#config-json").value).placement'), "bottom-right");
  assert.equal(await view.evaluate('JSON.parse(document.querySelector("#config-json").value).contact'), "./contact");
  await view.evaluate(`(() => {
    document.querySelector("#config-json").value = "[]";
    document.querySelector("#apply-config").click();
  })()`);
  assert.equal(await view.evaluate('document.querySelector("#config-status").textContent.length > 0'), true);
  await view.evaluate(`(() => {
    const input = document.querySelector("#config-json");
    input.value = JSON.stringify({ include: "copy", contact: "</script>" });
    input.dispatchEvent(new Event("input", { bubbles: true }));
  })()`);
  await until('document.querySelector("#preview").contentDocument.querySelector("script#corsage-config") !== null && !document.querySelector("#open-preview").disabled');
  assert.equal(await view.evaluate('document.querySelector("#integration-code").value.includes(\'data-config="#corsage-config"\')'), true);
  assert.equal(await view.evaluate('!new URL(document.querySelector("#preview").src).searchParams.has("config-json")'), true);
  await until(`(() => {
    const template = document.createElement("template");
    template.innerHTML = document.querySelector("#integration-code").value;
    const node = template.content.querySelector("script#corsage-config");
    const previewNode = document.querySelector("#preview").contentDocument?.querySelector("script#corsage-config");
    return Boolean(node && previewNode && JSON.parse(node.textContent).contact === "</script>" &&
      JSON.parse(previewNode.textContent).contact === "</script>");
  })()`);
  await view.evaluate(`(() => {
    document.querySelector("#reset-integration").click();
    document.querySelector("#use-search").click();
  })()`);
  await until('new URL(document.querySelector("#preview").contentDocument.URL).searchParams.has("search") && !document.querySelector("#open-preview").disabled');
  assert.equal(await view.evaluate(`document.querySelector("#integration-code").value.includes('data-search="/?s={searchTerms}"')`), true);
  await view.evaluate('document.querySelector("#open-preview").click()');
  await until(sharedHost + '?.shadowRoot?.querySelector("[part~=item-search]") !== null && Boolean(' + sharedHost + '?.shadowRoot?.querySelector("[part~=item-search]"))');
  await view.evaluate(`(() => {
    const form = ${sharedHost}.shadowRoot.querySelector("[part~=item-search]");
    form.querySelector("input").value = "preview";
    form.requestSubmit();
  })()`);
  assert.equal(await view.evaluate('document.querySelector("#preview-status").textContent.includes("Search navigation is disabled in preview.")'), true);
  await view.navigate(new URL("/demo/preview.html?config", server.url).href);
  await until(root + '?.querySelector("button") !== null && Boolean(' + root + ")");
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.endsWith("/demo/config.json"))'), true);
  assert.equal(await view.evaluate('document.querySelector("#corsage-js").getAttribute("data-corsage-js-position")'), "top-left");
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/ui.js") || e.name.endsWith("/modules/metadata.js"))'), false);
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  await until(root + '?.querySelector("[part~=item-contact]")?.tagName === "A" && ' + root + '?.querySelectorAll("[part~=item-social]").length === 2 && !' + root + '?.querySelector("[part~=deferred]")');
  assert.equal(await view.evaluate(root + '.querySelector("[part~=item-terms]") === null'), true);
  assert.equal(await view.evaluate(root + '.querySelector("[part~=item-search]")?.tagName'), "FORM");
  assert.equal(await view.evaluate(root + '.querySelector("[part~=item-x]") === null'), true);
  assert.equal(await view.evaluate(root + '.querySelector("[part~=item-contact]").href'), new URL("/demo/preview.html#contact", server.url).href);
  await view.evaluate(root + '.querySelector("dialog").close()');
  await until("!" + root + '?.querySelector("dialog")');
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelectorAll("[part~=item-social]").length === 2');
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").filter(e => e.name.endsWith("/demo/config.json")).length'), 1);
  await view.navigate(new URL("/demo/preview.html?config&include=copy&placement=bottom-left", server.url).href);
  await until(root + '?.querySelector("button") !== null && Boolean(' + root + ")");
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate('document.querySelector("#corsage-js").getAttribute("data-corsage-js-position")'), "bottom-left");
  assert.equal(await view.evaluate(root + '.querySelectorAll("[part~=item]").length'), 1);
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").some(e => e.name.endsWith("/modules/metadata.js"))'), false);
  await view.navigate(new URL("/demo/privacy.html", server.url).href);
  await view.evaluate(`(() => {
    for (const placement of ["top-left", "bottom-left"]) {
      const script = document.createElement("script");
      script.src = "../dist/corsage.js";
      script.dataset.config = "./config.json";
      script.dataset.placement = placement;
      document.head.append(script);
    }
  })()`);
  await until(root + '?.querySelector("button") != null');
  assert.equal(await view.evaluate('document.querySelectorAll("#corsage-js").length'), 1);
  assert.equal(await view.evaluate('performance.getEntriesByType("resource").filter(e => e.name.endsWith("/demo/config.json")).length'), 1);
  const searchPreview = new URL("/demo/preview.html", server.url);
  searchPreview.searchParams.set("search", "./privacy.html?q={searchTerms}&lang=ja");
  searchPreview.searchParams.set("include", "privacy terms search");
  await view.navigate(searchPreview.href);
  await until(root + '?.querySelector("button") != null');
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("dialog")?.open === true');
  assert.equal(await view.evaluate(root + '.querySelector("dialog .dialog-content > [role=group]:not([hidden])").matches("[part~=search]") && !!' + root + '.querySelector("[part~=search] form[part~=item-search]")'), true);
  await view.evaluate(`(() => {
    const form = ${root}.querySelector("[part~=item-search]");
    form.querySelector("input").value = "   ";
    form.requestSubmit();
  })()`);
  assert.equal(await view.evaluate("location.href"), searchPreview.href);
  await view.evaluate(`(() => {
    const form = ${root}.querySelector("[part~=item-search]");
    form.querySelector("input").value = " 花 & # ";
    form.querySelector("button").click();
  })()`);
  await until('location.pathname === "/demo/privacy.html"');
  assert.equal(await view.evaluate('new URL(location.href).searchParams.get("q")'), "花 & #");
  assert.equal(await view.evaluate('new URL(location.href).searchParams.get("lang")'), "ja");
  // Direct placement reuses the same theme controller across independent hosts.
  await view.navigate(new URL("/demo/inline.html", server.url).href);
  await view.evaluate(`new Promise((resolve,reject) => {
    const frame = document.createElement("iframe");
    frame.id = "combined-test";
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write('<!doctype html><html lang="en"><body><div id="preferences" data-corsage="copy language color-mode search"></div><div id="appearance" data-corsage="color-mode"></div></body></html>');
    doc.close();
    const script = doc.createElement("script");
    script.src = new URL("/dist/corsage.js", location.href).href;
    script.dataset.themeColorMode = "attribute:data-theme";
    script.dataset.search = "/search?q={searchTerms}";
    script.onload = resolve;
    script.onerror = reject;
    doc.head.append(script);
  })`);
  const combined = 'document.querySelector("#combined-test").contentDocument';
  const combinedRoot = combined + '.querySelector("#corsage-js")?.shadowRoot';
  const combinedPrimary = combined + '.querySelector("#preferences corsage-direct")?.shadowRoot';
  await until(combinedPrimary + '?.querySelector("[part~=theme-selected]") != null');
  await until(combinedRoot + '?.querySelector("button") != null');
  assert.deepEqual(await view.evaluate('[...(' + combinedPrimary + ').querySelectorAll("[part~=direct] > [role=group]:not([hidden])")].map(group => [...group.part].find(part => ["search", "settings", "actions"].includes(part)))'), ["search", "settings", "actions"]);
  await view.evaluate(combinedPrimary + '.querySelector("button[aria-label=Dark]").click()');
  await view.evaluate(combinedRoot + '.querySelector("button").click()');
  await until(combinedRoot + '?.querySelector("[part~=theme-selected]")?.getAttribute("aria-label") === "Dark"');
  await view.evaluate(combinedRoot + '.querySelector("button[aria-label=Light]").click()');
  assert.equal(await view.evaluate(combinedPrimary + '.querySelector("[part~=theme-selected]")?.getAttribute("aria-label")'), "Light");
  await view.evaluate('document.querySelector("#combined-test").remove()');
  const directRoot = (id) => `document.querySelector("#${id} corsage-direct")?.shadowRoot`;
  const primary = directRoot("preferences"), secondary = directRoot("appearance");
  const selected = (host) => host + '.querySelector("[part~=theme-selected]")?.getAttribute("aria-label")';
  await until("Boolean(" + primary + '?.querySelector("[part~=theme-selected]") && ' + secondary + '?.querySelector("[part~=theme-selected]"))');
  assert.equal(await view.evaluate(directRoot("share") + '.querySelectorAll("[part~=item-copy]").length'), 1);
  assert.equal(await view.evaluate(directRoot("search") + '.querySelector("[part~=item-search]").tagName'), "FORM");
  await until(directRoot("follow") + '?.querySelector("[part~=item-github]") != null');
  assert.equal(await view.evaluate('document.querySelectorAll("#corsage-js").length'), 0);
  await view.evaluate(primary + '.querySelector("button[aria-label=Dark]").click()');
  assert.equal(await view.evaluate(selected(secondary)), "Dark");
  await view.evaluate(`(() => {
    const style = document.createElement("style");
    style.id = "hide-label-test";
    style.textContent = "corsage-direct::part(label) { display: none; }";
    document.head.append(style);
  })()`);
  assert.equal(await view.evaluate(`[...(${primary}).querySelectorAll('[part~="label"]')].length > 0 && [...(${primary}).querySelectorAll('[part~="label"]')].every(label => getComputedStyle(label).display === "none") && Boolean((${primary}).querySelector('button[aria-label="Dark"]'))`), true);
  await view.evaluate('document.querySelector("#hide-label-test").remove()');
  const inheritedScheme = (scheme) => view.evaluate(`(() => {
    const hosts = document.querySelectorAll("corsage-js, corsage-direct");
    return [...hosts].every(host =>
      !host.style.colorScheme && getComputedStyle(host).colorScheme === "${scheme}"
    );
  })()`);
  assert.equal(await inheritedScheme("dark"), true);
  await view.evaluate('document.documentElement.style.colorScheme = "light"');
  assert.equal(await inheritedScheme("light"), true);
  await view.evaluate('document.documentElement.style.removeProperty("color-scheme")');
  assert.equal(await inheritedScheme("dark"), true);
  await view.evaluate(secondary + '.querySelector("button[aria-label=Light]").click()');
  assert.equal(await view.evaluate(selected(primary)), "Light");
  await view.evaluate(`(() => {
    const host = document.querySelector("#appearance corsage-direct");
    host.remove();
    ${primary}.querySelector("button[aria-label=Auto]").click();
    document.querySelector("#appearance").append(host);
  })()`);
  await until(selected(secondary) + ' === "Auto"');
  assert.equal(await view.evaluate(`(() => {
    const host = document.querySelector("#share corsage-direct");
    const content = host.shadowRoot.querySelector("[part~=direct]");
    const style = getComputedStyle(content);
    return style.borderTopWidth === "0px" && style.boxShadow === "none" &&
      getComputedStyle(host.shadowRoot.querySelector(".visually-hidden")).position === "absolute";
  })()`), true);

  // A direct-only installation ignores menu include/custom, preserves existing HTML,
  // and does not create empty regions or attach controls inside interactive elements.
  await view.evaluate(`new Promise((resolve,reject) => {
    const frame = document.createElement("iframe");
    frame.id = "direct-test";
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write('<!doctype html><html lang="en"><head><link rel="canonical" href="https://example.com/"></head><body><div id="copy" data-corsage="copy copy"><span>Keep</span></div><div id="empty" data-corsage="unknown"></div><div id="blank" data-corsage=""></div><div id="unavailable" data-corsage="language"></div><button id="invalid" data-corsage="copy">Keep</button><p id="paragraph" data-corsage="copy"></p><form><div id="nested-form" data-corsage="search"></div></form><div id="theme" data-corsage="color-mode" hidden></div></body></html>');
    doc.close();
    const script = doc.createElement("script");
    script.src = new URL("/dist/corsage.js", location.href).href;
    script.dataset.placement = "none";
    script.dataset.include = "";
    script.dataset.custom = "body";
    script.dataset.themeColorMode = "attribute:data-theme";
    script.onload = resolve;
    script.onerror = reject;
    doc.head.append(script);
  })`);
  const directDoc = 'document.querySelector("#direct-test").contentDocument';
  await until(directDoc + '.querySelector("#copy corsage-direct")?.shadowRoot?.querySelector("[part~=item-copy]") != null');
  await until(directDoc + '.querySelector("#theme corsage-direct")?.shadowRoot?.querySelector("[part~=theme-selected]") != null');
  assert.equal(await view.evaluate(`(() => {
    const doc = ${directDoc};
    return !doc.querySelector("#corsage-js, #empty corsage-direct, #blank corsage-direct, #invalid corsage-direct, #paragraph corsage-direct, #nested-form corsage-direct") &&
      !doc.defaultView.customElements.get("corsage-js") &&
      doc.querySelector("#copy > span").textContent === "Keep" &&
      doc.querySelector("#copy corsage-direct").shadowRoot.querySelectorAll("[part~=item-copy]").length === 1 &&
      doc.querySelector("#unavailable corsage-direct").hidden &&
      doc.querySelector("#theme").hidden;
  })()`), true);
  await view.evaluate(directDoc + '.querySelector("#theme").hidden = false');
  await view.evaluate(directDoc + '.querySelector("#theme corsage-direct").shadowRoot.querySelector("button[aria-label=Dark]").click()');
  assert.equal(await view.evaluate(directDoc + '.documentElement.dataset.theme'), "dark");
  // A missing module must preserve the site's content and offer recovery.
  await view.evaluate(`new Promise((resolve,reject) => {
    const frame = document.createElement("iframe");
    frame.id = "failure-test";
    document.body.append(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write('<!doctype html><html lang="en"><body><div data-corsage="copy"><span>Keep</span></div></body></html>');
    doc.close();
    const script = doc.createElement("script");
    script.src = new URL("/dist/failure/corsage.js", location.href).href;
    script.dataset.placement = "none";
    script.onload = resolve;
    script.onerror = reject;
    doc.head.append(script);
  })`);
  const failureDoc = 'document.querySelector("#failure-test").contentDocument';
  await until(failureDoc + '.querySelector("[role=status]")?.textContent.includes("Reload the page")');
  assert.equal(await view.evaluate(failureDoc + '.querySelector("[data-corsage] > span").textContent'), "Keep");
  await view.navigate(new URL("/demo/privacy.html", server.url).href);
  await view.evaluate(`(() => {
    document.documentElement.lang = "ja-JP";
    const config = document.createElement("script");
    config.type = "application/json";
    config.id = "locale-test";
    config.textContent = JSON.stringify({ labels: { copy: "Copy" }, locales: { ja: { labels: { copy: "コピー", copyUrl: "URLコピー", utilities: "便利機能" } } } });
    document.head.append(config);
    const region = document.createElement("div");
    region.dataset.corsage = "copy";
    document.body.append(region);
    const script = document.createElement("script");
    script.src = "../dist/corsage.js";
    script.dataset.config = "#locale-test";
    script.dataset.include = "copy";
    document.head.append(script);
  })()`);
  await until(root + '?.querySelector("button")?.getAttribute("aria-label") === "便利機能"');
  await until('document.querySelector("corsage-direct")?.shadowRoot?.querySelector("[part~=item-copy]")?.getAttribute("aria-label") === "URLコピー"');
  await view.evaluate(root + '.querySelector("button").click()');
  await until(root + '?.querySelector("[part~=item-copy]")?.getAttribute("aria-label") === "URLコピー"');
  assert.equal(await view.evaluate(root + '.querySelector("[part~=close]").getAttribute("aria-label")'), "Close");
  console.log("Browser smoke test passed");
} finally {
  view?.close();
  server.stop(true);
}
