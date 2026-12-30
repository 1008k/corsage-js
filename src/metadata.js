import { httpUrl } from "./discovery.js";
// Tabler Icons (MIT), upstream ee6275cfcf4b3b656d5615ec1f0916053fe626a5; see LICENSE.
const brandPaths = {
  x: "M4 4l11.733 16h4.267l-11.733 -16l-4.267 0 M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772",
  facebook:
    "M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3",
  instagram:
    "M3 7a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4l0 -10 M8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 0 0 -7 0 M17 7v.01",
  pinterest:
    "M8 20l4 -9 M10.7 14c.437 1.263 1.43 2 2.55 2c2.071 0 3.75 -1.554 3.75 -4a5 5 0 1 0 -9.7 1.7 M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0",
  youtube:
    "M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8 M10 9l5 3l-5 3l0 -6",
  threads:
    "M19 7.5c-1.333 -3 -3.667 -4.5 -7 -4.5c-5 0 -8 2.5 -8 9s3.5 9 8 9s7 -3 7 -5s-1 -5 -7 -5c-2.5 0 -3 1.25 -3 2.5c0 1.5 1 2.5 2.5 2.5c2.5 0 3.5 -1.5 3.5 -5s-2 -4 -3 -4s-1.833 .333 -2.5 1",
  bluesky:
    "M6.335 5.144c-1.654 -1.199 -4.335 -2.127 -4.335 .826c0 .59 .35 4.953 .556 5.661c.713 2.463 3.13 2.75 5.444 2.369c-4.045 .665 -4.889 3.208 -2.667 5.41c1.03 1.018 1.913 1.59 2.667 1.59c2 0 3.134 -2.769 3.5 -3.5c.333 -.667 .5 -1.167 .5 -1.5c0 .333 .167 .833 .5 1.5c.366 .731 1.5 3.5 3.5 3.5c.754 0 1.637 -.571 2.667 -1.59c2.222 -2.203 1.378 -4.746 -2.667 -5.41c2.314 .38 4.73 .094 5.444 -2.369c.206 -.708 .556 -5.072 .556 -5.661c0 -2.953 -2.68 -2.025 -4.335 -.826c-2.293 1.662 -4.76 5.048 -5.665 6.856c-.905 -1.808 -3.372 -5.194 -5.665 -6.856",
  linkedin:
    "M8 11v5 M8 8v.01 M12 16v-5 M16 16v-3a2 2 0 1 0 -4 0 M3 7a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4l0 -10",
  github:
    "M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5",
  tiktok:
    "M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917",
  line: "M21 10.663c0 -4.224 -4.041 -7.663 -9 -7.663s-9 3.439 -9 7.663c0 3.783 3.201 6.958 7.527 7.56c1.053 .239 .932 .644 .696 2.133c-.039 .238 -.184 .932 .777 .512c.96 -.42 5.18 -3.201 7.073 -5.48c1.304 -1.504 1.927 -3.029 1.927 -4.715v-.01",
};
export const brandPath = (id) =>
  Object.hasOwn(brandPaths, id) ? brandPaths[id] : undefined;
