import { httpUrl } from "./discovery.js";

export const MAX_CONFIG_BYTES = 64 * 1024;

function parseConfig(text, base) {
  if (text.length > MAX_CONFIG_BYTES || new TextEncoder().encode(text).length > MAX_CONFIG_BYTES)
    throw new Error("Configuration exceeds 64 KiB");
  const data = JSON.parse(text);
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Invalid configuration");
  return { data, base };
}

async function readConfig(response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty configuration");
  const decoder = new TextDecoder();
  let size = 0, text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > MAX_CONFIG_BYTES) {
        void reader.cancel().catch(() => {});
        throw new Error("Configuration exceeds 64 KiB");
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function loadConfig(value, base, doc) {
  if (typeof value !== "string" || !value.trim()) return null;
  value = value.trim();
  try {
    if (value.startsWith("#")) {
      const node = doc?.getElementById(value.slice(1));
      if (node?.localName !== "script" || node.getAttribute("type") !== "application/json")
        throw new Error("Invalid inline configuration");
      return { ...parseConfig(node.textContent, base), inline: true };
    }
    const url = httpUrl(value, base);
    if (!url) throw new Error("Invalid configuration URL");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(url.href, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const finalURL = httpUrl(response.url || url.href);
      if (!finalURL) throw new Error("Invalid configuration URL");
      return parseConfig(await readConfig(response), finalURL.href);
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  } catch (error) {
    console.warn("CorsageJS: configuration could not load", error);
    return null;
  }
}

export function mergeSettings(attributes, config) {
  const settings = {};
  for (const key of ["include", "placement", "theme-color-mode", "placement-target", "custom"]) {
    const attribute = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    if (Object.hasOwn(attributes, attribute)) settings[key] = attributes[attribute];
    else if (
      typeof config?.data[key] === "string" &&
      (config.inline || !["placement-target", "custom", "theme-color-mode"].includes(key))
    ) settings[key] = config.data[key];
  }
  if (!config?.inline && !Object.hasOwn(attributes, "placement") &&
      ["inline", "trigger"].includes(settings.placement))
    delete settings.placement;
  for (const key of ["placement-target", "custom"]) {
    if (settings[key] === "") delete settings[key];
  }
  for (const key of ["social", "contact", "privacy", "terms"]) {
    const value = configValue(config, key);
    if (value !== undefined) settings[key] = value;
  }
  return settings;
}

export function configValue(config, id) {
  if (!["social", "contact", "privacy", "terms"].includes(id)) return undefined;
  if (!config || !Object.hasOwn(config.data, id)) return undefined;
  const value = config.data[id];
  if (value === null) return null;
  if (id === "social") {
    if (!Array.isArray(value)) return undefined;
    if (!value.length) return [];
    const urls = value.map((v) => httpUrl(v, config.base)?.href).filter(Boolean);
    return urls.length ? urls : undefined;
  }
  return httpUrl(value, config.base)?.href;
}
