import sheetCSS from "./styles/trigger-structure.css";
import defaultsCSS from "./styles/trigger-default.css";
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
  const base = new URL("modules/", script.src);
  const ja = () => /^ja(?:-|$)/i.test(document.documentElement.lang);
  const label = (jp, en) => (ja() ? jp : en);
  const menuLabel = () => label("便利機能", "Utilities");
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
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", menuLabel());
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
      root.append(button, status);
      button.addEventListener("click", () => this.#open(button));
      button.addEventListener("keydown", (event) =>
        this.#cancel(event, button),
      );
    }
    connectedCallback() {
      theme?.then((controller) => {
        if (this.isConnected) controller?.sync(this);
      });
    }
    bindTriggers(buttons) {
      this.shadowRoot.querySelector('[part~="trigger"]').hidden = true;
      this.setAttribute("data-corsage-js-external", "");
      this.#external = new AbortController();
      const { signal } = this.#external;
      for (const button of buttons) {
        button.setAttribute("aria-haspopup", "dialog");
        button.addEventListener(
          "click",
          (event) => {
            if (event.defaultPrevented) return;
            event.preventDefault();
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
    }
    #setBusy(button) {
      this.#previousBusy = button.getAttribute("aria-busy");
      button.setAttribute("aria-busy", "true");
      if (button === this.shadowRoot.querySelector('[part~="trigger"]'))
        button.part.add("trigger-busy");
    }
    #clearBusy() {
      const button = this.#origin;
      if (!button || !this.#busy) return;
      if (this.#previousBusy === null) button.removeAttribute("aria-busy");
      else button.setAttribute("aria-busy", this.#previousBusy);
      if (button === this.shadowRoot.querySelector('[part~="trigger"]'))
        button.part.remove("trigger-busy");
      this.#busy = false;
    }
    #cancel(event, button) {
      if (event.key !== "Escape" || !this.#busy || button !== this.#origin)
        return;
      this.#sequence++;
      this.#clearBusy();
      this.shadowRoot.querySelector("[data-trigger-status]").textContent = "";
    }
    async #open(button) {
      const status = this.shadowRoot.querySelector("[data-trigger-status]");
      if (this.#busy || this.#dialog?.open) return;
      const id = ++this.#sequence;
      this.#origin = button;
      this.#busy = true;
      this.#setBusy(button);
      status.classList.add("visually-hidden");
      status.textContent = label("読み込み中…", "Loading…");
      try {
        const module = await bounded(load("dialog"));
        if (!this.isConnected || !button.isConnected || id !== this.#sequence)
          return;
        const options = settings;
        const dialog = module.createDialog(
          this,
          options,
          theme,
          () => bounded(load("social")),
          label,
          menuLabel(),
        );
        if (!this.isConnected || id !== this.#sequence) {
          dialog.remove();
          return;
        }
        if (this.#dialog?.open) this.#dialog.close();
        this.#dialog?.remove();
        this.#dialog = dialog;
        this.shadowRoot.append(dialog);
        dialog.addEventListener(
          "close",
          () => {
            if (this.#dialog !== dialog) return;
            dialog.remove();
            this.#dialog = undefined;
            if (this.isConnected && button.isConnected) button.focus?.();
          },
          { once: true },
        );
        dialog.showModal();
        module.populateDeferred(dialog);
        status.textContent = "";
      } catch {
        if (id === this.#sequence) {
          if (this.#dialog?.open) this.#dialog.close();
          this.#dialog?.remove();
          this.#dialog = undefined;
          status.classList.remove("visually-hidden");
          status.textContent = label(
            "読み込めませんでした。再試行してください。",
            "Could not load. Try again or reload.",
          );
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
      this.shadowRoot.querySelector("[data-trigger-status]").textContent = "";
      if (this.#dialog?.open) this.#dialog.close();
      this.#dialog?.remove();
      this.#dialog = undefined;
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
    const regions = new Map();
    if (!customElements.get("corsage-inline")) {
      for (const region of document.body.querySelectorAll("[data-corsage]")) {
        if (
          !region.matches("div, section, article, header, footer, aside, nav, main, li, td, th, figure, figcaption") ||
          region.closest("a, button, label, select, textarea, form, [contenteditable]:not([contenteditable=false])") ||
          source?.contains(region) ||
          buttons?.some((button) => button.contains(region))
        ) continue;
        const ids = tokens(region.dataset.corsage).filter((id) => Object.hasOwn(groups, id));
        if (ids.length) regions.set(region, ids);
      }
    } else if (document.body.querySelector("[data-corsage]")) {
      console.warn("CorsageJS: custom element corsage-inline is already in use");
    }
    const themeSelected =
      (!directOnly &&
        (settings.include === undefined || tokens(settings.include).includes("color-mode")) &&
        !customNodes?.some((node) => node.getAttribute("data-item")?.trim() === "color-mode")) ||
      [...regions.values()].some((ids) => ids.includes("color-mode"));
    const themeValid =
      themeSelected &&
      /^(?:color-scheme|attribute:data-[a-z][a-z0-9-]*|class:[a-zA-Z_][\w-]*)$/.test(
        settings["theme-color-mode"] || "",
      );
    theme = themeValid
      ? bounded(load("theme"))
          .then((m) => m.createTheme(settings["theme-color-mode"]))
          .catch((error) => {
            console.warn("CorsageJS: appearance could not load", error);
            return null;
          })
      : null;
    document[initialized] = true;
    if (!directOnly) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(sheetCSS + "\n" + defaultsCSS);
      customElements.define("corsage-js", Corsage);
      const element = document.createElement("corsage-js");
      element.id = "corsage-js";
      if (position) element.setAttribute("data-corsage-js-position", position);
      if (customNodes) element.append(...customNodes);
      if (buttons) element.bindTriggers(buttons);
      target.append(element);
    }
    if (regions.size) {
      void bounded(load("dialog")).then((module) => {
        if (customElements.get("corsage-inline")) throw new Error("Inline element name is already in use");
        class Inline extends HTMLElement {
          items;
          connectedCallback() {
            if (!this.items) return;
            const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
            const content = module.createDialog(
              this, { ...settings, include: this.items.join(" ") }, theme,
              () => bounded(load("social")), label, menuLabel(), true,
            );
            root.replaceChildren(content);
            theme?.then((controller) => {
              if (content.isConnected) controller?.sync(this);
            });
            module.populateDeferred(content);
          }
          disconnectedCallback() {
            this.shadowRoot?.replaceChildren();
          }
        }
        customElements.define("corsage-inline", Inline);
        for (const [region, ids] of regions) {
          if (!region.isConnected) continue;
          const host = document.createElement("corsage-inline");
          host.items = ids;
          region.append(host);
        }
        regions.clear();
      }).catch((error) => {
        console.warn("CorsageJS: inline placement could not load", error);
        for (const region of regions.keys()) {
          if (!region.isConnected) continue;
          const status = document.createElement("span");
          status.setAttribute("role", "status");
          status.textContent = label("読み込めませんでした。再読み込みしてください。", "Could not load. Reload the page.");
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
      settings = mergeSettings(attributes, config, document.baseURI);
      place();
    } finally {
      delete document[lock];
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else void initialize();
})();
