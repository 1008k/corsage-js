const ja = document.documentElement.lang === "ja";
const english = {
  独自項目: "Custom item",
  "メタデータを反映しました。": "Metadata applied.",
  "対応するメタデータ要素・属性だけを指定してください。":
    "Use only supported metadata elements and attributes.",
  導入コード: "Integration code",
  "CSSを反映しました。": "CSS applied.",
  "style終了タグを含むCSSは使用できません。":
    "CSS must not contain a closing style tag.",
  フォロー: "Follow",
  設定: "Settings",
  お問い合わせ: "Contact",
  サイト情報: "Site information",
  共有: "Share",
  URLコピー: "Copy URL",
  Googleのお気に入り: "Google Favorites",
  SNSフォロー: "Social links",
  言語切替: "Language",
  外観切替: "Appearance",
  プライバシー: "Privacy",
  利用規約: "Terms of service",
  検索: "Search",
  "検索遷移はプレビューでは行いません。": "Search navigation is disabled in preview.",
  "プレビューを読み込み中…": "Loading preview…",
  "プレビューを読み込めませんでした。再読み込みしてください。":
    "Could not load preview. Reload the page.",
  "プレビューを利用できません。対応ブラウザで再読み込みしてください。":
    "Preview unavailable. Reload in a supported browser.",
};
const t = (text) => (ja ? text : (english[text] ?? text));

const styleExamples = [
  [
    "background",
    "Canvas",
    "入口・ダイアログ・選択欄の背景色",
    "Background of the trigger, dialog and select",
  ],
  ["color", "CanvasText", "文字・アイコンの基本色", "Base text and icon color"],
  [
    "accent",
    "currentColor",
    "選択中の外観の強調色",
    "Accent color for selected appearance",
  ],
  [
    "border-color",
    "GrayText",
    "枠線・区切り線の色",
    "Border and separator color",
  ],
  [
    "border-radius",
    ".75rem",
    "入口・ダイアログ・選択欄の角丸",
    "Corner radius of the trigger, dialog and select",
  ],
  [
    "shadow",
    "0 10px 40px #0003",
    "影（ダイアログの標準値。入口は 0 2px 10px #0002）",
    "Shadow (dialog default; trigger uses 0 2px 10px #0002)",
  ],
  ["icon-size", "1.25rem", "標準アイコンのサイズ", "Standard icon size"],
  ["spacing", ".75rem", "行間隔・グループの余白", "Row spacing and group padding"],
  [
    "offset",
    "1rem",
    "画面端から固定配置の入口までの余白",
    "Offset of fixed trigger from viewport edges",
  ],
  ["backdrop", "#0005", "モーダル背面の背景色", "Modal backdrop color"],
  [
    "animation-duration",
    "150ms",
    "表示時のフェードイン時間（0sで無効）",
    "Fade-in duration (0s disables it)",
  ],
];
const defaultCSS = [
  "#corsage-js {",
  ...styleExamples.flatMap(([id, value, japanese, english]) => [
    "  /* " + (ja ? japanese : english) + " */",
    "  /* --corsage-" + id + ": " + value + "; */",
  ]),
  "}",
  "",
  "/* " +
    (ja
      ? "Shadow Partsで個別要素を調整する例"
      : "Customize individual elements with Shadow Parts") +
    " */",
  "/* " +
    (ja ? "円形の入口ボタン（影なし）" : "Circular trigger without shadow") +
    " */",
  "/*",
  "#corsage-js::part(trigger) {",
  "  border-radius: 50%;",
  "  width: 44px;",
  "  height: 44px;",
  "  padding: 0;",
  "  box-shadow: none;",
  "}",
  "*/",
  "",
  "/* " +
    (ja ? "入口の枠線と影をなくす" : "Remove the trigger border and shadow") +
    " */",
  "/*",
  "#corsage-js::part(trigger) {",
  "  border: 0;",
  "  box-shadow: none;",
  "}",
  "*/",
  "",
  "/* " + (ja ? "ダイアログの幅" : "Dialog width") + " */",
  "/*",
  "#corsage-js::part(dialog) {",
  "  width: 30rem;",
  "}",
  "*/",
  "",
  "/* " + (ja ? "個別アイコンの色" : "Individual icon color") + " */",
  "/*",
  "#corsage-js::part(icon-github) {",
  "  color: #64748b;",
  "}",
  "*/",
  "",
  "/* " + (ja ? "個別項目の非表示" : "Hide individual items") + " */",
  "/*",
  "#corsage-js::part(item-google),",
  "#corsage-js::part(item-github) {",
  "  display: none;",
  "}",
  "*/",
  "",
  "/* " + (ja ? "アイコンラベルの文字サイズ" : "Icon label font size") + " */",
  "/*",
  "#corsage-js::part(action-label) {",
  "  font-size: .8em;",
  "}",
  "*/",
].join("\n");

