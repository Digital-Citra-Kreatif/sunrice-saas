function ie() {
  const s = globalThis.Sunrice;
  if (!s)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return s;
}
function Ye(s) {
  const t = ie();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [i, l] of Object.entries(s.pages ?? {}))
    t.registerPage(i, l);
  for (const [i, l] of Object.entries(s.lazyPages ?? {}))
    t.registerPageLoader(i, l);
}
function a(s, t = {}) {
  return ie().t(s, t);
}
function C(s = "") {
  return ie().adminUrl(s);
}
const xe = globalThis.Sunrice;
if (!xe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = xe.modules["react/jsx-runtime"], pe = globalThis.Sunrice;
if (!pe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const n = pe.modules["@imajiner/admin-sdk/ui"], ge = globalThis.Sunrice;
if (!ge) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const f = ge.modules["@inertiajs/react"], fe = globalThis.Sunrice;
if (!fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const N = fe.modules.react, Ue = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ? s : (s.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Ve(s, t, i = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Ue(s),
    size: 24,
    node: t,
    ...i.length > 0 ? { aliases: i } : {}
  };
}
const qe = (s) => {
  let t = "", i = !1;
  for (const l of s) {
    if (l === "-" || l === "_" || l <= " ") {
      i = t.length > 0;
      continue;
    }
    t.length === 0 ? t += l.toLowerCase() : t += i ? l.toUpperCase() : l, i = !1;
  }
  return t;
}, Ke = (s) => {
  const t = qe(s);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, ae = (...s) => {
  const t = /* @__PURE__ */ new Set();
  for (const i of s)
    if (typeof i == "string")
      for (const l of i.split(/\s+/))
        l && t.add(l);
  return [...t].join(" ");
}, E = {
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
function Q(s) {
  return s != null;
}
function Xe(s, t = {}) {
  const i = t.attributeNames ?? {}, l = (c) => i[c] ?? c, r = s.size ?? s.width ?? E.width, o = s.size ?? s.height ?? E.height, d = s.aliases?.filter((c) => typeof c == "string" && c.trim() !== "").map((c) => `lucide-${c}`) ?? [], x = [...s.name ? [`lucide-${s.name}`] : [], ...d], u = t.className?.split(" ").filter(Boolean) ?? [], g = t.includeDefaultClasses === !1 ? ae(...u) : ae("lucide", ...x, ...u);
  let h = t.strokeWidth ?? E["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const c = Number(h) * Number(s.size ?? s.width ?? E.width) / Number(t.size ?? t.width ?? E.width);
    Number.isFinite(c) && (h = c);
  }
  return [
    "svg",
    {
      ...Object.entries(E).reduce((c, [m, v]) => (c[l(m)] = v, c), {}),
      ..."color" in t && t.color && {
        [l("stroke")]: t.color
      },
      ..."size" in t && Q(t.size) && {
        [l("width")]: t.size,
        [l("height")]: t.size
      },
      ..."width" in t && Q(t.width) && {
        [l("width")]: t.width
      },
      ..."height" in t && Q(t.height) && {
        [l("height")]: t.height
      },
      [l("stroke-width")]: h,
      ...g && {
        [l("class")]: g
      },
      [l("viewBox")]: `0 0 ${r} ${o}`,
      ...t.hasA11yProp === !1 ? {
        [l("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    s.node.map((c) => {
      const [m, v, b] = c, j = t.nonScalingStroke ? { [l("vector-effect")]: "non-scaling-stroke", ...v } : v;
      return b ? [m, j, b] : [m, j];
    })
  ];
}
function Ge(s, t = {}) {
  return Xe(s, {
    ...t,
    attributeNames: {
      ...t.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
const Ze = (s) => {
  if (s == null || typeof s != "object")
    return !1;
  for (const t in s)
    if (Object.prototype.hasOwnProperty.call(s, t) && (t.startsWith("aria-") || t === "role" || t === "title") && s[t] != null)
      return !0;
  return !1;
}, Je = N.createContext({}), Qe = () => N.useContext(Je), ea = N.forwardRef(
  ({
    color: s,
    size: t,
    width: i,
    height: l,
    strokeWidth: r,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: x = "",
    children: u,
    iconNode: g = [],
    icon: h = {
      node: g,
      aliases: [],
      size: 24
    },
    ...p
  }, c) => {
    const {
      size: m = 24,
      strokeWidth: v = 2,
      absoluteStrokeWidth: b = !1,
      nonScalingStroke: j = !1,
      color: S = "currentColor",
      className: O = ""
    } = Qe() ?? {}, w = Ze(p), [J, y, M = []] = Ge(h, {
      color: s ?? S,
      width: i ?? t ?? m,
      height: l ?? t ?? m,
      strokeWidth: r ?? v,
      absoluteStrokeWidth: o ?? b,
      nonScalingStroke: d ?? j,
      className: ae(O, x),
      hasA11yProp: w,
      attributes: p
    });
    return N.createElement(
      J,
      {
        ref: c,
        ...y
      },
      [
        ...M.map(([W, _e]) => N.createElement(W, _e)),
        ...Array.isArray(u) ? u : [u]
      ]
    );
  }
);
function $(s, t = [], i = []) {
  const l = typeof s == "string" ? Ve(s, t, i) : s, r = N.forwardRef(
    ({ className: o, ...d }, x) => N.createElement(ea, {
      ref: x,
      icon: l,
      className: o,
      ...d
    })
  );
  return l.name && (r.displayName = Ke(l.name)), r;
}
const je = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
je.node;
const aa = $(je), ve = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
ve.node;
const sa = $(ve), be = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
be.node;
const na = $(be), we = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
we.node;
const ta = $(we), ye = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
ye.node;
const Ce = $(ye), Ne = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Ne.node;
const ra = $(Ne), ke = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
ke.node;
const ia = $(ke), Se = {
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
Se.node;
const la = $(Se), De = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
De.node;
const Z = $(De), Te = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Te.node;
const $e = $(Te), Ie = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Ie.node;
const Pe = $(Ie), He = {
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
He.node;
const Be = $(He), Oe = {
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
Oe.node;
const oa = $(Oe), We = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
We.node;
const ca = $(We);
function k({ id: s, label: t, help: i, error: l, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(n.Label, { htmlFor: s, children: t }),
    r,
    i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: i }),
    /* @__PURE__ */ e.jsx(T, { message: l })
  ] });
}
function T({ message: s }) {
  return s ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: s }) : null;
}
function X({ id: s, label: t, help: i, checked: l, onChange: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(n.Switch, { id: s, checked: l, onCheckedChange: r }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(n.Label, { htmlFor: s, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: i })
    ] })
  ] });
}
function _({ value: s, onChange: t, error: i }) {
  return /* @__PURE__ */ e.jsx(k, { id: "reason", label: a("Reason"), error: i, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "reason", rows: 2, maxLength: 250, value: s, "aria-invalid": i !== void 0, onChange: (l) => t(l.target.value) }) });
}
function D({ children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(oa, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function q(s, t, i) {
  const l = JSON.stringify(t), [r, o] = N.useState(null);
  return N.useEffect(() => {
    const d = new AbortController(), x = window.setTimeout(async () => {
      try {
        const u = document.cookie.split("; ").find((h) => h.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", g = await fetch(s, {
          method: "POST",
          body: l,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(u) }
        });
        o({ body: l, errors: i, impact: g.ok ? { ...await g.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: l, errors: i, impact: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), d.abort();
    };
  }, [s, l, i]), r?.body === l && r.errors === i ? r.impact : null;
}
function Fe({ impact: s, labels: t }) {
  const i = Object.entries(s ?? {});
  return i.length > 0 ? /* @__PURE__ */ e.jsx(D, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([l, r]) => `${t[l] ?? l}: ${r}`).join(", ") }) }) : s === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function F(s) {
  return /^\d+$/.test(s.trim()) ? Number(s) : null;
}
function B(s) {
  const [t = 0, i = 1, l = 1] = s.split("-").map(Number);
  return new Date(t, i - 1, l).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const da = ({ limits: s, features: t, customers: i }) => ({
  limits: Object.fromEntries(s.map(({ key: l, value: r }) => [l, { to: r === null ? "unlimited" : "number", value: r === null ? "" : String(r) }])),
  open: Object.fromEntries(s.filter(({ open: l }) => l !== null).map(({ key: l, open: r }) => [l, r === !0])),
  features: Object.fromEntries(t.map(({ key: l, state: r }) => [l, r])),
  customers: i,
  reason: ""
}), ha = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function ua(s) {
  return /* @__PURE__ */ e.jsx(ma, { ...s }, s.version);
}
function ma(s) {
  const { version: t, limits: i, features: l, settingsNav: r } = s;
  n.useBreadcrumbs([{ label: a("Settings"), href: C("settings") }, { label: a("Access") }]);
  const o = f.useForm(da(s)), d = o.errors, x = {
    version: t,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([c, { to: m, value: v }]) => [c, { to: m, value: F(v) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, u = q(C("saas/access/impact"), x, o.errors), g = () => {
    o.transform((c) => ({ ...x, reason: c.reason, confirmed: u })), o.put(C("settings/access"), { preserveScroll: !0 });
  };
  n.useUnsavedChanges(o.isDirty, g);
  const h = (c, m) => o.setData("limits", { ...o.data.limits, [c]: { to: "number", value: "", ...o.data.limits[c], ...m } }), p = (c) => u?.[c] ?? 0;
  return /* @__PURE__ */ e.jsxs(n.SettingsLayout, { items: r, current: "access", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (c) => {
      c.preventDefault(), g();
    }, children: [
      /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(n.Card, { children: [
        /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: c, label: m, open: v }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(n.Label, { htmlFor: `limit-${c}`, children: m }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(n.Select, { value: o.data.limits[c]?.to, onValueChange: (b) => h(c, { to: b }), children: [
                /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: `limit-${c}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(n.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(n.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              o.data.limits[c]?.to === "number" && /* @__PURE__ */ e.jsx(
                n.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": a("How many :things", { things: m }),
                  value: o.data.limits[c]?.value ?? "",
                  "aria-invalid": d[`limits.${c}.value`] !== void 0,
                  onChange: (b) => h(c, { value: b.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(T, { message: d[`limits.${c}.to`] ?? d[`limits.${c}.value`] })
          ] }),
          p(c) > 0 && /* @__PURE__ */ e.jsx(D, { children: p(c) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: p(c) }) }),
          v !== null && /* @__PURE__ */ e.jsx(
            X,
            {
              id: `open-${c}`,
              label: a("New ones can be added"),
              help: a("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[c] === !0,
              onChange: (b) => o.setData("open", { ...o.data.open, [c]: b })
            }
          )
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsxs(n.Card, { children: [
        /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:grid saas:gap-5", children: ha().map(({ key: c, label: m, help: v }) => /* @__PURE__ */ e.jsx(
          X,
          {
            id: `customers-${c}`,
            label: m,
            help: v,
            checked: o.data.customers[c] === !0,
            onChange: (b) => o.setData("customers", { ...o.data.customers, [c]: b })
          },
          c
        )) })
      ] }),
      l.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { children: [
        /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map(({ key: c, label: m }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(n.Label, { htmlFor: `feature-${c}`, children: m }),
            /* @__PURE__ */ e.jsxs(n.Select, { value: o.data.features[c], onValueChange: (v) => o.setData("features", { ...o.data.features, [c]: v }), children: [
              /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: `feature-${c}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(T, { message: d[`features.${c}`] })
          ] }),
          p(c) > 0 && /* @__PURE__ */ e.jsx(D, { children: p(c) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: p(c) }) })
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(_, { value: o.data.reason, onChange: (c) => o.setData("reason", c), error: d.reason }),
        /* @__PURE__ */ e.jsx(T, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: o.processing || u === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function P({ list: s, columns: t, empty: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(n.Table, { children: [
      /* @__PURE__ */ e.jsx(n.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(n.TableRow, { children: t.map((l) => /* @__PURE__ */ e.jsx(n.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: l.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: l.label }) : l.label }, l.label)) }) }),
      /* @__PURE__ */ e.jsxs(n.TableBody, { className: "saas:max-lg:block", children: [
        s.rows.map((l) => /* @__PURE__ */ e.jsx(n.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: t.map((r, o) => {
          const d = o > 0 && !r.action;
          return /* @__PURE__ */ e.jsxs(n.TableCell, { className: d ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${r.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: r.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: r.cell(l) })
          ] }, r.label);
        }) }, l.id)),
        s.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: t.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: i }) })
      ] })
    ] }),
    s.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: s.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: s.page, pages: s.pages }) }),
        /* @__PURE__ */ e.jsx(oe, { href: s.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(ta, {}) }),
        /* @__PURE__ */ e.jsx(oe, { href: s.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(Ce, {}) })
      ] })
    ] })
  ] });
}
function oe({ href: s, label: t, children: i }) {
  return s === null ? /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: i }) : /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: s, preserveScroll: !0, "aria-label": t, children: i }) });
}
function A({ active: s, state: t }) {
  return /* @__PURE__ */ e.jsx(n.Badge, { variant: s ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function se(s) {
  return s.length === 0 ? a("The same as everyone") : s.map(({ label: t, feature: i, value: l }) => `${t}: ${i ? z(l === 1) : L(l)}`).join(", ");
}
const G = (s, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(s), L = (s) => s === null ? a("Unlimited") : String(s), z = (s) => a(s ? "On" : "Off");
function Y({ total: s, inUse: t }) {
  return s === t ? String(s) : a(":used of :total in use", { used: t, total: s });
}
function H(s) {
  switch (s) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function xa({ query: s, entities: t, customers: i }) {
  n.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (r) => {
    const o = { ...s, ...r };
    f.router.get(C("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(n.SearchInput, { value: s.search, onSearch: (r) => l({ search: r }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(n.Select, { value: s.own ? "own" : "all", onValueChange: (r) => l({ own: r === "own" }), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { className: "saas:w-56", "aria-label": a("Limits"), children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "own", children: a("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(P, { list: i, empty: s.search || s.own ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(f.Link, { href: C(`saas/customers/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }),
          r.email !== r.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.email })
        ] })
      },
      { label: a("Plan"), cell: (r) => r.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (r) => r.workspaces },
      ...t.map((r) => ({ label: r.label, cell: (o) => Y(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (r) => r.own ? /* @__PURE__ */ e.jsx(n.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: r.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
const Ae = (s) => a(s === "year" ? "By the year" : "By the month");
function K(s) {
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
function R({ label: s, value: t, action: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: s }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: t }),
      l && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: l })
    ] }),
    i
  ] });
}
function U({ shown: s, name: t, label: i = a("Change"), onClick: l }) {
  return s ? /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "sm", "aria-label": t, onClick: l, children: i }) : null;
}
function ne({ own: s, said: t }) {
  const i = { said: t, until: s.until ? B(s.until) : "", by: s.by ?? a("the system"), on: s.on ? B(s.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: s.until ? a("Set to :said until :until, by :by on :on.", i) : a("Set to :said with no end date, by :by on :on.", i) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: s.reason }) })
  ] });
}
function pa({ plan: s, off: t, products: i, grace: l, may: r, self: o, onChange: d, onGrace: x }) {
  const u = (c) => r[c] && !o && !t, g = te(s), h = r.plan && !i.some((c) => c.active), p = K(s?.status ?? "");
  return /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Plan") }),
      /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      t && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: a("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        R,
        {
          label: a("Plan"),
          value: s ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              Ae(s.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(U, { shown: u("plan") && !h, name: Le(s), label: te(s) ? void 0 : a("Give a plan"), onClick: () => d("plan") }),
          children: h ? a("There is no plan to give yet. Make one on the Plans page.") : !g && a("They have what everyone has.")
        }
      ),
      s && /* @__PURE__ */ e.jsx(R, { label: a("Status"), value: /* @__PURE__ */ e.jsx(n.Badge, { variant: p.variant, children: p.label }), action: /* @__PURE__ */ e.jsx(U, { shown: u("status"), name: V(a("Status")), onClick: () => d("status") }), children: s.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      s && g && /* @__PURE__ */ e.jsxs(
        R,
        {
          label: s.status === "grace" ? a("End of grace") : a("End date"),
          value: re(s) === null ? a("No end date") : B(re(s) ?? ""),
          action: /* @__PURE__ */ e.jsx(U, { shown: u("dates"), name: V(a("End date")), onClick: () => d("dates") }),
          children: [
            s.status === "grace" && s.end && `${a("The period ended on :day.", { day: B(s.end) })} `,
            s.cancelled && `${a("Cancelled by the customer.")} `,
            ga(s)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(R, { label: a("Days of grace"), value: String(l.days), action: /* @__PURE__ */ e.jsx(U, { shown: r.grace && !o, name: V(a("Days of grace")), onClick: x }), children: l.own ? /* @__PURE__ */ e.jsx(ne, { own: l.own, said: String(l.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const V = (s) => a("Change :name", { name: s }), te = (s) => s !== null && s.status !== "ended", Le = (s) => te(s) ? V(a("Plan")) : a("Give a plan");
function ga({ then: s, chosen: t }) {
  switch (s) {
    case "same":
      return a("Then the next period begins by itself, since it costs nothing.");
    case "next":
      return a("Then they get what they chose: :plan.", { plan: t ?? "" });
    case "grace":
      return a("Then the days of grace begin.");
    case "end":
      return a("Then the plan ends.");
    default:
      return null;
  }
}
const re = (s) => s?.status === "grace" ? s.graceEnd : s?.end ?? null;
function fa({ what: s, customer: t, plan: i, version: l, products: r, suggested: o, labels: d, onClose: x }) {
  const u = r.filter((y) => y.active), g = u.find((y) => y.id === i?.next) ?? u[0], h = C(`saas/customers/${t.id}/plan/${s}`), p = f.useForm({
    product: g?.id ?? 0,
    interval: g?.intervals.find((y) => y === i?.interval) ?? g?.intervals[0] ?? "",
    forever: !1,
    to: i?.status === "active" ? "ended" : "active",
    until: s === "dates" && re(i) || o,
    reason: ""
  }), { data: c } = p, m = p.errors, v = s === "plan" ? { product: c.product, interval: c.interval, forever: c.forever } : s === "status" ? { to: c.to } : { until: c.until }, b = q(`${h}/impact`, v, p.errors), j = u.find((y) => y.id === c.product), S = r.find((y) => y.id === i?.next), O = s === "plan" ? a("Plan") : s === "status" ? a("Status") : i?.status === "grace" ? a("End of grace") : a("End date"), w = (y) => {
    const M = u.find((W) => W.id === y)?.intervals ?? [];
    p.setData((W) => ({ ...W, product: y, interval: M.includes(W.interval) ? W.interval : M[0] ?? "" }));
  }, J = (y) => {
    y.preventDefault(), p.transform(({ reason: M }) => ({ ...v, version: l, reason: M, confirmed: b })), p.post(h, { preserveScroll: !0, onSuccess: x });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (y) => y || x(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: s === "plan" ? Le(i) : V(O) }),
      /* @__PURE__ */ e.jsx(n.DialogDescription, { children: i ? a("For :customer. Now: :state.", { customer: t.name, state: `${i.name} (${K(i.status).label})` }) : a("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: J, className: "saas:grid saas:gap-4", children: [
      s === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(k, { id: "product", label: a("Plan"), error: m.product, help: j && a("Includes: :things. The rest is the same as for everyone.", { things: se(j.includes) }), children: /* @__PURE__ */ e.jsx(ee, { id: "product", value: String(c.product), onChange: (y) => w(Number(y)), options: u.map((y) => [String(y.id), y.name]) }) }),
        /* @__PURE__ */ e.jsxs(k, { id: "interval", label: a("Period"), error: m.interval, help: c.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !c.forever && /* @__PURE__ */ e.jsx(ee, { id: "interval", value: c.interval, onChange: (y) => p.setData("interval", y), options: (j?.intervals ?? []).map((y) => [y, Ae(y)]) }),
          /* @__PURE__ */ e.jsx(ce, { checked: c.forever, onChange: (y) => p.setData("forever", y) })
        ] })
      ] }),
      s === "status" && /* @__PURE__ */ e.jsx(
        k,
        {
          id: "to",
          label: a("Set to"),
          error: m.to,
          help: c.to === "ended" ? a("They have what everyone has from now on.") : S && a("A new period begins, with what :plan includes now: :things.", { plan: S.name, things: se(S.includes) }),
          children: /* @__PURE__ */ e.jsx(ee, { id: "to", value: c.to, onChange: (y) => p.setData("to", y), options: [
            ...i?.status === "active" ? [] : [["active", K("active").label]],
            ...i?.status === "ended" ? [] : [["ended", K("ended").label]]
          ] })
        }
      ),
      s === "dates" && /* @__PURE__ */ e.jsxs(k, { id: "until", label: a("Last day"), error: m.until, children: [
        c.until !== null && /* @__PURE__ */ e.jsx(n.DatePicker, { id: "until", value: c.until, invalid: m.until !== void 0, onChange: (y) => p.setData("until", y ?? o) }),
        i?.status === "active" && /* @__PURE__ */ e.jsx(ce, { checked: c.until === null, onChange: (y) => p.setData("until", y ? null : i.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(Fe, { impact: b, labels: d }),
      /* @__PURE__ */ e.jsx(_, { value: c.reason, onChange: (y) => p.setData("reason", y), error: m.reason }),
      /* @__PURE__ */ e.jsx(T, { message: m.confirmed ?? (s === "status" ? void 0 : m.to) }),
      /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: x, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: p.processing || b === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ee({ id: s, value: t, options: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(n.Select, { value: t, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: s, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(n.SelectContent, { children: i.map(([r, o]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: r, children: o }, r)) })
  ] });
}
function ce({ checked: s, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(n.Checkbox, { id: "no-end", checked: s, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(n.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function ja({ customer: s, plan: t, version: i, products: l, grace: r, limits: o, features: d, suggested: x, workspaces: u, may: g, self: h, plansOff: p }) {
  n.useBreadcrumbs([{ label: a("Customers"), href: C("saas/customers") }, { label: s.name }]);
  const [c, m] = N.useState(null), [v, b] = N.useState(null), j = Object.fromEntries(o.map((w) => [w.key, w.label])), S = (w) => /* @__PURE__ */ e.jsx(U, { shown: g.override && !h, name: a("Change :name", { name: w.label }), onClick: () => m(w) }), O = { key: "grace_days", label: a("Days of grace"), ...r };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: s.name,
        description: s.email === s.name ? void 0 : s.email,
        back: { href: C("saas/customers"), label: a("Back to customers") },
        menu: g.log ? [{ label: a("What staff changed"), href: C(`activity?type=customer&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Pe, {}) }] : void 0
      }
    ),
    h && (g.override || g.plan || g.dates || g.status || g.grace) && /* @__PURE__ */ e.jsx(D, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(pa, { plan: t, off: p, products: l, grace: r, may: g, self: h, onChange: b, onGrace: () => m(O) }),
    /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((w) => /* @__PURE__ */ e.jsx(
        R,
        {
          label: w.label,
          action: S(w),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: L(w.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: Y(w) })
            ] })
          ] }),
          children: w.own ? /* @__PURE__ */ e.jsx(ne, { own: w.own, said: L(w.own.value) }) : de(w.plan)
        },
        w.key
      )) })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.map((w) => /* @__PURE__ */ e.jsxs(R, { label: w.label, action: S(w), value: /* @__PURE__ */ e.jsx(n.Badge, { variant: w.on ? "success" : "secondary", children: z(w.on) }), children: [
        w.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        w.own ? /* @__PURE__ */ e.jsx(ne, { own: w.own, said: z(w.own.value === 1) }) : !w.off && de(w.plan)
      ] }, w.key)) })
    ] }),
    u && /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(P, { list: u, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (w) => /* @__PURE__ */ e.jsx(f.Link, { href: C(`saas/workspaces/${w.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: w.name }) },
        { label: a("Their role"), cell: (w) => H(w.role) },
        { label: a("State"), cell: (w) => /* @__PURE__ */ e.jsx(A, { ...w }) }
      ] })
    ] }),
    c && /* @__PURE__ */ e.jsx(va, { customer: s, item: c, suggested: x, labels: j, onClose: () => m(null) }, c.key),
    v && /* @__PURE__ */ e.jsx(fa, { what: v, customer: s, plan: t, version: i, products: l, suggested: x, labels: j, onClose: () => b(null) })
  ] });
}
const de = (s) => s === null ? a("Same as everyone") : a("By their plan, :plan", { plan: s });
function va({ customer: s, item: t, suggested: i, labels: l, onClose: r }) {
  const o = "limit" in t ? t : null, d = "days" in t ? t : null, x = "on" in t ? t : null, u = o ? L(o.free) : d ? String(d.everyone) : z(x?.free === !0), g = "plan" in t ? t.plan : null, h = C(`saas/customers/${s.id}/limits`), p = f.useForm({
    key: t.key,
    to: x ? x.on ? "off" : "on" : "number",
    value: String(o?.limit ?? d?.days ?? ""),
    until: d ? null : i,
    reason: ""
  }), c = p.errors, m = { key: p.data.key, to: p.data.to, value: F(p.data.value), until: p.data.until }, v = q(`${h}/impact`, m, p.errors), b = (j) => {
    j.preventDefault(), p.transform((S) => ({ ...S, ...m, confirmed: v })), p.post(h, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (j) => j || r(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: a("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(n.DialogDescription, { children: o ? a("For :customer. May have now: :limit. Has: :count.", { customer: s.name, limit: L(o.limit), count: Y(o) }) : a("For :customer. Now: :state.", { customer: s.name, state: d ? d.days : z(x?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: b, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(k, { id: "to", label: a(o ? "May have" : "Set to"), help: d && a("It counts for grace that begins later. For grace that is running, change its end date."), error: c.to, children: /* @__PURE__ */ e.jsxs(n.Select, { value: p.data.to, onValueChange: (j) => p.setData("to", j), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          x ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: "number", children: a("A number") }),
            o && /* @__PURE__ */ e.jsx(n.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(n.SelectItem, { value: "default", children: g === null ? a("Same as everyone (:default)", { default: u }) : a("As in their plan, :plan (:default)", { plan: g, default: u }) })
        ] })
      ] }) }),
      p.data.to === "number" && /* @__PURE__ */ e.jsx(k, { id: "value", label: a(d ? "How many days" : "How many"), error: c.value, children: /* @__PURE__ */ e.jsx(
        n.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: p.data.value,
          "aria-invalid": c.value !== void 0,
          onChange: (j) => p.setData("value", j.target.value)
        }
      ) }),
      p.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        k,
        {
          id: "until",
          label: a("Last day"),
          error: c.until,
          help: p.data.until === null ? a("It stays until staff change it.") : g === null ? a("After that it is the same as everyone again: :default.", { default: u }) : a("After that their plan counts again, :plan: :default.", { plan: g, default: u }),
          children: [
            p.data.until !== null && /* @__PURE__ */ e.jsx(n.DatePicker, { id: "until", value: p.data.until, invalid: c.until !== void 0, onChange: (j) => p.setData("until", j ?? i) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(n.Checkbox, { id: "no-end", checked: p.data.until === null, onCheckedChange: (j) => p.setData("until", j ? null : i) }),
              /* @__PURE__ */ e.jsx(n.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(Fe, { impact: v, labels: l }),
      /* @__PURE__ */ e.jsx(_, { value: p.data.reason, onChange: (j) => p.setData("reason", j), error: c.reason }),
      /* @__PURE__ */ e.jsx(T, { message: c.confirmed }),
      /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: p.processing || v === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ze() {
  const s = f.useForm({ name: "" }), t = (i) => {
    i.preventDefault(), s.post(C("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(k, { id: "name", label: a("Name"), error: s.errors.name, children: /* @__PURE__ */ e.jsx(n.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: s.data.name, "aria-invalid": s.errors.name !== void 0, onChange: (i) => s.setData("name", i.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: s.processing, children: a("Make workspace") }) })
  ] });
}
function ba({ name: s, workspaces: t, more: i, things: l, waiting: r, creating: o }) {
  const d = l.every((x) => x.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(wa, { name: s, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Hello, :name", { name: s }) }),
    r && /* @__PURE__ */ e.jsxs(D, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(f.Link, { href: C("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    l.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: l.map((x) => /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: x.label }),
        d && x.create && /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: Y(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: x.list, children: a("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(n.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(f.Link, { href: C(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: H(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(A, { ...x }),
          /* @__PURE__ */ e.jsx(Ce, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        i > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(f.Link, { href: C("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: i }) }) })
      ] })
    ] })
  ] });
}
function wa({ name: s, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Welcome, :name", { name: s }), description: t.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx(ze, {}) })
    ] }) : /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(n.CardDescription, { children: [
        t.why,
        " ",
        a("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    t.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function ya({ title: s, text: t, invitation: i }) {
  const [l, r] = N.useState(!1), [o, d] = N.useState(), x = () => {
    r(!0), f.router.post(i?.accept ?? "", {}, { onError: (u) => d(Object.values(u)[0]), onFinish: () => r(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s }),
    /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: s }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: i ? `${a(":name would like to work with you there.", { name: i.by })} ${i.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(T, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: i ? /* @__PURE__ */ e.jsx(n.Button, { disabled: l, onClick: x, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: C(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function Ca({ workspaces: s, creating: t }) {
  n.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [i, l] = N.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: a("Workspaces"),
        description: t.why ?? a("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(n.Button, { onClick: () => l(!0), children: [
          /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(P, { list: s, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(f.Link, { href: C(`workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: a("Your role"), cell: (r) => H(r.role) },
      { label: a("State"), cell: (r) => /* @__PURE__ */ e.jsx(A, { ...r }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(n.Dialog, { open: i, onOpenChange: l, children: /* @__PURE__ */ e.jsxs(n.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(n.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(n.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(ze, {})
    ] }) })
  ] });
}
function I({ title: s, action: t, destructive: i = !1, ready: l = !0, back: r = a("Cancel"), more: o, onClose: d, send: x, children: u }) {
  const [g, h] = N.useState(!1), [p, c] = N.useState(), m = () => {
    h(!0), x({ preserveScroll: !0, onSuccess: d, onError: (v) => c(Object.values(v)[0]), onFinish: () => h(!1) });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (v) => v || d(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: s }),
      /* @__PURE__ */ e.jsx(n.DialogDescription, { children: u })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(T, { message: p }),
    /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: d, children: r }),
      /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: i ? "destructive" : "default", disabled: g || !l, onClick: m, children: t })
    ] })
  ] }) });
}
function Na({ url: s, workspace: t, owner: i, people: l, invitations: r, may: o }) {
  const [d, x] = N.useState(null), u = () => x(null), g = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, h = { ...l, rows: l.page === 1 ? [{ id: 0, ...i, ...g }, ...l.rows] : l.rows, total: l.total + 1 }, p = (m) => [
    ...m.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...m.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...m.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && m.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...m.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], c = h.rows.some((m) => p(m).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(n.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(ca, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(P, { list: h, empty: null, columns: [
        { label: a("Person"), cell: (m) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(ka, { ...m }),
          m.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: m.by }) })
        ] }) },
        { label: a("Role"), cell: (m) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          H(m.role),
          m.offered && /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...c ? [{
          label: a("Actions"),
          action: !0,
          cell: (m) => p(m).length > 0 && /* @__PURE__ */ e.jsx(ue, { of: m.name, items: p(m).map(({ label: v, what: b }) => ({ label: v, destructive: b === "remove", onSelect: () => x({ what: b, who: m }) })) })
        }] : []
      ] })
    ] }),
    r !== null && r.total > 0 && /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(P, { list: r, empty: null, columns: [
        { label: a("Email address"), cell: (m) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.email }) },
        { label: a("Role"), cell: (m) => H(m.role) },
        { label: a("Invited by"), cell: (m) => m.by },
        { label: a("Works until"), cell: (m) => m.expired ? /* @__PURE__ */ e.jsx(n.Badge, { variant: "warning", children: a("Expired") }) : B(m.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (m) => m.remove && /* @__PURE__ */ e.jsx(ue, { of: m.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => x({ what: "invite", email: m.email, role: m.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: m }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(Sa, { url: s, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: u }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(I, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: u, send: (m) => f.router.delete(`${s}/people/${d.invitation.id}`, m), children: a("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(I, { title: a("Remove :name?", { name: d.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: u, send: (m) => f.router.delete(`${s}/people/${d.who.id}`, m), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      he(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(I, { title: a("Make :name a workspace admin?", { name: d.who.name }), action: a("Make workspace admin"), onClose: u, send: (m) => f.router.put(`${s}/people/${d.who.id}`, { role: "admin" }, m), children: a("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(I, { title: a("Make :name a member?", { name: d.who.name }), action: a("Make member"), onClose: u, send: (m) => f.router.put(`${s}/people/${d.who.id}`, { role: "member" }, m), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      he(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(I, { title: a("Offer :workspace to :name?", { workspace: t, name: d.who.name }), action: a("Send the offer"), onClose: u, send: (m) => f.router.post(`${s}/offer`, { member: d.who.id }, m), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(I, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: u, send: (m) => f.router.delete(`${s}/offer`, m), children: a("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const he = (s) => s.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: s.join(", ") })}`;
function ue({ of: s, items: t }) {
  return /* @__PURE__ */ e.jsxs(n.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(n.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: s }), children: /* @__PURE__ */ e.jsx(ra, {}) }) }),
    /* @__PURE__ */ e.jsx(n.DropdownMenuContent, { align: "end", children: t.map(({ label: i, destructive: l, onSelect: r }) => /* @__PURE__ */ e.jsx(n.DropdownMenuItem, { variant: l ? "destructive" : "default", onSelect: r, children: i }, i)) })
  ] });
}
function ka({ name: s, email: t, you: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s }),
    i && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      a("you"),
      ")"
    ] }),
    t && t !== s && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: t })
  ] });
}
function Sa({ url: s, admin: t, onClose: i, ...l }) {
  const r = f.useForm({ email: l.email, role: l.role }), o = (d) => {
    d.preventDefault(), r.post(`${s}/invitations`, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (d) => d || i(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(n.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(k, { id: "email", label: a("Email address"), error: r.errors.email, children: /* @__PURE__ */ e.jsx(n.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: r.data.email, "aria-invalid": r.errors.email !== void 0, onChange: (d) => r.setData("email", d.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(k, { id: "role", label: a("Role"), error: r.errors.role, help: r.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(n.Select, { value: r.data.role, onValueChange: (d) => r.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "member", children: H("member") }),
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "admin", children: H("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: r.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function Da({ workspace: s, role: t, owner: i, people: l, invitations: r, invited: o, offer: d, things: x, may: u }) {
  n.useBreadcrumbs([{ label: a("Workspaces"), href: C("workspaces") }, { label: s.name }]);
  const [g, h] = N.useState(null), [p, c] = N.useState(), m = C(`workspaces/${s.id}`), v = () => h(null), b = { preserveScroll: !0, onError: (j) => c(Object.values(j)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: s.name,
        back: { href: C("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: H(t) }),
        menu: [
          ...u.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(la, {}), onSelect: () => h("rename") }] : [],
          ...u.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx($e, {}), onSelect: () => h("off") }] : [],
          ...u.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(ia, {}), onSelect: () => h("leave") }] : [],
          ...u.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Be, {}), destructive: !0, onSelect: () => h("delete") }] : []
        ],
        children: !s.active && /* @__PURE__ */ e.jsx(A, { ...s })
      }
    ),
    s.why && /* @__PURE__ */ e.jsxs(D, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        s.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      u.switchOn && /* @__PURE__ */ e.jsx(n.Button, { size: "sm", className: "saas:mt-3", onClick: () => f.router.post(`${m}/switch`, { on: !0 }, b), children: a("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: B(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx(n.Button, { onClick: () => h("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(T, { message: p }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((j) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: j.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: j.total === 0 ? a("Nothing here yet.") : Y(j) })
        ] }),
        j.list && j.total > 0 && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: j.list, children: a("Open") }) }),
        j.create && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: j.create, children: [
          /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, j.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(Na, { url: m, workspace: s.name, owner: i, people: l, invitations: r, may: u }),
    g === "rename" && /* @__PURE__ */ e.jsx(Ta, { name: s.name, url: m, onClose: v }),
    g === "off" && /* @__PURE__ */ e.jsx(I, { title: a("Switch :name off?", { name: s.name }), action: a("Switch off"), onClose: v, send: (j) => f.router.post(`${m}/switch`, { on: !1 }, j), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    g === "leave" && /* @__PURE__ */ e.jsxs(I, { title: a("Leave :name?", { name: s.name }), action: a("Leave"), destructive: !0, onClose: v, send: (j) => f.router.post(`${m}/leave`, {}, j), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    g === "take-over" && /* @__PURE__ */ e.jsx(I, { title: a("Take over :name?", { name: s.name }), action: a("Take it over"), onClose: v, send: (j) => f.router.post(`${m}/take-over`, {}, j), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: i.name }) }),
    g === "delete" && /* @__PURE__ */ e.jsx(I, { title: a("Delete :name?", { name: s.name }), action: a("Delete"), destructive: !0, onClose: v, send: (j) => f.router.delete(m, j), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function Ta({ name: s, url: t, onClose: i }) {
  const l = f.useForm({ name: s }), r = (o) => {
    o.preventDefault(), l.put(t, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (o) => o || i(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(n.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: r, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(k, { id: "name", label: a("Name"), error: l.errors.name, children: /* @__PURE__ */ e.jsx(n.Input, { id: "name", required: !0, maxLength: 255, value: l.data.name, "aria-invalid": l.errors.name !== void 0, onChange: (o) => l.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: l.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
const le = () => a("Then you have what comes without a plan.");
function $a({ url: s, version: t, plan: i, has: l, lost: r, products: o, may: d, labels: x, features: u, contact: g, impersonating: h }) {
  n.useBreadcrumbs([{ label: a("Plan") }]);
  const [p, c] = N.useState(null), m = o.some(({ prices: b }) => b.some(({ price: j }) => j > 0)), v = i !== null && Object.keys(r).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    h && /* @__PURE__ */ e.jsx(D, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(n.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: i?.name ?? a("You have no plan") }),
          i?.status === "trialing" && /* @__PURE__ */ e.jsx(n.Badge, { variant: "success", children: a("On trial") }),
          i?.status === "grace" && /* @__PURE__ */ e.jsx(n.Badge, { variant: "warning", children: a("Period over") }),
          i?.cancelled && /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: i === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(Ia, { plan: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(Me, { items: l }),
        v && /* @__PURE__ */ e.jsx(Re, { lost: r, labels: x, features: u, later: !0 })
      ] }),
      !h && (d.keep || d.cancel) && /* @__PURE__ */ e.jsxs(n.CardFooter, { className: "saas:gap-2", children: [
        d.keep && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", onClick: () => c({ what: "keep" }), children: i?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        d.cancel && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", onClick: () => c({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    o.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        m && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(Ha, { contact: g }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: o.map((b) => /* @__PURE__ */ e.jsx(Ba, { product: b, mine: i?.product === b.id, readOnly: h, onChoose: (j, S) => c({ what: j, product: b, interval: S }) }, b.id)) })
    ] }),
    p && /* @__PURE__ */ e.jsx(Oa, { choice: p, url: s, version: t, plan: i, labels: x, features: u, onClose: () => c(null) })
  ] });
}
function Ia({ plan: s }) {
  if (s.over) return a("This period is over. What comes next starts within a few minutes.");
  if (s.then === "never") return a("It has no end date.");
  const t = B((s.status === "grace" ? s.graceEnd : s.end) ?? "");
  return s.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s.end && a("Your period ended on :day.", { day: B(s.end) }),
    " ",
    a("You keep what you have until :day.", { day: t }),
    " ",
    s.then === "next" ? a("Then you get :plan.", { plan: s.next?.name ?? "" }) : le()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: t }),
    " ",
    Pa(s)
  ] });
}
function Pa({ then: s, next: t, graceDays: i }) {
  switch (s) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "next":
      return t?.free ? a("Then you get :plan.", { plan: t.name }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: t?.name ?? "" });
    case "grace":
      return a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: i });
    default:
      return le();
  }
}
function Me({ items: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: s.map(({ label: t, feature: i, value: l }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: i ? z(l === 1) : L(l) })
  ] }, t)) });
}
function Ha({ contact: s }) {
  return s === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    s.url ? /* @__PURE__ */ e.jsx("a", { href: s.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: s.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: s.text })
  ] });
}
const Ee = (s, t, i) => s === 0 ? a("Free") : t === "year" ? a(":price a year", { price: G(s, i) }) : a(":price a month", { price: G(s, i) });
function Ba({ product: s, mine: t, readOnly: i, onChoose: l }) {
  const { options: r, prices: o, currency: d } = s, x = (u, g) => {
    const h = u === "trial" ? a("Try it for :count days", { count: s.trialDays }) : a(u === "start" ? "Take this plan" : "Take it after this period");
    return r.filter((p) => p.what === u).length > 1 ? `${h} (${a(g === "year" ? "By the year" : "By the month")})` : h;
  };
  return /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(n.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: s.name }),
        t && /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: u, interval: g }) => Ee(u, g, d)))].map((u) => /* @__PURE__ */ e.jsx("p", { children: u }, u)) }),
      s.description && /* @__PURE__ */ e.jsx(n.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.description })
    ] }),
    /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(Me, { items: s.includes }) }),
    !i && r.length > 0 && /* @__PURE__ */ e.jsx(n.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: r.map(({ what: u, interval: g }) => /* @__PURE__ */ e.jsx(n.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: u === "next" ? "outline" : "default", "aria-label": `${s.name}: ${x(u, g)}`, onClick: () => l(u, g), children: x(u, g) }, u + g)) })
  ] });
}
function Re({ lost: s, labels: t, features: i, later: l = !1 }) {
  const r = Object.entries(s).map(([d, x]) => i.includes(d) ? t[d] : `${t[d]}: ${x}`).join(", "), o = Object.keys(s).some((d) => !i.includes(d));
  return /* @__PURE__ */ e.jsxs(D, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      l ? a("As things are now, this goes out of use then: :things.", { things: r }) : a("This goes out of use: :things.", { things: r }),
      " ",
      a("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: a(l ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function Oa({ choice: { what: s, product: t, interval: i }, url: l, version: r, plan: o, labels: d, features: x, onClose: u }) {
  const [g, h] = N.useState({}), p = { product: t?.id, interval: i }, c = q(`${l}/${s}/impact`, p, g), m = t?.name ?? o?.name ?? "", v = o?.end ? B(o.end) : "", b = t?.prices.find((S) => S.interval === i), j = {
    trial: { title: a("Try :plan?", { plan: m }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: t?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: m }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    next: { title: a("Take :plan after this period?", { plan: m }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: v, plan: m }), b && b.price > 0 ? a("It costs :price. Ask us before that day how to pay for it.", { price: Ee(b.price, b.interval, t?.currency ?? "") }) : a("It costs nothing."), a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: m }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: v }), le(), a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: m }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[s];
  return /* @__PURE__ */ e.jsx(
    I,
    {
      title: j.title,
      action: j.action,
      back: a("Back"),
      destructive: s === "cancel",
      ready: c !== null,
      onClose: u,
      more: c !== null && Object.keys(c).length > 0 && /* @__PURE__ */ e.jsx(Re, { lost: c, labels: d, features: x, later: s === "next" || s === "cancel" }),
      send: (S) => f.router.post(`${l}/${s}`, { ...p, version: r, confirmed: c }, { ...S, onError: (O) => {
        h(O), S.onError(O);
      } }),
      children: j.text.join(" ")
    }
  );
}
function Wa(s) {
  return /* @__PURE__ */ e.jsx(Fa, { ...s }, s.version);
}
function Fa({ version: s, plans: t, trials: i, graceDays: l, people: r, settingsNav: o }) {
  n.useBreadcrumbs([{ label: a("Settings"), href: C("settings") }, { label: a("Plan rules") }]);
  const d = f.useForm({ plans: t, trials: i, graceDays: String(l), reason: "" }), { data: x } = d, u = d.errors, g = () => {
    d.transform((h) => ({ ...h, version: s, graceDays: F(h.graceDays) })), d.put(C("settings/plans"), { preserveScroll: !0 });
  };
  return n.useUnsavedChanges(d.isDirty, g), /* @__PURE__ */ e.jsxs(n.SettingsLayout, { items: o, current: "plans", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
      h.preventDefault(), g();
    }, children: [
      /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(n.Card, { children: [
        /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            X,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: x.plans,
              onChange: (h) => d.setData("plans", h)
            }
          ),
          t && !x.plans && /* @__PURE__ */ e.jsxs(D, { children: [
            r.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: r.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !t && x.plans && r.all > 0 && /* @__PURE__ */ e.jsxs(D, { children: [
            r.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: r.all }),
            " ",
            r.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              r.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: r.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(X, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: x.trials, onChange: (h) => d.setData("trials", h) }),
          i && !x.trials && r.trialing > 0 && /* @__PURE__ */ e.jsx(D, { children: r.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: r.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(n.Card, { children: [
        /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(k, { id: "grace", label: a("Days of grace"), error: u.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(n.Input, { id: "grace", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: x.graceDays, "aria-invalid": u.graceDays !== void 0, onChange: (h) => d.setData("graceDays", h.target.value) }) }),
          F(x.graceDays) !== l && r.grace > 0 && /* @__PURE__ */ e.jsxs(D, { children: [
            r.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: r.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(_, { value: x.reason, onChange: (h) => d.setData("reason", h), error: u.reason }),
        /* @__PURE__ */ e.jsx(T, { message: u.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: d.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const me = (s) => s.trim() === "" ? null : F(s) ?? s;
function Aa(s) {
  return /* @__PURE__ */ e.jsx(La, { ...s }, s.product.version);
}
function La({ id: s, product: t, customers: i, list: l }) {
  const r = s === null ? a("New plan") : t.name;
  n.useBreadcrumbs([l ? { label: a("Plans"), href: C("saas/products") } : { label: a("Plans") }, { label: r }]);
  const o = f.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    trial: String(t.trial),
    includes: Object.fromEntries(t.includes.map(({ key: h, to: p, value: c }) => [h, { to: p, value: c === null ? "" : String(c) }]))
  }), { data: d } = o, x = o.errors, u = () => {
    o.transform((h) => ({
      ...h,
      version: t.version,
      monthly: me(h.monthly),
      yearly: me(h.yearly),
      trial: F(h.trial),
      includes: Object.fromEntries(Object.entries(h.includes).map(([p, { to: c, value: m }]) => [p, { to: c, value: F(m) }]))
    })), s === null ? o.post(C("saas/products")) : o.put(C(`saas/products/${s}`));
  };
  n.useUnsavedChanges(o.isDirty, u);
  const g = (h, p) => o.setData("includes", { ...d.includes, [h]: { to: "default", value: "", ...d.includes[h], ...p } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
    h.preventDefault(), u();
  }, children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: r }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: r, back: l ? { href: C("saas/products"), label: a("Back to plans") } : void 0 }),
    s !== null && /* @__PURE__ */ e.jsxs(D, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        i === 1 ? a("1 customer has this plan now.") : a(":count customers have this plan now.", { count: i }),
        " ",
        a("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: a("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Plan") }) }),
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(k, { id: "name", label: a("Name"), error: x.name, children: /* @__PURE__ */ e.jsx(n.Input, { id: "name", required: !0, maxLength: 100, value: d.name, "aria-invalid": x.name !== void 0, onChange: (h) => o.setData("name", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(k, { id: "description", label: a("Description"), error: x.description, children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: d.description, "aria-invalid": x.description !== void 0, onChange: (h) => o.setData("description", h.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((h) => /* @__PURE__ */ e.jsx(
          k,
          {
            id: h,
            label: h === "monthly" ? a("Price a month (:currency)", { currency: t.currency }) : a("Price a year (:currency)", { currency: t.currency }),
            error: x[h],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(n.Input, { id: h, type: "number", min: 0, step: 1, inputMode: "numeric", value: d[h], "aria-invalid": x[h] !== void 0, onChange: (p) => o.setData(h, p.target.value) })
          },
          h
        )) }),
        /* @__PURE__ */ e.jsx(k, { id: "trial", label: a("Days of trial"), error: x.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(n.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: d.trial, "aria-invalid": x.trial !== void 0, onChange: (h) => o.setData("trial", h.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(n.Switch, { id: "active", checked: d.active, onCheckedChange: (h) => o.setData("active", h) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx(n.Label, { htmlFor: "active", className: "saas:font-normal", children: a("Sold") }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: a("Off: nobody gets it any more. Who has it keeps it, also for the next periods.") })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("What it includes") }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("For all the workspaces a customer owns. A limit set on a customer's own page comes before the one here.") })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: h, label: p, feature: c, everyone: m }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(n.Label, { htmlFor: `include-${h}`, children: p }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(n.Select, { value: d.includes[h]?.to, onValueChange: (v) => g(h, { to: v }), children: [
            /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: `include-${h}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(n.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: c ? z(m === 1) : L(m) }) }),
              c ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(n.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          d.includes[h]?.to === "number" && /* @__PURE__ */ e.jsx(
            n.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: p }),
              value: d.includes[h]?.value ?? "",
              "aria-invalid": x[`includes.${h}.value`] !== void 0,
              onChange: (v) => g(h, { value: v.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(T, { message: x[`includes.${h}.to`] ?? x[`includes.${h}.value`] })
      ] }, h)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(T, { message: x.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function za({ monthly: s, yearly: t, currency: i, trial: l }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: G(s, i) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: G(t, i) }) }),
    s === null && t === null && a("No price"),
    l > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: l }) })
  ] });
}
function Ma({ products: s, may: t }) {
  n.useBreadcrumbs([{ label: a("Plans") }]);
  const [i, l] = N.useState(null), [r, o] = N.useState(!1), d = (u, g) => {
    const h = s.map((p) => p.id);
    h.splice(g, 0, ...h.splice(u, 1)), f.router.put(C("saas/products/order"), { ids: h }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, x = /* @__PURE__ */ e.jsx(n.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: C("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(Z, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? x : void 0 }),
    /* @__PURE__ */ e.jsx(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(P, { list: { rows: s, total: s.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(f.Link, { href: C(`saas/products/${u.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: u.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.name }),
          !u.active && /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          u.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: u.description })
        ] })
      },
      { label: a("Price"), cell: (u) => /* @__PURE__ */ e.jsx(za, { ...u }) },
      { label: a("Includes"), cell: (u) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: se(u.includes) }) },
      { label: a("Customers"), cell: (u) => u.customers },
      ...t.update || t.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (u) => {
          const g = s.indexOf(u);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !u.used && /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: u.name }), onClick: () => l(u), children: /* @__PURE__ */ e.jsx(Be, {}) }),
            t.update && s.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: r || g === 0, "aria-label": a("Move :name up", { name: u.name }), onClick: () => d(g, g - 1), children: /* @__PURE__ */ e.jsx(na, {}) }),
              /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: r || g === s.length - 1, "aria-label": a("Move :name down", { name: u.name }), onClick: () => d(g, g + 1), children: /* @__PURE__ */ e.jsx(aa, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    i && /* @__PURE__ */ e.jsx(
      I,
      {
        title: a("Delete :name?", { name: i.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => l(null),
        send: (u) => f.router.delete(C(`saas/products/${i.id}`), u),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function Ea({ usage: s }) {
  return n.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: s.map(({ key: t, ...i }) => /* @__PURE__ */ e.jsx(Ra, { ...i }, t)) }),
    s.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: i, waiting: l }) => /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(n.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(n.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(P, { list: l, empty: null, columns: [
        { label: a("Name"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: r.title }) },
        { label: a("What you can do"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: r.why }) }
      ] })
    ] }, t))
  ] });
}
function Ra({ label: s, limit: t, total: i, inUse: l }) {
  const r = t === null ? 0 : t === 0 ? 100 : Math.min(100, i / t * 100), o = t !== null && i >= t;
  return /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(n.CardTitle, { children: s }),
      i !== l && /* @__PURE__ */ e.jsx(n.CardDescription, { children: a(":used in use, :waiting not in use", { used: l, waiting: i - l }) })
    ] }),
    /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: t === null ? i : a(":used of :limit", { used: i, limit: t }) }),
      t === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${r}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? i > t ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: t - i }) })
      ] })
    ] })
  ] });
}
function _a({ query: s, entities: t, workspaces: i }) {
  n.useBreadcrumbs([{ label: a("Workspaces") }]);
  const l = (r) => {
    const o = { ...s, ...r };
    f.router.get(C("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(n.SearchInput, { value: s.search, onSearch: (r) => l({ search: r }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(n.Select, { value: s.state ?? "all", onValueChange: (r) => l({ state: r === "all" ? null : r }), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(n.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(P, { list: i, empty: s.search || s.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(f.Link, { href: C(`saas/workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: a("Owner"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        r.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.owner.email !== r.owner.name && r.owner.email })
      ] }) },
      { label: a("People"), cell: (r) => r.people },
      ...t.map((r) => ({ label: r.label, cell: (o) => Y(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (r) => /* @__PURE__ */ e.jsx(A, { ...r }) }
    ] }) })
  ] });
}
function Ya({ workspace: s, people: t, entities: i, may: l, self: r }) {
  n.useBreadcrumbs([{ label: a("Workspaces"), href: C("saas/workspaces") }, { label: s.name }]);
  const [o, d] = N.useState(null), [x, u] = N.useState(!1), g = C(`saas/workspaces/${s.id}`), h = l.switch && !r;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: s.name,
        back: { href: C("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...h ? [{
            label: s.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx($e, {}),
            destructive: !s.staff,
            onSelect: () => d({ url: `${g}/switch`, name: s.name, on: s.staff, whole: !0 })
          }] : [],
          ...l.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(sa, {}), onSelect: () => u(!0) }] : [],
          ...l.log ? [{ label: a("What staff changed"), href: C(`activity?type=workspace&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Pe, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(A, { ...s })
      }
    ),
    r && l.switch && /* @__PURE__ */ e.jsx(D, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "saas:text-sm", children: [
        l.customers ? /* @__PURE__ */ e.jsx(f.Link, { href: C(`saas/customers/${s.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: s.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s.owner.name }),
        s.owner.email !== s.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: s.owner.email })
      ] })
    ] }),
    i.map((p) => /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: p.label }) }),
      /* @__PURE__ */ e.jsx(P, { list: p, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (c) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.title }) },
        { label: a("State"), cell: (c) => /* @__PURE__ */ e.jsx(A, { ...c }) },
        ...h ? [{
          label: a("Actions"),
          action: !0,
          cell: (c) => /* @__PURE__ */ e.jsx(
            n.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": c.staff ? a("Switch :name on again", { name: c.title }) : a("Switch :name off", { name: c.title }),
              onClick: () => d({ url: `${g}/${p.key}/${c.id}/switch`, name: c.title, on: c.staff, whole: !1 }),
              children: c.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, p.key)),
    /* @__PURE__ */ e.jsxs(n.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(n.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(P, { list: t, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (p) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: p.name }),
          p.email !== p.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: p.email })
        ] }) },
        { label: a("Role"), cell: (p) => p.invited ? a(":role, invited", { role: H(p.role) }) : H(p.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(Ua, { switching: o, onClose: () => d(null) }),
    x && /* @__PURE__ */ e.jsx(Va, { workspace: s, url: `${g}/transfer`, labels: Object.fromEntries(i.map((p) => [p.key, p.label])), onClose: () => u(!1) })
  ] });
}
function Ua({ switching: { url: s, name: t, on: i, whole: l }, onClose: r }) {
  const o = f.useForm({ on: i, reason: "" }), d = (x) => {
    x.preventDefault(), o.post(s, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (x) => x || r(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: i ? a("Switch :name on again?", { name: t }) : a("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(n.DialogDescription, { children: [
        a(i ? "It is in use again as soon as the owner has room for it." : l ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !i && " ",
        !i && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(_, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(T, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(n.Button, { type: "submit", variant: i ? "default" : "destructive", disabled: o.processing, children: a(i ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Va({ workspace: s, url: t, labels: i, onClose: l }) {
  const r = f.useForm({ email: "", reason: "" }), o = r.errors, d = q(`${t}/impact`, { email: r.data.email }, r.errors), x = Object.entries(d ?? {}), u = (g) => {
    g.preventDefault(), r.transform((h) => ({ ...h, confirmed: d })), r.post(t, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(n.Dialog, { open: !0, onOpenChange: (g) => g || l(), children: /* @__PURE__ */ e.jsxs(n.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(n.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(n.DialogTitle, { children: a("Transfer :name", { name: s.name }) }),
      /* @__PURE__ */ e.jsxs(n.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: s.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(k, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(n.Input, { id: "email", type: "email", required: !0, value: r.data.email, "aria-invalid": o.email !== void 0, onChange: (g) => r.setData("email", g.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx(D, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([g, h]) => `${i[g] ?? a("Workspaces")}: ${h}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(_, { value: r.data.reason, onChange: (g) => r.setData("reason", g), error: o.reason }),
      /* @__PURE__ */ e.jsx(T, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(n.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(n.Button, { type: "submit", disabled: r.processing || d === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
Ye({
  pages: {
    "Saas/Customers/Index": xa,
    "Saas/Customers/Show": ja,
    "Saas/Products/Index": Ma,
    "Saas/Products/Edit": Aa,
    "Saas/Workspaces/Index": _a,
    "Saas/Workspaces/Show": Ya,
    "Saas/Access": ua,
    "Saas/PlanRules": Wa,
    // Customers
    "Saas/Home": ba,
    "Saas/MyWorkspaces/Index": Ca,
    "Saas/MyWorkspaces/Show": Da,
    "Saas/Plan": $a,
    "Saas/Usage": Ea,
    "Saas/Invitation": ya
  }
});
