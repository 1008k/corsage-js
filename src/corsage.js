import sheetCSS from "./styles/trigger-structure.css";
import defaultsCSS from "./styles/trigger-default.css";
(() => {
  const script = document.currentScript;
  if (!script?.src || !globalThis.customElements || customElements.get("web-corsage") || !globalThis.HTMLDialogElement?.prototype.showModal || !globalThis.HTMLSlotElement?.prototype.assign || !globalThis.CSSStyleSheet?.prototype.replaceSync || !("adoptedStyleSheets" in document) || !globalThis.CSS?.supports("selector(&)") || !CSS.supports("color", "color-mix(in srgb, black, white)")) return;
  const settings = { ...script.dataset };
  const base = new URL("modules/", script.src);
  const ja = () => /^ja(?:-|$)/i.test(document.documentElement.lang);
  const label = (jp, en) => ja() ? jp : en;
  const pending = new Map();
  function load(name) {
    if (!pending.has(name)) {
      const promise = import(new URL(name + ".js", base).href);
      pending.set(name, promise);
      promise.catch(() => { if (pending.get(name) === promise) pending.delete(name); });
    }
    return pending.get(name);
  }
  function bounded(promise) {
    let timer;
    return Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Corsage load timeout")), 10000);
    })]).finally(() => clearTimeout(timer));
  }
  const themeValid = /^(?:color-scheme|attribute:data-[a-z][a-z0-9-]*|class:[a-zA-Z_][\w-]*)$/.test(settings.theme || "");
  const theme = themeValid ? bounded(load("theme")).then(m => m.createTheme(settings.theme)).catch(() => null) : null;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(sheetCSS);
  const defaults = new CSSStyleSheet();
  defaults.replaceSync(defaultsCSS);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, defaults];
  class Corsage extends HTMLElement {
    #sequence = 0;
    #busy = false;
    #dialog;
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open", slotAssignment: "manual" });
      root.adoptedStyleSheets = [sheet];
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("part","trigger");
      button.setAttribute("aria-haspopup","dialog");
      button.setAttribute("aria-label",label("サイトメニュー","Site menu"));
      const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("viewBox","0 0 24 24");
      svg.setAttribute("aria-hidden","true");
      svg.setAttribute("part","icon icon-trigger");
      for (const x of [5,12,19]) {
        const dot = document.createElementNS(svg.namespaceURI,"circle");
        dot.setAttribute("cx",x); dot.setAttribute("cy","12"); dot.setAttribute("r","1.8"); dot.setAttribute("fill","currentColor"); svg.append(dot);
      }
      button.append(svg);
      const status = document.createElement("span");
      status.setAttribute("role","status");
      status.setAttribute("data-trigger-status","");
      status.setAttribute("part","trigger-status");
      root.append(button,status);
      button.addEventListener("click",() => this.#open(button,status));
      button.addEventListener("keydown",event => {
        if (event.key === "Escape" && this.#busy) {
          this.#sequence++; this.#busy=false;
          button.removeAttribute("aria-busy"); button.part.remove("trigger-busy"); status.textContent="";
        }
      });
    }
    connectedCallback() { theme?.then(controller=>{if(this.isConnected)controller?.sync(this);}); }
    async #open(button,status) {
      if (this.#busy || this.#dialog?.open) return;
      const id = ++this.#sequence;
      this.#busy = true;
      button.setAttribute("aria-busy","true");
      button.part.add("trigger-busy");
      status.textContent = label("読み込み中…","Loading…");
      try {
        const module = await bounded(load("dialog"));
        if (!this.isConnected || id !== this.#sequence) return;
        const options = Object.fromEntries(["items","exclude"].map(key => [key,this.hasAttribute("data-"+key) ? this.getAttribute("data-"+key) : settings[key]]));
        const dialog = module.createDialog(this,options,theme,() => bounded(load("social")));
        if (!this.isConnected || id !== this.#sequence) { dialog.remove(); return; }
        if (this.#dialog?.open) this.#dialog.close();
        this.#dialog?.remove();
        this.#dialog = dialog;
        this.shadowRoot.append(dialog);
        dialog.addEventListener("close",() => {
          if (this.#dialog !== dialog) return;
          dialog.remove(); this.#dialog = undefined;
          if (this.isConnected) button.focus();
        },{ once:true });
        dialog.showModal();
        module.populateDeferred(dialog);
        status.textContent = "";
      } catch {
        if (id === this.#sequence) {
          if (this.#dialog?.open) this.#dialog.close();
          this.#dialog?.remove(); this.#dialog = undefined;
          status.textContent = label("読み込めませんでした。再試行してください。","Could not load. Try again or reload.");
        }
      } finally {
        if (id === this.#sequence) { this.#busy=false; button.removeAttribute("aria-busy"); button.part.remove("trigger-busy"); }
      }
    }
    disconnectedCallback() {
      this.#sequence++;
      this.#busy=false;
      this.shadowRoot.querySelector("button").removeAttribute("aria-busy");
      this.shadowRoot.querySelector("button").part.remove("trigger-busy");
      this.shadowRoot.querySelector("[data-trigger-status]").textContent="";
      if (this.#dialog?.open) this.#dialog.close();
      this.#dialog?.remove();
      this.#dialog=undefined;
    }
  }
  customElements.define("web-corsage",Corsage);
  function place() {
    if (document.querySelector("web-corsage")) return;
    const element = document.createElement("web-corsage");
    if (settings.target !== undefined) {
      let target;
      try { target = document.querySelector(settings.target); } catch {}
      if (!target) { console.warn("Corsage: invalid data-target"); return; }
      target.append(element);
    } else {
      const position = ["bottom-right","bottom-left","top-right","top-left"].includes(settings.position) ? settings.position : "bottom-right";
      element.setAttribute("data-corsage-position",position);
      document.body.append(element);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",place,{once:true}); else place();
})();
