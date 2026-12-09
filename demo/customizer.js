const ja = document.documentElement.lang === "ja";
const english = {
  "独自項目": "Custom item",
  "メタデータを反映しました。": "Metadata applied.",
  "対応するメタデータ要素・属性だけを指定してください。": "Use only supported metadata elements and attributes.",
  "導入コード": "Integration code",
  "背景色": "Background",
  "文字・アイコン色": "Text and icon color",
  "強調色": "Accent color",
  "境界色": "Border color",
  "角丸": "Border radius",
  "影": "Shadow",
  "アイコンサイズ": "Icon size",
  "項目間隔": "Item gap",
  "固定配置の余白": "Fixed placement offset",
  "モーダル背景色": "Backdrop color",
  "フォロー": "Follow",
  "設定": "Settings",
  "サイト情報": "Site information",
  "共有": "Share",
  "URLコピー": "Copy URL",
  "Googleのお気に入り": "Google Favorites",
  "SNSフォロー": "Social links",
  "言語切替": "Language",
  "外観切替": "Appearance",
  "プライバシー": "Privacy",
  "利用規約": "Terms of service",
  "無効なCSS値です。標準値を使用します。": "Invalid CSS value. Using the default.",
  "プレビューを読み込み中…": "Loading preview…",
  "プレビューを読み込めませんでした。再読み込みしてください。": "Could not load preview. Reload the page.",
  "プレビューを利用できません。対応ブラウザで再読み込みしてください。": "Preview unavailable. Reload in a supported browser."
};
const t = text => ja ? text : english[text] ?? text;

const variables = [
  ["background", t("背景色"), "background", "Canvas", "#ffffff"],
  ["color", t("文字・アイコン色"), "color", "CanvasText", "#222222"],
  ["accent", t("強調色"), "color", "currentColor", "#4477aa"],
  ["border-color", t("境界色"), "border-top-color", "GrayText", "#888888"],
  ["border-radius", t("角丸"), "border-radius", ".75rem"],
  ["shadow", t("影"), "box-shadow", "0 10px 40px #0003"],
  ["icon-size", t("アイコンサイズ"), "width", "1.25rem"],
  ["gap", t("項目間隔"), "gap", ".5rem"],
  ["offset", t("固定配置の余白"), "padding-top", "1rem"],
  ["backdrop", t("モーダル背景色"), "background-color", "#0005", "#000000"],
];

const form = document.querySelector("#customizer-fields");
const preview = document.querySelector("#preview");
const openButton = document.querySelector("#open-preview");
const previewStatus = document.querySelector("#preview-status");
const headInput = document.querySelector("#preview-head");
const headApply = document.querySelector("#apply-head");
const headReset = document.querySelector("#reset-head");
const headStatus = document.querySelector("#head-status");
let editedHead = null;
const values = new Map();
const fields = [];
const integration = document.querySelector("#integration-fields");
const placement = document.querySelector("#placement");
const themeMode = document.querySelector("#theme-mode");
const useItems = document.querySelector("#use-items");
const itemOptions = document.querySelector("#item-options");
const customItem = document.querySelector("#custom-item");
const customRow = document.querySelector("#custom-item-row");
const integrationCode = document.querySelector("#integration-code");
const integrationStatus = document.querySelector("#integration-status");
const groups = [
  [t("共有"), ["share", "copy"]],
  [t("フォロー"), ["google", "rss", "social"]],
  [t("設定"), ["language", "theme", "help"]],
  [t("サイト情報"), ["privacy", "terms"]],
];
const ids = groups.flatMap(([, items]) => items);
const itemRows = new Map();
let previewURL = new URL(preview.getAttribute("src"), location.href).href;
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

function settings() {
  const attributes = {};
  const params = new URLSearchParams();
  if (placement.value !== "bottom-right") {
    params.set("placement", placement.value);
    if (placement.value === "target") attributes["data-target"] = "#site-header";
    else if (placement.value === "trigger") attributes["data-trigger"] = ".site-menu";
    else if (placement.value !== "element") attributes["data-position"] = placement.value;
  }
  if (themeMode.value) {
    attributes["data-theme"] = themeMode.value;
    params.set("theme", themeMode.value);
  }
  if (useItems.checked) {
    attributes["data-items"] = [...itemOptions.querySelectorAll("input:checked")].map(check => check.dataset.item).filter(id => id !== "help" || hasCustomItem()).join(" ");
    params.set("items", attributes["data-items"]);
  }
  if (hasCustomItem()) params.set("custom", "1");
  return { attributes, params };
}

