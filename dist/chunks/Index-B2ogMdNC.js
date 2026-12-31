import{u as s,j as e,r as a}from"./state-ChHsHMRu.js";import{t as l,a as t}from"./admin-npK9q0l5.js";import{W as r,c}from"./invoices-Bc4ghhlp.js";import{L as i}from"./list-7YXNGY3U.js";function n({query:n,invoices:o,may:u}){s.useBreadcrumbs([{label:l("Invoices")}]);const m=s=>{const e={...n,...s};a.router.get(t("saas/invoices"),{...e.search&&{search:e.search},...e.status&&{status:e.status}},{preserveState:!0,replace:!0})};/* @__PURE__ */
return e.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */e.jsx(a.Head,{title:l("Invoices")}),
/* @__PURE__ */e.jsx(s.PageHeader,{title:l("Invoices")}),
/* @__PURE__ */e.jsxs("div",{className:"saas:flex saas:flex-wrap saas:items-center saas:gap-2",children:[
/* @__PURE__ */e.jsx(s.SearchInput,{value:n.search,onSearch:s=>m({search:s}),placeholder:l("Search by number, name or email…")}),
/* @__PURE__ */e.jsxs(s.Select,{value:n.status??"all",onValueChange:s=>m({status:"all"===s?null:s}),children:[
/* @__PURE__ */e.jsx(s.SelectTrigger,{className:"saas:w-auto saas:min-w-40 saas:max-w-full","aria-label":l("Status"),children:/* @__PURE__ */e.jsx(s.SelectValue,{})}),
/* @__PURE__ */e.jsxs(s.SelectContent,{children:[
/* @__PURE__ */e.jsx(s.SelectItem,{value:"all",children:l("Status: all")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"open",children:l("Unpaid")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"paid",children:l("Paid")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"void",children:l("Void")})]})]})]}),
/* @__PURE__ */e.jsx(s.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */e.jsx(i,{list:o,empty:n.search||n.status?/* @__PURE__ */e.jsx(s.NothingMatches,{onClear:()=>m({search:"",status:null})}):l("No invoices yet."),columns:[{label:l("Invoice number"),cell:s=>/* @__PURE__ */e.jsxs(e.Fragment,{children:[
/* @__PURE__ */e.jsx(a.Link,{href:t(`saas/invoices/${s.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:s.number}),
/* @__PURE__ */e.jsx("div",{className:"saas:text-xs saas:whitespace-normal saas:lg:min-w-40 saas:text-muted-foreground",children:/* @__PURE__ */e.jsx(r,{customer:s.customer,link:u.customers})})]})},...c(s=>t(`saas/invoices/${s.id}`),!0)]})})]})}export{n as default};
