(() => {
  const script = document.currentScript;
  if (!script?.src || customElements.get("web-corsage") || !globalThis.HTMLDialogElement?.prototype.showModal) return;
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
  const theme = themeValid ? bounded(load("theme")).then(m => m.createTheme(settings.theme)).catch(() => null) : Promise.resolve(null);
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`:host{display:inline-block;vertical-align:middle}:host([data-corsage-position]){position:fixed;z-index:1000}:host([data-corsage-position^="bottom"]){bottom:calc(var(--corsage-offset,1rem) + env(safe-area-inset-bottom,0px))}:host([data-corsage-position^="top"]){top:calc(var(--corsage-offset,1rem) + env(safe-area-inset-top,0px))}:host([data-corsage-position$="right"]){right:calc(var(--corsage-offset,1rem) + env(safe-area-inset-right,0px))}:host([data-corsage-position$="left"]){left:calc(var(--corsage-offset,1rem) + env(safe-area-inset-left,0px))}button{display:inline-grid;place-items:center;min-width:44px;min-height:44px;cursor:pointer;font:inherit}button:focus-visible{outline:2px solid currentColor;outline-offset:2px}svg{width:var(--corsage-icon-size,1.25rem);height:var(--corsage-icon-size,1.25rem)}[role=status]{position:absolute;right:0;top:100%;width:max-content;max-width: min(16rem,80vw);background:Canvas;color:CanvasText;font-size:.8rem}[role=status]:empty{display:none}:host([data-corsage-position^="bottom"]) [role=status]{top:auto;bottom:100%}`);
  const defaults = new CSSStyleSheet();
  defaults.replaceSync(`@layer corsage{web-corsage::part(trigger){background:var(--corsage-background,Canvas);color:var(--corsage-color,CanvasText);border:1px solid var(--corsage-border-color,GrayText);border-radius:var(--corsage-border-radius, .75rem);box-shadow:var(--corsage-shadow,0 2px 10px #0002)}web-corsage::part(trigger):hover{background:color-mix(in srgb,Canvas 90%,CanvasText)}web-corsage::part(trigger)[aria-busy=true]{opacity:.65}}`);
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
      root.append(button,status);
      button.addEventListener("click",() => this.#open(button,status));
    }
    async #open(button,status) {
      if (this.#busy || this.#dialog?.open) return;
      const id = ++this.#sequence;
      this.#busy = true;
      button.setAttribute("aria-busy","true");
      status.textContent = label("読み込み中…","Loading…");
      try {
        const [module, controller] = await bounded(Promise.all([load("dialog"),theme]));
        if (!this.isConnected || id !== this.#sequence) return;
        const options = Object.fromEntries(["items","exclude"].map(key => [key,this.hasAttribute("data-"+key) ? this.getAttribute("data-"+key) : settings[key]]));
        const dialog = await bounded(module.createDialog(this,options,controller,() => bounded(load("social"))));
        if (!this.isConnected || id !== this.#sequence) { dialog.remove(); return; }
        this.#dialog?.remove();
        this.#dialog = dialog;
        this.shadowRoot.append(dialog);
        dialog.addEventListener("close",() => { if (this.isConnected) button.focus(); },{ once:true });
        dialog.showModal();
        status.textContent = "";
      } catch {
        if (id === this.#sequence) status.textContent = label("読み込めませんでした。再試行してください。","Could not load. Try again or reload.");
      } finally {
        if (id === this.#sequence) { this.#busy=false; button.removeAttribute("aria-busy"); }
      }
    }
    disconnectedCallback() {
      this.#sequence++;
      this.#busy=false;
      this.shadowRoot.querySelector("button").removeAttribute("aria-busy");
      this.shadowRoot.querySelector("[role=status]").textContent="";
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
