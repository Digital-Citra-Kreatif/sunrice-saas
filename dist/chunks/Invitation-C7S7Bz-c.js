import{u as a,_ as s,j as e,r as t,W as i}from"./state-pOkSCRUO.js";import{t as n,a as r}from"./admin-CfkZ8_m6.js";import{P as o}from"./form-CKo9C5t-.js";function d({title:d,text:l,invitation:c}){a.useBreadcrumbs([{label:n("Invitation")}]);const[m,h]=s.useState(!1),[x,j]=s.useState();/* @__PURE__ */
return e.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */e.jsx(t.Head,{title:d}),
/* @__PURE__ */e.jsx(a.PageHeader,{title:/* @__PURE__ */e.jsx(i,{children:d})}),
/* @__PURE__ */e.jsx(a.Card,{className:"saas:max-w-2xl",children:/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:gap-5",children:[
/* @__PURE__ */e.jsx("p",{className:"saas:text-sm",children:c?`${n(":name would like to work with you there.",{name:c.by})} ${"admin"===c.role?n("As a workspace admin you can add and delete things, and invite people."):n("As a member you can see and edit what is in it.")}`:l}),
/* @__PURE__ */e.jsx(o,{message:x}),
/* @__PURE__ */e.jsx("div",{children:c?/* @__PURE__ */e.jsx(a.Button,{disabled:m,onClick:()=>{h(!0),t.router.post(c?.accept??"",{},{onError:a=>j(Object.values(a)[0]),onFinish:()=>h(!1)})},children:n("Accept the invitation")}):/* @__PURE__ */e.jsx(a.Button,{variant:"outline",asChild:!0,children:/* @__PURE__ */e.jsx(t.Link,{href:r(""),children:n("To the dashboard")})})})]})})]})}export{d as default};
