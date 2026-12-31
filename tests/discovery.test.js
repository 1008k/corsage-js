import { test, expect } from "bun:test";
import {
  httpUrl,
  searchTemplate,
  searchUrl,
  googleUrl,
  compose,
  feedItem,
  languageItems,
} from "../src/discovery.js";
import { classify, discoverSocial, publisherProfiles, discoverContact } from "../src/metadata.js";
test("URL safety", () => {
  expect(httpUrl("javascript:alert(1)", "https://example.com")).toBeNull();
  expect(httpUrl("https://a:b@example.com")).toBeNull();
  expect(httpUrl("/feed", "https://example.com").href).toBe(
    "https://example.com/feed",
  );
});
test("search templates accept HTTP(S) query values and reject other substitutions", () => {
  const base = "https://example.com/nested/page";
  expect(searchTemplate("./search?q={searchTerms}&lang=ja#results", base)).toBe(
    "https://example.com/nested/search?q={searchTerms}&lang=ja#results",
  );
  expect(searchTemplate("https://search.example/?q={searchTerms}", base)).toBe(
    "https://search.example/?q={searchTerms}",
  );
  for (const value of [
    undefined, null, false, "", " ", "/?q=word", "/?q=%7BsearchTerms%7D",
    "javascript:alert(1)?q={searchTerms}", "https://a:b@example.com/?q={searchTerms}",
    "https://{searchTerms}.example.com/", "https://{searchTerms}@example.com/?q={searchTerms}",
    "/{searchTerms}?q={searchTerms}", "/{searchTerms}/../?q={searchTerms}",
    "/?{searchTerms}=value", "/?q={searchTerms}#{searchTerms}",
  ]) {
    expect(searchTemplate(value, base)).toBeNull();
  }
});

test("search queries stay within the configured parameters", () => {
  const template = "https://example.com/?q={searchTerms}&lang=ja&again={searchTerms}#results";
  const query = "花 &+=/#?%{searchTerms}";
  const destination = new URL(searchUrl(template, " " + query + " "));
  expect(destination.origin).toBe("https://example.com");
  expect([...destination.searchParams]).toEqual([
    ["q", query], ["lang", "ja"], ["again", query],
  ]);
  expect(destination.hash).toBe("#results");
  expect(searchUrl(template, " 	 ")).toBeNull();
});

test("search follows the same item order and replacement rules", () => {
  const node = { getAttribute: (key) => key === "data-item" ? "search" : null };
  expect(compose({ include: "search privacy" }, [node])).toEqual([
    { id: "search", node, group: "search" },
    { id: "privacy", node: undefined, group: "information" },
  ]);
  expect(compose({ include: "copy" }, [node]).map((entry) => entry.id)).toEqual(["copy"]);
});

test("Google local host exclusion", () => {
  expect(googleUrl("localhost")).toBeNull();
  expect(googleUrl("127.0.0.1")).toBeNull();
  expect(googleUrl("example.com")).toContain("q=example.com");
});
test("composition respects explicit selection, order and replacement", () => {
  const node = { getAttribute: (key) => (key === "data-item" ? "copy" : null) };
  expect(compose({ include: "copy copy unknown share" }, [node])).toEqual([
    { id: "copy", node, group: "actions" },
    { id: "share", node: undefined, group: "actions" },
  ]);
  expect(compose({ include: "" }, [node])).toEqual([]);
  expect(compose({}, [node]).map((e) => e.id)).toEqual([
    "search",
    "color-mode",
    "language",
    "share",
    "copy",
    "google",
    "feed",
    "social",
    "contact",
    "privacy",
    "terms",
  ]);
});
test("profile paths and host boundaries", () => {
  expect(classify(new URL("https://instagram.com/example/")).id).toBe(
    "instagram",
  );
  expect(classify(new URL("https://instagram.com/p/123"))).toBeNull();
  expect(
    classify(new URL("https://instagram.com.evil.test/example")),
  ).toBeNull();
});

test("rejects IPv6 and local host variants", () => {
  expect(googleUrl("[::ffff:192.0.2.1]")).toBeNull();
  expect(googleUrl("LOCALHOST.")).toBeNull();
});
test("does not infer Mastodon from an arbitrary handle URL", () => {
  expect(classify(new URL("https://example.com/@user"), true).id).toBe("link");
});
test("LINE share URLs are not profiles", () => {
  expect(classify(new URL("https://line.me/share"))).toBeNull();
  expect(classify(new URL("https://line.me/R/ti/p/@example")).id).toBe("line");
});

test("items are grouped by user purpose", () => {
  expect(compose({}, []).map((e) => e.group)).toEqual([
    "search",
    "settings",
    "settings",
    "actions",
    "actions",
    "follow",
    "follow",
    "follow",
    "information",
    "information",
    "information",
  ]);
  expect(
    compose({ include: "social feed google share terms" }, []).map((e) => [
      e.id,
      e.group,
    ]),
  ).toEqual([
    ["social", "follow"],
    ["feed", "follow"],
    ["google", "follow"],
    ["share", "actions"],
    ["terms", "information"],
  ]);
});

