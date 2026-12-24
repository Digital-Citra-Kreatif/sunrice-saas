function me() {
  const s = globalThis.Sunrice;
  if (!s)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return s;
}
function da(s) {
  const n = me();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, i] of Object.entries(s.pages ?? {}))
    n.registerPage(r, i);
  for (const [r, i] of Object.entries(s.lazyPages ?? {}))
    n.registerPageLoader(r, i);
}
function a(s, n = {}) {
  return me().t(s, n);
}
function w(s = "") {
  return me().adminUrl(s);
}
const Te = globalThis.Sunrice;
if (!Te) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = Te.modules["react/jsx-runtime"], De = globalThis.Sunrice;
if (!De) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const t = De.modules["@imajiner/admin-sdk/ui"], Ie = globalThis.Sunrice;
if (!Ie) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const v = Ie.modules["@inertiajs/react"], $e = globalThis.Sunrice;
if (!$e) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const k = $e.modules.react, ca = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ? s : (s.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ha(s, n, r = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: ca(s),
    size: 24,
    node: n,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const ua = (s) => {
  let n = "", r = !1;
  for (const i of s) {
    if (i === "-" || i === "_" || i <= " ") {
      r = n.length > 0;
      continue;
    }
    n.length === 0 ? n += i.toLowerCase() : n += r ? i.toUpperCase() : i, r = !1;
  }
  return n;
}, ma = (s) => {
  const n = ua(s);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, oe = (...s) => {
  const n = /* @__PURE__ */ new Set();
  for (const r of s)
    if (typeof r == "string")
      for (const i of r.split(/\s+/))
        i && n.add(i);
  return [...n].join(" ");
}, U = {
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
function le(s) {
  return s != null;
}
function xa(s, n = {}) {
  const r = n.attributeNames ?? {}, i = (m) => r[m] ?? m, l = s.size ?? s.width ?? U.width, o = s.size ?? s.height ?? U.height, d = s.aliases?.filter((m) => typeof m == "string" && m.trim() !== "").map((m) => `lucide-${m}`) ?? [], p = [...s.name ? [`lucide-${s.name}`] : [], ...d], c = n.className?.split(" ").filter(Boolean) ?? [], x = n.includeDefaultClasses === !1 ? oe(...c) : oe("lucide", ...p, ...c);
  let h = n.strokeWidth ?? U["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const m = Number(h) * Number(s.size ?? s.width ?? U.width) / Number(n.size ?? n.width ?? U.width);
    Number.isFinite(m) && (h = m);
  }
  return [
    "svg",
    {
      ...Object.entries(U).reduce((m, [u, b]) => (m[i(u)] = b, m), {}),
      ..."color" in n && n.color && {
        [i("stroke")]: n.color
      },
      ..."size" in n && le(n.size) && {
        [i("width")]: n.size,
        [i("height")]: n.size
      },
      ..."width" in n && le(n.width) && {
        [i("width")]: n.width
      },
      ..."height" in n && le(n.height) && {
        [i("height")]: n.height
      },
      [i("stroke-width")]: h,
      ...x && {
        [i("class")]: x
      },
      [i("viewBox")]: `0 0 ${l} ${o}`,
      ...n.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    s.node.map((m) => {
      const [u, b, g] = m, j = n.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...b } : b;
      return g ? [u, j, g] : [u, j];
    })
  ];
}
function pa(s, n = {}) {
  return xa(s, {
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
const fa = (s) => {
  if (s == null || typeof s != "object")
    return !1;
  for (const n in s)
    if (Object.prototype.hasOwnProperty.call(s, n) && (n.startsWith("aria-") || n === "role" || n === "title") && s[n] != null)
      return !0;
  return !1;
}, ga = k.createContext({}), ja = () => k.useContext(ga), va = k.forwardRef(
  ({
    color: s,
    size: n,
    width: r,
    height: i,
    strokeWidth: l,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: p = "",
    children: c,
    iconNode: x = [],
    icon: h = {
      node: x,
      aliases: [],
      size: 24
    },
    ...f
  }, m) => {
    const {
      size: u = 24,
      strokeWidth: b = 2,
      absoluteStrokeWidth: g = !1,
      nonScalingStroke: j = !1,
      color: D = "currentColor",
      className: I = ""
    } = ja() ?? {}, H = fa(f), [y, N, O = []] = pa(h, {
      color: s ?? D,
      width: r ?? n ?? u,
      height: i ?? n ?? u,
      strokeWidth: l ?? b,
      absoluteStrokeWidth: o ?? g,
      nonScalingStroke: d ?? j,
      className: oe(I, p),
      hasA11yProp: H,
      attributes: f
    });
    return k.createElement(
      y,
      {
        ref: m,
        ...N
      },
      [
        ...O.map(([A, ae]) => k.createElement(A, ae)),
        ...Array.isArray(c) ? c : [c]
      ]
    );
  }
);
function B(s, n = [], r = []) {
  const i = typeof s == "string" ? ha(s, n, r) : s, l = k.forwardRef(
    ({ className: o, ...d }, p) => k.createElement(va, {
      ref: p,
      icon: i,
      className: o,
      ...d
    })
  );
  return i.name && (l.displayName = ma(i.name)), l;
}
const Pe = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
Pe.node;
const ba = B(Pe), Be = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
Be.node;
const ya = B(Be), He = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
He.node;
const wa = B(He), Fe = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
Fe.node;
const Ca = B(Fe), Me = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Me.node;
const Na = B(Me), We = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
We.node;
const Ae = B(We), Oe = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
Oe.node;
const ka = B(Oe), Le = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Le.node;
const Sa = B(Le), ze = {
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
ze.node;
const Ta = B(ze), Re = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Re.node;
const Da = B(Re), Ee = {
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
Ee.node;
const Ia = B(Ee), Ye = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Ye.node;
const re = B(Ye), _e = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
_e.node;
const Ue = B(_e), Ve = {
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
Ve.node;
const $a = B(Ve), Ke = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Ke.node;
const Ge = B(Ke), Xe = {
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
Xe.node;
const qe = B(Xe), Je = {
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
Je.node;
const Pa = B(Je), Qe = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
};
Qe.node;
const Ba = B(Qe), Ze = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
Ze.node;
const Ha = B(Ze);
function C({ id: s, label: n, help: r, error: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, children: n }),
    l,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(P, { message: i })
  ] });
}
function P({ message: s }) {
  return s ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: s }) : null;
}
function R({ id: s, label: n, help: r, checked: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(t.Switch, { id: s, checked: i, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function z({ value: s, onChange: n, error: r }) {
  return /* @__PURE__ */ e.jsx(C, { id: "reason", label: a("Reason"), error: r, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "reason", rows: 2, maxLength: 250, value: s, "aria-invalid": r !== void 0, onChange: (i) => n(i.target.value) }) });
}
function T({ children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Pa, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function ea(s, n, r) {
  const i = JSON.stringify(n), [l, o] = k.useState(null);
  return k.useEffect(() => {
    const d = new AbortController(), p = window.setTimeout(async () => {
      try {
        const c = document.cookie.split("; ").find((h) => h.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", x = await fetch(s, {
          method: "POST",
          body: i,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(c) }
        });
        o({ body: i, errors: r, said: x.ok ? { ...await x.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: i, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(p), d.abort();
    };
  }, [s, i, r]), l?.body === i && l.errors === r ? l.said : null;
}
function G(s, n, r) {
  return ea(s, n, r);
}
function xe({ impact: s, labels: n }) {
  const r = Object.entries(s ?? {});
  return r.length > 0 ? /* @__PURE__ */ e.jsx(T, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: r.map(([i, l]) => `${n[i] ?? i}: ${l}`).join(", ") }) }) : s === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function M(s) {
  return /^\d+$/.test(s.trim()) ? Number(s) : null;
}
function S(s) {
  const [n = 0, r = 1, i = 1] = s.split("-").map(Number);
  return new Date(n, r - 1, i).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Fa = ({ limits: s, features: n, customers: r }) => ({
  limits: Object.fromEntries(s.map(({ key: i, value: l }) => [i, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(s.filter(({ open: i }) => i !== null).map(({ key: i, open: l }) => [i, l === !0])),
  features: Object.fromEntries(n.map(({ key: i, state: l }) => [i, l])),
  customers: r,
  reason: ""
}), Ma = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Wa(s) {
  return /* @__PURE__ */ e.jsx(Aa, { ...s }, s.version);
}
function Aa(s) {
  const { version: n, limits: r, features: i, settingsNav: l } = s;
  t.useBreadcrumbs([{ label: a("Settings"), href: w("settings") }, { label: a("Access") }]);
  const o = v.useForm(Fa(s)), d = o.errors, p = {
    version: n,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([m, { to: u, value: b }]) => [m, { to: u, value: M(b) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, c = G(w("saas/access/impact"), p, o.errors), x = () => {
    o.transform((m) => ({ ...p, reason: m.reason, confirmed: c })), o.put(w("settings/access"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(o.isDirty, x);
  const h = (m, u) => o.setData("limits", { ...o.data.limits, [m]: { to: "number", value: "", ...o.data.limits[m], ...u } }), f = (m) => c?.[m] ?? 0;
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: l, current: "access", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
      m.preventDefault(), x();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: m, label: u, open: b }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `limit-${m}`, children: u }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.limits[m]?.to, onValueChange: (g) => h(m, { to: g }), children: [
                /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `limit-${m}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              o.data.limits[m]?.to === "number" && /* @__PURE__ */ e.jsx(
                t.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": a("How many :things", { things: u }),
                  value: o.data.limits[m]?.value ?? "",
                  "aria-invalid": d[`limits.${m}.value`] !== void 0,
                  onChange: (g) => h(m, { value: g.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: d[`limits.${m}.to`] ?? d[`limits.${m}.value`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(T, { children: f(m) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: f(m) }) }),
          b !== null && /* @__PURE__ */ e.jsx(
            R,
            {
              id: `open-${m}`,
              label: a("New ones can be added"),
              help: a("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[m] === !0,
              onChange: (g) => o.setData("open", { ...o.data.open, [m]: g })
            }
          )
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:grid saas:gap-5", children: Ma().map(({ key: m, label: u, help: b }) => /* @__PURE__ */ e.jsx(
          R,
          {
            id: `customers-${m}`,
            label: u,
            help: b,
            checked: o.data.customers[m] === !0,
            onChange: (g) => o.setData("customers", { ...o.data.customers, [m]: g })
          },
          m
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: m, label: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `feature-${m}`, children: u }),
            /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.features[m], onValueChange: (b) => o.setData("features", { ...o.data.features, [m]: b }), children: [
              /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `feature-${m}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: d[`features.${m}`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(T, { children: f(m) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: f(m) }) })
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (m) => o.setData("reason", m), error: d.reason }),
        /* @__PURE__ */ e.jsx(P, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing || c === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function Oa(s) {
  return /* @__PURE__ */ e.jsx(La, { ...s }, s.version);
}
function La({ version: s, values: n, midtrans: r, plans: i, open: l, waiting: o, held: d, settingsNav: p }) {
  t.useBreadcrumbs([{ label: a("Settings"), href: w("settings") }, { label: a("Billing") }]);
  const c = v.useForm({ ...n, numberDigits: String(n.numberDigits), daysToPay: String(n.daysToPay), reason: "" }), { data: x } = c, h = c.errors, f = { numberFormat: x.numberFormat, numberDigits: M(x.numberDigits), numberYearly: x.numberYearly }, m = ea(w("saas/billing/number"), f, c.errors), u = () => {
    c.transform((g) => ({ ...g, version: s, taxRate: g.taxRate.trim().replace(",", "."), numberDigits: M(g.numberDigits), daysToPay: M(g.daysToPay) })), c.put(w("settings/billing"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(c.isDirty, u);
  const b = (g) => ({
    id: g,
    value: x[g],
    "aria-invalid": h[g] !== void 0,
    onChange: (j) => c.setData(g, j.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: p, current: "billing", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (g) => {
      g.preventDefault(), u();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          R,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: x.billing,
            onChange: (g) => c.setData("billing", g)
          }
        ),
        /* @__PURE__ */ e.jsx(P, { message: h.billing }),
        !i && /* @__PURE__ */ e.jsx(T, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        n.billing && !x.billing && l > 0 && /* @__PURE__ */ e.jsx(T, { children: l === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: l }) }),
        n.billing && !x.billing && d > 0 && /* @__PURE__ */ e.jsx(T, { children: d === 1 ? a("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : a(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: d }) }),
        /* @__PURE__ */ e.jsx(C, { id: "daysToPay", label: a("Days to pay"), help: a("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: h.daysToPay, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...b("daysToPay") }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              R,
              {
                id: "bankTransfer",
                label: a("Bank transfer"),
                help: a("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: x.bankTransfer,
                onChange: (g) => c.setData("bankTransfer", g)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: h.bankTransfer }),
            n.bankTransfer && !x.bankTransfer && o > 0 && /* @__PURE__ */ e.jsx(T, { children: o === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: o }) })
          ] }),
          /* @__PURE__ */ e.jsx(C, { id: "bankName", label: a("Bank"), error: h.bankName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...b("bankName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankNumber", label: a("Account number"), error: h.bankNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...b("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankHolder", label: a("Account holder"), error: h.bankHolder, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...b("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: h.bankInstructions, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, ...b("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "proofEmail", label: a("Mail for each payment that waits to (optional)"), help: a("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: h.proofEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...b("proofEmail") }) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5", children: [
            /* @__PURE__ */ e.jsx(
              R,
              {
                id: "midtrans",
                label: "Midtrans",
                help: a("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),
                checked: x.midtrans,
                onChange: (g) => c.setData("midtrans", g)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: h.midtrans }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: r.hasKey ? r.sandbox ? a("The key is on the server, and Midtrans is set to its sandbox.") : a("The key is on the server, and Midtrans is set to production.") : a("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.") }),
            r.hasKey && r.problem && /* @__PURE__ */ e.jsx(T, { children: r.problem }),
            r.hasKey && r.sandbox && x.midtrans && /* @__PURE__ */ e.jsx(T, { children: a("The sandbox is for trying out: customers get a plan without paying real money.") }),
            n.midtrans && !x.midtrans && /* @__PURE__ */ e.jsx(T, { children: a("Who has a page of Midtrans open can still pay on it, and that counts.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "sellerName", label: a("Name"), error: h.sellerName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...b("sellerName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerTaxNumber", label: a("Tax number"), error: h.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, ...b("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerAddress", label: a("Address"), error: h.sellerAddress, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 3, maxLength: 500, ...b("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: h.sellerEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...b("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: h.taxRate, children: /* @__PURE__ */ e.jsx(t.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...b("taxRate") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: x.taxIncluded ? "included" : "added", onValueChange: (g) => c.setData("taxIncluded", g === "included"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "taxIncluded", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "added", children: a("Is without tax: it is added") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "included", children: a("Has the tax in it") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoice number") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("The counter goes on when you change the format.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs(C, { id: "numberFormat", label: a("Format"), error: h.numberFormat ?? m?.problem, children: [
            /* @__PURE__ */ e.jsx(t.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...b("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: m?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([g, j]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: g }),
            /* @__PURE__ */ e.jsx("dd", { children: j })
          ] }, g)) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: h.numberDigits, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...b("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: x.numberYearly ? "yearly" : "never", onValueChange: (g) => c.setData("numberYearly", g === "yearly"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: x.reason, onChange: (g) => c.setData("reason", g), error: h.reason }),
        /* @__PURE__ */ e.jsx(P, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function W({ list: s, columns: n, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Table, { children: [
      /* @__PURE__ */ e.jsx(t.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(t.TableRow, { children: n.map((i) => /* @__PURE__ */ e.jsx(t.TableHead, { className: `saas:first:pl-6 saas:last:pr-6 ${i.number ? "saas:text-right" : ""}`, children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(t.TableBody, { className: "saas:max-lg:block", children: [
        s.rows.map((i) => /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((l, o) => {
          const d = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(t.TableCell, { className: d ? `${l.number ? "saas:text-right saas:tabular-nums" : ""} saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal` : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: l.cell(i) })
          ] }, l.label);
        }) }, i.id)),
        s.rows.length === 0 && /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(t.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: r }) })
      ] })
    ] }),
    s.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: s.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: s.page, pages: s.pages }) }),
        /* @__PURE__ */ e.jsx(be, { href: s.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(Na, {}) }),
        /* @__PURE__ */ e.jsx(be, { href: s.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(Ae, {}) })
      ] })
    ] })
  ] });
}
function be({ href: s, label: n, children: r }) {
  return s === null ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: r }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: s, preserveScroll: !0, "aria-label": n, children: r }) });
}
function E({ active: s, state: n }) {
  return /* @__PURE__ */ e.jsx(t.Badge, { variant: s ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function de(s) {
  return s.length === 0 ? a("The same as everyone") : s.map(({ label: n, feature: r, value: i }) => `${n}: ${r ? _(i === 1) : Y(i)}`).join(", ");
}
const $ = (s, n) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: n, maximumFractionDigits: 0 }).format(s), Y = (s) => s === null ? a("Unlimited") : String(s), _ = (s) => a(s ? "On" : "Off");
function X({ total: s, inUse: n }) {
  return s === n ? String(s) : a(":used of :total in use", { used: n, total: s });
}
function L(s) {
  switch (s) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function za({ query: s, holds: n, entities: r, customers: i }) {
  t.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (o) => {
    const d = { ...s, ...o };
    v.router.get(w("saas/customers"), { ...d.search && { search: d.search }, ...d.show && { show: d.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (o) => l({ search: o }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.show ?? "all", onValueChange: (o) => l({ show: o === "own" || o === "held" ? o : null }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": a("Who to show"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("With limits set by staff") }),
          (n || s.show === "held") && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "held", children: a("Paid plan is over, but stays") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: i, empty: s.search || s.show ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }),
          o.email !== o.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: o.email })
        ] })
      },
      { label: a("Plan"), cell: (o) => o.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (o) => o.workspaces },
      ...r.map((o) => ({ label: o.label, cell: (d) => X(d.usage[o.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (o) => o.own ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: o.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
function pe({ customer: s, link: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${s.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: s.name }) : s.name,
    s.on && ` (${a("on the invoice: :name", { name: s.on })})`
  ] });
}
function Z({ state: s }) {
  switch (s) {
    case "paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Void") });
    case "overdue":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "destructive", children: a("Overdue") });
    case "review":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("In review") });
    default:
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Unpaid") });
  }
}
function fe({ method: s, status: n }) {
  switch (s === "midtrans" ? `online ${n}` : n) {
    case "online paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("Paid") });
    case "online failed":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Not paid") });
    case "online pending":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("Not paid yet") });
    case "paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("Approved") });
    case "online review":
    case "review":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("To review") });
    case "online refunded":
    case "refunded":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Refunded") });
    case "failed":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Rejected or replaced") });
    default:
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("No proof yet") });
  }
}
const aa = (s) => s === "midtrans" ? "Midtrans" : a("Bank transfer");
function Ra({ list: s, link: n }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: s.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      n ? /* @__PURE__ */ e.jsx(v.Link, { href: n(r.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: $(r.amount, r.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: $(r.amount, r.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        S(r.day),
        " · ",
        aa(r.method)
      ] }),
      r.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a("Refunded: :amount", { amount: $(r.refunded, r.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(fe, { method: r.method, status: r.status })
  ] }, r.id)) });
}
function ge({ facts: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: s.map(([n, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, n)) });
}
const ee = ({ plan: s, interval: n }) => `${s}, ${je(n)}`, je = (s) => a(s === "year" ? "1 year" : "1 month");
function sa({ invoice: s }) {
  const { lines: n, currency: r, percent: i, taxIncluded: l, start: o, end: d } = s, p = (x, h, f = "") => /* @__PURE__ */ e.jsxs("div", { className: `saas:flex saas:justify-between saas:gap-4 ${f}`, children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: x }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:shrink-0 saas:tabular-nums", children: $(h, r) })
  ] }), c = (x) => /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-[13px] saas:font-normal saas:text-muted-foreground", children: x });
  return /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: [
    n.map((x, h) => /* @__PURE__ */ e.jsx(k.Fragment, { children: x.interval === "credit" ? p(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      a("Credit for unused days"),
      c(a("From invoice :number", { number: x.name }))
    ] }), x.amount) : p(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: x.name }),
      c(je(x.interval)),
      o && d && c(`${S(o)} – ${S(d)}`)
    ] }), x.amount) }, h)),
    i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      p(a(l ? "Subtotal before tax" : "Subtotal"), s.subtotal, "saas:border-t saas:border-border saas:pt-3 saas:text-muted-foreground"),
      p(l ? a("Tax :percent (included)", { percent: i }) : a("Tax :percent", { percent: i }), s.tax, "saas:text-muted-foreground")
    ] }),
    p(a("Total"), s.total, "saas:border-t saas:border-border saas:pt-3 saas:font-semibold")
  ] });
}
function ie({ href: s, number: n, small: r = !1 }) {
  return /* @__PURE__ */ e.jsx(t.Button, { variant: r ? "ghost" : "outline", size: r ? "icon" : "default", className: r ? "saas:size-8" : void 0, asChild: !0, children: /* @__PURE__ */ e.jsxs("a", { href: s, target: "_blank", rel: "noopener", children: [
    /* @__PURE__ */ e.jsx($a, { "aria-hidden": "true" }),
    /* @__PURE__ */ e.jsx("span", { className: r ? "saas:sr-only" : void 0, children: a("Print or PDF") }),
    " ",
    /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: n })
  ] }) });
}
function ta(s) {
  return [
    { label: a("Description"), cell: (n) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      n.plan,
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: je(n.interval) })
    ] }) },
    { label: a("Invoice date"), cell: (n) => S(n.issued) },
    { label: a("Due date"), cell: (n) => /* @__PURE__ */ e.jsx("span", { className: n.state === "overdue" ? "saas:font-medium saas:text-destructive" : n.state === "open" ? "" : "saas:text-muted-foreground", children: S(n.due) }) },
    { label: a("Status"), cell: (n) => /* @__PURE__ */ e.jsx(Z, { state: n.state }) },
    { label: a("Total"), number: !0, cell: (n) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: $(n.total, n.currency) }) },
    { label: a("Print or PDF"), action: !0, cell: (n) => /* @__PURE__ */ e.jsx(ie, { small: !0, href: s(n), number: n.number }) }
  ];
}
const ve = (s) => a(s === "year" ? "By the year" : "By the month");
function se(s) {
  switch (s) {
    case "active":
      return { label: a("Running"), variant: "success" };
    case "trialing":
      return { label: a("On trial"), variant: "success" };
    case "grace":
      return { label: a("In grace"), variant: "warning" };
    default:
      return { label: a("Ended"), variant: "secondary" };
  }
}
function V({ label: s, value: n, action: r, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: s }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: n }),
      i && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    r
  ] });
}
function J({ shown: s, name: n, label: r = a("Change"), onClick: i }) {
  return s ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", "aria-label": n, onClick: i, children: r }) : null;
}
function ce({ own: s, said: n }) {
  const r = { said: n, until: s.until ? S(s.until) : "", by: s.by ?? a("the system"), on: s.on ? S(s.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: s.until ? a("Set to :said until :until, by :by on :on.", r) : a("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: s.reason }) })
  ] });
}
function Ea({ plan: s, off: n, products: r, grace: i, may: l, self: o, onChange: d, onGrace: p }) {
  const c = (m) => l[m] && !o && !n, x = he(s), h = l.plan && !r.some((m) => m.active), f = se(s?.status ?? "");
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Plan") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      n && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: a("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        V,
        {
          label: a("Plan"),
          value: s ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              ve(s.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(J, { shown: c("plan") && !h, name: na(s), label: he(s) ? void 0 : a("Give a plan"), onClick: () => d("plan") }),
          children: h ? a("There is no plan to give yet. Make one on the Plans page.") : !x && a("They have what everyone has.")
        }
      ),
      s && /* @__PURE__ */ e.jsx(V, { label: a("Status"), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: f.variant, children: f.label }), action: /* @__PURE__ */ e.jsx(J, { shown: c("status"), name: Q(a("Status")), onClick: () => d("status") }), children: s.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      s && x && /* @__PURE__ */ e.jsxs(
        V,
        {
          label: s.status === "grace" ? a("End of grace") : a("End date"),
          value: ue(s) === null ? a("No end date") : S(ue(s) ?? ""),
          action: /* @__PURE__ */ e.jsx(J, { shown: c("dates"), name: Q(a("End date")), onClick: () => d("dates") }),
          children: [
            s.status === "grace" && s.end && `${a("The period ended on :day.", { day: S(s.end) })} `,
            s.cancelled && `${a("Cancelled by the customer.")} `,
            Ya(s)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(V, { label: a("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(J, { shown: l.grace && !o, name: Q(a("Days of grace")), onClick: p }), children: i.own ? /* @__PURE__ */ e.jsx(ce, { own: i.own, said: String(i.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const Q = (s) => a("Change :name", { name: s }), he = (s) => s !== null && s.status !== "ended", na = (s) => he(s) ? Q(a("Plan")) : a("Give a plan");
function Ya({ then: s, chosen: n }) {
  switch (s) {
    case "same":
      return a("Then the next period begins by itself, since it costs nothing.");
    case "paid":
      return a("The next period is paid already, and begins then.");
    case "held":
      return a("It stays after that day: nobody can pay for the next period now. When they can again, the days of grace begin.");
    case "next":
      return a("Then they get what they chose: :plan.", { plan: n ?? "" });
    case "grace":
      return a("Then the days of grace begin.");
    case "end":
      return a("Then the plan ends.");
    default:
      return null;
  }
}
const ue = (s) => s?.status === "grace" ? s.graceEnd : s?.end ?? null;
function _a({ what: s, customer: n, plan: r, version: i, products: l, suggested: o, labels: d, onClose: p }) {
  const c = l.filter((N) => N.active), x = c.find((N) => N.id === r?.next) ?? c[0], h = w(`saas/customers/${n.id}/plan/${s}`), f = v.useForm({
    product: x?.id ?? 0,
    interval: x?.intervals.find((N) => N === r?.interval) ?? x?.intervals[0] ?? "",
    forever: !1,
    to: r?.status === "active" ? "ended" : "active",
    until: s === "dates" && ue(r) || o,
    reason: ""
  }), { data: m } = f, u = f.errors, b = s === "plan" ? { product: m.product, interval: m.interval, forever: m.forever } : s === "status" ? { to: m.to } : { until: m.until }, g = G(`${h}/impact`, b, f.errors), j = c.find((N) => N.id === m.product), D = l.find((N) => N.id === r?.next), I = s === "plan" ? a("Plan") : s === "status" ? a("Status") : r?.status === "grace" ? a("End of grace") : a("End date"), H = (N) => {
    const O = c.find((A) => A.id === N)?.intervals ?? [];
    f.setData((A) => ({ ...A, product: N, interval: O.includes(A.interval) ? A.interval : O[0] ?? "" }));
  }, y = (N) => {
    N.preventDefault(), f.transform(({ reason: O }) => ({ ...b, version: i, reason: O, confirmed: g })), f.post(h, { preserveScroll: !0, onSuccess: p });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (N) => N || p(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s === "plan" ? na(r) : Q(I) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: r ? a("For :customer. Now: :state.", { customer: n.name, state: `${r.name} (${se(r.status).label})` }) : a("For :customer, who has no plan now.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: y, className: "saas:grid saas:gap-4", children: [
      s === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: u.product, help: j && a("Includes: :things. The rest is the same as for everyone.", { things: de(j.includes) }), children: /* @__PURE__ */ e.jsx(K, { id: "product", value: String(m.product), onChange: (N) => H(Number(N)), options: c.map((N) => [String(N.id), N.name]) }) }),
        /* @__PURE__ */ e.jsxs(C, { id: "interval", label: a("Period"), error: u.interval, help: m.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !m.forever && /* @__PURE__ */ e.jsx(K, { id: "interval", value: m.interval, onChange: (N) => f.setData("interval", N), options: (j?.intervals ?? []).map((N) => [N, ve(N)]) }),
          /* @__PURE__ */ e.jsx(ye, { checked: m.forever, onChange: (N) => f.setData("forever", N) })
        ] })
      ] }),
      s === "status" && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "to",
          label: a("Set to"),
          error: u.to,
          help: m.to === "ended" ? a("They have what everyone has from now on.") : D && a("A new period begins, with what :plan includes now: :things.", { plan: D.name, things: de(D.includes) }),
          children: /* @__PURE__ */ e.jsx(K, { id: "to", value: m.to, onChange: (N) => f.setData("to", N), options: [
            ...r?.status === "active" ? [] : [["active", se("active").label]],
            ...r?.status === "ended" ? [] : [["ended", se("ended").label]]
          ] })
        }
      ),
      s === "dates" && /* @__PURE__ */ e.jsxs(C, { id: "until", label: a("Last day"), error: u.until, children: [
        m.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: m.until, invalid: u.until !== void 0, onChange: (N) => f.setData("until", N ?? o) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(ye, { checked: m.until === null, onChange: (N) => f.setData("until", N ? null : r.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(xe, { impact: g, labels: d }),
      /* @__PURE__ */ e.jsx(z, { value: m.reason, onChange: (N) => f.setData("reason", N), error: u.reason }),
      /* @__PURE__ */ e.jsx(P, { message: u.confirmed ?? (s === "status" ? void 0 : u.to) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: p, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: f.processing || g === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function K({ id: s, value: n, options: r, empty: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(t.Select, { value: n, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: s, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, { placeholder: i }) }),
    /* @__PURE__ */ e.jsx(t.SelectContent, { children: r.map(([o, d]) => /* @__PURE__ */ e.jsx(t.SelectItem, { value: o, children: d }, o)) })
  ] });
}
function ye({ checked: s, onChange: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: s, onCheckedChange: n }),
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Ua({ mayMake: s, ...n }) {
  const { invoices: r, customer: i, plan: l } = n, [o, d] = k.useState(!1), p = n.products.filter((c) => (c.active || c.id === l?.next && l.status !== "ended") && c.prices.some((x) => x !== null && x > 0));
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoices") }) }),
    r && /* @__PURE__ */ e.jsx(t.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: r.map((c) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/invoices/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          ee(c),
          " · ",
          $(c.total, c.currency),
          " · ",
          S(c.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Z, { state: c.state })
    ] }, c.id)) }) }),
    (s && p.length > 0 || (r?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      s && p.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => d(!0), children: a("Make an invoice") }),
      r && r.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: `${w("saas/invoices")}?search=${encodeURIComponent(i.email)}`, children: a("See all of them") }) })
    ] }),
    o && /* @__PURE__ */ e.jsx(Va, { ...n, sold: p, onClose: () => d(!1) })
  ] });
}
function Va({ customer: s, plan: n, version: r, sold: i, onClose: l }) {
  const o = i.find((g) => g.id === n?.next) ?? i[0], d = (g) => g?.intervals.filter((j, D) => (g.prices[D] ?? 0) > 0) ?? [], p = (g, j) => ({ product: g?.id ?? 0, interval: d(g).find((D) => D === j) ?? d(g)[0] ?? "" }), c = v.useForm({ ...p(o, n?.nextInterval), reason: "" }), { data: x } = c, h = c.errors, f = i.find((g) => g.id === x.product), m = f?.prices[f.intervals.indexOf(x.interval)] ?? 0, u = n !== null && n.status !== "ended" && n.end !== null && n.next === x.product && n.nextInterval === x.interval, b = (g) => {
    g.preventDefault(), c.transform((j) => ({ ...j, version: r })), c.post(w(`saas/customers/${s.id}/invoices`), { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (g) => g || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Make an invoice") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.", { customer: s.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: b, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: h.product, children: /* @__PURE__ */ e.jsx(
        K,
        {
          id: "product",
          value: String(x.product),
          options: i.map((g) => [String(g.id), g.name]),
          onChange: (g) => c.setData((j) => ({ ...j, ...p(i.find((D) => D.id === Number(g)), j.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "interval",
          label: a("Period"),
          error: h.interval,
          help: a(u ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(K, { id: "interval", value: x.interval, onChange: (g) => c.setData("interval", g), options: d(f).map((g) => [g, ve(g)]) })
        }
      ),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("Price: :price. Tax is counted as in Settings → Billing.", { price: $(m, f?.currency ?? "IDR") }) }),
      /* @__PURE__ */ e.jsx(z, { value: x.reason, onChange: (g) => c.setData("reason", g), error: h.reason ?? h.to }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: a("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function Ka({ customer: s, plan: n, version: r, products: i, grace: l, limits: o, features: d, invoices: p, suggested: c, workspaces: x, may: h, self: f, plansOff: m }) {
  t.useBreadcrumbs([{ label: a("Customers"), href: w("saas/customers") }, { label: s.name }]);
  const [u, b] = k.useState(null), [g, j] = k.useState(null), D = Object.fromEntries(o.map((y) => [y.key, y.label])), I = (y) => /* @__PURE__ */ e.jsx(J, { shown: h.override && !f, name: a("Change :name", { name: y.label }), onClick: () => b(y) }), H = { key: "grace_days", label: a("Days of grace"), ...l };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        description: s.email === s.name ? void 0 : s.email,
        back: { href: w("saas/customers"), label: a("Back to customers") },
        menu: h.log ? [{ label: a("What staff changed"), href: w(`activity?type=customer&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Ge, {}) }] : void 0
      }
    ),
    f && (h.override || h.plan || h.dates || h.status || h.grace) && /* @__PURE__ */ e.jsx(T, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Ea, { plan: n, off: m, products: i, grace: l, may: h, self: f, onChange: j, onGrace: () => b(H) }),
    (p !== null || h.invoice) && /* @__PURE__ */ e.jsx(Ua, { invoices: p, customer: s, plan: n, version: r, products: i, mayMake: h.invoice && !f }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((y) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: y.label,
          action: I(y),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: Y(y.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: X(y) })
            ] })
          ] }),
          children: y.own ? /* @__PURE__ */ e.jsx(ce, { own: y.own, said: Y(y.own.value) }) : we(y.plan)
        },
        y.key
      )) })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.map((y) => /* @__PURE__ */ e.jsxs(V, { label: y.label, action: I(y), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: y.on ? "success" : "secondary", children: _(y.on) }), children: [
        y.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        y.own ? /* @__PURE__ */ e.jsx(ce, { own: y.own, said: _(y.own.value === 1) }) : !y.off && we(y.plan)
      ] }, y.key)) })
    ] }),
    x && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(W, { list: x, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (y) => /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/workspaces/${y.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: y.name }) },
        { label: a("Their role"), cell: (y) => L(y.role) },
        { label: a("State"), cell: (y) => /* @__PURE__ */ e.jsx(E, { ...y }) }
      ] })
    ] }),
    u && /* @__PURE__ */ e.jsx(Ga, { customer: s, item: u, suggested: c, labels: D, onClose: () => b(null) }, u.key),
    g && /* @__PURE__ */ e.jsx(_a, { what: g, customer: s, plan: n, version: r, products: i, suggested: c, labels: D, onClose: () => j(null) })
  ] });
}
const we = (s) => s === null ? a("Same as everyone") : a("By their plan, :plan", { plan: s });
function Ga({ customer: s, item: n, suggested: r, labels: i, onClose: l }) {
  const o = "limit" in n ? n : null, d = "days" in n ? n : null, p = "on" in n ? n : null, c = o ? Y(o.free) : d ? String(d.everyone) : _(p?.free === !0), x = "plan" in n ? n.plan : null, h = w(`saas/customers/${s.id}/limits`), f = v.useForm({
    key: n.key,
    to: p ? p.on ? "off" : "on" : "number",
    value: String(o?.limit ?? d?.days ?? ""),
    until: d ? null : r,
    reason: ""
  }), m = f.errors, u = { key: f.data.key, to: f.data.to, value: M(f.data.value), until: f.data.until }, b = G(`${h}/impact`, u, f.errors), g = (j) => {
    j.preventDefault(), f.transform((D) => ({ ...D, ...u, confirmed: b })), f.post(h, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (j) => j || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: o ? a("For :customer. May have now: :limit. Has: :count.", { customer: s.name, limit: Y(o.limit), count: X(o) }) : a("For :customer. Now: :state.", { customer: s.name, state: d ? d.days : _(p?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: g, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "to", label: a(o ? "May have" : "Set to"), help: d && a("It counts for grace that begins later. For grace that is running, change its end date."), error: m.to, children: /* @__PURE__ */ e.jsxs(t.Select, { value: f.data.to, onValueChange: (j) => f.setData("to", j), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          p ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
            o && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: x === null ? a("Same as everyone (:default)", { default: c }) : a("As in their plan, :plan (:default)", { plan: x, default: c }) })
        ] })
      ] }) }),
      f.data.to === "number" && /* @__PURE__ */ e.jsx(C, { id: "value", label: a(d ? "How many days" : "How many"), error: m.value, children: /* @__PURE__ */ e.jsx(
        t.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: f.data.value,
          "aria-invalid": m.value !== void 0,
          onChange: (j) => f.setData("value", j.target.value)
        }
      ) }),
      f.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        C,
        {
          id: "until",
          label: a("Last day"),
          error: m.until,
          help: f.data.until === null ? a("It stays until staff change it.") : x === null ? a("After that it is the same as everyone again: :default.", { default: c }) : a("After that their plan counts again, :plan: :default.", { plan: x, default: c }),
          children: [
            f.data.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: f.data.until, invalid: m.until !== void 0, onChange: (j) => f.setData("until", j ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: f.data.until === null, onCheckedChange: (j) => f.setData("until", j ? null : r) }),
              /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(xe, { impact: b, labels: i }),
      /* @__PURE__ */ e.jsx(z, { value: f.data.reason, onChange: (j) => f.setData("reason", j), error: m.reason }),
      /* @__PURE__ */ e.jsx(P, { message: m.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: f.processing || b === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ra() {
  const s = v.useForm({ name: "" }), n = (r) => {
    r.preventDefault(), s.post(w("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: s.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: s.data.name, "aria-invalid": s.errors.name !== void 0, onChange: (r) => s.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: s.processing, children: a("Make workspace") }) })
  ] });
}
function Xa({ name: s, workspaces: n, more: r, things: i, waiting: l, creating: o }) {
  const d = i.every((p) => p.total === 0);
  return n.length === 0 ? /* @__PURE__ */ e.jsx(qa, { name: s, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Hello, :name", { name: s }) }),
    l && /* @__PURE__ */ e.jsxs(T, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(v.Link, { href: w("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((p) => /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: p.label }),
        d && p.create && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: X(p) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          p.list && p.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: p.list, children: a("Open") }) }),
          p.create && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(v.Link, { href: p.create, children: [
            /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, p.key)) }),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((p) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(v.Link, { href: w(`workspaces/${p.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: p.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: L(p.role) })
          ] }),
          !p.active && /* @__PURE__ */ e.jsx(E, { ...p }),
          /* @__PURE__ */ e.jsx(Ae, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, p.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(v.Link, { href: w("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function qa({ name: s, creating: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Welcome, :name", { name: s }), description: n.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    n.may ? /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(ra, {}) })
    ] }) : /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(t.CardDescription, { children: [
        n.why,
        " ",
        a("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    n.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function Ja({ query: s, invoices: n, may: r }) {
  t.useBreadcrumbs([{ label: a("Invoices") }]);
  const i = (l) => {
    const o = { ...s, ...l };
    v.router.get(w("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.status ?? "all", onValueChange: (l) => i({ status: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-48", "aria-label": a("Status"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All invoices") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "open", children: a("Unpaid") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "paid", children: a("Paid") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "void", children: a("Void") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: n, empty: s.search || s.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/invoices/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:lg:min-w-40 saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(pe, { customer: l.customer, link: r.customers }) })
        ] })
      },
      ...ta((l) => w(`saas/invoices/${l.id}/print`))
    ] }) })
  ] });
}
function F({ title: s, action: n, destructive: r = !1, ready: i = !0, back: l = a("Cancel"), more: o, onClose: d, send: p, children: c }) {
  const [x, h] = k.useState(!1), [f, m] = k.useState(), u = () => {
    h(!0), p({ preserveScroll: !0, onSuccess: d, onError: (b) => m(Object.values(b)[0]), onFinish: () => h(!1) });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (b) => b || d(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: c })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(P, { message: f }),
    /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: d, children: l }),
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: r ? "destructive" : "default", disabled: x || !i, onClick: u, children: n })
    ] })
  ] }) });
}
function Qa({ invoice: s, customer: n, payments: r, may: i }) {
  t.useBreadcrumbs([{ label: a("Invoices"), href: w("saas/invoices") }, { label: s.number }]);
  const [l, o] = k.useState(!1), [d, p] = k.useState(""), c = w(`saas/invoices/${s.id}`), x = (h, f, m) => h ? [[f, m]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s.number, description: ee(s), actions: /* @__PURE__ */ e.jsx(ie, { href: `${c}/print`, number: s.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-6", children: [
          /* @__PURE__ */ e.jsx(ge, { facts: [
            [a("Status"), /* @__PURE__ */ e.jsx(Z, { state: s.state })],
            [a("Customer"), /* @__PURE__ */ e.jsx(pe, { customer: n, link: i.customers })],
            [a("Invoice date"), S(s.issued)],
            [a("Due date"), S(s.due)],
            ...x(s.paid, a("Paid on"), S(s.paid ?? "")),
            ...x(s.voided, a("Void since"), S(s.voided ?? "")),
            ...x(s.status === "paid" && !s.end, a("Period"), a("After the one they have")),
            ...x(s.credited, a("Credited to a later invoice"), $(s.credited, s.currency))
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:border-t saas:border-border saas:pt-6", children: /* @__PURE__ */ e.jsx(sa, { invoice: s }) })
        ] }),
        i.void && /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => o(!0), children: a("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Payments") }) }),
        /* @__PURE__ */ e.jsx(t.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No payments yet.") }) : /* @__PURE__ */ e.jsx(Ra, { list: r, link: i.payments ? (h) => w(`saas/payments/${h}`) : void 0 }) })
      ] })
    ] }),
    l && /* @__PURE__ */ e.jsxs(
      F,
      {
        title: a("Make :number void?", { number: s.number }),
        action: a("Make it void"),
        destructive: !0,
        onClose: () => o(!1),
        more: /* @__PURE__ */ e.jsx(z, { value: d, onChange: p }),
        send: (h) => v.router.post(`${c}/void`, { reason: d }, h),
        children: [
          a("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          s.renews && a("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function Za({ title: s, text: n, invitation: r }) {
  const [i, l] = k.useState(!1), [o, d] = k.useState(), p = () => {
    l(!0), v.router.post(r?.accept ?? "", {}, { onError: (c) => d(Object.values(c)[0]), onFinish: () => l(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: s }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r ? `${a(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : n })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(P, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(t.Button, { disabled: i, onClick: p, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: w(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function es({ url: s, invoices: n }) {
  return t.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: n, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (r) => /* @__PURE__ */ e.jsx(v.Link, { href: `${s}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...ta((r) => `${s}/${r.id}/print`)] }) })
  ] });
}
function as({ invoice: s, shorter: n, list: r, payment: i, history: l, takesProof: o, midtrans: d, maxKilobytes: p, ask: c, impersonating: x }) {
  t.useBreadcrumbs([{ label: a("Invoices"), href: r }, { label: s.number }]);
  const h = `${r}/${s.id}`, f = $(s.total, s.currency), m = l.reduce((H, y) => H + y.refunded, 0), u = s.state === "review", b = s.status === "open" && !u, g = b && i?.status === "failed", j = o ? i?.account : null, D = /* @__PURE__ */ e.jsx("a", { href: `mailto:${c}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: c });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s.number, description: ee(s), actions: /* @__PURE__ */ e.jsx(ie, { href: `${h}/print`, number: s.number }) }),
    x && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
          /* @__PURE__ */ e.jsxs("dl", { className: "saas:flex saas:flex-wrap saas:items-start saas:justify-between saas:gap-x-8 saas:gap-y-4", children: [
            /* @__PURE__ */ e.jsxs("div", { children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-sm saas:text-muted-foreground", children: a(b ? "Amount due" : "Total") }),
              /* @__PURE__ */ e.jsx("dd", { className: `saas:text-3xl saas:font-semibold saas:tracking-tight saas:tabular-nums ${s.status === "void" ? "saas:text-muted-foreground saas:line-through" : ""}`, children: f })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-x-8 saas:gap-y-4 saas:text-sm", children: [
              b && /* @__PURE__ */ e.jsxs("div", { children: [
                /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a("Due date") }),
                /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1 saas:font-medium", children: S(s.due) })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { children: [
                /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a("Status") }),
                /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1", children: /* @__PURE__ */ e.jsx(Z, { state: s.state }) })
              ] })
            ] })
          ] }),
          g && /* @__PURE__ */ e.jsxs(T, { children: [
            /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
            i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message })
          ] }),
          /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: I() }),
          !g && i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message }),
          i?.hasProof && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", className: "saas:w-fit", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${h}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) })
        ] }),
        (d.offered || o) && /* @__PURE__ */ e.jsxs(t.CardContent, { className: `saas:grid saas:gap-6 saas:border-t saas:border-border saas:pt-6 ${d.offered && o ? "saas:lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] saas:lg:gap-8" : ""}`, children: [
          d.offered && /* @__PURE__ */ e.jsx(ss, { url: `${h}/midtrans`, total: f, state: d.state, disabled: x }),
          o && /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "transfer", className: d.offered ? "saas:grid saas:content-start saas:gap-6 saas:max-lg:border-t saas:max-lg:border-border saas:max-lg:pt-6 saas:lg:border-l saas:lg:border-border saas:lg:pl-8" : "saas:grid saas:gap-6 saas:lg:grid-cols-2 saas:lg:gap-8", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:content-start saas:gap-4", children: [
              /* @__PURE__ */ e.jsx(ia, { id: "transfer", title: a("Bank transfer"), children: a("Transfer exactly this amount, with the invoice number as the message.") }),
              j && /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-1 saas:text-sm", children: [
                /* @__PURE__ */ e.jsx(q, { label: a("Bank"), children: j.bank }),
                /* @__PURE__ */ e.jsx(q, { label: a("Account number"), copy: j.number, children: j.number }),
                /* @__PURE__ */ e.jsx(q, { label: a("Account holder"), children: j.holder }),
                /* @__PURE__ */ e.jsx(q, { label: a("Amount"), copy: String(s.total), children: f }),
                /* @__PURE__ */ e.jsx(q, { label: a("Transfer message"), copy: s.number, children: s.number })
              ] }),
              j?.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: j.instructions })
            ] }),
            !x && /* @__PURE__ */ e.jsx(ts, { url: `${h}/proof`, maxKilobytes: p })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Details") }) }),
          /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
            /* @__PURE__ */ e.jsx(sa, { invoice: s }),
            n > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: n }) }),
            b && s.credit > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("If you pay later than the invoice date, the new period is shorter by the days of your current plan that you used until then.") })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("History") }) }),
          /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(ns, { invoice: s, history: l }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      D
    ] })
  ] });
  function I() {
    switch (!0) {
      case (s.status === "paid" && m > 0):
        return a("We received your payment, and refunded :amount.", { amount: $(m, s.currency) });
      case (s.status === "paid" && !s.end):
        return a("We received your payment. Your next period of :plan starts when the current one ends.", { plan: s.plan });
      case s.status === "paid":
        return a("We received your payment. You have :plan until :day.", { plan: s.plan, day: S(s.end ?? "") });
      case (u && i?.status === "review" && d.state !== "review"):
        return a("We received your proof on :day. We check whether the money is there, and send you an email.", { day: S(i?.day ?? "") });
      case u:
        return a("We are checking your payment through Midtrans. You need not do anything, and please do not pay again.");
      case s.status === "void":
        return a("This invoice is no longer valid. Do not pay it.");
      case (d.offered && o):
        return a("Choose one way to pay: online, and your plan starts by itself, or by bank transfer, and it starts when we have checked your proof.");
      case d.offered:
        return a("Pay online, and your plan starts by itself, mostly within a few minutes.");
      case o:
        return a("Transfer the amount, then send us the proof. Your plan starts when we have checked it.");
      default:
        return a("You can't send another proof here. Contact us about this invoice.");
    }
  }
}
function ia({ id: s, title: n, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
    /* @__PURE__ */ e.jsx("h2", { id: s, className: "saas:text-[15px] saas:font-semibold", children: n }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r })
  ] });
}
function ss({ url: s, total: n, state: r, disabled: i }) {
  const l = v.useForm({});
  return /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "online", className: "saas:grid saas:content-start saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(ia, { id: "online", title: a("Pay online"), children: a("With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.") }),
    r === "chosen" && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.") }),
    l.errors.midtrans && /* @__PURE__ */ e.jsx(T, { children: l.errors.midtrans }),
    /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:w-full saas:whitespace-normal saas:sm:w-fit", disabled: i || l.processing, onClick: () => l.post(s, { preserveScroll: !0 }), children: r === null ? a("Pay :amount", { amount: n }) : a("Open the payment page again") })
  ] });
}
const Ce = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
function ts({ url: s, maxKilobytes: n }) {
  const r = v.useForm({ proof: null }), i = r.data.proof, [l, o] = k.useState(null), [d, p] = k.useState(!1), c = (u) => Math.max(0.1, Math.round(u / 104857.6) / 10), x = c(n * 1024), h = i === null ? void 0 : i.type !== "" && !Ce.includes(i.type) ? a("Choose a JPG, PNG, WebP or PDF.") : i.size > n * 1024 ? a("This file is too large. It can have :size MB at most.", { size: x }) : void 0;
  k.useEffect(() => {
    const u = i?.type.startsWith("image/") ? URL.createObjectURL(i) : null;
    return o(u), () => {
      u && URL.revokeObjectURL(u);
    };
  }, [i]);
  const f = (u) => {
    !u || r.processing || (r.clearErrors(), r.setData("proof", u));
  }, m = (u, b) => {
    u.preventDefault(), p(b);
  };
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:grid saas:content-start saas:gap-3", onSubmit: (u) => {
    u.preventDefault(), r.post(s, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "proof", children: a("Proof of transfer") }),
    /* @__PURE__ */ e.jsxs(
      "label",
      {
        onDragOver: (u) => m(u, !0),
        onDragLeave: (u) => m(u, !1),
        onDrop: (u) => {
          m(u, !1), f(u.dataTransfer.files[0]);
        },
        className: `saas:flex saas:min-h-24 saas:cursor-pointer saas:items-center saas:gap-4 saas:rounded-md saas:border saas:border-dashed saas:p-4 saas:text-sm saas:hover:bg-muted/50 saas:has-focus-visible:outline-2 saas:has-focus-visible:outline-offset-2 saas:has-focus-visible:outline-foreground ${d ? "saas:border-foreground saas:bg-muted" : "saas:border-muted-foreground/50"}`,
        children: [
          /* @__PURE__ */ e.jsx("input", { id: "proof", type: "file", accept: Ce.join(","), "aria-describedby": "proof-help", className: "saas:sr-only", onChange: (u) => f(u.target.files?.[0]) }),
          l ? /* @__PURE__ */ e.jsx("img", { src: l, alt: "", className: "saas:size-16 saas:shrink-0 saas:rounded-sm saas:object-cover" }) : i ? /* @__PURE__ */ e.jsx(Ta, { "aria-hidden": "true", className: "saas:size-8 saas:shrink-0 saas:text-muted-foreground" }) : /* @__PURE__ */ e.jsx(Ba, { "aria-hidden": "true", className: "saas:size-5 saas:shrink-0 saas:text-muted-foreground" }),
          /* @__PURE__ */ e.jsxs("span", { className: "saas:grid saas:min-w-0 saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: i ? i.name : a("Choose a file, or drop it here") }),
            /* @__PURE__ */ e.jsx("span", { id: "proof-help", className: "saas:text-muted-foreground", children: i ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              a(":size MB", { size: c(i.size) }),
              " · ",
              /* @__PURE__ */ e.jsx("span", { className: "saas:underline saas:underline-offset-4", children: a("Choose another file") })
            ] }) : a("JPG, PNG, WebP or PDF, :size MB at most.", { size: x }) })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ e.jsx(P, { message: h ?? r.errors.proof }),
    /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: i ? "default" : "outline", className: "saas:w-full saas:sm:w-fit", disabled: r.processing || i === null || h !== void 0, children: a("Send the proof") })
  ] });
}
function q({ label: s, copy: n, children: r }) {
  const [i, l] = k.useState(!1), o = async (d) => {
    await navigator.clipboard?.writeText(d), l(!0), window.setTimeout(() => l(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-h-8 saas:grid-cols-[7.5rem_minmax(0,1fr)_2rem] saas:items-center saas:gap-x-2", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums saas:[overflow-wrap:anywhere]", children: r }),
    n !== void 0 && /* @__PURE__ */ e.jsx("dd", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": i ? a("Copied") : a("Copy :text", { text: r }), onClick: () => o(n), children: i ? /* @__PURE__ */ e.jsx(Ca, {}) : /* @__PURE__ */ e.jsx(ka, {}) }) })
  ] });
}
function ns({ invoice: s, history: n }) {
  const r = ({ method: l, status: o }) => {
    const d = l === "midtrans";
    switch (o) {
      case "paid":
        return a(d ? "Paid online" : "Paid by bank transfer");
      case "review":
        return a(d ? "Payment in review" : "Proof sent, in review");
      case "refunded":
        return a("Payment refunded");
      default:
        return a(d ? "Payment not accepted" : "Proof not accepted");
    }
  }, i = [
    { what: a("Invoice issued"), when: s.issued },
    ...[...n].reverse().map((l) => ({ what: r(l), when: l.day, more: l.refunded > 0 ? a("Refunded: :amount", { amount: $(l.refunded, l.currency) }) : void 0 })),
    ...s.status === "void" ? [{ what: a("No longer valid") }] : []
  ];
  return /* @__PURE__ */ e.jsx("ol", { className: "saas:ml-1 saas:text-sm", children: i.map(({ what: l, when: o, more: d }, p) => /* @__PURE__ */ e.jsxs("li", { className: "saas:relative saas:border-l saas:border-border saas:pb-5 saas:pl-5 saas:last:border-transparent saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", className: `saas:absolute saas:top-1.5 saas:-left-1 saas:size-2 saas:rounded-full ${p === i.length - 1 ? "saas:bg-foreground" : "saas:bg-muted-foreground"}` }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:font-medium", children: l }),
    o && /* @__PURE__ */ e.jsx("p", { className: "saas:text-muted-foreground", children: S(o) }),
    d && /* @__PURE__ */ e.jsx("p", { children: d })
  ] }, p)) });
}
function rs({ workspaces: s, creating: n }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [r, i] = k.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: a("Workspaces"),
        description: n.why ?? a("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(t.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: s, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(v.Link, { href: w(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Your role"), cell: (l) => L(l.role) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(E, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(t.Dialog, { open: r, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(ra, {})
    ] }) })
  ] });
}
function is({ url: s, workspace: n, owner: r, people: i, invitations: l, may: o }) {
  const [d, p] = k.useState(null), c = () => p(null), x = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, h = { ...i, rows: i.page === 1 ? [{ id: 0, ...r, ...x }, ...i.rows] : i.rows, total: i.total + 1 }, f = (u) => [
    ...u.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...u.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...u.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && u.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...u.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], m = h.rows.some((u) => f(u).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(t.Button, { size: "sm", onClick: () => p({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Ha, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(W, { list: h, empty: null, columns: [
        { label: a("Person"), cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(ls, { ...u }),
          u.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: u.by }) })
        ] }) },
        { label: a("Role"), cell: (u) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          L(u.role),
          u.offered && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...m ? [{
          label: a("Actions"),
          action: !0,
          cell: (u) => f(u).length > 0 && /* @__PURE__ */ e.jsx(ke, { of: u.name, items: f(u).map(({ label: b, what: g }) => ({ label: b, destructive: g === "remove", onSelect: () => p({ what: g, who: u }) })) })
        }] : []
      ] })
    ] }),
    l !== null && l.total > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(W, { list: l, empty: null, columns: [
        { label: a("Email address"), cell: (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.email }) },
        { label: a("Role"), cell: (u) => L(u.role) },
        { label: a("Invited by"), cell: (u) => u.by },
        { label: a("Works until"), cell: (u) => u.expired ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Expired") }) : S(u.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (u) => u.remove && /* @__PURE__ */ e.jsx(ke, { of: u.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => p({ what: "invite", email: u.email, role: u.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => p({ what: "revoke", invitation: u }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(os, { url: s, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: c }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(F, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: c, send: (u) => v.router.delete(`${s}/people/${d.invitation.id}`, u), children: a("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(F, { title: a("Remove :name?", { name: d.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: c, send: (u) => v.router.delete(`${s}/people/${d.who.id}`, u), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: n }),
      Ne(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(F, { title: a("Make :name a workspace admin?", { name: d.who.name }), action: a("Make workspace admin"), onClose: c, send: (u) => v.router.put(`${s}/people/${d.who.id}`, { role: "admin" }, u), children: a("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(F, { title: a("Make :name a member?", { name: d.who.name }), action: a("Make member"), onClose: c, send: (u) => v.router.put(`${s}/people/${d.who.id}`, { role: "member" }, u), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      Ne(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(F, { title: a("Offer :workspace to :name?", { workspace: n, name: d.who.name }), action: a("Send the offer"), onClose: c, send: (u) => v.router.post(`${s}/offer`, { member: d.who.id }, u), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(F, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: c, send: (u) => v.router.delete(`${s}/offer`, u), children: a("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const Ne = (s) => s.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: s.join(", ") })}`;
function ke({ of: s, items: n }) {
  return /* @__PURE__ */ e.jsxs(t.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(t.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: s }), children: /* @__PURE__ */ e.jsx(Sa, {}) }) }),
    /* @__PURE__ */ e.jsx(t.DropdownMenuContent, { align: "end", children: n.map(({ label: r, destructive: i, onSelect: l }) => /* @__PURE__ */ e.jsx(t.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: l, children: r }, r)) })
  ] });
}
function ls({ name: s, email: n, you: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s }),
    r && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      a("you"),
      ")"
    ] }),
    n && n !== s && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: n })
  ] });
}
function os({ url: s, admin: n, onClose: r, ...i }) {
  const l = v.useForm({ email: i.email, role: i.role }), o = (d) => {
    d.preventDefault(), l.post(`${s}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (d) => d || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address"), error: l.errors.email, children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: l.data.email, "aria-invalid": l.errors.email !== void 0, onChange: (d) => l.setData("email", d.target.value) }) }),
      n && /* @__PURE__ */ e.jsx(C, { id: "role", label: a("Role"), error: l.errors.role, help: l.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: l.data.role, onValueChange: (d) => l.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "member", children: L("member") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "admin", children: L("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function ds({ workspace: s, role: n, owner: r, people: i, invitations: l, invited: o, offer: d, things: p, may: c }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: w("workspaces") }, { label: s.name }]);
  const [x, h] = k.useState(null), [f, m] = k.useState(), u = w(`workspaces/${s.id}`), b = () => h(null), g = { preserveScroll: !0, onError: (j) => m(Object.values(j)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: w("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: L(n) }),
        menu: [
          ...c.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(Ia, {}), onSelect: () => h("rename") }] : [],
          ...c.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(Ue, {}), onSelect: () => h("off") }] : [],
          ...c.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(Da, {}), onSelect: () => h("leave") }] : [],
          ...c.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(qe, {}), destructive: !0, onSelect: () => h("delete") }] : []
        ],
        children: !s.active && /* @__PURE__ */ e.jsx(E, { ...s })
      }
    ),
    s.why && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        s.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      c.switchOn && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", className: "saas:mt-3", onClick: () => v.router.post(`${u}/switch`, { on: !0 }, g), children: a("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: S(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(t.Button, { onClick: () => h("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(P, { message: f }),
    p.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: p.map((j) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: j.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: j.total === 0 ? a("Nothing here yet.") : X(j) })
        ] }),
        j.list && j.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: j.list, children: a("Open") }) }),
        j.create && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(v.Link, { href: j.create, children: [
          /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, j.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(is, { url: u, workspace: s.name, owner: r, people: i, invitations: l, may: c }),
    x === "rename" && /* @__PURE__ */ e.jsx(cs, { name: s.name, url: u, onClose: b }),
    x === "off" && /* @__PURE__ */ e.jsx(F, { title: a("Switch :name off?", { name: s.name }), action: a("Switch off"), onClose: b, send: (j) => v.router.post(`${u}/switch`, { on: !1 }, j), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    x === "leave" && /* @__PURE__ */ e.jsxs(F, { title: a("Leave :name?", { name: s.name }), action: a("Leave"), destructive: !0, onClose: b, send: (j) => v.router.post(`${u}/leave`, {}, j), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    x === "take-over" && /* @__PURE__ */ e.jsx(F, { title: a("Take over :name?", { name: s.name }), action: a("Take it over"), onClose: b, send: (j) => v.router.post(`${u}/take-over`, {}, j), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    x === "delete" && /* @__PURE__ */ e.jsx(F, { title: a("Delete :name?", { name: s.name }), action: a("Delete"), destructive: !0, onClose: b, send: (j) => v.router.delete(u, j), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function cs({ name: s, url: n, onClose: r }) {
  const i = v.useForm({ name: s }), l = (o) => {
    o.preventDefault(), i.put(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (o) => o || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (o) => i.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: i.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function hs({ query: s, payments: n }) {
  t.useBreadcrumbs([{ label: a("Payments") }]);
  const r = (i) => {
    const l = { ...s, ...i };
    v.router.get(w("saas/payments"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Payments") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Payments"), description: a("What customers paid. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (i) => r({ search: i }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.status ?? "all", onValueChange: (i) => r({ status: i === "all" ? null : i }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-60", "aria-label": a("Status"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All payments") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "review", children: a("To review") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "pending", children: a("Not paid yet") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "paid", children: a("Paid") }),
          s.status === "back" && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "back", children: a("Went back at Midtrans") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "refunded", children: a("Refunded, all or a part") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "failed", children: a("Rejected, replaced or not paid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: n, empty: s.search || s.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/payments/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(pe, { customer: i.customer, link: !1 }) })
        ] })
      },
      { label: a("Description"), cell: ee },
      { label: a("Amount"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: $(i.amount, i.currency) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: aa(i.method) })
      ] }) },
      { label: a("Changed"), cell: (i) => S(i.day) },
      { label: a("Status"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(fe, { method: i.method, status: i.status }),
        i.refunded > 0 && i.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("Refunded: :amount", { amount: $(i.refunded, i.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function us({ payment: s, customer: n, plan: r, labels: i, onClose: l }) {
  const o = w(`saas/payments/${s.id}/refund`), d = s.status === "review", p = v.useForm({ amount: String(s.left), end: "", reason: "" }), { data: c } = p, x = p.errors, h = { amount: M(c.amount), ...s.has && c.end && { end: c.end === "yes" } }, f = G(`${o}/impact`, { end: h.end === !0 }, p.errors), m = (u) => {
    u.preventDefault(), p.transform(({ reason: b }) => ({ ...h, refunded: s.refunded, reason: b, confirmed: f })), p.post(o, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (u) => u || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Money back to :customer", { customer: n }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s.method === "midtrans" ? a("Give the money back in Midtrans first. Here you only note that it went back, and the customer gets a mail.") : a("Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: m, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "amount",
          label: a("How much went back"),
          error: x.amount,
          help: d ? a("All of it, as nobody approved this payment. They get nothing for it.") : a(":amount at most.", { amount: $(s.left, s.currency) }),
          children: /* @__PURE__ */ e.jsx(
            t.Input,
            {
              id: "amount",
              type: "number",
              min: 1,
              max: s.left,
              step: 1,
              inputMode: "numeric",
              required: !0,
              readOnly: d,
              value: c.amount,
              "aria-invalid": x.amount !== void 0,
              onChange: (u) => p.setData("amount", u.target.value)
            }
          )
        }
      ),
      s.has && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "end",
          label: a("What happens with the plan"),
          error: x.end,
          help: s.has === "next" ? a("This paid for the period after the one they have.") : s.has === "credit" ? a("They bought the plan they have now with credit from this payment.") : a("They have :plan now with this payment.", { plan: r }),
          children: /* @__PURE__ */ e.jsx(K, { id: "end", value: c.end, empty: a("Choose"), onChange: (u) => p.setData("end", u), options: s.has === "next" ? [["no", a("They keep the next period")], ["yes", a("The next period doesn't come, and the plan is cancelled")]] : [["no", a("They keep the plan")], ["yes", a("The plan ends now")]] })
        }
      ),
      (s.has === "now" || s.has === "credit") && c.end === "yes" && /* @__PURE__ */ e.jsx(xe, { impact: f, labels: i }),
      /* @__PURE__ */ e.jsx(z, { value: c.reason, onChange: (u) => p.setData("reason", u), error: x.reason }),
      /* @__PURE__ */ e.jsx(P, { message: x.confirmed ?? x.refunded }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: p.processing || f === null || s.has !== null && c.end === "", children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ms({ payment: s, invoice: n, shorter: r, customer: i, has: l, labels: o, may: d }) {
  t.useBreadcrumbs([{ label: a("Payments"), href: w("saas/payments") }, { label: s.invoice }]);
  const [p, c] = k.useState(null), [x, h] = k.useState(!1), [f, m] = k.useState(""), u = w(`saas/payments/${s.id}`), b = $(s.amount, s.currency), g = s.status === "review", j = s.midtrans, D = g && d.review && (j === null || j.replaces || j.came && !j.wentBack && j.ownMode && n.status === "open"), I = g && d.review && (j === null || j.stuck), H = s.left > 0 && d.refund;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s.invoice }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Payment of :number", { number: s.invoice }), description: ee(s), actions: d.invoices && /* @__PURE__ */ e.jsx(ie, { href: w(`saas/invoices/${n.id}/print`), number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(g && !j ? "Is the money there?" : "Payment") }),
          g && !j && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") }),
          g && j?.came && !j.wentBack && /* @__PURE__ */ e.jsx(t.CardDescription, { children: j.replaces ? a("This invoice was paid twice, and the first payment went back. Approve this one in its place, or give it back.") : n.status === "open" && j.ownMode ? a("The money is at Midtrans, and it could not be settled by itself. Approve it, or give it back.") : a("The money is at Midtrans, and this invoice can't be paid any more. Give it back.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(ge, { facts: [
            [a("Status"), /* @__PURE__ */ e.jsx(fe, { method: s.method, status: s.status })],
            [a("Amount"), b],
            ...s.refunded > 0 ? [[a("Refunded"), $(s.refunded, s.currency)]] : [],
            ...s.account ? [[a("To the account"), `${s.account.bank} ${s.account.number}, ${s.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              d.customers ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${i.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: i.name }) : i.name,
              " (",
              i.email,
              ")"
            ] })],
            [a("Name on the invoice"), s.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              d.invoices ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/invoices/${n.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: n.number }) : n.number,
              /* @__PURE__ */ e.jsx(Z, { state: n.state })
            ] })],
            ...n.end ? [[a("Paid until"), S(n.end)]] : []
          ] }),
          s.message && /* @__PURE__ */ e.jsx(C, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.message }) }),
          g && l && !j?.replaces && /* @__PURE__ */ e.jsx(T, { children: l.status === "grace" ? l.held ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: l.name }) : a("The period of :plan is over, and they keep it until :day. The new period follows on that one.", { plan: l.name, day: S(l.end ?? "") }) : n.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: l.name, day: S(l.end ?? "") }) : l.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: l.name, day: S(l.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: l.name }) })
        ] }),
        r > 0 && /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as they kept their plan for that long after the last one ended.", { count: r }) }) }),
        (D || I || H) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          D && /* @__PURE__ */ e.jsx(t.Button, { onClick: () => c("approve"), children: a("Approve") }),
          I && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => c("reject"), children: a("Reject") }),
          H && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => h(!0), children: a("Money went back") })
        ] })
      ] }),
      j ? /* @__PURE__ */ e.jsx(xs, { payment: s, online: j, waits: g }) : /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { children: [
          s.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${u}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${u}/proof`, alt: a("The proof of :customer", { customer: i.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          s.proof === "pdf" && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${u}/proof`, children: a("Download the PDF") }) }),
          s.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    x && /* @__PURE__ */ e.jsx(us, { payment: s, customer: i.name, plan: s.plan, labels: o, onClose: () => h(!1) }),
    p && /* @__PURE__ */ e.jsx(
      F,
      {
        title: p === "approve" ? a("Approve :amount?", { amount: b }) : a("Reject this payment?"),
        action: a(p === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: p === "reject",
        onClose: () => c(null),
        more: /* @__PURE__ */ e.jsx(C, { id: "note", label: a(p === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "note", rows: 3, maxLength: 500, value: f, onChange: (y) => m(y.target.value) }) }),
        send: (y) => v.router.post(`${u}/${p}`, { note: f }, y),
        children: p === "approve" && j?.replaces ? a("This payment takes the place of the one that went back. The plan of :customer stays as it is.", { customer: i.name }) : p === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: i.name, plan: s.plan }) : j ? a("Only when you are sure that nothing was paid. :customer can pay in another way then.", { customer: i.name }) : a(":customer can send another proof. This one is deleted.", { customer: i.name })
      }
    )
  ] });
}
function xs({ payment: s, online: n, waits: r }) {
  const i = n.amount && (Number(n.amount) !== s.amount || n.currency !== s.currency) ? $(Number(n.amount), n.currency ?? s.currency) : null, l = n.unrecorded || r && n.back !== 0;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: "Midtrans" }) }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
      n.sandbox && /* @__PURE__ */ e.jsx(T, { children: a("This is a test in the sandbox of Midtrans: there is no real money.") }),
      n.stuck && /* @__PURE__ */ e.jsx(T, { children: a("Midtrans can't say what became of this payment. Look for the order there. If nothing was paid, reject it here.") }),
      r && !n.came && !n.stuck && /* @__PURE__ */ e.jsx(T, { children: a("Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.") }),
      n.came && i && /* @__PURE__ */ e.jsx(T, { children: a("Another amount came than the invoice asks: :amount.", { amount: i }) }),
      l && /* @__PURE__ */ e.jsxs(T, { children: [
        n.back === null ? a('Midtrans says that a part of this money went back. Look there how much, and note it here with "Money went back".') : a('Midtrans says that :amount of this money went back. Note it here with "Money went back".', { amount: $(n.back, s.currency) }),
        n.unrecorded && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " ",
          a("Until then they get no credit for it.")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ge, { facts: [
        [a("Status at Midtrans"), n.status ?? a("No way to pay chosen yet")],
        ...n.type ? [[a("Way to pay"), n.type.replaceAll("_", " ")]] : [],
        [a("Order at Midtrans"), n.order],
        ...n.transaction ? [[a("Transaction"), n.transaction]] : []
      ] })
    ] })
  ] });
}
const te = () => a("Then you have what comes without a plan.");
function ps({ url: s, version: n, plan: r, renews: i, has: l, lost: o, products: d, may: p, labels: c, features: x, invoice: h, billTo: f, contact: m, impersonating: u }) {
  t.useBreadcrumbs([{ label: a("Plan") }]);
  const [b, g] = k.useState(null), j = d.some(({ prices: I }) => I.some(({ price: H }) => H > 0)) && !h?.waits && (!i || r?.then === "never"), D = r !== null && Object.keys(o).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    u && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    h && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: h.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: h.waits ? a("You get an email about :number when we have checked it.", { number: h.number }) : a(":number: :total, by :day.", { number: h.number, total: $(h.total, h.currency), day: S(h.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: h.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: h.url, children: h.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? a("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(fs, { plan: r, renews: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(la, { items: l }),
        D && /* @__PURE__ */ e.jsx(oa, { lost: o, labels: c, features: x, later: !0 })
      ] }),
      !u && (p.keep || p.cancel) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:gap-2", children: [
        p.keep && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => g({ what: "keep" }), children: r?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        p.cancel && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => g({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        j && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(js, { contact: m }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: d.map((I) => /* @__PURE__ */ e.jsx(vs, { product: I, mine: r?.product === I.id, readOnly: u, onChoose: (H, y) => g({ what: H, product: I, interval: y }) }, I.id)) })
    ] }),
    b && /* @__PURE__ */ e.jsx(bs, { choice: b, url: s, version: n, plan: r, labels: c, features: x, billTo: f, renews: i, open: h?.number, onClose: () => g(null) })
  ] });
}
function fs({ plan: s, renews: n }) {
  if (s.status === "grace" && s.held) return a("Your period is over. You keep what you have while we look at your payment.");
  if (s.then === "held") return a("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: S(s.end ?? "") });
  if (s.over) return a("This period is over. What comes next starts within a few minutes.");
  if (s.then === "never") return a("It has no end date.");
  const r = S((s.status === "grace" ? s.graceEnd : s.end) ?? "");
  return s.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s.end && a("Your period ended on :day.", { day: S(s.end) }),
    " ",
    a("You keep what you have until :day.", { day: r }),
    " ",
    s.then === "next" ? a("Then you get :plan.", { plan: s.next?.name ?? "" }) : te()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: r }),
    " ",
    gs(s, n)
  ] });
}
function gs({ then: s, next: n, graceDays: r, paidUntil: i, cancelled: l }, o) {
  switch (s) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: S(i ?? "") })}${l ? ` ${te()}` : ""}`;
    case "next":
      return n?.free ? a("Then you get :plan.", { plan: n.name }) : o ? a("Then you get :plan. You get an invoice for it before that day.", { plan: n?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: n?.name ?? "" });
    case "grace":
      return o ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: r }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return te();
  }
}
function la({ items: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: s.map(({ label: n, feature: r, value: i }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? _(i === 1) : Y(i) })
  ] }, n)) });
}
function js({ contact: s }) {
  return s === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    s.url ? /* @__PURE__ */ e.jsx("a", { href: s.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: s.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: s.text })
  ] });
}
const ne = (s, n, r) => s === 0 ? a("Free") : n === "year" ? a(":price a year", { price: $(s, r) }) : a(":price a month", { price: $(s, r) });
function vs({ product: s, mine: n, readOnly: r, onChoose: i }) {
  const { options: l, prices: o, currency: d } = s, p = (c, x) => {
    const h = c === "trial" ? a("Try it for :count days", { count: s.trialDays }) : a(c === "start" ? "Take this plan" : c === "buy" ? "Buy" : "Take it after this period");
    return (c === "buy" || c === "next") && new Set(o.map((f) => ne(f.price, f.interval, d))).size > 1 ? `${h} (${a(x === "year" ? "By the year" : "By the month")})` : h;
  };
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: s.name }),
        n && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: c, interval: x }) => ne(c, x, d)))].map((c) => /* @__PURE__ */ e.jsx("p", { children: c }, c)) }),
      o.some(({ price: c, credit: x, total: h }) => h > c - x) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      s.description && /* @__PURE__ */ e.jsx(t.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.description })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(la, { items: s.includes }) }),
    !r && l.length > 0 && /* @__PURE__ */ e.jsx(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: l.map(({ what: c, interval: x }) => /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: c === "next" || c === "trial" && l.some((h) => h.what === "buy") ? "outline" : "default", "aria-label": `${s.name}: ${p(c, x)}`, onClick: () => i(c, x), children: p(c, x) }, c + x)) })
  ] });
}
function oa({ lost: s, labels: n, features: r, later: i = !1 }) {
  const l = Object.entries(s).map(([d, p]) => r.includes(d) ? n[d] : `${n[d]}: ${p}`).join(", "), o = Object.keys(s).some((d) => !r.includes(d));
  return /* @__PURE__ */ e.jsxs(T, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      i ? a("As things are now, this goes out of use then: :things.", { things: l }) : a("This goes out of use: :things.", { things: l }),
      " ",
      a("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: a(i ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function bs({ choice: { what: s, product: n, interval: r }, url: i, version: l, plan: o, labels: d, features: p, billTo: c, renews: x, open: h, onClose: f }) {
  const [m, u] = k.useState(c ?? { name: "", address: "", taxNumber: "" }), [b, g] = k.useState({}), j = { product: n?.id, interval: r }, D = G(`${i}/${s}/impact`, j, b), I = n?.name ?? o?.name ?? "", H = o?.end ? S(o.end) : "", y = n?.prices.find((A) => A.interval === r), N = h ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: h }) : "", O = {
    trial: { title: a("Try :plan?", { plan: I }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: n?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: I }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: I }),
      action: a("Make the invoice"),
      text: [
        y ? a("You get an invoice of :total, for :period.", { total: $(y.total, n?.currency ?? ""), period: a(r === "year" ? "a year" : "a month") }) : "",
        y && y.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: $(y.price, n?.currency ?? ""), credit: $(y.credit, n?.currency ?? "") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: H }) : a("The plan starts when we have your payment, in place of what you have."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        y && y.shorter > 0 ? a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: y.shorter }) : "",
        N
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: I }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: H, plan: I }), y && y.price > 0 ? x ? a("It costs :price. You get an invoice before that day.", { price: ne(y.price, y.interval, n?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: ne(y.price, y.interval, n?.currency ?? "") }) : a("It costs nothing."), N, a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: I }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: o?.paidUntil ? S(o.paidUntil) : H }), te(), h ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: h }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: I }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[s];
  return /* @__PURE__ */ e.jsx(
    F,
    {
      title: O.title,
      action: O.action,
      back: a("Back"),
      destructive: s === "cancel",
      ready: D !== null,
      onClose: f,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        D !== null && Object.keys(D).length > 0 && /* @__PURE__ */ e.jsx(oa, { lost: D, labels: d, features: p, later: s === "next" || s === "cancel" || s === "buy" }),
        s === "buy" && /* @__PURE__ */ e.jsx(ys, { to: m, onChange: u })
      ] }),
      send: (A) => v.router.post(`${i}/${s}`, { ...j, version: l, confirmed: D, ...s === "buy" && m }, { ...A, onError: (ae) => {
        g(ae), A.onError(ae);
      } }),
      children: O.text.filter(Boolean).join(" ")
    }
  );
}
function ys({ to: s, onChange: n }) {
  const r = (i) => ({ id: i, value: s[i], onChange: (l) => n({ ...s, [i]: l.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function ws(s) {
  return /* @__PURE__ */ e.jsx(Cs, { ...s }, s.version);
}
function Cs({ version: s, plans: n, trials: r, graceDays: i, renewalDays: l, reminderDays: o, people: d, settingsNav: p }) {
  t.useBreadcrumbs([{ label: a("Settings"), href: w("settings") }, { label: a("Plan rules") }]);
  const c = v.useForm({ plans: n, trials: r, graceDays: String(i), renewalDays: String(l), reminderDays: String(o), reason: "" }), { data: x } = c, h = c.errors, f = () => {
    c.transform((u) => ({ ...u, version: s, graceDays: M(u.graceDays), renewalDays: M(u.renewalDays), reminderDays: M(u.reminderDays) })), c.put(w("settings/plans"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(c.isDirty, f);
  const m = (u, b, g) => ({
    id: u,
    type: "number",
    min: b,
    max: g,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: x[u],
    "aria-invalid": h[u] !== void 0,
    onChange: (j) => c.setData(u, j.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: p, current: "plans", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), f();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            R,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: x.plans,
              onChange: (u) => c.setData("plans", u)
            }
          ),
          /* @__PURE__ */ e.jsx(P, { message: h.plans }),
          n && !x.plans && /* @__PURE__ */ e.jsxs(T, { children: [
            d.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: d.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !n && x.plans && d.all > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            d.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: d.all }),
            " ",
            d.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              d.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: d.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(R, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: x.trials, onChange: (u) => c.setData("trials", u) }),
          r && !x.trials && d.trialing > 0 && /* @__PURE__ */ e.jsx(T, { children: d.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: d.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "renewalDays", label: a("Send the invoice, days before the end"), error: h.renewalDays, help: a("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(t.Input, { ...m("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(C, { id: "reminderDays", label: a("Send a reminder, days before the end"), error: h.reminderDays, help: a("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(t.Input, { ...m("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(C, { id: "graceDays", label: a("Days of grace"), error: h.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(t.Input, { ...m("graceDays", 0, 365) }) }),
          M(x.graceDays) !== i && d.grace > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            d.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: d.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: x.reason, onChange: (u) => c.setData("reason", u), error: h.reason }),
        /* @__PURE__ */ e.jsx(P, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const Se = (s) => s.trim() === "" ? null : M(s) ?? s;
function Ns(s) {
  return /* @__PURE__ */ e.jsx(ks, { ...s }, s.product.version);
}
function ks({ id: s, product: n, customers: r, list: i }) {
  const l = s === null ? a("New plan") : n.name;
  t.useBreadcrumbs([i ? { label: a("Plans"), href: w("saas/products") } : { label: a("Plans") }, { label: l }]);
  const o = v.useForm({
    name: n.name,
    description: n.description,
    active: n.active,
    monthly: n.monthly === null ? "" : String(n.monthly),
    yearly: n.yearly === null ? "" : String(n.yearly),
    trial: String(n.trial),
    includes: Object.fromEntries(n.includes.map(({ key: h, to: f, value: m }) => [h, { to: f, value: m === null ? "" : String(m) }]))
  }), { data: d } = o, p = o.errors, c = () => {
    o.transform((h) => ({
      ...h,
      version: n.version,
      monthly: Se(h.monthly),
      yearly: Se(h.yearly),
      trial: M(h.trial),
      includes: Object.fromEntries(Object.entries(h.includes).map(([f, { to: m, value: u }]) => [f, { to: m, value: M(u) }]))
    })), s === null ? o.post(w("saas/products")) : o.put(w(`saas/products/${s}`));
  };
  t.useUnsavedChanges(o.isDirty, c);
  const x = (h, f) => o.setData("includes", { ...d.includes, [h]: { to: "default", value: "", ...d.includes[h], ...f } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
    h.preventDefault(), c();
  }, children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: l }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: l, back: i ? { href: w("saas/products"), label: a("Back to plans") } : void 0 }),
    s !== null && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        r === 1 ? a("1 customer has this plan now.") : a(":count customers have this plan now.", { count: r }),
        " ",
        a("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: a("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Plan") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: p.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 100, value: d.name, "aria-invalid": p.name !== void 0, onChange: (h) => o.setData("name", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(C, { id: "description", label: a("Description"), error: p.description, children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: d.description, "aria-invalid": p.description !== void 0, onChange: (h) => o.setData("description", h.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((h) => /* @__PURE__ */ e.jsx(
          C,
          {
            id: h,
            label: h === "monthly" ? a("Price a month (:currency)", { currency: n.currency }) : a("Price a year (:currency)", { currency: n.currency }),
            error: p[h],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(t.Input, { id: h, type: "number", min: 0, step: 1, inputMode: "numeric", value: d[h], "aria-invalid": p[h] !== void 0, onChange: (f) => o.setData(h, f.target.value) })
          },
          h
        )) }),
        /* @__PURE__ */ e.jsx(C, { id: "trial", label: a("Days of trial"), error: p.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: d.trial, "aria-invalid": p.trial !== void 0, onChange: (h) => o.setData("trial", h.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(t.Switch, { id: "active", checked: d.active, onCheckedChange: (h) => o.setData("active", h) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "active", className: "saas:font-normal", children: a("Sold") }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: a("Off: nobody gets it any more. Who has it keeps it, also for the next periods.") })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What it includes") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("For all the workspaces a customer owns. A limit set on a customer's own page comes before the one here.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.includes.map(({ key: h, label: f, feature: m, everyone: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `include-${h}`, children: f }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(t.Select, { value: d.includes[h]?.to, onValueChange: (b) => x(h, { to: b }), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `include-${h}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: m ? _(u === 1) : Y(u) }) }),
              m ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          d.includes[h]?.to === "number" && /* @__PURE__ */ e.jsx(
            t.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: f }),
              value: d.includes[h]?.value ?? "",
              "aria-invalid": p[`includes.${h}.value`] !== void 0,
              onChange: (b) => x(h, { value: b.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(P, { message: p[`includes.${h}.to`] ?? p[`includes.${h}.value`] })
      ] }, h)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(P, { message: p.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function Ss({ monthly: s, yearly: n, currency: r, trial: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: $(s, r) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: $(n, r) }) }),
    s === null && n === null && a("No price"),
    i > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: i }) })
  ] });
}
function Ts({ products: s, may: n }) {
  t.useBreadcrumbs([{ label: a("Plans") }]);
  const [r, i] = k.useState(null), [l, o] = k.useState(!1), d = (c, x) => {
    const h = s.map((f) => f.id);
    h.splice(x, 0, ...h.splice(c, 1)), v.router.put(w("saas/products/order"), { ids: h }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, p = /* @__PURE__ */ e.jsx(t.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(v.Link, { href: w("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(re, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: n.create ? p : void 0 }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: { rows: s, total: s.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (c) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.update ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/products/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.name }),
          !c.active && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          c.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: c.description })
        ] })
      },
      { label: a("Price"), cell: (c) => /* @__PURE__ */ e.jsx(Ss, { ...c }) },
      { label: a("Includes"), cell: (c) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: de(c.includes) }) },
      { label: a("Customers"), cell: (c) => c.customers },
      ...n.update || n.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (c) => {
          const x = s.indexOf(c);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            n.delete && !c.used && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: c.name }), onClick: () => i(c), children: /* @__PURE__ */ e.jsx(qe, {}) }),
            n.update && s.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || x === 0, "aria-label": a("Move :name up", { name: c.name }), onClick: () => d(x, x - 1), children: /* @__PURE__ */ e.jsx(wa, {}) }),
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || x === s.length - 1, "aria-label": a("Move :name down", { name: c.name }), onClick: () => d(x, x + 1), children: /* @__PURE__ */ e.jsx(ba, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    r && /* @__PURE__ */ e.jsx(
      F,
      {
        title: a("Delete :name?", { name: r.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => i(null),
        send: (c) => v.router.delete(w(`saas/products/${r.id}`), c),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function Ds({ usage: s }) {
  return t.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: s.map(({ key: n, ...r }) => /* @__PURE__ */ e.jsx(Is, { ...r }, n)) }),
    s.filter(({ waiting: n }) => n.total > 0).map(({ key: n, label: r, waiting: i }) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Not in use: :things", { things: r }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(W, { list: i, empty: null, columns: [
        { label: a("Name"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.title }) },
        { label: a("What you can do"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: l.why }) }
      ] })
    ] }, n))
  ] });
}
function Is({ label: s, limit: n, total: r, inUse: i }) {
  const l = n === null ? 0 : n === 0 ? 100 : Math.min(100, r / n * 100), o = n !== null && r >= n;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s }),
      r !== i && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a(":used in use, :waiting not in use", { used: i, waiting: r - i }) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? r : a(":used of :limit", { used: r, limit: n }) }),
      n === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${l}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? r > n ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: n - r }) })
      ] })
    ] })
  ] });
}
function $s({ query: s, entities: n, workspaces: r }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const i = (l) => {
    const o = { ...s, ...l };
    v.router.get(w("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.state ?? "all", onValueChange: (l) => i({ state: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(W, { list: r, empty: s.search || s.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: a("People"), cell: (l) => l.people },
      ...n.map((l) => ({ label: l.label, cell: (o) => X(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(E, { ...l }) }
    ] }) })
  ] });
}
function Ps({ workspace: s, people: n, entities: r, may: i, self: l }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: w("saas/workspaces") }, { label: s.name }]);
  const [o, d] = k.useState(null), [p, c] = k.useState(!1), x = w(`saas/workspaces/${s.id}`), h = i.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: w("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...h ? [{
            label: s.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Ue, {}),
            destructive: !s.staff,
            onSelect: () => d({ url: `${x}/switch`, name: s.name, on: s.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(ya, {}), onSelect: () => c(!0) }] : [],
          ...i.log ? [{ label: a("What staff changed"), href: w(`activity?type=workspace&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Ge, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(E, { ...s })
      }
    ),
    l && i.switch && /* @__PURE__ */ e.jsx(T, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${s.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: s.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s.owner.name }),
        s.owner.email !== s.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: s.owner.email })
      ] })
    ] }),
    r.map((f) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: f.label }) }),
      /* @__PURE__ */ e.jsx(W, { list: f, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (m) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.title }) },
        { label: a("State"), cell: (m) => /* @__PURE__ */ e.jsx(E, { ...m }) },
        ...h ? [{
          label: a("Actions"),
          action: !0,
          cell: (m) => /* @__PURE__ */ e.jsx(
            t.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": m.staff ? a("Switch :name on again", { name: m.title }) : a("Switch :name off", { name: m.title }),
              onClick: () => d({ url: `${x}/${f.key}/${m.id}/switch`, name: m.title, on: m.staff, whole: !1 }),
              children: m.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, f.key)),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(W, { list: n, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (f) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: f.name }),
          f.email !== f.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: f.email })
        ] }) },
        { label: a("Role"), cell: (f) => f.invited ? a(":role, invited", { role: L(f.role) }) : L(f.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(Bs, { switching: o, onClose: () => d(null) }),
    p && /* @__PURE__ */ e.jsx(Hs, { workspace: s, url: `${x}/transfer`, labels: Object.fromEntries(r.map((f) => [f.key, f.label])), onClose: () => c(!1) })
  ] });
}
function Bs({ switching: { url: s, name: n, on: r, whole: i }, onClose: l }) {
  const o = v.useForm({ on: r, reason: "" }), d = (p) => {
    p.preventDefault(), o.post(s, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (p) => p || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: r ? a("Switch :name on again?", { name: n }) : a("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        a(r ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (p) => o.setData("reason", p), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: o.processing, children: a(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Hs({ workspace: s, url: n, labels: r, onClose: i }) {
  const l = v.useForm({ email: "", reason: "" }), o = l.errors, d = G(`${n}/impact`, { email: l.data.email }, l.errors), p = Object.entries(d ?? {}), c = (x) => {
    x.preventDefault(), l.transform((h) => ({ ...h, confirmed: d })), l.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (x) => x || i(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Transfer :name", { name: s.name }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: s.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (x) => l.setData("email", x.target.value) }) }),
      p.length > 0 && /* @__PURE__ */ e.jsx(T, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: p.map(([x, h]) => `${r[x] ?? a("Workspaces")}: ${h}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(z, { value: l.data.reason, onChange: (x) => l.setData("reason", x), error: o.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing || d === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
da({
  pages: {
    "Saas/Customers/Index": za,
    "Saas/Customers/Show": Ka,
    "Saas/Products/Index": Ts,
    "Saas/Products/Edit": Ns,
    "Saas/Workspaces/Index": $s,
    "Saas/Workspaces/Show": Ps,
    "Saas/Invoices/Index": Ja,
    "Saas/Invoices/Show": Qa,
    "Saas/Payments/Index": hs,
    "Saas/Payments/Show": ms,
    "Saas/Access": Wa,
    "Saas/PlanRules": ws,
    "Saas/Billing": Oa,
    // Customers
    "Saas/Home": Xa,
    "Saas/MyWorkspaces/Index": rs,
    "Saas/MyWorkspaces/Show": ds,
    "Saas/Plan": ps,
    "Saas/MyInvoices/Index": es,
    "Saas/MyInvoices/Show": as,
    "Saas/Usage": Ds,
    "Saas/Invitation": Za
  }
});
