import{u as e,j as a,r as s,m as t}from"./state-pOkSCRUO.js";import{t as l,a as r}from"./admin-CfkZ8_m6.js";import{d as n}from"./form-CKo9C5t-.js";import{f as c,W as d,w as i,a as m}from"./invoices-BTSIgvRy.js";import{L as u}from"./list-CUY6Nrjj.js";function o({query:o,payments:h}){e.useBreadcrumbs([{label:l("Payments")}]);const x=e=>{const a={...o,...e};s.router.get(r("saas/payments"),{...a.search&&{search:a.search},...a.status&&{status:a.status}},{preserveState:!0,replace:!0})};/* @__PURE__ */
return a.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */a.jsx(s.Head,{title:l("Payments")}),
/* @__PURE__ */a.jsx(e.PageHeader,{title:l("Payments")}),
/* @__PURE__ */a.jsxs("div",{className:"saas:flex saas:flex-wrap saas:items-center saas:gap-2",children:[
/* @__PURE__ */a.jsx(e.SearchInput,{value:o.search,onSearch:e=>x({search:e}),placeholder:l("Search by number, name or email…")}),
/* @__PURE__ */a.jsxs(e.Select,{value:o.status??"all",onValueChange:e=>x({status:"all"===e?null:e}),children:[
/* @__PURE__ */a.jsx(e.SelectTrigger,{className:"saas:w-60","aria-label":l("Status"),children:/* @__PURE__ */a.jsx(e.SelectValue,{})}),
/* @__PURE__ */a.jsxs(e.SelectContent,{children:[
/* @__PURE__ */a.jsx(e.SelectItem,{value:"all",children:l("All payments")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"review",children:l("To review")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"pending",children:l("Not paid yet")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"paid",children:l("Paid")}),"back"===o.status&&/* @__PURE__ */a.jsx(e.SelectItem,{value:"back",children:l("Went back at Midtrans")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"refunded",children:l("Refunded, all or a part")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"failed",children:l("Rejected, replaced or not paid")})]})]})]}),
/* @__PURE__ */a.jsx(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */a.jsx(u,{list:h,empty:o.search||o.status?/* @__PURE__ */a.jsx(e.NothingMatches,{onClear:()=>x({search:"",status:null})}):l("No payments yet."),columns:[{label:l("Invoice"),cell:e=>/* @__PURE__ */a.jsxs(a.Fragment,{children:[
/* @__PURE__ */a.jsx(s.Link,{href:r(`saas/payments/${e.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:e.invoice}),
/* @__PURE__ */a.jsx("div",{className:"saas:text-xs saas:whitespace-normal saas:text-muted-foreground",children:/* @__PURE__ */a.jsx(d,{customer:e.customer,link:!1})})]})},{label:l("Description"),name:!0,cell:c},{label:l("Amount"),number:!0,cell:e=>/* @__PURE__ */a.jsxs(a.Fragment,{children:[t(e.amount,e.currency),
/* @__PURE__ */a.jsx("div",{className:"saas:text-xs saas:text-muted-foreground",children:i(e.method)})]})},{label:l("Changed"),cell:e=>n(e.day)},{label:l("Status"),cell:e=>/* @__PURE__ */a.jsxs(a.Fragment,{children:[
/* @__PURE__ */a.jsx(m,{method:e.method,status:e.status}),e.refunded>0&&"paid"===e.status&&/* @__PURE__ */a.jsx("div",{className:"saas:mt-1 saas:text-xs saas:text-muted-foreground",children:l("Refunded: :amount",{amount:t(e.refunded,e.currency)})})]})}]})})]})}export{o as default};