const stylePresets = {
  sakura: {
    "background": "light-dark(#fff7fa, #30232b)",
    "color": "light-dark(#694651, #f1dce5)",
    "accent": "light-dark(#b85879, #eaa3bc)",
    "border-color": "light-dark(#e8cbd5, #624450)",
    "border-radius": "1rem",
    "spacing": ".75rem",
    "shadow": "0 8px 24px #69465126",
  },
  lavender: {
    "background": "light-dark(#f6f3fc, #292334)",
    "color": "light-dark(#514464, #e5dbf4)",
    "accent": "light-dark(#8262ad, #b8a0e0)",
    "border-color": "light-dark(#d9cde9, #514463)",
    "border-radius": ".75rem",
    "spacing": ".75rem",
    "shadow": "0 8px 28px #51446430",
  },
  camellia: {
    "background": "light-dark(#fffaf6, #302322)",
    "color": "light-dark(#513b39, #f2e2db)",
    "accent": "light-dark(#b33246, #f18b98)",
    "border-color": "light-dark(#d8b8b3, #684744)",
    "border-radius": ".375rem",
    "spacing": ".625rem",
    "shadow": "none",
  },
  mimosa: {
    "background": "light-dark(#fffbed, #302c1e)",
    "color": "light-dark(#55482b, #eee5c5)",
    "accent": "light-dark(#a17b21, #eac66a)",
    "border-color": "light-dark(#e4d6a3, #605538)",
    "border-radius": "1.25rem",
    "spacing": ".875rem",
    "shadow": "0 6px 20px #55482b26",
  },
  hydrangea: {
    "background": "light-dark(#f2f7fc, #202d3c)",
    "color": "light-dark(#384e68, #dbe7f5)",
    "accent": "light-dark(#537ca8, #91b9e5)",
    "border-color": "light-dark(#c3d4e5, #415970)",
    "border-radius": ".75rem",
    "spacing": ".75rem",
    "shadow": "0 10px 30px #384e6830",
  },
  clover: {
    "background": "light-dark(#f3f7ed, #253023)",
    "color": "light-dark(#394b35, #e0ebd5)",
    "accent": "light-dark(#587b38, #a2c680)",
    "border-color": "light-dark(#cbd9bb, #465b3f)",
    "border-radius": "1rem",
    "spacing": ".875rem",
    "shadow": "none",
  },
};

function presetCSS(id) {
  const declarations = Object.entries(stylePresets[id])
    .map(([key, value]) => "  --corsage-" + key + ": " + value + ";")
    .join("\n");
  return `#corsage-js {
${declarations}
}
#corsage-js::part(trigger):hover,
#corsage-js::part(action):hover,
#corsage-js::part(close):hover {
  background: color-mix(in srgb, var(--corsage-background) 90%, var(--corsage-color));
}
#corsage-js::part(theme-selected) {
  background: color-mix(in srgb, var(--corsage-background) 85%, var(--corsage-color));
}`;
}

// Optional demo-only enhancement. Keep native controls when the libraries fail to load.
if (
  globalThis.Prism &&
  globalThis.codeInput &&
  customElements.get("code-input")
) {
  codeInput.registerTemplate("demo", new codeInput.templates.Prism(Prism));
  for (const [id, language] of [
    ["preview-head", "html"],
    ["preview-css", "css"],
    ["integration-code", "html"],
  ]) {
    const textarea = document.getElementById(id);
    const editor = document.createElement("code-input");
    editor.setAttribute("template", "demo");
    editor.setAttribute("language", language);
    for (const attribute of textarea.attributes)
      editor.setAttribute(attribute.name, attribute.value);
    textarea.removeAttribute("id");
    textarea.setAttribute("data-code-input-fallback", "");
    const parent = textarea.parentNode;
    const next = textarea.nextSibling;
    editor.append(textarea);
    parent.insertBefore(editor, next);
  }
}

