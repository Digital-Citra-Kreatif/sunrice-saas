import{u as e,_ as s,j as a,r,b as o,S as l}from"./state-Ce16en2P.js";import{t as i,a as n}from"./admin-BOVk8rkX.js";import{L as t}from"./list-DC532Ohv.js";import{N as c}from"./new-workspace-DH21nJt3.js";import{P as p}from"./plus-ZqRRyBhM.js";function d({workspaces:d,creating:m}){e.useBreadcrumbs([{label:i("Workspaces")}]);const[h,j]=s.useState(!1);/* @__PURE__ */
return a.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */a.jsx(r.Head,{title:i("Workspaces")}),
/* @__PURE__ */a.jsx(e.PageHeader,{title:i("Workspaces"),description:m.why??i("Where your things are kept, and who works on them with you."),primary:m.may&&/* @__PURE__ */a.jsxs(e.Button,{onClick:()=>j(!0),children:[
/* @__PURE__ */a.jsx(p,{"aria-hidden":"true"}),i("New workspace")]})}),
/* @__PURE__ */a.jsx(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */a.jsx(t,{list:d,empty:i("You are not in a workspace yet."),columns:[{label:i("Workspace"),cell:e=>/* @__PURE__ */a.jsx(r.Link,{href:n(`workspaces/${e.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:e.name})},{label:i("Your role"),cell:e=>o(e.role)},{label:i("State"),cell:e=>/* @__PURE__ */a.jsx(l,{...e})}]})}),
/* @__PURE__ */a.jsx(e.Dialog,{open:h,onOpenChange:j,children:/* @__PURE__ */a.jsxs(e.DialogContent,{children:[
/* @__PURE__ */a.jsxs(e.DialogHeader,{children:[
/* @__PURE__ */a.jsx(e.DialogTitle,{children:i("New workspace")}),
/* @__PURE__ */a.jsx(e.DialogDescription,{children:i("Name it after your company or your project. You can change the name later.")})]}),
/* @__PURE__ */a.jsx(c,{})]})})]})}export{d as default};