const rules = [
  [
    "x",
    "X",
    ["x.com", "twitter.com"],
    /^\/[A-Za-z0-9_]{1,15}\/?$/i,
    /^(home|search|explore|intent|share|settings|i)$/i,
  ],
  [
    "facebook",
    "Facebook",
    ["facebook.com"],
    /^\/(?:[\w.-]+|profile\.php)\/?$/i,
    /^(share|sharer|watch|reel|groups|events|login|help|pages)$/i,
  ],
  [
    "instagram",
    "Instagram",
    ["instagram.com"],
    /^\/[\w.]+\/?$/i,
    /^(p|reel|reels|stories|explore|accounts|direct)$/i,
  ],
  [
    "pinterest",
    "Pinterest",
    ["pinterest.com", "pinterest.jp"],
    /^\/[\w-]+\/?$/i,
    /^(pin|search|ideas|today)$/i,
  ],
  [
    "youtube",
    "YouTube",
    ["youtube.com"],
    /^\/(?:@[^/]+|(?:channel|c|user)\/[^/]+)\/?$/i,
  ],
  ["threads", "Threads", ["threads.net", "threads.com"], /^\/@[\w.]+\/?$/i],
  ["bluesky", "Bluesky", ["bsky.app"], /^\/profile\/[^/]+\/?$/i],
  ["linkedin", "LinkedIn", ["linkedin.com"], /^\/(?:in|company)\/[\w%-]+\/?$/i],
  [
    "github",
    "GitHub",
    ["github.com"],
    /^\/[\w-]+\/?$/i,
    /^(topics|explore|marketplace|search|settings|login|orgs|features|pulls|issues|notifications|sponsors|collections|trending|join)$/i,
  ],
  ["tiktok", "TikTok", ["tiktok.com"], /^\/@[\w.]+\/?$/i],
  ["line", "LINE", ["lin.ee"], /^\/[\w-]+\/?$/i],
  ["line", "LINE", ["line.me"], /^\/R\/ti\/p\/@[\w.-]+\/?$/i],
];
export function classify(url, explicit = false) {
  for (const [id, name, hosts, path, excluded] of rules) {
    if (
      !hosts.some(
        (host) =>
          url.hostname === host ||
          url.hostname === "www." + host ||
          (id === "linkedin" && /^[a-z]{2}\.linkedin\.com$/.test(url.hostname)),
      )
    )
      continue;
    if (!path.test(url.pathname) || excluded?.test(url.pathname.split("/")[1]))
      return null;
    if (
      id === "facebook" &&
      /^\/profile\.php\/?$/i.test(url.pathname) &&
      !/^\d+$/.test(url.searchParams.get("id") || "")
    )
      return null;
    return { id, name };
  }
  // An @handle path alone cannot identify a Mastodon server.
  return explicit ? { id: "link", name: url.hostname } : null;
}
function publisherNodes(doc) {
  const nodes = [];
  function visit(value) {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;
    nodes.push(value);
    if (value["@graph"]) visit(value["@graph"]);
    if (
      [value["@type"]].flat().includes("WebSite") &&
      value.publisher &&
      typeof value.publisher === "object"
    )
      visit(value.publisher);
  }
  for (const script of doc.querySelectorAll(
    'script[type="application/ld+json"]',
  )) {
    try {
      visit(JSON.parse(script.textContent));
    } catch {}
  }
  const types = (node, type) => [node?.["@type"]].flat().includes(type);
  const valid = (node) => types(node, "Organization") || types(node, "Person");
  const publishers = new Set();
  const pageOrigin = new URL(doc.URL).origin;
  const identity = (value) => httpUrl(value, doc.baseURI)?.href;
  for (const site of nodes.filter((node) => types(node, "WebSite"))) {
    const siteUrl = httpUrl(site.url, doc.baseURI);
    if (siteUrl && siteUrl.origin !== pageOrigin) continue;
    const p = site.publisher;
    if (valid(p)) publishers.add(p);
    else if (p?.["@id"]) {
      const id = identity(p["@id"]);
      if (id && new URL(id).origin === pageOrigin)
        for (const n of nodes)
          if (identity(n["@id"]) === id && valid(n)) publishers.add(n);
    }
  }
  if (!publishers.size)
    for (const n of nodes.filter(valid)) {
      const url = httpUrl(n.url, doc.baseURI);
      if (url?.origin === pageOrigin && url.pathname === "/") publishers.add(n);
    }
  const canonical = (value) =>
    Array.isArray(value)
      ? value.map(canonical)
      : value && typeof value === "object"
        ? Object.fromEntries(
            Object.keys(value)
              .sort()
              .map((k) => [k, canonical(value[k])]),
          )
        : value;
  const identities = new Map();
  for (const publisher of publishers) {
    const id = identity(publisher["@id"]);
    const key =
      id && new URL(id).origin === pageOrigin
        ? id
        : JSON.stringify(canonical(publisher));
    const members = identities.get(key) || [];
    members.push(publisher);
    identities.set(key, members);
  }
  return identities.size === 1 ? [...identities.values()][0] : [];
}
export function publisherProfiles(doc, publishers = publisherNodes(doc)) {
  return publishers.flatMap((publisher) =>
    [publisher.sameAs].flat().filter((v) => typeof v === "string"),
  );
}
export function discoverContact(doc, publishers = publisherNodes(doc)) {
  const urls = new Set();
  for (const publisher of publishers)
    for (const point of [publisher.contactPoint].flat()) {
      if (![point?.["@type"]].flat().includes("ContactPoint")) continue;
      const url = httpUrl(point.url, doc.baseURI);
      if (url) urls.add(url.href);
    }
  return urls.size === 1 ? [...urls][0] : null;
}
export { publisherNodes };
export function discoverSocial(doc, publishers, configured) {
  const result = [],
    seen = new Set();
  function add(value, explicit = false, expected) {
    const url = httpUrl(value, doc.baseURI);
    if (!url) return;
    const service = classify(url, explicit);
    if (!service || (expected && service.id !== expected)) return;
    const path = url.pathname.replace(/\/$/, "");
    const host = url.hostname.replace(/^www\./, "");
    const key =
      service.id +
      ":" +
      (service.id === "x" || service.id === "threads"
        ? path.toLowerCase()
        : service.id === "facebook"
          ? path.toLowerCase() +
            (/^\/profile\.php$/i.test(path)
              ? ":" + url.searchParams.get("id")
              : "")
          : service.id === "link"
            ? url.href
            : host + path);
    if (seen.has(key)) return;
    seen.add(key);
    result.push({ ...service, url: url.href });
  }
  if (configured !== undefined) {
    if (configured === null || !configured.length) return result;
    for (const value of configured) add(value, true);
    if (result.length) return result;
  }
  for (const n of doc.head.querySelectorAll(
    'meta[name="twitter:site"],meta[property="twitter:site"]',
  )) {
    const handle = n.content.replace(/^@/, "");
    if (/^[A-Za-z0-9_]{1,15}$/.test(handle))
      add("https://x.com/" + handle, false, "x");
  }
  for (const n of doc.head.querySelectorAll(
    'meta[property="article:publisher"]',
  ))
    add(n.content, false, "facebook");
  for (const n of doc.querySelectorAll(
    'head link[rel~="me" i],body a[rel~="me" i]',
  ))
    add(n.getAttribute("href"), true);
  for (const value of publisherProfiles(doc, publishers)) add(value);
  return result;
}