const cssInput = document.querySelector("#preview-css");
const cssStatus = document.querySelector("#css-status");
const stylePreset = document.querySelector("#style-preset");
let appliedCSS = "";
let customCSS = null;
cssInput.value = defaultCSS;
const preview = document.querySelector("#preview");
const openButton = document.querySelector("#open-preview");
const previewStatus = document.querySelector("#preview-status");
const headInput = document.querySelector("#preview-head");
const headApply = document.querySelector("#apply-head");
const headReset = document.querySelector("#reset-head");
const headStatus = document.querySelector("#head-status");
let editedHead = null;
const integration = document.querySelector("#integration-fields");
const placement = document.querySelector("#placement");
const themeMode = document.querySelector("#theme-mode");
const useSearch = document.querySelector("#use-search");
const searchInput = document.querySelector("#search-url");
const useItems = document.querySelector("#use-items");
const itemOptions = document.querySelector("#item-options");
const customItem = document.querySelector("#custom-item");
const customSlot = document.querySelector("#custom-slot");
const integrationCode = document.querySelector("#integration-code");
const distribution = document.querySelector("#distribution");
const integrationStatus = document.querySelector("#integration-status");
const configEnabled = document.querySelector("#use-config");
const configFields = document.querySelector("#config-fields");
const configInput = document.querySelector("#config-json");
const configStatus = document.querySelector("#config-status");
let appliedConfig = "{}";
let configRevision = 0;
let previousConfig = "";
const groups = [
  ["search", t("検索"), ["search"]],
  ["settings", t("設定"), ["color-mode", "language"]],
  ["actions", t("共有"), ["share", "copy"]],
  ["follow", t("フォロー"), ["google", "feed", "social"]],
  ["information", t("サイト情報"), ["contact", "privacy", "terms", "help"]],
];
const ids = groups.flatMap(([, , items]) => items);
const itemRows = new Map();
const itemGroups = new Map();
const previewBaseURL = new URL(preview.getAttribute("src"), document.baseURI);
let previewURL = previewBaseURL.href;
let previewLanguage = ja ? "ja" : "en";
let previewTimer;
let loadTimer;

function getPreviewDocument() {
  try {
    const doc = preview.contentDocument;
    return doc?.URL === previewURL ? doc : null;
  } catch {
    return null;
  }
}

function settings(includeConfig = true) {
  const attributes = {};
  const params = new URLSearchParams();
  if (placement.value !== "inherit" && (placement.value !== "bottom-right" || configEnabled.checked)) {
    params.set("placement", placement.value);
    attributes["data-placement"] = placement.value;
    if (placement.value === "inline")
      attributes["data-placement-target"] = "#site-header";
    else if (placement.value === "trigger")
      attributes["data-placement-target"] = ".site-menu";
  }
  if (themeMode.value !== "inherit" && (themeMode.value || configEnabled.checked)) {
    attributes["data-theme-color-mode"] = themeMode.value;
    params.set("theme-color-mode", themeMode.value);
  }
  if (useSearch.checked) {
    attributes["data-search"] = searchInput.value.trim();
    params.set("search", attributes["data-search"]);
  }
  if (useItems.checked) {
    attributes["data-include"] = [
      ...itemOptions.querySelectorAll("input:checked"),
    ]
      .map((check) => check.dataset.item)
      .filter((id) => id !== "help" || hasCustomItem())
      .join(" ");
    params.set("include", attributes["data-include"]);
  }
  if (hasCustomItem()) {
    attributes["data-custom"] = "#site-utilities";
    params.set("custom", "1");
    if (customSlot.value) params.set("custom-slot", customSlot.value);
  }
  if (includeConfig && configEnabled.checked) {
    attributes["data-config"] = "#corsage-config";
  }
  return { attributes, params };
}

