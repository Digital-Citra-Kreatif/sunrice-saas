import{r as a,j as e,u as s}from"./state-Bjz1tqWP.js";import{t as r,a as t}from"./admin-BRQ945aX.js";import{F as o}from"./form-BjZa0fXQ.js";function n(){const n=a.useForm({name:""});/* @__PURE__ */
return e.jsxs("form",{noValidate:!0,onSubmit:a=>{a.preventDefault(),n.post(t("workspaces"))},className:"saas:grid saas:gap-4",children:[
/* @__PURE__ */e.jsx(o,{id:"name",required:!0,label:r("Name"),error:n.errors.name,children:a=>/* @__PURE__ */e.jsx(s.Input,{...a,maxLength:255,autoComplete:"organization",value:n.data.name,onChange:a=>n.setData("name",a.target.value)})}),
/* @__PURE__ */e.jsx("div",{children:/* @__PURE__ */e.jsx(s.Button,{type:"submit",disabled:n.processing,children:r("Make workspace")})})]})}export{n as N};
