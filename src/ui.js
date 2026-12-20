import structureCSS from "./styles/ui-structure.css";
import defaultsCSS from "./styles/ui-default.css";
import {
  httpUrl,
  links,
  canonical,
  googleUrl,
  compose,
  feedItem,
  languageItems,
  searchUrl,
} from "./discovery.js";
import { icon } from "./icons.js";
import {
  canShare,
  sharePage,
  copyPage,
  canShareData,
  shareData,
  copyUrl,
} from "./actions.js";
const structure = new CSSStyleSheet();
structure.replaceSync(structureCSS + "\n" + defaultsCSS);
const el = (tag, part, text) => {
  const n = document.createElement(tag);
  if (part) n.setAttribute("part", part);
  if (text) n.textContent = text;
  return n;
};
const deferred = new WeakMap();
export function populateDeferred(view) {
  deferred.get(view)?.();
  deferred.delete(view);
}
export function createUI(host, options, theme, loadMetadataModule, direct = false) {
  if (!host.shadowRoot.adoptedStyleSheets.includes(structure))
    host.shadowRoot.adoptedStyleSheets = [
      ...host.shadowRoot.adoptedStyleSheets,
      structure,
    ];
  const textLabel = (key, fallback) => options.labels?.[key] ?? fallback;
  const view = direct ? el("div", "direct") : el("dialog", "dialog");
  const active = () => view.isConnected && (direct || view.open);
  // Backdrop events target the dialog itself; its padding is not the backdrop.
  const outside = (event) => {
    if (event.target !== view) return false;
    const rect = view.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    );
  };
  let backdropPress = false;
  if (!direct) view.addEventListener("pointerdown", (event) => {
    backdropPress = event.isPrimary && event.button === 0 && outside(event);
  });
  if (!direct) view.addEventListener("pointercancel", () => {
    backdropPress = false;
  });
  if (!direct) view.addEventListener("click", (event) => {
    if (backdropPress && outside(event)) view.close();
    backdropPress = false;
  });
  if (!direct) view.setAttribute("aria-label", textLabel("utilities", "Utilities"));
  if (!direct) {
    const close = el("button", "close");
    close.type = "button";
    close.setAttribute("aria-label", textLabel("close", "Close"));
    close.append(icon("close"));
    close.addEventListener("click", () => view.close());
    view.append(close);
  }
  const groups = new Map();
  for (const [id, name, icons] of [
    ["actions", textLabel("share", "Share"), true],
    ["follow", textLabel("follow", "Follow"), true],
    ["settings", textLabel("settings", "Settings"), false],
    ["custom", textLabel("customItems", "Custom items"), false],
    ["information", textLabel("siteInformation", "Site information"), false],
  ]) {
    if (direct && id === "custom") continue;
    const section = el("div", id);
    section.setAttribute("role", "group");
    section.setAttribute("aria-label", name);
    const content = el("div");
    content.className = icons ? "icon-list" : "row-list";
    section.append(content);
    groups.set(id, { section, content });
  }
  const status = el("p");
  status.setAttribute("role", "status");
  const announcement = el("span");
  announcement.className = "visually-hidden";
  announcement.setAttribute("role", "status");
  const notify = (text) => {
    if (active()) status.textContent = text;
  };
  const row = (name, id) => {
    const n = el("div", "item item-" + id);
    n.className = "item";
    const label = el("span", null, name);
    if (id) label.prepend(icon(id));
    n.append(label);
    return n;
  };
  function link(name, url, id, part = "action", visible = name, shape) {
    const a = el("a", part + " item-" + id);
    a.href = url;
    a.setAttribute("aria-label", name);
    a.title = name;
    if (id) a.append(icon(id, shape));
    if (visible)
      a.append(
        el(
          "span",
          part === "action" ? "action-label" : null,
          visible === true ? name : visible,
        ),
      );
    return a;
  }
  function button(name, id, fn, visible = name) {
    const b = el("button", "action item-" + id);
    b.type = "button";
    b.title = name;
    b.setAttribute("aria-label", name);
    b.append(icon(id), el("span", "action-label", visible));
    b.addEventListener("click", fn);
    return b;
  }
  const entries = compose(options, direct ? [] : host.children);
  const enabled = (id) => entries.some((e) => e.id === id && !e.node);
  const jobs = [];
  const assignments = [];
  const socialCandidate =
    options.social === undefined && enabled("social") &&
    document.querySelector(
      'head meta[name="twitter:site"],head meta[property="twitter:site"],head meta[property="article:publisher"],head link[rel~="me" i],body a[rel~="me" i],head script[type="application/ld+json"]',
    );
  const contactCandidate = options.contact === undefined && enabled("contact") && document.head.querySelector('script[type="application/ld+json"]');
  let metadata;
  const loadMetadata = () => (metadata ??= loadMetadataModule().then((module) => ({ module, publishers: module.publisherNodes(document) })));
  const alternates =
    enabled("feed") || enabled("language") ? links(document, "alternate") : [];
  function selectList(name, id, items) {
    const n = row(name, id),
      select = el("select", "select");
    select.setAttribute("aria-label", name);
    if (!items.some((item) => item.current)) {
      const placeholder = el("option", null, textLabel("select", "Select"));
      placeholder.value = "";
      placeholder.disabled = true;
      placeholder.selected = true;
      select.append(placeholder);
    }
    for (const item of items) {
      const opt = el("option", null, item.name);
      opt.value = item.url;
      opt.selected = !!item.current;
      select.append(opt);
    }
    select.addEventListener("change", () => {
      if (select.value) location.assign(select.value);
    });
    n.append(select);
    return n;
  }
  function loading(name, id) {
    const placeholder = el("span", "deferred item-" + id);
    placeholder.className = "deferred";
    placeholder.setAttribute("role", "status");
    const text = el("span", null, name);
    text.className = "visually-hidden";
    placeholder.append(text);
    return placeholder;
  }
  function showCopyResult(result) {
    if (!active()) return;
    if (result.status === "manual") {
      const input = el("input");
      input.readOnly = true;
      input.value = result.url;
      input.setAttribute("aria-label", textLabel("urlToCopy", "URL to copy"));
      status.replaceChildren(
        document.createTextNode(
          textLabel("copyManually", "Copy manually."),
        ),
        input,
      );
      input.focus();
      input.select();
    } else {
      notify(textLabel("urlUnavailable", "URL unavailable."));
    }
  }
  function copyAction(name, id, action, visible) {
    let timer,
      request = 0;
    const b = button(
      name,
      id,
      async () => {
        const current = ++request;
        const result = await action();
        if (
          !result ||
          current !== request ||
          !active()
        )
          return;
        clearTimeout(timer);
        reset();
        if (result.status !== "copied") {
          showCopyResult(result);
          return;
        }
        status.textContent = "";
        announcement.textContent = textLabel("copied", "Copied");
        original.replaceWith(check);
        label.classList.add("copied");
        timer = setTimeout(reset, 2000);
      },
      visible,
    );
    const original = b.querySelector("svg"),
      check = icon("check");
    const label = b.querySelector('[part~="action-label"]');
    label.className = "copy-label";
    label.replaceChildren(
      el("span", null, visible),
      el("span", null, textLabel("copied", "Copied")),
    );
    function reset() {
      if (check.parentNode === b) check.replaceWith(original);
      label.classList.remove("copied");
    }
    view.addEventListener("close", () => clearTimeout(timer), { once: true });
    return b;
  }
  function searchForm(template) {
    const name = textLabel("search", "Search");
    const form = el("form", "item item-search");
    form.className = "search-form";
    form.setAttribute("role", "search");
    form.setAttribute("aria-label", name);
    const input = el("input", "search-input");
    input.type = "search";
    input.required = true;
    input.placeholder = name;
    input.setAttribute("aria-label", textLabel("searchKeywords", "Search keywords"));
    const submit = el("button", "search-submit");
    submit.type = "submit";
    submit.setAttribute("aria-label", name);
    submit.title = name;
    submit.append(icon("search"));
    form.append(input, submit);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const url = searchUrl(template, input.value);
      if (url) location.assign(url);
    });
    return form;
  }
  const builders = {
    share: () => {
      if (!canShare(document, navigator)) return null;
      return button(textLabel("share", "Share"), "share", async () => {
        if ((await sharePage(document, navigator)) === "failed") {
          notify(
            enabled("copy")
              ? textLabel("shareFailedCopy", "Share failed. Try copying the URL.")
              : textLabel("shareFailed", "Share failed."),
          );
        }
      });
    },
    copy: () => {
      if (!canonical(document)) return null;
      return copyAction(
        textLabel("copyUrl", "Copy URL"),
        "copy",
        () => copyPage(document, navigator),
        textLabel("copy", "Copy"),
      );
    },
    google: () => {
      const url = googleUrl(location.hostname);
      return url
        ? link(
            textLabel("googleFavorites", "Google Favorites"),
            url,
            "google",
            "action",
            "Google",
          )
        : null;
    },
    feed: () => {
      const item = feedItem(document, alternates);
      if (!item) return null;
      const data = { url: item.url };
      const name = canShareData(data, navigator)
        ? textLabel("shareFeedUrl", "Share feed URL")
        : textLabel("copyFeedUrl", "Copy feed URL");
      return copyAction(
        name,
        "feed",
        async () => {
          if (
            canShareData(data, navigator) &&
            (await shareData(data, navigator)) !== "failed"
          )
            return;
          if (active())
            return copyUrl(item.url, navigator);
        },
        textLabel("feed", "Feed"),
      );
    },
    social: () => {
      const value = options.social;
      if (value === null || (Array.isArray(value) && !value.length) ||
          (value === undefined && !socialCandidate)) return null;
      const placeholder = loading(textLabel("loadingSocial", "Loading social links…"), "social");
      jobs.push(async () => {
        try {
          const { module, publishers } = await loadMetadata();
          if (!active()) return;
          placeholder.replaceWith(
            ...module
              .discoverSocial(document, publishers, value)
              .map((s) => {
                const a = link(
                  s.name,
                  s.url,
                  s.id,
                  "action",
                  true,
                  module.brandPath(s.id),
                );
                a.part.add("item-social");
                return a;
              }),
          );
        } catch (error) {
          console.warn("CorsageJS: social links could not load", error);
          if (!active()) return;
          placeholder.remove();
        }
        refreshGroups();
      });
      return placeholder;
    },
    language: () => {
      const items = languageItems(document, alternates);
      return items.length
        ? selectList(textLabel("language", "Language"), "language", items)
        : null;
    },
    "color-mode": () => {
      if (!theme) return null;
      const placeholder = loading(textLabel("loadingAppearance", "Loading appearance…"), "color-mode");
      jobs.push(async () => {
        const controller = await theme;
        if (!active()) return;
        if (!controller) {
          placeholder.remove();
          refreshGroups();
          return;
        }
        const n = row(textLabel("appearance", "Appearance"), "color-mode"),
          choices = el("div");
        choices.className = "theme-choices";
        choices.setAttribute("role", "group");
        choices.setAttribute("aria-label", textLabel("appearance", "Appearance"));
        const buttons = [];
        const update = () =>
          buttons.forEach(([b, value]) => {
            const selected = controller.mode === value;
            b.setAttribute("aria-pressed", String(selected));
            b.part.toggle("theme-selected", selected);
          });
        for (const [value, name] of [
          ["auto", textLabel("auto", "Auto")],
          ["light", textLabel("light", "Light")],
          ["dark", textLabel("dark", "Dark")],
        ]) {
          const b = el("button", "theme-option");
          b.type = "button";
          b.title = name;
          b.setAttribute("aria-label", name);
          b.append(icon(value));
          b.addEventListener("click", () => {
            controller.set(value);
          });
          buttons.push([b, value]);
          choices.append(b);
        }
        const eventTarget = direct ? view : host;
        eventTarget.addEventListener("corsage-js-theme-change", update);
        if (!direct) {
          view.addEventListener(
            "close",
            () => host.removeEventListener("corsage-js-theme-change", update),
            { once: true },
          );
        }
        update();
        n.append(choices);
        placeholder.replaceWith(n);
        refreshGroups();
      });
      return placeholder;
    },
    contact: () => {
      const value = options.contact;
      if (value !== undefined)
        return value ? link(textLabel("contact", "Contact"), value, "contact", "item") : null;
      if (!contactCandidate) return null;
      const placeholder = loading(textLabel("loadingContact", "Loading contact link…"), "contact");
      jobs.push(async () => {
        try {
          const { module, publishers } = await loadMetadata();
          const url = module.discoverContact(document, publishers);
          if (!active()) return;
          if (url) placeholder.replaceWith(link(textLabel("contact", "Contact"), url, "contact", "item"));
          else placeholder.remove();
        } catch (error) {
          console.warn("CorsageJS: contact link could not load", error);
          if (!active()) return;
          placeholder.remove();
        }
        refreshGroups();
      });
      return placeholder;
    },
    privacy: () =>
      policy(
        "privacy-policy",
        textLabel("privacy", "Privacy policy"),
        "privacy",
      ),
    terms: () =>
      policy("terms-of-service", textLabel("terms", "Terms of service"), "terms"),
    search: () => options.search ? searchForm(options.search) : null,
  };
  function policy(rel, name, id) {
    const value = options[id];
    if (value !== undefined) return value ? link(name, value, id, "item") : null;
    const url = [
      ...links(document, rel),
      ...document.querySelectorAll('body a[rel~="' + rel + '" i]'),
    ]
      .map((n) => httpUrl(n.getAttribute("href"), document.baseURI))
      .find(Boolean);
    return url ? link(name, url.href, id, "item", true) : null;
  }
  for (const entry of entries) {
    const group = groups.get(entry.group).content;
    if (entry.node) {
      const slot = el("slot");
      group.append(slot);
      assignments.push([slot, entry.node]);
      continue;
    }
    const nodes = builders[entry.id]?.();
    if (nodes) group.append(...[nodes].flat());
  }
  const empty = direct ? null : el(
    "p",
    null,
    textLabel("empty", "No utilities available."),
  );
  function refreshGroups() {
    let previous = false;
    for (const { section, content } of groups.values()) {
      section.hidden = !content.childNodes.length;
      section.part.toggle("separated", previous && !section.hidden);
      if (!section.hidden) previous = true;
    }
    if (empty) empty.hidden = previous;
    if (direct) host.hidden = !previous;
  }
  view.append(
    ...[...groups.values()].map((g) => g.section),
    ...(empty ? [empty] : []),
    status,
    announcement,
  );
  refreshGroups();
  deferred.set(view, () => {
    for (const job of jobs) void job();
  });
  for (const [slot, node] of assignments) slot.assign(node);
  return view;
}

export function mountDirect(regions, settings, theme, loadMetadataModule) {
  if (customElements.get("corsage-direct")) throw new Error("Direct element name is already in use");
  class Direct extends HTMLElement {
    items;
    connectedCallback() {
      if (!this.items) return;
      const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
      const content = createUI(
        this, { ...settings, include: this.items.join(" ") }, theme,
        loadMetadataModule, true,
      );
      root.replaceChildren(content);
      populateDeferred(content);
    }
    disconnectedCallback() {
      this.shadowRoot?.replaceChildren();
    }
  }
  customElements.define("corsage-direct", Direct);
  for (const [region, ids] of regions) {
    if (!region.isConnected) continue;
    const host = document.createElement("corsage-direct");
    host.items = ids;
    region.append(host);
  }
}