test("unkeyed items are included by default but excluded by explicit selection", () => {
  const plain = { getAttribute: () => null };
  const custom = {
    getAttribute: (key) => (key === "data-item" ? "help" : null),
  };
  const entries = compose({}, [plain, custom]);
  expect(entries.slice(-2)).toEqual([
    { id: null, node: plain, group: "information" },
    { id: "help", node: custom, group: "information" },
  ]);
  expect(compose({ include: "help" }, [plain, custom])).toEqual([
    { id: "help", node: custom, group: "information" },
  ]);
});

test("custom keys keep first occurrence, original order and group", () => {
  const item = (id, slot = null) => ({
    getAttribute: (key) =>
      key === "data-item" ? id : key === "slot" ? slot : null,
  });
  const first = item("help"),
    duplicate = item("help"),
    invalid = item("bad key"),
    plain = item(null),
    secondPlain = item(null),
    replacement = item("privacy", "actions");
  const entries = compose({}, [
    first,
    duplicate,
    invalid,
    plain,
    secondPlain,
    replacement,
  ]);
  expect(entries.slice(-3).map((e) => e.node)).toEqual([
    first,
    plain,
    secondPlain,
  ]);
  expect(entries.find((e) => e.id === "privacy")).toEqual({
    id: "privacy",
    node: replacement,
    group: "actions",
  });
  expect(
    compose({ include: "help privacy bad unknown" }, [
      first,
      duplicate,
      invalid,
      replacement,
    ]),
  ).toEqual([
    { id: "help", node: first, group: "information" },
    { id: "privacy", node: replacement, group: "actions" },
  ]);
});

test("representative feed prefers the page language, then document order", () => {
  const doc = {
    baseURI: "https://example.com/",
    URL: "https://example.com/",
    documentElement: { lang: "ja" },
  };
  const item = (
    href,
    hreflang = "",
    type = "application/rss+xml",
    title = "",
  ) => ({
    type,
    hreflang,
    title,
    getAttribute: (key) => (key === "href" ? href : null),
  });
  const en = item("/en/feed", "en"),
    ja = item("/ja/feed", "JA", "APPLICATION/ATOM+XML", "Japanese"),
    plain = item("/feed"),
    bad = item("javascript:alert(1)", "ja");
  expect(feedItem(doc, [bad, en, ja, plain])).toEqual({
    url: "https://example.com/ja/feed",
    name: "Japanese",
  });
  expect(feedItem(doc, [bad, en, plain])).toEqual({
    url: "https://example.com/en/feed",
    name: "RSS",
  });
  expect(feedItem(doc, [bad, item("/en", "en", "text/html")])).toBeNull();
  expect(languageItems(doc, [en, ja])).toEqual([]);
  expect(
    languageItems(doc, [en, item("/en", "en", "text/html")]).map((x) => x.url),
  ).toEqual(["https://example.com/en", "https://example.com/"]);
});

