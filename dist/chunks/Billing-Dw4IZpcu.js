import{j as e,u as a,r as s}from"./state-D2rYdZoR.js";import{a as r,t as n}from"./admin-DBxUSh2r.js";import{w as t,u as i,C as l,P as o,W as d,F as c,R as h}from"./form-bOQcuGIj.js";function m(a){/* @__PURE__ */
return e.jsx(u,{...a},a.version)}function u({version:m,values:u,midtrans:x,plans:p,open:g,waiting:b,held:j,settingsNav:y}){a.useBreadcrumbs([{label:n("Settings"),href:r("settings")},{label:n("Billing")}]);const f=s.useForm({...u,numberDigits:String(u.numberDigits),daysToPay:String(u.daysToPay),reason:""}),{data:v}=f,C=f.errors,w={numberFormat:v.numberFormat,numberDigits:t(v.numberDigits),numberYearly:v.numberYearly},T=i(r("saas/billing/number"),w,f.errors),N=()=>{f.transform(e=>({...e,version:m,taxRate:e.taxRate.trim().replace(",","."),numberDigits:t(e.numberDigits),daysToPay:t(e.daysToPay)})),f.put(r("settings/billing"),{preserveScroll:!0})};a.useUnsavedChanges(f.isDirty,N);const k=e=>({id:e,value:v[e],"aria-invalid":void 0!==C[e],onChange:a=>f.setData(e,a.target.value)});/* @__PURE__ */
return e.jsxs(a.SettingsLayout,{items:y,current:"billing",children:[
/* @__PURE__ */e.jsx(s.Head,{title:n("Billing")}),
/* @__PURE__ */e.jsxs("form",{className:"saas:flex saas:flex-col saas:gap-6",onSubmit:e=>{e.preventDefault(),N()},children:[
/* @__PURE__ */e.jsx(a.PageHeader,{title:n("Billing"),description:n("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.")}),
/* @__PURE__ */e.jsx(a.Card,{children:/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:gap-5",children:[
/* @__PURE__ */e.jsx(l,{id:"billing",label:n("Billing"),help:n("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),checked:v.billing,onChange:e=>f.setData("billing",e)}),
/* @__PURE__ */e.jsx(o,{message:C.billing}),!p&&/* @__PURE__ */e.jsx(d,{children:n("Plans are off. Turn them on first, under Plan rules.")}),u.billing&&!v.billing&&g>0&&/* @__PURE__ */e.jsx(d,{children:1===g?n("1 invoice is still to be paid, and stays."):n(":count invoices are still to be paid, and stay.",{count:g})}),u.billing&&!v.billing&&j>0&&/* @__PURE__ */e.jsx(d,{children:1===j?n("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period."):n(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.",{count:j})}),
/* @__PURE__ */e.jsx(c,{id:"daysToPay",required:!0,label:n("Days to pay"),help:n("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."),error:C.daysToPay,children:/* @__PURE__ */e.jsx(a.Input,{type:"number",min:1,max:60,step:1,inputMode:"numeric",required:!0,className:"saas:w-28",...k("daysToPay")})})]})}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsx(a.CardHeader,{children:/* @__PURE__ */e.jsx(a.CardTitle,{children:n("Ways to pay")})}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */e.jsxs("div",{className:"saas:sm:col-span-2 saas:grid saas:gap-5",children:[
/* @__PURE__ */e.jsx(l,{id:"bankTransfer",label:n("Bank transfer"),help:n("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),checked:v.bankTransfer,onChange:e=>f.setData("bankTransfer",e)}),
/* @__PURE__ */e.jsx(o,{message:C.bankTransfer}),u.bankTransfer&&!v.bankTransfer&&b>0&&/* @__PURE__ */e.jsx(d,{children:1===b?n("1 payment waits for you. You can still approve it."):n(":count payments wait for you. You can still approve them.",{count:b})})]}),
/* @__PURE__ */e.jsx(c,{id:"bankName",label:n("Bank"),error:C.bankName,children:/* @__PURE__ */e.jsx(a.Input,{maxLength:100,...k("bankName")})}),
/* @__PURE__ */e.jsx(c,{id:"bankNumber",label:n("Account number"),error:C.bankNumber,children:/* @__PURE__ */e.jsx(a.Input,{maxLength:50,inputMode:"numeric",autoComplete:"off",...k("bankNumber")})}),
/* @__PURE__ */e.jsx(c,{id:"bankHolder",label:n("Account holder"),error:C.bankHolder,children:/* @__PURE__ */e.jsx(a.Input,{maxLength:100,...k("bankHolder")})}),
/* @__PURE__ */e.jsx(c,{id:"bankInstructions",label:n("What else to know (optional)"),help:n("Shown under the account. A new account is for new invoices: who was told this one keeps it."),error:C.bankInstructions,children:/* @__PURE__ */e.jsx(a.Textarea,{rows:2,maxLength:500,...k("bankInstructions")})}),
/* @__PURE__ */e.jsx(c,{id:"proofEmail",label:n("Mail for each payment that waits to (optional)"),help:n("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."),error:C.proofEmail,children:/* @__PURE__ */e.jsx(a.Input,{type:"email",maxLength:255,...k("proofEmail")})}),
/* @__PURE__ */e.jsxs("div",{className:"saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5",children:[
/* @__PURE__ */e.jsx(l,{id:"midtrans",label:"Midtrans",help:n("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),checked:v.midtrans,onChange:e=>f.setData("midtrans",e)}),
/* @__PURE__ */e.jsx(o,{message:C.midtrans}),
/* @__PURE__ */e.jsx("p",{className:"saas:text-sm",children:x.hasKey?x.sandbox?n("The key is on the server, and Midtrans is set to its sandbox."):n("The key is on the server, and Midtrans is set to production."):n("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.")}),x.hasKey&&x.problem&&/* @__PURE__ */e.jsx(d,{children:x.problem}),x.hasKey&&x.sandbox&&v.midtrans&&/* @__PURE__ */e.jsx(d,{children:n("The sandbox is for trying out: customers get a plan without paying real money.")}),u.midtrans&&!v.midtrans&&/* @__PURE__ */e.jsx(d,{children:n("Who has a page of Midtrans open can still pay on it, and that counts.")})]})]})]}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsxs(a.CardHeader,{children:[
/* @__PURE__ */e.jsx(a.CardTitle,{children:n("Who sells")}),
/* @__PURE__ */e.jsx(a.CardDescription,{children:n("It is on every invoice, so billing needs it. The tax number only when you ask tax.")})]}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */e.jsx(c,{id:"sellerName",label:n("Name"),error:C.sellerName,children:/* @__PURE__ */e.jsx(a.Input,{maxLength:100,...k("sellerName")})}),
/* @__PURE__ */e.jsx(c,{id:"sellerTaxNumber",label:n("Tax number"),error:C.sellerTaxNumber,children:/* @__PURE__ */e.jsx(a.Input,{maxLength:50,...k("sellerTaxNumber")})}),
/* @__PURE__ */e.jsx(c,{id:"sellerAddress",label:n("Address"),error:C.sellerAddress,children:/* @__PURE__ */e.jsx(a.Textarea,{rows:3,maxLength:500,...k("sellerAddress")})}),
/* @__PURE__ */e.jsx(c,{id:"sellerEmail",label:n("Email address"),help:n("Where customers can ask about an invoice."),error:C.sellerEmail,children:/* @__PURE__ */e.jsx(a.Input,{type:"email",maxLength:255,...k("sellerEmail")})})]})]}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsx(a.CardHeader,{children:/* @__PURE__ */e.jsx(a.CardTitle,{children:n("Tax")})}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */e.jsx(c,{id:"taxRate",label:n("Rate in percent"),help:n("0: no tax on the invoice."),error:C.taxRate,children:/* @__PURE__ */e.jsx(a.Input,{inputMode:"decimal",maxLength:6,className:"saas:w-28",...k("taxRate")})}),
/* @__PURE__ */e.jsx(c,{id:"taxIncluded",label:n("The price of a plan"),help:n("The tax is counted over the whole invoice. Half a unit goes up."),children:/* @__PURE__ */e.jsxs(a.Select,{value:v.taxIncluded?"included":"added",onValueChange:e=>f.setData("taxIncluded","included"===e),children:[
/* @__PURE__ */e.jsx(a.SelectTrigger,{id:"taxIncluded",className:"saas:w-full",children:/* @__PURE__ */e.jsx(a.SelectValue,{})}),
/* @__PURE__ */e.jsxs(a.SelectContent,{children:[
/* @__PURE__ */e.jsx(a.SelectItem,{value:"added",children:n("Is without tax: it is added")}),
/* @__PURE__ */e.jsx(a.SelectItem,{value:"included",children:n("Has the tax in it")})]})]})})]})]}),
/* @__PURE__ */e.jsxs(a.Card,{children:[
/* @__PURE__ */e.jsxs(a.CardHeader,{children:[
/* @__PURE__ */e.jsx(a.CardTitle,{children:n("Invoice number")}),
/* @__PURE__ */e.jsx(a.CardDescription,{children:n("The counter goes on when you change the format.")})]}),
/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */e.jsxs(c,{id:"numberFormat",label:n("Format"),error:C.numberFormat??T?.problem,children:[
/* @__PURE__ */e.jsx(a.Input,{maxLength:40,spellCheck:!1,autoComplete:"off",...k("numberFormat")}),
/* @__PURE__ */e.jsxs("p",{className:"saas:text-sm","aria-live":"polite",children:[n("The next one:")," ",
/* @__PURE__ */e.jsx("strong",{className:"saas:font-medium saas:[overflow-wrap:anywhere]",children:T?.next??"…"})]})]}),
/* @__PURE__ */e.jsx("dl",{className:"saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground",children:[["{number}",n("the counter")],["{year}",n("the year it is issued in, such as 2027")],["{month}",n("the month, such as 03")]].map(([a,s])=>/* @__PURE__ */e.jsxs("div",{className:"saas:flex saas:gap-2",children:[
/* @__PURE__ */e.jsx("dt",{className:"saas:font-mono saas:text-foreground",children:a}),
/* @__PURE__ */e.jsx("dd",{children:s})]},a))}),
/* @__PURE__ */e.jsx(c,{id:"numberDigits",required:!0,label:n("Digits of the counter"),help:n("With zeros in front. It gets longer when it has to."),error:C.numberDigits,children:/* @__PURE__ */e.jsx(a.Input,{type:"number",min:1,max:10,step:1,inputMode:"numeric",required:!0,className:"saas:w-28",...k("numberDigits")})}),
/* @__PURE__ */e.jsx(c,{id:"numberYearly",label:n("Start again from 1"),help:n("It counts from the next new year. Until then the counter goes on."),children:/* @__PURE__ */e.jsxs(a.Select,{value:v.numberYearly?"yearly":"never",onValueChange:e=>f.setData("numberYearly","yearly"===e),children:[
/* @__PURE__ */e.jsx(a.SelectTrigger,{id:"numberYearly",className:"saas:w-full",children:/* @__PURE__ */e.jsx(a.SelectValue,{})}),
/* @__PURE__ */e.jsxs(a.SelectContent,{children:[
/* @__PURE__ */e.jsx(a.SelectItem,{value:"yearly",children:n("Each year")}),
/* @__PURE__ */e.jsx(a.SelectItem,{value:"never",children:n("Never")})]})]})})]})]}),
/* @__PURE__ */e.jsx(a.Card,{children:/* @__PURE__ */e.jsxs(a.CardContent,{className:"saas:grid saas:gap-4",children:[
/* @__PURE__ */e.jsx(h,{value:v.reason,onChange:e=>f.setData("reason",e),error:C.reason}),
/* @__PURE__ */e.jsx(o,{message:C.version}),
/* @__PURE__ */e.jsx("div",{children:/* @__PURE__ */e.jsx(a.Button,{type:"submit",disabled:f.processing,children:n("Save")})})]})})]})]})}export{m as default};
