import{u as s,j as a,r as e,e as n,a as t}from"./state-D2rYdZoR.js";import{t as r}from"./admin-DBxUSh2r.js";import{d as l}from"./form-bOQcuGIj.js";import{L as i}from"./list-Ta__PJ8o.js";function o({usage:n,amounts:t,plans:l}){return s.useBreadcrumbs([{label:r("Usage")}]),/* @__PURE__ */a.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */a.jsx(e.Head,{title:r("Usage")}),
/* @__PURE__ */a.jsx(s.PageHeader,{title:r("Usage"),description:r("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.")}),
/* @__PURE__ */a.jsxs("div",{className:"saas:grid saas:gap-4 saas:md:grid-cols-2",children:[n.map(({key:s,...e})=>/* @__PURE__ */a.jsx(d,{plans:l,...e},s)),t.map(({key:s,...e})=>/* @__PURE__ */a.jsx(u,{...e},s))]}),n.filter(({waiting:s})=>s.total>0).map(({key:e,label:n,waiting:t})=>/* @__PURE__ */a.jsxs(s.Card,{className:"saas:gap-0 saas:overflow-hidden saas:pb-0",children:[
/* @__PURE__ */a.jsxs(s.CardHeader,{className:"saas:pb-5",children:[
/* @__PURE__ */a.jsx(s.CardTitle,{children:r("Not in use: :things",{things:n})}),
/* @__PURE__ */a.jsx(s.CardDescription,{children:r("Nothing here is deleted. You can still open and export it.")})]}),
/* @__PURE__ */a.jsx(i,{list:t,empty:null,columns:[{label:r("Name"),cell:s=>/* @__PURE__ */a.jsx("span",{className:"saas:font-medium",children:s.title})},{label:r("What you can do"),cell:s=>/* @__PURE__ */a.jsx("span",{className:"saas:whitespace-normal",children:s.why})}]})]},e))]})}function d({label:t,limit:l,total:i,inUse:o,plans:d}){/* @__PURE__ */
return a.jsxs(s.Card,{children:[
/* @__PURE__ */a.jsxs(s.CardHeader,{children:[
/* @__PURE__ */a.jsx(s.CardTitle,{children:t}),i!==o&&/* @__PURE__ */a.jsx(s.CardDescription,{children:r(":used in use, :waiting not in use",{used:n(o),waiting:n(i-o)})})]}),
/* @__PURE__ */a.jsxs(s.CardContent,{className:"saas:grid saas:gap-3",children:[
/* @__PURE__ */a.jsx(m,{used:i,limit:l}),
/* @__PURE__ */a.jsx("p",{className:"saas:text-sm saas:text-muted-foreground",children:null===l?r("No limit"):i<l?r("Room for :count more",{count:n(l-i)}):i>l?r("More than your limit. The newest are not in use."):null===d?r("No room for more. Delete one you do not need, or ask us for more room."):/* @__PURE__ */a.jsxs(a.Fragment,{children:[r("No room for more. Delete one you do not need, or upgrade your plan.")," ",
/* @__PURE__ */a.jsx(e.Link,{href:d,className:"saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4",children:r("See the plans")})]})})]})]})}function u({label:e,limit:i,used:o,again:d}){/* @__PURE__ */
return a.jsxs(s.Card,{children:[
/* @__PURE__ */a.jsxs(s.CardHeader,{children:[
/* @__PURE__ */a.jsx(s.CardTitle,{children:e}),0!==i&&/* @__PURE__ */a.jsx(s.CardDescription,{children:t(i,!0)})]}),
/* @__PURE__ */a.jsxs(s.CardContent,{className:"saas:grid saas:gap-3",children:[0!==i&&/* @__PURE__ */a.jsx(m,{used:o,limit:i}),
/* @__PURE__ */a.jsx("p",{className:"saas:text-sm saas:text-muted-foreground",children:null===i?r("Used this month"):0===i?r("What you have now does not include this."):o<i?r(":count left this month. It starts again on :day.",{count:n(i-o),day:l(d)}):r("Used up for this month. It starts again on :day.",{day:l(d)})})]})]})}function m({used:s,limit:e}){const t=null===e?0:0===e?100:Math.min(100,s/e*100);/* @__PURE__ */
return a.jsxs(a.Fragment,{children:[
/* @__PURE__ */a.jsx("p",{className:"saas:text-2xl saas:font-medium saas:tabular-nums",children:null===e?n(s):r(":used of :limit",{used:n(s),limit:n(e)})}),null!==e&&/* @__PURE__ */a.jsx("div",{"aria-hidden":"true",className:"saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted",children:/* @__PURE__ */a.jsx("div",{className:"saas:h-full saas:rounded-full "+(s>=e?"saas:bg-amber-500":"saas:bg-foreground/70"),style:{width:`${t}%`}})})]})}export{o as default};
