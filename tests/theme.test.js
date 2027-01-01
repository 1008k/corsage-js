import { test, expect } from "bun:test";
import { createTheme } from "../src/theme.js";

function withThemeEnv({ attrs = {}, classes = [], colorScheme = "", dark = false, storage } = {}, fn) {
  const prevDoc = globalThis.document;
  const prevMatchMedia = globalThis.matchMedia;
  const prevStorage = globalThis.localStorage;

  const attrMap = new Map(Object.entries(attrs));
  const classSet = new Set(classes);
  const listeners = new Set();
  const store = new Map();

  const html = {
    getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
    setAttribute: (k, v) => attrMap.set(k, v),
    removeAttribute: (k) => attrMap.delete(k),
    classList: {
      contains: (c) => classSet.has(c),
      toggle: (c, force) => {
        const next = force ?? !classSet.has(c);
        if (next) classSet.add(c);
        else classSet.delete(c);
        return next;
      },
    },
    style: { colorScheme },
  };

  const media = {
    matches: dark,
    addEventListener: (type, cb) => {
      if (type === "change") listeners.add(cb);
    },
    removeEventListener: (type, cb) => {
      if (type === "change") listeners.delete(cb);
    },
    emit(nextDark) {
      media.matches = nextDark;
      for (const cb of [...listeners]) cb({ matches: nextDark });
    },
  };

  globalThis.document = {
    documentElement: html,
    getElementById: () => null,
    querySelectorAll: () => [],
  };
  globalThis.matchMedia = () => media;
  globalThis.localStorage = storage ?? {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };

  try {
    return fn({ html, media, store });
  } finally {
    globalThis.document = prevDoc;
    globalThis.matchMedia = prevMatchMedia;
    globalThis.localStorage = prevStorage;
  }
}

test("attribute mode accepts absent, light, dark, and initial auto, and rejects unknown values", () => {
  withThemeEnv({}, ({ html, store }) => {
    const theme = createTheme("attribute:data-theme");
    expect(theme.mode).toBe("auto");
    theme.set("dark");
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(JSON.parse(store.get("corsage-js:theme"))).toEqual({
      implementation: "attribute:data-theme",
      mode: "dark",
    });
    theme.set("auto");
    expect(html.getAttribute("data-theme")).toBe(null);
  });

  withThemeEnv({ attrs: { "data-theme": "auto" } }, ({ html }) => {
    const theme = createTheme("attribute:data-theme");
    expect(theme.mode).toBe("auto");
    theme.set("auto");
    expect(html.getAttribute("data-theme")).toBe(null);
  });

  withThemeEnv({ attrs: { "data-theme": "sepia" } }, ({ html }) => {
    expect(createTheme("attribute:data-theme")).toBe(null);
    expect(html.getAttribute("data-theme")).toBe("sepia");
  });
});

test("class mode tracks OS preference only in auto mode", () => {
  withThemeEnv({ classes: ["dark"], dark: false }, ({ html, media }) => {
    const theme = createTheme("class:dark");
    expect(theme.mode).toBe("dark");
    media.emit(true);
    expect(html.classList.contains("dark")).toBe(true);

    theme.set("auto");
    expect(html.classList.contains("dark")).toBe(true);
    media.emit(false);
    expect(html.classList.contains("dark")).toBe(false);

    theme.set("light");
    media.emit(true);
    expect(html.classList.contains("dark")).toBe(false);
  });
});

test("color-scheme mode reads and updates inline style", () => {
  withThemeEnv({ colorScheme: "dark" }, ({ html }) => {
    const theme = createTheme("color-scheme");
    expect(theme.mode).toBe("dark");
    theme.set("light");
    expect(html.style.colorScheme).toBe("light");
    theme.set("auto");
    expect(html.style.colorScheme).toBe("light dark");
  });
});

test("localStorage restores only matching valid state and tolerates storage errors", () => {
  withThemeEnv({}, ({ html, store }) => {
    store.set(
      "corsage-js:theme",
      JSON.stringify({ implementation: "class:dark", mode: "dark" }),
    );
    const mismatched = createTheme("attribute:data-theme");
    expect(mismatched.mode).toBe("auto");
    expect(html.getAttribute("data-theme")).toBe(null);
  });

  withThemeEnv({}, ({ html, store }) => {
    store.set(
      "corsage-js:theme",
      JSON.stringify({ implementation: "attribute:data-theme", mode: "dark" }),
    );
    const matched = createTheme("attribute:data-theme");
    expect(matched.mode).toBe("dark");
    expect(html.getAttribute("data-theme")).toBe("dark");
  });

  const throwingStorage = {
    getItem() {
      throw new Error("denied");
    },
    setItem() {
      throw new Error("denied");
    },
  };
  withThemeEnv({ storage: throwingStorage }, ({ html }) => {
    const theme = createTheme("attribute:data-theme");
    expect(theme.mode).toBe("auto");
    theme.set("light");
    expect(html.getAttribute("data-theme")).toBe("light");
  });
});
