function F() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function Ce(t) {
  const n = F();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [l, i] of Object.entries(t.pages ?? {}))
    n.registerPage(l, i);
  for (const [l, i] of Object.entries(t.lazyPages ?? {}))
    n.registerPageLoader(l, i);
}
function s(t, n = {}) {
  return F().t(t, n);
}
function v(t = "") {
  return F().adminUrl(t);
}
const X = globalThis.Sunrice;
if (!X) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = X.modules["react/jsx-runtime"], q = globalThis.Sunrice;
if (!q) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const a = q.modules["@imajiner/admin-sdk/ui"], Z = globalThis.Sunrice;
if (!Z) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const p = Z.modules["@inertiajs/react"], J = globalThis.Sunrice;
if (!J) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const y = J.modules.react, ke = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Se(t, n, l = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: ke(t),
    size: 24,
    node: n,
    ...l.length > 0 ? { aliases: l } : {}
  };
}
const Ne = (t) => {
  let n = "", l = !1;
  for (const i of t) {
    if (i === "-" || i === "_" || i <= " ") {
      l = n.length > 0;
      continue;
    }
    n.length === 0 ? n += i.toLowerCase() : n += l ? i.toUpperCase() : i, l = !1;
  }
  return n;
}, De = (t) => {
  const n = Ne(t);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, M = (...t) => {
  const n = /* @__PURE__ */ new Set();
  for (const l of t)
    if (typeof l == "string")
      for (const i of l.split(/\s+/))
        i && n.add(i);
  return [...n].join(" ");
}, H = {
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
function A(t) {
  return t != null;
}
function Te(t, n = {}) {
  const l = n.attributeNames ?? {}, i = (c) => l[c] ?? c, r = t.size ?? t.width ?? H.width, o = t.size ?? t.height ?? H.height, d = t.aliases?.filter((c) => typeof c == "string" && c.trim() !== "").map((c) => `lucide-${c}`) ?? [], x = [...t.name ? [`lucide-${t.name}`] : [], ...d], u = n.className?.split(" ").filter(Boolean) ?? [], f = n.includeDefaultClasses === !1 ? M(...u) : M("lucide", ...x, ...u);
  let m = n.strokeWidth ?? H["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const c = Number(m) * Number(t.size ?? t.width ?? H.width) / Number(n.size ?? n.width ?? H.width);
    Number.isFinite(c) && (m = c);
  }
  return [
    "svg",
    {
      ...Object.entries(H).reduce((c, [h, g]) => (c[i(h)] = g, c), {}),
      ..."color" in n && n.color && {
        [i("stroke")]: n.color
      },
      ..."size" in n && A(n.size) && {
        [i("width")]: n.size,
        [i("height")]: n.size
      },
      ..."width" in n && A(n.width) && {
        [i("width")]: n.width
      },
      ..."height" in n && A(n.height) && {
        [i("height")]: n.height
      },
      [i("stroke-width")]: m,
      ...f && {
        [i("class")]: f
      },
      [i("viewBox")]: `0 0 ${r} ${o}`,
      ...n.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    t.node.map((c) => {
      const [h, g, b] = c, w = n.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...g } : g;
      return b ? [h, w, b] : [h, w];
    })
  ];
}
function $e(t, n = {}) {
  return Te(t, {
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
const We = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const n in t)
    if (Object.prototype.hasOwnProperty.call(t, n) && (n.startsWith("aria-") || n === "role" || n === "title") && t[n] != null)
      return !0;
  return !1;
}, He = y.createContext({}), Oe = () => y.useContext(He), Ie = y.forwardRef(
  ({
    color: t,
    size: n,
    width: l,
    height: i,
    strokeWidth: r,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: x = "",
    children: u,
    iconNode: f = [],
    icon: m = {
      node: f,
      aliases: [],
      size: 24
    },
    ...j
  }, c) => {
    const {
      size: h = 24,
      strokeWidth: g = 2,
      absoluteStrokeWidth: b = !1,
      nonScalingStroke: w = !1,
      color: pe = "currentColor",
      className: fe = ""
    } = Oe() ?? {}, je = We(j), [ge, ve, we = []] = $e(m, {
      color: t ?? pe,
      width: l ?? n ?? h,
      height: i ?? n ?? h,
      strokeWidth: r ?? g,
      absoluteStrokeWidth: o ?? b,
      nonScalingStroke: d ?? w,
      className: M(fe, x),
      hasA11yProp: je,
      attributes: j
    });
    return y.createElement(
      ge,
      {
        ref: c,
        ...ve
      },
      [
        ...we.map(([be, ye]) => y.createElement(be, ye)),
        ...Array.isArray(u) ? u : [u]
      ]
    );
  }
);
function C(t, n = [], l = []) {
  const i = typeof t == "string" ? Se(t, n, l) : t, r = y.forwardRef(
    ({ className: o, ...d }, x) => y.createElement(Ie, {
      ref: x,
      icon: i,
      className: o,
      ...d
    })
  );
  return i.name && (r.displayName = De(i.name)), r;
}
const G = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
G.node;
const Be = C(G), Q = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Q.node;
const Le = C(Q), ee = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
ee.node;
const se = C(ee), ae = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
ae.node;
const ze = C(ae), te = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
te.node;
const Ae = C(te), ne = {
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
ne.node;
const Me = C(ne), re = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
re.node;
const P = C(re), ie = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
ie.node;
const le = C(ie), oe = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
oe.node;
const ce = C(oe), de = {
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
de.node;
const Fe = C(de), he = {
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
he.node;
const Pe = C(he), me = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
me.node;
const Ee = C(me);
function D({ id: t, label: n, help: l, error: i, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: t, children: n }),
    r,
    l && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: l }),
    /* @__PURE__ */ e.jsx(S, { message: i })
  ] });
}
function S({ message: t }) {
  return t ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: t }) : null;
}
function z({ value: t, onChange: n, error: l }) {
  return /* @__PURE__ */ e.jsx(D, { id: "reason", label: s("Reason"), error: l, help: s("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "reason", rows: 2, maxLength: 250, value: t, "aria-invalid": l !== void 0, onChange: (i) => n(i.target.value) }) });
}
function $({ children: t }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Pe, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: t })
  ] });
}
function E(t, n, l) {
  const i = JSON.stringify(n), [r, o] = y.useState(null);
  return y.useEffect(() => {
    const d = new AbortController(), x = window.setTimeout(async () => {
      try {
        const u = document.cookie.split("; ").find((m) => m.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", f = await fetch(t, {
          method: "POST",
          body: i,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(u) }
        });
        o({ body: i, errors: l, impact: f.ok ? { ...await f.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: i, errors: l, impact: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), d.abort();
    };
  }, [t, i, l]), r?.body === i && r.errors === l ? r.impact : null;
}
function ue(t) {
  return /^\d+$/.test(t.trim()) ? Number(t) : null;
}
function I(t) {
  const [n = 0, l = 1, i = 1] = t.split("-").map(Number);
  return new Date(n, l - 1, i).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Re = ({ limits: t, features: n, customers: l }) => ({
  limits: Object.fromEntries(t.map(({ key: i, value: r }) => [i, { to: r === null ? "unlimited" : "number", value: r === null ? "" : String(r) }])),
  open: Object.fromEntries(t.filter(({ open: i }) => i !== null).map(({ key: i, open: r }) => [i, r === !0])),
  features: Object.fromEntries(n.map(({ key: i, state: r }) => [i, r])),
  customers: l,
  reason: ""
}), _e = () => [
  { key: "create", label: s("Make workspaces"), help: s("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: s("Invite people"), help: s("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: s("Transfer a workspace"), help: s("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Ve(t) {
  return /* @__PURE__ */ e.jsx(Ue, { ...t }, t.version);
}
function Ue(t) {
  const { version: n, limits: l, features: i, settingsNav: r } = t;
  a.useBreadcrumbs([{ label: s("Settings"), href: v("settings") }, { label: s("Access") }]);
  const o = p.useForm(Re(t)), d = o.errors, x = {
    version: n,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([c, { to: h, value: g }]) => [c, { to: h, value: ue(g) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, u = E(v("saas/access/impact"), x, o.errors), f = () => {
    o.transform((c) => ({ ...x, reason: c.reason, confirmed: u })), o.put(v("settings/access"), { preserveScroll: !0 });
  };
  a.useUnsavedChanges(o.isDirty, f);
  const m = (c, h) => o.setData("limits", { ...o.data.limits, [c]: { to: "number", value: "", ...o.data.limits[c], ...h } }), j = (c) => u?.[c] ?? 0;
  return /* @__PURE__ */ e.jsxs(a.SettingsLayout, { items: r, current: "access", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (c) => {
      c.preventDefault(), f();
    }, children: [
      /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Access"), description: s("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map(({ key: c, label: h, open: g }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `limit-${c}`, children: h }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(a.Select, { value: o.data.limits[c]?.to, onValueChange: (b) => m(c, { to: b }), children: [
                /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `limit-${c}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
                  /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
                ] })
              ] }),
              o.data.limits[c]?.to === "number" && /* @__PURE__ */ e.jsx(
                a.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": s("How many :things", { things: h }),
                  value: o.data.limits[c]?.value ?? "",
                  "aria-invalid": d[`limits.${c}.value`] !== void 0,
                  onChange: (b) => m(c, { value: b.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(S, { message: d[`limits.${c}.to`] ?? d[`limits.${c}.value`] })
          ] }),
          j(c) > 0 && /* @__PURE__ */ e.jsx($, { children: j(c) === 1 ? s("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : s(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: j(c) }) }),
          g !== null && /* @__PURE__ */ e.jsx(
            R,
            {
              id: `open-${c}`,
              label: s("New ones can be added"),
              help: s("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[c] === !0,
              onChange: (b) => o.setData("open", { ...o.data.open, [c]: b })
            }
          )
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:grid saas:gap-5", children: _e().map(({ key: c, label: h, help: g }) => /* @__PURE__ */ e.jsx(
          R,
          {
            id: `customers-${c}`,
            label: h,
            help: g,
            checked: o.data.customers[c] === !0,
            onChange: (b) => o.setData("customers", { ...o.data.customers, [c]: b })
          },
          c
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: c, label: h }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `feature-${c}`, children: h }),
            /* @__PURE__ */ e.jsxs(a.Select, { value: o.data.features[c], onValueChange: (g) => o.setData("features", { ...o.data.features, [c]: g }), children: [
              /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `feature-${c}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "everyone", children: s("Everyone has it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(S, { message: d[`features.${c}`] })
          ] }),
          j(c) > 0 && /* @__PURE__ */ e.jsx($, { children: j(c) === 1 ? s("1 person loses it.") : s(":count people lose it.", { count: j(c) }) })
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (c) => o.setData("reason", c), error: d.reason }),
        /* @__PURE__ */ e.jsx(S, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: o.processing || u === null, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function R({ id: t, label: n, help: l, checked: i, onChange: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(a.Switch, { id: t, checked: i, onCheckedChange: r }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(a.Label, { htmlFor: t, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: l })
    ] })
  ] });
}
function T({ list: t, columns: n, empty: l }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(a.Table, { children: [
      /* @__PURE__ */ e.jsx(a.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(a.TableRow, { children: n.map((i) => /* @__PURE__ */ e.jsx(a.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(a.TableBody, { className: "saas:max-lg:block", children: [
        t.rows.map((i) => /* @__PURE__ */ e.jsx(a.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((r, o) => {
          const d = o > 0 && !r.action;
          return /* @__PURE__ */ e.jsxs(a.TableCell, { className: d ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${r.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: r.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: r.cell(i) })
          ] }, r.label);
        }) }, i.id)),
        t.rows.length === 0 && /* @__PURE__ */ e.jsx(a.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(a.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: l }) })
      ] })
    ] }),
    t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: s(":count in total", { count: t.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: s("Page :page of :pages", { page: t.page, pages: t.pages }) }),
        /* @__PURE__ */ e.jsx(_, { href: t.previous, label: s("Previous page"), children: /* @__PURE__ */ e.jsx(Le, {}) }),
        /* @__PURE__ */ e.jsx(_, { href: t.next, label: s("Next page"), children: /* @__PURE__ */ e.jsx(se, {}) })
      ] })
    ] })
  ] });
}
function _({ href: t, label: n, children: l }) {
  return t === null ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: l }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(p.Link, { href: t, preserveScroll: !0, "aria-label": n, children: l }) });
}
function W({ active: t, state: n }) {
  return /* @__PURE__ */ e.jsx(a.Badge, { variant: t ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function O({ total: t, inUse: n }) {
  return t === n ? String(t) : s(":used of :total in use", { used: n, total: t });
}
function N(t) {
  switch (t) {
    case "owner":
      return s("Owner");
    case "admin":
      return s("Workspace admin");
    default:
      return s("Member");
  }
}
function Ye({ query: t, entities: n, customers: l }) {
  a.useBreadcrumbs([{ label: s("Customers") }]);
  const i = (r) => {
    const o = { ...t, ...r };
    p.router.get(v("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Customers") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Customers"), description: s("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: t.search, onSearch: (r) => i({ search: r }), placeholder: s("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: t.own ? "own" : "all", onValueChange: (r) => i({ own: r === "own" }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-56", "aria-label": s("Limits"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All customers") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(T, { list: l, empty: t.search || t.own ? s("No customer matches this.") : s("No customers yet. They appear here once they have an account."), columns: [
      {
        label: s("Customer"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(p.Link, { href: v(`saas/customers/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }),
          r.email !== r.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.email })
        ] })
      },
      { label: s("Workspaces they own"), cell: (r) => r.workspaces },
      ...n.map((r) => ({ label: r.label, cell: (o) => O(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("Limits"), cell: (r) => r.own ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "outline", children: s("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: s("Same as everyone") }) }
    ] }) })
  ] });
}
const B = (t) => t === null ? s("Unlimited") : String(t), L = (t) => s(t ? "On" : "Off");
function Ke({ customer: t, limits: n, features: l, suggested: i, workspaces: r, may: o, self: d }) {
  a.useBreadcrumbs([{ label: s("Customers"), href: v("saas/customers") }, { label: t.name }]);
  const [x, u] = y.useState(null), f = (m) => o.override && !d && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", "aria-label": s("Change :name", { name: m.label }), onClick: () => u(m), children: s("Change") });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: t.name,
        description: t.email === t.name ? void 0 : t.email,
        back: { href: v("saas/customers"), label: s("Back to customers") },
        menu: o.log ? [{ label: s("What staff changed"), href: v(`activity?type=customer&subject=${t.id}`), icon: /* @__PURE__ */ e.jsx(ce, {}) }] : void 0
      }
    ),
    d && o.override && /* @__PURE__ */ e.jsx($, { children: s("This is your own account. A colleague has to change its limits and features.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.map((m) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: m.label,
          action: f(m),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s("May have: :limit", { limit: B(m.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              s("Has: :count", { count: O(m) })
            ] })
          ] }),
          children: m.own ? /* @__PURE__ */ e.jsx(U, { own: m.own }) : s("Same as everyone")
        },
        m.key
      )) })
    ] }),
    l.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map((m) => /* @__PURE__ */ e.jsxs(V, { label: m.label, action: f(m), value: /* @__PURE__ */ e.jsx(a.Badge, { variant: m.on ? "success" : "secondary", children: L(m.on) }), children: [
        m.everyone === "off" && /* @__PURE__ */ e.jsx("p", { children: s("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        m.own ? /* @__PURE__ */ e.jsx(U, { own: m.own, said: L(m.own.value === 1) }) : m.everyone !== "off" && s("Same as everyone")
      ] }, m.key)) })
    ] }),
    r && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(T, { list: r, empty: s("They are in no workspace yet."), columns: [
        { label: s("Workspace"), cell: (m) => /* @__PURE__ */ e.jsx(p.Link, { href: v(`saas/workspaces/${m.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: m.name }) },
        { label: s("Their role"), cell: (m) => N(m.role) },
        { label: s("State"), cell: (m) => /* @__PURE__ */ e.jsx(W, { ...m }) }
      ] })
    ] }),
    x && /* @__PURE__ */ e.jsx(Xe, { customer: t, item: x, suggested: i, labels: Object.fromEntries(n.map((m) => [m.key, m.label])), onClose: () => u(null) }, x.key)
  ] });
}
function V({ label: t, value: n, action: l, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: t }),
      /* @__PURE__ */ e.jsx("div", { children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    l
  ] });
}
function U({ own: t, said: n }) {
  const l = { said: n ?? B(t.value), until: t.until ? I(t.until) : "", by: t.by ?? s("the system"), on: t.on ? I(t.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: t.until ? s("Set to :said until :until, by :by on :on.", l) : s("Set to :said with no end date, by :by on :on.", l) }),
    /* @__PURE__ */ e.jsx("p", { children: s("Reason: :reason", { reason: t.reason }) })
  ] });
}
function Xe({ customer: t, item: n, suggested: l, labels: i, onClose: r }) {
  const o = "limit" in n ? n : null, d = o ? B(o.free) : L(n.everyone === "everyone"), x = v(`saas/customers/${t.id}/limits`), u = p.useForm({
    key: n.key,
    to: o ? "number" : n.on ? "off" : "on",
    value: o?.limit == null ? "" : String(o.limit),
    until: l,
    reason: ""
  }), f = u.errors, m = { key: u.data.key, to: u.data.to, value: ue(u.data.value), until: u.data.until }, j = E(`${x}/impact`, m, u.errors), c = Object.entries(j ?? {}), h = (g) => {
    g.preventDefault(), u.transform((b) => ({ ...b, ...m, confirmed: j })), u.post(x, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (g) => g || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o ? s("For :customer. May have now: :limit. Has: :count.", { customer: t.name, limit: B(o.limit), count: O(o) }) : s("For :customer. Now: :state.", { customer: t.name, state: L(n.on) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: h, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "to", label: s(o ? "May have" : "Set to"), error: f.to, children: /* @__PURE__ */ e.jsxs(a.Select, { value: u.data.to, onValueChange: (g) => u.setData("to", g), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          o ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("On") }),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(a.SelectItem, { value: "default", children: s("Same as everyone (:default)", { default: d }) })
        ] })
      ] }) }),
      o && u.data.to === "number" && /* @__PURE__ */ e.jsx(D, { id: "value", label: s("How many"), error: f.value, children: /* @__PURE__ */ e.jsx(
        a.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: u.data.value,
          "aria-invalid": f.value !== void 0,
          onChange: (g) => u.setData("value", g.target.value)
        }
      ) }),
      u.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        D,
        {
          id: "until",
          label: s("Last day"),
          error: f.until,
          help: u.data.until ? s("After that it is the same as everyone again: :default.", { default: d }) : s("It stays until staff change it."),
          children: [
            u.data.until !== null && /* @__PURE__ */ e.jsx(a.DatePicker, { id: "until", value: u.data.until, invalid: f.until !== void 0, onChange: (g) => u.setData("until", g ?? l) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(a.Checkbox, { id: "no-end", checked: u.data.until === null, onCheckedChange: (g) => u.setData("until", g ? null : l) }),
              /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
            ] })
          ]
        }
      ),
      o && c.length > 0 && /* @__PURE__ */ e.jsx($, { children: s("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: c.map(([g, b]) => `${i[g] ?? g}: ${b}`).join(", ") }) }),
      o && j !== null && c.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Nothing goes out of use.") }),
      /* @__PURE__ */ e.jsx(z, { value: u.data.reason, onChange: (g) => u.setData("reason", g), error: f.reason }),
      /* @__PURE__ */ e.jsx(S, { message: f.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: u.processing || j === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function xe() {
  const t = p.useForm({ name: "" }), n = (l) => {
    l.preventDefault(), t.post(v("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(D, { id: "name", label: s("Name"), error: t.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: t.data.name, "aria-invalid": t.errors.name !== void 0, onChange: (l) => t.setData("name", l.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: t.processing, children: s("Make workspace") }) })
  ] });
}
function qe({ name: t, workspaces: n, more: l, things: i, waiting: r, creating: o }) {
  const d = i.every((x) => x.total === 0);
  return n.length === 0 ? /* @__PURE__ */ e.jsx(Ze, { name: t, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Hello, :name", { name: t }) }),
    r && /* @__PURE__ */ e.jsxs($, { children: [
      s("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(p.Link, { href: v("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: s("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((x) => /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: x.label }),
        d && x.create && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: O(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(p.Link, { href: x.list, children: s("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(p.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(P, { "aria-hidden": "true" }),
            s("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(p.Link, { href: v(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: N(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(W, { ...x }),
          /* @__PURE__ */ e.jsx(se, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        l > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(p.Link, { href: v("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: s("And :count more", { count: l }) }) })
      ] })
    ] })
  ] });
}
function Ze({ name: t, creating: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Welcome, :name", { name: t }), description: n.may ? s("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    n.may ? /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(xe, {}) })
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
function Je({ title: t, text: n, invitation: l }) {
  const [i, r] = y.useState(!1), [o, d] = y.useState(), x = () => {
    r(!0), p.router.post(l?.accept ?? "", {}, { onError: (u) => d(Object.values(u)[0]), onFinish: () => r(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: t }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: t }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: l ? `${s(":name would like to work with you there.", { name: l.by })} ${l.role === "admin" ? s("As a workspace admin you can add and delete things, and invite people.") : s("As a member you can see and edit what is in it.")}` : n })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(S, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: l ? /* @__PURE__ */ e.jsx(a.Button, { disabled: i, onClick: x, children: s("Accept the invitation") }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(p.Link, { href: v(""), children: s("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function Ge({ workspaces: t, creating: n }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const [l, i] = y.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: s("Workspaces"),
        description: n.why ?? s("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(a.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(P, { "aria-hidden": "true" }),
          s("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(T, { list: t, empty: s("You are not in a workspace yet."), columns: [
      { label: s("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(p.Link, { href: v(`workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: s("Your role"), cell: (r) => N(r.role) },
      { label: s("State"), cell: (r) => /* @__PURE__ */ e.jsx(W, { ...r }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(a.Dialog, { open: l, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("New workspace") }),
        /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(xe, {})
    ] }) })
  ] });
}
function k({ title: t, action: n, destructive: l = !1, onClose: i, send: r, children: o }) {
  const [d, x] = y.useState(!1), [u, f] = y.useState(), m = () => {
    x(!0), r({ preserveScroll: !0, onSuccess: i, onError: (j) => f(Object.values(j)[0]), onFinish: () => x(!1) });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (j) => j || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: t }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o })
    ] }),
    /* @__PURE__ */ e.jsx(S, { message: u }),
    /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: l ? "destructive" : "default", disabled: d, onClick: m, children: n })
    ] })
  ] }) });
}
function Qe({ url: t, workspace: n, owner: l, people: i, invitations: r, may: o }) {
  const [d, x] = y.useState(null), u = () => x(null), f = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, m = { ...i, rows: i.page === 1 ? [{ id: 0, ...l, ...f }, ...i.rows] : i.rows, total: i.total + 1 }, j = (h) => [
    ...h.promote ? [{ label: s("Make workspace admin"), what: "promote" }] : [],
    ...h.demote ? [{ label: s("Make member"), what: "demote" }] : [],
    ...h.offered ? [{ label: s("Withdraw the offer"), what: "withdraw" }] : o.offer && h.id > 0 ? [{ label: s("Offer the workspace"), what: "offer" }] : [],
    ...h.remove ? [{ label: s("Remove from the workspace"), what: "remove" }] : []
  ], c = m.rows.some((h) => j(h).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(a.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Ee, { "aria-hidden": "true" }),
          s("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(T, { list: m, empty: null, columns: [
        { label: s("Person"), cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(es, { ...h }),
          h.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: s("Invited by :name", { name: h.by }) })
        ] }) },
        { label: s("Role"), cell: (h) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          N(h.role),
          h.offered && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", children: s("Workspace offered") })
        ] }) },
        ...c ? [{
          label: s("Actions"),
          action: !0,
          cell: (h) => j(h).length > 0 && /* @__PURE__ */ e.jsx(K, { of: h.name, items: j(h).map(({ label: g, what: b }) => ({ label: g, destructive: b === "remove", onSelect: () => x({ what: b, who: h }) })) })
        }] : []
      ] })
    ] }),
    r !== null && r.total > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Invitations") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(T, { list: r, empty: null, columns: [
        { label: s("Email address"), cell: (h) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.email }) },
        { label: s("Role"), cell: (h) => N(h.role) },
        { label: s("Invited by"), cell: (h) => h.by },
        { label: s("Works until"), cell: (h) => h.expired ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "warning", children: s("Expired") }) : I(h.until) },
        {
          label: s("Actions"),
          action: !0,
          cell: (h) => h.remove && /* @__PURE__ */ e.jsx(K, { of: h.email, items: [
            ...o.invite ? [{ label: s("Send again"), onSelect: () => x({ what: "invite", email: h.email, role: h.role }) }] : [],
            { label: s("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: h }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(ss, { url: t, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: u }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(k, { title: s("Withdraw the invitation?"), action: s("Withdraw"), onClose: u, send: (h) => p.router.delete(`${t}/people/${d.invitation.id}`, h), children: s("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(k, { title: s("Remove :name?", { name: d.who.name }), action: s("Remove from the workspace"), destructive: !0, onClose: u, send: (h) => p.router.delete(`${t}/people/${d.who.id}`, h), children: [
      s("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: n }),
      Y(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(k, { title: s("Make :name a workspace admin?", { name: d.who.name }), action: s("Make workspace admin"), onClose: u, send: (h) => p.router.put(`${t}/people/${d.who.id}`, { role: "admin" }, h), children: s("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(k, { title: s("Make :name a member?", { name: d.who.name }), action: s("Make member"), onClose: u, send: (h) => p.router.put(`${t}/people/${d.who.id}`, { role: "member" }, h), children: [
      s("They can still see and edit, and no longer add, delete or invite."),
      Y(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(k, { title: s("Offer :workspace to :name?", { workspace: n, name: d.who.name }), action: s("Send the offer"), onClose: u, send: (h) => p.router.post(`${t}/offer`, { member: d.who.id }, h), children: s("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(k, { title: s("Withdraw the offer?"), action: s("Withdraw"), onClose: u, send: (h) => p.router.delete(`${t}/offer`, h), children: s("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const Y = (t) => t.length > 0 && ` ${s("Open invitations they sent are withdrawn: :emails.", { emails: t.join(", ") })}`;
function K({ of: t, items: n }) {
  return /* @__PURE__ */ e.jsxs(a.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(a.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Actions for :name", { name: t }), children: /* @__PURE__ */ e.jsx(ze, {}) }) }),
    /* @__PURE__ */ e.jsx(a.DropdownMenuContent, { align: "end", children: n.map(({ label: l, destructive: i, onSelect: r }) => /* @__PURE__ */ e.jsx(a.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: r, children: l }, l)) })
  ] });
}
function es({ name: t, email: n, you: l }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: t }),
    l && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      s("you"),
      ")"
    ] }),
    n && n !== t && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: n })
  ] });
}
function ss({ url: t, admin: n, onClose: l, ...i }) {
  const r = p.useForm({ email: i.email, role: i.role }), o = (d) => {
    d.preventDefault(), r.post(`${t}/invitations`, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (d) => d || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Invite someone") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "email", label: s("Email address"), error: r.errors.email, children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: r.data.email, "aria-invalid": r.errors.email !== void 0, onChange: (d) => r.setData("email", d.target.value) }) }),
      n && /* @__PURE__ */ e.jsx(D, { id: "role", label: s("Role"), error: r.errors.role, help: r.data.role === "admin" ? s("Can also add, delete, and invite people.") : s("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(a.Select, { value: r.data.role, onValueChange: (d) => r.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "member", children: N("member") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "admin", children: N("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing, children: s("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function as({ workspace: t, role: n, owner: l, people: i, invitations: r, invited: o, offer: d, things: x, may: u }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: v("workspaces") }, { label: t.name }]);
  const [f, m] = y.useState(null), [j, c] = y.useState(), h = v(`workspaces/${t.id}`), g = () => m(null), b = { preserveScroll: !0, onError: (w) => c(Object.values(w)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: t.name,
        back: { href: v("workspaces"), label: s("Back to workspaces") },
        description: s("You are here as: :role", { role: N(n) }),
        menu: [
          ...u.rename ? [{ label: s("Rename"), icon: /* @__PURE__ */ e.jsx(Me, {}), onSelect: () => m("rename") }] : [],
          ...u.switchOff ? [{ label: s("Switch off"), icon: /* @__PURE__ */ e.jsx(le, {}), onSelect: () => m("off") }] : [],
          ...u.leave ? [{ label: s("Leave"), icon: /* @__PURE__ */ e.jsx(Ae, {}), onSelect: () => m("leave") }] : [],
          ...u.delete ? [{ label: s("Delete"), icon: /* @__PURE__ */ e.jsx(Fe, {}), destructive: !0, onSelect: () => m("delete") }] : []
        ],
        children: !t.active && /* @__PURE__ */ e.jsx(W, { ...t })
      }
    ),
    t.why && /* @__PURE__ */ e.jsxs($, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        t.why,
        " ",
        s("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      u.switchOn && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", className: "saas:mt-3", onClick: () => p.router.post(`${h}/switch`, { on: !0 }, b), children: s("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: I(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(a.Button, { onClick: () => m("take-over"), children: s("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(S, { message: j }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((w) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: w.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: w.total === 0 ? s("Nothing here yet.") : O(w) })
        ] }),
        w.list && w.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(p.Link, { href: w.list, children: s("Open") }) }),
        w.create && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(p.Link, { href: w.create, children: [
          /* @__PURE__ */ e.jsx(P, { "aria-hidden": "true" }),
          s("Add")
        ] }) })
      ] }, w.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(Qe, { url: h, workspace: t.name, owner: l, people: i, invitations: r, may: u }),
    f === "rename" && /* @__PURE__ */ e.jsx(ts, { name: t.name, url: h, onClose: g }),
    f === "off" && /* @__PURE__ */ e.jsx(k, { title: s("Switch :name off?", { name: t.name }), action: s("Switch off"), onClose: g, send: (w) => p.router.post(`${h}/switch`, { on: !1 }, w), children: s("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    f === "leave" && /* @__PURE__ */ e.jsxs(k, { title: s("Leave :name?", { name: t.name }), action: s("Leave"), destructive: !0, onClose: g, send: (w) => p.router.post(`${h}/leave`, {}, w), children: [
      s("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${s("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    f === "take-over" && /* @__PURE__ */ e.jsx(k, { title: s("Take over :name?", { name: t.name }), action: s("Take it over"), onClose: g, send: (w) => p.router.post(`${h}/take-over`, {}, w), children: s("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: l.name }) }),
    f === "delete" && /* @__PURE__ */ e.jsx(k, { title: s("Delete :name?", { name: t.name }), action: s("Delete"), destructive: !0, onClose: g, send: (w) => p.router.delete(h, w), children: s("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function ts({ name: t, url: n, onClose: l }) {
  const i = p.useForm({ name: t }), r = (o) => {
    o.preventDefault(), i.put(n, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (o) => o || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: r, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "name", label: s("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (o) => i.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: i.processing, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function ns({ usage: t }) {
  return a.useBreadcrumbs([{ label: s("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Usage") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Usage"), description: s("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: t.map(({ key: n, ...l }) => /* @__PURE__ */ e.jsx(rs, { ...l }, n)) }),
    t.filter(({ waiting: n }) => n.total > 0).map(({ key: n, label: l, waiting: i }) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Not in use: :things", { things: l }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(T, { list: i, empty: null, columns: [
        { label: s("Name"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: r.title }) },
        { label: s("What you can do"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: r.why }) }
      ] })
    ] }, n))
  ] });
}
function rs({ label: t, limit: n, total: l, inUse: i }) {
  const r = n === null ? 0 : n === 0 ? 100 : Math.min(100, l / n * 100), o = n !== null && l >= n;
  return /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: t }),
      l !== i && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s(":used in use, :waiting not in use", { used: i, waiting: l - i }) })
    ] }),
    /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? l : s(":used of :limit", { used: l, limit: n }) }),
      n === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${r}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? l > n ? s("More than your limit. The newest are not in use.") : s("No room for more. Delete one you do not need, or ask us for more room.") : s("Room for :count more", { count: n - l }) })
      ] })
    ] })
  ] });
}
function is({ query: t, entities: n, workspaces: l }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const i = (r) => {
    const o = { ...t, ...r };
    p.router.get(v("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Workspaces"), description: s("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: t.search, onSearch: (r) => i({ search: r }), placeholder: s("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: t.state ?? "all", onValueChange: (r) => i({ state: r === "all" ? null : r }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-56", "aria-label": s("State"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All workspaces") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("In use") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(T, { list: l, empty: t.search || t.state ? s("No workspace matches this.") : s("No workspaces yet. Customers make them."), columns: [
      { label: s("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(p.Link, { href: v(`saas/workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: s("Owner"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        r.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.owner.email !== r.owner.name && r.owner.email })
      ] }) },
      { label: s("People"), cell: (r) => r.people },
      ...n.map((r) => ({ label: r.label, cell: (o) => O(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("State"), cell: (r) => /* @__PURE__ */ e.jsx(W, { ...r }) }
    ] }) })
  ] });
}
function ls({ workspace: t, people: n, entities: l, may: i, self: r }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: v("saas/workspaces") }, { label: t.name }]);
  const [o, d] = y.useState(null), [x, u] = y.useState(!1), f = v(`saas/workspaces/${t.id}`), m = i.switch && !r;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(p.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: t.name,
        back: { href: v("saas/workspaces"), label: s("Back to workspaces") },
        menu: [
          ...m ? [{
            label: t.staff ? s("Switch on again") : s("Switch off"),
            icon: /* @__PURE__ */ e.jsx(le, {}),
            destructive: !t.staff,
            onSelect: () => d({ url: `${f}/switch`, name: t.name, on: t.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: s("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(Be, {}), onSelect: () => u(!0) }] : [],
          ...i.log ? [{ label: s("What staff changed"), href: v(`activity?type=workspace&subject=${t.id}`), icon: /* @__PURE__ */ e.jsx(ce, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(W, { ...t })
      }
    ),
    r && i.switch && /* @__PURE__ */ e.jsx($, { children: s("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Owner") }) }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(p.Link, { href: v(`saas/customers/${t.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: t.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: t.owner.name }),
        t.owner.email !== t.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: t.owner.email })
      ] })
    ] }),
    l.map((j) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: j.label }) }),
      /* @__PURE__ */ e.jsx(T, { list: j, empty: s("Nothing here yet."), columns: [
        { label: s("Name"), cell: (c) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.title }) },
        { label: s("State"), cell: (c) => /* @__PURE__ */ e.jsx(W, { ...c }) },
        ...m ? [{
          label: s("Actions"),
          action: !0,
          cell: (c) => /* @__PURE__ */ e.jsx(
            a.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": c.staff ? s("Switch :name on again", { name: c.title }) : s("Switch :name off", { name: c.title }),
              onClick: () => d({ url: `${f}/${j.key}/${c.id}/switch`, name: c.title, on: c.staff, whole: !1 }),
              children: c.staff ? s("Switch on again") : s("Switch off")
            }
          )
        }] : []
      ] })
    ] }, j.key)),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Other people") }) }),
      /* @__PURE__ */ e.jsx(T, { list: n, empty: s("Only the owner is in this workspace."), columns: [
        { label: s("Person"), cell: (j) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: j.name }),
          j.email !== j.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: j.email })
        ] }) },
        { label: s("Role"), cell: (j) => j.invited ? s(":role, invited", { role: N(j.role) }) : N(j.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(os, { switching: o, onClose: () => d(null) }),
    x && /* @__PURE__ */ e.jsx(cs, { workspace: t, url: `${f}/transfer`, labels: Object.fromEntries(l.map((j) => [j.key, j.label])), onClose: () => u(!1) })
  ] });
}
function os({ switching: { url: t, name: n, on: l, whole: i }, onClose: r }) {
  const o = p.useForm({ on: l, reason: "" }), d = (x) => {
    x.preventDefault(), o.post(t, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (x) => x || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: l ? s("Switch :name on again?", { name: n }) : s("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s(l ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !l && " ",
        !l && s("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(S, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", variant: l ? "default" : "destructive", disabled: o.processing, children: s(l ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function cs({ workspace: t, url: n, labels: l, onClose: i }) {
  const r = p.useForm({ email: "", reason: "" }), o = r.errors, d = E(`${n}/impact`, { email: r.data.email }, r.errors), x = Object.entries(d ?? {}), u = (f) => {
    f.preventDefault(), r.transform((m) => ({ ...m, confirmed: d })), r.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (f) => f || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Transfer :name", { name: t.name }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: t.owner.name }),
        " ",
        s("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { id: "email", label: s("Email address of the new owner"), error: o.email, help: s("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, value: r.data.email, "aria-invalid": o.email !== void 0, onChange: (f) => r.setData("email", f.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx($, { children: s("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([f, m]) => `${l[f] ?? s("Workspaces")}: ${m}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(z, { value: r.data.reason, onChange: (f) => r.setData("reason", f), error: o.reason }),
      /* @__PURE__ */ e.jsx(S, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing || d === null, children: s("Transfer") })
      ] })
    ] })
  ] }) });
}
Ce({
  pages: {
    "Saas/Customers/Index": Ye,
    "Saas/Customers/Show": Ke,
    "Saas/Workspaces/Index": is,
    "Saas/Workspaces/Show": ls,
    "Saas/Access": Ve,
    // Customers
    "Saas/Home": qe,
    "Saas/MyWorkspaces/Index": Ge,
    "Saas/MyWorkspaces/Show": as,
    "Saas/Usage": ns,
    "Saas/Invitation": Je
  }
});
