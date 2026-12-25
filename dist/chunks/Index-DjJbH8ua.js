import{u as s,j as e,r as a}from"./state-Ce16en2P.js";import{t,a as l}from"./admin-BOVk8rkX.js";import{W as i,c as r}from"./invoices-BbpDq77H.js";import{L as c}from"./list-DC532Ohv.js";function n({query:n,invoices:o,may:d}){s.useBreadcrumbs([{label:t("Invoices")}]);const m=s=>{const e={...n,...s};a.router.get(l("saas/invoices"),{...e.search&&{search:e.search},...e.status&&{status:e.status}},{preserveState:!0,replace:!0})};/* @__PURE__ */
return e.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */e.jsx(a.Head,{title:t("Invoices")}),
/* @__PURE__ */e.jsx(s.PageHeader,{title:t("Invoices"),description:t("What customers have to pay, and what they paid. An invoice stays as it was issued.")}),
/* @__PURE__ */e.jsxs("div",{className:"saas:flex saas:flex-wrap saas:items-center saas:gap-2",children:[
/* @__PURE__ */e.jsx(s.SearchInput,{value:n.search,onSearch:s=>m({search:s}),placeholder:t("Search by number, name or email…")}),
/* @__PURE__ */e.jsxs(s.Select,{value:n.status??"all",onValueChange:s=>m({status:"all"===s?null:s}),children:[
/* @__PURE__ */e.jsx(s.SelectTrigger,{className:"saas:w-48","aria-label":t("Status"),children:/* @__PURE__ */e.jsx(s.SelectValue,{})}),
/* @__PURE__ */e.jsxs(s.SelectContent,{children:[
/* @__PURE__ */e.jsx(s.SelectItem,{value:"all",children:t("All invoices")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"open",children:t("Unpaid")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"paid",children:t("Paid")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"void",children:t("Void")})]})]})]}),
/* @__PURE__ */e.jsx(s.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */e.jsx(c,{list:o,empty:n.search||n.status?t("No invoice matches this."):t("No invoices yet."),columns:[{label:t("Number"),cell:s=>/* @__PURE__ */e.jsxs(e.Fragment,{children:[
/* @__PURE__ */e.jsx(a.Link,{href:l(`saas/invoices/${s.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:s.number}),
/* @__PURE__ */e.jsx("div",{className:"saas:text-xs saas:whitespace-normal saas:lg:min-w-40 saas:text-muted-foreground",children:/* @__PURE__ */e.jsx(i,{customer:s.customer,link:d.customers})})]})},...r(s=>l(`saas/invoices/${s.id}/print`))]})})]})}export{n as default};
