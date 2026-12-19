const modes = ["light", "dark", "auto"];
export function createTheme(implementation, hasDirect = false) {
  const html = document.documentElement;
  const [kind, key] = implementation.split(":");
  const media =
    kind === "class" ? matchMedia("(prefers-color-scheme: dark)") : null;
  const sync = (host) => {
    host.style.colorScheme = mode === "auto" ? "light dark" : mode;
    const target = host.localName === "corsage-direct"
      ? host.shadowRoot?.querySelector('[part~="direct"]')
      : host;
    target?.dispatchEvent(new Event("corsage-js-theme-change"));
  };
  const paint = () => {
    const host = document.getElementById("corsage-js");
    if (host?.localName === "corsage-js") sync(host);
    if (!hasDirect) return;
    for (const direct of document.querySelectorAll("corsage-direct")) {
      if (direct.shadowRoot?.querySelector('[part~="direct"]')) sync(direct);
    }
  };
  let mode;
  if (kind === "attribute") {
    mode = html.getAttribute(key) ?? "auto";
    if (!modes.includes(mode)) return null;
  } else if (kind === "class")
    mode = html.classList.contains(key) ? "dark" : "light";
  else if (kind === "color-scheme")
    mode = ["light", "dark"].includes(html.style.colorScheme)
      ? html.style.colorScheme
      : "auto";
  else return null;
  const applyClass = () =>
    html.classList.toggle(
      key,
      mode === "dark" || (mode === "auto" && media.matches),
    );
  function apply(next) {
    mode = next;
    if (kind === "attribute") {
      if (mode === "auto") html.removeAttribute(key);
      else html.setAttribute(key, mode);
    } else if (kind === "class") {
      media.removeEventListener("change", applyClass);
      applyClass();
      if (mode === "auto") media.addEventListener("change", applyClass);
    } else html.style.colorScheme = mode === "auto" ? "light dark" : mode;
    paint();
  }
  try {
    const saved = JSON.parse(localStorage.getItem("corsage-js:theme"));
    if (saved?.implementation === implementation && modes.includes(saved.mode))
      apply(saved.mode);
  } catch {}
  return {
    get mode() {
      return mode;
    },
    sync,
    set(next) {
      if (!modes.includes(next)) return;
      apply(next);
      try {
        localStorage.setItem(
          "corsage-js:theme",
          JSON.stringify({ implementation, mode }),
        );
      } catch {}
    },
  };
}
