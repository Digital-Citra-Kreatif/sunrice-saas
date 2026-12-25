import{u as e,j as s,r as a,c as l,S as r}from"./state-D2rYdZoR.js";import{t,a as c}from"./admin-DBxUSh2r.js";import{L as n}from"./list-Ta__PJ8o.js";function o({query:o,entities:i,workspaces:m}){e.useBreadcrumbs([{label:t("Workspaces")}]);const h=e=>{const s={...o,...e};a.router.get(c("saas/workspaces"),{...s.search&&{search:s.search},...s.state&&{state:s.state}},{preserveState:!0,replace:!0})};/* @__PURE__ */
return s.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */s.jsx(a.Head,{title:t("Workspaces")}),
/* @__PURE__ */s.jsx(e.PageHeader,{title:t("Workspaces"),description:t("Where customers keep their things and work with others. Each has one owner, whose limits count.")}),
/* @__PURE__ */s.jsxs("div",{className:"saas:flex saas:flex-wrap saas:items-center saas:gap-2",children:[
/* @__PURE__ */s.jsx(e.SearchInput,{value:o.search,onSearch:e=>h({search:e}),placeholder:t("Search by name or owner…")}),
/* @__PURE__ */s.jsxs(e.Select,{value:o.state??"all",onValueChange:e=>h({state:"all"===e?null:e}),children:[
/* @__PURE__ */s.jsx(e.SelectTrigger,{className:"saas:w-56","aria-label":t("State"),children:/* @__PURE__ */s.jsx(e.SelectValue,{})}),
/* @__PURE__ */s.jsxs(e.SelectContent,{children:[
/* @__PURE__ */s.jsx(e.SelectItem,{value:"all",children:t("All workspaces")}),
/* @__PURE__ */s.jsx(e.SelectItem,{value:"on",children:t("In use")}),
/* @__PURE__ */s.jsx(e.SelectItem,{value:"off",children:t("Not in use")})]})]})]}),
/* @__PURE__ */s.jsx(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */s.jsx(n,{list:m,empty:o.search||o.state?t("No workspace matches this."):t("No workspaces yet. Customers make them."),columns:[{label:t("Workspace"),cell:e=>/* @__PURE__ */s.jsx(a.Link,{href:c(`saas/workspaces/${e.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:e.name})},{label:t("Owner"),name:!0,cell:e=>/* @__PURE__ */s.jsxs(s.Fragment,{children:[e.owner.name,
/* @__PURE__ */s.jsx("div",{className:"saas:text-xs saas:text-muted-foreground",children:e.owner.email!==e.owner.name&&e.owner.email})]})},{label:t("People"),cell:e=>e.people},...i.map(e=>({label:e.label,cell:s=>l(s.usage[e.key]??{total:0,inUse:0})})),{label:t("State"),cell:e=>/* @__PURE__ */s.jsx(r,{...e})}]})})]})}export{o as default};
