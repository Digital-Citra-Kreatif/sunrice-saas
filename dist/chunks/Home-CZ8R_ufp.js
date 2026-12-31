import{j as s,r as a,u as e,a as r,d as i,S as n}from"./state-ChHsHMRu.js";import{t,a as d}from"./admin-npK9q0l5.js";import{U as o,D as l}from"./due-D6O5zZ96.js";import{e as c,W as h}from"./form-Dr7lbTVL.js";import{N as m}from"./new-workspace-XoPUN5D4.js";import{P as x}from"./plus-C2HkhZV_.js";const j={name:"chevron-right",size:24,node:[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]},p=c(j);function u({name:c,workspaces:m,more:j,things:u,ending:g,invoice:w,waiting:y,creating:k}){const C=u.every(s=>0===s.total),N=/* @__PURE__ */s.jsxs(s.Fragment,{children:[g&&/* @__PURE__ */s.jsx(h,{children:/* @__PURE__ */s.jsx(o,{plan:g})}),w&&/* @__PURE__ */s.jsx(l,{invoice:w})]});return 0===m.length?/* @__PURE__ */s.jsx(f,{name:c,creating:k,children:N}):/* @__PURE__ */s.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */s.jsx(a.Head,{title:t("Home")}),
/* @__PURE__ */s.jsx(e.PageHeader,{title:t("Hello, :name",{name:c})}),N,y&&/* @__PURE__ */s.jsxs(h,{children:[t("Something is not in use. Nothing is lost.")," ",
/* @__PURE__ */s.jsx(a.Link,{href:d("usage"),className:"saas:font-medium saas:underline saas:underline-offset-4",children:t("See what you use")})]}),u.length>0&&/* @__PURE__ */s.jsx("div",{className:"saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3",children:u.map(i=>/* @__PURE__ */s.jsxs(e.Card,{children:[
/* @__PURE__ */s.jsxs(e.CardHeader,{children:[
/* @__PURE__ */s.jsx(e.CardTitle,{children:i.label}),C&&i.create&&/* @__PURE__ */s.jsx(e.CardDescription,{children:t("Your workspace is ready. This is where to start.")})]}),
/* @__PURE__ */s.jsxs(e.CardContent,{className:"saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3",children:[
/* @__PURE__ */s.jsx("span",{className:"saas:text-2xl saas:font-medium saas:tabular-nums",children:r(i)}),
/* @__PURE__ */s.jsxs("div",{className:"saas:flex saas:gap-2",children:[i.list&&i.total>0&&/* @__PURE__ */s.jsx(e.Button,{variant:"outline",size:"sm",asChild:!0,children:/* @__PURE__ */s.jsx(a.Link,{href:i.list,children:t("Open")})}),i.create&&/* @__PURE__ */s.jsx(e.Button,{size:"sm",asChild:!0,children:/* @__PURE__ */s.jsxs(a.Link,{href:i.create,children:[
/* @__PURE__ */s.jsx(x,{"aria-hidden":"true"}),t("Add")]})})]})]})]},i.key))}),
/* @__PURE__ */s.jsxs(e.Card,{className:"saas:gap-0 saas:overflow-hidden saas:pb-0",children:[
/* @__PURE__ */s.jsx(e.CardHeader,{className:"saas:pb-5",children:/* @__PURE__ */s.jsx(e.CardTitle,{children:t("Your workspaces")})}),
/* @__PURE__ */s.jsxs("ul",{className:"saas:divide-y saas:divide-border saas:border-t saas:border-border",children:[m.map(e=>/* @__PURE__ */s.jsx("li",{children:/* @__PURE__ */s.jsxs(a.Link,{href:d(`workspaces/${e.id}`),className:"saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50",children:[
/* @__PURE__ */s.jsxs("span",{className:"saas:min-w-0 saas:flex-1",children:[
/* @__PURE__ */s.jsx("span",{className:"saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]",children:e.name}),
/* @__PURE__ */s.jsx("span",{className:"saas:text-xs saas:text-muted-foreground",children:i(e.role)})]}),!e.active&&/* @__PURE__ */s.jsx(n,{...e}),
/* @__PURE__ */s.jsx(p,{"aria-hidden":"true",className:"saas:size-4 saas:shrink-0 saas:text-muted-foreground"})]})},e.id)),j>0&&/* @__PURE__ */s.jsx("li",{children:/* @__PURE__ */s.jsx(a.Link,{href:d("workspaces"),className:"saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50",children:t("And :count more",{count:j})})})]})]})]})}function f({name:r,creating:i,children:n}){/* @__PURE__ */
return s.jsxs("div",{className:"saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12",children:[
/* @__PURE__ */s.jsx(a.Head,{title:t("Home")}),
/* @__PURE__ */s.jsx(e.PageHeader,{title:t("Welcome, :name",{name:r}),description:i.may?t("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others."):void 0}),n,i.may?/* @__PURE__ */s.jsxs(e.Card,{children:[
/* @__PURE__ */s.jsxs(e.CardHeader,{children:[
/* @__PURE__ */s.jsx(e.CardTitle,{children:t("Create your first workspace")}),
/* @__PURE__ */s.jsx(e.CardDescription,{children:t("Name it after your company or your project. You can change the name later.")})]}),
/* @__PURE__ */s.jsx(e.CardContent,{children:/* @__PURE__ */s.jsx(m,{})})]}):/* @__PURE__ */s.jsx(e.Card,{children:/* @__PURE__ */s.jsxs(e.CardHeader,{children:[
/* @__PURE__ */s.jsx(e.CardTitle,{children:t("You are not in a workspace yet")}),
/* @__PURE__ */s.jsxs(e.CardDescription,{children:[i.why," ",t("Ask someone who has one to invite you, with the email address of this account.")]})]})}),i.may&&/* @__PURE__ */s.jsx("p",{className:"saas:text-sm saas:text-muted-foreground",children:t("Were you invited to one? Then open the link in the email you got, and you are in.")})]})}export{u as default};
