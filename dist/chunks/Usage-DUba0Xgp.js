import{u as s,j as a,r as e,c as l,b as t}from"./state-BOt38q8B.js";import{t as n}from"./admin-ChNV3mKp.js";import{d as r}from"./form-R0Z8mJiR.js";import{L as i}from"./list-BVNgsqa5.js";function o({usage:l,amounts:t,plans:r}){return s.useBreadcrumbs([{label:n("Usage")}]),/* @__PURE__ */a.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */a.jsx(e.Head,{title:n("Usage")}),
/* @__PURE__ */a.jsx(s.PageHeader,{title:n("Usage"),description:n("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.")}),
/* @__PURE__ */a.jsxs("div",{className:"saas:grid saas:gap-4 saas:md:grid-cols-2",children:[l.map(({key:s,...e})=>/* @__PURE__ */a.jsx(d,{plans:r,...e},s)),t.map(({key:s,...e})=>/* @__PURE__ */a.jsx(u,{...e},s))]}),l.filter(({waiting:s})=>s.total>0).map(({key:e,label:l,waiting:t})=>/* @__PURE__ */a.jsxs(s.Card,{className:"saas:gap-0 saas:overflow-hidden saas:pb-0",children:[
/* @__PURE__ */a.jsxs(s.CardHeader,{className:"saas:pb-5",children:[
/* @__PURE__ */a.jsx(s.CardTitle,{children:n("Not in use: :things",{things:l})}),
/* @__PURE__ */a.jsx(s.CardDescription,{children:n("Nothing here is deleted. You can still open and export it.")})]}),
/* @__PURE__ */a.jsx(i,{list:t,empty:null,columns:[{label:n("Name"),cell:s=>/* @__PURE__ */a.jsx("span",{className:"saas:font-medium",children:s.title})},{label:n("What you can do"),cell:s=>/* @__PURE__ */a.jsx("span",{className:"saas:whitespace-normal",children:s.why})}]})]},e))]})}function d({label:t,limit:r,total:i,inUse:o,plans:d}){/* @__PURE__ */
return a.jsxs(s.Card,{children:[
/* @__PURE__ */a.jsxs(s.CardHeader,{children:[
/* @__PURE__ */a.jsx(s.CardTitle,{children:t}),i!==o&&/* @__PURE__ */a.jsx(s.CardDescription,{children:n(":used in use, :waiting not in use",{used:l(o),waiting:l(i-o)})})]}),
/* @__PURE__ */a.jsxs(s.CardContent,{className:"saas:grid saas:gap-3",children:[
/* @__PURE__ */a.jsx(m,{label:t,used:i,limit:r}),
/* @__PURE__ */a.jsx("p",{className:"saas:text-sm saas:text-muted-foreground",children:null===r?n("No limit"):i<r?n("Room for :count more",{count:l(r-i)}):i>r?n("More than your limit. The newest are not in use."):null===d?n("No room for more. Delete one you do not need, or ask us for more room."):/* @__PURE__ */a.jsxs(a.Fragment,{children:[n("No room for more. Delete one you do not need, or upgrade your plan.")," ",
/* @__PURE__ */a.jsx(e.Link,{href:d,className:"saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4",children:n("See the plans")})]})})]})]})}function u({label:e,limit:i,used:o,again:d}){/* @__PURE__ */
return a.jsxs(s.Card,{children:[
/* @__PURE__ */a.jsxs(s.CardHeader,{children:[
/* @__PURE__ */a.jsx(s.CardTitle,{children:e}),0!==i&&/* @__PURE__ */a.jsx(s.CardDescription,{children:t(i,!0)})]}),
/* @__PURE__ */a.jsxs(s.CardContent,{className:"saas:grid saas:gap-3",children:[0!==i&&/* @__PURE__ */a.jsx(m,{label:e,used:o,limit:i}),
/* @__PURE__ */a.jsx("p",{className:"saas:text-sm saas:text-muted-foreground",children:null===i?n("Used this month"):0===i?n("What you have now does not include this."):o<i?n(":count left this month. It starts again on :day.",{count:l(i-o),day:r(d)}):n("Used up for this month. It starts again on :day.",{day:r(d)})})]})]})}function m({label:s,used:e,limit:t}){const r=null===t?0:e>=t?100:e/t*100,i=null===t?l(e):n(":used of :limit",{used:l(e),limit:l(t)});/* @__PURE__ */
return a.jsxs(a.Fragment,{children:[
/* @__PURE__ */a.jsx("p",{className:"saas:text-2xl saas:font-medium saas:tabular-nums",children:i}),null!==t&&/* @__PURE__ */a.jsx("div",{role:"meter","aria-label":s,"aria-valuemin":0,"aria-valuemax":t,"aria-valuenow":Math.min(e,t),"aria-valuetext":i,className:"saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted",children:/* @__PURE__ */a.jsx("div",{className:"saas:h-full saas:rounded-full "+(100===r?"saas:bg-destructive":r>=80?"saas:bg-amber-500":"saas:bg-primary"),style:{width:`${r}%`}})})]})}export{o as default};
