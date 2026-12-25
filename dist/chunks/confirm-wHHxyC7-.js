import{_ as e,j as t,u as o}from"./state-Ce16en2P.js";import{t as n}from"./admin-BOVk8rkX.js";import{P as s}from"./form-CxiXJbpd.js";function i({title:i,action:r,destructive:a=!1,ready:l=!0,back:c=n("Cancel"),more:d,onClose:u,send:j,children:h}){const[m,p]=e.useState(!1),[x,g]=e.useState();/* @__PURE__ */
return t.jsx(o.Dialog,{open:!0,onOpenChange:e=>e||u(),children:/* @__PURE__ */t.jsxs(o.DialogContent,{children:[
/* @__PURE__ */t.jsxs(o.DialogHeader,{children:[
/* @__PURE__ */t.jsx(o.DialogTitle,{children:i}),
/* @__PURE__ */t.jsx(o.DialogDescription,{children:h})]}),d,
/* @__PURE__ */t.jsx(s,{message:x}),
/* @__PURE__ */t.jsxs(o.DialogFooter,{children:[
/* @__PURE__ */t.jsx(o.Button,{type:"button",variant:"outline",onClick:u,children:c}),
/* @__PURE__ */t.jsx(o.Button,{type:"button",variant:a?"destructive":"default",disabled:m||!l,onClick:()=>{p(!0),j({preserveScroll:!0,onSuccess:u,onError:e=>g(Object.values(e)[0]),onFinish:()=>p(!1)})},children:r})]})]})})}export{i as C};