function renderIntegration() {
  const { attributes } = settings();
  const attrs = Object.entries(attributes).map(([name, value]) => ' ' + name + '="' + value + '"').join("");
  const script = '<script src="/corsage.js" defer' + attrs + '></script>';
  const element = placement.value === "element"
    ? "\n<web-corsage>" + (customItem.checked ? '\n  <a data-item="help" href="#help">' + t("独自項目") + '</a>\n' : "") + "</web-corsage>"
    : "";
  const css = fields.filter(({ name }) => values.has(name))
    .map(({ name }) => "  " + name + ": " + values.get(name) + ";").join("\n");
  integrationCode.value = script + element + (css ? "\n<style>\nweb-corsage {\n" + css + "\n}\n</style>" : "");
  integrationStatus.textContent = "";
}

function hasCustomItem() {
  return placement.value === "element" && customItem.checked;
}

function syncItemControls() {
  itemOptions.hidden = !useItems.checked;
  customRow.hidden = placement.value !== "element";
  itemRows.get("help").hidden = !hasCustomItem();
  syncOrderButtons();
  document.querySelector("#trigger-hint").hidden = placement.value !== "trigger";
}

function changeSettings() {
  syncItemControls();
  renderIntegration();
  // Reload only the preview, because the library reads script attributes at startup.
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    const { params } = settings();
    const url = new URL("./preview.html", location.href);
    if (previewLanguage === "en") params.set("lang", "en");
    url.search = params.toString();
    if (url.href === previewURL) return;
    previewURL = url.href;
    startLoading();
    preview.src = previewURL;
  }, 150);
}

const labels = {share:t("共有"),copy:t("URLコピー"),google:t("Googleのお気に入り"),rss:"RSS / Atom",social:t("SNSフォロー"),language:t("言語切替"),theme:t("外観切替"),privacy:t("プライバシー"),terms:t("利用規約"),help:t("独自項目")};
function visibleRows(list) {
  return [...list.children].filter(row => !row.hidden);
}

function syncOrderButtons() {
  for (const list of itemOptions.querySelectorAll(".item-group")) {
    const rows = visibleRows(list);
    for (const [index, row] of rows.entries()) {
      for (const button of row.querySelectorAll("button[data-move]")) {
        const next = index + Number(button.dataset.move);
        button.setAttribute("aria-disabled", String(next < 0 || next >= rows.length));
      }
    }
  }
}

for (const [name, groupIds] of groups) {
  const section = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = name;
  const list = document.createElement("div");
  list.className = "item-group";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", name);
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
    if (groupIds.length > 1) {
      for (const [direction, symbol] of [[-1, "↑"], [1, "↓"]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.move = String(direction);
        button.textContent = symbol;
        const action = ja ? name + (direction < 0 ? "を上へ" : "を下へ") : "Move " + name + (direction < 0 ? " up" : " down");
        button.setAttribute("aria-label", action);
        button.title = action;
        button.addEventListener("click", () => {
          const rows = visibleRows(list);
          const other = rows[rows.indexOf(row) + direction];
          if (!other) return;
          if (direction < 0) list.insertBefore(row, other);
          else list.insertBefore(other, row);
          button.focus();
          changeSettings();
        });
        row.append(button);
      }
    }
    list.append(row);
    itemRows.set(id, row);
  }
}
function resetOrder() {
  for (const id of ids) {
    const row = itemRows.get(id);
    row.parentElement.append(row);
  }
}
integration.addEventListener("submit", event => event.preventDefault());
integration.addEventListener("change", changeSettings);
document.querySelector("#reset-integration").addEventListener("click", () => {
  integration.reset();
  resetOrder();
  resetMetadata();
  resetStyles();
  changeSettings();
});
syncItemControls();

