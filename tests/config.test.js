import { test, expect } from "bun:test";
import { configValue } from "../src/config.js";
import { discoverSocial } from "../src/social.js";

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
