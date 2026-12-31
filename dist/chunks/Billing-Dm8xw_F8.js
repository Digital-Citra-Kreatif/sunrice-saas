import{u as e,r as a,j as s}from"./state-BOt38q8B.js";import{a as r,t as n}from"./admin-ChNV3mKp.js";import{t,f as i,C as l,W as o,F as d,R as c}from"./form-R0Z8mJiR.js";import{r as h,u,S as m,R as x}from"./saving-CykEEcfA.js";const p=h(function({version:h,values:p,midtrans:b,plans:g,open:j,waiting:y,held:f,settingsNav:v,renew:C}){e.useBreadcrumbs([{label:n("Settings"),href:r("settings")},{label:n("Billing")}]);const w=a.useForm({...p,numberDigits:String(p.numberDigits),daysToPay:String(p.daysToPay),reason:""}),{data:T}=w,k=w.errors,N={numberFormat:T.numberFormat,numberDigits:t(T.numberDigits),numberYearly:T.numberYearly},I=i(r("saas/billing/number"),N,w.errors),S=u(h),D=()=>{w.transform(e=>({...e,version:S.version(),taxRate:e.taxRate.trim().replace(",","."),numberDigits:t(e.numberDigits),daysToPay:t(e.daysToPay)})),w.put(r("settings/billing"),{preserveScroll:!0,onSuccess:C})};e.useUnsavedChanges(w.isDirty,D);const q=e=>({value:T[e],onChange:a=>w.setData(e,a.target.value)});/* @__PURE__ */
return s.jsxs(e.SettingsLayout,{items:v,current:"billing",children:[
/* @__PURE__ */s.jsx(a.Head,{title:n("Billing")}),
/* @__PURE__ */s.jsxs("form",{noValidate:!0,className:"saas:flex saas:flex-col saas:gap-6",onSubmit:e=>{e.preventDefault(),D()},children:[
/* @__PURE__ */s.jsx(e.PageHeader,{title:n("Billing"),description:n("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here."),primary:/* @__PURE__ */s.jsx(m,{busy:w.processing})}),
/* @__PURE__ */s.jsx(x,{seen:S,busy:w.processing,errors:k,onMine:D,renew:C}),
/* @__PURE__ */s.jsx(e.Card,{children:/* @__PURE__ */s.jsxs(e.CardContent,{className:"saas:grid saas:gap-5",children:[
/* @__PURE__ */s.jsx(l,{id:"billing",label:n("Billing"),help:n("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),error:k.billing,checked:T.billing,onChange:e=>w.setData("billing",e)}),!g&&/* @__PURE__ */s.jsx(o,{children:n("Plans are off. Turn them on first, under Plan rules.")}),p.billing&&!T.billing&&j>0&&/* @__PURE__ */s.jsx(o,{children:1===j?n("1 invoice is still to be paid, and stays."):n(":count invoices are still to be paid, and stay.",{count:j})}),p.billing&&!T.billing&&f>0&&/* @__PURE__ */s.jsx(o,{children:1===f?n("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period."):n(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.",{count:f})}),
/* @__PURE__ */s.jsx(d,{id:"daysToPay",required:!0,label:n("Days to pay"),help:n("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."),error:k.daysToPay,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,type:"number",min:1,max:60,step:1,inputMode:"numeric",className:"saas:w-28",...q("daysToPay")})})]})}),
/* @__PURE__ */s.jsxs(e.Card,{children:[
/* @__PURE__ */s.jsx(e.CardHeader,{children:/* @__PURE__ */s.jsx(e.CardTitle,{children:n("Ways to pay")})}),
/* @__PURE__ */s.jsxs(e.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */s.jsxs("div",{className:"saas:sm:col-span-2 saas:grid saas:gap-5",children:[
/* @__PURE__ */s.jsx(l,{id:"bankTransfer",label:n("Bank transfer"),help:n("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),error:k.bankTransfer,checked:T.bankTransfer,onChange:e=>w.setData("bankTransfer",e)}),p.bankTransfer&&!T.bankTransfer&&y>0&&/* @__PURE__ */s.jsx(o,{children:1===y?n("1 payment waits for you. You can still approve it."):n(":count payments wait for you. You can still approve them.",{count:y})})]}),
/* @__PURE__ */s.jsx(d,{id:"bankName",required:T.bankTransfer,label:n("Bank"),error:k.bankName,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,maxLength:100,...q("bankName")})}),
/* @__PURE__ */s.jsx(d,{id:"bankNumber",required:T.bankTransfer,label:n("Account number"),error:k.bankNumber,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,maxLength:50,inputMode:"numeric",autoComplete:"off",...q("bankNumber")})}),
/* @__PURE__ */s.jsx(d,{id:"bankHolder",required:T.bankTransfer,label:n("Account holder"),error:k.bankHolder,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,maxLength:100,...q("bankHolder")})}),
/* @__PURE__ */s.jsx(d,{id:"bankInstructions",label:n("What else to know"),help:n("Shown under the account. A new account is for new invoices: who was told this one keeps it."),error:k.bankInstructions,children:a=>/* @__PURE__ */s.jsx(e.Textarea,{...a,rows:2,maxLength:500,...q("bankInstructions")})}),
/* @__PURE__ */s.jsx(d,{id:"proofEmail",label:n("Mail for each payment that waits to"),help:n("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."),error:k.proofEmail,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,type:"email",maxLength:255,...q("proofEmail")})}),
/* @__PURE__ */s.jsxs("div",{className:"saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5",children:[
/* @__PURE__ */s.jsx(l,{id:"midtrans",label:"Midtrans",help:n("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),error:k.midtrans,checked:T.midtrans,onChange:e=>w.setData("midtrans",e)}),
/* @__PURE__ */s.jsx("p",{className:"saas:text-sm",children:b.hasKey?b.sandbox?n("The key is on the server, and Midtrans is set to its sandbox."):n("The key is on the server, and Midtrans is set to production."):n("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.")}),b.hasKey&&b.problem&&/* @__PURE__ */s.jsxs(o,{children:[b.problem," ",n("Ask your developer to fix this.")]}),b.hasKey&&b.sandbox&&T.midtrans&&/* @__PURE__ */s.jsx(o,{children:n("The sandbox is for trying out: customers get a plan without paying real money.")}),p.midtrans&&!T.midtrans&&/* @__PURE__ */s.jsx(o,{children:n("Who has a page of Midtrans open can still pay on it, and that counts.")})]})]})]}),
/* @__PURE__ */s.jsxs(e.Card,{children:[
/* @__PURE__ */s.jsxs(e.CardHeader,{children:[
/* @__PURE__ */s.jsx(e.CardTitle,{children:n("Who sells")}),
/* @__PURE__ */s.jsx(e.CardDescription,{children:n("It is on every invoice, so billing needs it. The tax number only when you ask tax.")})]}),
/* @__PURE__ */s.jsxs(e.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */s.jsx(d,{id:"sellerName",required:T.billing,label:n("Name"),error:k.sellerName,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,maxLength:100,...q("sellerName")})}),
/* @__PURE__ */s.jsx(d,{id:"sellerTaxNumber",required:T.billing&&Number(T.taxRate.trim().replace(",","."))>0,label:n("Tax number"),error:k.sellerTaxNumber,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,maxLength:50,...q("sellerTaxNumber")})}),
/* @__PURE__ */s.jsx(d,{id:"sellerAddress",required:T.billing,label:n("Address"),error:k.sellerAddress,children:a=>/* @__PURE__ */s.jsx(e.Textarea,{...a,rows:3,maxLength:500,...q("sellerAddress")})}),
/* @__PURE__ */s.jsx(d,{id:"sellerEmail",required:T.billing,label:n("Email address"),help:n("Where customers can ask about an invoice."),error:k.sellerEmail,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,type:"email",maxLength:255,...q("sellerEmail")})})]})]}),
/* @__PURE__ */s.jsxs(e.Card,{children:[
/* @__PURE__ */s.jsx(e.CardHeader,{children:/* @__PURE__ */s.jsx(e.CardTitle,{children:n("Tax")})}),
/* @__PURE__ */s.jsxs(e.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */s.jsx(d,{id:"taxRate",required:!0,label:n("Rate in percent"),help:n("0: no tax on the invoice."),error:k.taxRate,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,inputMode:"decimal",maxLength:6,className:"saas:w-28",...q("taxRate")})}),
/* @__PURE__ */s.jsx(d,{id:"taxIncluded",label:n("The price of a plan"),help:n("The tax is counted over the whole invoice. Half a unit goes up."),children:a=>/* @__PURE__ */s.jsxs(e.Select,{value:T.taxIncluded?"included":"added",onValueChange:e=>w.setData("taxIncluded","included"===e),children:[
/* @__PURE__ */s.jsx(e.SelectTrigger,{...a,className:"saas:w-full",children:/* @__PURE__ */s.jsx(e.SelectValue,{})}),
/* @__PURE__ */s.jsxs(e.SelectContent,{children:[
/* @__PURE__ */s.jsx(e.SelectItem,{value:"added",children:n("Is without tax: it is added")}),
/* @__PURE__ */s.jsx(e.SelectItem,{value:"included",children:n("Has the tax in it")})]})]})})]})]}),
/* @__PURE__ */s.jsxs(e.Card,{children:[
/* @__PURE__ */s.jsxs(e.CardHeader,{children:[
/* @__PURE__ */s.jsx(e.CardTitle,{children:n("Invoice number")}),
/* @__PURE__ */s.jsx(e.CardDescription,{children:n("The counter goes on when you change the format.")})]}),
/* @__PURE__ */s.jsxs(e.CardContent,{className:"saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2",children:[
/* @__PURE__ */s.jsx(d,{id:"numberFormat",required:!0,label:n("Format"),error:k.numberFormat??I?.problem,children:a=>/* @__PURE__ */s.jsxs(s.Fragment,{children:[
/* @__PURE__ */s.jsx(e.Input,{...a,maxLength:40,spellCheck:!1,autoComplete:"off",...q("numberFormat")}),
/* @__PURE__ */s.jsxs("p",{className:"saas:text-sm","aria-live":"polite",children:[n("The next one:")," ",
/* @__PURE__ */s.jsx("strong",{className:"saas:font-medium saas:[overflow-wrap:anywhere]",children:I?.next??"…"})]})]})}),
/* @__PURE__ */s.jsx("dl",{className:"saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground",children:[["{number}",n("the counter")],["{year}",n("the year it is issued in, such as 2027")],["{month}",n("the month, such as 03")]].map(([e,a])=>/* @__PURE__ */s.jsxs("div",{className:"saas:flex saas:gap-2",children:[
/* @__PURE__ */s.jsx("dt",{className:"saas:font-mono saas:text-foreground",children:e}),
/* @__PURE__ */s.jsx("dd",{children:a})]},e))}),
/* @__PURE__ */s.jsx(d,{id:"numberDigits",required:!0,label:n("Digits of the counter"),help:n("With zeros in front. It gets longer when it has to."),error:k.numberDigits,children:a=>/* @__PURE__ */s.jsx(e.Input,{...a,type:"number",min:1,max:10,step:1,inputMode:"numeric",className:"saas:w-28",...q("numberDigits")})}),
/* @__PURE__ */s.jsx(d,{id:"numberYearly",label:n("Start again from 1"),help:n("It counts from the next new year. Until then the counter goes on."),children:a=>/* @__PURE__ */s.jsxs(e.Select,{value:T.numberYearly?"yearly":"never",onValueChange:e=>w.setData("numberYearly","yearly"===e),children:[
/* @__PURE__ */s.jsx(e.SelectTrigger,{...a,className:"saas:w-full",children:/* @__PURE__ */s.jsx(e.SelectValue,{})}),
/* @__PURE__ */s.jsxs(e.SelectContent,{children:[
/* @__PURE__ */s.jsx(e.SelectItem,{value:"yearly",children:n("Each year")}),
/* @__PURE__ */s.jsx(e.SelectItem,{value:"never",children:n("Never")})]})]})})]})]}),
/* @__PURE__ */s.jsx(e.Card,{children:/* @__PURE__ */s.jsx(e.CardContent,{children:/* @__PURE__ */s.jsx(c,{value:T.reason,onChange:e=>w.setData("reason",e),error:k.reason})})})]})]})});export{p as default};