function renderIntegration() {
  const { attributes } = settings();
  const attrs = Object.entries(attributes)
    .map(([name, value]) => " " + name + '="' + value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;") + '"')
    .join("");
  const script = '<script src="' + distribution.value + '" defer' + attrs + "></script>";
  const element = hasCustomItem()
    ? '\n<div id="site-utilities" hidden>\n  <a data-item="help"' +
      (customSlot.value ? ' slot="' + customSlot.value + '"' : "") +
      ' href="#help">' +
      t("独自項目") +
      "</a>\n</div>"
    : "";
  integrationCode.value =
    (configEnabled.checked
      ? '<script type="application/json" id="corsage-config">\n' + JSON.stringify(JSON.parse(appliedConfig), null, 2).replaceAll("<", "\\u003c") + "\n</script>\n"
      : "") + script +
    element +
    (appliedCSS ? "\n<style>\n" + appliedCSS + "\n</style>" : "");
  integrationStatus.textContent = "";
}

function hasCustomItem() {
  return customItem.checked;
}

function syncItemControls() {
  configFields.hidden = !configEnabled.checked;
  for (const [select, fallback] of [[placement, "bottom-right"], [themeMode, ""]]) {
    const inherited = select.querySelector('option[value="inherit"]');
    inherited.hidden = !configEnabled.checked;
    inherited.disabled = !configEnabled.checked;
    if (!configEnabled.checked && select.value === "inherit") select.value = fallback;
  }
  placement.querySelector('option[value="bottom-right"]').textContent = ja
    ? (configEnabled.checked ? "右下" : "右下（標準）")
    : (configEnabled.checked ? "Bottom right" : "Bottom right (default)");
  themeMode.querySelector('option[value=""]').textContent = ja
    ? (configEnabled.checked ? "なし" : "なし（標準）")
    : (configEnabled.checked ? "None" : "None (default)");
  document.querySelector("#search-fields").hidden = !useSearch.checked;
  itemOptions.hidden = !useItems.checked;
  document.querySelector("#custom-slot-row").hidden = !hasCustomItem();
  moveCustomRow();
  itemRows.get("help").hidden = !hasCustomItem();
  syncOrderButtons();
  document.querySelector("#trigger-hint").hidden =
    placement.value !== "trigger";
}

function changeSettings() {
  syncItemControls();
  renderIntegration();
  // Reload only the preview, because the library reads script attributes at startup.
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    const { params } = settings();
    const snapshot = configEnabled.checked ? appliedConfig : "";
    if (snapshot !== previousConfig) {
      previousConfig = snapshot;
      configRevision++;
    }
    if (snapshot) {
      preview.corsageConfig = { revision: String(configRevision), text: appliedConfig };
      params.set("config-revision", String(configRevision));
    } else delete preview.corsageConfig;
    const url = new URL(previewBaseURL);
    if (previewLanguage === "en") params.set("lang", "en");
    url.search = params.toString();
    if (url.href === previewURL) return;
    previewURL = url.href;
    startLoading();
    preview.src = previewURL;
  }, 150);
}

const labels = {
  share: t("共有"),
  copy: t("URLコピー"),
  google: t("Googleのお気に入り"),
  feed: "RSS / Atom",
  social: t("SNSフォロー"),
  language: t("言語切替"),
  "color-mode": t("外観切替"),
  contact: t("お問い合わせ"),
  privacy: t("プライバシー"),
  terms: t("利用規約"),
  search: t("検索"),
  help: t("独自項目"),
};
function visibleRows(list) {
  return [...list.children].filter((row) => !row.hidden);
}

function syncOrderButtons() {
  for (const list of itemOptions.querySelectorAll(".item-group")) {
    const rows = visibleRows(list);
    for (const [index, row] of rows.entries()) {
      const button = row.querySelector("button[data-move]");
      button.hidden = rows.length < 2;
      button.setAttribute("aria-disabled", String(index === 0));
    }
  }
}

for (const [group, name, groupIds] of groups) {
  const section = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = name;
  const list = document.createElement("div");
  list.className = "item-group";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", name);
  itemGroups.set(group, list);
  section.append(heading, list);
  itemOptions.append(section);
  for (const id of groupIds) {
    const name = labels[id];
    const row = document.createElement("div");
    row.className = "item-row";
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.dataset.item = id;
    check.defaultChecked = true;
    label.append(check, name);
    row.append(label);
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.move = "-1";
    button.textContent = "↑";
    const action = ja ? name + "を上へ" : "Move " + name + " up";
    button.setAttribute("aria-label", action);
    button.title = action;
    button.addEventListener("click", () => {
      const parent = row.parentElement;
      const rows = visibleRows(parent);
      const other = rows[rows.indexOf(row) - 1];
      if (!other) return;
      parent.insertBefore(row, other);
      button.focus();
      changeSettings();
    });
    row.append(button);
    list.append(row);
    itemRows.set(id, row);
  }
}
function moveCustomRow() {
  const row = itemRows.get("help");
  const list = itemGroups.get(customSlot.value) ?? itemGroups.get("information");
  if (row.parentElement !== list) list.append(row);
}
function resetOrder() {
  moveCustomRow();
  for (const id of ids) {
    const row = itemRows.get(id);
    row.parentElement.append(row);
  }
}
integration.addEventListener("submit", (event) => event.preventDefault());
configEnabled.addEventListener("change", () => {
  if (configEnabled.checked) {
    if (placement.value === "bottom-right") placement.value = "inherit";
    if (!themeMode.value) themeMode.value = "inherit";
  }
});
integration.addEventListener("change", changeSettings);
distribution.addEventListener("change", renderIntegration);
document.querySelector("#reset-integration").addEventListener("click", () => {
  integration.reset();
  distribution.selectedIndex = 0;
  resetOrder();
  appliedConfig = "{}";
  configInput.value = appliedConfig;
  configStatus.textContent = "";
  resetMetadata();
  resetStyles();
  changeSettings();
});
syncItemControls();

