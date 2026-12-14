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
  share: "actions",
  copy: "actions",
  google: "follow",
  feed: "follow",
  social: "follow",
  language: "settings",
  "color-mode": "settings",
  contact: "information",
  privacy: "information",
  terms: "information",
};
export function compose(options, children) {
  const entry = (id, node) => ({
    id,
    node,
    group:
      node?.getAttribute("slot") === "actions"
        ? "actions"
        : Object.hasOwn(groups, id)
          ? groups[id]
          : "custom",
  });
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
