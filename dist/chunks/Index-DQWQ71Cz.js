import{u as e,j as s,r as a,d as r,S as o}from"./state-BOt38q8B.js";import{t as l,a as i}from"./admin-ChNV3mKp.js";import{_ as n}from"./form-R0Z8mJiR.js";import{L as t}from"./list-BVNgsqa5.js";import{N as c}from"./new-workspace-LewzSbX8.js";import{P as p}from"./plus-BOUJIGqJ.js";function m({workspaces:m,creating:d}){e.useBreadcrumbs([{label:l("Workspaces")}]);const[j,h]=n.useState(!1);/* @__PURE__ */
return s.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */s.jsx(a.Head,{title:l("Workspaces")}),
/* @__PURE__ */s.jsx(e.PageHeader,{title:l("Workspaces"),description:d.why??l("Where your things are kept, and who works on them with you."),primary:d.may&&/* @__PURE__ */s.jsxs(e.Button,{onClick:()=>h(!0),children:[
/* @__PURE__ */s.jsx(p,{"aria-hidden":"true"}),l("New workspace")]})}),
/* @__PURE__ */s.jsx(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:py-0",children:/* @__PURE__ */s.jsx(t,{list:m,empty:l("You are not in a workspace yet."),columns:[{label:l("Workspace"),cell:e=>/* @__PURE__ */s.jsx(a.Link,{href:i(`workspaces/${e.id}`),className:"saas:font-medium saas:underline-offset-4 saas:hover:underline",children:e.name})},{label:l("Your role"),cell:e=>r(e.role)},{label:l("State"),cell:e=>/* @__PURE__ */s.jsx(o,{...e})}]})}),
/* @__PURE__ */s.jsx(e.Dialog,{open:j,onOpenChange:h,children:/* @__PURE__ */s.jsxs(e.DialogContent,{children:[
/* @__PURE__ */s.jsxs(e.DialogHeader,{children:[
/* @__PURE__ */s.jsx(e.DialogTitle,{children:l("New workspace")}),
/* @__PURE__ */s.jsx(e.DialogDescription,{children:l("Name it after your company or your project. You can change the name later.")})]}),
/* @__PURE__ */s.jsx(c,{onCancel:()=>h(!1)})]})})]})}export{m as default};
