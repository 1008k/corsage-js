import structureCSS from "./styles/dialog-structure.css";
import defaultsCSS from "./styles/dialog-default.css";
import { httpUrl,links,canonical,googleUrl,compose } from "./discovery.js";
import { icon } from "./icons.js";
const structure = new CSSStyleSheet();
structure.replaceSync(structureCSS);
const defaults = new CSSStyleSheet();
defaults.replaceSync(defaultsCSS);
let installed=false;
const el=(tag,part,text)=>{const n=document.createElement(tag);if(part)n.setAttribute("part",part);if(text)n.textContent=text;return n;};
const deferred = new WeakMap();
export function populateDeferred(dialog) { deferred.get(dialog)?.(); deferred.delete(dialog); }
export function createDialog(host,options,theme,loadSocial) {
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
  const notify=text=>{if(dialog.open&&dialog.isConnected)status.textContent=text;};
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
  const jobs=[];
  const socialCandidate=enabled("social")&&document.querySelector('head meta[name="twitter:site"],head meta[property="twitter:site"],head meta[property="article:publisher"],head link[rel~="me" i],body a[rel~="me" i],head script[type="application/ld+json"]');
  const alternates=enabled("rss")||enabled("language") ? links(document,"alternate") : [];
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
    if(current&&!result.has(current)){const url=httpUrl(document.URL,document.baseURI);if(url)result.set(current,{url:url.href,name:current});}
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
    copy:()=>button(t("URLコピー","Copy URL"),"copy",async()=>{const url=canonical(document);if(!url)return;try{await navigator.clipboard.writeText(url.href);notify(t("コピーしました","Copied"));}catch{if(!dialog.open||!dialog.isConnected)return;const input=el("input");input.readOnly=true;input.value=url.href;input.setAttribute("aria-label",t("コピーするURL","URL to copy"));status.replaceChildren(document.createTextNode(t("手動でコピーしてください。","Copy manually.")),input);input.focus();input.select();}}),
    google:()=>{const url=googleUrl(location.hostname);return url?link(t("Googleのお気に入り","Google Favorites"),url,"google","action",true):null;},
    rss:()=>{const items=feedItems();if(items.length===1)return link(items[0].name,items[0].url,"rss");if(items.length>1)return selectList("RSS / Atom","rss",items);return null;},
    social:()=>{
      if(!socialCandidate)return null;
      const placeholder=el("span");placeholder.className="deferred";placeholder.setAttribute("role","status");placeholder.textContent=t("SNS読み込み中…","Loading social links…");
      jobs.push(async()=>{
        try {
          const module=await loadSocial();
          if(!dialog.isConnected||!dialog.open)return;
          placeholder.replaceWith(...module.discoverSocial(document).map(s=>link(s.name,s.url,s.id,"action",true)));
        } catch {
          if(!dialog.isConnected||!dialog.open)return;
          placeholder.remove();notify(t("SNSを読み込めませんでした。","Social links could not load."));
        }
        refreshGroups();
      });return placeholder;
    },
    language:()=>{const items=languageItems();return items.length?selectList(t("言語","Language"),"language",items):null;},
    theme:()=>{
      if(!theme)return null;
      const placeholder=el("span");placeholder.className="deferred";
      jobs.push(async()=>{
        const controller=await theme;
        if(!dialog.isConnected||!dialog.open)return;
        if(!controller){placeholder.remove();refreshGroups();return;}
        const n=row(t("外観","Appearance"),"theme"),choices=el("div");choices.className="theme-choices";choices.setAttribute("role","group");choices.setAttribute("aria-label",t("外観","Appearance"));
        const buttons=[];
        const update=()=>buttons.forEach(([b,value])=>{const selected=controller.mode===value;b.setAttribute("aria-pressed",String(selected));b.part.toggle("theme-selected",selected);});
        for(const [value,name] of [["auto",t("自動","Auto")],["light",t("ライト","Light")],["dark",t("ダーク","Dark")]]){
          const b=el("button","theme-option");b.type="button";b.title=name;b.setAttribute("aria-label",name);b.append(icon(value));b.addEventListener("click",()=>{controller.set(value);update();});buttons.push([b,value]);choices.append(b);
        }
        update();n.append(choices);placeholder.replaceWith(n);refreshGroups();
      });return placeholder;
    },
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
  const empty=el("p",null,t("利用できる機能はありません。","No utilities available."));
  function refreshGroups(){
    actions.hidden=!actions.childNodes.length;
    settings.hidden=!settings.childNodes.length;
    empty.hidden=!actions.hidden||!settings.hidden;
  }
  dialog.append(actions,settings,empty,status);refreshGroups();
  deferred.set(dialog,()=>{for(const job of jobs)void job();});
  return dialog;
}
