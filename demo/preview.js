const params = new URLSearchParams(location.search);
const en = params.get("lang") === "en";
if (en) {
  document.documentElement.lang = "en";
  const alternate = document.querySelector('link[hreflang="en"]');
  alternate.hreflang = "ja";
  document.querySelector("#preview-instruction").textContent =
    "Open using the menu button.";
  document.querySelector("#sample-social").textContent =
    "Social links are examples for testing, not endorsements or affiliations.";
  document.querySelector("#help").textContent =
    "Example custom item destination.";
  document.querySelector("#contact").textContent = "Example contact page.";
  document.querySelector("#terms").textContent = "Example terms of service.";
}
const alternateURL = new URL(location.href);
if (en) alternateURL.searchParams.delete("lang");
else alternateURL.searchParams.set("lang", "en");
document.querySelector("link[hreflang]").href = alternateURL.href;
let shared = {};
const script = document.createElement("script");
if (params.has("config")) script.dataset.config = "./config.json";
if (params.has("config-revision")) {
  const snapshot = window.frameElement?.corsageConfig;
  if (snapshot?.revision === params.get("config-revision")) {
    shared = JSON.parse(snapshot.text);
    // Simulate file settings with the same inline reader, retaining the file's narrower authority and URL base.
    if (snapshot.source !== "#corsage-config") {
      for (const key of ["placement-target", "custom", "theme-color-mode"]) delete shared[key];
      if (["inline", "trigger"].includes(shared.placement)) delete shared.placement;
      let published;
      try { published = new URL(snapshot.source, document.baseURI); } catch {}
      if (!published || !["http:", "https:"].includes(published.protocol) || published.username || published.password || snapshot.source.startsWith("#")) shared = {};
      else {
        const absolute = (value) => {
          if (typeof value !== "string" || !value.trim()) return value;
          try { return new URL(value, published).href; } catch { return value; }
        };
        for (const key of ["contact", "privacy", "terms"]) {
          if (Object.hasOwn(shared, key)) shared[key] = absolute(shared[key]);
        }
        if (Object.hasOwn(shared, "search")) {
          const value = shared.search;
          const resolved = absolute(value);
          shared.search = typeof value === "string" && typeof resolved === "string" &&
            value.split("{searchTerms}").length === resolved.split("{searchTerms}").length
            ? resolved : null;
        }
        if (Array.isArray(shared.social)) shared.social = shared.social.map(absolute);
      }
    }
    const node = document.createElement("script");
    node.type = "application/json";
    node.id = "corsage-config";
    node.textContent = JSON.stringify(shared);
    document.head.append(node);
    script.dataset.config = "#corsage-config";
  }
}
const placement = params.get("placement") ?? shared.placement;
const theme = params.get("theme-color-mode") ?? shared["theme-color-mode"];
script.src = "../dist/corsage.js";
if (["attribute:data-theme", "class:dark", "color-scheme"].includes(theme)) {
  if (params.has("theme-color-mode")) script.dataset.themeColorMode = theme;
  if (theme === "class:dark")
    document.documentElement.classList.add("preview-class");
}
if (params.has("theme-color-mode") && theme === "") script.dataset.themeColorMode = "";
if (["top-left", "top-right", "bottom-left", "bottom-right"].includes(placement)) {
  if (params.has("placement")) script.dataset.placement = placement;
} else if (placement === "inline") {
  if (params.has("placement")) {
    script.dataset.placement = "inline";
    script.dataset.placementTarget = "#site-header";
  }
} else if (placement === "trigger") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "site-menu";
  button.textContent = en ? "Site menu" : "サイトメニュー";
  document.querySelector("#site-header").append(button);
  if (params.has("placement")) {
    script.dataset.placement = "trigger";
    script.dataset.placementTarget = ".site-menu";
  }
}
if (params.has("custom") || shared.custom === "#site-utilities") {
  const source = document.createElement("div");
  source.id = "site-utilities";
  source.hidden = true;
  const link = document.createElement("a");
  link.dataset.item = "help";
  link.href = "#help";
  link.textContent = en ? "Custom item" : "独自項目";
  source.append(link);
  document.body.append(source);
  if (params.has("custom")) script.dataset.custom = "#site-utilities";
}
if (params.has("search")) script.dataset.search = params.get("search");
if (params.has("include")) script.dataset.include = params.get("include");
// Keep the preview on its sample page rather than navigating away from the editor.
document.addEventListener(
  "click",
  (event) => {
    const link = event
      .composedPath()
      .find((node) => node instanceof HTMLAnchorElement);
    if (link) event.preventDefault();
  },
  true,
);
document.head.append(script);
