import { test, expect } from "bun:test";
import { canShare, sharePage, copyPage } from "../src/actions.js";

const doc = {
  URL: "https://example.com/page",
  baseURI: "https://example.com/",
  title: "Page",
  head: { querySelectorAll: () => [] },
};

test("share checks support and distinguishes cancellation", async () => {
  expect(canShare(doc, {})).toBe(false);
  expect(canShare(doc, { share() {}, canShare: () => false })).toBe(false);
  expect(
    await sharePage(doc, {
      share: async () => {
        throw new DOMException("Cancelled", "AbortError");
      },
    }),
  ).toBe("cancelled");
  expect(
    await sharePage(doc, {
      share: async () => {
        throw Error("Failed");
      },
    }),
  ).toBe("failed");
});

test("copy reports confirmed writes and manual fallback", async () => {
  expect(
    await copyPage(doc, {
      clipboard: { writeText: async (url) => expect(url).toBe(doc.URL) },
    }),
  ).toEqual({ status: "copied" });
  expect(await copyPage(doc, {})).toEqual({ status: "manual", url: doc.URL });
});
