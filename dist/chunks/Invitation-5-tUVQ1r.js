import{_ as a,j as s,r as e,u as t}from"./state-D2rYdZoR.js";import{t as i,a as r}from"./admin-DBxUSh2r.js";import{P as n}from"./form-bOQcuGIj.js";function d({title:d,text:o,invitation:l}){const[c,h]=a.useState(!1),[m,x]=a.useState();/* @__PURE__ */
return s.jsxs("div",{className:"saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12",children:[
/* @__PURE__ */s.jsx(e.Head,{title:d}),
/* @__PURE__ */s.jsxs(t.Card,{children:[
/* @__PURE__ */s.jsxs(t.CardHeader,{children:[
/* @__PURE__ */s.jsx(t.CardTitle,{className:"saas:text-xl saas:[overflow-wrap:anywhere]",children:d}),
/* @__PURE__ */s.jsx(t.CardDescription,{children:l?`${i(":name would like to work with you there.",{name:l.by})} ${"admin"===l.role?i("As a workspace admin you can add and delete things, and invite people."):i("As a member you can see and edit what is in it.")}`:o})]}),
/* @__PURE__ */s.jsxs(t.CardContent,{className:"saas:grid saas:gap-3",children:[
/* @__PURE__ */s.jsx(n,{message:m}),
/* @__PURE__ */s.jsx("div",{children:l?/* @__PURE__ */s.jsx(t.Button,{disabled:c,onClick:()=>{h(!0),e.router.post(l?.accept??"",{},{onError:a=>x(Object.values(a)[0]),onFinish:()=>h(!1)})},children:i("Accept the invitation")}):/* @__PURE__ */s.jsx(t.Button,{variant:"outline",asChild:!0,children:/* @__PURE__ */s.jsx(e.Link,{href:r(""),children:i("To the dashboard")})})})]})]})]})}export{d as default};
