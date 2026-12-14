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
if (params.has("config-json")) {
  try {
    shared = JSON.parse(params.get("config-json"));
    if (!shared || typeof shared !== "object" || Array.isArray(shared)) shared = {};
  } catch {}
}
const placement = params.get("placement") ?? shared.placement;
const theme = params.get("theme-color-mode") ?? shared["theme-color-mode"];
const script = document.createElement("script");
if (params.has("config")) script.dataset.config = "./config.json";
if (params.has("config-json")) {
  const url = new URL("./config.json", location.href);
  let published = url;
  try {
    const candidate = new URL(params.get("config-url") || "/corsage.json", location.href);
    if (["http:", "https:"].includes(candidate.protocol)) published = candidate;
  } catch {}
  const absolute = (value) => {
    if (typeof value !== "string" || !value.trim()) return value;
    try { return new URL(value, published).href; } catch { return value; }
  };
  const data = { ...shared };
  for (const key of ["contact", "privacy", "terms"]) {
    if (Object.hasOwn(data, key)) data[key] = absolute(data[key]);
  }
  if (Array.isArray(data.social)) data.social = data.social.map(absolute);
  const fetch = window.fetch.bind(window);
  window.fetch = (input, options) =>
    String(input) === url.href
      ? Promise.resolve(new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } }))
      : fetch(input, options);
  script.dataset.config = url.href;
}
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
