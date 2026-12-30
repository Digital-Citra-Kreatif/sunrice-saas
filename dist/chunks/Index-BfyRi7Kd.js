import{u as e,_ as s,j as a,r,d as o,S as l}from"./state-pOkSCRUO.js";import{t as n,a as i}from"./admin-CfkZ8_m6.js";import{L as t}from"./list-CUY6Nrjj.js";import{N as c}from"./new-workspace-D-zTuxu3.js";import{P as p}from"./plus-BUQTgyfP.js";function d({workspaces:d,creating:m}){e.useBreadcrumbs([{label:n("Workspaces")}]);const[h,j]=s.useState(!1);/* @__PURE__ */
return a.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */a.jsx(r.Head,{title:n("Workspaces")}),
/* @__PURE__ */a.jsx(e.PageHeader,{title:n("Workspaces"),description:m.why??n("Where your things are kept, and who works on them with you."),primary:m.may&&/* @__PURE__ */a.jsxs(e.Button,{onClick:()=>j(!0),children:[
/* @__PURE__ */a.jsx(p,{"aria-hidden":"true"}),n("New workspace")]})}),
/* @__PURE__ */a.jsx(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */a.jsx(t,{list:d,empty:n("You are not in a workspace yet."),columns:[{label:n("Workspace"),cell:e=>/* @__PURE__ */a.jsx(r.Link,{href:i(`workspaces/${e.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:e.name})},{label:n("Your role"),cell:e=>o(e.role)},{label:n("State"),cell:e=>/* @__PURE__ */a.jsx(l,{...e})}]})}),
/* @__PURE__ */a.jsx(e.Dialog,{open:h,onOpenChange:j,children:/* @__PURE__ */a.jsxs(e.DialogContent,{children:[
/* @__PURE__ */a.jsxs(e.DialogHeader,{children:[
/* @__PURE__ */a.jsx(e.DialogTitle,{children:n("New workspace")}),
/* @__PURE__ */a.jsx(e.DialogDescription,{children:n("Name it after your company or your project. You can change the name later.")})]}),
/* @__PURE__ */a.jsx(c,{onCancel:()=>j(!1)})]})})]})}export{d as default};
