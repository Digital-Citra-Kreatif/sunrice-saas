import{_ as e,j as n,u as t}from"./state-DoF7TlBh.js";import{t as o}from"./admin-DEHK_m7b.js";import{u as s,P as i}from"./form-BWGACT-q.js";function r({title:r=o("Are you sure?"),question:a,action:l,destructive:c=!1,ready:d=!0,back:u=o("Cancel"),more:j,fields:h=[],onClose:p,send:f,children:m}){const[x,g]=e.useState(!1),[C,D]=e.useState({});s(C);/* @__PURE__ */
return n.jsx(t.Dialog,{open:!0,onOpenChange:e=>e||p(),children:/* @__PURE__ */n.jsxs(t.DialogContent,{children:[
/* @__PURE__ */n.jsxs(t.DialogHeader,{children:[
/* @__PURE__ */n.jsx(t.DialogTitle,{children:r}),
/* @__PURE__ */n.jsxs(t.DialogDescription,{children:[a&&`${a} `,m]})]}),"function"==typeof j?j(C):j,
/* @__PURE__ */n.jsx(i,{message:Object.entries(C).find(([e])=>!h.includes(e))?.[1]}),
/* @__PURE__ */n.jsxs(t.DialogFooter,{children:[
/* @__PURE__ */n.jsx(t.Button,{type:"button",variant:"outline",onClick:p,children:u}),
/* @__PURE__ */n.jsx(t.Button,{type:"button",variant:c?"destructive":"default",disabled:x||!d,onClick:()=>{g(!0),f({preserveScroll:!0,onSuccess:p,onError:D,onFinish:()=>g(!1)})},children:l})]})]})})}export{r as C};
