import{j as e,u as n}from"./state-BOt38q8B.js";import{t}from"./admin-ChNV3mKp.js";import{_ as o,u as s,P as i}from"./form-R0Z8mJiR.js";function r({title:r=t("Are you sure?"),question:a,action:l,destructive:c=!1,ready:d=!0,back:u=t("Cancel"),more:j,fields:h=[],onClose:p,send:f,children:m}){const[x,g]=o.useState(!1),[C,D]=o.useState({});s(C);/* @__PURE__ */
return e.jsx(n.Dialog,{open:!0,onOpenChange:e=>e||p(),children:/* @__PURE__ */e.jsxs(n.DialogContent,{children:[
/* @__PURE__ */e.jsxs(n.DialogHeader,{children:[
/* @__PURE__ */e.jsx(n.DialogTitle,{children:r}),
/* @__PURE__ */e.jsxs(n.DialogDescription,{children:[a&&`${a} `,m]})]}),"function"==typeof j?j(C):j,
/* @__PURE__ */e.jsx(i,{message:Object.entries(C).find(([e])=>!h.includes(e))?.[1]}),
/* @__PURE__ */e.jsxs(n.DialogFooter,{children:[
/* @__PURE__ */e.jsx(n.Button,{type:"button",variant:"outline",onClick:p,children:u}),
/* @__PURE__ */e.jsx(n.Button,{type:"button",variant:c?"destructive":"default",disabled:x||!d,onClick:()=>{g(!0),f({preserveScroll:!0,onSuccess:p,onError:D,onFinish:()=>g(!1)})},children:l})]})]})})}export{r as C};