test("SNS aliases deduplicate and reserved routes are excluded", () => {
  const urls = [
    "https://threads.net/@Example",
    "https://www.threads.com/@example",
    "https://facebook.com/Example",
    "https://www.facebook.com/example",
    "https://github.com/pulls",
    "https://facebook.com/profile.php/?id=12",
    "https://facebook.com/profile.php?id=34",
  ];
  const doc = {
    URL: "https://example.com/",
    baseURI: "https://example.com/",
    head: { querySelectorAll: () => [] },
    querySelectorAll: (selector) =>
      selector?.includes("ld+json")
        ? []
        : urls.map((url) => ({ getAttribute: () => url })),
  };
  expect(discoverSocial(doc).map((item) => item.url)).toEqual([
    urls[0],
    urls[2],
    urls[5],
    urls[6],
  ]);
});
test("publisher nodes sharing a local id represent one identity", () => {
  const nodes = [
    { "@type": "WebSite", publisher: { "@id": "#org" } },
    {
      "@type": "Organization",
      "@id": "#org",
      sameAs: ["https://github.com/example"],
    },
    {
      "@type": "Organization",
      "@id": "#org",
      sameAs: ["https://x.com/example"],
    },
  ];
  const doc = {
    URL: "https://example.com/",
    baseURI: "https://example.com/",
    head: { querySelectorAll: () => [] },
    querySelectorAll: (selector) =>
      selector === 'script[type="application/ld+json"]'
        ? [{ textContent: JSON.stringify(nodes) }]
        : [],
  };
  expect(publisherProfiles(doc)).toEqual([
    "https://github.com/example",
    "https://x.com/example",
  ]);
  nodes.push({
    "@type": "WebSite",
    publisher: { "@type": "Person", sameAs: ["https://github.com/other"] },
  });
  expect(publisherProfiles(doc)).toEqual([]);
});
test("identical @id-less publisher nodes in separate scripts deduplicate", () => {
  const doc = {
    URL: "https://example.com/",
    baseURI: "https://example.com/",
    head: { querySelectorAll: () => [] },
    querySelectorAll: (selector) => selector === 'script[type="application/ld+json"]' ? [
      {
        textContent: JSON.stringify({
          "@type": "WebSite",
          publisher: {
            "@type": "Organization",
            name: "Example",
            sameAs: ["https://github.com/example"],
          },
        }),
      },
      {
        textContent: JSON.stringify({
          "@type": "WebSite",
          publisher: {
            sameAs: ["https://github.com/example"],
            name: "Example",
            "@type": "Organization",
          },
        }),
      },
    ] : [],
  };
  expect(publisherProfiles(doc)).toEqual(["https://github.com/example"]);
});
test("conflicting root organization and body publisher are omitted", () => {
  const root = {
    "@type": "Organization",
    "@id": "#root",
    url: "https://example.com/",
    sameAs: ["https://github.com/example"],
  };
  const site = {
    "@type": "WebSite",
    publisher: {
      "@type": "Organization",
      "@id": "#other",
      sameAs: ["https://github.com/other"],
      contactPoint: { "@type": "ContactPoint", url: "/other/" },
    },
  };
  const head = { textContent: JSON.stringify(root) };
  const doc = {
    URL: "https://example.com/",
    baseURI: "https://example.com/",
    head: { querySelectorAll: () => [head] },
    querySelectorAll: (selector) =>
      selector === 'script[type="application/ld+json"]'
        ? [head, { textContent: JSON.stringify(site) }]
        : [],
  };
  expect(publisherProfiles(doc)).toEqual([]);
  expect(discoverContact(doc)).toBeNull();
  site.publisher["@id"] = "#root";
  expect(publisherProfiles(doc)).toEqual([
    "https://github.com/other",
    "https://github.com/example",
  ]);
  expect(discoverContact(doc)).toBe("https://example.com/other/");
});
test("supplemented current language uses its own display name", () => {
  const doc = {
    URL: "https://example.com/",
    baseURI: "https://example.com/",
    documentElement: { lang: "ja" },
  };
  const alternate = {
    type: "text/html",
    hreflang: "en",
    getAttribute: () => "/en/",
  };
  expect(
    languageItems(doc, [alternate]).find((item) => item.current).name,
  ).toBe("日本語");
});

test("contact uses one valid URL from the unambiguous publisher", () => {
  const publisher = {
    "@type": "Organization",
    contactPoint: [
      { "@type": "ContactPoint", url: "/contact/" },
      { "@type": "ContactPoint", url: "https://example.com/contact/" },
      { "@type": "ContactPoint", url: "javascript:alert(1)" },
    ],
  };
  const nodes = [{ "@type": "WebSite", publisher }];
  const doc = {
    URL: "https://example.com/",
    baseURI: "https://example.com/",
    head: { querySelectorAll: () => [] },
    querySelectorAll: (selector) =>
      selector === 'script[type="application/ld+json"]'
        ? [{ textContent: JSON.stringify(nodes) }]
        : [],
  };
  expect(discoverContact(doc)).toBe("https://example.com/contact/");
  publisher.contactPoint.push({ "@type": "ContactPoint", url: "/support/" });
  expect(discoverContact(doc)).toBeNull();
  publisher.contactPoint.pop();
  nodes.push({ "@type": "WebSite", publisher: { "@type": "Person" } });
  expect(discoverContact(doc)).toBeNull();
});
test("contact override and new items default to information", () => {
  const item = (id) => ({ getAttribute: (key) => key === "data-item" ? id : null });
  const contact = item("contact"), help = item("help");
  expect(compose({ include: "help contact" }, [contact, help])).toEqual([
    { id: "help", node: help, group: "information" },
    { id: "contact", node: contact, group: "information" },
  ]);
});

test("custom slot overrides group, with standard group and information fallbacks", () => {
  const item = (id, slot) => ({
    getAttribute: (key) => key === "data-item" ? id : key === "slot" ? slot : null,
  });
  const nodes = [
    item("query", "search"), item("cookie", "settings"), item("share-more", "actions"),
    item("newsletter", "follow"), item("guide", "information"),
    item("language", "follow"), item("color-mode", "unknown"),
    item("copy", ""), item("legacy", "custom"), item("unknown", "invalid"),
  ];
  const include = nodes.map((node) => node.getAttribute("data-item")).join(" ");
  expect(compose({ include }, nodes).map(({ group }) => group)).toEqual([
      "search", "settings", "actions", "follow", "information",
      "follow", "settings", "actions", "information", "information",
    ]);
});
