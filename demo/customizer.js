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
const values = new Map();

function apply() {
  const roots = [document.documentElement, preview.contentDocument?.documentElement];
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
}

function update(field) {
  const value = field.input.value.trim();
  // Reject declaration delimiters rather than exporting multiple CSS declarations.
  const valid = !value || (!/[;{}]/.test(value) && CSS.supports(field.property, value));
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

async function previewReady() {
  const frame = preview.contentWindow;
  if (!frame?.document.querySelector('script[src="../dist/corsage.js"]')) return;
  await frame.customElements.whenDefined("web-corsage");
  if (frame !== preview.contentWindow) return;
  apply();
  openButton.disabled = false;
}
preview.addEventListener("load", () => {
  openButton.disabled = true;
  void previewReady();
});
if (preview.contentDocument?.readyState === "complete") void previewReady();
openButton.addEventListener("click", () => {
  const root = preview.contentDocument?.querySelector("web-corsage")?.shadowRoot;
  if (!root?.querySelector("dialog")?.open) root?.querySelector('[part~="trigger"]')?.click();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = "CSSをコピーしました。";
  } catch {
    output.focus();
    output.select();
    status.textContent = "CSSを選択しました。手動でコピーしてください。";
  }
});
apply();