function apply() {
  const roots = [document.documentElement, getPreviewDocument()?.documentElement];
  for (const root of roots) {
    if (!root) continue;
    for (const { name } of fields) {
      if (values.has(name)) root.style.setProperty(name, values.get(name));
      else root.style.removeProperty(name);
    }
  }
  renderIntegration();
}

function update(field) {
  const value = field.input.value.trim();
  // Reject declaration delimiters rather than exporting multiple CSS declarations.
  const valid = !value || (!/[;{}<>]/.test(value) && !/\/\*|\*\//.test(value) && CSS.supports(field.property, value) && (field.name !== "--corsage-icon-size" || CSS.supports("height", value)) && (field.name !== "--corsage-offset" || CSS.supports("top", "calc(" + value + " + 0px)")));
  field.input.setAttribute("aria-invalid", String(!valid));
  field.error.hidden = valid;
  if (value && valid) values.set(field.name, value);
  else values.delete(field.name);
  if (field.picker && /^#[0-9a-f]{6}$/i.test(value)) field.picker.value = value;
  apply();
}

for (const [id, label, property, placeholder, color] of variables) {
  const name = "--corsage-" + id;
  const row = document.createElement("div");
  row.className = "field";
  const caption = document.createElement("label");
  caption.htmlFor = name;
  caption.textContent = label;
  const code = document.createElement("code");
  code.textContent = name;
  const controls = document.createElement("div");
  controls.className = "value-row";
  const input = document.createElement("input");
  input.type = "text";
  input.id = name;
  input.placeholder = placeholder;
  input.autocomplete = "off";
  input.spellcheck = false;
  const error = document.createElement("span");
  error.id = name + "-error";
  error.className = "error";
  error.textContent = t("無効なCSS値です。標準値を使用します。");
  error.hidden = true;
  input.setAttribute("aria-describedby", error.id);
  const field = { name, property, input, error };
  controls.append(input);
  if (color) {
    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = color;
    picker.setAttribute("aria-label", ja ? label + "の色を選択" : "Choose " + label);
    picker.addEventListener("input", () => {
      input.value = picker.value;
      update(field);
    });
    field.picker = picker;
    controls.append(picker);
  }
  input.addEventListener("input", () => update(field));
  row.append(caption, code, controls, error);
  form.append(row);
  fields.push(field);
}

form.addEventListener("submit", (event) => event.preventDefault());
function resetStyles() {
  form.reset();
  values.clear();
  for (const field of fields) {
    field.input.value = "";
    field.input.setAttribute("aria-invalid", "false");
    field.error.hidden = true;
    if (field.picker) field.picker.value = variables.find(([id]) => "--corsage-" + id === field.name)[4];
  }
  apply();
}
document.querySelector("#reset-customizer").addEventListener("click", resetStyles);

const metadataSelector = "[data-preview-metadata]";
function readMetadata(doc) {
  return [...doc.head.querySelectorAll(metadataSelector)].map(node => {
    const copy = node.cloneNode(true);
    copy.removeAttribute("data-preview-metadata");
    return copy.outerHTML;
  }).join("\n");
}

function parseMetadata(source) {
  const template = document.createElement("template");
  template.innerHTML = source;
  const nodes = [];
  for (const node of template.content.childNodes) {
    if (node.nodeType === Node.COMMENT_NODE || (node.nodeType === Node.TEXT_NODE && !node.textContent.trim())) continue;
    if (node.nodeType !== Node.ELEMENT_NODE || node.namespaceURI !== "http://www.w3.org/1999/xhtml") throw new Error("Unsupported metadata");
    const tag = node.localName;
    const allowed = {
      title: [],
      meta: ["name", "property", "content"],
      link: ["rel", "href", "type", "hreflang", "title"],
      script: ["type"],
    }[tag];
    if (!Array.isArray(allowed) || [...node.attributes].some(attr => !allowed.includes(attr.name))) throw new Error("Unsupported metadata");
    if (tag === "link") {
      const rels = node.rel.toLowerCase().trim().split(/\s+/);
      if (rels.some(rel => !["alternate", "canonical", "me", "privacy-policy", "terms-of-service"].includes(rel))) throw new Error("Unsupported rel");
    }
    if (tag === "script") {
      if (node.getAttribute("type") !== "application/ld+json") throw new Error("Unsupported script");
      JSON.parse(node.textContent);
    }
    const clean = document.createElement(tag);
    for (const attr of node.attributes) clean.setAttribute(attr.name, attr.value);
    if (tag === "title" || tag === "script") clean.textContent = node.textContent;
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
    if (node.localName !== "link" || !node.relList.contains("alternate") || !node.hreflang) continue;
    let href;
    try { href = new URL(node.getAttribute("href"), doc.baseURI); } catch { continue; }
    const current = new URL(doc.URL);
    if (href.origin !== current.origin || href.pathname !== current.pathname) continue;
    if (!["ja", "en"].includes(node.hreflang.toLowerCase())) continue;
    const lang = doc.documentElement.lang === "en" ? "ja" : "en";
    if (lang === "en") current.searchParams.set("lang", "en");
    else current.searchParams.delete("lang");
    node.hreflang = lang;
    node.href = current.href;
  }
  doc.head.querySelectorAll(metadataSelector).forEach(node => node.remove());
  doc.head.append(...nodes);
  headInput.value = readMetadata(doc);
}

function guardPreviewNavigation(doc) {
  const root = doc.querySelector("web-corsage")?.shadowRoot;
  root?.addEventListener("change", event => {
    const select = event.target;
    if (select.localName !== "select") return;
    // Only language and feed selectors navigate. Keep normal ja/en preview switching;
    // suppress other destinations and reset the selection.
    const selected = select.value;
    if (!selected) return;
    const link = [...doc.head.querySelectorAll("link[hreflang]")].find(node => node.href === selected);
    const lang = link?.hreflang.toLowerCase();
    const languageSelect = ["言語", "Language"].includes(select.getAttribute("aria-label"));
    if (languageSelect && (lang === "ja" || lang === "en")) {
      event.stopImmediatePropagation();
      const url = new URL(doc.URL);
      if (lang === "en") url.searchParams.set("lang", "en");
      else url.searchParams.delete("lang");
      startLoading();
      doc.defaultView.location.assign(url.href);
    } else if (select.getAttribute("aria-label") === "RSS / Atom" || select.getAttribute("aria-label") === "言語" || select.getAttribute("aria-label") === "Language") {
      event.stopImmediatePropagation();
      select.value = [...select.options].find(option => option.defaultSelected)?.value ?? "";
    }
  }, true);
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
    const dialog = doc.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog");
    if (dialog?.open) dialog.close();
    applyMetadata(doc);
    headStatus.textContent = t("メタデータを反映しました。");
  } catch {
    headStatus.textContent = t("対応するメタデータ要素・属性だけを指定してください。");
  }
});
headReset.addEventListener("click", resetMetadata);

