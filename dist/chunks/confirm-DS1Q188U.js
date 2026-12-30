import{_ as e,j as n,u as t}from"./state-Bjz1tqWP.js";import{t as o}from"./admin-BRQ945aX.js";import{P as i}from"./form-BjZa0fXQ.js";function s({title:s,action:r,destructive:a=!1,ready:l=!0,back:c=o("Cancel"),more:d,fields:u=[],onClose:j,send:h,children:p}){const[f,m]=e.useState(!1),[x,g]=e.useState({});/* @__PURE__ */
return n.jsx(t.Dialog,{open:!0,onOpenChange:e=>e||j(),children:/* @__PURE__ */n.jsxs(t.DialogContent,{children:[
/* @__PURE__ */n.jsxs(t.DialogHeader,{children:[
/* @__PURE__ */n.jsx(t.DialogTitle,{children:s}),
/* @__PURE__ */n.jsx(t.DialogDescription,{children:p})]}),"function"==typeof d?d(x):d,
/* @__PURE__ */n.jsx(i,{message:Object.entries(x).find(([e])=>!u.includes(e))?.[1]}),
/* @__PURE__ */n.jsxs(t.DialogFooter,{children:[
/* @__PURE__ */n.jsx(t.Button,{type:"button",variant:"outline",onClick:j,children:c}),
/* @__PURE__ */n.jsx(t.Button,{type:"button",variant:a?"destructive":"default",disabled:f||!l,onClick:()=>{m(!0),h({preserveScroll:!0,onSuccess:j,onError:g,onFinish:()=>m(!1)})},children:r})]})]})})}export{s as C};
