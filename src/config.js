import { httpUrl } from "./discovery.js";

export async function loadConfig(value, base) {
  const url = httpUrl(value, base);
  if (!url) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url.href, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw new Error("Invalid configuration");
    const base = httpUrl(response.url || url.href);
    if (!base) throw new Error("Invalid configuration URL");
    return { data, base: base.href };
  } catch (error) {
    console.warn("CorsageJS: configuration could not load", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function mergeSettings(attributes, config) {
  const settings = {};
  for (const key of ["include", "placement", "theme-color-mode", "placement-target", "custom"]) {
    const attribute = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    if (Object.hasOwn(attributes, attribute)) settings[key] = attributes[attribute];
    else if (typeof config?.data[key] === "string") settings[key] = config.data[key];
  }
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