function openPreview() {
  const doc = getPreviewDocument();
  const root = doc?.querySelector("web-corsage")?.shadowRoot;
  if (!root || root.querySelector("dialog")?.open) return;
  (doc.querySelector(".site-menu") ?? root.querySelector('[part~="trigger"]'))?.click();
}

function startLoading() {
  clearTimeout(loadTimer);
  openButton.disabled = true;
  headApply.disabled = true;
  headReset.disabled = true;
  previewStatus.textContent = t("プレビューを読み込み中…");
  loadTimer = setTimeout(() => {
    previewStatus.textContent = t("プレビューを読み込めませんでした。再読み込みしてください。");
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
  if (!doc.querySelector("web-corsage")?.shadowRoot) {
    previewStatus.textContent = t("プレビューを利用できません。対応ブラウザで再読み込みしてください。");
    return;
  }
  applyMetadata(doc);
  guardPreviewNavigation(doc);
  apply();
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
    message.textContent = ja ? label + "をコピーしました。" : label + " copied.";
  } catch {
    source.focus();
    source.select();
    message.textContent = ja ? label + "を選択しました。手動でコピーしてください。" : label + " selected. Copy manually.";
  }
}
document.querySelector("#copy-integration").addEventListener("click", () => copyCode(integrationCode, integrationStatus, t("導入コード")));
apply();
