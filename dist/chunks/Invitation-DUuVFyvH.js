import{u as a,j as s,r as e,W as t}from"./state-BOt38q8B.js";import{t as i,a as n}from"./admin-ChNV3mKp.js";import{_ as r,P as o}from"./form-R0Z8mJiR.js";function d({title:d,text:l,invitation:c}){a.useBreadcrumbs([{label:i("Invitation")}]);const[m,h]=r.useState(!1),[x,j]=r.useState();/* @__PURE__ */
return s.jsxs("div",{className:"saas:flex saas:flex-col saas:gap-6",children:[
/* @__PURE__ */s.jsx(e.Head,{title:d}),
/* @__PURE__ */s.jsx(a.PageHeader,{title:/* @__PURE__ */s.jsx(t,{children:d})}),
/* @__PURE__ */s.jsx(a.Card,{className:"saas:max-w-2xl",children:/* @__PURE__ */s.jsxs(a.CardContent,{className:"saas:grid saas:gap-5",children:[
/* @__PURE__ */s.jsx("p",{className:"saas:text-sm",children:c?`${i(":name would like to work with you there.",{name:c.by})} ${"admin"===c.role?i("As a workspace admin you can add and delete things, and invite people."):i("As a member you can see and edit what is in it.")}`:l}),
/* @__PURE__ */s.jsx(o,{message:x}),
/* @__PURE__ */s.jsx("div",{children:c?/* @__PURE__ */s.jsx(a.Button,{disabled:m,onClick:()=>{h(!0),e.router.post(c?.accept??"",{},{onError:a=>j(Object.values(a)[0]),onFinish:()=>h(!1)})},children:i("Accept the invitation")}):/* @__PURE__ */s.jsx(a.Button,{variant:"outline",asChild:!0,children:/* @__PURE__ */s.jsx(e.Link,{href:n(""),children:i("To the dashboard")})})})]})})]})}export{d as default};
