import structureCSS from "./styles/trigger-structure.css";
import appearanceCSS from "./styles/trigger-appearance.css";
import { loadConfig, mergeSettings } from "./config.js";
import { groups, tokens } from "./discovery.js";
(() => {
  const script = document.currentScript;
  if (
    !script?.src ||
    !globalThis.customElements ||
    customElements.get("corsage-js") ||
    !globalThis.HTMLDialogElement?.prototype.showModal ||
    !globalThis.HTMLSlotElement?.prototype.assign ||
    !globalThis.CSSStyleSheet?.prototype.replaceSync ||
    !("adoptedStyleSheets" in document) ||
    !globalThis.CSS?.supports("selector(&)") ||
    !CSS.supports("color", "color-mix(in srgb, black, white)")
  )
    return;
  const initialized = Symbol.for("corsage-js:initialized");
  const attributes = { ...script.dataset };
  let settings;
  const textLabel = (key, fallback) => settings?.labels?.[key] ?? fallback;
  const base = new URL("modules/", script.src);
  const pending = new Map();
  function load(name) {
    if (!pending.has(name)) {
      const promise = import(new URL(name + ".js", base).href);
      pending.set(name, promise);
      promise.catch(() => {
        if (pending.get(name) === promise) pending.delete(name);
      });
    }
    return pending.get(name);
  }
  function warmUI() {
    // load() already handles rejected imports and clears the cache.
    void load("ui");
  }
  function bounded(promise) {
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Corsage load timeout")),
          10000,
        );
      }),
    ]).finally(() => clearTimeout(timer));
  }
  let theme, sheet;
  class Corsage extends HTMLElement {
    #trigger;
    #status;
    #sequence = 0;
    #busy = false;
    #dialog;
    #origin;
    #external;
    #previousBusy;
    constructor() {
      super();
      const root = this.attachShadow({
        mode: "open",
        slotAssignment: "manual",
      });
      root.adoptedStyleSheets = [sheet];
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("part", "trigger");
      button.setAttribute("aria-label", textLabel("utilities", "Utilities"));
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("part", "icon icon-trigger");
      for (const x of [5, 12, 19]) {
        const dot = document.createElementNS(svg.namespaceURI, "circle");
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", "12");
        dot.setAttribute("r", "1.8");
        dot.setAttribute("fill", "currentColor");
        svg.append(dot);
      }
      button.append(svg);
      const status = document.createElement("span");
      status.setAttribute("role", "status");
      status.setAttribute("data-trigger-status", "");
      status.setAttribute("part", "trigger-status");
      this.#trigger = button;
      this.#status = status;
      root.append(button, status);
      this.#bindTrigger(button);
    }
    #bindTrigger(button, signal) {
      button.setAttribute("aria-haspopup", "dialog");
      for (const event of ["pointerenter", "focus", "pointerdown"])
        button.addEventListener(event, warmUI, { signal });
      button.addEventListener(
        "click",
        (event) => {
          if (button !== this.#trigger) {
            if (event.defaultPrevented) return;
            event.preventDefault();
          }
          this.#open(button);
        },
        { signal },
      );
      button.addEventListener(
        "keydown",
        (event) => this.#cancel(event, button),
        { signal },
      );
    }
    bindTriggers(buttons) {
      this.#trigger.hidden = true;
      this.setAttribute("data-corsage-js-external", "");
      this.#external = new AbortController();
      for (const button of buttons)
        this.#bindTrigger(button, this.#external.signal);
    }
    #setBusy(button) {
      this.#previousBusy = button.getAttribute("aria-busy");
      button.setAttribute("aria-busy", "true");
      if (button === this.#trigger)
        button.part.add("trigger-busy");
    }
    #clearBusy() {
      const button = this.#origin;
      if (!button || !this.#busy) return;
      if (this.#previousBusy === null) button.removeAttribute("aria-busy");
      else button.setAttribute("aria-busy", this.#previousBusy);
      if (button === this.#trigger)
        button.part.remove("trigger-busy");
      this.#busy = false;
    }
    #disposeDialog() {
      const dialog = this.#dialog;
      this.#dialog = undefined;
      if (dialog?.open) dialog.close();
      dialog?.remove();
    }
    #cancel(event, button) {
      if (event.key !== "Escape" || !this.#busy || button !== this.#origin)
        return;
      this.#sequence++;
      this.#clearBusy();
      this.#status.textContent = "";
    }
    async #open(button) {
      const status = this.#status;
      if (this.#busy || this.#dialog?.open) return;
      const id = ++this.#sequence;
      this.#origin = button;
      this.#busy = true;
      this.#setBusy(button);
      status.classList.add("visually-hidden");
      status.textContent = textLabel("loading", "Loading…");
      try {
        const module = await bounded(load("ui"));
        if (!this.isConnected || !button.isConnected || id !== this.#sequence)
          return;
        const options = settings;
        const dialog = module.createUI(
          this,
          options,
          theme,
          () => bounded(load("metadata")),
        );
        if (!this.isConnected || id !== this.#sequence) {
          dialog.remove();
          return;
        }
        this.#disposeDialog();
        this.#dialog = dialog;
        this.shadowRoot.append(dialog);
        dialog.addEventListener(
          "close",
          async () => {
            if (this.#dialog !== dialog) return;
            if (this.isConnected && button.isConnected) button.focus?.();
            // Keep the closed dialog in the DOM until its native exit transition ends.
            const transitions = dialog.getAnimations({ subtree: true }).filter(
              (animation) =>
                ["opacity", "display", "overlay"].includes(animation.transitionProperty) &&
                animation.effect?.target === dialog,
            );
            await Promise.allSettled(transitions.map((animation) => animation.finished));
            if (this.#dialog === dialog) this.#disposeDialog();
          },
          { once: true },
        );
        dialog.showModal();
        module.populateDeferred(dialog);
        status.textContent = "";
      } catch {
        if (id === this.#sequence) {
          this.#disposeDialog();
          status.classList.remove("visually-hidden");
          status.textContent = textLabel("loadError", "Could not load. Try again or reload.");
        }
      } finally {
        if (id === this.#sequence) {
          this.#clearBusy();
          if (!button.isConnected) status.textContent = "";
        }
      }
    }
    disconnectedCallback() {
      this.#sequence++;
      this.#clearBusy();
      this.#external?.abort();
      this.#status.textContent = "";
      this.#disposeDialog();
    }
  }
  function place() {
    if (customElements.get("corsage-js")) return;
    const directOnly = settings.placement === "none";
    if (!directOnly && document.getElementById("corsage-js")) {
      console.warn("CorsageJS: ID corsage-js is already in use");
      return;
    }
    let target = document.body;
    let buttons, position, customNodes;
    if (settings.placement === "trigger") {
      try {
        buttons = [...document.querySelectorAll(settings["placement-target"] || "")].filter(
          (node) => node instanceof HTMLElement || node instanceof SVGElement,
        );
      } catch {}
      if (!buttons?.length) {
        console.warn("CorsageJS: trigger placement requires a valid data-placement-target");
        return;
      }
    } else if (settings.placement === "inline") {
      try {
        target = document.querySelector(settings["placement-target"] || "");
      } catch {
        target = null;
      }
      if (
        !(target instanceof HTMLElement) ||
        document.head.contains(target) ||
        target === document.documentElement
      ) {
        console.warn("CorsageJS: inline placement requires a valid data-placement-target");
        return;
      }
    } else if (!directOnly) {
      position = [
        "bottom-right",
        "bottom-left",
        "top-right",
        "top-left",
      ].includes(settings.placement)
        ? settings.placement
        : "bottom-right";
    }
    let source;
    if (!directOnly && settings.custom !== undefined) {
      try {
        source = document.querySelector(settings.custom);
      } catch {}
      if (
        source?.contains(target) ||
        buttons?.some((button) => source?.contains(button))
      ) {
        console.warn("CorsageJS: data-custom conflicts with placement");
        return;
      }
      if (!(source instanceof HTMLElement) || !source.hidden) {
        console.warn(
          "CorsageJS: invalid data-custom (use a separate hidden container)",
        );
        source = undefined;
      } else {
        customNodes = [...source.children].filter(
          (node) =>
            node instanceof HTMLElement &&
            !["script", "style", "template", "link"].includes(node.localName),
        );
      }
    }
    let regions;
    if (!customElements.get("corsage-direct")) {
      for (const region of document.body.querySelectorAll("[data-corsage]")) {
        if (
          !region.matches("div, section, article, header, footer, aside, nav, main, li, td, th, figure, figcaption") ||
          region.closest("a, button, label, select, textarea, form, [contenteditable]:not([contenteditable=false])") ||
          source?.contains(region) ||
          buttons?.some((button) => button.contains(region))
        ) continue;
        const ids = tokens(region.dataset.corsage).filter((id) => Object.hasOwn(groups, id));
        if (ids.length) (regions ??= new Map()).set(region, ids);
      }
    } else if (document.body.querySelector("[data-corsage]")) {
      console.warn("CorsageJS: custom element corsage-direct is already in use");
    }
    const themeSelected =
      (!directOnly &&
        (settings.include === undefined || tokens(settings.include).includes("color-mode")) &&
        !customNodes?.some((node) => node.getAttribute("data-item")?.trim() === "color-mode")) ||
      (regions && [...regions.values()].some((ids) => ids.includes("color-mode")));
    const themeValid =
      themeSelected &&
      /^(?:color-scheme|attribute:data-[a-z][a-z0-9-]*|class:[a-zA-Z_][\w-]*)$/.test(
        settings["theme-color-mode"] || "",
      );
    theme = themeValid
      ? bounded(load("theme"))
          .then((m) => m.createTheme(settings["theme-color-mode"], !!regions))
          .catch((error) => {
            console.warn("CorsageJS: appearance could not load", error);
            return null;
          })
      : null;
    document[initialized] = true;
    if (!directOnly) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(structureCSS + "\n" + appearanceCSS);
      customElements.define("corsage-js", Corsage);
      const element = document.createElement("corsage-js");
      element.id = "corsage-js";
      if (position) element.setAttribute("data-corsage-js-position", position);
      if (customNodes) element.append(...customNodes);
      if (buttons) element.bindTriggers(buttons);
      target.append(element);
    }
    if (regions) {
      void bounded(load("ui")).then((module) => {
        module.mountDirect(regions, settings, theme, () => bounded(load("metadata")));
        regions.clear();
      }).catch((error) => {
        console.warn("CorsageJS: direct placement could not load", error);
        for (const region of regions.keys()) {
          if (!region.isConnected) continue;
          const status = document.createElement("span");
          status.setAttribute("role", "status");
          status.textContent = textLabel("directLoadError", "Could not load. Reload the page.");
          region.append(status);
        }
        regions.clear();
      });
    }
  }
  async function initialize() {
    const lock = Symbol.for("corsage-js:initializing");
    if (customElements.get("corsage-js") || document[initialized] || document[lock]) return;
    document[lock] = true;
    try {
      const config = attributes.config
        ? await loadConfig(attributes.config, document.baseURI, document)
        : null;
      settings = mergeSettings(attributes, config, document.baseURI, document.documentElement.lang);
      place();
    } finally {
      delete document[lock];
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else void initialize();
})();
