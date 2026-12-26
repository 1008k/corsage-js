const params = new URLSearchParams(location.search);
const version = params.get("version") || "local";
const placement = params.get("placement") || "trigger";
const log = document.querySelector("#log");
const placements = ["trigger", "inline", "bottom-right", "bottom-left", "top-right", "top-left"];

if ((version !== "local" && !/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) || !placements.includes(placement)) {
  log.textContent = "Invalid version or placement.";
} else {
  const source = version === "local"
    ? new URL("../dist/corsage.js", location.href).href
    : "https://cdn.jsdelivr.net/gh/1008k/corsage-js@" + (version.startsWith("v") ? version : "v" + version) + "/dist/corsage.js";
  const original = HTMLDialogElement.prototype.showModal;
  let count = 0;
  HTMLDialogElement.prototype.showModal = function (...args) {
    const before = scrollY;
    const result = original.apply(this, args);
    const after = scrollY;
    const run = ++count;
    const report = (later) => {
      if (run === count) {
        log.textContent = "Open " + run + ": " + before.toFixed(2) + " → " + after.toFixed(2) + " (Δ " + (after - before).toFixed(2) + " px) / 300 ms: " + later;
      }
    };
    report("…");
    setTimeout(() => report(scrollY.toFixed(2)), 300);
    return result;
  };
  const script = document.createElement("script");
  script.src = source;
  script.dataset.placement = placement;
  script.dataset.search = "/?s={searchTerms}";
  if (placement === "trigger") {
    document.querySelector("#external").hidden = false;
    script.dataset.placementTarget = "#external";
  } else if (placement === "inline") {
    script.dataset.placementTarget = "#inline";
  }
  script.onload = () => { log.textContent = "Loaded " + version + " / " + placement; };
  script.onerror = () => { log.textContent = "Failed to load " + source; };
  document.head.append(script);
}
