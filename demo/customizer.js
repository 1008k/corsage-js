const variables = [
  ["background", "背景色", "background-color", "Canvas", "#ffffff"],
  ["color", "文字・アイコン色", "color", "CanvasText", "#222222"],
  ["accent", "強調色", "color", "currentColor", "#4477aa"],
  ["border-color", "境界色", "border-top-color", "GrayText", "#888888"],
  ["border-radius", "角丸", "border-radius", ".75rem"],
  ["shadow", "影", "box-shadow", "0 10px 40px #0003"],
  ["icon-size", "アイコンサイズ", "font-size", "1.25rem"],
  ["gap", "項目間隔", "gap", ".5rem"],
  ["offset", "固定配置の余白", "padding-top", "1rem"],
  ["backdrop", "モーダル背景色", "background-color", "#0005", "#000000"],
];

const form = document.querySelector("#customizer-fields");
const preview = document.querySelector("#preview");
const openButton = document.querySelector("#open-preview");
const output = document.querySelector("#custom-css");
const copyButton = document.querySelector("#copy-css");
const status = document.querySelector("#copy-status");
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
const itemChecks = new Map();
const excludeChecks = new Map();
let reopenPreview = false;
let previewURL = new URL("./preview.html", location.href).href;
let previewTimer;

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
  const excluded = ids.filter(id => excludeChecks.get(id)?.checked);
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
  integrationCode.value = script + element + (values.size ? "\n<style>\n" + output.value + "\n</style>" : "");
  integrationStatus.textContent = "";
}

function syncItemControls() {
  const selected = tokens(items.value);
  items.disabled = !useItems.checked;
  customRow.hidden = placement.value !== "element";
  for (const [id, check] of itemChecks) {
    check.disabled = !useItems.checked;
    check.checked = selected.includes(id);
  }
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
    reopenPreview ||= Boolean(getPreviewDocument()?.querySelector("web-corsage")?.shadowRoot?.querySelector("dialog")?.open);
    previewURL = url.href;
    openButton.disabled = true;
    preview.src = previewURL;
  }, 150);
}

function addCheck(container, id, map) {
  const label = document.createElement("label");
  const check = document.createElement("input");
  check.type = "checkbox";
  check.value = id;
  label.append(check, id);
  container.append(label);
  map.set(id, check);
  return check;
}

for (const id of ids) {
  const check = addCheck(document.querySelector("#item-options"), id, itemChecks);
  check.addEventListener("change", () => {
    const selected = tokens(items.value).filter(value => value !== id);
    if (check.checked) selected.push(id);
    items.value = selected.join(" ");
    changeSettings();
  });
  addCheck(document.querySelector("#exclude-options"), id, excludeChecks);
}
integration.addEventListener("submit", event => event.preventDefault());
integration.addEventListener("change", changeSettings);
items.addEventListener("input", changeSettings);
document.querySelector("#reset-integration").addEventListener("click", () => {
  integration.reset();
  changeSettings();
});
syncItemControls();

const values = new Map();

function apply() {
  const roots = [document.documentElement, getPreviewDocument()?.documentElement];
  for (const root of roots) {
    if (!root) continue;
    for (const { name } of fields) {
      if (values.has(name)) root.style.setProperty(name, values.get(name));
      else root.style.removeProperty(name);
    }
  }
  output.value = values.size
    ? "web-corsage {\n" + fields.filter(({ name }) => values.has(name))
        .map(({ name }) => "  " + name + ": " + values.get(name) + ";").join("\n") + "\n}"
    : "/* 標準スタイルを使用 */";
  copyButton.disabled = !values.size;
  status.textContent = "";
  renderIntegration();
}

function update(field) {
  const value = field.input.value.trim();
  // Reject declaration delimiters rather than exporting multiple CSS declarations.
  const valid = !value || (!/[;{}<>]/.test(value) && !/\/\*|\*\//.test(value) && CSS.supports(field.property, value));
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
document.querySelector("#reset-customizer").addEventListener("click", () => {
  form.reset();
  values.clear();
  for (const field of fields) {
    field.input.value = "";
    field.input.setAttribute("aria-invalid", "false");
    field.error.hidden = true;
    if (field.picker) field.picker.value = variables.find(([id]) => "--corsage-" + id === field.name)[4];
  }
  apply();
});

function openPreview() {
  const root = getPreviewDocument()?.querySelector("web-corsage")?.shadowRoot;
  if (!root?.querySelector("dialog")?.open) root?.querySelector('[part~="trigger"]')?.click();
}

async function previewReady() {
  const doc = getPreviewDocument();
  if (!doc) return;
  const frame = doc.defaultView;
  await frame.customElements.whenDefined("web-corsage");
  if (doc !== getPreviewDocument()) return;
  apply();
  openButton.disabled = false;
  if (reopenPreview) {
    reopenPreview = false;
    openPreview();
  }
}
preview.addEventListener("load", () => {
  openButton.disabled = true;
  void previewReady();
});
if (getPreviewDocument()?.readyState === "complete") void previewReady();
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
copyButton.addEventListener("click", () => copyCode(output, status, "CSS"));
document.querySelector("#copy-integration").addEventListener("click", () => copyCode(integrationCode, integrationStatus, "導入コード"));
apply();
