import { httpUrl,links,canonical,googleUrl,compose } from "./discovery.js";
import { icon } from "./icons.js";
const structure = new CSSStyleSheet();
structure.replaceSync(`dialog{box-sizing:border-box;max-width:calc(100% - 2rem);width:min(26rem,calc(100% - 2rem));max-height:calc(100% - 2rem);overflow:auto}header{display:flex;align-items:center;justify-content:space-between;gap:1rem}button,a{font:inherit;min-height:44px;box-sizing:border-box}button{cursor:pointer}button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid currentColor;outline-offset:2px}.actions{display:flex;flex-wrap:wrap;gap:var(--corsage-gap,.5rem)}.actions button,.actions a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;gap:.35rem}.settings{display:grid;gap:var(--corsage-gap,.5rem)}.item{display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap}.item select{max-width:100%;font:inherit}svg{width:var(--corsage-icon-size,1.25rem);height:var(--corsage-icon-size,1.25rem);flex:none}input{width:100%;box-sizing:border-box;font:inherit}[role=status]:empty{display:none}::slotted([data-item]){max-width:100%}`);
const defaults = new CSSStyleSheet();
defaults.replaceSync(`@layer corsage{web-corsage::part(dialog){font:inherit;color:var(--corsage-color,CanvasText);background:var(--corsage-background,Canvas);border:1px solid var(--corsage-border-color,GrayText);border-radius:var(--corsage-border-radius, .75rem);box-shadow:var(--corsage-shadow,0 10px 40px #0003);padding:1rem}web-corsage::part(dialog)::backdrop{background:#0005}web-corsage::part(header){margin-bottom:.75rem}web-corsage::part(actions){margin-block:.5rem 1rem}web-corsage::part(action),web-corsage::part(close),web-corsage::part(item){color:inherit;background:transparent;border:0;border-radius:.4rem;text-decoration:none}web-corsage::part(action):hover,web-corsage::part(close):hover{background:color-mix(in srgb,Canvas 90%,CanvasText)}web-corsage::part(settings){border-top:1px solid var(--corsage-border-color,GrayText);padding-top:.5rem}web-corsage::part(icon){color:inherit}}`);
let installed=false;
const el=(tag,part,text)=>{const n=document.createElement(tag);if(part)n.setAttribute("part",part);if(text)n.textContent=text;return n;};
export async function createDialog(host,options,theme,loadSocial) {
  const ja=/^ja(?:-|$)/i.test(document.documentElement.lang);
  const t=(a,b)=>ja?a:b;
  if (!installed){document.adoptedStyleSheets=[...document.adoptedStyleSheets,defaults];installed=true;}
  if (!host.shadowRoot.adoptedStyleSheets.includes(structure)) host.shadowRoot.adoptedStyleSheets=[...host.shadowRoot.adoptedStyleSheets,structure];
  const dialog=el("dialog","dialog");
  const title=el("strong",null,t("サイトメニュー","Site menu"));
  title.id="corsage-title";dialog.setAttribute("aria-labelledby",title.id);
  const header=el("header","header");const close=el("button","close");close.type="button";close.setAttribute("aria-label",t("閉じる","Close"));close.append(icon("close"));close.addEventListener("click",()=>dialog.close());header.append(title,close);
  const actions=el("div","actions");actions.className="actions";
  const settings=el("div","settings");settings.className="settings";
  const status=el("p");status.setAttribute("role","status");
  const notify=text=>{status.textContent=text;};
  const row=(name,id)=>{const n=el("div","item");n.className="item";const label=el("span",null,name);if(id)label.prepend(icon(id));n.append(label);return n;};
  function link(name,url,id,part="action",visible=false) {
    const a=el("a",part);a.href=url;a.setAttribute("aria-label",name);a.title=name;
    if(id)a.append(icon(id));if(visible)a.append(document.createTextNode(name));return a;
  }
  function button(name,id,fn) {
    const b=el("button","action");b.type="button";b.title=name;b.setAttribute("aria-label",name);b.append(icon(id));b.addEventListener("click",fn);return b;
  }
  const entries=compose(options,host.children);
  const enabled=id=>entries.some(e=>e.id===id&&!e.node);
  let social=[];
  if(enabled("social")&&document.querySelector('meta[name="twitter:site"],meta[property="twitter:site"],meta[property="article:publisher"],link[rel~="me"],a[rel~="me"],script[type="application/ld+json"]')){
    try{social=(await loadSocial()).discoverSocial(document);}catch{notify(t("SNSを読み込めませんでした。","Social links could not load."));}
  }
  const alternates=links(document,"alternate");
  function feedItems(){
    const result=new Map();
    for(const n of alternates){if(!["application/rss+xml","application/atom+xml"].includes(n.type.toLowerCase()))continue;const url=httpUrl(n.getAttribute("href"),document.baseURI);if(url&&!result.has(url.href))result.set(url.href,{url:url.href,name:n.title||((n.type.includes("rss")?"RSS":"Atom")+" — "+url.href)});}
    return [...result.values()];
  }
  function languageItems(){
    const result=new Map();
    for(const n of alternates){
      let code;try{code=Intl.getCanonicalLocales(n.hreflang)[0];}catch{continue;}
      const url=httpUrl(n.getAttribute("href"),document.baseURI);
      if(!code||code.toLowerCase()==="x-default"||!url||result.has(code))continue;
      let name=code;try{name=new Intl.DisplayNames([code],{type:"language"}).of(code)||code;}catch{}
      result.set(code,{url:url.href,name});
    }
    let current;try{current=Intl.getCanonicalLocales(document.documentElement.lang)[0];}catch{}
    if(![...result.keys()].some(code=>code!==current))return [];
    if(current&&!result.has(current))result.set(current,{url:document.URL,name:current});
    return [...result].map(([code,value])=>({...value,current:code===current}));
  }
  function selectList(name,id,items){
    const n=row(name,id),select=el("select");select.setAttribute("aria-label",name);
    const placeholder=el("option",null,t("選択","Select"));placeholder.value="";select.append(placeholder);
    for(const item of items){const opt=el("option",null,item.name);opt.value=item.url;opt.selected=!!item.current;select.append(opt);}
    select.addEventListener("change",()=>{if(select.value)location.assign(select.value);});n.append(select);return n;
  }
  const builders={
    share:()=>{const url=canonical(document);if(!url||!navigator.share)return null;try{if(navigator.canShare&&!navigator.canShare({title:document.title,url:url.href}))return null;}catch{return null;}return button(t("共有","Share"),"share",async()=>{try{const current=canonical(document);if(current)await navigator.share({title:document.title,url:current.href});}catch(e){if(e.name!=="AbortError")notify(enabled("copy")?t("共有できません。URLコピーをお試しください。","Share failed. Try copying the URL."):t("共有できませんでした。","Share failed."));}});},
    copy:()=>button(t("URLコピー","Copy URL"),"copy",async()=>{const url=canonical(document);if(!url)return;try{await navigator.clipboard.writeText(url.href);notify(t("コピーしました","Copied"));}catch{const input=el("input");input.readOnly=true;input.value=url.href;input.setAttribute("aria-label",t("コピーするURL","URL to copy"));status.replaceChildren(document.createTextNode(t("手動でコピーしてください。","Copy manually.")),input);input.focus();input.select();}}),
    google:()=>{const url=googleUrl(location.hostname);return url?link(t("Googleのお気に入り","Google Favorites"),url,"google"):null;},
    rss:()=>{const items=feedItems();if(items.length===1)return link(items[0].name,items[0].url,"rss");if(items.length>1)return selectList("RSS / Atom","rss",items);return null;},
    social:()=>social.map(s=>link(s.name,s.url,s.id,"action",true)),
    language:()=>{const items=languageItems();return items.length?selectList(t("言語","Language"),"language",items):null;},
    theme:()=>{if(!theme)return null;const n=row(t("外観","Appearance"),"theme"),select=el("select");select.setAttribute("aria-label",t("外観","Appearance"));for(const [value,name] of [["light",t("ライト","Light")],["dark",t("ダーク","Dark")],["auto",t("自動","Auto")]]){const opt=el("option",null,name);opt.value=value;opt.selected=value===theme.mode;select.append(opt);}select.addEventListener("change",()=>theme.set(select.value));n.append(select);return n;},
    privacy:()=>policy("privacy-policy",t("プライバシーポリシー","Privacy policy"),"privacy"),
    terms:()=>policy("terms-of-service",t("利用規約","Terms of service"),"terms")
  };
  function policy(rel,name,id){const url=links(document,rel).map(n=>httpUrl(n.getAttribute("href"),document.baseURI)).find(Boolean);return url?link(name,url.href,id,"item",true):null;}
  for(const entry of entries){
    const group=entry.group==="actions"?actions:settings;
    if(entry.node){const slot=el("slot");group.append(slot);slot.assign(entry.node);continue;}
    const nodes=builders[entry.id]?.();if(nodes)group.append(...[nodes].flat());
  }
  dialog.append(header);
  if(actions.childNodes.length)dialog.append(actions);
  if(settings.childNodes.length)dialog.append(settings);
  if(!actions.childNodes.length&&!settings.childNodes.length)dialog.append(el("p",null,t("利用できる機能はありません。","No utilities available.")));
  dialog.append(status);
  return dialog;
}