function applyConfig() {
  try {
    const data = JSON.parse(configInput.value);
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw new Error("Expected object");
    const serialized = JSON.stringify(data);
    if (new TextEncoder().encode(serialized).length > 64 * 1024) {
      configStatus.textContent = ja ? "JSONは64KiB以内にしてください。" : "JSON must be at most 64 KiB.";
      return false;
    }
    appliedConfig = serialized;
    configStatus.textContent = ja ? "JSONを反映しました。" : "JSON applied.";
    changeSettings();
    return true;
  } catch {
    configStatus.textContent = ja ? "JSONオブジェクトを指定してください。" : "Enter a valid JSON object.";
  }
  return false;
}
document.querySelector("#apply-config").addEventListener("click", applyConfig);
configInput.addEventListener("input", applyConfig);
document.querySelector("#generate-config").addEventListener("click", () => {
  const { attributes } = settings(false);
  let data;
  try {
    data = JSON.parse(configInput.value);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
  } catch {
    configStatus.textContent = ja ? "JSONオブジェクトを指定してください。" : "Enter a valid JSON object.";
    return;
  }
  for (const key of ["placement", "placement-target", "include", "theme-color-mode", "custom"]) delete data[key];
  for (const [key, value] of Object.entries(attributes)) {
    const id = key.slice(5);
    data[id] = value;
  }
  configInput.value = JSON.stringify(data, null, 2);
  applyConfig();
});
document.querySelector("#copy-config").addEventListener("click", () =>
  applyConfig() && copyCode(configInput, configStatus, "JSON"),
);

