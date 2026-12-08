import { httpUrl } from "./discovery.js";
const rules = [
 ["x","X",["x.com","twitter.com"],/^\/[A-Za-z0-9_]{1,15}\/?$/i,/^(home|search|explore|intent|share|settings|i)$/i],
 ["facebook","Facebook",["facebook.com"],/^\/(?:[\w.-]+|profile\.php)\/?$/i,/^(share|sharer|watch|reel|groups|events|login|help|pages)$/i],
 ["instagram","Instagram",["instagram.com"],/^\/[\w.]+\/?$/i,/^(p|reel|reels|stories|explore|accounts|direct)$/i],
 ["pinterest","Pinterest",["pinterest.com","pinterest.jp"],/^\/[\w-]+\/?$/i,/^(pin|search|ideas|today)$/i],
 ["youtube","YouTube",["youtube.com"],/^\/(?:@[^/]+|(?:channel|c|user)\/[^/]+)\/?$/i],
 ["threads","Threads",["threads.net","threads.com"],/^\/@[\w.]+\/?$/i],
 ["bluesky","Bluesky",["bsky.app"],/^\/profile\/[^/]+\/?$/i],
 ["linkedin","LinkedIn",["linkedin.com"],/^\/(?:in|company)\/[\w%-]+\/?$/i],
 ["github","GitHub",["github.com"],/^\/[\w-]+\/?$/i,/^(topics|explore|marketplace|search|settings|login|orgs|features)$/i],
 ["tiktok","TikTok",["tiktok.com"],/^\/@[\w.]+\/?$/i],
 ["line","LINE",["lin.ee"],/^\/[\w-]+\/?$/i],
 ["line","LINE",["line.me"],/^\/R\/ti\/p\/@[\w.-]+\/?$/i]
];
export function classify(url, explicit=false) {
  for (const [id,name,hosts,path,excluded] of rules) {
    if (!hosts.some(host=>url.hostname===host || url.hostname==="www."+host || (id==="linkedin" && /^[a-z]{2}\.linkedin\.com$/.test(url.hostname)))) continue;
    if (!path.test(url.pathname) || excluded?.test(url.pathname.split("/")[1])) return null;
    if (id==="facebook" && url.pathname==="/profile.php" && !/^\d+$/.test(url.searchParams.get("id")||"")) return null;
    return {id,name};
  }
  // An @handle path alone cannot identify a Mastodon server.
  return explicit ? {id:"link",name:url.hostname} : null;
}
export function publisherProfiles(doc) {
  const nodes=[];
  function visit(value) {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (!value || typeof value!=="object") return;
    nodes.push(value);
    if (value["@graph"]) visit(value["@graph"]);
    if ([value["@type"]].flat().includes("WebSite") && value.publisher && typeof value.publisher==="object") visit(value.publisher);
  }
  for (const script of doc.head.querySelectorAll('script[type="application/ld+json"]')) {
    try { visit(JSON.parse(script.textContent)); } catch {}
  }
  const types=(node,type)=>[node?.["@type"]].flat().includes(type);
  const valid=node=>types(node,"Organization")||types(node,"Person");
  const publishers=new Set();
  const pageOrigin=new URL(doc.URL).origin;
  const identity=value=>httpUrl(value,doc.baseURI)?.href;
  for (const site of nodes.filter(node=>types(node,"WebSite"))) {
    const siteUrl=httpUrl(site.url,doc.baseURI);
    if(siteUrl&&siteUrl.origin!==pageOrigin)continue;
    const p=site.publisher;
    if (valid(p)) publishers.add(p);
    else if (p?.["@id"]) {
      const id=identity(p["@id"]);
      if(id&&new URL(id).origin===pageOrigin)for(const n of nodes)if(identity(n["@id"])===id&&valid(n))publishers.add(n);
    }
  }
  if (!publishers.size) for (const n of nodes.filter(valid)) {
    const url=httpUrl(n.url,doc.baseURI);
    if (url?.origin===pageOrigin && url.pathname==="/") publishers.add(n);
  }
  if (publishers.size!==1) return [];
  const [publisher]=publishers;
  return [publisher.sameAs].flat().filter(v=>typeof v==="string");
}
export function discoverSocial(doc) {
  const result=[],seen=new Set();
  function add(value,explicit=false,expected) {
    const url=httpUrl(value,doc.baseURI);
    if (!url) return;
    const service=classify(url,explicit);
    if (!service || (expected&&service.id!==expected)) return;
    const path=url.pathname.replace(/\/$/,"");
    const key=service.id+":"+ (service.id==="x" ? path.toLowerCase() : service.id==="link" ? url.href : url.hostname.replace(/^www\./,"")+path)+(url.pathname==="/profile.php"?url.searchParams.get("id"):"");
    if (seen.has(key)) return;
    seen.add(key); result.push({...service,url:url.href});
  }
  for (const n of doc.head.querySelectorAll('meta[name="twitter:site"],meta[property="twitter:site"]')) {
    const handle=n.content.replace(/^@/,"");
    if (/^[A-Za-z0-9_]{1,15}$/.test(handle)) add("https://x.com/"+handle,false,"x");
  }
  for (const n of doc.head.querySelectorAll('meta[property="article:publisher"]')) add(n.content,false,"facebook");
  for (const n of doc.querySelectorAll('head link[rel~="me" i],body a[rel~="me" i]')) add(n.getAttribute("href"),true);
  for (const value of publisherProfiles(doc)) add(value);
  return result;
}
