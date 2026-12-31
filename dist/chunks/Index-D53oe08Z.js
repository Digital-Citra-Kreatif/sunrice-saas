import{u as e,j as a,r as s,c as l,a as r,S as t}from"./state-ChHsHMRu.js";import{t as c,a as n}from"./admin-npK9q0l5.js";import{L as o}from"./list-7YXNGY3U.js";function i({query:i,entities:m,workspaces:u}){e.useBreadcrumbs([{label:c("Workspaces")}]);const d=e=>{const a={...i,...e};s.router.get(n("saas/workspaces"),{...a.search&&{search:a.search},...a.state&&{state:a.state}},{preserveState:!0,replace:!0})};/* @__PURE__ */
return a.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */a.jsx(s.Head,{title:c("Workspaces")}),
/* @__PURE__ */a.jsx(e.PageHeader,{title:c("Workspaces")}),
/* @__PURE__ */a.jsxs("div",{className:"saas:flex saas:flex-wrap saas:items-center saas:gap-2",children:[
/* @__PURE__ */a.jsx(e.SearchInput,{value:i.search,onSearch:e=>d({search:e}),placeholder:c("Search by name or owner…")}),
/* @__PURE__ */a.jsxs(e.Select,{value:i.state??"all",onValueChange:e=>d({state:"all"===e?null:e}),children:[
/* @__PURE__ */a.jsx(e.SelectTrigger,{className:"saas:w-auto saas:min-w-40 saas:max-w-full","aria-label":c("Status"),children:/* @__PURE__ */a.jsx(e.SelectValue,{})}),
/* @__PURE__ */a.jsxs(e.SelectContent,{children:[
/* @__PURE__ */a.jsx(e.SelectItem,{value:"all",children:c("Status: all")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"on",children:c("In use")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"off",children:c("Not in use")})]})]})]}),
/* @__PURE__ */a.jsx(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */a.jsx(o,{list:u,empty:i.search||i.state?/* @__PURE__ */a.jsx(e.NothingMatches,{onClear:()=>d({search:"",state:null})}):c("No workspaces yet. Customers make them."),columns:[{label:c("Workspace"),cell:e=>/* @__PURE__ */a.jsx(s.Link,{href:n(`saas/workspaces/${e.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:e.name})},{label:c("Owner"),name:!0,cell:e=>/* @__PURE__ */a.jsxs(a.Fragment,{children:[e.owner.name,
/* @__PURE__ */a.jsx("div",{className:"saas:text-xs saas:text-muted-foreground",children:e.owner.email!==e.owner.name&&e.owner.email})]})},{label:c("Members"),number:!0,cell:e=>l(e.people)},...m.map(e=>({label:e.label,number:!0,cell:a=>r(a.usage[e.key]??{total:0,inUse:0})})),{label:c("State"),cell:e=>/* @__PURE__ */a.jsx(t,{...e})}]})})]})}export{i as default};
