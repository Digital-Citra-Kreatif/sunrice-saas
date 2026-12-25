import{r as a,j as e,u as r}from"./state-D2rYdZoR.js";import{t as s,a as o}from"./admin-DBxUSh2r.js";import{F as n}from"./form-bOQcuGIj.js";function t(){const t=a.useForm({name:""});/* @__PURE__ */
return e.jsxs("form",{onSubmit:a=>{a.preventDefault(),t.post(o("workspaces"))},className:"saas:grid saas:gap-4",children:[
/* @__PURE__ */e.jsx(n,{id:"name",required:!0,label:s("Name"),error:t.errors.name,children:/* @__PURE__ */e.jsx(r.Input,{id:"name",required:!0,maxLength:255,autoComplete:"organization",value:t.data.name,"aria-invalid":void 0!==t.errors.name,onChange:a=>t.setData("name",a.target.value)})}),
/* @__PURE__ */e.jsx("div",{children:/* @__PURE__ */e.jsx(r.Button,{type:"submit",disabled:t.processing,children:s("Make workspace")})})]})}export{t as N};
