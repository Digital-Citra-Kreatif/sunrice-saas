import{j as e,u as s,r as a}from"./state-D2rYdZoR.js";import{a as t,t as r}from"./admin-DBxUSh2r.js";import{w as n,a as i,C as l,P as o,W as d,R as c}from"./form-bOQcuGIj.js";function m(s){/* @__PURE__ */
return e.jsx(h,{...s},s.version)}function h(m){const{version:h,limits:u,features:p,settingsNav:f}=m;s.useBreadcrumbs([{label:r("Settings"),href:t("settings")},{label:r("Access")}]);const j=a.useForm((({limits:e,features:s,customers:a})=>({limits:Object.fromEntries(e.map(({key:e,value:s})=>[e,{to:null===s?"unlimited":"number",value:null===s?"":String(s)}])),open:Object.fromEntries(e.filter(({open:e})=>null!==e).map(({key:e,open:s})=>[e,!0===s])),features:Object.fromEntries(s.map(({key:e,state:s})=>[e,s])),customers:a,reason:""}))(m)),x=j.errors,v={version:h,limits:Object.fromEntries(Object.entries(j.data.limits).map(([e,{to:s,value:a}])=>[e,{to:s,value:n(a)}])),open:j.data.open,features:j.data.features,customers:j.data.customers},g=i(t("saas/access/impact"),v,j.errors),y=()=>{j.transform(e=>({...v,reason:e.reason,confirmed:g})),j.put(t("settings/access"),{preserveScroll:!0})};s.useUnsavedChanges(j.isDirty,y);const b=(e,s)=>j.setData("limits",{...j.data.limits,[e]:{to:"number",value:"",...j.data.limits[e],...s}}),C=e=>g?.[e]??0,w=u.filter(({monthly:e})=>e),k=({key:a,label:t,open:n,monthly:i})=>/* @__PURE__ */e.jsxs("div",{className:"saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0",children:[
/* @__PURE__ */e.jsxs("div",{className:"saas:grid saas:gap-2",children:[
/* @__PURE__ */e.jsx(s.Label,{htmlFor:`limit-${a}`,children:t}),
/* @__PURE__ */e.jsxs("div",{className:"saas:flex saas:flex-wrap saas:gap-2",children:[
/* @__PURE__ */e.jsxs(s.Select,{value:j.data.limits[a]?.to,onValueChange:e=>b(a,{to:e}),children:[
/* @__PURE__ */e.jsx(s.SelectTrigger,{id:`limit-${a}`,className:"saas:w-40",children:/* @__PURE__ */e.jsx(s.SelectValue,{})}),
/* @__PURE__ */e.jsxs(s.SelectContent,{children:[
/* @__PURE__ */e.jsx(s.SelectItem,{value:"number",children:r("A number")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"unlimited",children:r("Unlimited")})]})]}),"number"===j.data.limits[a]?.to&&/* @__PURE__ */e.jsx(s.Input,{type:"number",min:0,step:1,inputMode:"numeric",required:!0,className:"saas:w-28","aria-label":r("How many :things",{things:t}),value:j.data.limits[a]?.value??"","aria-invalid":void 0!==x[`limits.${a}.value`],onChange:e=>b(a,{value:e.target.value})}),i&&"number"===j.data.limits[a]?.to&&/* @__PURE__ */e.jsx("span",{className:"saas:self-center saas:text-sm saas:text-muted-foreground",children:r("per month")})]}),
/* @__PURE__ */e.jsx(o,{message:x[`limits.${a}.to`]??x[`limits.${a}.value`]})]}),C(a)>0&&/* @__PURE__ */e.jsx(d,{children:i?1===C(a)?r("1 person has less per month from now on."):r(":count people have less per month from now on.",{count:C(a)}):1===C(a)?r("1 person has more in use. The newest go out of use for them, and nothing is deleted."):r(":count people have more in use. The newest go out of use for them, and nothing is deleted.",{count:C(a)})}),null!==n&&/* @__PURE__ */e.jsx(l,{id:`open-${a}`,label:r("New ones can be added"),help:r("Off closes this for everyone. What is there already stays in use."),checked:!0===j.data.open[a],onChange:e=>j.setData("open",{...j.data.open,[a]:e})})]},a);/* @__PURE__ */
return e.jsxs(s.SettingsLayout,{items:f,current:"access",children:[
/* @__PURE__ */e.jsx(a.Head,{title:r("Access")}),
/* @__PURE__ */e.jsxs("form",{className:"saas:flex saas:flex-col saas:gap-6",onSubmit:e=>{e.preventDefault(),y()},children:[
/* @__PURE__ */e.jsx(s.PageHeader,{title:r("Access"),description:r("What every customer may have. A limit set on a customer's own page comes before the one here.")}),
/* @__PURE__ */e.jsxs(s.Card,{children:[
/* @__PURE__ */e.jsxs(s.CardHeader,{children:[
/* @__PURE__ */e.jsx(s.CardTitle,{children:r("Limits for everyone")}),
/* @__PURE__ */e.jsx(s.CardDescription,{children:r("How much one person may have in all the workspaces they own.")})]}),
/* @__PURE__ */e.jsx(s.CardContent,{className:"saas:divide-y saas:divide-border/60",children:u.filter(({monthly:e})=>!e).map(k)})]}),w.length>0&&/* @__PURE__ */e.jsxs(s.Card,{children:[
/* @__PURE__ */e.jsxs(s.CardHeader,{children:[
/* @__PURE__ */e.jsx(s.CardTitle,{children:r("Per month, for everyone")}),
/* @__PURE__ */e.jsx(s.CardDescription,{children:r("How much one person may use in a calendar month, in all the workspaces they own. At 0 only who gets it from a plan or from staff has any.")})]}),
/* @__PURE__ */e.jsx(s.CardContent,{className:"saas:divide-y saas:divide-border/60",children:w.map(k)})]}),
/* @__PURE__ */e.jsxs(s.Card,{children:[
/* @__PURE__ */e.jsxs(s.CardHeader,{children:[
/* @__PURE__ */e.jsx(s.CardTitle,{children:r("What customers can do themselves")}),
/* @__PURE__ */e.jsx(s.CardDescription,{children:r("What is there stays, and staff can still make changes.")})]}),
/* @__PURE__ */e.jsx(s.CardContent,{className:"saas:grid saas:gap-5",children:[{key:"create",label:r("Make workspaces"),help:r("Off: customers work in the workspaces they have now.")},{key:"invite",label:r("Invite people"),help:r("Off: open invitations stop working. Who is in a workspace stays in it.")},{key:"transfer",label:r("Transfer a workspace"),help:r("Off: owners cannot offer a workspace to a member, and open offers stop working.")}].map(({key:s,label:a,help:t})=>/* @__PURE__ */e.jsx(l,{id:`customers-${s}`,label:a,help:t,checked:!0===j.data.customers[s],onChange:e=>j.setData("customers",{...j.data.customers,[s]:e})},s))})]}),p.length>0&&/* @__PURE__ */e.jsxs(s.Card,{children:[
/* @__PURE__ */e.jsxs(s.CardHeader,{children:[
/* @__PURE__ */e.jsx(s.CardTitle,{children:r("Features")}),
/* @__PURE__ */e.jsx(s.CardDescription,{children:r("A feature that is off for everyone is also off for customers who were given it.")})]}),
/* @__PURE__ */e.jsx(s.CardContent,{className:"saas:divide-y saas:divide-border/60",children:p.map(({key:a,label:t})=>/* @__PURE__ */e.jsxs("div",{className:"saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0",children:[
/* @__PURE__ */e.jsxs("div",{className:"saas:grid saas:gap-2",children:[
/* @__PURE__ */e.jsx(s.Label,{htmlFor:`feature-${a}`,children:t}),
/* @__PURE__ */e.jsxs(s.Select,{value:j.data.features[a],onValueChange:e=>j.setData("features",{...j.data.features,[a]:e}),children:[
/* @__PURE__ */e.jsx(s.SelectTrigger,{id:`feature-${a}`,className:"saas:w-full saas:sm:w-72",children:/* @__PURE__ */e.jsx(s.SelectValue,{})}),
/* @__PURE__ */e.jsxs(s.SelectContent,{children:[
/* @__PURE__ */e.jsx(s.SelectItem,{value:"everyone",children:r("Everyone has it")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"own",children:r("Only customers who were given it")}),
/* @__PURE__ */e.jsx(s.SelectItem,{value:"off",children:r("Off for everyone")})]})]}),
/* @__PURE__ */e.jsx(o,{message:x[`features.${a}`]})]}),C(a)>0&&/* @__PURE__ */e.jsx(d,{children:1===C(a)?r("1 person loses it."):r(":count people lose it.",{count:C(a)})})]},a))})]}),
/* @__PURE__ */e.jsx(s.Card,{children:/* @__PURE__ */e.jsxs(s.CardContent,{className:"saas:grid saas:gap-4",children:[
/* @__PURE__ */e.jsx(c,{value:j.data.reason,onChange:e=>j.setData("reason",e),error:x.reason}),
/* @__PURE__ */e.jsx(o,{message:x.confirmed??x.version}),
/* @__PURE__ */e.jsx("div",{children:/* @__PURE__ */e.jsx(s.Button,{type:"submit",disabled:j.processing||null===g,children:r("Save")})})]})})]})]})}export{m as default};
