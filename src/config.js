import { httpUrl } from "./discovery.js";

const requests = new Map();

export function loadConfig(value, base) {
  const url = httpUrl(value, base);
  if (!url) return Promise.resolve(null);
  if (!requests.has(url.href)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const request = (async () => {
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
        requests.delete(url.href);
        console.warn("CorsageJS: configuration could not load", error);
        return null;
      } finally {
        clearTimeout(timer);
      }
    })();
    requests.set(url.href, request);
  }
  return requests.get(url.href);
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
