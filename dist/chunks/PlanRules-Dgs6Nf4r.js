import{j as e,u as a,r as s}from"./state-D2rYdZoR.js";import{a as n,t as r}from"./admin-DBxUSh2r.js";import{C as t,P as o,W as i,F as l,w as d,R as h}from"./form-bOQcuGIj.js";function c(a){/* @__PURE__ */
return e.jsx(p,{...a},a.version)}function p({version:c,plans:p,trials:g,graceDays:u,renewalDays:y,reminderDays:m,people:x,settingsNav:j}){a.useBreadcrumbs([{label:r("Settings"),href:n("settings")},{label:r("Plan rules")}]);const f=s.useForm({plans:p,trials:g,graceDays:String(u),renewalDays:String(y),reminderDays:String(m),reason:""}),{data:D}=f,w=f.errors,v=()=>{f.transform(e=>({...e,version:c,graceDays:d(e.graceDays),renewalDays:d(e.renewalDays),reminderDays:d(e.reminderDays)})),f.put(n("settings/plans"),{preserveScroll:!0})};a.useUnsavedChanges(f.isDirty,v);const C=(e,a,s)=>({id:e,type:"number",min:a,max:s,step:1,inputMode:"numeric",required:!0,className:"saas:w-28",value:D[e],"aria-invalid":void 0!==w[e],onChange:a=>f.setData(e,a.target.value)});/* @__PURE__ */
return e.jsxs(a.SettingsLayout,{items:j,current:"plans",children:[
/* @__PURE__ */e.jsx(s.Head,{title:r("Plan rules")}),
/* @__PURE__ */e.jsxs("form",{className:"saas:flex saas:flex-col saas:gap-6",onSubmit:e=>{e.preventDefault(),v()},children:[
/* @__PURE__ */e.jsx(a.PageHeader,{title:r("Plan rules"),description:r("For all plans and everyone who has one. What you sell is under Plans.")}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsx(a.CardHeader,{children:/* @__PURE__ */e.jsx(a.CardTitle,{children:r("What customers can do")})}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:gap-5",children:[
/* @__PURE__ */e.jsx(t,{id:"plans",label:r("Plans"),help:r("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),checked:D.plans,onChange:e=>f.setData("plans",e)}),
/* @__PURE__ */e.jsx(o,{message:w.plans}),p&&!D.plans&&/* @__PURE__ */e.jsxs(i,{children:[1===x.all?r("1 person has a plan now, and keeps what it gives."):r(":count people have a plan now, and keep what it gives.",{count:x.all})," ",r("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")]}),!p&&D.plans&&x.all>0&&/* @__PURE__ */e.jsxs(i,{children:[1===x.all?r("1 person has a plan now, and sees it from then on."):r(":count people have a plan now, and see it from then on.",{count:x.all})," ",x.over>0&&/* @__PURE__ */e.jsxs(e.Fragment,{children:[1===x.over?r("For 1 of them the end has passed."):r("For :count of them the end has passed.",{count:x.over})," ",r("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")]})]}),
/* @__PURE__ */e.jsx(t,{id:"trials",label:r("Trials"),help:r("On: a customer can try one plan that has days of trial, once per account."),checked:D.trials,onChange:e=>f.setData("trials",e)}),g&&!D.trials&&x.trialing>0&&/* @__PURE__ */e.jsx(i,{children:1===x.trialing?r("1 person is on trial now, and finishes it."):r(":count people are on trial now, and finish it.",{count:x.trialing})})]})]}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsxs(a.CardHeader,{children:[
/* @__PURE__ */e.jsx(a.CardTitle,{children:r("Before the end of a period")}),
/* @__PURE__ */e.jsx(a.CardDescription,{children:r("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.")})]}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */e.jsx(l,{id:"renewalDays",required:!0,label:r("Send the invoice, days before the end"),error:w.renewalDays,help:r("Counts from the next run. Invoices that were sent stay."),children:/* @__PURE__ */e.jsx(a.Input,{...C("renewalDays",1,60)})}),
/* @__PURE__ */e.jsx(l,{id:"reminderDays",required:!0,label:r("Send a reminder, days before the end"),error:w.reminderDays,help:r("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."),children:/* @__PURE__ */e.jsx(a.Input,{...C("reminderDays",1,60)})})]})]}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsxs(a.CardHeader,{children:[
/* @__PURE__ */e.jsx(a.CardTitle,{children:r("After a period")}),
/* @__PURE__ */e.jsx(a.CardDescription,{children:r("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.")})]}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:gap-5",children:[
/* @__PURE__ */e.jsx(l,{id:"graceDays",required:!0,label:r("Days of grace"),error:w.graceDays,help:r("0: the plan ends at once. A number set on a customer's own page comes before this one."),children:/* @__PURE__ */e.jsx(a.Input,{...C("graceDays",0,365)})}),d(D.graceDays)!==u&&x.grace>0&&/* @__PURE__ */e.jsxs(i,{children:[1===x.grace?r("1 person is in grace now. Their end date stays as it is."):r(":count people are in grace now. Their end dates stay as they are.",{count:x.grace})," ",r("This is for grace that begins later.")]})]})]}),
/* @__PURE__ */e.jsx(a.Card,{children:/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:gap-4",children:[
/* @__PURE__ */e.jsx(h,{value:D.reason,onChange:e=>f.setData("reason",e),error:w.reason}),
/* @__PURE__ */e.jsx(o,{message:w.version}),
/* @__PURE__ */e.jsx("div",{children:/* @__PURE__ */e.jsx(a.Button,{type:"submit",disabled:f.processing,children:r("Save")})})]})})]})]})}export{c as default};