document.querySelector("#download-config").addEventListener("click", () => {
  if (!applyConfig()) return;
  const url = URL.createObjectURL(new Blob([appliedConfig], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "corsage.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function applyStyles() {
  const doc = getPreviewDocument();
  if (doc) {
    doc.getElementById("preview-custom-css")?.remove();
    if (appliedCSS) {
      const style = doc.createElement("style");
      style.id = "preview-custom-css";
      style.textContent = appliedCSS;
      doc.head.append(style);
    }
  }
  renderIntegration();
}

function compileCSS(source) {
  // Use the browser parser, not string splitting. Constructed sheets ignore @import.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(source);
  return [...sheet.cssRules]
    .filter(
      (rule) =>
        !(rule instanceof CSSStyleRule) ||
        rule.style.length ||
        rule.cssRules?.length,
    )
    .map((rule) => rule.cssText)
    .join("\n");
}

function applyEditedStyles() {
  const css = compileCSS(cssInput.value);
  // Integration code embeds CSS in HTML; never emit a raw closing style tag.
  if (/<\/style/i.test(css)) {
    cssStatus.textContent = t("style終了タグを含むCSSは使用できません。");
    return;
  }
  appliedCSS = css;
  applyStyles();
  cssStatus.textContent = t("CSSを反映しました。");
}

document.querySelector("#apply-css").addEventListener("click", applyEditedStyles);
stylePreset.addEventListener("change", () => {
  const id = stylePreset.value;
  if (id === "custom" && customCSS !== null) {
    cssInput.value = customCSS;
  } else if (id === "default") {
    cssInput.value = defaultCSS;
  } else if (Object.hasOwn(stylePresets, id)) {
    cssInput.value = presetCSS(id);
  } else return;
  applyEditedStyles();
});
cssInput.addEventListener("input", () => {
  customCSS = cssInput.value;
  stylePreset.querySelector('option[value="custom"]').disabled = false;
  stylePreset.querySelector('option[value="custom"]').hidden = false;
  stylePreset.value = "custom";
});

function resetStyles() {
  customCSS = null;
  const customOption = stylePreset.querySelector('option[value="custom"]');
  customOption.disabled = true;
  customOption.hidden = true;
  stylePreset.value = "default";
  cssInput.value = defaultCSS;
  appliedCSS = "";
  cssStatus.textContent = "";
  applyStyles();
}
document
  .querySelector("#reset-customizer")
  .addEventListener("click", resetStyles);

const metadataSelector = "[data-preview-metadata]";
function readMetadata(doc) {
  return [...doc.head.querySelectorAll(metadataSelector)]
    .map((node) => {
      const copy = node.cloneNode(true);
      copy.removeAttribute("data-preview-metadata");
      return copy.outerHTML;
    })
    .join("\n");
}

function parseMetadata(source) {
  const template = document.createElement("template");
  template.innerHTML = source;
  const nodes = [];
  for (const node of template.content.childNodes) {
    if (
      node.nodeType === Node.COMMENT_NODE ||
      (node.nodeType === Node.TEXT_NODE && !node.textContent.trim())
    )
      continue;
    if (
      node.nodeType !== Node.ELEMENT_NODE ||
      node.namespaceURI !== "http://www.w3.org/1999/xhtml"
    )
      throw new Error("Unsupported metadata");
    const tag = node.localName;
    const allowed = {
      title: [],
      meta: ["name", "property", "content"],
      link: ["rel", "href", "type", "hreflang", "title"],
      script: ["type"],
    }[tag];
    if (
      !Array.isArray(allowed) ||
      [...node.attributes].some((attr) => !allowed.includes(attr.name))
    )
      throw new Error("Unsupported metadata");
    if (tag === "link") {
      const rels = node.rel.toLowerCase().trim().split(/\s+/);
      if (
        rels.some(
          (rel) =>
            ![
              "alternate",
              "canonical",
              "me",
              "privacy-policy",
              "terms-of-service",
            ].includes(rel),
        )
      )
        throw new Error("Unsupported rel");
    }
    if (tag === "script") {
      if (node.getAttribute("type") !== "application/ld+json")
        throw new Error("Unsupported script");
      JSON.parse(node.textContent);
    }
    const clean = document.createElement(tag);
    for (const attr of node.attributes)
      clean.setAttribute(attr.name, attr.value);
    if (tag === "title" || tag === "script")
      clean.textContent = node.textContent;
    clean.setAttribute("data-preview-metadata", "");
    nodes.push(clean);
  }
  return nodes;
}

function applyMetadata(doc) {
  if (editedHead === null) {
    headInput.value = readMetadata(doc);
    return;
  }
  const nodes = parseMetadata(editedHead);
  // Keep the sample preview's own alternate pointed at its other language.
  // Other user-supplied hreflang entries remain unchanged.
  for (const node of nodes) {
    if (
      node.localName !== "link" ||
      !node.relList.contains("alternate") ||
      !node.hreflang
    )
      continue;
    let href;
    try {
      href = new URL(node.getAttribute("href"), doc.baseURI);
    } catch {
      continue;
    }
    const current = new URL(doc.URL);
    if (href.origin !== current.origin || href.pathname !== current.pathname)
      continue;
    if (!["ja", "en"].includes(node.hreflang.toLowerCase())) continue;
    const lang = doc.documentElement.lang === "en" ? "ja" : "en";
    if (lang === "en") current.searchParams.set("lang", "en");
    else current.searchParams.delete("lang");
    node.hreflang = lang;
    node.href = current.href;
  }
  doc.head.querySelectorAll(metadataSelector).forEach((node) => node.remove());
  doc.head.append(...nodes);
  headInput.value = readMetadata(doc);
}

function guardPreviewNavigation(doc) {
  const root = doc.querySelector("#corsage-js")?.shadowRoot;
  root?.addEventListener(
    "submit",
    (event) => {
      if (!event.target.matches('[part~="item-search"]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.target.querySelector("input").value.trim())
        previewStatus.textContent = t("検索遷移はプレビューでは行いません。");
    },
    true,
  );
  root?.addEventListener(
    "change",
    (event) => {
      const select = event.target;
      if (select.localName !== "select") return;
      // Only language selectors navigate. Keep normal ja/en preview switching;
      // suppress other destinations and reset the selection.
      const selected = select.value;
      if (!selected) return;
      const link = [...doc.head.querySelectorAll("link[hreflang]")].find(
        (node) => node.href === selected,
      );
      const lang = link?.hreflang.toLowerCase();
      const languageSelect = ["言語", "Language"].includes(
        select.getAttribute("aria-label"),
      );
      if (languageSelect && (lang === "ja" || lang === "en")) {
        event.stopImmediatePropagation();
        const url = new URL(doc.URL);
        if (lang === "en") url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        startLoading();
        doc.defaultView.location.assign(url.href);
      } else if (languageSelect) {
        event.stopImmediatePropagation();
        select.value =
          [...select.options].find((option) => option.defaultSelected)?.value ??
          "";
      }
    },
    true,
  );
}

function resetMetadata() {
  editedHead = null;
  headStatus.textContent = "";
  const doc = getPreviewDocument();
  if (!doc) return;
  // Restore the original metadata by reloading the preview with its current settings.
  startLoading();
  preview.src = previewURL;
}

headApply.addEventListener("click", () => {
  const doc = getPreviewDocument();
  if (!doc) return;
  try {
    parseMetadata(headInput.value);
    editedHead = headInput.value;
    const dialog = doc
      .querySelector("#corsage-js")
      ?.shadowRoot?.querySelector("dialog");
    if (dialog?.open) dialog.close();
    applyMetadata(doc);
    headStatus.textContent = t("メタデータを反映しました。");
  } catch {
    headStatus.textContent = t(
      "対応するメタデータ要素・属性だけを指定してください。",
    );
  }
});
headReset.addEventListener("click", resetMetadata);

function openPreview() {
  const doc = getPreviewDocument();
  const root = doc?.querySelector("#corsage-js")?.shadowRoot;
  if (!root || root.querySelector("dialog")?.open) return;
  (
    doc.querySelector(".site-menu") ?? root.querySelector('[part~="trigger"]')
  )?.click();
}

function startLoading() {
  clearTimeout(loadTimer);
  openButton.disabled = true;
  headApply.disabled = true;
  headReset.disabled = true;
  previewStatus.textContent = t("プレビューを読み込み中…");
  loadTimer = setTimeout(() => {
    previewStatus.textContent = t(
      "プレビューを読み込めませんでした。再読み込みしてください。",
    );
  }, 10000);
}

function previewReady() {
  let doc = getPreviewDocument();
  if (!doc) {
    // Accept only a language change of the expected preview, never another page or stale settings.
    const candidate = preview.contentDocument;
    if (!candidate) return;
    const expected = new URL(previewURL);
    const actual = new URL(candidate.URL);
    const lang = actual.searchParams.get("lang");
    if (lang !== null && lang !== "en") return;
    expected.searchParams.delete("lang");
    actual.searchParams.delete("lang");
    if (expected.href !== actual.href) return;
    previewURL = candidate.URL;
    previewLanguage = lang === "en" ? "en" : "ja";
    doc = candidate;
  }
  clearTimeout(loadTimer);
  if (!doc.querySelector("#corsage-js")?.shadowRoot) {
    previewStatus.textContent = t(
      "プレビューを利用できません。対応ブラウザで再読み込みしてください。",
    );
    return;
  }
  applyMetadata(doc);
  guardPreviewNavigation(doc);
  applyStyles();
  headInput.disabled = false;
  headApply.disabled = false;
  headReset.disabled = false;
  openButton.disabled = false;
  previewStatus.textContent = "";
}
preview.addEventListener("load", previewReady);
startLoading();
if (getPreviewDocument()?.readyState === "complete") previewReady();
openButton.addEventListener("click", openPreview);

async function copyCode(source, message, label) {
  try {
    await navigator.clipboard.writeText(source.value);
    message.textContent = ja
      ? label + "をコピーしました。"
      : label + " copied.";
  } catch {
    source.focus();
    source.select();
    message.textContent = ja
      ? label + "を選択しました。手動でコピーしてください。"
      : label + " selected. Copy manually.";
  }
}
document
  .querySelector("#copy-integration")
  .addEventListener("click", () =>
    (!configEnabled.checked || applyConfig()) &&
      copyCode(integrationCode, integrationStatus, t("導入コード")),
  );
applyStyles();
