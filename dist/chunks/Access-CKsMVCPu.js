import{u as e,r as s,j as a}from"./state-DoF7TlBh.js";import{a as r,t}from"./admin-DEHK_m7b.js";import{t as n,b as i,C as o,c as l,P as c,W as d,R as m}from"./form-BWGACT-q.js";import{r as h,u,S as p,R as f}from"./saving-Coe_CDdg.js";const j=h(function(h){const{version:j,limits:x,features:v,settingsNav:g,renew:y}=h;e.useBreadcrumbs([{label:t("Settings"),href:r("settings")},{label:t("Access")}]);const b=s.useForm((({limits:e,features:s,customers:a})=>({limits:Object.fromEntries(e.map(({key:e,value:s})=>[e,{to:null===s?"unlimited":"number",value:null===s?"":String(s)}])),open:Object.fromEntries(e.filter(({open:e})=>null!==e).map(({key:e,open:s})=>[e,!0===s])),features:Object.fromEntries(s.map(({key:e,state:s})=>[e,s])),customers:a,reason:""}))(h)),C=b.errors,w={limits:Object.fromEntries(Object.entries(b.data.limits).map(([e,{to:s,value:a}])=>[e,{to:s,value:n(a)}])),open:b.data.open,features:b.data.features,customers:b.data.customers},k=i(r("saas/access/impact"),w,b.errors),S=u(j),N=()=>{b.transform(e=>({...w,version:S.version(),reason:e.reason,confirmed:k})),b.put(r("settings/access"),{preserveScroll:!0,onSuccess:y})};e.useUnsavedChanges(b.isDirty,N);const $=(e,s)=>b.setData("limits",{...b.data.limits,[e]:{to:"number",value:"",...b.data.limits[e],...s}}),D=e=>k?.[e]??0,O=x.filter(({monthly:e})=>e),H=({key:s,label:r,open:n,monthly:i})=>/* @__PURE__ */a.jsxs("div",{className:"saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0",children:[
/* @__PURE__ */a.jsxs("div",{className:"saas:grid saas:gap-2",children:[
/* @__PURE__ */a.jsx(e.Label,{htmlFor:`limit-${s}`,children:r}),
/* @__PURE__ */a.jsxs("div",{className:"saas:flex saas:flex-wrap saas:gap-2",children:[
/* @__PURE__ */a.jsxs(e.Select,{value:b.data.limits[s]?.to,onValueChange:e=>$(s,{to:e}),children:[
/* @__PURE__ */a.jsx(e.SelectTrigger,{...l(`limit-${s}`,{error:C[`limits.${s}.to`]}),className:"saas:w-40",children:/* @__PURE__ */a.jsx(e.SelectValue,{})}),
/* @__PURE__ */a.jsxs(e.SelectContent,{children:[
/* @__PURE__ */a.jsx(e.SelectItem,{value:"number",children:t("A number")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"unlimited",children:t("Unlimited")})]})]}),"number"===b.data.limits[s]?.to&&/* @__PURE__ */a.jsx(e.Input,{...l(`limit-${s}`,{required:!0,error:C[`limits.${s}.value`]}),id:void 0,type:"number",min:0,step:1,inputMode:"numeric",className:"saas:w-28","aria-label":t("How many :things",{things:r}),value:b.data.limits[s]?.value??"",onChange:e=>$(s,{value:e.target.value})}),i&&"number"===b.data.limits[s]?.to&&/* @__PURE__ */a.jsx("span",{className:"saas:self-center saas:text-sm saas:text-muted-foreground",children:t("per month")})]}),
/* @__PURE__ */a.jsx(c,{id:`limit-${s}-error`,message:C[`limits.${s}.to`]??C[`limits.${s}.value`]})]}),D(s)>0&&/* @__PURE__ */a.jsx(d,{children:i?1===D(s)?t("1 person has less per month from now on."):t(":count people have less per month from now on.",{count:D(s)}):1===D(s)?t("1 person has more in use. The newest go out of use for them, and nothing is deleted."):t(":count people have more in use. The newest go out of use for them, and nothing is deleted.",{count:D(s)})}),null!==n&&/* @__PURE__ */a.jsx(o,{id:`open-${s}`,label:t("New ones can be added"),help:t("Off closes this for everyone. What is there already stays in use."),checked:!0===b.data.open[s],onChange:e=>b.setData("open",{...b.data.open,[s]:e})})]},s);/* @__PURE__ */
return a.jsxs(e.SettingsLayout,{items:g,current:"access",children:[
/* @__PURE__ */a.jsx(s.Head,{title:t("Access")}),
/* @__PURE__ */a.jsxs("form",{noValidate:!0,className:"saas:flex saas:flex-col saas:gap-6",onSubmit:e=>{e.preventDefault(),N()},children:[
/* @__PURE__ */a.jsx(e.PageHeader,{title:t("Access"),description:t("What every customer may have. A limit set on a customer's own page comes before the one here."),primary:/* @__PURE__ */a.jsx(p,{busy:b.processing})}),
/* @__PURE__ */a.jsx(f,{seen:S,busy:b.processing,errors:C,onMine:N,renew:y}),
/* @__PURE__ */a.jsxs(e.Card,{children:[
/* @__PURE__ */a.jsxs(e.CardHeader,{children:[
/* @__PURE__ */a.jsx(e.CardTitle,{children:t("Limits for everyone")}),
/* @__PURE__ */a.jsx(e.CardDescription,{children:t("How much one person may have in all the workspaces they own.")})]}),
/* @__PURE__ */a.jsx(e.CardContent,{className:"saas:divide-y saas:divide-border/60",children:x.filter(({monthly:e})=>!e).map(H)})]}),O.length>0&&/* @__PURE__ */a.jsxs(e.Card,{children:[
/* @__PURE__ */a.jsxs(e.CardHeader,{children:[
/* @__PURE__ */a.jsx(e.CardTitle,{children:t("Per month, for everyone")}),
/* @__PURE__ */a.jsx(e.CardDescription,{children:t("How much one person may use in a calendar month, in all the workspaces they own. At 0 only who gets it from a plan or from staff has any.")})]}),
/* @__PURE__ */a.jsx(e.CardContent,{className:"saas:divide-y saas:divide-border/60",children:O.map(H)})]}),
/* @__PURE__ */a.jsxs(e.Card,{children:[
/* @__PURE__ */a.jsxs(e.CardHeader,{children:[
/* @__PURE__ */a.jsx(e.CardTitle,{children:t("What customers can do themselves")}),
/* @__PURE__ */a.jsx(e.CardDescription,{children:t("What is there stays, and staff can still make changes.")})]}),
/* @__PURE__ */a.jsx(e.CardContent,{className:"saas:grid saas:gap-5",children:[{key:"create",label:t("Create workspaces"),help:t("Off: customers work in the workspaces they have now.")},{key:"invite",label:t("Invite people"),help:t("Off: open invitations stop working. Who is in a workspace stays in it.")},{key:"transfer",label:t("Transfer a workspace"),help:t("Off: owners cannot offer a workspace to a member, and open offers stop working.")}].map(({key:e,label:s,help:r})=>/* @__PURE__ */a.jsx(o,{id:`customers-${e}`,label:s,help:r,checked:!0===b.data.customers[e],onChange:s=>b.setData("customers",{...b.data.customers,[e]:s})},e))})]}),v.length>0&&/* @__PURE__ */a.jsxs(e.Card,{children:[
/* @__PURE__ */a.jsxs(e.CardHeader,{children:[
/* @__PURE__ */a.jsx(e.CardTitle,{children:t("Features")}),
/* @__PURE__ */a.jsx(e.CardDescription,{children:t("A feature that is off for everyone is also off for customers who were given it.")})]}),
/* @__PURE__ */a.jsx(e.CardContent,{className:"saas:divide-y saas:divide-border/60",children:v.map(({key:s,label:r})=>/* @__PURE__ */a.jsxs("div",{className:"saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0",children:[
/* @__PURE__ */a.jsxs("div",{className:"saas:grid saas:gap-2",children:[
/* @__PURE__ */a.jsx(e.Label,{htmlFor:`feature-${s}`,children:r}),
/* @__PURE__ */a.jsxs(e.Select,{value:b.data.features[s],onValueChange:e=>b.setData("features",{...b.data.features,[s]:e}),children:[
/* @__PURE__ */a.jsx(e.SelectTrigger,{...l(`feature-${s}`,{error:C[`features.${s}`]}),className:"saas:w-full saas:sm:w-72",children:/* @__PURE__ */a.jsx(e.SelectValue,{})}),
/* @__PURE__ */a.jsxs(e.SelectContent,{children:[
/* @__PURE__ */a.jsx(e.SelectItem,{value:"everyone",children:t("Everyone has it")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"own",children:t("Only customers who were given it")}),
/* @__PURE__ */a.jsx(e.SelectItem,{value:"off",children:t("Off for everyone")})]})]}),
/* @__PURE__ */a.jsx(c,{id:`feature-${s}-error`,message:C[`features.${s}`]})]}),D(s)>0&&/* @__PURE__ */a.jsx(d,{children:1===D(s)?t("1 person loses it."):t(":count people lose it.",{count:D(s)})})]},s))})]}),
/* @__PURE__ */a.jsx(e.Card,{children:/* @__PURE__ */a.jsx(e.CardContent,{children:/* @__PURE__ */a.jsx(m,{value:b.data.reason,onChange:e=>b.setData("reason",e),error:C.reason})})})]})]})});export{j as default};
