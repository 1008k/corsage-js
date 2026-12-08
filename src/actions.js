import { canonical } from "./discovery.js";

export function canShare(doc, nav) {
  const url = canonical(doc);
  if (!url || typeof nav.share !== "function") return false;
  try {
    return !nav.canShare || nav.canShare({ title: doc.title, url: url.href });
  } catch {
    return false;
  }
}

export async function sharePage(doc, nav) {
  const url = canonical(doc);
  if (!url) return "failed";
  try {
    await nav.share({ title: doc.title, url: url.href });
    return "shared";
  } catch (error) {
    return error?.name === "AbortError" ? "cancelled" : "failed";
  }
}

export async function copyPage(doc, nav) {
  const url = canonical(doc);
  if (!url) return { status: "unavailable" };
  try {
    await nav.clipboard.writeText(url.href);
    return { status: "copied" };
  } catch {
    return { status: "manual", url: url.href };
  }
}
