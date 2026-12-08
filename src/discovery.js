export function httpUrl(value, base) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value,base);
    return ["http:","https:"].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch { return null; }
}
export function links(doc, rel) {
  return [...doc.head.querySelectorAll("link[rel]")].filter(node => node.rel.toLowerCase().split(/\s+/).includes(rel));
}
export function canonical(doc) {
  return links(doc,"canonical").map(n => httpUrl(n.getAttribute("href"),doc.baseURI)).find(Boolean) || httpUrl(doc.URL,doc.baseURI);
}
export function googleUrl(host) {
  host = host.toLowerCase().replace(/\.$/,"");
  if (!host.includes(".") || host.includes(":") || /^(?:\d+\.){3}\d+$/.test(host) || /(?:^|\.)(?:localhost|local|test|invalid|example)$/.test(host)) return null;
  const url = new URL("https://www.google.com/preferences/favorites");
  url.searchParams.set("q",host);
  return url.href;
}
export function tokens(value) { return value === undefined ? null : [...new Set(value.trim().split(/\s+/).filter(Boolean))]; }
export const groups = {share:"actions",copy:"actions",google:"actions",rss:"actions",social:"actions",language:"settings",theme:"settings",privacy:"settings",terms:"settings"};
export function compose(options,children) {
  const custom = new Map();
  for (const node of children) {
    const id = node.getAttribute("data-item");
    if (id && !custom.has(id)) custom.set(id,node);
  }
  const excluded = new Set(tokens(options.exclude) || []);
  const order = tokens(options.items) ?? [...Object.keys(groups),...custom.keys()].filter((id,i,all)=>all.indexOf(id)===i);
  return order.filter(id => !excluded.has(id) && (Object.hasOwn(groups,id) || custom.has(id))).map(id => ({
    id,node:custom.get(id),group:custom.get(id)?.getAttribute("slot")==="actions" ? "actions" : Object.hasOwn(groups,id) ? groups[id] : "settings"
  }));
}

export function feedItems(doc, alternates){
    const result=new Map();
    for(const n of alternates){if(!["application/rss+xml","application/atom+xml"].includes(n.type.toLowerCase()))continue;const url=httpUrl(n.getAttribute("href"),doc.baseURI);if(url&&!result.has(url.href))result.set(url.href,{url:url.href,name:n.title||((n.type.includes("rss")?"RSS":"Atom")+" — "+url.href)});}
    return [...result.values()];
  }
export function languageItems(doc, alternates){
    const result=new Map();
    for(const n of alternates){
      let code;try{code=Intl.getCanonicalLocales(n.hreflang)[0];}catch{continue;}
      const url=httpUrl(n.getAttribute("href"),doc.baseURI);
      if(!code||code.toLowerCase()==="x-default"||!url||result.has(code))continue;
      let name=code;try{name=new Intl.DisplayNames([code],{type:"language"}).of(code)||code;}catch{}
      result.set(code,{url:url.href,name});
    }
    let current;try{current=Intl.getCanonicalLocales(doc.documentElement.lang)[0];}catch{}
    if(![...result.keys()].some(code=>code!==current))return [];
    if(current&&!result.has(current)){const url=httpUrl(doc.URL,doc.baseURI);if(url)result.set(current,{url:url.href,name:current});}
    return [...result].map(([code,value])=>({...value,current:code===current}));
  }
