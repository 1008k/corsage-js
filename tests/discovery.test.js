import { test, expect } from "bun:test";
import {
  httpUrl,
  googleUrl,
  compose,
  feedItem,
  languageItems,
} from "../src/discovery.js";
import { classify, discoverSocial, publisherProfiles } from "../src/social.js";
test("URL safety", () => {
  expect(httpUrl("javascript:alert(1)", "https://example.com")).toBeNull();
  expect(httpUrl("https://a:b@example.com")).toBeNull();
  expect(httpUrl("/feed", "https://example.com").href).toBe(
    "https://example.com/feed",
  );
});
test("Google local host exclusion", () => {
  expect(googleUrl("localhost")).toBeNull();
  expect(googleUrl("127.0.0.1")).toBeNull();
  expect(googleUrl("example.com")).toContain("q=example.com");
});
test("composition respects explicit selection, order and replacement", () => {
  const node = { getAttribute: (key) => (key === "data-key" ? "copy" : null) };
  expect(compose({ items: "copy copy unknown share" }, [node])).toEqual([
    { id: "copy", node, group: "actions" },
    { id: "share", node: undefined, group: "actions" },
  ]);
  expect(compose({ items: "" }, [node])).toEqual([]);
  expect(compose({}, [node]).map((e) => e.id)).toEqual([
    "share",
    "copy",
    "google",
    "rss",
    "social",
    "language",
    "theme",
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
    "actions",
    "actions",
    "follow",
    "follow",
    "follow",
    "settings",
    "settings",
    "information",
    "information",
  ]);
  expect(
    compose({ items: "social rss google share terms" }, []).map((e) => [
      e.id,
      e.group,
    ]),
  ).toEqual([
    ["social", "follow"],
    ["rss", "follow"],
    ["google", "follow"],
    ["share", "actions"],
    ["terms", "information"],
  ]);
});

test("unkeyed items are included by default but excluded by explicit selection", () => {
  const plain = { getAttribute: () => null };
  const custom = {
    getAttribute: (key) => (key === "data-key" ? "contact" : null),
  };
  const entries = compose({}, [plain, custom]);
  expect(entries.slice(-2)).toEqual([
    { id: null, node: plain, group: "settings" },
    { id: "contact", node: custom, group: "settings" },
  ]);
  expect(compose({ items: "contact" }, [plain, custom])).toEqual([
    { id: "contact", node: custom, group: "settings" },
  ]);
});

test("custom keys keep first occurrence, original order and group", () => {
  const item = (id, slot = null) => ({
    getAttribute: (key) =>
      key === "data-key" ? id : key === "slot" ? slot : null,
  });
  const first = item("contact"),
    duplicate = item("contact"),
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
    compose({ items: "contact privacy bad unknown" }, [
      first,
      duplicate,
      invalid,
      replacement,
    ]),
  ).toEqual([
    { id: "contact", node: first, group: "settings" },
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
    querySelectorAll: () => urls.map((url) => ({ getAttribute: () => url })),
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
    head: { querySelectorAll: () => [{ textContent: JSON.stringify(nodes) }] },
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
