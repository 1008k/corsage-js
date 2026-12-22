export function httpUrl(value, base) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, base);
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}
const searchTerms = "{searchTerms}";

export function searchTemplate(value, base) {
  const url = httpUrl(value, base);
  if (!url || !value.includes(searchTerms)) return null;
  // Restrict substitutions to query values so input cannot change the destination.
  const count = (text) => text.split(searchTerms).length - 1;
  const total = count(value);
  const query = value.split("#", 1)[0];
  const start = query.indexOf("?");
  if (start < 0 || count(query.slice(start + 1)) !== total) return null;
  let inValues = 0;
  for (const param of url.search.slice(1).split("&")) {
    const separator = param.indexOf("=");
    if (separator >= 0) inValues += count(param.slice(separator + 1));
  }
  return inValues === total && count(url.href) === total ? url.href : null;
}

export function searchUrl(template, value) {
  const query = value.trim();
  if (!query) return null;
  const encoded = new URLSearchParams({ q: query }).toString().slice(2);
  return template.replaceAll(searchTerms, encoded);
}

export function links(doc, rel) {
  return [...doc.head.querySelectorAll(`link[rel~="${rel}" i]`)];
}
export function canonical(doc) {
  return (
    links(doc, "canonical")
      .map((n) => httpUrl(n.getAttribute("href"), doc.baseURI))
      .find(Boolean) || httpUrl(doc.URL, doc.baseURI)
  );
}
export function googleUrl(host) {
  host = host.toLowerCase().replace(/\.$/, "");
  if (
    !host.includes(".") ||
    host.includes(":") ||
    /^(?:\d+\.){3}\d+$/.test(host) ||
    /(?:^|\.)(?:localhost|local|test|invalid|example)$/.test(host)
  )
    return null;
  const url = new URL("https://www.google.com/preferences/favorites");
  url.searchParams.set("q", host);
  return url.href;
}
export function tokens(value) {
  return value === undefined
    ? null
    : [...new Set(value.trim().split(/\s+/).filter(Boolean))];
}
export const groups = {
  search: "search",
  "color-mode": "settings",
  language: "settings",
  share: "actions",
  copy: "actions",
  google: "follow",
  feed: "follow",
  social: "follow",
  contact: "information",
  privacy: "information",
  terms: "information",
};
export function compose(options, children) {
  const entry = (id, node) => {
    const slot = node?.getAttribute("slot");
    return {
      id,
      node,
      group: slot && Object.values(groups).includes(slot)
        ? slot
        : Object.hasOwn(groups, id)
          ? groups[id]
          : "information",
    };
  };
  const entries = new Map(Object.keys(groups).map((id) => [id, entry(id)]));
  for (const node of children) {
    const id = node.getAttribute("data-item")?.trim() || null;
    if (id && (/\s/.test(id) || entries.get(id)?.node)) continue;
    entries.set(id ?? node, entry(id, node));
  }
  const order = tokens(options.include);
  return order === null
    ? [...entries.values()]
    : order.filter((id) => entries.has(id)).map((id) => entries.get(id));
}

const isFeed = (n) =>
  ["application/rss+xml", "application/atom+xml"].includes(
    n.type.toLowerCase(),
  );
function languageCode(value) {
  try {
    return Intl.getCanonicalLocales(value)[0];
  } catch {
    return undefined;
  }
}
export function feedItem(doc, alternates) {
  const current = languageCode(doc.documentElement.lang);
  let first = null;
  for (const n of alternates) {
    if (!isFeed(n)) continue;
    const url = httpUrl(n.getAttribute("href"), doc.baseURI);
    if (!url) continue;
    const item = {
      url: url.href,
      name: n.title || (n.type.toLowerCase().includes("rss") ? "RSS" : "Atom"),
    };
    first ??= item;
    if (current && languageCode(n.hreflang) === current) return item;
  }
  return first;
}
function languageName(code) {
  try {
    return new Intl.DisplayNames([code], { type: "language" }).of(code) || code;
  } catch {
    return code;
  }
}
export function languageItems(doc, alternates) {
  const result = new Map();
  for (const n of alternates) {
    if (isFeed(n)) continue;
    const code = languageCode(n.hreflang);
    const url = httpUrl(n.getAttribute("href"), doc.baseURI);
    if (!code || code.toLowerCase() === "x-default" || !url || result.has(code))
      continue;
    result.set(code, { url: url.href, name: languageName(code) });
  }
  const current = languageCode(doc.documentElement.lang);
  if (![...result.keys()].some((code) => code !== current)) return [];
  if (current && !result.has(current)) {
    const url = httpUrl(doc.URL, doc.baseURI);
    if (url)
      result.set(current, { url: url.href, name: languageName(current) });
  }
  return [...result].map(([code, value]) => ({
    ...value,
    current: code === current,
  }));
}
