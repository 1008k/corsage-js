const variables = [
  ["background", "背景色", "background", "Canvas", "#ffffff"],
  ["color", "文字・アイコン色", "color", "CanvasText", "#222222"],
  ["accent", "強調色", "color", "currentColor", "#4477aa"],
  ["border-color", "境界色", "border-top-color", "GrayText", "#888888"],
  ["border-radius", "角丸", "border-radius", ".75rem"],
  ["shadow", "影", "box-shadow", "0 10px 40px #0003"],
  ["icon-size", "アイコンサイズ", "width", "1.25rem"],
  ["gap", "項目間隔", "gap", ".5rem"],
  ["offset", "固定配置の余白", "padding-top", "1rem"],
  ["backdrop", "モーダル背景色", "background-color", "#0005", "#000000"],
];

const form = document.querySelector("#customizer-fields");
const preview = document.querySelector("#preview");
const openButton = document.querySelector("#open-preview");
const previewStatus = document.querySelector("#preview-status");
const values = new Map();
const fields = [];
const integration = document.querySelector("#integration-fields");
const placement = document.querySelector("#placement");
const themeMode = document.querySelector("#theme-mode");
const useItems = document.querySelector("#use-items");
const items = document.querySelector("#items");
const customItem = document.querySelector("#custom-item");
const customRow = document.querySelector("#custom-item-row");
const integrationCode = document.querySelector("#integration-code");
const integrationStatus = document.querySelector("#integration-status");
const ids = ["share", "copy", "google", "rss", "social", "language", "theme", "privacy", "terms", "help"];
const tokens = value => [...new Set(value.trim().split(/\s+/).filter(id => ids.includes(id)))];
const excludeChecks = new Map();
let previewURL = new URL("./preview.html", location.href).href;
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
    attributes["data-items"] = tokens(items.value).join(" ");
    params.set("items", attributes["data-items"]);
  }
  const excluded = ids.filter(id => excludeChecks.get(id)?.value === "exclude");
  if (excluded.length) {
    attributes["data-exclude"] = excluded.join(" ");
    params.set("exclude", attributes["data-exclude"]);
  }
  if (placement.value === "element" && customItem.checked) params.set("custom", "1");
  return { attributes, params };
}

function renderIntegration() {
  const { attributes } = settings();
  const attrs = Object.entries(attributes).map(([name, value]) => ' ' + name + '="' + value + '"').join("");
  const script = '<script src="/corsage.js" defer' + attrs + '></script>';
  const element = placement.value === "element"
    ? "\n<web-corsage>" + (customItem.checked ? '\n  <a data-item="help" href="#help">独自項目</a>\n' : "") + "</web-corsage>"
    : "";
  const css = fields.filter(({ name }) => values.has(name))
    .map(({ name }) => "  " + name + ": " + values.get(name) + ";").join("\n");
  integrationCode.value = script + element + (css ? "\n<style>\nweb-corsage {\n" + css + "\n}\n</style>" : "");
  integrationStatus.textContent = "";
}

function syncItemControls() {
  items.disabled = !useItems.checked;
  customRow.hidden = placement.value !== "element";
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
    url.search = params.toString();
    if (url.href === previewURL) return;
    previewURL = url.href;
    startLoading();
    preview.src = previewURL;
  }, 150);
}

const labels = ["共有", "URLコピー", "Googleのお気に入り", "RSS / Atom", "SNSフォロー", "言語切替", "外観切替", "プライバシー", "利用規約", "独自項目"];
for (const [index, id] of ids.entries()) {
  const label = document.createElement("label");
  label.textContent = labels[index] + " (" + id + ")";
  const select = document.createElement("select");
  select.setAttribute("aria-label", labels[index] + "の表示設定");
  select.dataset.item = id;
  select.append(new Option("自動", "auto"), new Option("除外", "exclude"));
  label.append(select);
  document.querySelector("#exclude-options").append(label);
  excludeChecks.set(id, select);
}
integration.addEventListener("submit", event => event.preventDefault());
integration.addEventListener("change", changeSettings);
items.addEventListener("input", changeSettings);
document.querySelector("#reset-integration").addEventListener("click", () => {
  integration.reset();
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
  error.textContent = "無効なCSS値です。標準値を使用します。";
  error.hidden = true;
  input.setAttribute("aria-describedby", error.id);
  const field = { name, property, input, error };
  controls.append(input);
  if (color) {
    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = color;
    picker.setAttribute("aria-label", label + "の色を選択");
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

function openPreview() {
  const doc = getPreviewDocument();
  const root = doc?.querySelector("web-corsage")?.shadowRoot;
  if (!root || root.querySelector("dialog")?.open) return;
  (doc.querySelector(".site-menu") ?? root.querySelector('[part~="trigger"]'))?.click();
}

function startLoading() {
  clearTimeout(loadTimer);
  openButton.disabled = true;
  previewStatus.textContent = "プレビューを読み込み中…";
  loadTimer = setTimeout(() => {
    previewStatus.textContent = "プレビューを読み込めませんでした。再読み込みしてください。";
  }, 10000);
}

function previewReady() {
  const doc = getPreviewDocument();
  if (!doc) return;
  clearTimeout(loadTimer);
  if (!doc.querySelector("web-corsage")?.shadowRoot) {
    previewStatus.textContent = "プレビューを利用できません。対応ブラウザで再読み込みしてください。";
    return;
  }
  apply();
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
    message.textContent = label + "をコピーしました。";
  } catch {
    source.focus();
    source.select();
    message.textContent = label + "を選択しました。手動でコピーしてください。";
  }
}
document.querySelector("#copy-integration").addEventListener("click", () => copyCode(integrationCode, integrationStatus, "導入コード"));
apply();
