function ye() {
  const a = globalThis.Sunrice;
  if (!a)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return a;
}
function gs(a) {
  const n = ye();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, i] of Object.entries(a.pages ?? {}))
    n.registerPage(r, i);
  for (const [r, i] of Object.entries(a.lazyPages ?? {}))
    n.registerPageLoader(r, i);
}
function s(a, n = {}) {
  return ye().t(a, n);
}
function N(a = "") {
  return ye().adminUrl(a);
}
const He = globalThis.Sunrice;
if (!He) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = He.modules["react/jsx-runtime"], Fe = globalThis.Sunrice;
if (!Fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const t = Fe.modules["@imajiner/admin-sdk/ui"], Me = globalThis.Sunrice;
if (!Me) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const y = Me.modules["@inertiajs/react"], We = globalThis.Sunrice;
if (!We) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const D = We.modules.react, vs = (a) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a) ? a : (a.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ys(a, n, r = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: vs(a),
    size: 24,
    node: n,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const bs = (a) => {
  let n = "", r = !1;
  for (const i of a) {
    if (i === "-" || i === "_" || i <= " ") {
      r = n.length > 0;
      continue;
    }
    n.length === 0 ? n += i.toLowerCase() : n += r ? i.toUpperCase() : i, r = !1;
  }
  return n;
}, ws = (a) => {
  const n = bs(a);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, fe = (...a) => {
  const n = /* @__PURE__ */ new Set();
  for (const r of a)
    if (typeof r == "string")
      for (const i of r.split(/\s+/))
        i && n.add(i);
  return [...n].join(" ");
}, q = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
function xe(a) {
  return a != null;
}
function Cs(a, n = {}) {
  const r = n.attributeNames ?? {}, i = (f) => r[f] ?? f, o = a.size ?? a.width ?? q.width, d = a.size ?? a.height ?? q.height, l = a.aliases?.filter((f) => typeof f == "string" && f.trim() !== "").map((f) => `lucide-${f}`) ?? [], p = [...a.name ? [`lucide-${a.name}`] : [], ...l], c = n.className?.split(" ").filter(Boolean) ?? [], m = n.includeDefaultClasses === !1 ? fe(...c) : fe("lucide", ...p, ...c);
  let u = n.strokeWidth ?? q["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const f = Number(u) * Number(a.size ?? a.width ?? q.width) / Number(n.size ?? n.width ?? q.width);
    Number.isFinite(f) && (u = f);
  }
  return [
    "svg",
    {
      ...Object.entries(q).reduce((f, [h, x]) => (f[i(h)] = x, f), {}),
      ..."color" in n && n.color && {
        [i("stroke")]: n.color
      },
      ..."size" in n && xe(n.size) && {
        [i("width")]: n.size,
        [i("height")]: n.size
      },
      ..."width" in n && xe(n.width) && {
        [i("width")]: n.width
      },
      ..."height" in n && xe(n.height) && {
        [i("height")]: n.height
      },
      [i("stroke-width")]: u,
      ...m && {
        [i("class")]: m
      },
      [i("viewBox")]: `0 0 ${o} ${d}`,
      ...n.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    a.node.map((f) => {
      const [h, x, b] = f, v = n.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...x } : x;
      return b ? [h, v, b] : [h, v];
    })
  ];
}
function Ns(a, n = {}) {
  return Cs(a, {
    ...n,
    attributeNames: {
      ...n.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
const ks = (a) => {
  if (a == null || typeof a != "object")
    return !1;
  for (const n in a)
    if (Object.prototype.hasOwnProperty.call(a, n) && (n.startsWith("aria-") || n === "role" || n === "title") && a[n] != null)
      return !0;
  return !1;
}, Ss = D.createContext({}), Ts = () => D.useContext(Ss), Ds = D.forwardRef(
  ({
    color: a,
    size: n,
    width: r,
    height: i,
    strokeWidth: o,
    absoluteStrokeWidth: d,
    nonScalingStroke: l,
    className: p = "",
    children: c,
    iconNode: m = [],
    icon: u = {
      node: m,
      aliases: [],
      size: 24
    },
    ...j
  }, f) => {
    const {
      size: h = 24,
      strokeWidth: x = 2,
      absoluteStrokeWidth: b = !1,
      nonScalingStroke: v = !1,
      color: w = "currentColor",
      className: g = ""
    } = Ts() ?? {}, k = ks(j), [B, $, O = []] = Ns(u, {
      color: a ?? w,
      width: r ?? n ?? h,
      height: i ?? n ?? h,
      strokeWidth: o ?? x,
      absoluteStrokeWidth: d ?? b,
      nonScalingStroke: l ?? v,
      className: fe(g, p),
      hasA11yProp: k,
      attributes: j
    });
    return D.createElement(
      B,
      {
        ref: f,
        ...$
      },
      [
        ...O.map(([C, _]) => D.createElement(C, _)),
        ...Array.isArray(c) ? c : [c]
      ]
    );
  }
);
function M(a, n = [], r = []) {
  const i = typeof a == "string" ? ys(a, n, r) : a, o = D.forwardRef(
    ({ className: d, ...l }, p) => D.createElement(Ds, {
      ref: p,
      icon: i,
      className: d,
      ...l
    })
  );
  return i.name && (o.displayName = ws(i.name)), o;
}
const Ae = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
Ae.node;
const Is = M(Ae), Oe = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
Oe.node;
const $s = M(Oe), Le = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Le.node;
const Ps = M(Le), ze = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
ze.node;
const Bs = M(ze), Ee = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Ee.node;
const Hs = M(Ee), Re = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Re.node;
const Ye = M(Re), _e = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
_e.node;
const Fs = M(_e), Ue = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Ue.node;
const Ms = M(Ue), Ve = {
  name: "file-text",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "M10 9H8", key: "b1mrlr" }],
    ["path", { d: "M16 13H8", key: "t4e002" }],
    ["path", { d: "M16 17H8", key: "z1uh3a" }]
  ]
};
Ve.node;
const Ws = M(Ve), Ge = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Ge.node;
const As = M(Ge), Ke = {
  name: "pencil",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
        key: "1a8usu"
      }
    ],
    ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
  ]
};
Ke.node;
const Os = M(Ke), Xe = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Xe.node;
const he = M(Xe), qe = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
qe.node;
const Je = M(qe), Qe = {
  name: "printer",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
        key: "143wyd"
      }
    ],
    ["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6", key: "1itne7" }],
    ["rect", { x: "6", y: "14", width: "12", height: "8", rx: "1", key: "1ue0tg" }]
  ]
};
Qe.node;
const Ls = M(Qe), Ze = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Ze.node;
const es = M(Ze), ss = {
  name: "trash",
  size: 24,
  node: [
    ["path", { d: "M10 11v6", key: "nco0om" }],
    ["path", { d: "M14 11v6", key: "outv1u" }],
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
    ["path", { d: "M3 6h18", key: "d0wm0j" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
  ],
  aliases: ["trash-2"]
};
ss.node;
const as = M(ss), ts = {
  name: "triangle-exclamation-point",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
        key: "wmoenq"
      }
    ],
    ["path", { d: "M12 9v4", key: "juzpu7" }],
    ["path", { d: "M12 17h.01", key: "p32p05" }]
  ],
  aliases: ["alert-triangle", "triangle-alert"]
};
ts.node;
const zs = M(ts), ns = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
};
ns.node;
const Es = M(ns), rs = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
rs.node;
const Rs = M(rs);
function K({ active: a, state: n }) {
  return /* @__PURE__ */ e.jsx(t.Badge, { variant: a ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function je(a) {
  return a.length === 0 ? s("The same as everyone") : a.map(({ label: n, feature: r, value: i, monthly: o }) => `${n}: ${r ? X(i === 1) : E(i, o)}`).join(", ");
}
const H = (a, n) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: n, maximumFractionDigits: 0 }).format(a), A = (a) => new Intl.NumberFormat(document.documentElement.lang || void 0).format(a), E = (a, n = !1) => a === null ? s("Unlimited") : n ? s(":count per month", { count: A(a) }) : A(a), X = (a) => s(a ? "On" : "Off");
function Q({ total: a, inUse: n }) {
  return a === n ? A(a) : s(":used of :total in use", { used: A(n), total: A(a) });
}
function R(a) {
  switch (a) {
    case "owner":
      return s("Owner");
    case "admin":
      return s("Workspace admin");
    default:
      return s("Member");
  }
}
function S({ id: a, label: n, help: r, error: i, children: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: a, children: n }),
    o,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(F, { message: i })
  ] });
}
function F({ message: a }) {
  return a ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: a }) : null;
}
function G({ id: a, label: n, help: r, checked: i, onChange: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(t.Switch, { id: a, checked: i, onCheckedChange: o }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: a, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function Y({ value: a, onChange: n, error: r }) {
  return /* @__PURE__ */ e.jsx(S, { id: "reason", label: s("Reason"), error: r, help: s("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "reason", rows: 2, maxLength: 250, value: a, "aria-invalid": r !== void 0, onChange: (i) => n(i.target.value) }) });
}
function P({ children: a }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(zs, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: a })
  ] });
}
function be(a, n, r) {
  const i = JSON.stringify(n), [o, d] = D.useState(null);
  return D.useEffect(() => {
    if (a === null) return;
    const l = new AbortController(), p = window.setTimeout(async () => {
      try {
        const c = document.cookie.split("; ").find((u) => u.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", m = await fetch(a, {
          method: "POST",
          body: i,
          signal: l.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(c) }
        });
        d({ body: i, errors: r, said: m.ok ? { ...await m.json() } : {} });
      } catch {
        l.signal.aborted || d({ body: i, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(p), l.abort();
    };
  }, [a, i, r]), o?.body === i && o.errors === r ? o.said : null;
}
function Z(a, n, r) {
  return be(a, n, r);
}
function is(a, n, r) {
  const i = r.filter((o) => a[o] !== void 0).map((o) => `${n[o]} (${a[o] === Number.MAX_SAFE_INTEGER ? s("no longer unlimited") : `−${A(a[o] ?? 0)}`})`);
  return i.length === 0 ? null : i.join(", ");
}
function we({ impact: a, labels: n, amounts: r }) {
  const i = Object.entries(a ?? {}).filter(([d]) => !r.includes(d)), o = is(a ?? {}, n, r);
  return i.length > 0 || o !== null ? /* @__PURE__ */ e.jsxs(P, { children: [
    i.length > 0 && /* @__PURE__ */ e.jsx("p", { children: s("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([d, l]) => `${n[d] ?? d}: ${A(l)}`).join(", ") }) }),
    o !== null && /* @__PURE__ */ e.jsx("p", { children: s("Less per month: :things. That counts at once, and what was used this month stays used.", { things: o }) })
  ] }) : a === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Nothing goes out of use.") });
}
function L(a) {
  return /^\d+$/.test(a.trim()) ? Number(a) : null;
}
function I(a) {
  const [n = 0, r = 1, i = 1] = a.split("-").map(Number), { lang: o } = document.documentElement;
  return new Date(n, r - 1, i).toLocaleDateString(o === "en" ? "en-GB" : o || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Ys = ({ limits: a, features: n, customers: r }) => ({
  limits: Object.fromEntries(a.map(({ key: i, value: o }) => [i, { to: o === null ? "unlimited" : "number", value: o === null ? "" : String(o) }])),
  open: Object.fromEntries(a.filter(({ open: i }) => i !== null).map(({ key: i, open: o }) => [i, o === !0])),
  features: Object.fromEntries(n.map(({ key: i, state: o }) => [i, o])),
  customers: r,
  reason: ""
}), _s = () => [
  { key: "create", label: s("Make workspaces"), help: s("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: s("Invite people"), help: s("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: s("Transfer a workspace"), help: s("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Us(a) {
  return /* @__PURE__ */ e.jsx(Vs, { ...a }, a.version);
}
function Vs(a) {
  const { version: n, limits: r, features: i, settingsNav: o } = a;
  t.useBreadcrumbs([{ label: s("Settings"), href: N("settings") }, { label: s("Access") }]);
  const d = y.useForm(Ys(a)), l = d.errors, p = {
    version: n,
    limits: Object.fromEntries(Object.entries(d.data.limits).map(([x, { to: b, value: v }]) => [x, { to: b, value: L(v) }])),
    open: d.data.open,
    features: d.data.features,
    customers: d.data.customers
  }, c = Z(N("saas/access/impact"), p, d.errors), m = () => {
    d.transform((x) => ({ ...p, reason: x.reason, confirmed: c })), d.put(N("settings/access"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(d.isDirty, m);
  const u = (x, b) => d.setData("limits", { ...d.data.limits, [x]: { to: "number", value: "", ...d.data.limits[x], ...b } }), j = (x) => c?.[x] ?? 0, f = r.filter(({ monthly: x }) => x), h = ({ key: x, label: b, open: v, monthly: w }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `limit-${x}`, children: b }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
        /* @__PURE__ */ e.jsxs(t.Select, { value: d.data.limits[x]?.to, onValueChange: (g) => u(x, { to: g }), children: [
          /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `limit-${x}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: s("A number") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: s("Unlimited") })
          ] })
        ] }),
        d.data.limits[x]?.to === "number" && /* @__PURE__ */ e.jsx(
          t.Input,
          {
            type: "number",
            min: 0,
            step: 1,
            inputMode: "numeric",
            required: !0,
            className: "saas:w-28",
            "aria-label": s("How many :things", { things: b }),
            value: d.data.limits[x]?.value ?? "",
            "aria-invalid": l[`limits.${x}.value`] !== void 0,
            onChange: (g) => u(x, { value: g.target.value })
          }
        ),
        w && d.data.limits[x]?.to === "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:self-center saas:text-sm saas:text-muted-foreground", children: s("per month") })
      ] }),
      /* @__PURE__ */ e.jsx(F, { message: l[`limits.${x}.to`] ?? l[`limits.${x}.value`] })
    ] }),
    j(x) > 0 && /* @__PURE__ */ e.jsx(P, { children: w ? j(x) === 1 ? s("1 person has less per month from now on.") : s(":count people have less per month from now on.", { count: j(x) }) : j(x) === 1 ? s("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : s(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: j(x) }) }),
    v !== null && /* @__PURE__ */ e.jsx(
      G,
      {
        id: `open-${x}`,
        label: s("New ones can be added"),
        help: s("Off closes this for everyone. What is there already stays in use."),
        checked: d.data.open[x] === !0,
        onChange: (g) => d.setData("open", { ...d.data.open, [x]: g })
      }
    )
  ] }, x);
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: o, current: "access", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (x) => {
      x.preventDefault(), m();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Access"), description: s("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.filter(({ monthly: x }) => !x).map(h) })
      ] }),
      f.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Per month, for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("How much one person may use in a calendar month, in all the workspaces they own. At 0 only who gets it from a plan or from staff has any.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: f.map(h) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:grid saas:gap-5", children: _s().map(({ key: x, label: b, help: v }) => /* @__PURE__ */ e.jsx(
          G,
          {
            id: `customers-${x}`,
            label: b,
            help: v,
            checked: d.data.customers[x] === !0,
            onChange: (w) => d.setData("customers", { ...d.data.customers, [x]: w })
          },
          x
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Features") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: x, label: b }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `feature-${x}`, children: b }),
            /* @__PURE__ */ e.jsxs(t.Select, { value: d.data.features[x], onValueChange: (v) => d.setData("features", { ...d.data.features, [x]: v }), children: [
              /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `feature-${x}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "everyone", children: s("Everyone has it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: s("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: s("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(F, { message: l[`features.${x}`] })
          ] }),
          j(x) > 0 && /* @__PURE__ */ e.jsx(P, { children: j(x) === 1 ? s("1 person loses it.") : s(":count people lose it.", { count: j(x) }) })
        ] }, x)) })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: d.data.reason, onChange: (x) => d.setData("reason", x), error: l.reason }),
        /* @__PURE__ */ e.jsx(F, { message: l.confirmed ?? l.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: d.processing || c === null, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function Gs(a) {
  return /* @__PURE__ */ e.jsx(Ks, { ...a }, a.version);
}
function Ks({ version: a, values: n, midtrans: r, plans: i, open: o, waiting: d, held: l, settingsNav: p }) {
  t.useBreadcrumbs([{ label: s("Settings"), href: N("settings") }, { label: s("Billing") }]);
  const c = y.useForm({ ...n, numberDigits: String(n.numberDigits), daysToPay: String(n.daysToPay), reason: "" }), { data: m } = c, u = c.errors, j = { numberFormat: m.numberFormat, numberDigits: L(m.numberDigits), numberYearly: m.numberYearly }, f = be(N("saas/billing/number"), j, c.errors), h = () => {
    c.transform((b) => ({ ...b, version: a, taxRate: b.taxRate.trim().replace(",", "."), numberDigits: L(b.numberDigits), daysToPay: L(b.daysToPay) })), c.put(N("settings/billing"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(c.isDirty, h);
  const x = (b) => ({
    id: b,
    value: m[b],
    "aria-invalid": u[b] !== void 0,
    onChange: (v) => c.setData(b, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: p, current: "billing", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (b) => {
      b.preventDefault(), h();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Billing"), description: s("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          G,
          {
            id: "billing",
            label: s("Billing"),
            help: s("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: m.billing,
            onChange: (b) => c.setData("billing", b)
          }
        ),
        /* @__PURE__ */ e.jsx(F, { message: u.billing }),
        !i && /* @__PURE__ */ e.jsx(P, { children: s("Plans are off. Turn them on first, under Plan rules.") }),
        n.billing && !m.billing && o > 0 && /* @__PURE__ */ e.jsx(P, { children: o === 1 ? s("1 invoice is still to be paid, and stays.") : s(":count invoices are still to be paid, and stay.", { count: o }) }),
        n.billing && !m.billing && l > 0 && /* @__PURE__ */ e.jsx(P, { children: l === 1 ? s("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : s(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: l }) }),
        /* @__PURE__ */ e.jsx(S, { id: "daysToPay", label: s("Days to pay"), help: s("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: u.daysToPay, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...x("daysToPay") }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              G,
              {
                id: "bankTransfer",
                label: s("Bank transfer"),
                help: s("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: m.bankTransfer,
                onChange: (b) => c.setData("bankTransfer", b)
              }
            ),
            /* @__PURE__ */ e.jsx(F, { message: u.bankTransfer }),
            n.bankTransfer && !m.bankTransfer && d > 0 && /* @__PURE__ */ e.jsx(P, { children: d === 1 ? s("1 payment waits for you. You can still approve it.") : s(":count payments wait for you. You can still approve them.", { count: d }) })
          ] }),
          /* @__PURE__ */ e.jsx(S, { id: "bankName", label: s("Bank"), error: u.bankName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...x("bankName") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "bankNumber", label: s("Account number"), error: u.bankNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...x("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "bankHolder", label: s("Account holder"), error: u.bankHolder, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...x("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "bankInstructions", label: s("What else to know (optional)"), help: s("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: u.bankInstructions, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, ...x("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "proofEmail", label: s("Mail for each payment that waits to (optional)"), help: s("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: u.proofEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...x("proofEmail") }) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5", children: [
            /* @__PURE__ */ e.jsx(
              G,
              {
                id: "midtrans",
                label: "Midtrans",
                help: s("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),
                checked: m.midtrans,
                onChange: (b) => c.setData("midtrans", b)
              }
            ),
            /* @__PURE__ */ e.jsx(F, { message: u.midtrans }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: r.hasKey ? r.sandbox ? s("The key is on the server, and Midtrans is set to its sandbox.") : s("The key is on the server, and Midtrans is set to production.") : s("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.") }),
            r.hasKey && r.problem && /* @__PURE__ */ e.jsx(P, { children: r.problem }),
            r.hasKey && r.sandbox && m.midtrans && /* @__PURE__ */ e.jsx(P, { children: s("The sandbox is for trying out: customers get a plan without paying real money.") }),
            n.midtrans && !m.midtrans && /* @__PURE__ */ e.jsx(P, { children: s("Who has a page of Midtrans open can still pay on it, and that counts.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Who sells") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(S, { id: "sellerName", label: s("Name"), error: u.sellerName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...x("sellerName") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "sellerTaxNumber", label: s("Tax number"), error: u.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, ...x("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "sellerAddress", label: s("Address"), error: u.sellerAddress, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 3, maxLength: 500, ...x("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "sellerEmail", label: s("Email address"), help: s("Where customers can ask about an invoice."), error: u.sellerEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...x("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Tax") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(S, { id: "taxRate", label: s("Rate in percent"), help: s("0: no tax on the invoice."), error: u.taxRate, children: /* @__PURE__ */ e.jsx(t.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...x("taxRate") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "taxIncluded", label: s("The price of a plan"), help: s("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: m.taxIncluded ? "included" : "added", onValueChange: (b) => c.setData("taxIncluded", b === "included"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "taxIncluded", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "added", children: s("Is without tax: it is added") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "included", children: s("Has the tax in it") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Invoice number") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("The counter goes on when you change the format.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs(S, { id: "numberFormat", label: s("Format"), error: u.numberFormat ?? f?.problem, children: [
            /* @__PURE__ */ e.jsx(t.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...x("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              s("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: f?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", s("the counter")], ["{year}", s("the year it is issued in, such as 2027")], ["{month}", s("the month, such as 03")]].map(([b, v]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: b }),
            /* @__PURE__ */ e.jsx("dd", { children: v })
          ] }, b)) }),
          /* @__PURE__ */ e.jsx(S, { id: "numberDigits", label: s("Digits of the counter"), help: s("With zeros in front. It gets longer when it has to."), error: u.numberDigits, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...x("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "numberYearly", label: s("Start again from 1"), help: s("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: m.numberYearly ? "yearly" : "never", onValueChange: (b) => c.setData("numberYearly", b === "yearly"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "yearly", children: s("Each year") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "never", children: s("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (b) => c.setData("reason", b), error: u.reason }),
        /* @__PURE__ */ e.jsx(F, { message: u.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function z({ list: a, columns: n, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Table, { children: [
      /* @__PURE__ */ e.jsx(t.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(t.TableRow, { children: n.map((i) => /* @__PURE__ */ e.jsx(t.TableHead, { className: `saas:first:pl-6 saas:last:pr-6 ${i.number ? "saas:text-right" : ""}`, children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(t.TableBody, { className: "saas:max-lg:block", children: [
        a.rows.map((i) => /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((o, d) => {
          const l = d > 0 && !o.action;
          return /* @__PURE__ */ e.jsxs(t.TableCell, { className: l ? `${o.number ? "saas:text-right saas:tabular-nums" : ""} saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal` : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${o.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            l && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: o.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: o.cell(i) })
          ] }, o.label);
        }) }, i.id)),
        a.rows.length === 0 && /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(t.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: r }) })
      ] })
    ] }),
    a.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: s(":count in total", { count: a.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: s("Page :page of :pages", { page: a.page, pages: a.pages }) }),
        /* @__PURE__ */ e.jsx(De, { href: a.previous, label: s("Previous page"), children: /* @__PURE__ */ e.jsx(Hs, {}) }),
        /* @__PURE__ */ e.jsx(De, { href: a.next, label: s("Next page"), children: /* @__PURE__ */ e.jsx(Ye, {}) })
      ] })
    ] })
  ] });
}
function De({ href: a, label: n, children: r }) {
  return a === null ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: r }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: a, preserveScroll: !0, "aria-label": n, children: r }) });
}
function Xs({ query: a, holds: n, entities: r, customers: i }) {
  t.useBreadcrumbs([{ label: s("Customers") }]);
  const o = (d) => {
    const l = { ...a, ...d };
    y.router.get(N("saas/customers"), { ...l.search && { search: l.search }, ...l.show && { show: l.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Customers") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Customers"), description: s("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: a.search, onSearch: (d) => o({ search: d }), placeholder: s("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: a.show ?? "all", onValueChange: (d) => o({ show: d === "own" || d === "held" ? d : null }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": s("Who to show"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: s("All customers") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: s("With limits set by staff") }),
          (n || a.show === "held") && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "held", children: s("Paid plan is over, but stays") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: i, empty: a.search || a.show ? s("No customer matches this.") : s("No customers yet. They appear here once they have an account."), columns: [
      {
        label: s("Customer"),
        cell: (d) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/customers/${d.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: d.name }),
          d.email !== d.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: d.email })
        ] })
      },
      { label: s("Plan"), cell: (d) => d.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: s("None") }) },
      { label: s("Workspaces they own"), cell: (d) => d.workspaces },
      ...r.map((d) => ({ label: d.label, cell: (l) => Q(l.usage[d.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("Limits"), cell: (d) => d.own ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: s("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: d.plan ? s("By their plan") : s("Same as everyone") }) }
    ] }) })
  ] });
}
function Ce({ customer: a, link: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/customers/${a.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: a.name }) : a.name,
    a.on && ` (${s("on the invoice: :name", { name: a.on })})`
  ] });
}
function ne({ state: a }) {
  switch (a) {
    case "paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: s("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Void") });
    case "overdue":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "destructive", children: s("Overdue") });
    case "review":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: s("In review") });
    default:
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: s("Unpaid") });
  }
}
function Ne({ method: a, status: n }) {
  switch (a === "midtrans" ? `online ${n}` : n) {
    case "online paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: s("Paid") });
    case "online failed":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Not paid") });
    case "online pending":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: s("Not paid yet") });
    case "paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: s("Approved") });
    case "online review":
    case "review":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: s("To review") });
    case "online refunded":
    case "refunded":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Refunded") });
    case "failed":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Rejected or replaced") });
    default:
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: s("No proof yet") });
  }
}
const os = (a) => a === "midtrans" ? "Midtrans" : s("Bank transfer");
function qs({ list: a, link: n }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: a.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      n ? /* @__PURE__ */ e.jsx(y.Link, { href: n(r.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: H(r.amount, r.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: H(r.amount, r.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        I(r.day),
        " · ",
        os(r.method)
      ] }),
      r.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: s("Refunded: :amount", { amount: H(r.refunded, r.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(Ne, { method: r.method, status: r.status })
  ] }, r.id)) });
}
function ke({ facts: a }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: a.map(([n, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, n)) });
}
const re = ({ plan: a, interval: n }) => `${a}, ${Se(n)}`, Se = (a) => s(a === "year" ? "1 year" : "1 month");
function Te({ invoice: a }) {
  const { lines: n, currency: r, percent: i, taxIncluded: o, start: d, end: l } = a, p = (m, u, j = "") => /* @__PURE__ */ e.jsxs("div", { className: `saas:flex saas:justify-between saas:gap-4 ${j}`, children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: m }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:shrink-0 saas:tabular-nums", children: H(u, r) })
  ] }), c = (m) => /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-[13px] saas:font-normal saas:text-muted-foreground", children: m });
  return /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: [
    n.map((m, u) => /* @__PURE__ */ e.jsx(D.Fragment, { children: m.interval === "credit" ? p(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      s("Credit for unused days"),
      c(s("From invoice :number", { number: m.name }))
    ] }), m.amount) : p(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.name }),
      c(Se(m.interval)),
      d && l && c(`${I(d)} – ${I(l)}`)
    ] }), m.amount) }, u)),
    i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      p(s(o ? "Subtotal before tax" : "Subtotal"), a.subtotal, "saas:border-t saas:border-border saas:pt-3 saas:text-muted-foreground"),
      p(o ? s("Tax :percent (included)", { percent: i }) : s("Tax :percent", { percent: i }), a.tax, "saas:text-muted-foreground")
    ] }),
    p(s("Total"), a.total, "saas:border-t saas:border-border saas:pt-3 saas:font-semibold")
  ] });
}
function ue({ href: a, number: n, small: r = !1 }) {
  return /* @__PURE__ */ e.jsx(t.Button, { variant: r ? "ghost" : "outline", size: r ? "icon" : "default", className: r ? "saas:size-8" : void 0, asChild: !0, children: /* @__PURE__ */ e.jsxs("a", { href: a, target: "_blank", rel: "noopener", children: [
    /* @__PURE__ */ e.jsx(Ls, { "aria-hidden": "true" }),
    /* @__PURE__ */ e.jsx("span", { className: r ? "saas:sr-only" : void 0, children: s("Print or PDF") }),
    " ",
    /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: n })
  ] }) });
}
function ls(a) {
  return [
    { label: s("Description"), cell: (n) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      n.plan,
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: Se(n.interval) })
    ] }) },
    { label: s("Invoice date"), cell: (n) => I(n.issued) },
    { label: s("Due date"), cell: (n) => /* @__PURE__ */ e.jsx("span", { className: n.state === "overdue" ? "saas:font-medium saas:text-destructive" : n.state === "open" ? "" : "saas:text-muted-foreground", children: I(n.due) }) },
    { label: s("Status"), cell: (n) => /* @__PURE__ */ e.jsx(ne, { state: n.state }) },
    { label: s("Total"), number: !0, cell: (n) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: H(n.total, n.currency) }) },
    { label: s("Print or PDF"), action: !0, cell: (n) => /* @__PURE__ */ e.jsx(ue, { small: !0, href: a(n), number: n.number }) }
  ];
}
const me = (a) => s(a === "year" ? "By the year" : "By the month");
function oe(a) {
  switch (a) {
    case "active":
      return { label: s("Running"), variant: "success" };
    case "trialing":
      return { label: s("On trial"), variant: "success" };
    case "grace":
      return { label: s("In grace"), variant: "warning" };
    default:
      return { label: s("Ended"), variant: "secondary" };
  }
}
function V({ label: a, value: n, action: r, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: a }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: n }),
      i && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    r
  ] });
}
function ae({ shown: a, name: n, label: r = s("Change"), onClick: i }) {
  return a ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", "aria-label": n, onClick: i, children: r }) : null;
}
function le({ own: a, said: n }) {
  const r = { said: n, until: a.until ? I(a.until) : "", by: a.by ?? s("the system"), on: a.on ? I(a.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: a.until ? s("Set to :said until :until, by :by on :on.", r) : s("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: s("Reason: :reason", { reason: a.reason }) })
  ] });
}
function Js({ plan: a, off: n, products: r, grace: i, may: o, self: d, onChange: l, onGrace: p }) {
  const c = (f) => o[f] && !d && !n, m = ge(a), u = o.plan && !r.some((f) => f.active), j = oe(a?.status ?? "");
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Plan") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      n && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: s("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        V,
        {
          label: s("Plan"),
          value: a ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              me(a.interval)
            ] })
          ] }) : s("None"),
          action: /* @__PURE__ */ e.jsx(ae, { shown: c("plan") && !u, name: ds(a), label: ge(a) ? void 0 : s("Give a plan"), onClick: () => l("plan") }),
          children: u ? s("There is no plan to give yet. Make one on the Plans page.") : !m && s("They have what everyone has.")
        }
      ),
      a && /* @__PURE__ */ e.jsx(V, { label: s("Status"), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: j.variant, children: j.label }), action: /* @__PURE__ */ e.jsx(ae, { shown: c("status"), name: te(s("Status")), onClick: () => l("status") }), children: a.status === "grace" && s("The period is over. They keep what they have until the grace ends.") }),
      a && m && /* @__PURE__ */ e.jsxs(
        V,
        {
          label: a.status === "grace" ? s("End of grace") : s("End date"),
          value: ve(a) === null ? s("No end date") : I(ve(a) ?? ""),
          action: /* @__PURE__ */ e.jsx(ae, { shown: c("dates"), name: te(s("End date")), onClick: () => l("dates") }),
          children: [
            a.status === "grace" && a.end && `${s("The period ended on :day.", { day: I(a.end) })} `,
            a.cancelled && `${s("Cancelled by the customer.")} `,
            Qs(a)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(V, { label: s("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(ae, { shown: o.grace && !d, name: te(s("Days of grace")), onClick: p }), children: i.own ? /* @__PURE__ */ e.jsx(le, { own: i.own, said: String(i.own.value) }) : s("Same as everyone") })
    ] })
  ] });
}
const te = (a) => s("Change :name", { name: a }), ge = (a) => a !== null && a.status !== "ended", ds = (a) => ge(a) ? te(s("Plan")) : s("Give a plan");
function Qs({ then: a, chosen: n }) {
  switch (a) {
    case "same":
      return s("Then the next period begins by itself, since it costs nothing.");
    case "paid":
      return s("The next period is paid already, and begins then.");
    case "held":
      return s("It stays after that day: nobody can pay for the next period now. When they can again, the days of grace begin.");
    case "next":
      return s("Then they get what they chose: :plan.", { plan: n ?? "" });
    case "grace":
      return s("Then the days of grace begin.");
    case "end":
      return s("Then the plan ends.");
    default:
      return null;
  }
}
const ve = (a) => a?.status === "grace" ? a.graceEnd : a?.end ?? null;
function Zs({ what: a, customer: n, plan: r, open: i, version: o, products: d, suggested: l, labels: p, amounts: c, onClose: m }) {
  const u = d.filter((T) => T.active), j = u.find((T) => T.id === r?.next) ?? u[0], f = N(`saas/customers/${n.id}/plan/${a}`), h = y.useForm({
    product: j?.id ?? 0,
    interval: j?.intervals.find((T) => T === r?.interval) ?? j?.intervals[0] ?? "",
    forever: !1,
    to: "",
    // Neither is what they came for more than the other.
    until: a === "dates" && ve(r) || l,
    reason: ""
  }), { data: x } = h, b = h.errors, v = a === "plan" ? { product: x.product, interval: x.interval, forever: x.forever } : a === "status" ? { to: x.to } : { until: x.until }, w = Z(a === "status" && x.to === "" ? null : `${f}/impact`, v, h.errors), g = u.find((T) => T.id === x.product), k = d.find((T) => T.id === r?.next), B = a === "status" && x.to === "ended", $ = a === "plan" ? x.forever : a === "dates" && x.until === null, O = a === "plan" ? s("Plan") : a === "status" ? s("Status") : r?.status === "grace" ? s("End of grace") : s("End date"), C = (T) => {
    const ie = u.find((ee) => ee.id === T)?.intervals ?? [];
    h.setData((ee) => ({ ...ee, product: T, interval: ie.includes(ee.interval) ? ee.interval : ie[0] ?? "" }));
  }, _ = (T) => {
    T.preventDefault(), h.transform(({ reason: ie }) => ({ ...v, version: o, reason: ie, confirmed: w })), h.post(f, { preserveScroll: !0, onSuccess: m });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (T) => T || m(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a === "plan" ? ds(r) : te(O) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: r ? s("For :customer. Now: :state.", { customer: n.name, state: `${r.name} (${oe(r.status).label})` }) : s("For :customer, who has no plan now.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: _, className: "saas:grid saas:gap-4", children: [
      a === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(S, { id: "product", label: s("Plan"), error: b.product, help: g && s("Includes: :things. The rest is the same as for everyone.", { things: je(g.includes) }), children: /* @__PURE__ */ e.jsx(J, { id: "product", value: String(x.product), onChange: (T) => C(Number(T)), options: u.map((T) => [String(T.id), T.name]) }) }),
        /* @__PURE__ */ e.jsxs(S, { id: "interval", label: s("Period"), error: b.interval, help: x.forever ? s("It stays until staff change it.") : s("It starts now, in place of what they have."), children: [
          !x.forever && /* @__PURE__ */ e.jsx(J, { id: "interval", value: x.interval, onChange: (T) => h.setData("interval", T), options: (g?.intervals ?? []).map((T) => [T, me(T)]) }),
          /* @__PURE__ */ e.jsx(Ie, { checked: x.forever, onChange: (T) => h.setData("forever", T) })
        ] })
      ] }),
      a === "status" && /* @__PURE__ */ e.jsx(
        S,
        {
          id: "to",
          label: s("Set to"),
          error: b.to,
          help: B ? s("They have what everyone has from now on.") : x.to !== "" && k && s("A new period begins, with what :plan includes now: :things.", { plan: k.name, things: je(k.includes) }),
          children: /* @__PURE__ */ e.jsx(J, { id: "to", value: x.to, empty: s("Choose"), onChange: (T) => h.setData("to", T), options: [
            ...r?.status === "active" ? [] : [["active", oe("active").label]],
            ...r?.status === "ended" ? [] : [["ended", oe("ended").label]]
          ] })
        }
      ),
      a === "dates" && /* @__PURE__ */ e.jsxs(S, { id: "until", label: s("Last day"), error: b.until, children: [
        x.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: x.until, invalid: b.until !== void 0, onChange: (T) => h.setData("until", T ?? l) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(Ie, { checked: x.until === null, onChange: (T) => h.setData("until", T ? null : r.end ?? l) })
      ] }),
      r?.paid && (a === "plan" || B) && /* @__PURE__ */ e.jsx(P, { children: s("They have paid until :day. The days that are left are lost, and give no credit. To give them more time, change the end date instead.", { day: I(r.paid) }) }),
      r?.nextPaid && ($ || B) && /* @__PURE__ */ e.jsx(P, { children: s("They have also paid for the next period, until :day. It no longer begins by itself.", { day: I(r.nextPaid) }) }),
      i && (a === "plan" || $) && /* @__PURE__ */ e.jsx(P, { children: ea(i, $) }),
      /* @__PURE__ */ e.jsx(we, { impact: w, labels: p, amounts: c }),
      /* @__PURE__ */ e.jsx(Y, { value: x.reason, onChange: (T) => h.setData("reason", T), error: b.reason }),
      /* @__PURE__ */ e.jsx(F, { message: b.confirmed ?? (a === "status" ? void 0 : b.to) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: m, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: B ? "destructive" : "default", disabled: h.processing || w === null, children: s(B ? "End the plan" : "Save") })
      ] })
    ] })
  ] }) });
}
function ea({ number: a, plan: n, waits: r }, i) {
  return r ? s("A payment for invoice :number is waiting for an answer, so that invoice stays. If you approve it, :plan takes the place of this plan.", { number: a, plan: n }) : i ? s("Invoice :number for :plan is still unpaid. It becomes void when you save.", { number: a, plan: n }) : s("Invoice :number for :plan is still unpaid. Once it is paid, :plan takes the place of this plan.", { number: a, plan: n });
}
function J({ id: a, value: n, options: r, empty: i, onChange: o }) {
  return /* @__PURE__ */ e.jsxs(t.Select, { value: n, onValueChange: o, children: [
    /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: a, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, { placeholder: i }) }),
    /* @__PURE__ */ e.jsx(t.SelectContent, { children: r.map(([d, l]) => /* @__PURE__ */ e.jsx(t.SelectItem, { value: d, children: l }, d)) })
  ] });
}
function Ie({ checked: a, onChange: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: a, onCheckedChange: n }),
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
  ] });
}
function sa({ mayMake: a, ...n }) {
  const { invoices: r, customer: i, plan: o } = n, [d, l] = D.useState(!1), p = n.products.filter((c) => (c.active || c.id === o?.next && o.status !== "ended") && c.prices.some((m) => m !== null && m > 0));
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Invoices") }) }),
    r && /* @__PURE__ */ e.jsx(t.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: r.map((c) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/invoices/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          re(c),
          " · ",
          H(c.total, c.currency),
          " · ",
          I(c.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ne, { state: c.state })
    ] }, c.id)) }) }),
    (a && p.length > 0 || (r?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      a && p.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => l(!0), children: s("Make an invoice") }),
      r && r.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: `${N("saas/invoices")}?search=${encodeURIComponent(i.email)}`, children: s("See all of them") }) })
    ] }),
    d && /* @__PURE__ */ e.jsx(aa, { ...n, sold: p, onClose: () => l(!1) })
  ] });
}
function aa({ customer: a, plan: n, version: r, sold: i, onClose: o }) {
  const d = i.find((v) => v.id === n?.next) ?? i[0], l = (v) => v?.intervals.filter((w, g) => (v.prices[g] ?? 0) > 0) ?? [], p = (v, w) => ({ product: v?.id ?? 0, interval: l(v).find((g) => g === w) ?? l(v)[0] ?? "" }), c = y.useForm({ ...p(d, n?.nextInterval), reason: "" }), { data: m } = c, u = c.errors, j = i.find((v) => v.id === m.product), f = N(`saas/customers/${a.id}/invoices`), h = be(`${f}/preview`, { product: m.product, interval: m.interval }, c.errors), x = n !== null && n.status !== "ended" && n.end !== null && n.next === m.product && n.nextInterval === m.interval, b = (v) => {
    v.preventDefault(), c.transform((w) => ({ ...w, version: r })), c.post(f, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (v) => v || o(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("Make an invoice") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.", { customer: a.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: b, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "product", label: s("Plan"), error: u.product, children: /* @__PURE__ */ e.jsx(
        J,
        {
          id: "product",
          value: String(m.product),
          options: i.map((v) => [String(v.id), v.name]),
          onChange: (v) => c.setData((w) => ({ ...w, ...p(i.find((g) => g.id === Number(v)), w.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        S,
        {
          id: "interval",
          label: s("Period"),
          error: u.interval,
          help: s(x ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(J, { id: "interval", value: m.interval, onChange: (v) => c.setData("interval", v), options: l(j).map((v) => [v, me(v)]) })
        }
      ),
      h?.lines && /* @__PURE__ */ e.jsx("div", { className: "saas:rounded-md saas:border saas:border-border saas:p-4", children: /* @__PURE__ */ e.jsx(Te, { invoice: h }) }),
      /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (v) => c.setData("reason", v), error: u.reason ?? u.to }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: o, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing || h === null, children: s("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function ta({ customer: a, plan: n, open: r, version: i, products: o, grace: d, limits: l, features: p, invoices: c, suggested: m, workspaces: u, may: j, self: f, plansOff: h }) {
  t.useBreadcrumbs([{ label: s("Customers"), href: N("saas/customers") }, { label: a.name }]);
  const [x, b] = D.useState(null), [v, w] = D.useState(null), g = Object.fromEntries(l.map((C) => [C.key, C.label])), k = (C) => /* @__PURE__ */ e.jsx(ae, { shown: j.override && !f, name: s("Change :name", { name: C.label }), onClick: () => b(C) }), B = l.filter(({ monthly: C }) => C), $ = B.map(({ key: C }) => C), O = { key: "grace_days", label: s("Days of grace"), ...d };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: a.name,
        description: a.email === a.name ? void 0 : a.email,
        back: { href: N("saas/customers"), label: s("Back to customers") },
        menu: j.log ? [{ label: s("What staff changed"), href: N(`activity?type=customer&subject=${a.id}`), icon: /* @__PURE__ */ e.jsx(es, {}) }] : void 0
      }
    ),
    f && (j.override || j.plan || j.dates || j.status || j.grace) && /* @__PURE__ */ e.jsx(P, { children: s("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Js, { plan: n, off: h, products: o, grace: d, may: j, self: f, onChange: w, onGrace: () => b(O) }),
    (c !== null || j.invoice) && /* @__PURE__ */ e.jsx(sa, { invoices: c, customer: a, plan: n, version: i, products: o, mayMake: j.invoice && !f }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Limits") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.filter(({ monthly: C }) => !C).map((C) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: C.label,
          action: k(C),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s("May have: :limit", { limit: E(C.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              s("Has: :count", { count: Q(C) })
            ] })
          ] }),
          children: C.own ? /* @__PURE__ */ e.jsx(le, { own: C.own, said: E(C.own.value) }) : pe(C.plan)
        },
        C.key
      )) })
    ] }),
    B.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Per month") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("How much they may use in a calendar month, in all the workspaces they own. Nothing goes out of use when it is used up.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: B.map((C) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: C.label,
          action: k(C),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s("May have: :limit", { limit: E(C.limit, !0) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              s("Used this month: :count", { count: C.total })
            ] })
          ] }),
          children: C.own ? /* @__PURE__ */ e.jsx(le, { own: C.own, said: E(C.own.value, !0) }) : pe(C.plan)
        },
        C.key
      )) })
    ] }),
    p.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Features") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: p.map((C) => /* @__PURE__ */ e.jsxs(V, { label: C.label, action: k(C), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: C.on ? "success" : "secondary", children: X(C.on) }), children: [
        C.off && /* @__PURE__ */ e.jsx("p", { children: s("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        C.own ? /* @__PURE__ */ e.jsx(le, { own: C.own, said: X(C.own.value === 1) }) : !C.off && pe(C.plan)
      ] }, C.key)) })
    ] }),
    u && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(z, { list: u, empty: s("They are in no workspace yet."), columns: [
        { label: s("Workspace"), cell: (C) => /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/workspaces/${C.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: C.name }) },
        { label: s("Their role"), cell: (C) => R(C.role) },
        { label: s("State"), cell: (C) => /* @__PURE__ */ e.jsx(K, { ...C }) }
      ] })
    ] }),
    x && /* @__PURE__ */ e.jsx(na, { customer: a, item: x, suggested: m, labels: g, amounts: $, onClose: () => b(null) }, x.key),
    v && /* @__PURE__ */ e.jsx(Zs, { what: v, customer: a, plan: n, open: r, version: i, products: o, suggested: m, labels: g, amounts: $, onClose: () => w(null) })
  ] });
}
const pe = (a) => a === null ? s("Same as everyone") : s("By their plan, :plan", { plan: a });
function na({ customer: a, item: n, suggested: r, labels: i, amounts: o, onClose: d }) {
  const l = "limit" in n ? n : null, p = "days" in n ? n : null, c = "on" in n ? n : null, m = l ? E(l.free, l.monthly) : p ? String(p.everyone) : X(c?.free === !0), u = "plan" in n ? n.plan : null, j = N(`saas/customers/${a.id}/limits`), f = y.useForm({
    key: n.key,
    to: c ? c.on ? "off" : "on" : "number",
    value: String(l?.limit ?? p?.days ?? ""),
    until: p ? null : r,
    reason: ""
  }), h = f.errors, x = { key: f.data.key, to: f.data.to, value: L(f.data.value), until: f.data.until }, b = Z(`${j}/impact`, x, f.errors), v = (w) => {
    w.preventDefault(), f.transform((g) => ({ ...g, ...x, confirmed: b })), f.post(j, { preserveScroll: !0, onSuccess: d });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (w) => w || d(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: l?.monthly ? s("For :customer. May have now: :limit. Used this month: :count.", { customer: a.name, limit: E(l.limit, !0), count: l.total }) : l ? s("For :customer. May have now: :limit. Has: :count.", { customer: a.name, limit: E(l.limit), count: Q(l) }) : s("For :customer. Now: :state.", { customer: a.name, state: p ? p.days : X(c?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: v, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "to", label: s(l ? "May have" : "Set to"), help: p && s("It counts for grace that begins later. For grace that is running, change its end date."), error: h.to, children: /* @__PURE__ */ e.jsxs(t.Select, { value: f.data.to, onValueChange: (w) => f.setData("to", w), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          c ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: s("On") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: s("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: s("A number") }),
            l && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: s("Unlimited") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: u === null ? s("Same as everyone (:default)", { default: m }) : s("As in their plan, :plan (:default)", { plan: u, default: m }) })
        ] })
      ] }) }),
      f.data.to === "number" && /* @__PURE__ */ e.jsx(S, { id: "value", label: p ? s("How many days") : l?.monthly ? s("How many per month") : s("How many"), error: h.value, children: /* @__PURE__ */ e.jsx(
        t.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: f.data.value,
          "aria-invalid": h.value !== void 0,
          onChange: (w) => f.setData("value", w.target.value)
        }
      ) }),
      f.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        S,
        {
          id: "until",
          label: s("Last day"),
          error: h.until,
          help: f.data.until === null ? s("It stays until staff change it.") : u === null ? s("After that it is the same as everyone again: :default.", { default: m }) : s("After that their plan counts again, :plan: :default.", { plan: u, default: m }),
          children: [
            f.data.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: f.data.until, invalid: h.until !== void 0, onChange: (w) => f.setData("until", w ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: f.data.until === null, onCheckedChange: (w) => f.setData("until", w ? null : r) }),
              /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
            ] })
          ]
        }
      ),
      l && /* @__PURE__ */ e.jsx(we, { impact: b, labels: i, amounts: o }),
      /* @__PURE__ */ e.jsx(Y, { value: f.data.reason, onChange: (w) => f.setData("reason", w), error: h.reason }),
      /* @__PURE__ */ e.jsx(F, { message: h.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: d, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: f.processing || b === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function cs({ invoice: a }) {
  const { number: n, waits: r, refused: i } = a;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s(r ? "We are looking at your payment" : "You have an invoice to pay") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: r ? s("You get an email about :number when we have checked it.", { number: n }) : s(":number: :total, by :day.", { number: n, total: H(a.total, a.currency), day: I(a.due) }) }),
      i && /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-destructive", children: [
        s("We could not accept the proof you sent."),
        " ",
        s("Open the invoice to send another proof.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: r ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: a.url, children: s(r || i ? "Open the invoice" : "Pay") }) }) })
  ] });
}
const de = () => s("Then you have what comes without a plan.");
function hs({ plan: a, renews: n = !1 }) {
  if (a.status === "grace" && a.held) return s("Your period is over. You keep what you have while we look at your payment.");
  if (a.then === "held") return s("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: I(a.end ?? "") });
  if (a.over) return s("This period is over. What comes next starts within a few minutes.");
  if (a.then === "never") return s("It has no end date.");
  const r = I((a.status === "grace" ? a.graceEnd : a.end) ?? "");
  return a.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a.end && s("Your period ended on :day.", { day: I(a.end) }),
    " ",
    s("You keep what you have until :day.", { day: r }),
    " ",
    a.then === "next" ? s("Then you get :plan.", { plan: a.next?.name ?? "" }) : de()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s("Until :day.", { day: r }),
    " ",
    ra(a, n)
  ] });
}
function ra({ then: a, next: n, graceDays: r, paidUntil: i, cancelled: o }, d) {
  switch (a) {
    case "same":
      return s("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${s("You paid for the next period too: that is until :day.", { day: I(i ?? "") })}${o ? ` ${de()}` : ""}`;
    case "next":
      return n?.free ? s("Then you get :plan.", { plan: n.name }) : d ? s("Then you get :plan. You get an invoice for it before that day.", { plan: n?.name ?? "" }) : s("Then you get :plan. Ask us before that day how to pay for it.", { plan: n?.name ?? "" });
    case "grace":
      return d ? s("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: r }) : s("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return de();
  }
}
function us() {
  const a = y.useForm({ name: "" }), n = (r) => {
    r.preventDefault(), a.post(N("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name"), error: a.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: a.data.name, "aria-invalid": a.errors.name !== void 0, onChange: (r) => a.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: a.processing, children: s("Make workspace") }) })
  ] });
}
function ia({ name: a, workspaces: n, more: r, things: i, ending: o, invoice: d, waiting: l, creating: p }) {
  const c = i.every((u) => u.total === 0), m = /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    o && /* @__PURE__ */ e.jsx(P, { children: /* @__PURE__ */ e.jsx(hs, { plan: o }) }),
    d && /* @__PURE__ */ e.jsx(cs, { invoice: d })
  ] });
  return n.length === 0 ? /* @__PURE__ */ e.jsx(oa, { name: a, creating: p, children: m }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Hello, :name", { name: a }) }),
    m,
    l && /* @__PURE__ */ e.jsxs(P, { children: [
      s("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(y.Link, { href: N("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: s("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((u) => /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: u.label }),
        c && u.create && /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: Q(u) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          u.list && u.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: u.list, children: s("Open") }) }),
          u.create && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(y.Link, { href: u.create, children: [
            /* @__PURE__ */ e.jsx(he, { "aria-hidden": "true" }),
            s("Add")
          ] }) })
        ] })
      ] })
    ] }, u.key)) }),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((u) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(y.Link, { href: N(`workspaces/${u.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: u.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: R(u.role) })
          ] }),
          !u.active && /* @__PURE__ */ e.jsx(K, { ...u }),
          /* @__PURE__ */ e.jsx(Ye, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, u.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(y.Link, { href: N("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: s("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function oa({ name: a, creating: n, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Welcome, :name", { name: a }), description: n.may ? s("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    r,
    n.may ? /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(us, {}) })
    ] }) : /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(t.CardDescription, { children: [
        n.why,
        " ",
        s("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    n.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function la({ query: a, invoices: n, may: r }) {
  t.useBreadcrumbs([{ label: s("Invoices") }]);
  const i = (o) => {
    const d = { ...a, ...o };
    y.router.get(N("saas/invoices"), { ...d.search && { search: d.search }, ...d.status && { status: d.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Invoices"), description: s("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: a.search, onSearch: (o) => i({ search: o }), placeholder: s("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: a.status ?? "all", onValueChange: (o) => i({ status: o === "all" ? null : o }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-48", "aria-label": s("Status"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: s("All invoices") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "open", children: s("Unpaid") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "paid", children: s("Paid") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "void", children: s("Void") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: n, empty: a.search || a.status ? s("No invoice matches this.") : s("No invoices yet."), columns: [
      {
        label: s("Number"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/invoices/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:lg:min-w-40 saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(Ce, { customer: o.customer, link: r.customers }) })
        ] })
      },
      ...ls((o) => N(`saas/invoices/${o.id}/print`))
    ] }) })
  ] });
}
function W({ title: a, action: n, destructive: r = !1, ready: i = !0, back: o = s("Cancel"), more: d, onClose: l, send: p, children: c }) {
  const [m, u] = D.useState(!1), [j, f] = D.useState(), h = () => {
    u(!0), p({ preserveScroll: !0, onSuccess: l, onError: (x) => f(Object.values(x)[0]), onFinish: () => u(!1) });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (x) => x || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: c })
    ] }),
    d,
    /* @__PURE__ */ e.jsx(F, { message: j }),
    /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: o }),
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: r ? "destructive" : "default", disabled: m || !i, onClick: h, children: n })
    ] })
  ] }) });
}
function da({ invoice: a, customer: n, payments: r, proof: i, may: o }) {
  t.useBreadcrumbs([{ label: s("Invoices"), href: N("saas/invoices") }, { label: a.number }]);
  const [d, l] = D.useState(!1), [p, c] = D.useState(""), m = N(`saas/invoices/${a.id}`), u = (j, f, h) => j ? [[f, h]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a.number, description: re(a), actions: /* @__PURE__ */ e.jsx(ue, { href: `${m}/print`, number: a.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Invoice") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-6", children: [
          /* @__PURE__ */ e.jsx(ke, { facts: [
            [s("Status"), /* @__PURE__ */ e.jsx(ne, { state: a.state })],
            [s("Customer"), /* @__PURE__ */ e.jsx(Ce, { customer: n, link: o.customers })],
            [s("Invoice date"), I(a.issued)],
            [s("Due date"), I(a.due)],
            ...u(a.paid, s("Paid on"), I(a.paid ?? "")),
            ...u(a.voided, s("Void since"), I(a.voided ?? "")),
            ...u(a.status === "paid" && !a.end, s("Period"), s("After the one they have")),
            ...u(a.credited, s("Credited to a later invoice"), H(a.credited, a.currency))
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:border-t saas:border-border saas:pt-6", children: /* @__PURE__ */ e.jsx(Te, { invoice: a }) })
        ] }),
        o.void && /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => l(!0), children: s("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Payments") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
          r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("No payments yet.") }) : /* @__PURE__ */ e.jsx(qs, { list: r, link: o.payments ? (j) => N(`saas/payments/${j}`) : void 0 }),
          i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: s("Is the money in the bank already? Ask the customer to send the proof on their invoice page, then approve it under Payments.") })
        ] })
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs(
      W,
      {
        title: s("Make :number void?", { number: a.number }),
        action: s("Make it void"),
        destructive: !0,
        onClose: () => l(!1),
        more: /* @__PURE__ */ e.jsx(Y, { value: p, onChange: c }),
        send: (j) => y.router.post(`${m}/void`, { reason: p }, j),
        children: [
          s("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          a.renews && s("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function ca({ title: a, text: n, invitation: r }) {
  const [i, o] = D.useState(!1), [d, l] = D.useState(), p = () => {
    o(!0), y.router.post(r?.accept ?? "", {}, { onError: (c) => l(Object.values(c)[0]), onFinish: () => o(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: a }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r ? `${s(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? s("As a workspace admin you can add and delete things, and invite people.") : s("As a member you can see and edit what is in it.")}` : n })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(F, { message: d }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(t.Button, { disabled: i, onClick: p, children: s("Accept the invitation") }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: N(""), children: s("To the dashboard") }) }) })
      ] })
    ] })
  ] });
}
function ha({ url: a, invoices: n }) {
  return t.useBreadcrumbs([{ label: s("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Your invoices"), description: s("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: n, empty: s("No invoices yet."), columns: [{ label: s("Number"), cell: (r) => /* @__PURE__ */ e.jsx(y.Link, { href: `${a}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...ls((r) => `${a}/${r.id}/print`)] }) })
  ] });
}
function ua({ invoice: a, shorter: n, list: r, payment: i, history: o, takesProof: d, midtrans: l, maxKilobytes: p, ask: c, impersonating: m }) {
  t.useBreadcrumbs([{ label: s("Invoices"), href: r }, { label: a.number }]);
  const u = `${r}/${a.id}`, j = H(a.total, a.currency), f = o.reduce((k, B) => k + B.refunded, 0), h = a.state === "review", x = a.status === "open" && !h, b = x && i?.status === "failed", v = d ? i?.account : null, w = /* @__PURE__ */ e.jsx("a", { href: `mailto:${c}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: c });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a.number, description: re(a), actions: /* @__PURE__ */ e.jsx(ue, { href: `${u}/print`, number: a.number }) }),
    m && /* @__PURE__ */ e.jsx(P, { children: s("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
          /* @__PURE__ */ e.jsxs("dl", { className: "saas:flex saas:flex-wrap saas:items-start saas:gap-x-8 saas:gap-y-4 saas:text-sm", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "saas:mr-auto", children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: s(x ? "Amount due" : "Total") }),
              /* @__PURE__ */ e.jsx("dd", { className: `saas:text-3xl saas:font-semibold saas:tracking-tight saas:tabular-nums ${a.status === "void" ? "saas:text-muted-foreground saas:line-through" : ""}`, children: j })
            ] }),
            x && /* @__PURE__ */ e.jsxs("div", { children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: s("Due date") }),
              /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1 saas:font-medium", children: I(a.due) })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: s("Status") }),
              /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1", children: /* @__PURE__ */ e.jsx(ne, { state: a.state }) })
            ] })
          ] }),
          b && /* @__PURE__ */ e.jsxs(P, { children: [
            /* @__PURE__ */ e.jsx("p", { children: s("We could not accept the proof you sent.") }),
            i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message })
          ] }),
          /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: g() }),
          !b && i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message }),
          i?.hasProof && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", className: "saas:w-fit", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${u}/proof`, target: "_blank", rel: "noopener", children: s("See the proof you sent") }) })
        ] }),
        (l.offered || d) && /* @__PURE__ */ e.jsxs(t.CardContent, { className: `saas:grid saas:gap-6 saas:border-t saas:border-border saas:pt-6 ${l.offered && d ? "saas:lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] saas:lg:gap-8" : ""}`, children: [
          l.offered && /* @__PURE__ */ e.jsx(ma, { url: `${u}/midtrans`, total: j, state: l.state, disabled: m }),
          d && /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "transfer", className: l.offered ? "saas:grid saas:content-start saas:gap-6 saas:max-lg:border-t saas:max-lg:border-border saas:max-lg:pt-6 saas:lg:border-l saas:lg:border-border saas:lg:pl-8" : "saas:grid saas:gap-6 saas:lg:grid-cols-2 saas:lg:gap-8", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:content-start saas:gap-4", children: [
              /* @__PURE__ */ e.jsx(ms, { id: "transfer", title: s("Bank transfer"), children: s("Transfer exactly this amount, with the invoice number as the message.") }),
              v && /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-1 saas:text-sm", children: [
                /* @__PURE__ */ e.jsx(se, { label: s("Bank"), children: v.bank }),
                /* @__PURE__ */ e.jsx(se, { label: s("Account number"), copy: v.number, children: v.number }),
                /* @__PURE__ */ e.jsx(se, { label: s("Account holder"), children: v.holder }),
                /* @__PURE__ */ e.jsx(se, { label: s("Amount"), copy: String(a.total), children: j }),
                /* @__PURE__ */ e.jsx(se, { label: s("Transfer message"), copy: a.number, children: a.number })
              ] }),
              v?.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: v.instructions })
            ] }),
            !m && /* @__PURE__ */ e.jsx(xa, { url: `${u}/proof`, maxKilobytes: p })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Details") }) }),
          /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
            /* @__PURE__ */ e.jsx(Te, { invoice: a }),
            n > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: n }) }),
            x && a.credit > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("If you pay later than the invoice date, the new period is shorter by the days of your current plan that you used until then.") })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("History") }) }),
          /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(pa, { invoice: a, history: o }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      s("Questions about this invoice?"),
      " ",
      w
    ] })
  ] });
  function g() {
    switch (!0) {
      case (a.status === "paid" && f > 0):
        return s("We received your payment, and refunded :amount.", { amount: H(f, a.currency) });
      case (a.status === "paid" && !a.end):
        return s("We received your payment. Your next period of :plan starts when the current one ends.", { plan: a.plan });
      case a.status === "paid":
        return s("We received your payment. You have :plan until :day.", { plan: a.plan, day: I(a.end ?? "") });
      case (h && i?.status === "review" && l.state !== "review"):
        return s("We received your proof on :day. We check whether the money is there, and send you an email.", { day: I(i?.day ?? "") });
      case h:
        return s("We are checking your payment through Midtrans. You need not do anything, and please do not pay again.");
      case a.status === "void":
        return s("This invoice is no longer valid. Do not pay it.");
      case (l.offered && d):
        return s("Choose one way to pay: online, and your plan starts by itself, or by bank transfer, and it starts when we have checked your proof.");
      case l.offered:
        return s("Pay online, and your plan starts by itself, mostly within a few minutes.");
      case d:
        return s("Transfer the amount, then send us the proof. Your plan starts when we have checked it.");
      default:
        return s("You can't send another proof here. Contact us about this invoice.");
    }
  }
}
function ms({ id: a, title: n, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
    /* @__PURE__ */ e.jsx("h2", { id: a, className: "saas:text-[15px] saas:font-semibold", children: n }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r })
  ] });
}
function ma({ url: a, total: n, state: r, disabled: i }) {
  const o = y.useForm({});
  return /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "online", className: "saas:grid saas:content-start saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(ms, { id: "online", title: s("Pay online"), children: s("With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.") }),
    r === "chosen" && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: s("We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.") }),
    o.errors.midtrans && /* @__PURE__ */ e.jsx(P, { children: o.errors.midtrans }),
    /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:w-full saas:whitespace-normal saas:sm:w-fit", disabled: i || o.processing, onClick: () => o.post(a, { preserveScroll: !0 }), children: r === null ? s("Pay :amount", { amount: n }) : s("Open the payment page again") })
  ] });
}
const $e = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
function xa({ url: a, maxKilobytes: n }) {
  const r = y.useForm({ proof: null }), i = r.data.proof, [o, d] = D.useState(null), [l, p] = D.useState(!1), c = (h) => Math.max(0.1, Math.round(h / 104857.6) / 10), m = c(n * 1024), u = i === null ? void 0 : i.type !== "" && !$e.includes(i.type) ? s("Choose a JPG, PNG, WebP or PDF.") : i.size > n * 1024 ? s("This file is too large. It can have :size MB at most.", { size: m }) : void 0;
  D.useEffect(() => {
    const h = i?.type.startsWith("image/") ? URL.createObjectURL(i) : null;
    return d(h), () => {
      h && URL.revokeObjectURL(h);
    };
  }, [i]);
  const j = (h) => {
    !h || r.processing || (r.clearErrors(), r.setData("proof", h));
  }, f = (h, x) => {
    h.preventDefault(), p(x);
  };
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:grid saas:content-start saas:gap-3", onSubmit: (h) => {
    h.preventDefault(), r.post(a, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "proof", children: s("Proof of transfer") }),
    /* @__PURE__ */ e.jsxs(
      "label",
      {
        onDragOver: (h) => f(h, !0),
        onDragLeave: (h) => f(h, !1),
        onDrop: (h) => {
          f(h, !1), j(h.dataTransfer.files[0]);
        },
        className: `saas:flex saas:min-h-24 saas:cursor-pointer saas:items-center saas:gap-4 saas:rounded-md saas:border saas:border-dashed saas:p-4 saas:text-sm saas:hover:bg-muted/50 saas:has-focus-visible:outline-2 saas:has-focus-visible:outline-offset-2 saas:has-focus-visible:outline-foreground ${l ? "saas:border-foreground saas:bg-muted" : "saas:border-muted-foreground/50"}`,
        children: [
          /* @__PURE__ */ e.jsx("input", { id: "proof", type: "file", accept: $e.join(","), "aria-describedby": "proof-help", className: "saas:sr-only", onChange: (h) => j(h.target.files?.[0]) }),
          o ? /* @__PURE__ */ e.jsx("img", { src: o, alt: "", className: "saas:size-16 saas:shrink-0 saas:rounded-sm saas:object-cover" }) : i ? /* @__PURE__ */ e.jsx(Ws, { "aria-hidden": "true", className: "saas:size-8 saas:shrink-0 saas:text-muted-foreground" }) : /* @__PURE__ */ e.jsx(Es, { "aria-hidden": "true", className: "saas:size-5 saas:shrink-0 saas:text-muted-foreground" }),
          /* @__PURE__ */ e.jsxs("span", { className: "saas:grid saas:min-w-0 saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: i ? i.name : s("Choose a file, or drop it here") }),
            /* @__PURE__ */ e.jsx("span", { id: "proof-help", className: "saas:text-muted-foreground", children: i ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              s(":size MB", { size: c(i.size) }),
              " · ",
              /* @__PURE__ */ e.jsx("span", { className: "saas:underline saas:underline-offset-4", children: s("Choose another file") })
            ] }) : s("JPG, PNG, WebP or PDF, :size MB at most.", { size: m }) })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ e.jsx(F, { message: u ?? r.errors.proof }),
    /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: i ? "default" : "outline", className: "saas:w-full saas:sm:w-fit", disabled: r.processing || i === null || u !== void 0, children: s("Send the proof") })
  ] });
}
function se({ label: a, copy: n, children: r }) {
  const [i, o] = D.useState(!1), d = async (l) => {
    await navigator.clipboard?.writeText(l), o(!0), window.setTimeout(() => o(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-h-8 saas:grid-cols-[7.5rem_minmax(0,1fr)_2rem] saas:items-center saas:gap-x-2", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums saas:[overflow-wrap:anywhere]", children: r }),
    n !== void 0 && /* @__PURE__ */ e.jsx("dd", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": i ? s("Copied") : s("Copy :text", { text: r }), onClick: () => d(n), children: i ? /* @__PURE__ */ e.jsx(Bs, {}) : /* @__PURE__ */ e.jsx(Fs, {}) }) })
  ] });
}
function pa({ invoice: a, history: n }) {
  const r = ({ method: o, status: d }) => {
    const l = o === "midtrans";
    switch (d) {
      case "paid":
        return s(l ? "Paid online" : "Paid by bank transfer");
      case "review":
        return s(l ? "Payment in review" : "Proof sent, in review");
      case "refunded":
        return s("Payment refunded");
      default:
        return s(l ? "Payment not accepted" : "Proof not accepted");
    }
  }, i = [
    { what: s("Invoice issued"), when: a.issued },
    ...[...n].reverse().map((o) => ({ what: r(o), when: o.day, more: o.refunded > 0 ? s("Refunded: :amount", { amount: H(o.refunded, o.currency) }) : void 0 })),
    ...a.status === "void" ? [{ what: s("No longer valid") }] : []
  ];
  return /* @__PURE__ */ e.jsx("ol", { className: "saas:ml-1 saas:text-sm", children: i.map(({ what: o, when: d, more: l }, p) => /* @__PURE__ */ e.jsxs("li", { className: "saas:relative saas:border-l saas:border-border saas:pb-5 saas:pl-5 saas:last:border-transparent saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", className: `saas:absolute saas:top-1.5 saas:-left-1 saas:size-2 saas:rounded-full ${p === i.length - 1 ? "saas:bg-foreground" : "saas:bg-muted-foreground"}` }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:font-medium", children: o }),
    d && /* @__PURE__ */ e.jsx("p", { className: "saas:text-muted-foreground", children: I(d) }),
    l && /* @__PURE__ */ e.jsx("p", { children: l })
  ] }, p)) });
}
function fa({ workspaces: a, creating: n }) {
  t.useBreadcrumbs([{ label: s("Workspaces") }]);
  const [r, i] = D.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s("Workspaces"),
        description: n.why ?? s("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(t.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(he, { "aria-hidden": "true" }),
          s("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: a, empty: s("You are not in a workspace yet."), columns: [
      { label: s("Workspace"), cell: (o) => /* @__PURE__ */ e.jsx(y.Link, { href: N(`workspaces/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }) },
      { label: s("Your role"), cell: (o) => R(o.role) },
      { label: s("State"), cell: (o) => /* @__PURE__ */ e.jsx(K, { ...o }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(t.Dialog, { open: r, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("New workspace") }),
        /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(us, {})
    ] }) })
  ] });
}
function ja({ url: a, workspace: n, owner: r, people: i, invitations: o, may: d }) {
  const [l, p] = D.useState(null), c = () => p(null), m = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, u = { ...i, rows: i.page === 1 ? [{ id: 0, ...r, ...m }, ...i.rows] : i.rows, total: i.total + 1 }, j = (h) => [
    ...h.promote ? [{ label: s("Make workspace admin"), what: "promote" }] : [],
    ...h.demote ? [{ label: s("Make member"), what: "demote" }] : [],
    ...h.offered ? [{ label: s("Withdraw the offer"), what: "withdraw" }] : d.offer && h.id > 0 ? [{ label: s("Offer the workspace"), what: "offer" }] : [],
    ...h.remove ? [{ label: s("Remove from the workspace"), what: "remove" }] : []
  ], f = u.rows.some((h) => j(h).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("People") }),
        d.invite && /* @__PURE__ */ e.jsxs(t.Button, { size: "sm", onClick: () => p({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Rs, { "aria-hidden": "true" }),
          s("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(z, { list: u, empty: null, columns: [
        { label: s("Person"), cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(ga, { ...h }),
          h.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: s("Invited by :name", { name: h.by }) })
        ] }) },
        { label: s("Role"), cell: (h) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          R(h.role),
          h.offered && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Workspace offered") })
        ] }) },
        ...f ? [{
          label: s("Actions"),
          action: !0,
          cell: (h) => j(h).length > 0 && /* @__PURE__ */ e.jsx(Be, { of: h.name, items: j(h).map(({ label: x, what: b }) => ({ label: x, destructive: b === "remove", onSelect: () => p({ what: b, who: h }) })) })
        }] : []
      ] })
    ] }),
    o !== null && o.total > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Invitations") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(z, { list: o, empty: null, columns: [
        { label: s("Email address"), cell: (h) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.email }) },
        { label: s("Role"), cell: (h) => R(h.role) },
        { label: s("Invited by"), cell: (h) => h.by },
        { label: s("Works until"), cell: (h) => h.expired ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: s("Expired") }) : I(h.until) },
        {
          label: s("Actions"),
          action: !0,
          cell: (h) => h.remove && /* @__PURE__ */ e.jsx(Be, { of: h.email, items: [
            ...d.invite ? [{ label: s("Send again"), onSelect: () => p({ what: "invite", email: h.email, role: h.role }) }] : [],
            { label: s("Withdraw"), destructive: !0, onSelect: () => p({ what: "revoke", invitation: h }) }
          ] })
        }
      ] })
    ] }),
    l?.what === "invite" && /* @__PURE__ */ e.jsx(va, { url: a, admin: d.inviteAdmin, email: l.email ?? "", role: l.role ?? "member", onClose: c }),
    l?.what === "revoke" && /* @__PURE__ */ e.jsx(W, { title: s("Withdraw the invitation?"), action: s("Withdraw"), onClose: c, send: (h) => y.router.delete(`${a}/people/${l.invitation.id}`, h), children: s("The link that :email got stops working.", { email: l.invitation.email }) }),
    l?.what === "remove" && /* @__PURE__ */ e.jsxs(W, { title: s("Remove :name?", { name: l.who.name }), action: s("Remove from the workspace"), destructive: !0, onClose: c, send: (h) => y.router.delete(`${a}/people/${l.who.id}`, h), children: [
      s("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: n }),
      Pe(l.who.invited)
    ] }),
    l?.what === "promote" && /* @__PURE__ */ e.jsx(W, { title: s("Make :name a workspace admin?", { name: l.who.name }), action: s("Make workspace admin"), onClose: c, send: (h) => y.router.put(`${a}/people/${l.who.id}`, { role: "admin" }, h), children: s("They can then add and delete things, and invite and remove members.") }),
    l?.what === "demote" && /* @__PURE__ */ e.jsxs(W, { title: s("Make :name a member?", { name: l.who.name }), action: s("Make member"), onClose: c, send: (h) => y.router.put(`${a}/people/${l.who.id}`, { role: "member" }, h), children: [
      s("They can still see and edit, and no longer add, delete or invite."),
      Pe(l.who.invited)
    ] }),
    l?.what === "offer" && /* @__PURE__ */ e.jsx(W, { title: s("Offer :workspace to :name?", { workspace: n, name: l.who.name }), action: s("Send the offer"), onClose: c, send: (h) => y.router.post(`${a}/offer`, { member: l.who.id }, h), children: s("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    l?.what === "withdraw" && /* @__PURE__ */ e.jsx(W, { title: s("Withdraw the offer?"), action: s("Withdraw"), onClose: c, send: (h) => y.router.delete(`${a}/offer`, h), children: s("You stay the owner. :name can no longer take the workspace over.", { name: l.who.name }) })
  ] });
}
const Pe = (a) => a.length > 0 && ` ${s("Open invitations they sent are withdrawn: :emails.", { emails: a.join(", ") })}`;
function Be({ of: a, items: n }) {
  return /* @__PURE__ */ e.jsxs(t.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(t.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Actions for :name", { name: a }), children: /* @__PURE__ */ e.jsx(Ms, {}) }) }),
    /* @__PURE__ */ e.jsx(t.DropdownMenuContent, { align: "end", children: n.map(({ label: r, destructive: i, onSelect: o }) => /* @__PURE__ */ e.jsx(t.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: o, children: r }, r)) })
  ] });
}
function ga({ name: a, email: n, you: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: a }),
    r && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      s("you"),
      ")"
    ] }),
    n && n !== a && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: n })
  ] });
}
function va({ url: a, admin: n, onClose: r, ...i }) {
  const o = y.useForm({ email: i.email, role: i.role }), d = (l) => {
    l.preventDefault(), o.post(`${a}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (l) => l || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("Invite someone") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "email", label: s("Email address"), error: o.errors.email, children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: o.data.email, "aria-invalid": o.errors.email !== void 0, onChange: (l) => o.setData("email", l.target.value) }) }),
      n && /* @__PURE__ */ e.jsx(S, { id: "role", label: s("Role"), error: o.errors.role, help: o.data.role === "admin" ? s("Can also add, delete, and invite people.") : s("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.role, onValueChange: (l) => o.setData("role", l), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "member", children: R("member") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "admin", children: R("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing, children: s("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function ya({ workspace: a, role: n, owner: r, people: i, invitations: o, invited: d, offer: l, things: p, may: c }) {
  t.useBreadcrumbs([{ label: s("Workspaces"), href: N("workspaces") }, { label: a.name }]);
  const [m, u] = D.useState(null), [j, f] = D.useState(), h = N(`workspaces/${a.id}`), x = () => u(null), b = { preserveScroll: !0, onError: (v) => f(Object.values(v)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: a.name,
        back: { href: N("workspaces"), label: s("Back to workspaces") },
        description: s("You are here as: :role", { role: R(n) }),
        menu: [
          ...c.rename ? [{ label: s("Rename"), icon: /* @__PURE__ */ e.jsx(Os, {}), onSelect: () => u("rename") }] : [],
          ...c.switchOff ? [{ label: s("Switch off"), icon: /* @__PURE__ */ e.jsx(Je, {}), onSelect: () => u("off") }] : [],
          ...c.leave ? [{ label: s("Leave"), icon: /* @__PURE__ */ e.jsx(As, {}), onSelect: () => u("leave") }] : [],
          ...c.delete ? [{ label: s("Delete"), icon: /* @__PURE__ */ e.jsx(as, {}), destructive: !0, onSelect: () => u("delete") }] : []
        ],
        children: !a.active && /* @__PURE__ */ e.jsx(K, { ...a })
      }
    ),
    a.why && /* @__PURE__ */ e.jsxs(P, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        a.why,
        " ",
        s("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      c.switchOn && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", className: "saas:mt-3", onClick: () => y.router.post(`${h}/switch`, { on: !0 }, b), children: s("Switch on") })
    ] }),
    l && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s(":name offers you this workspace", { name: l.by }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: l.contents, day: I(l.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(t.Button, { onClick: () => u("take-over"), children: s("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(F, { message: j }),
    p.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: p.map((v) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: v.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: v.total === 0 ? s("Nothing here yet.") : Q(v) })
        ] }),
        v.list && v.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: v.list, children: s("Open") }) }),
        v.create && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(y.Link, { href: v.create, children: [
          /* @__PURE__ */ e.jsx(he, { "aria-hidden": "true" }),
          s("Add")
        ] }) })
      ] }, v.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(ja, { url: h, workspace: a.name, owner: r, people: i, invitations: o, may: c }),
    m === "rename" && /* @__PURE__ */ e.jsx(ba, { name: a.name, url: h, onClose: x }),
    m === "off" && /* @__PURE__ */ e.jsx(W, { title: s("Switch :name off?", { name: a.name }), action: s("Switch off"), onClose: x, send: (v) => y.router.post(`${h}/switch`, { on: !1 }, v), children: s("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    m === "leave" && /* @__PURE__ */ e.jsxs(W, { title: s("Leave :name?", { name: a.name }), action: s("Leave"), destructive: !0, onClose: x, send: (v) => y.router.post(`${h}/leave`, {}, v), children: [
      s("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      d.length > 0 && ` ${s("Open invitations you sent are withdrawn: :emails.", { emails: d.join(", ") })}`
    ] }),
    m === "take-over" && /* @__PURE__ */ e.jsx(W, { title: s("Take over :name?", { name: a.name }), action: s("Take it over"), onClose: x, send: (v) => y.router.post(`${h}/take-over`, {}, v), children: s("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    m === "delete" && /* @__PURE__ */ e.jsx(W, { title: s("Delete :name?", { name: a.name }), action: s("Delete"), destructive: !0, onClose: x, send: (v) => y.router.delete(h, v), children: s("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function ba({ name: a, url: n, onClose: r }) {
  const i = y.useForm({ name: a }), o = (d) => {
    d.preventDefault(), i.put(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (d) => d || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (d) => i.setData("name", d.target.value) }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: i.processing, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function wa({ query: a, payments: n }) {
  t.useBreadcrumbs([{ label: s("Payments") }]);
  const r = (i) => {
    const o = { ...a, ...i };
    y.router.get(N("saas/payments"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Payments") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Payments"), description: s("What customers paid. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: a.search, onSearch: (i) => r({ search: i }), placeholder: s("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: a.status ?? "all", onValueChange: (i) => r({ status: i === "all" ? null : i }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-60", "aria-label": s("Status"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: s("All payments") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "review", children: s("To review") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "pending", children: s("Not paid yet") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "paid", children: s("Paid") }),
          a.status === "back" && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "back", children: s("Went back at Midtrans") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "refunded", children: s("Refunded, all or a part") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "failed", children: s("Rejected, replaced or not paid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: n, empty: a.search || a.status ? s("No payment matches this.") : s("No payments yet."), columns: [
      {
        label: s("Invoice"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/payments/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(Ce, { customer: i.customer, link: !1 }) })
        ] })
      },
      { label: s("Description"), cell: re },
      { label: s("Amount"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: H(i.amount, i.currency) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: os(i.method) })
      ] }) },
      { label: s("Changed"), cell: (i) => I(i.day) },
      { label: s("Status"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(Ne, { method: i.method, status: i.status }),
        i.refunded > 0 && i.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: s("Refunded: :amount", { amount: H(i.refunded, i.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function Ca({ payment: a, customer: n, plan: r, labels: i, amounts: o, onClose: d }) {
  const l = N(`saas/payments/${a.id}/refund`), p = a.status === "review", c = y.useForm({ amount: String(a.left), end: "", reason: "" }), { data: m } = c, u = c.errors, j = { amount: L(m.amount), ...a.has && m.end && { end: m.end === "yes" } }, f = Z(`${l}/impact`, { end: j.end === !0 }, c.errors), h = (x) => {
    x.preventDefault(), c.transform(({ reason: b }) => ({ ...j, refunded: a.refunded, reason: b, confirmed: f })), c.post(l, { preserveScroll: !0, onSuccess: d });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (x) => x || d(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("Money back to :customer", { customer: n }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a.method === "midtrans" ? s("Give the money back in Midtrans first. Here you only note that it went back, and the customer gets a mail.") : s("Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: h, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(
        S,
        {
          id: "amount",
          label: s("How much went back"),
          error: u.amount,
          help: p ? s("All of it, as nobody approved this payment. They get nothing for it.") : s(":amount at most.", { amount: H(a.left, a.currency) }),
          children: /* @__PURE__ */ e.jsx(
            t.Input,
            {
              id: "amount",
              type: "number",
              min: 1,
              max: a.left,
              step: 1,
              inputMode: "numeric",
              required: !0,
              readOnly: p,
              value: m.amount,
              "aria-invalid": u.amount !== void 0,
              onChange: (x) => c.setData("amount", x.target.value)
            }
          )
        }
      ),
      a.has && /* @__PURE__ */ e.jsx(
        S,
        {
          id: "end",
          label: s("What happens with the plan"),
          error: u.end,
          help: a.has === "next" ? s("This paid for the period after the one they have.") : a.has === "credit" ? s("They bought the plan they have now with credit from this payment.") : s("They have :plan now with this payment.", { plan: r }),
          children: /* @__PURE__ */ e.jsx(J, { id: "end", value: m.end, empty: s("Choose"), onChange: (x) => c.setData("end", x), options: a.has === "next" ? [["no", s("They keep the next period")], ["yes", s("The next period doesn't come, and the plan is cancelled")]] : [["no", s("They keep the plan")], ["yes", s("The plan ends now")]] })
        }
      ),
      (a.has === "now" || a.has === "credit") && m.end === "yes" && /* @__PURE__ */ e.jsx(we, { impact: f, labels: i, amounts: o }),
      /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (x) => c.setData("reason", x), error: u.reason }),
      /* @__PURE__ */ e.jsx(F, { message: u.confirmed ?? u.refunded }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: d, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing || f === null || a.has !== null && m.end === "", children: s("Save") })
      ] })
    ] })
  ] }) });
}
function Na({ payment: a, invoice: n, shorter: r, customer: i, has: o, labels: d, amounts: l, may: p }) {
  t.useBreadcrumbs([{ label: s("Payments"), href: N("saas/payments") }, { label: a.invoice }]);
  const [c, m] = D.useState(null), [u, j] = D.useState(!1), [f, h] = D.useState(""), x = N(`saas/payments/${a.id}`), b = H(a.amount, a.currency), v = a.status === "review", w = a.midtrans, g = v && p.review && (w === null || w.replaces || w.came && !w.wentBack && w.ownMode && n.status === "open"), k = v && p.review && (w === null || w.stuck), B = a.left > 0 && p.refund;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a.invoice }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Payment of :number", { number: a.invoice }), description: re(a), actions: p.invoices && /* @__PURE__ */ e.jsx(ue, { href: N(`saas/invoices/${n.id}/print`), number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s(v && !w ? "Is the money there?" : "Payment") }),
          v && !w && /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("Look in your bank for this amount. A proof alone shows no money.") }),
          v && w?.came && !w.wentBack && /* @__PURE__ */ e.jsx(t.CardDescription, { children: w.replaces ? s("This invoice was paid twice, and the first payment went back. Approve this one in its place, or give it back.") : n.status === "open" && w.ownMode ? s("The money is at Midtrans, and it could not be settled by itself. Approve it, or give it back.") : s("The money is at Midtrans, and this invoice can't be paid any more. Give it back.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(ke, { facts: [
            [s("Status"), /* @__PURE__ */ e.jsx(Ne, { method: a.method, status: a.status })],
            [s("Amount"), b],
            ...a.refunded > 0 ? [[s("Refunded"), H(a.refunded, a.currency)]] : [],
            ...a.account ? [[s("To the account"), `${a.account.bank} ${a.account.number}, ${a.account.holder}`]] : [],
            [s("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              p.customers ? /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/customers/${i.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: i.name }) : i.name,
              " (",
              i.email,
              ")"
            ] })],
            [s("Name on the invoice"), a.customer],
            [s("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              p.invoices ? /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/invoices/${n.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: n.number }) : n.number,
              /* @__PURE__ */ e.jsx(ne, { state: n.state })
            ] })],
            ...n.end ? [[s("Paid until"), I(n.end)]] : []
          ] }),
          a.message && /* @__PURE__ */ e.jsx(S, { id: "said", label: s("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: a.message }) }),
          v && o && !w?.replaces && /* @__PURE__ */ e.jsx(P, { children: o.status === "grace" ? o.held ? s("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: o.name }) : s("The period of :plan is over, and they keep it until :day. The new period follows on that one.", { plan: o.name, day: I(o.end ?? "") }) : n.renews ? s("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: o.name, day: I(o.end ?? "") }) : o.end ? s("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: o.name, day: I(o.end) }) : s("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: o.name }) })
        ] }),
        r > 0 && /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: s("The new period is :count days shorter, as they kept their plan for that long after the last one ended.", { count: r }) }) }),
        (g || k || B) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          g && /* @__PURE__ */ e.jsx(t.Button, { onClick: () => m("approve"), children: s("Approve") }),
          k && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => m("reject"), children: s("Reject") }),
          B && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => j(!0), children: s("Money went back") })
        ] })
      ] }),
      w ? /* @__PURE__ */ e.jsx(ka, { payment: a, online: w, waits: v }) : /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Proof") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { children: [
          a.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${x}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${x}/proof`, alt: s("The proof of :customer", { customer: i.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          a.proof === "pdf" && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${x}/proof`, children: s("Download the PDF") }) }),
          a.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a.status === "pending" ? s("The customer has not sent one yet.") : s("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    u && /* @__PURE__ */ e.jsx(Ca, { payment: a, customer: i.name, plan: a.plan, labels: d, amounts: l, onClose: () => j(!1) }),
    c && /* @__PURE__ */ e.jsx(
      W,
      {
        title: c === "approve" ? s("Approve :amount?", { amount: b }) : s("Reject this payment?"),
        action: s(c === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: c === "reject",
        onClose: () => m(null),
        more: /* @__PURE__ */ e.jsx(S, { id: "note", label: s(c === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: s("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "note", rows: 3, maxLength: 500, value: f, onChange: ($) => h($.target.value) }) }),
        send: ($) => y.router.post(`${x}/${c}`, { note: f }, $),
        children: c === "approve" && w?.replaces ? s("This payment takes the place of the one that went back. The plan of :customer stays as it is.", { customer: i.name }) : c === "approve" ? s(":customer gets :plan. This can't be undone here.", { customer: i.name, plan: a.plan }) : w ? s("Only when you are sure that nothing was paid. :customer can pay in another way then.", { customer: i.name }) : s(":customer can send another proof. This one is deleted.", { customer: i.name })
      }
    )
  ] });
}
function ka({ payment: a, online: n, waits: r }) {
  const i = n.amount && (Number(n.amount) !== a.amount || n.currency !== a.currency) ? H(Number(n.amount), n.currency ?? a.currency) : null, o = n.unrecorded || r && n.back !== 0;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: "Midtrans" }) }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
      n.sandbox && /* @__PURE__ */ e.jsx(P, { children: s("This is a test in the sandbox of Midtrans: there is no real money.") }),
      n.stuck && /* @__PURE__ */ e.jsx(P, { children: s("Midtrans can't say what became of this payment. Look for the order there. If nothing was paid, reject it here.") }),
      r && !n.came && !n.stuck && /* @__PURE__ */ e.jsx(P, { children: s("Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.") }),
      n.came && i && /* @__PURE__ */ e.jsx(P, { children: s("Another amount came than the invoice asks: :amount.", { amount: i }) }),
      o && /* @__PURE__ */ e.jsxs(P, { children: [
        n.back === null ? s('Midtrans says that a part of this money went back. Look there how much, and note it here with "Money went back".') : s('Midtrans says that :amount of this money went back. Note it here with "Money went back".', { amount: H(n.back, a.currency) }),
        n.unrecorded && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " ",
          s("Until then they get no credit for it.")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ke, { facts: [
        [s("Status at Midtrans"), n.status ?? s("No way to pay chosen yet")],
        ...n.type ? [[s("Way to pay"), n.type.replaceAll("_", " ")]] : [],
        [s("Order at Midtrans"), n.order],
        ...n.transaction ? [[s("Transaction"), n.transaction]] : []
      ] })
    ] })
  ] });
}
function Sa({ url: a, version: n, plan: r, renews: i, has: o, lost: d, products: l, may: p, labels: c, features: m, amounts: u, invoice: j, billTo: f, contact: h, impersonating: x }) {
  t.useBreadcrumbs([{ label: s("Plan") }]);
  const [b, v] = D.useState(null), w = l.some(({ prices: k }) => k.some(({ price: B }) => B > 0)) && !j?.waits && (!i || r?.then === "never"), g = r !== null && Object.keys(d).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Plan") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Your plan"), description: s("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    x && /* @__PURE__ */ e.jsx(P, { children: s("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    j && /* @__PURE__ */ e.jsx(cs, { invoice: j }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? s("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: s("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: s("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r === null ? s("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(hs, { plan: r, renews: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(xs, { items: o }),
        g && /* @__PURE__ */ e.jsx(ps, { lost: d, labels: c, features: m, amounts: u, when: "end" })
      ] }),
      !x && (p.keep || p.cancel) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:gap-2", children: [
        p.keep && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => v({ what: "keep" }), children: r?.cancelled ? s("Don't cancel") : s("Undo the change") }),
        p.cancel && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => v({ what: "cancel" }), children: s("Cancel plan") })
      ] })
    ] }),
    p.details && f && /* @__PURE__ */ e.jsx($a, { url: a, billTo: f, readOnly: x }),
    l.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: s("All plans") }),
        w && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(Ta, { contact: h }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: l.map((k) => /* @__PURE__ */ e.jsx(Da, { product: k, mine: r?.product === k.id, readOnly: x, onChoose: (B, $) => v({ what: B, product: k, interval: $ }) }, k.id)) })
    ] }),
    b && /* @__PURE__ */ e.jsx(Ia, { choice: b, url: a, version: n, plan: r, labels: c, features: m, amounts: u, billTo: f, renews: i, open: j?.number, onClose: () => v(null) })
  ] });
}
function xs({ items: a }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: a.map(({ label: n, feature: r, value: i, monthly: o }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? X(i === 1) : E(i, o) })
  ] }, n)) });
}
function Ta({ contact: a }) {
  return a === null ? s("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s("To get a plan that has a price, contact us:"),
    " ",
    a.url ? /* @__PURE__ */ e.jsx("a", { href: a.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: a.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: a.text })
  ] });
}
const ce = (a, n, r) => a === 0 ? s("Free") : n === "year" ? s(":price a year", { price: H(a, r) }) : s(":price a month", { price: H(a, r) });
function Da({ product: a, mine: n, readOnly: r, onChoose: i }) {
  const { options: o, prices: d, currency: l } = a, p = (c, m) => {
    const u = c === "trial" ? s("Try it for :count days", { count: a.trialDays }) : s(c === "start" ? "Take this plan" : c === "buy" ? "Buy" : "Take it after this period");
    return (c === "buy" || c === "next") && new Set(d.map((j) => ce(j.price, j.interval, l))).size > 1 ? `${u} (${s(m === "year" ? "By the year" : "By the month")})` : u;
  };
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: a.name }),
        n && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: s("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(d.map(({ price: c, interval: m }) => ce(c, m, l)))].map((c) => /* @__PURE__ */ e.jsx("p", { children: c }, c)) }),
      d.some(({ price: c, credit: m, total: u }) => u > c - m) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Tax comes on top.") }),
      a.description && /* @__PURE__ */ e.jsx(t.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: a.description })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(xs, { items: a.includes }) }),
    !r && o.length > 0 && /* @__PURE__ */ e.jsx(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: o.map(({ what: c, interval: m }) => /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: c === "next" || c === "trial" && o.some((u) => u.what === "buy") ? "outline" : "default", "aria-label": `${a.name}: ${p(c, m)}`, onClick: () => i(c, m), children: p(c, m) }, c + m)) })
  ] });
}
function ps({ lost: a, labels: n, features: r, amounts: i, when: o }) {
  const d = o !== "now", l = Object.entries(a).filter(([u]) => !i.includes(u)), p = is(a, n, i), c = l.map(([u, j]) => r.includes(u) ? n[u] : s(":things: :count", { things: n[u]?.toLowerCase() ?? u, count: A(j) })).join(", "), m = l.some(([u]) => !r.includes(u));
  return /* @__PURE__ */ e.jsxs(P, { children: [
    l.length > 0 && /* @__PURE__ */ e.jsxs("p", { children: [
      d ? s("As things are now, this goes out of use then: :things.", { things: c }) : s("This goes out of use: :things.", { things: c }),
      " ",
      s("Nothing is deleted.")
    ] }),
    p !== null && /* @__PURE__ */ e.jsx("p", { children: d ? s("As things are now, you have less per month then: :things.", { things: p }) : s("You have less per month: :things.", { things: p }) }),
    m && /* @__PURE__ */ e.jsx("p", { children: s(o === "end" ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function Ia({ choice: { what: a, product: n, interval: r }, url: i, version: o, plan: d, labels: l, features: p, amounts: c, billTo: m, renews: u, open: j, onClose: f }) {
  const [h, x] = D.useState(m ?? { name: "", address: "", taxNumber: "" }), [b, v] = D.useState({}), w = { product: n?.id, interval: r }, g = Z(`${i}/${a}/impact`, w, b), k = n?.name ?? d?.name ?? "", B = d?.end ? I(d.end) : "", $ = n?.prices.find((_) => _.interval === r), O = j ? s("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: j }) : "", C = {
    trial: { title: s("Try :plan?", { plan: k }), action: s("Start the trial"), text: [s("You get it now, for :count days. It costs nothing and stops by itself.", { count: n?.trialDays ?? 0 }), s("You can try one plan, once.")] },
    start: { title: s("Take :plan?", { plan: k }), action: s("Take this plan"), text: [s("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: s("Buy :plan?", { plan: k }),
      action: s("Make the invoice"),
      text: [
        $ ? s("You get an invoice of :total, for :period.", { total: H($.total, n?.currency ?? ""), period: s(r === "year" ? "a year" : "a month") }) : "",
        $ && $.credit > 0 ? s("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: H($.price, n?.currency ?? ""), credit: H($.credit, n?.currency ?? "") }) : "",
        d?.status === "grace" ? s("It follows on your period that ended on :day, so that is the day it counts from.", { day: B }) : s(d === null ? "The plan starts when we have your payment." : "The plan starts when we have your payment, in place of what you have."),
        d?.status === "trialing" ? s("Days of your trial that are left by then are not kept.") : "",
        $ && $.shorter > 0 ? s("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: $.shorter }) : "",
        O
      ]
    },
    next: { title: s("Take :plan after this period?", { plan: k }), action: s("Take it after this period"), text: [s("You keep what you have until :day. Then you get :plan.", { day: B, plan: k }), $ && $.price > 0 ? u ? s("It costs :price. You get an invoice before that day.", { price: ce($.price, $.interval, n?.currency ?? "") }) : s("It costs :price. Ask us before that day how to pay for it.", { price: ce($.price, $.interval, n?.currency ?? "") }) : s("It costs nothing."), O, s("You can undo this until then.")] },
    cancel: { title: s("Cancel :plan?", { plan: k }), action: s("Cancel plan"), text: [s("You keep it until :day.", { day: d?.paidUntil ? I(d.paidUntil) : B }), de(), j ? s("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: j }) : "", s("You can undo this until then.")] },
    keep: { title: s("Keep :plan?", { plan: k }), action: s("Yes, undo it"), text: [s("What you chose for after this period is undone.")] }
  }[a];
  return /* @__PURE__ */ e.jsx(
    W,
    {
      title: C.title,
      action: C.action,
      back: s("Back"),
      destructive: a === "cancel",
      ready: g !== null,
      onClose: f,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        g !== null && Object.keys(g).length > 0 && /* @__PURE__ */ e.jsx(ps, { lost: g, labels: l, features: p, amounts: c, when: a === "buy" ? "paid" : a === "next" || a === "cancel" ? "end" : "now" }),
        a === "buy" && /* @__PURE__ */ e.jsx(fs, { to: h, onChange: x })
      ] }),
      send: (_) => y.router.post(`${i}/${a}`, { ...w, version: o, confirmed: g, ...a === "buy" && h }, { ..._, onError: (T) => {
        v(T), _.onError(T);
      } }),
      children: C.text.filter(Boolean).join(" ")
    }
  );
}
function $a({ url: a, billTo: n, readOnly: r }) {
  const [i, o] = D.useState(null), d = [[s("Name on the invoice"), n.name], [s("Address"), n.address], [s("Tax number"), n.taxNumber]].filter(([, l]) => l);
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Invoice details") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("For your next invoices. An invoice you already have stays as it is.") })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: d.map(([l, p]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: l }),
      /* @__PURE__ */ e.jsx("dd", { className: "saas:whitespace-pre-line saas:font-medium saas:[overflow-wrap:anywhere]", children: p })
    ] }, l)) }) }),
    !r && /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => o(n), children: s("Edit") }) }),
    i && /* @__PURE__ */ e.jsx(W, { title: s("Invoice details"), action: s("Save"), onClose: () => o(null), more: /* @__PURE__ */ e.jsx(fs, { to: i, onChange: o }), send: (l) => y.router.put(`${a}/details`, { ...i }, l), children: s("For your next invoices. An invoice you already have stays as it is.") })
  ] });
}
function fs({ to: a, onChange: n }) {
  const r = (i) => ({ id: i, value: a[i], onChange: (o) => n({ ...a, [i]: o.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name on the invoice"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(S, { id: "address", label: s("Address (optional)"), children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(S, { id: "taxNumber", label: s("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function Pa(a) {
  return /* @__PURE__ */ e.jsx(Ba, { ...a }, a.version);
}
function Ba({ version: a, plans: n, trials: r, graceDays: i, renewalDays: o, reminderDays: d, people: l, settingsNav: p }) {
  t.useBreadcrumbs([{ label: s("Settings"), href: N("settings") }, { label: s("Plan rules") }]);
  const c = y.useForm({ plans: n, trials: r, graceDays: String(i), renewalDays: String(o), reminderDays: String(d), reason: "" }), { data: m } = c, u = c.errors, j = () => {
    c.transform((h) => ({ ...h, version: a, graceDays: L(h.graceDays), renewalDays: L(h.renewalDays), reminderDays: L(h.reminderDays) })), c.put(N("settings/plans"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(c.isDirty, j);
  const f = (h, x, b) => ({
    id: h,
    type: "number",
    min: x,
    max: b,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: m[h],
    "aria-invalid": u[h] !== void 0,
    onChange: (v) => c.setData(h, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: p, current: "plans", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
      h.preventDefault(), j();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Plan rules"), description: s("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            G,
            {
              id: "plans",
              label: s("Plans"),
              help: s("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: m.plans,
              onChange: (h) => c.setData("plans", h)
            }
          ),
          /* @__PURE__ */ e.jsx(F, { message: u.plans }),
          n && !m.plans && /* @__PURE__ */ e.jsxs(P, { children: [
            l.all === 1 ? s("1 person has a plan now, and keeps what it gives.") : s(":count people have a plan now, and keep what it gives.", { count: l.all }),
            " ",
            s("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !n && m.plans && l.all > 0 && /* @__PURE__ */ e.jsxs(P, { children: [
            l.all === 1 ? s("1 person has a plan now, and sees it from then on.") : s(":count people have a plan now, and see it from then on.", { count: l.all }),
            " ",
            l.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              l.over === 1 ? s("For 1 of them the end has passed.") : s("For :count of them the end has passed.", { count: l.over }),
              " ",
              s("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(G, { id: "trials", label: s("Trials"), help: s("On: a customer can try one plan that has days of trial, once per account."), checked: m.trials, onChange: (h) => c.setData("trials", h) }),
          r && !m.trials && l.trialing > 0 && /* @__PURE__ */ e.jsx(P, { children: l.trialing === 1 ? s("1 person is on trial now, and finishes it.") : s(":count people are on trial now, and finish it.", { count: l.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(S, { id: "renewalDays", label: s("Send the invoice, days before the end"), error: u.renewalDays, help: s("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(t.Input, { ...f("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(S, { id: "reminderDays", label: s("Send a reminder, days before the end"), error: u.reminderDays, help: s("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(t.Input, { ...f("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("After a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(S, { id: "graceDays", label: s("Days of grace"), error: u.graceDays, help: s("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(t.Input, { ...f("graceDays", 0, 365) }) }),
          L(m.graceDays) !== i && l.grace > 0 && /* @__PURE__ */ e.jsxs(P, { children: [
            l.grace === 1 ? s("1 person is in grace now. Their end date stays as it is.") : s(":count people are in grace now. Their end dates stay as they are.", { count: l.grace }),
            " ",
            s("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (h) => c.setData("reason", h), error: u.reason }),
        /* @__PURE__ */ e.jsx(F, { message: u.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
const U = (a) => a.trim() === "" ? null : L(a) ?? a;
function Ha(a) {
  return /* @__PURE__ */ e.jsx(Fa, { ...a }, a.product.version);
}
function Fa({ id: a, product: n, customers: r, renewing: i, list: o }) {
  const d = a === null ? s("New plan") : n.name;
  t.useBreadcrumbs([o ? { label: s("Plans"), href: N("saas/products") } : { label: s("Plans") }, { label: d }]);
  const l = y.useForm({
    name: n.name,
    description: n.description,
    active: n.active,
    monthly: n.monthly === null ? "" : String(n.monthly),
    yearly: n.yearly === null ? "" : String(n.yearly),
    trial: String(n.trial),
    includes: Object.fromEntries(n.includes.map(({ key: g, to: k, value: B }) => [g, { to: k, value: B === null ? "" : String(B) }]))
  }), { data: p } = l, c = l.errors, [m, u] = D.useState(!1), j = (g) => U(p[g]) === 0 && p.active && !(a !== null && n.active && n[g] === 0), f = ["monthly", "yearly"].filter((g) => typeof U(p[g]) == "number" && (j(g) || i[g] > 0 && U(p[g]) !== n[g])), h = (g) => {
    l.transform((k) => ({
      ...k,
      version: n.version,
      monthly: U(k.monthly),
      yearly: U(k.yearly),
      trial: L(k.trial),
      includes: Object.fromEntries(Object.entries(k.includes).map(([B, { to: $, value: O }]) => [B, { to: $, value: L(O) }]))
    })), a === null ? l.post(N("saas/products"), g) : l.put(N(`saas/products/${a}`), g);
  }, x = () => f.length > 0 ? u(!0) : h(), b = (g) => typeof g != "number" ? s("Not offered") : g === 0 ? s("Free") : H(g, n.currency), v = (g) => {
    const k = U(p[g]);
    return typeof k == "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium saas:text-foreground", children: k === 0 ? s("Free") : g === "monthly" ? s(":price a month", { price: H(k, n.currency) }) : s(":price a year", { price: H(k, n.currency) }) });
  };
  t.useUnsavedChanges(l.isDirty, x);
  const w = (g, k) => l.setData("includes", { ...p.includes, [g]: { to: "default", value: "", ...p.includes[g], ...k } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (g) => {
    g.preventDefault(), x();
  }, children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: d }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: d, back: o ? { href: N("saas/products"), label: s("Back to plans") } : void 0 }),
    a !== null && /* @__PURE__ */ e.jsxs(P, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        r === 1 ? s("1 customer has this plan now.") : s(":count customers have this plan now.", { count: r }),
        " ",
        s("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: s("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Plan") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name"), error: c.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 100, value: p.name, "aria-invalid": c.name !== void 0, onChange: (g) => l.setData("name", g.target.value) }) }),
        /* @__PURE__ */ e.jsx(S, { id: "description", label: s("Description"), error: c.description, children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: p.description, "aria-invalid": c.description !== void 0, onChange: (g) => l.setData("description", g.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((g) => /* @__PURE__ */ e.jsx(
          S,
          {
            id: g,
            label: g === "monthly" ? s("Price a month (:currency)", { currency: n.currency }) : s("Price a year (:currency)", { currency: n.currency }),
            error: c[g],
            help: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              v(g),
              s("Empty: not offered. 0: free, and customers can take it themselves.")
            ] }),
            children: /* @__PURE__ */ e.jsx(t.Input, { id: g, type: "number", min: 0, step: 1, inputMode: "numeric", value: p[g], "aria-invalid": c[g] !== void 0, onChange: (k) => l.setData(g, k.target.value) })
          },
          g
        )) }),
        /* @__PURE__ */ e.jsx(S, { id: "trial", label: s("Days of trial"), error: c.trial, help: s("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: p.trial, "aria-invalid": c.trial !== void 0, onChange: (g) => l.setData("trial", g.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(t.Switch, { id: "active", checked: p.active, onCheckedChange: (g) => l.setData("active", g) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "active", className: "saas:font-normal", children: s("Sold") }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: s("Off: nobody gets it any more. Who has it keeps it, also for the next periods.") })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("What it includes") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("For all the workspaces a customer owns. A limit set on a customer's own page comes before the one here.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.includes.map(({ key: g, label: k, feature: B, everyone: $, monthly: O }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `include-${g}`, children: k }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(t.Select, { value: p.includes[g]?.to, onValueChange: (C) => w(g, { to: C }), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `include-${g}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: s("Same as everyone (:default)", { default: B ? X($ === 1) : E($, O) }) }),
              B ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: s("On") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: s("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: s("A number") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: s("Unlimited") })
              ] })
            ] })
          ] }),
          p.includes[g]?.to === "number" && /* @__PURE__ */ e.jsx(
            t.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": s("How many :things", { things: k }),
              value: p.includes[g]?.value ?? "",
              "aria-invalid": c[`includes.${g}.value`] !== void 0,
              onChange: (C) => w(g, { value: C.target.value })
            }
          ),
          O && p.includes[g]?.to === "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:self-center saas:text-sm saas:text-muted-foreground", children: s("per month") })
        ] }),
        /* @__PURE__ */ e.jsx(F, { message: c[`includes.${g}.to`] ?? c[`includes.${g}.value`] })
      ] }, g)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(F, { message: c.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing, children: s("Save") }) })
    ] }),
    m && /* @__PURE__ */ e.jsx(W, { title: s("Save the new price?"), action: s("Save"), onClose: () => u(!1), send: h, children: f.map((g) => /* @__PURE__ */ e.jsxs("span", { className: "saas:mb-3 saas:block saas:last:mb-0", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "saas:block saas:font-medium saas:text-foreground", children: [
        me(g === "monthly" ? "month" : "year"),
        ": ",
        b(n[g]),
        " → ",
        b(U(p[g]))
      ] }),
      i[g] > 0 && /* @__PURE__ */ e.jsx("span", { className: "saas:block", children: U(p[g]) === 0 ? s("Customers it concerns: :count. Their next period begins by itself, for free.", { count: i[g] }) : s("Customers it concerns: :count, from their next invoice on. An invoice that is there already keeps its price.", { count: i[g] }) }),
      j(g) && /* @__PURE__ */ e.jsx("span", { className: "saas:block", children: s("Customers can take this plan themselves then, without paying.") })
    ] }, g)) })
  ] });
}
function Ma({ monthly: a, yearly: n, currency: r, trial: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a !== null && /* @__PURE__ */ e.jsx("div", { children: s(":price a month", { price: H(a, r) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { children: s(":price a year", { price: H(n, r) }) }),
    a === null && n === null && s("No price"),
    i > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: s(":count days of trial", { count: i }) })
  ] });
}
function Wa({ products: a, may: n }) {
  t.useBreadcrumbs([{ label: s("Plans") }]);
  const [r, i] = D.useState(null), [o, d] = D.useState(!1), l = (c, m) => {
    const u = a.map((j) => j.id);
    u.splice(m, 0, ...u.splice(c, 1)), y.router.put(N("saas/products/order"), { ids: u }, { preserveScroll: !0, onStart: () => d(!0), onFinish: () => d(!1) });
  }, p = /* @__PURE__ */ e.jsx(t.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(y.Link, { href: N("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(he, {}),
    s("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Plans") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Plans"), description: s("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: n.create ? p : void 0 }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: { rows: a, total: a.length, page: 1, pages: 1, previous: null, next: null }, empty: s("No plans yet."), columns: [
      {
        label: s("Plan"),
        cell: (c) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.update ? /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/products/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.name }),
          !c.active && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", className: "saas:ml-2", children: s("No longer sold") }),
          c.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: c.description })
        ] })
      },
      { label: s("Price"), cell: (c) => /* @__PURE__ */ e.jsx(Ma, { ...c }) },
      { label: s("Includes"), cell: (c) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: je(c.includes) }) },
      { label: s("Customers"), cell: (c) => c.customers },
      ...n.update || n.delete ? [{
        label: s("Order and delete"),
        action: !0,
        cell: (c) => {
          const m = a.indexOf(c);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            n.delete && !c.used && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Delete :name", { name: c.name }), onClick: () => i(c), children: /* @__PURE__ */ e.jsx(as, {}) }),
            n.update && a.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: o || m === 0, "aria-label": s("Move :name up", { name: c.name }), onClick: () => l(m, m - 1), children: /* @__PURE__ */ e.jsx(Ps, {}) }),
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: o || m === a.length - 1, "aria-label": s("Move :name down", { name: c.name }), onClick: () => l(m, m + 1), children: /* @__PURE__ */ e.jsx(Is, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    r && /* @__PURE__ */ e.jsx(
      W,
      {
        title: s("Delete :name?", { name: r.name }),
        action: s("Delete"),
        destructive: !0,
        onClose: () => i(null),
        send: (c) => y.router.delete(N(`saas/products/${r.id}`), c),
        children: s("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function Aa({ usage: a, amounts: n, plans: r }) {
  return t.useBreadcrumbs([{ label: s("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Usage") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Usage"), description: s("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: [
      a.map(({ key: i, ...o }) => /* @__PURE__ */ e.jsx(Oa, { plans: r, ...o }, i)),
      n.map(({ key: i, ...o }) => /* @__PURE__ */ e.jsx(La, { ...o }, i))
    ] }),
    a.filter(({ waiting: i }) => i.total > 0).map(({ key: i, label: o, waiting: d }) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Not in use: :things", { things: o }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: s("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(z, { list: d, empty: null, columns: [
        { label: s("Name"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.title }) },
        { label: s("What you can do"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: l.why }) }
      ] })
    ] }, i))
  ] });
}
function Oa({ label: a, limit: n, total: r, inUse: i, plans: o }) {
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a }),
      r !== i && /* @__PURE__ */ e.jsx(t.CardDescription, { children: s(":used in use, :waiting not in use", { used: A(i), waiting: A(r - i) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx(js, { used: r, limit: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n === null ? s("No limit") : r < n ? s("Room for :count more", { count: A(n - r) }) : r > n ? s("More than your limit. The newest are not in use.") : o === null ? s("No room for more. Delete one you do not need, or ask us for more room.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        s("No room for more. Delete one you do not need, or upgrade your plan."),
        " ",
        /* @__PURE__ */ e.jsx(y.Link, { href: o, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4", children: s("See the plans") })
      ] }) })
    ] })
  ] });
}
function La({ label: a, limit: n, used: r, again: i }) {
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a }),
      n !== 0 && /* @__PURE__ */ e.jsx(t.CardDescription, { children: E(n, !0) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      n !== 0 && /* @__PURE__ */ e.jsx(js, { used: r, limit: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n === null ? s("Used this month") : n === 0 ? s("What you have now does not include this.") : r < n ? s(":count left this month. It starts again on :day.", { count: A(n - r), day: I(i) }) : s("Used up for this month. It starts again on :day.", { day: I(i) }) })
    ] })
  ] });
}
function js({ used: a, limit: n }) {
  const r = n === null ? 0 : n === 0 ? 100 : Math.min(100, a / n * 100);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? A(a) : s(":used of :limit", { used: A(a), limit: A(n) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${a >= n ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${r}%` } }) })
  ] });
}
function za({ query: a, entities: n, workspaces: r }) {
  t.useBreadcrumbs([{ label: s("Workspaces") }]);
  const i = (o) => {
    const d = { ...a, ...o };
    y.router.get(N("saas/workspaces"), { ...d.search && { search: d.search }, ...d.state && { state: d.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s("Workspaces"), description: s("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: a.search, onSearch: (o) => i({ search: o }), placeholder: s("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: a.state ?? "all", onValueChange: (o) => i({ state: o === "all" ? null : o }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": s("State"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: s("All workspaces") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: s("In use") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: s("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(z, { list: r, empty: a.search || a.state ? s("No workspace matches this.") : s("No workspaces yet. Customers make them."), columns: [
      { label: s("Workspace"), cell: (o) => /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/workspaces/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }) },
      { label: s("Owner"), cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        o.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: o.owner.email !== o.owner.name && o.owner.email })
      ] }) },
      { label: s("People"), cell: (o) => o.people },
      ...n.map((o) => ({ label: o.label, cell: (d) => Q(d.usage[o.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("State"), cell: (o) => /* @__PURE__ */ e.jsx(K, { ...o }) }
    ] }) })
  ] });
}
function Ea({ workspace: a, people: n, entities: r, may: i, self: o }) {
  t.useBreadcrumbs([{ label: s("Workspaces"), href: N("saas/workspaces") }, { label: a.name }]);
  const [d, l] = D.useState(null), [p, c] = D.useState(!1), m = N(`saas/workspaces/${a.id}`), u = i.switch && !o;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: a.name,
        back: { href: N("saas/workspaces"), label: s("Back to workspaces") },
        menu: [
          ...u ? [{
            label: a.staff ? s("Switch on again") : s("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Je, {}),
            destructive: !a.staff,
            onSelect: () => l({ url: `${m}/switch`, name: a.name, on: a.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: s("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx($s, {}), onSelect: () => c(!0) }] : [],
          ...i.log ? [{ label: s("What staff changed"), href: N(`activity?type=workspace&subject=${a.id}`), icon: /* @__PURE__ */ e.jsx(es, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(K, { ...a })
      }
    ),
    o && i.switch && /* @__PURE__ */ e.jsx(P, { children: s("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Owner") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(y.Link, { href: N(`saas/customers/${a.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: a.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: a.owner.name }),
        a.owner.email !== a.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a.owner.email })
      ] })
    ] }),
    r.map((j) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: j.label }) }),
      /* @__PURE__ */ e.jsx(z, { list: j, empty: s("Nothing here yet."), columns: [
        { label: s("Name"), cell: (f) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: f.title }) },
        { label: s("State"), cell: (f) => /* @__PURE__ */ e.jsx(K, { ...f }) },
        ...u ? [{
          label: s("Actions"),
          action: !0,
          cell: (f) => /* @__PURE__ */ e.jsx(
            t.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": f.staff ? s("Switch :name on again", { name: f.title }) : s("Switch :name off", { name: f.title }),
              onClick: () => l({ url: `${m}/${j.key}/${f.id}/switch`, name: f.title, on: f.staff, whole: !1 }),
              children: f.staff ? s("Switch on again") : s("Switch off")
            }
          )
        }] : []
      ] })
    ] }, j.key)),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: s("Other people") }) }),
      /* @__PURE__ */ e.jsx(z, { list: n, empty: s("Only the owner is in this workspace."), columns: [
        { label: s("Person"), cell: (j) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: j.name }),
          j.email !== j.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: j.email })
        ] }) },
        { label: s("Role"), cell: (j) => j.invited ? s(":role, invited", { role: R(j.role) }) : R(j.role) }
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsx(Ra, { switching: d, onClose: () => l(null) }),
    p && /* @__PURE__ */ e.jsx(Ya, { workspace: a, url: `${m}/transfer`, labels: Object.fromEntries(r.map((j) => [j.key, j.label])), onClose: () => c(!1) })
  ] });
}
function Ra({ switching: { url: a, name: n, on: r, whole: i }, onClose: o }) {
  const d = y.useForm({ on: r, reason: "" }), l = (p) => {
    p.preventDefault(), d.post(a, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (p) => p || o(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: r ? s("Switch :name on again?", { name: n }) : s("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        s(r ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && s("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(Y, { value: d.data.reason, onChange: (p) => d.setData("reason", p), error: d.errors.reason }),
      /* @__PURE__ */ e.jsx(F, { message: d.errors.on }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: o, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: d.processing, children: s(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Ya({ workspace: a, url: n, labels: r, onClose: i }) {
  const o = y.useForm({ email: "", reason: "" }), d = o.errors, l = Z(`${n}/impact`, { email: o.data.email }, o.errors), p = Object.entries(l ?? {}), c = (m) => {
    m.preventDefault(), o.transform((u) => ({ ...u, confirmed: l })), o.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (m) => m || i(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s("Transfer :name", { name: a.name }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        s("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: a.owner.name }),
        " ",
        s("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "email", label: s("Email address of the new owner"), error: d.email, help: s("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, value: o.data.email, "aria-invalid": d.email !== void 0, onChange: (m) => o.setData("email", m.target.value) }) }),
      p.length > 0 && /* @__PURE__ */ e.jsx(P, { children: s("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: p.map(([m, u]) => `${r[m] ?? s("Workspaces")}: ${u}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(Y, { value: o.data.reason, onChange: (m) => o.setData("reason", m), error: d.reason }),
      /* @__PURE__ */ e.jsx(F, { message: d.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing || l === null, children: s("Transfer") })
      ] })
    ] })
  ] }) });
}
gs({
  pages: {
    "Saas/Customers/Index": Xs,
    "Saas/Customers/Show": ta,
    "Saas/Products/Index": Wa,
    "Saas/Products/Edit": Ha,
    "Saas/Workspaces/Index": za,
    "Saas/Workspaces/Show": Ea,
    "Saas/Invoices/Index": la,
    "Saas/Invoices/Show": da,
    "Saas/Payments/Index": wa,
    "Saas/Payments/Show": Na,
    "Saas/Access": Us,
    "Saas/PlanRules": Pa,
    "Saas/Billing": Gs,
    // Customers
    "Saas/Home": ia,
    "Saas/MyWorkspaces/Index": fa,
    "Saas/MyWorkspaces/Show": ya,
    "Saas/Plan": Sa,
    "Saas/MyInvoices/Index": ha,
    "Saas/MyInvoices/Show": ua,
    "Saas/Usage": Aa,
    "Saas/Invitation": ca
  }
});
