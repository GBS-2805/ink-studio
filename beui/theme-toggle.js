import{b as V}from"./chunk-S2S36EXH.js";import{c as P}from"./chunk-MQDKBLNQ.js";import{Wb as S,fb as k}from"./chunk-ZPGNFED3.js";import{e as E}from"./chunk-AN4M2NAZ.js";import{l as C}from"./chunk-WNS3QC3C.js";import"./chunk-AXSKGGUS.js";import"./chunk-YDYB6U2W.js";import"./chunk-6WQKYZOE.js";import{b as W,c as R}from"./chunk-SX3LT646.js";import{a as x,b as p}from"./chunk-BWK6SBOP.js";import{c}from"./chunk-GINGPXMU.js";var _=c(W());var t=c(x(),1),$=(e,s,d,a,u,r,h,l)=>{let m=document.documentElement,o=["light","dark"];function n(i){(Array.isArray(e)?e:[e]).forEach(v=>{let T=v==="class",z=T&&r?u.map(w=>r[w]||w):u;T?(m.classList.remove(...z),m.classList.add(r&&r[i]?r[i]:i)):m.setAttribute(v,i)}),y(i)}function y(i){l&&o.includes(i)&&(m.style.colorScheme=i)}function D(){return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(a)n(a);else try{let i=localStorage.getItem(s)||d,v=h&&i==="system"?D():i;n(v)}catch{}};var B=t.createContext(void 0),F={setTheme:e=>{},themes:[]},A=()=>{var e;return(e=t.useContext(B))!=null?e:F};var Y=t.memo(({forcedTheme:e,storageKey:s,attribute:d,enableSystem:a,enableColorScheme:u,defaultTheme:r,value:h,themes:l,nonce:m,scriptProps:o})=>{let n=JSON.stringify([d,s,r,e,l,h,a,u]).slice(1,-1);return t.createElement("script",{...o,suppressHydrationWarning:!0,nonce:typeof window>"u"?m:"",dangerouslySetInnerHTML:{__html:`(${$.toString()})(${n})`}})});var f=c(x());var b=c(p()),H={switchToLight:"Switch to light mode",switchToDark:"Switch to dark mode"},I="beui-theme-toggle-vt",L="cubic-bezier(0.4, 0, 0.2, 1)",K=`
html[data-beui-vt="rect"]::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}
html[data-beui-vt="rect"]::view-transition-new(root) {
  mix-blend-mode: normal;
  animation: beui-rect-reveal 400ms ease-out;
}
html[data-beui-vt="circle"]::view-transition-old(root),
html[data-beui-vt="circle-blur"]::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}
html[data-beui-vt="circle"]::view-transition-new(root) {
  mix-blend-mode: normal;
  animation: beui-circle-reveal 700ms ${L};
}
html[data-beui-vt="circle-blur"]::view-transition-new(root) {
  mix-blend-mode: normal;
  animation: beui-circle-blur-reveal 700ms ${L};
}
html[data-beui-vt="blinds"]::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}
/* Slats: a masked band widens inside every 72px tile, so the new theme opens
   across the page like a shutter. The band edge has to be a registered custom
   property - mask-image itself is not animatable, but it re-resolves every
   frame the property ticks. mask-size fixes the tile at 72px rather than
   letting a repeating gradient's last stop define it, which is what keeps the
   20px soft edge from dragging the tile wider than the slat and leaving a
   feathered gap that never closes; it also means both ends land clean, fully
   transparent at -20px and fully opaque at 72px. Falling back to no mask
   (unregistered property, so the var is invalid) reveals the page in one
   step. */
@property --beui-vt-slat {
  syntax: "<length>";
  inherits: false;
  initial-value: 72px;
}
html[data-beui-vt="blinds"]::view-transition-new(root) {
  mix-blend-mode: normal;
  mask-image: linear-gradient(
    90deg,
    #000 0 var(--beui-vt-slat),
    transparent calc(var(--beui-vt-slat) + 20px)
  );
  mask-size: 72px 100%;
  mask-repeat: repeat;
  animation: beui-blinds-reveal 700ms ${E};
}
@keyframes beui-rect-reveal {
  from { clip-path: var(--beui-vt-from, inset(100% 0 0 0)); }
  to   { clip-path: inset(0 0 0 0); }
}
@keyframes beui-circle-reveal {
  from { clip-path: circle(0% at var(--beui-vt-origin, 50% 100%)); }
  to   { clip-path: circle(150% at var(--beui-vt-origin, 50% 100%)); }
}
@keyframes beui-circle-blur-reveal {
  from { clip-path: circle(0% at var(--beui-vt-origin, 50% 100%)); filter: blur(8px); }
  to   { clip-path: circle(150% at var(--beui-vt-origin, 50% 100%)); filter: blur(0px); }
}
@keyframes beui-blinds-reveal {
  from { --beui-vt-slat: -20px; }
  to   { --beui-vt-slat: 72px; }
}
`,J={"top-left":"inset(0 100% 100% 0)","top-right":"inset(0 0 100% 100%)","bottom-left":"inset(100% 100% 0 0)","bottom-right":"inset(100% 0 0 100%)",center:"inset(50% 50% 50% 50%)","bottom-up":"inset(100% 0 0 0)"},U={"top-left":"0% 0%","top-right":"100% 0%","bottom-left":"0% 100%","bottom-right":"100% 100%",center:"50% 50%","bottom-up":"50% 100%"};function q({variant:e="rectangle",start:s="bottom-up"}={}){let{setTheme:d,resolvedTheme:a}=A(),u=C()??!1,[r,h]=(0,f.useState)(!1);(0,f.useEffect)(()=>h(!0),[]),(0,f.useEffect)(()=>{if(document.getElementById(I))return;let o=document.createElement("style");o.id=I,o.textContent=K,document.head.appendChild(o)},[]);let l=r&&a==="dark";return{isDark:l,mounted:r,toggle:()=>{let o=l?"light":"dark";if(u||!("startViewTransition"in document)){d(o);return}let n=document.documentElement;e==="rectangle"?(n.style.setProperty("--beui-vt-from",J[s]),n.dataset.beuiVt="rect"):e==="blinds"?n.dataset.beuiVt="blinds":(n.style.setProperty("--beui-vt-origin",U[s]),n.dataset.beuiVt=e),document.startViewTransition(()=>d(o)).finished.finally(()=>{delete n.dataset.beuiVt})}}}function M({variant:e="rectangle",start:s="bottom-up",className:d,iconClassName:a,labels:u,...r}){let h=P("themeToggle",H,u),{isDark:l,mounted:m,toggle:o}=q({variant:e,start:s});return(0,b.jsx)("button",{type:"button","aria-label":h(m&&l?"switchToLight":"switchToDark"),onClick:o,className:R("flex items-center justify-center",d),...r,children:m?(0,b.jsx)(V,{value:l?"dark":"light",animation:"blur",className:a,children:l?(0,b.jsx)(S,{className:a}):(0,b.jsx)(k,{className:a})}):(0,b.jsx)("span",{className:a,"aria-hidden":"true"})})}var g=c(p()),G=[{variant:"rectangle",label:"Rectangle"},{variant:"circle",label:"Circle"},{variant:"circle-blur",label:"Circle blur"},{variant:"blinds",label:"Blinds"}];function N(){return(0,g.jsx)("div",{className:"flex h-full w-full items-center justify-center gap-5",children:G.map(({variant:e,label:s})=>(0,g.jsxs)("div",{className:"flex flex-col items-center gap-2",children:[(0,g.jsx)(M,{variant:e,start:"bottom-up",className:"rounded-full border border-border bg-background p-2.5",iconClassName:"h-5 w-5"}),(0,g.jsx)("span",{className:"text-[11px] text-muted-foreground",children:s})]},e))})}var O=c(p()),Q=document.getElementById("root");(0,_.createRoot)(Q).render((0,O.jsx)(N,{}));
