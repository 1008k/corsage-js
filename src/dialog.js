import structureCSS from "./styles/dialog-structure.css";
import defaultsCSS from "./styles/dialog-default.css";
import {
  httpUrl,
  links,
  canonical,
  googleUrl,
  compose,
  feedItem,
  languageItems,
} from "./discovery.js";
import { icon } from "./icons.js";
import { loadConfig, configValue } from "./config.js";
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
export function populateDeferred(dialog) {
  deferred.get(dialog)?.();
  deferred.delete(dialog);
}
export function createDialog(host, options, theme, loadSocial, t, menuLabel) {
  if (!host.shadowRoot.adoptedStyleSheets.includes(structure))
    host.shadowRoot.adoptedStyleSheets = [
      ...host.shadowRoot.adoptedStyleSheets,
      structure,
    ];
  const dialog = el("dialog", "dialog");
  // Backdrop events target the dialog itself; its padding is not the backdrop.
  const outside = (event) => {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    );
  };
  let backdropPress = false;
  dialog.addEventListener("pointerdown", (event) => {
    backdropPress = event.isPrimary && event.button === 0 && outside(event);
  });
  dialog.addEventListener("pointercancel", () => {
    backdropPress = false;
  });
  dialog.addEventListener("click", (event) => {
    if (backdropPress && outside(event)) dialog.close();
    backdropPress = false;
  });
  dialog.setAttribute("aria-label", menuLabel);
  const close = el("button", "close");
  close.type = "button";
  close.setAttribute("aria-label", t("閉じる", "Close"));
  close.append(icon("close"));
  close.addEventListener("click", () => dialog.close());
  const groups = new Map();
  for (const [id, name, icons] of [
    ["actions", t("共有", "Share"), true],
    ["follow", t("フォロー", "Follow"), true],
    ["settings", t("設定", "Settings"), false],
    ["custom", t("独自項目", "Custom items"), false],
    ["information", t("サイト情報", "Site information"), false],
  ]) {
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
    if (dialog.open && dialog.isConnected) status.textContent = text;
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
  const entries = compose(options, host.children);
  const enabled = (id) => entries.some((e) => e.id === id && !e.node);
  const jobs = [];
  const assignments = [];
  const configURL = httpUrl(options.config, document.baseURI);
  let configuration;
  const configured = (id) =>
    (configuration ??= loadConfig(configURL?.href, document.baseURI)).then(
      (config) => configValue(config, id),
    );
  const socialCandidate =
    enabled("social") &&
    document.querySelector(
      'head meta[name="twitter:site"],head meta[property="twitter:site"],head meta[property="article:publisher"],head link[rel~="me" i],body a[rel~="me" i],head script[type="application/ld+json"]',
    );
  const contactCandidate = enabled("contact") && document.head.querySelector('script[type="application/ld+json"]');
  let metadata;
  const loadMetadata = () => (metadata ??= loadSocial().then((module) => ({ module, publishers: module.publisherNodes(document) })));
  const alternates =
    enabled("rss") || enabled("language") ? links(document, "alternate") : [];
  function selectList(name, id, items) {
    const n = row(name, id),
      select = el("select", "select");
    select.setAttribute("aria-label", name);
    if (!items.some((item) => item.current)) {
      const placeholder = el("option", null, t("選択", "Select"));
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
    if (!dialog.open || !dialog.isConnected) return;
    if (result.status === "manual") {
      const input = el("input");
      input.readOnly = true;
      input.value = result.url;
      input.setAttribute("aria-label", t("コピーするURL", "URL to copy"));
      status.replaceChildren(
        document.createTextNode(
          t("手動でコピーしてください。", "Copy manually."),
        ),
        input,
      );
      input.focus();
      input.select();
    } else {
      notify(t("URLを取得できませんでした。", "URL unavailable."));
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
          !dialog.open ||
          !dialog.isConnected
        )
          return;
        clearTimeout(timer);
        reset();
        if (result.status !== "copied") {
          showCopyResult(result);
          return;
        }
        status.textContent = "";
        announcement.textContent = t("コピーしました", "Copied");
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
      el("span", null, t("コピー済", "Copied")),
    );
    function reset() {
      if (check.parentNode === b) check.replaceWith(original);
      label.classList.remove("copied");
    }
    dialog.addEventListener("close", () => clearTimeout(timer), { once: true });
    return b;
  }
  const builders = {
    share: () => {
      if (!canShare(document, navigator)) return null;
      return button(t("共有", "Share"), "share", async () => {
        if ((await sharePage(document, navigator)) === "failed") {
          notify(
            enabled("copy")
              ? t(
                  "共有できません。URLコピーをお試しください。",
                  "Share failed. Try copying the URL.",
                )
              : t("共有できませんでした。", "Share failed."),
          );
        }
      });
    },
    copy: () => {
      if (!canonical(document)) return null;
      return copyAction(
        t("URLコピー", "Copy URL"),
        "copy",
        () => copyPage(document, navigator),
        t("コピー", "Copy"),
      );
    },
    google: () => {
      const url = googleUrl(location.hostname);
      return url
        ? link(
            t("Googleのお気に入り", "Google Favorites"),
            url,
            "google",
            "action",
            "Google",
          )
        : null;
    },
    rss: () => {
      const item = feedItem(document, alternates);
      if (!item) return null;
      const data = { url: item.url };
      const name = canShareData(data, navigator)
        ? t("フィードURLを共有", "Share feed URL")
        : t("フィードURLをコピー", "Copy feed URL");
      return copyAction(
        name,
        "rss",
        async () => {
          if (
            canShareData(data, navigator) &&
            (await shareData(data, navigator)) !== "failed"
          )
            return;
          if (dialog.open && dialog.isConnected)
            return copyUrl(item.url, navigator);
        },
        "Feed",
      );
    },
    social: () => {
      if (!socialCandidate && !configURL) return null;
      const placeholder = loading(t("SNS読み込み中…", "Loading social links…"), "social");
      jobs.push(async () => {
        try {
          // A configured empty list does not need the social module.
          const value = await configured("social");
          if (!dialog.isConnected || !dialog.open) return;
          if (value === null || (Array.isArray(value) && !value.length) ||
              (value === undefined && !socialCandidate)) {
            placeholder.remove();
            refreshGroups();
            return;
          }
          const { module, publishers } = await loadMetadata();
          if (!dialog.isConnected || !dialog.open) return;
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
          if (!dialog.isConnected || !dialog.open) return;
          placeholder.remove();
        }
        refreshGroups();
      });
      return placeholder;
    },
    language: () => {
      const items = languageItems(document, alternates);
      return items.length
        ? selectList(t("言語", "Language"), "language", items)
        : null;
    },
    theme: () => {
      if (!theme) return null;
      const placeholder = loading(t("外観読み込み中…", "Loading appearance…"), "theme");
      jobs.push(async () => {
        const controller = await theme;
        if (!dialog.isConnected || !dialog.open) return;
        if (!controller) {
          placeholder.remove();
          refreshGroups();
          return;
        }
        const n = row(t("外観", "Appearance"), "theme"),
          choices = el("div");
        choices.className = "theme-choices";
        choices.setAttribute("role", "group");
        choices.setAttribute("aria-label", t("外観", "Appearance"));
        const buttons = [];
        const update = () =>
          buttons.forEach(([b, value]) => {
            const selected = controller.mode === value;
            b.setAttribute("aria-pressed", String(selected));
            b.part.toggle("theme-selected", selected);
          });
        for (const [value, name] of [
          ["auto", t("自動", "Auto")],
          ["light", t("ライト", "Light")],
          ["dark", t("ダーク", "Dark")],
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
        host.addEventListener("corsage-js-theme-change", update);
        dialog.addEventListener(
          "close",
          () => host.removeEventListener("corsage-js-theme-change", update),
          { once: true },
        );
        update();
        n.append(choices);
        placeholder.replaceWith(n);
        refreshGroups();
      });
      return placeholder;
    },
    contact: () => {
      if (!contactCandidate && !configURL) return null;
      const placeholder = loading(t("お問い合わせ読み込み中…", "Loading contact link…"), "contact");
      jobs.push(async () => {
        try {
          let url = await configured("contact");
          if (!dialog.isConnected || !dialog.open) return;
          if (url === undefined && contactCandidate) {
            const { module, publishers } = await loadMetadata();
            url = module.discoverContact(document, publishers);
          }
          if (!dialog.isConnected || !dialog.open) return;
          if (url) placeholder.replaceWith(link(t("お問い合わせ", "Contact"), url, "contact", "item"));
          else placeholder.remove();
        } catch (error) {
          console.warn("CorsageJS: contact link could not load", error);
          if (!dialog.isConnected || !dialog.open) return;
          placeholder.remove();
        }
        refreshGroups();
      });
      return placeholder;
    },
    privacy: () =>
      policy(
        "privacy-policy",
        t("プライバシーポリシー", "Privacy policy"),
        "privacy",
      ),
    terms: () =>
      policy("terms-of-service", t("利用規約", "Terms of service"), "terms"),
  };
  function policy(rel, name, id) {
    const fallback = () => [
      ...links(document, rel),
      ...document.querySelectorAll('body a[rel~="' + rel + '" i]'),
    ]
      .map((n) => httpUrl(n.getAttribute("href"), document.baseURI))
      .find(Boolean);
    if (!configURL) {
      const url = fallback();
      return url ? link(name, url.href, id, "item", true) : null;
    }
    const placeholder = loading(name, id);
    jobs.push(async () => {
      const value = await configured(id);
      if (!dialog.isConnected || !dialog.open) return;
      const url = value === undefined ? fallback()?.href : value;
      if (url) placeholder.replaceWith(link(name, url, id, "item"));
      else placeholder.remove();
      refreshGroups();
    });
    return placeholder;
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
  dialog.append(close);
  const empty = el(
    "p",
    null,
    t("利用できる機能はありません。", "No utilities available."),
  );
  function refreshGroups() {
    let previous = false;
    for (const { section, content } of groups.values()) {
      section.hidden = !content.childNodes.length;
      section.part.toggle("separated", previous && !section.hidden);
      if (!section.hidden) previous = true;
    }
    empty.hidden = previous;
  }
  dialog.append(
    ...[...groups.values()].map((g) => g.section),
    empty,
    status,
    announcement,
  );
  refreshGroups();
  deferred.set(dialog, () => {
    for (const job of jobs) void job();
  });
  for (const [slot, node] of assignments) slot.assign(node);
  return dialog;
}
