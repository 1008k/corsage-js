const params = new URLSearchParams(location.search);
const placement = params.get("placement");
const theme = params.get("theme");
const script = document.createElement("script");
script.src = "../dist/corsage.js";
if (["attribute:data-theme", "class:dark", "color-scheme"].includes(theme)) {
  script.dataset.theme = theme;
  if (theme === "class:dark") document.documentElement.classList.add("preview-class");
}
if (["top-left", "top-right", "bottom-left"].includes(placement)) {
  script.dataset.position = placement;
} else if (placement === "target") {
  script.dataset.target = "#site-header";
} else if (placement === "trigger") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "site-menu";
  button.textContent = "サイトメニュー";
  document.querySelector("#site-header").append(button);
  script.dataset.trigger = ".site-menu";
} else if (placement === "element") {
  const host = document.createElement("web-corsage");
  if (params.has("custom")) {
    const link = document.createElement("a");
    link.dataset.item = "help";
    link.href = "#help";
    link.textContent = "独自項目";
    host.append(link);
  }
  document.querySelector("#site-header").append(host);
}
for (const key of ["items", "exclude"]) {
  if (params.has(key)) script.dataset[key] = params.get(key);
}
// Keep the preview on its sample page rather than navigating away from the editor.
document.addEventListener("click", (event) => {
  const link = event.composedPath().find(node => node instanceof HTMLAnchorElement);
  if (link) event.preventDefault();
}, true);
document.head.append(script);
