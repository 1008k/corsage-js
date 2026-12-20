import { test, expect } from "bun:test";
import { configValue, loadConfig, mergeSettings } from "../src/config.js";
import { discoverSocial } from "../src/metadata.js";

test("configuration resolves URLs and distinguishes missing, invalid and disabled values", () => {
  const config = {
    base: "https://example.com/config/profile.json",
    data: { contact: "../contact", privacy: null, terms: "javascript:alert(1)", social: [] },
  };
  expect(configValue(config, "contact")).toBe("https://example.com/contact");
  expect(configValue(config, "privacy")).toBeNull();
  expect(configValue(config, "terms")).toBeUndefined();
  expect(configValue(config, "social")).toEqual([]);
  expect(configValue(config, "unknown")).toBeUndefined();
  expect(configValue(null, "social")).toBeUndefined();
});

test("configured social profiles replace metadata and reuse profile classification", () => {
  const doc = { baseURI: "https://example.com" };
  const profiles = discoverSocial(doc, [], [
    "https://github.com/example",
    "https://github.com/example/",
    "https://mastodon.social/@example",
    "https://github.com/example/repo",
  ]);
  expect(profiles.map((profile) => profile.id)).toEqual(["github", "link"]);
  expect(discoverSocial(doc, [], [])).toEqual([]);
  expect(discoverSocial(doc, [], null)).toEqual([]);
});

test("invalid configured profiles fall back to metadata", () => {
  const doc = {
    baseURI: "https://example.com",
    head: { querySelectorAll: () => [] },
    querySelectorAll: () => [{ getAttribute: () => "https://github.com/fallback" }],
  };
  expect(discoverSocial(doc, [], ["https://github.com/example/repo"])).toEqual([
    { id: "github", name: "GitHub", url: "https://github.com/fallback" },
  ]);
  expect(configValue({ base: doc.baseURI, data: { unknown: "/path", social: [42, "javascript:alert(1)"] } }, "unknown")).toBeUndefined();
  expect(configValue({ base: doc.baseURI, data: { social: [42, "javascript:alert(1)"] } }, "social")).toBeUndefined();
});

test("configuration handles failures and resolves against the final URL", async () => {
  let calls = 0;
  const server = Bun.serve({
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      if (path === "/config") {
        calls++;
        if (calls === 1) return new Response("Unavailable", { status: 503 });
        return Response.redirect(new URL("/nested/profile.json", request.url), 302);
      }
      return Response.json({ contact: "./contact" });
    },
  });
  try {
    const url = new URL("/config", server.url).href;
    expect(await loadConfig(url)).toBeNull();
    const config = await loadConfig(url);
    expect(configValue(config, "contact")).toBe(new URL("/nested/contact", server.url).href);
    expect(calls).toBe(2);
  } finally {
    server.stop(true);
  }
});

test("HTML attributes override shared defaults, including explicit empty values", () => {
  const config = {
    base: "https://example.com/config.json",
    data: {
      include: "social contact color-mode",
      "theme-color-mode": "color-scheme",
      placement: "top-left",
      trigger: "#ignored",
      "placement-target": "#target",
      custom: "#custom",
      social: [],
      contact: "/contact",
      config: "/recursive.json",
      unknown: true,
    },
  };
  expect(mergeSettings({ include: "", themeColorMode: "", placement: "bottom-left", placementTarget: "", custom: "" }, config)).toEqual({
    include: "",
    "theme-color-mode": "",
    placement: "bottom-left",
    social: [],
    contact: "https://example.com/contact",
  });
  expect(mergeSettings({}, config)).toEqual({
    include: "social contact color-mode",
    placement: "top-left",
    social: [],
    contact: "https://example.com/contact",
  });
  expect(mergeSettings({ placement: "top-right" }, null)).toEqual({ placement: "top-right" });
  expect(mergeSettings({}, { base: config.base, data: { include: [], "theme-color-mode": false } })).toEqual({});
});

test("search is opt-in and HTML overrides JSON even when empty or invalid", () => {
  const base = "https://example.com/pages/article";
  const config = {
    base: "https://example.com/settings/config.json",
    data: { search: "./find?q={searchTerms}" },
  };
  expect(mergeSettings({}, null, base)).toEqual({});
  expect(mergeSettings({}, config, base).search).toBe(
    "https://example.com/settings/find?q={searchTerms}",
  );
  expect(mergeSettings({ search: "./search?s={searchTerms}" }, config, base).search).toBe(
    "https://example.com/pages/search?s={searchTerms}",
  );
  for (const search of ["", " ", "/?q=missing", "javascript:alert(1)?q={searchTerms}"]) {
    expect(mergeSettings({ search }, config, base)).toEqual({});
  }
  expect(mergeSettings({}, { base, data: { search: null } }, base)).toEqual({});
});

