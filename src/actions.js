import { canonical } from "./discovery.js";

export function canShareData(data, nav) {
  if (!data.url || typeof nav.share !== "function") return false;
  try {
    return !nav.canShare || nav.canShare(data);
  } catch {
    return false;
  }
}

export function canShare(doc, nav) {
  return canShareData({ title: doc.title, url: canonical(doc)?.href }, nav);
}

export function sharePage(doc, nav) {
  return shareData({ title: doc.title, url: canonical(doc)?.href }, nav);
}

export async function shareData(data, nav) {
  if (!data.url) return "failed";
  try {
    await nav.share(data);
    return "shared";
  } catch (error) {
    return error?.name === "AbortError" ? "cancelled" : "failed";
  }
}

export function copyPage(doc, nav) {
  return copyUrl(canonical(doc)?.href, nav);
}

export async function copyUrl(url, nav) {
  if (!url) return { status: "unavailable" };
  try {
    await nav.clipboard.writeText(url);
    return { status: "copied" };
  } catch {
    return { status: "manual", url };
  }
}
