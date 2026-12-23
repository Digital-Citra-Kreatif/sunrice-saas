function A() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function ge(t) {
  const n = A();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [i, r] of Object.entries(t.pages ?? {}))
    n.registerPage(i, r);
  for (const [i, r] of Object.entries(t.lazyPages ?? {}))
    n.registerPageLoader(i, r);
}
function s(t, n = {}) {
  return A().t(t, n);
}
function b(t = "") {
  return A().adminUrl(t);
}
const Y = globalThis.Sunrice;
if (!Y) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = Y.modules["react/jsx-runtime"], K = globalThis.Sunrice;
if (!K) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const a = K.modules["@imajiner/admin-sdk/ui"], X = globalThis.Sunrice;
if (!X) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const g = X.modules["@inertiajs/react"], q = globalThis.Sunrice;
if (!q) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const v = q.modules.react, be = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ve(t, n, i = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: be(t),
    size: 24,
    node: n,
    ...i.length > 0 ? { aliases: i } : {}
  };
}
const we = (t) => {
  let n = "", i = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      i = n.length > 0;
      continue;
    }
    n.length === 0 ? n += r.toLowerCase() : n += i ? r.toUpperCase() : r, i = !1;
  }
  return n;
}, ye = (t) => {
  const n = we(t);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, z = (...t) => {
  const n = /* @__PURE__ */ new Set();
  for (const i of t)
    if (typeof i == "string")
      for (const r of i.split(/\s+/))
        r && n.add(r);
  return [...n].join(" ");
}, W = {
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
function I(t) {
  return t != null;
}
function Ce(t, n = {}) {
  const i = n.attributeNames ?? {}, r = (f) => i[f] ?? f, l = t.size ?? t.width ?? W.width, o = t.size ?? t.height ?? W.height, c = t.aliases?.filter((f) => typeof f == "string" && f.trim() !== "").map((f) => `lucide-${f}`) ?? [], d = [...t.name ? [`lucide-${t.name}`] : [], ...c], x = n.className?.split(" ").filter(Boolean) ?? [], j = n.includeDefaultClasses === !1 ? z(...x) : z("lucide", ...d, ...x);
  let h = n.strokeWidth ?? W["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const f = Number(h) * Number(t.size ?? t.width ?? W.width) / Number(n.size ?? n.width ?? W.width);
    Number.isFinite(f) && (h = f);
  }
  return [
    "svg",
    {
      ...Object.entries(W).reduce((f, [u, m]) => (f[r(u)] = m, f), {}),
      ..."color" in n && n.color && {
        [r("stroke")]: n.color
      },
      ..."size" in n && I(n.size) && {
        [r("width")]: n.size,
        [r("height")]: n.size
      },
      ..."width" in n && I(n.width) && {
        [r("width")]: n.width
      },
      ..."height" in n && I(n.height) && {
        [r("height")]: n.height
      },
      [r("stroke-width")]: h,
      ...j && {
        [r("class")]: j
      },
      [r("viewBox")]: `0 0 ${l} ${o}`,
      ...n.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    t.node.map((f) => {
      const [u, m, w] = f, y = n.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...m } : m;
      return w ? [u, y, w] : [u, y];
    })
  ];
}
function Ne(t, n = {}) {
  return Ce(t, {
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
const Se = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const n in t)
    if (Object.prototype.hasOwnProperty.call(t, n) && (n.startsWith("aria-") || n === "role" || n === "title") && t[n] != null)
      return !0;
  return !1;
}, ke = v.createContext({}), De = () => v.useContext(ke), Te = v.forwardRef(
  ({
    color: t,
    size: n,
    width: i,
    height: r,
    strokeWidth: l,
    absoluteStrokeWidth: o,
    nonScalingStroke: c,
    className: d = "",
    children: x,
    iconNode: j = [],
    icon: h = {
      node: j,
      aliases: [],
      size: 24
    },
    ...p
  }, f) => {
    const {
      size: u = 24,
      strokeWidth: m = 2,
      absoluteStrokeWidth: w = !1,
      nonScalingStroke: y = !1,
      color: de = "currentColor",
      className: he = ""
    } = De() ?? {}, ue = Se(p), [me, xe, fe = []] = Ne(h, {
      color: t ?? de,
      width: i ?? n ?? u,
      height: r ?? n ?? u,
      strokeWidth: l ?? m,
      absoluteStrokeWidth: o ?? w,
      nonScalingStroke: c ?? y,
      className: z(he, d),
      hasA11yProp: ue,
      attributes: p
    });
    return v.createElement(
      me,
      {
        ref: f,
        ...xe
      },
      [
        ...fe.map(([je, pe]) => v.createElement(je, pe)),
        ...Array.isArray(x) ? x : [x]
      ]
    );
  }
);
function N(t, n = [], i = []) {
  const r = typeof t == "string" ? ve(t, n, i) : t, l = v.forwardRef(
    ({ className: o, ...c }, d) => v.createElement(Te, {
      ref: d,
      icon: r,
      className: o,
      ...c
    })
  );
  return r.name && (l.displayName = ye(r.name)), l;
}
const Z = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
Z.node;
const He = N(Z), J = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
J.node;
const We = N(J), G = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
G.node;
const Q = N(G), ee = {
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
ee.node;
const $e = N(ee), se = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
se.node;
const F = N(se), ae = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
ae.node;
const te = N(ae), ne = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
ne.node;
const re = N(ne), le = {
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
le.node;
const Oe = N(le), ie = {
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
ie.node;
const Le = N(ie);
function D({ id: t, label: n, help: i, error: r, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: t, children: n }),
    l,
    i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: i }),
    /* @__PURE__ */ e.jsx(C, { message: r })
  ] });
}
function C({ message: t }) {
  return t ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: t }) : null;
}
function B({ value: t, onChange: n, error: i }) {
  return /* @__PURE__ */ e.jsx(D, { id: "reason", label: s("Reason"), error: i, help: s("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "reason", rows: 2, maxLength: 250, value: t, "aria-invalid": i !== void 0, onChange: (r) => n(r.target.value) }) });
}
function S({ children: t }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Le, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: t })
  ] });
}
function P(t, n, i) {
  const r = JSON.stringify(n), [l, o] = v.useState(null);
  return v.useEffect(() => {
    const c = new AbortController(), d = window.setTimeout(async () => {
      try {
        const x = document.cookie.split("; ").find((h) => h.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", j = await fetch(t, {
          method: "POST",
          body: r,
          signal: c.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(x) }
        });
        o({ body: r, errors: i, impact: j.ok ? { ...await j.json() } : {} });
      } catch {
        c.signal.aborted || o({ body: r, errors: i, impact: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(d), c.abort();
    };
  }, [t, r, i]), l?.body === r && l.errors === i ? l.impact : null;
}
function oe(t) {
  return /^\d+$/.test(t.trim()) ? Number(t) : null;
}
function M(t) {
  const [n = 0, i = 1, r = 1] = t.split("-").map(Number);
  return new Date(n, i - 1, r).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Be = ({ limits: t, features: n, customers: i }) => ({
  limits: Object.fromEntries(t.map(({ key: r, value: l }) => [r, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(t.filter(({ open: r }) => r !== null).map(({ key: r, open: l }) => [r, l === !0])),
  features: Object.fromEntries(n.map(({ key: r, state: l }) => [r, l])),
  customers: i,
  reason: ""
}), Ie = () => [
  { key: "create", label: s("Make workspaces"), help: s("Off: customers work in the workspaces they have now.") }
];
function ze(t) {
  return /* @__PURE__ */ e.jsx(Ae, { ...t }, t.version);
}
function Ae(t) {
  const { version: n, limits: i, features: r, customers: l, settingsNav: o } = t;
  a.useBreadcrumbs([{ label: s("Settings"), href: b("settings") }, { label: s("Access") }]);
  const c = g.useForm(Be(t)), d = c.errors, x = {
    version: n,
    limits: Object.fromEntries(Object.entries(c.data.limits).map(([u, { to: m, value: w }]) => [u, { to: m, value: oe(w) }])),
    open: c.data.open,
    features: c.data.features,
    customers: c.data.customers
  }, j = P(b("saas/access/impact"), x, c.errors), h = () => {
    c.transform((u) => ({ ...x, reason: u.reason, confirmed: j })), c.put(b("settings/access"), { preserveScroll: !0 });
  };
  a.useUnsavedChanges(c.isDirty, h);
  const p = (u, m) => c.setData("limits", { ...c.data.limits, [u]: { to: "number", value: "", ...c.data.limits[u], ...m } }), f = (u) => j?.[u] ?? 0;
  return /* @__PURE__ */ e.jsxs(a.SettingsLayout, { items: o, current: "access", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), h();
    }, children: [
      /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Access"), description: s("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: u, label: m, open: w }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `limit-${u}`, children: m }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(a.Select, { value: c.data.limits[u]?.to, onValueChange: (y) => p(u, { to: y }), children: [
                /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `limit-${u}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
                  /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
                ] })
              ] }),
              c.data.limits[u]?.to === "number" && /* @__PURE__ */ e.jsx(
                a.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": s("How many :things", { things: m }),
                  value: c.data.limits[u]?.value ?? "",
                  "aria-invalid": d[`limits.${u}.value`] !== void 0,
                  onChange: (y) => p(u, { value: y.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(C, { message: d[`limits.${u}.to`] ?? d[`limits.${u}.value`] })
          ] }),
          f(u) > 0 && /* @__PURE__ */ e.jsx(S, { children: f(u) === 1 ? s("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : s(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: f(u) }) }),
          w !== null && /* @__PURE__ */ e.jsx(
            E,
            {
              id: `open-${u}`,
              label: s("New ones can be added"),
              help: s("Off closes this for everyone. What is there already stays in use."),
              checked: c.data.open[u] === !0,
              onChange: (y) => c.setData("open", { ...c.data.open, [u]: y })
            }
          )
        ] }, u)) })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Off stops new ones only. Nothing that is there goes away, and staff can still do it.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:grid saas:gap-5", children: Ie().filter(({ key: u }) => u in l).map(({ key: u, label: m, help: w }) => /* @__PURE__ */ e.jsx(
          E,
          {
            id: `customers-${u}`,
            label: m,
            help: w,
            checked: c.data.customers[u] === !0,
            onChange: (y) => c.setData("customers", { ...c.data.customers, [u]: y })
          },
          u
        )) })
      ] }),
      r.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: u, label: m }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `feature-${u}`, children: m }),
            /* @__PURE__ */ e.jsxs(a.Select, { value: c.data.features[u], onValueChange: (w) => c.setData("features", { ...c.data.features, [u]: w }), children: [
              /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `feature-${u}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "everyone", children: s("Everyone has it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(C, { message: d[`features.${u}`] })
          ] }),
          f(u) > 0 && /* @__PURE__ */ e.jsx(S, { children: f(u) === 1 ? s("1 person loses it.") : s(":count people lose it.", { count: f(u) }) })
        ] }, u)) })
      ] }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(B, { value: c.data.reason, onChange: (u) => c.setData("reason", u), error: d.reason }),
        /* @__PURE__ */ e.jsx(C, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: c.processing || j === null, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function E({ id: t, label: n, help: i, checked: r, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(a.Switch, { id: t, checked: r, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(a.Label, { htmlFor: t, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: i })
    ] })
  ] });
}
function k({ list: t, columns: n, empty: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(a.Table, { children: [
      /* @__PURE__ */ e.jsx(a.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(a.TableRow, { children: n.map((r) => /* @__PURE__ */ e.jsx(a.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: r.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: r.label }) : r.label }, r.label)) }) }),
      /* @__PURE__ */ e.jsxs(a.TableBody, { className: "saas:max-lg:block", children: [
        t.rows.map((r) => /* @__PURE__ */ e.jsx(a.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((l, o) => {
          const c = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(a.TableCell, { className: c ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            c && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: l.cell(r) })
          ] }, l.label);
        }) }, r.id)),
        t.rows.length === 0 && /* @__PURE__ */ e.jsx(a.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(a.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: i }) })
      ] })
    ] }),
    t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: s(":count in total", { count: t.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: s("Page :page of :pages", { page: t.page, pages: t.pages }) }),
        /* @__PURE__ */ e.jsx(R, { href: t.previous, label: s("Previous page"), children: /* @__PURE__ */ e.jsx(We, {}) }),
        /* @__PURE__ */ e.jsx(R, { href: t.next, label: s("Next page"), children: /* @__PURE__ */ e.jsx(Q, {}) })
      ] })
    ] })
  ] });
}
function R({ href: t, label: n, children: i }) {
  return t === null ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: i }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: t, preserveScroll: !0, "aria-label": n, children: i }) });
}
function T({ active: t, state: n }) {
  return /* @__PURE__ */ e.jsx(a.Badge, { variant: t ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function $({ total: t, inUse: n }) {
  return t === n ? String(t) : s(":used of :total in use", { used: n, total: t });
}
function H(t) {
  switch (t) {
    case "owner":
      return s("Owner");
    case "admin":
      return s("Workspace admin");
    default:
      return s("Member");
  }
}
function Fe({ query: t, entities: n, customers: i }) {
  a.useBreadcrumbs([{ label: s("Customers") }]);
  const r = (l) => {
    const o = { ...t, ...l };
    g.router.get(b("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Customers") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Customers"), description: s("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: t.search, onSearch: (l) => r({ search: l }), placeholder: s("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: t.own ? "own" : "all", onValueChange: (l) => r({ own: l === "own" }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-56", "aria-label": s("Limits"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All customers") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(k, { list: i, empty: t.search || t.own ? s("No customer matches this.") : s("No customers yet. They appear here once they have an account."), columns: [
      {
        label: s("Customer"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/customers/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }),
          l.email !== l.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.email })
        ] })
      },
      { label: s("Workspaces they own"), cell: (l) => l.workspaces },
      ...n.map((l) => ({ label: l.label, cell: (o) => $(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("Limits"), cell: (l) => l.own ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "outline", children: s("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: s("Same as everyone") }) }
    ] }) })
  ] });
}
const O = (t) => t === null ? s("Unlimited") : String(t), L = (t) => s(t ? "On" : "Off");
function Pe({ customer: t, limits: n, features: i, suggested: r, workspaces: l, may: o, self: c }) {
  a.useBreadcrumbs([{ label: s("Customers"), href: b("saas/customers") }, { label: t.name }]);
  const [d, x] = v.useState(null), j = (h) => o.override && !c && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", "aria-label": s("Change :name", { name: h.label }), onClick: () => x(h), children: s("Change") });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: t.name,
        description: t.email === t.name ? void 0 : t.email,
        back: { href: b("saas/customers"), label: s("Back to customers") },
        menu: o.log ? [{ label: s("What staff changed"), href: b(`activity?type=customer&subject=${t.id}`), icon: /* @__PURE__ */ e.jsx(re, {}) }] : void 0
      }
    ),
    c && o.override && /* @__PURE__ */ e.jsx(S, { children: s("This is your own account. A colleague has to change its limits and features.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.map((h) => /* @__PURE__ */ e.jsx(
        _,
        {
          label: h.label,
          action: j(h),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s("May have: :limit", { limit: O(h.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              s("Has: :count", { count: $(h) })
            ] })
          ] }),
          children: h.own ? /* @__PURE__ */ e.jsx(V, { own: h.own }) : s("Same as everyone")
        },
        h.key
      )) })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map((h) => /* @__PURE__ */ e.jsxs(_, { label: h.label, action: j(h), value: /* @__PURE__ */ e.jsx(a.Badge, { variant: h.on ? "success" : "secondary", children: L(h.on) }), children: [
        h.everyone === "off" && /* @__PURE__ */ e.jsx("p", { children: s("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        h.own ? /* @__PURE__ */ e.jsx(V, { own: h.own, said: L(h.own.value === 1) }) : h.everyone !== "off" && s("Same as everyone")
      ] }, h.key)) })
    ] }),
    l && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(k, { list: l, empty: s("They are in no workspace yet."), columns: [
        { label: s("Workspace"), cell: (h) => /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/workspaces/${h.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: h.name }) },
        { label: s("Their role"), cell: (h) => H(h.role) },
        { label: s("State"), cell: (h) => /* @__PURE__ */ e.jsx(T, { ...h }) }
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsx(Me, { customer: t, item: d, suggested: r, labels: Object.fromEntries(n.map((h) => [h.key, h.label])), onClose: () => x(null) }, d.key)
  ] });
}
function _({ label: t, value: n, action: i, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: t }),
      /* @__PURE__ */ e.jsx("div", { children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r })
    ] }),
    i
  ] });
}
function V({ own: t, said: n }) {
  const i = { said: n ?? O(t.value), until: t.until ? M(t.until) : "", by: t.by ?? s("the system"), on: t.on ? M(t.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: t.until ? s("Set to :said until :until, by :by on :on.", i) : s("Set to :said with no end date, by :by on :on.", i) }),
    /* @__PURE__ */ e.jsx("p", { children: s("Reason: :reason", { reason: t.reason }) })
  ] });
}
function Me({ customer: t, item: n, suggested: i, labels: r, onClose: l }) {
  const o = "limit" in n ? n : null, c = o ? O(o.free) : L(n.everyone === "everyone"), d = b(`saas/customers/${t.id}/limits`), x = g.useForm({
    key: n.key,
    to: o ? "number" : n.on ? "off" : "on",
    value: o?.limit == null ? "" : String(o.limit),
    until: i,
    reason: ""
  }), j = x.errors, h = { key: x.data.key, to: x.data.to, value: oe(x.data.value), until: x.data.until }, p = P(`${d}/impact`, h, x.errors), f = Object.entries(p ?? {}), u = (m) => {
    m.preventDefault(), x.transform((w) => ({ ...w, ...h, confirmed: p })), x.post(d, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (m) => m || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o ? s("For :customer. May have now: :limit. Has: :count.", { customer: t.name, limit: O(o.limit), count: $(o) }) : s("For :customer. Now: :state.", { customer: t.name, state: L(n.on) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "to", label: s(o ? "May have" : "Set to"), error: j.to, children: /* @__PURE__ */ e.jsxs(a.Select, { value: x.data.to, onValueChange: (m) => x.setData("to", m), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          o ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("On") }),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(a.SelectItem, { value: "default", children: s("Same as everyone (:default)", { default: c }) })
        ] })
      ] }) }),
      o && x.data.to === "number" && /* @__PURE__ */ e.jsx(D, { id: "value", label: s("How many"), error: j.value, children: /* @__PURE__ */ e.jsx(
        a.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: x.data.value,
          "aria-invalid": j.value !== void 0,
          onChange: (m) => x.setData("value", m.target.value)
        }
      ) }),
      x.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        D,
        {
          id: "until",
          label: s("Last day"),
          error: j.until,
          help: x.data.until ? s("After that it is the same as everyone again: :default.", { default: c }) : s("It stays until staff change it."),
          children: [
            x.data.until !== null && /* @__PURE__ */ e.jsx(a.DatePicker, { id: "until", value: x.data.until, invalid: j.until !== void 0, onChange: (m) => x.setData("until", m ?? i) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(a.Checkbox, { id: "no-end", checked: x.data.until === null, onCheckedChange: (m) => x.setData("until", m ? null : i) }),
              /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
            ] })
          ]
        }
      ),
      o && f.length > 0 && /* @__PURE__ */ e.jsx(S, { children: s("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: f.map(([m, w]) => `${r[m] ?? m}: ${w}`).join(", ") }) }),
      o && p !== null && f.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Nothing goes out of use.") }),
      /* @__PURE__ */ e.jsx(B, { value: x.data.reason, onChange: (m) => x.setData("reason", m), error: j.reason }),
      /* @__PURE__ */ e.jsx(C, { message: j.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: x.processing || p === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function ce() {
  const t = g.useForm({ name: "" }), n = (i) => {
    i.preventDefault(), t.post(b("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(D, { id: "name", label: s("Name"), error: t.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: t.data.name, "aria-invalid": t.errors.name !== void 0, onChange: (i) => t.setData("name", i.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: t.processing, children: s("Make workspace") }) })
  ] });
}
function Ee({ name: t, workspaces: n, more: i, things: r, waiting: l, creating: o }) {
  const c = r.every((d) => d.total === 0);
  return n.length === 0 ? /* @__PURE__ */ e.jsx(Re, { name: t, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Hello, :name", { name: t }) }),
    l && /* @__PURE__ */ e.jsxs(S, { children: [
      s("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(g.Link, { href: b("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: s("See what you use") })
    ] }),
    r.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: r.map((d) => /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: d.label }),
        c && d.create && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: $(d) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          d.list && d.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: d.list, children: s("Open") }) }),
          d.create && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: d.create, children: [
            /* @__PURE__ */ e.jsx(F, { "aria-hidden": "true" }),
            s("Add")
          ] }) })
        ] })
      ] })
    ] }, d.key)) }),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((d) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(g.Link, { href: b(`workspaces/${d.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: d.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: H(d.role) })
          ] }),
          !d.active && /* @__PURE__ */ e.jsx(T, { ...d }),
          /* @__PURE__ */ e.jsx(Q, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, d.id)),
        i > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(g.Link, { href: b("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: s("And :count more", { count: i }) }) })
      ] })
    ] })
  ] });
}
function Re({ name: t, creating: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Welcome, :name", { name: t }), description: n.may ? s("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    n.may ? /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(ce, {}) })
    ] }) : /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(a.CardDescription, { children: [
        n.why,
        " ",
        s("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    n.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function _e({ workspaces: t, creating: n }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const [i, r] = v.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: s("Workspaces"),
        description: n.why ?? s("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(a.Button, { onClick: () => r(!0), children: [
          /* @__PURE__ */ e.jsx(F, { "aria-hidden": "true" }),
          s("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(k, { list: t, empty: s("You are not in a workspace yet."), columns: [
      { label: s("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(g.Link, { href: b(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: s("Your role"), cell: (l) => H(l.role) },
      { label: s("State"), cell: (l) => /* @__PURE__ */ e.jsx(T, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(a.Dialog, { open: i, onOpenChange: r, children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("New workspace") }),
        /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(ce, {})
    ] }) })
  ] });
}
function Ve({ workspace: t, role: n, owner: i, people: r, things: l, may: o }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: b("workspaces") }, { label: t.name }]);
  const [c, d] = v.useState(null), [x, j] = v.useState(), h = b(`workspaces/${t.id}`), p = () => d(null), f = { preserveScroll: !0, onError: (m) => j(Object.values(m)[0]) }, u = { ...r, rows: r.page === 1 ? [{ id: 0, ...i }, ...r.rows] : r.rows, total: r.total + 1 };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: t.name,
        back: { href: b("workspaces"), label: s("Back to workspaces") },
        description: s("You are here as: :role", { role: H(n) }),
        menu: [
          ...o.rename ? [{ label: s("Rename"), icon: /* @__PURE__ */ e.jsx($e, {}), onSelect: () => d("rename") }] : [],
          ...o.switchOff ? [{ label: s("Switch off"), icon: /* @__PURE__ */ e.jsx(te, {}), onSelect: () => d("off") }] : [],
          ...o.delete ? [{ label: s("Delete"), icon: /* @__PURE__ */ e.jsx(Oe, {}), destructive: !0, onSelect: () => d("delete") }] : []
        ],
        children: !t.active && /* @__PURE__ */ e.jsx(T, { ...t })
      }
    ),
    t.why && /* @__PURE__ */ e.jsxs(S, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        t.why,
        " ",
        s("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      o.switchOn && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", className: "saas:mt-3", onClick: () => g.router.post(`${h}/switch`, { on: !0 }, f), children: s("Switch on") })
    ] }),
    /* @__PURE__ */ e.jsx(C, { message: x }),
    l.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: l.map((m) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: m.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: m.total === 0 ? s("Nothing here yet.") : $(m) })
        ] }),
        m.list && m.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: m.list, children: s("Open") }) }),
        m.create && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: m.create, children: [
          /* @__PURE__ */ e.jsx(F, { "aria-hidden": "true" }),
          s("Add")
        ] }) })
      ] }, m.key)) })
    ] }),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("People") }) }),
      /* @__PURE__ */ e.jsx(k, { list: u, empty: null, columns: [
        { label: s("Person"), cell: (m) => /* @__PURE__ */ e.jsx(Ue, { ...m }) },
        { label: s("Role"), cell: (m) => H(m.role) }
      ] })
    ] }),
    c === "rename" && /* @__PURE__ */ e.jsx(Ye, { name: t.name, url: h, onClose: p }),
    c === "off" && /* @__PURE__ */ e.jsx(U, { title: s("Switch :name off?", { name: t.name }), action: s("Switch off"), onClose: p, send: (m) => g.router.post(`${h}/switch`, { on: !1 }, m), children: s("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    c === "delete" && /* @__PURE__ */ e.jsx(U, { title: s("Delete :name?", { name: t.name }), action: s("Delete"), destructive: !0, onClose: p, send: (m) => g.router.delete(h, m), children: s("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function Ue({ name: t, email: n, you: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: t }),
    i && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      s("you"),
      ")"
    ] }),
    n && n !== t && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: n })
  ] });
}
function Ye({ name: t, url: n, onClose: i }) {
  const r = g.useForm({ name: t }), l = (o) => {
    o.preventDefault(), r.put(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (o) => o || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "name", label: s("Name"), error: r.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, value: r.data.name, "aria-invalid": r.errors.name !== void 0, onChange: (o) => r.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function U({ title: t, action: n, destructive: i = !1, onClose: r, send: l, children: o }) {
  const [c, d] = v.useState(!1), [x, j] = v.useState(), h = () => {
    d(!0), l({ preserveScroll: !0, onSuccess: r, onError: (p) => j(Object.values(p)[0]), onFinish: () => d(!1) });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (p) => p || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: t }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o })
    ] }),
    /* @__PURE__ */ e.jsx(C, { message: x }),
    /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: i ? "destructive" : "default", disabled: c, onClick: h, children: n })
    ] })
  ] }) });
}
function Ke({ usage: t }) {
  return a.useBreadcrumbs([{ label: s("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Usage") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Usage"), description: s("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: t.map(({ key: n, ...i }) => /* @__PURE__ */ e.jsx(Xe, { ...i }, n)) }),
    t.filter(({ waiting: n }) => n.total > 0).map(({ key: n, label: i, waiting: r }) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(k, { list: r, empty: null, columns: [
        { label: s("Name"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.title }) },
        { label: s("What you can do"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: l.why }) }
      ] })
    ] }, n))
  ] });
}
function Xe({ label: t, limit: n, total: i, inUse: r }) {
  const l = n === null ? 0 : n === 0 ? 100 : Math.min(100, i / n * 100), o = n !== null && i >= n;
  return /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: t }),
      i !== r && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s(":used in use, :waiting not in use", { used: r, waiting: i - r }) })
    ] }),
    /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? i : s(":used of :limit", { used: i, limit: n }) }),
      n === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${l}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? i > n ? s("More than your limit. The newest are not in use.") : s("No room for more. Delete one you do not need, or ask us for more room.") : s("Room for :count more", { count: n - i }) })
      ] })
    ] })
  ] });
}
function qe({ query: t, entities: n, workspaces: i }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const r = (l) => {
    const o = { ...t, ...l };
    g.router.get(b("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Workspaces"), description: s("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: t.search, onSearch: (l) => r({ search: l }), placeholder: s("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: t.state ?? "all", onValueChange: (l) => r({ state: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-56", "aria-label": s("State"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All workspaces") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("In use") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(k, { list: i, empty: t.search || t.state ? s("No workspace matches this.") : s("No workspaces yet. Customers make them."), columns: [
      { label: s("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: s("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: s("People"), cell: (l) => l.people },
      ...n.map((l) => ({ label: l.label, cell: (o) => $(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("State"), cell: (l) => /* @__PURE__ */ e.jsx(T, { ...l }) }
    ] }) })
  ] });
}
function Ze({ workspace: t, people: n, entities: i, may: r, self: l }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: b("saas/workspaces") }, { label: t.name }]);
  const [o, c] = v.useState(null), [d, x] = v.useState(!1), j = b(`saas/workspaces/${t.id}`), h = r.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: t.name,
        back: { href: b("saas/workspaces"), label: s("Back to workspaces") },
        menu: [
          ...h ? [{
            label: t.staff ? s("Switch on again") : s("Switch off"),
            icon: /* @__PURE__ */ e.jsx(te, {}),
            destructive: !t.staff,
            onSelect: () => c({ url: `${j}/switch`, name: t.name, on: t.staff, whole: !0 })
          }] : [],
          ...r.transfer ? [{ label: s("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(He, {}), onSelect: () => x(!0) }] : [],
          ...r.log ? [{ label: s("What staff changed"), href: b(`activity?type=workspace&subject=${t.id}`), icon: /* @__PURE__ */ e.jsx(re, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(T, { ...t })
      }
    ),
    l && r.switch && /* @__PURE__ */ e.jsx(S, { children: s("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Owner") }) }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:text-sm", children: [
        r.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/customers/${t.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: t.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: t.owner.name }),
        t.owner.email !== t.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: t.owner.email })
      ] })
    ] }),
    i.map((p) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: p.label }) }),
      /* @__PURE__ */ e.jsx(k, { list: p, empty: s("Nothing here yet."), columns: [
        { label: s("Name"), cell: (f) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: f.title }) },
        { label: s("State"), cell: (f) => /* @__PURE__ */ e.jsx(T, { ...f }) },
        ...h ? [{
          label: s("Actions"),
          action: !0,
          cell: (f) => /* @__PURE__ */ e.jsx(
            a.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": f.staff ? s("Switch :name on again", { name: f.title }) : s("Switch :name off", { name: f.title }),
              onClick: () => c({ url: `${j}/${p.key}/${f.id}/switch`, name: f.title, on: f.staff, whole: !1 }),
              children: f.staff ? s("Switch on again") : s("Switch off")
            }
          )
        }] : []
      ] })
    ] }, p.key)),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Other people") }) }),
      /* @__PURE__ */ e.jsx(k, { list: n, empty: s("Only the owner is in this workspace."), columns: [
        { label: s("Person"), cell: (p) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: p.name }),
          p.email !== p.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: p.email })
        ] }) },
        { label: s("Role"), cell: (p) => p.invited ? s(":role, invited", { role: H(p.role) }) : H(p.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(Je, { switching: o, onClose: () => c(null) }),
    d && /* @__PURE__ */ e.jsx(Ge, { workspace: t, url: `${j}/transfer`, labels: Object.fromEntries(i.map((p) => [p.key, p.label])), onClose: () => x(!1) })
  ] });
}
function Je({ switching: { url: t, name: n, on: i, whole: r }, onClose: l }) {
  const o = g.useForm({ on: i, reason: "" }), c = (d) => {
    d.preventDefault(), o.post(t, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (d) => d || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: i ? s("Switch :name on again?", { name: n }) : s("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s(i ? "It is in use again as soon as the owner has room for it." : r ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !i && " ",
        !i && s("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(B, { value: o.data.reason, onChange: (d) => o.setData("reason", d), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(C, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", variant: i ? "default" : "destructive", disabled: o.processing, children: s(i ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Ge({ workspace: t, url: n, labels: i, onClose: r }) {
  const l = g.useForm({ email: "", reason: "" }), o = l.errors, c = P(`${n}/impact`, { email: l.data.email }, l.errors), d = Object.entries(c ?? {}), x = (j) => {
    j.preventDefault(), l.transform((h) => ({ ...h, confirmed: c })), l.post(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (j) => j || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Transfer :name", { name: t.name }) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: t.owner.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: x, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "email", label: s("Email address of the new owner"), error: o.email, help: s("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (j) => l.setData("email", j.target.value) }) }),
      d.length > 0 && /* @__PURE__ */ e.jsx(S, { children: s("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: d.map(([j, h]) => `${i[j] ?? s("Workspaces")}: ${h}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(B, { value: l.data.reason, onChange: (j) => l.setData("reason", j), error: o.reason }),
      /* @__PURE__ */ e.jsx(C, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: l.processing || c === null, children: s("Transfer") })
      ] })
    ] })
  ] }) });
}
ge({
  pages: {
    "Saas/Customers/Index": Fe,
    "Saas/Customers/Show": Pe,
    "Saas/Workspaces/Index": qe,
    "Saas/Workspaces/Show": Ze,
    "Saas/Access": ze,
    // Customers
    "Saas/Home": Ee,
    "Saas/MyWorkspaces/Index": _e,
    "Saas/MyWorkspaces/Show": Ve,
    "Saas/Usage": Ke
  }
});