test("inline configuration uses an exact script ID and the page base", async () => {
  const node = {
    localName: "script",
    getAttribute: () => "application/json",
    textContent: JSON.stringify({ placement: "inline", "placement-target": "#header", "theme-color-mode": "class:dark", custom: "#custom", contact: "./contact" }),
  };
  const doc = { getElementById: (id) => id === "settings" ? node : null };
  const config = await loadConfig("#settings", "https://example.com/site/", doc);
  expect(mergeSettings({}, config)).toEqual({
    placement: "inline", "placement-target": "#header", "theme-color-mode": "class:dark", custom: "#custom",
    contact: "https://example.com/site/contact",
  });
  expect(await loadConfig("#missing", "https://example.com/", doc)).toBeNull();
  node.textContent = "[]";
  expect(await loadConfig("#settings", "https://example.com/", doc)).toBeNull();
  node.textContent = JSON.stringify({ include: "a".repeat(65536) });
  expect(await loadConfig("#settings", "https://example.com/", doc)).toBeNull();
});

test("external settings cannot bind DOM targets or modify site appearance", () => {
  const config = { data: { placement: "trigger", "placement-target": "*", custom: "#hidden", "theme-color-mode": "class:dark", include: "copy" }, base: "https://example.com/" };
  expect(mergeSettings({}, config)).toEqual({ include: "copy" });
  expect(mergeSettings({ placement: "inline", placementTarget: "#header", themeColorMode: "color-scheme" }, config)).toEqual({
    placement: "inline", "placement-target": "#header", "theme-color-mode": "color-scheme", include: "copy",
  });
});

test("oversized remote configuration is rejected", async () => {
  const server = Bun.serve({ port: 0, fetch: () => Response.json({ include: "a".repeat(65536) }) });
  try {
    expect(await loadConfig(server.url.href)).toBeNull();
  } finally {
    server.stop(true);
  }
});

test("slow configuration falls back when the request is aborted", async () => {
  const server = Bun.serve({
    port: 0,
    async fetch() {
      await Bun.sleep(6500);
      return Response.json({ placement: "top-left" });
    },
  });
  try {
    const config = await loadConfig(server.url.href);
    expect(config).toBeNull();
    expect(mergeSettings({ placement: "bottom-left" }, config)).toEqual({
      placement: "bottom-left",
    });
  } finally {
    server.stop(true);
  }
}, 10000);

test("direct-only placement is restricted to trusted local settings", () => {
  const config = { data: { placement: "none", include: "copy" }, base: "https://example.com/" };
  expect(mergeSettings({}, config)).toEqual({ include: "copy" });
  expect(mergeSettings({}, { ...config, inline: true }).placement).toBe("none");
  expect(mergeSettings({ placement: "none" }, config).placement).toBe("none");
  expect(mergeSettings({ placement: "bottom-left" }, { ...config, inline: true }).placement).toBe("bottom-left");
});


test("locale overrides preserve attribute priority and external restrictions", () => {
  const base = "https://example.com/config/profile.json";
  const config = { base, data: {
    contact: "./contact", social: ["https://github.com/example"],
    labels: { copy: "Copy", share: "Share" },
    locales: {
      ja: { contact: "./ja/contact", social: [], labels: { copy: "コピー", share: "共有" }, placement: "none" },
      "ja-JP": { contact: null, labels: { copy: "URLコピー", share: 42 }, search: "./find?q={searchTerms}" },
    },
  } };
  expect(mergeSettings({}, config, base, "JA-jp")).toEqual({
    contact: null, social: [], search: "https://example.com/config/find?q={searchTerms}",
    labels: { copy: "URLコピー", share: "共有" },
  });
  expect(mergeSettings({ search: "" }, config, base, "ja-JP").search).toBeUndefined();
  expect(mergeSettings({}, config, base, "ja").contact).toBe("https://example.com/config/ja/contact");
  expect(mergeSettings({}, config, base, "fr").contact).toBe("https://example.com/config/contact");
});
