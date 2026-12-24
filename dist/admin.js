function ie() {
  const n = globalThis.Sunrice;
  if (!n)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return n;
}
function Ke(n) {
  const t = ie();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [i, l] of Object.entries(n.pages ?? {}))
    t.registerPage(i, l);
  for (const [i, l] of Object.entries(n.lazyPages ?? {}))
    t.registerPageLoader(i, l);
}
function s(n, t = {}) {
  return ie().t(n, t);
}
function b(n = "") {
  return ie().adminUrl(n);
}
const xe = globalThis.Sunrice;
if (!xe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = xe.modules["react/jsx-runtime"], pe = globalThis.Sunrice;
if (!pe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const a = pe.modules["@imajiner/admin-sdk/ui"], ge = globalThis.Sunrice;
if (!ge) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const j = ge.modules["@inertiajs/react"], je = globalThis.Sunrice;
if (!je) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const S = je.modules.react, qe = (n) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n) ? n : (n.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Xe(n, t, i = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: qe(n),
    size: 24,
    node: t,
    ...i.length > 0 ? { aliases: i } : {}
  };
}
const Ge = (n) => {
  let t = "", i = !1;
  for (const l of n) {
    if (l === "-" || l === "_" || l <= " ") {
      i = t.length > 0;
      continue;
    }
    t.length === 0 ? t += l.toLowerCase() : t += i ? l.toUpperCase() : l, i = !1;
  }
  return t;
}, Ze = (n) => {
  const t = Ge(n);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, se = (...n) => {
  const t = /* @__PURE__ */ new Set();
  for (const i of n)
    if (typeof i == "string")
      for (const l of i.split(/\s+/))
        l && t.add(l);
  return [...t].join(" ");
}, R = {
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
function Q(n) {
  return n != null;
}
function Je(n, t = {}) {
  const i = t.attributeNames ?? {}, l = (c) => i[c] ?? c, r = n.size ?? n.width ?? R.width, o = n.size ?? n.height ?? R.height, d = n.aliases?.filter((c) => typeof c == "string" && c.trim() !== "").map((c) => `lucide-${c}`) ?? [], h = [...n.name ? [`lucide-${n.name}`] : [], ...d], m = t.className?.split(" ").filter(Boolean) ?? [], g = t.includeDefaultClasses === !1 ? se(...m) : se("lucide", ...h, ...m);
  let u = t.strokeWidth ?? R["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const c = Number(u) * Number(n.size ?? n.width ?? R.width) / Number(t.size ?? t.width ?? R.width);
    Number.isFinite(c) && (u = c);
  }
  return [
    "svg",
    {
      ...Object.entries(R).reduce((c, [x, v]) => (c[l(x)] = v, c), {}),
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
      [l("stroke-width")]: u,
      ...g && {
        [l("class")]: g
      },
      [l("viewBox")]: `0 0 ${r} ${o}`,
      ...t.hasA11yProp === !1 ? {
        [l("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    n.node.map((c) => {
      const [x, v, y] = c, f = t.nonScalingStroke ? { [l("vector-effect")]: "non-scaling-stroke", ...v } : v;
      return y ? [x, f, y] : [x, f];
    })
  ];
}
function Qe(n, t = {}) {
  return Je(n, {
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
const es = (n) => {
  if (n == null || typeof n != "object")
    return !1;
  for (const t in n)
    if (Object.prototype.hasOwnProperty.call(n, t) && (t.startsWith("aria-") || t === "role" || t === "title") && n[t] != null)
      return !0;
  return !1;
}, ss = S.createContext({}), as = () => S.useContext(ss), ns = S.forwardRef(
  ({
    color: n,
    size: t,
    width: i,
    height: l,
    strokeWidth: r,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: h = "",
    children: m,
    iconNode: g = [],
    icon: u = {
      node: g,
      aliases: [],
      size: 24
    },
    ...p
  }, c) => {
    const {
      size: x = 24,
      strokeWidth: v = 2,
      absoluteStrokeWidth: y = !1,
      nonScalingStroke: f = !1,
      color: k = "currentColor",
      className: F = ""
    } = as() ?? {}, w = es(p), [J, C, E = []] = Qe(u, {
      color: n ?? k,
      width: i ?? t ?? x,
      height: l ?? t ?? x,
      strokeWidth: r ?? v,
      absoluteStrokeWidth: o ?? y,
      nonScalingStroke: d ?? f,
      className: se(F, h),
      hasA11yProp: w,
      attributes: p
    });
    return S.createElement(
      J,
      {
        ref: c,
        ...C
      },
      [
        ...E.map(([O, Ue]) => S.createElement(O, Ue)),
        ...Array.isArray(m) ? m : [m]
      ]
    );
  }
);
function I(n, t = [], i = []) {
  const l = typeof n == "string" ? Xe(n, t, i) : n, r = S.forwardRef(
    ({ className: o, ...d }, h) => S.createElement(ns, {
      ref: h,
      icon: l,
      className: o,
      ...d
    })
  );
  return l.name && (r.displayName = Ze(l.name)), r;
}
const fe = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
fe.node;
const ts = I(fe), ve = {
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
const rs = I(ve), be = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
be.node;
const is = I(be), ye = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
ye.node;
const ls = I(ye), we = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
we.node;
const Ce = I(we), Ne = {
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
const os = I(Ne), Se = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Se.node;
const cs = I(Se), ke = {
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
ke.node;
const ds = I(ke), De = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
De.node;
const Z = I(De), Te = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Te.node;
const Ie = I(Te), $e = {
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
$e.node;
const hs = I($e), Be = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Be.node;
const He = I(Be), Pe = {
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
Pe.node;
const We = I(Pe), Fe = {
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
Fe.node;
const us = I(Fe), Oe = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
Oe.node;
const ms = I(Oe);
function N({ id: n, label: t, help: i, error: l, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: n, children: t }),
    r,
    i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: i }),
    /* @__PURE__ */ e.jsx(T, { message: l })
  ] });
}
function T({ message: n }) {
  return n ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: n }) : null;
}
function K({ id: n, label: t, help: i, checked: l, onChange: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(a.Switch, { id: n, checked: l, onCheckedChange: r }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(a.Label, { htmlFor: n, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: i })
    ] })
  ] });
}
function z({ value: n, onChange: t, error: i }) {
  return /* @__PURE__ */ e.jsx(N, { id: "reason", label: s("Reason"), error: i, help: s("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "reason", rows: 2, maxLength: 250, value: n, "aria-invalid": i !== void 0, onChange: (l) => t(l.target.value) }) });
}
function D({ children: n }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(us, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: n })
  ] });
}
function Ae(n, t, i) {
  const l = JSON.stringify(t), [r, o] = S.useState(null);
  return S.useEffect(() => {
    const d = new AbortController(), h = window.setTimeout(async () => {
      try {
        const m = document.cookie.split("; ").find((u) => u.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", g = await fetch(n, {
          method: "POST",
          body: l,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(m) }
        });
        o({ body: l, errors: i, said: g.ok ? { ...await g.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: l, errors: i, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(h), d.abort();
    };
  }, [n, l, i]), r?.body === l && r.errors === i ? r.said : null;
}
function X(n, t, i) {
  return Ae(n, t, i);
}
function Le({ impact: n, labels: t }) {
  const i = Object.entries(n ?? {});
  return i.length > 0 ? /* @__PURE__ */ e.jsx(D, { children: s("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([l, r]) => `${t[l] ?? l}: ${r}`).join(", ") }) }) : n === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Nothing goes out of use.") });
}
function W(n) {
  return /^\d+$/.test(n.trim()) ? Number(n) : null;
}
function H(n) {
  const [t = 0, i = 1, l = 1] = n.split("-").map(Number);
  return new Date(t, i - 1, l).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const xs = ({ limits: n, features: t, customers: i }) => ({
  limits: Object.fromEntries(n.map(({ key: l, value: r }) => [l, { to: r === null ? "unlimited" : "number", value: r === null ? "" : String(r) }])),
  open: Object.fromEntries(n.filter(({ open: l }) => l !== null).map(({ key: l, open: r }) => [l, r === !0])),
  features: Object.fromEntries(t.map(({ key: l, state: r }) => [l, r])),
  customers: i,
  reason: ""
}), ps = () => [
  { key: "create", label: s("Make workspaces"), help: s("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: s("Invite people"), help: s("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: s("Transfer a workspace"), help: s("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function gs(n) {
  return /* @__PURE__ */ e.jsx(js, { ...n }, n.version);
}
function js(n) {
  const { version: t, limits: i, features: l, settingsNav: r } = n;
  a.useBreadcrumbs([{ label: s("Settings"), href: b("settings") }, { label: s("Access") }]);
  const o = j.useForm(xs(n)), d = o.errors, h = {
    version: t,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([c, { to: x, value: v }]) => [c, { to: x, value: W(v) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, m = X(b("saas/access/impact"), h, o.errors), g = () => {
    o.transform((c) => ({ ...h, reason: c.reason, confirmed: m })), o.put(b("settings/access"), { preserveScroll: !0 });
  };
  a.useUnsavedChanges(o.isDirty, g);
  const u = (c, x) => o.setData("limits", { ...o.data.limits, [c]: { to: "number", value: "", ...o.data.limits[c], ...x } }), p = (c) => m?.[c] ?? 0;
  return /* @__PURE__ */ e.jsxs(a.SettingsLayout, { items: r, current: "access", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (c) => {
      c.preventDefault(), g();
    }, children: [
      /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Access"), description: s("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: c, label: x, open: v }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `limit-${c}`, children: x }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(a.Select, { value: o.data.limits[c]?.to, onValueChange: (y) => u(c, { to: y }), children: [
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
                  "aria-label": s("How many :things", { things: x }),
                  value: o.data.limits[c]?.value ?? "",
                  "aria-invalid": d[`limits.${c}.value`] !== void 0,
                  onChange: (y) => u(c, { value: y.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(T, { message: d[`limits.${c}.to`] ?? d[`limits.${c}.value`] })
          ] }),
          p(c) > 0 && /* @__PURE__ */ e.jsx(D, { children: p(c) === 1 ? s("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : s(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: p(c) }) }),
          v !== null && /* @__PURE__ */ e.jsx(
            K,
            {
              id: `open-${c}`,
              label: s("New ones can be added"),
              help: s("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[c] === !0,
              onChange: (y) => o.setData("open", { ...o.data.open, [c]: y })
            }
          )
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:grid saas:gap-5", children: ps().map(({ key: c, label: x, help: v }) => /* @__PURE__ */ e.jsx(
          K,
          {
            id: `customers-${c}`,
            label: x,
            help: v,
            checked: o.data.customers[c] === !0,
            onChange: (y) => o.setData("customers", { ...o.data.customers, [c]: y })
          },
          c
        )) })
      ] }),
      l.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map(({ key: c, label: x }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `feature-${c}`, children: x }),
            /* @__PURE__ */ e.jsxs(a.Select, { value: o.data.features[c], onValueChange: (v) => o.setData("features", { ...o.data.features, [c]: v }), children: [
              /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `feature-${c}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "everyone", children: s("Everyone has it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(T, { message: d[`features.${c}`] })
          ] }),
          p(c) > 0 && /* @__PURE__ */ e.jsx(D, { children: p(c) === 1 ? s("1 person loses it.") : s(":count people lose it.", { count: p(c) }) })
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (c) => o.setData("reason", c), error: d.reason }),
        /* @__PURE__ */ e.jsx(T, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: o.processing || m === null, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function fs(n) {
  return /* @__PURE__ */ e.jsx(vs, { ...n }, n.version);
}
function vs({ version: n, values: t, plans: i, open: l, settingsNav: r }) {
  a.useBreadcrumbs([{ label: s("Settings"), href: b("settings") }, { label: s("Billing") }]);
  const o = j.useForm({ ...t, numberDigits: String(t.numberDigits), reason: "" }), { data: d } = o, h = o.errors, m = { numberFormat: d.numberFormat, numberDigits: W(d.numberDigits), numberYearly: d.numberYearly }, g = Ae(b("saas/billing/number"), m, o.errors), u = () => {
    o.transform((c) => ({ ...c, version: n, taxRate: c.taxRate.trim().replace(",", "."), numberDigits: W(c.numberDigits) })), o.put(b("settings/billing"), { preserveScroll: !0 });
  };
  a.useUnsavedChanges(o.isDirty, u);
  const p = (c) => ({
    id: c,
    value: d[c],
    "aria-invalid": h[c] !== void 0,
    onChange: (x) => o.setData(c, x.target.value)
  });
  return /* @__PURE__ */ e.jsxs(a.SettingsLayout, { items: r, current: "billing", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (c) => {
      c.preventDefault(), u();
    }, children: [
      /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Billing"), description: s("What is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          K,
          {
            id: "billing",
            label: s("Billing"),
            help: s("On: invoices can be made for plans that have a price. Off: no new ones. Those there are stay, and customers still see theirs."),
            checked: d.billing,
            onChange: (c) => o.setData("billing", c)
          }
        ),
        /* @__PURE__ */ e.jsx(T, { message: h.billing }),
        !i && /* @__PURE__ */ e.jsx(D, { children: s("Plans are off. Turn them on first, under Plan rules.") }),
        t.billing && !d.billing && l > 0 && /* @__PURE__ */ e.jsx(D, { children: l === 1 ? s("1 invoice is still to be paid, and stays.") : s(":count invoices are still to be paid, and stay.", { count: l }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Who sells") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("It is on every invoice, so billing needs all of it.") })
        ] }),
        /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(N, { id: "sellerName", label: s("Name"), error: h.sellerName, children: /* @__PURE__ */ e.jsx(a.Input, { maxLength: 100, ...p("sellerName") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "sellerTaxNumber", label: s("Tax number"), error: h.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(a.Input, { maxLength: 50, ...p("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "sellerAddress", label: s("Address"), error: h.sellerAddress, children: /* @__PURE__ */ e.jsx(a.Textarea, { rows: 3, maxLength: 500, ...p("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "sellerEmail", label: s("Email address"), help: s("Where customers can ask about an invoice."), error: h.sellerEmail, children: /* @__PURE__ */ e.jsx(a.Input, { type: "email", maxLength: 255, ...p("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Tax") }) }),
        /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(N, { id: "taxRate", label: s("Rate in percent"), help: s("0: no tax on the invoice."), error: h.taxRate, children: /* @__PURE__ */ e.jsx(a.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...p("taxRate") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "taxIncluded", label: s("The price of a plan"), help: s("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(a.Select, { value: d.taxIncluded ? "included" : "added", onValueChange: (c) => o.setData("taxIncluded", c === "included"), children: [
            /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "taxIncluded", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(a.SelectItem, { value: "added", children: s("Is without tax: it is added") }),
              /* @__PURE__ */ e.jsx(a.SelectItem, { value: "included", children: s("Has the tax in it") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Invoice number") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("The counter goes on when you change the format.") })
        ] }),
        /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs(N, { id: "numberFormat", label: s("Format"), error: h.numberFormat ?? g?.problem, children: [
            /* @__PURE__ */ e.jsx(a.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...p("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              s("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: g?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", s("the counter")], ["{year}", s("the year it is issued in, such as 2027")], ["{month}", s("the month, such as 03")]].map(([c, x]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: c }),
            /* @__PURE__ */ e.jsx("dd", { children: x })
          ] }, c)) }),
          /* @__PURE__ */ e.jsx(N, { id: "numberDigits", label: s("Digits of the counter"), help: s("With zeros in front. It gets longer when it has to."), error: h.numberDigits, children: /* @__PURE__ */ e.jsx(a.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...p("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "numberYearly", label: s("Start again from 1"), help: s("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(a.Select, { value: d.numberYearly ? "yearly" : "never", onValueChange: (c) => o.setData("numberYearly", c === "yearly"), children: [
            /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(a.SelectItem, { value: "yearly", children: s("Each year") }),
              /* @__PURE__ */ e.jsx(a.SelectItem, { value: "never", children: s("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: d.reason, onChange: (c) => o.setData("reason", c), error: h.reason }),
        /* @__PURE__ */ e.jsx(T, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: o.processing, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function B({ list: n, columns: t, empty: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(a.Table, { children: [
      /* @__PURE__ */ e.jsx(a.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(a.TableRow, { children: t.map((l) => /* @__PURE__ */ e.jsx(a.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: l.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: l.label }) : l.label }, l.label)) }) }),
      /* @__PURE__ */ e.jsxs(a.TableBody, { className: "saas:max-lg:block", children: [
        n.rows.map((l) => /* @__PURE__ */ e.jsx(a.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: t.map((r, o) => {
          const d = o > 0 && !r.action;
          return /* @__PURE__ */ e.jsxs(a.TableCell, { className: d ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${r.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: r.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: r.cell(l) })
          ] }, r.label);
        }) }, l.id)),
        n.rows.length === 0 && /* @__PURE__ */ e.jsx(a.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(a.TableCell, { colSpan: t.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: i }) })
      ] })
    ] }),
    n.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: s(":count in total", { count: n.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: s("Page :page of :pages", { page: n.page, pages: n.pages }) }),
        /* @__PURE__ */ e.jsx(oe, { href: n.previous, label: s("Previous page"), children: /* @__PURE__ */ e.jsx(ls, {}) }),
        /* @__PURE__ */ e.jsx(oe, { href: n.next, label: s("Next page"), children: /* @__PURE__ */ e.jsx(Ce, {}) })
      ] })
    ] })
  ] });
}
function oe({ href: n, label: t, children: i }) {
  return n === null ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: i }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: n, preserveScroll: !0, "aria-label": t, children: i }) });
}
function A({ active: n, state: t }) {
  return /* @__PURE__ */ e.jsx(a.Badge, { variant: n ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function ae(n) {
  return n.length === 0 ? s("The same as everyone") : n.map(({ label: t, feature: i, value: l }) => `${t}: ${i ? M(l === 1) : L(l)}`).join(", ");
}
const q = (n, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(n), L = (n) => n === null ? s("Unlimited") : String(n), M = (n) => s(n ? "On" : "Off");
function Y({ total: n, inUse: t }) {
  return n === t ? String(n) : s(":used of :total in use", { used: t, total: n });
}
function P(n) {
  switch (n) {
    case "owner":
      return s("Owner");
    case "admin":
      return s("Workspace admin");
    default:
      return s("Member");
  }
}
function bs({ query: n, entities: t, customers: i }) {
  a.useBreadcrumbs([{ label: s("Customers") }]);
  const l = (r) => {
    const o = { ...n, ...r };
    j.router.get(b("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Customers") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Customers"), description: s("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: n.search, onSearch: (r) => l({ search: r }), placeholder: s("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: n.own ? "own" : "all", onValueChange: (r) => l({ own: r === "own" }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-56", "aria-label": s("Limits"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All customers") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(B, { list: i, empty: n.search || n.own ? s("No customer matches this.") : s("No customers yet. They appear here once they have an account."), columns: [
      {
        label: s("Customer"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }),
          r.email !== r.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.email })
        ] })
      },
      { label: s("Plan"), cell: (r) => r.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: s("None") }) },
      { label: s("Workspaces they own"), cell: (r) => r.workspaces },
      ...t.map((r) => ({ label: r.label, cell: (o) => Y(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("Limits"), cell: (r) => r.own ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "outline", children: s("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: r.plan ? s("By their plan") : s("Same as everyone") }) }
    ] }) })
  ] });
}
const Me = (n) => s(n === "year" ? "By the year" : "By the month");
function G(n) {
  switch (n) {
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
function _({ label: n, value: t, action: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: t }),
      l && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: l })
    ] }),
    i
  ] });
}
function V({ shown: n, name: t, label: i = s("Change"), onClick: l }) {
  return n ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", "aria-label": t, onClick: l, children: i }) : null;
}
function ne({ own: n, said: t }) {
  const i = { said: t, until: n.until ? H(n.until) : "", by: n.by ?? s("the system"), on: n.on ? H(n.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: n.until ? s("Set to :said until :until, by :by on :on.", i) : s("Set to :said with no end date, by :by on :on.", i) }),
    /* @__PURE__ */ e.jsx("p", { children: s("Reason: :reason", { reason: n.reason }) })
  ] });
}
function ys({ plan: n, off: t, products: i, grace: l, may: r, self: o, onChange: d, onGrace: h }) {
  const m = (c) => r[c] && !o && !t, g = te(n), u = r.plan && !i.some((c) => c.active), p = G(n?.status ?? "");
  return /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Plan") }),
      /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      t && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: s("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        _,
        {
          label: s("Plan"),
          value: n ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            n.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              Me(n.interval)
            ] })
          ] }) : s("None"),
          action: /* @__PURE__ */ e.jsx(V, { shown: m("plan") && !u, name: ze(n), label: te(n) ? void 0 : s("Give a plan"), onClick: () => d("plan") }),
          children: u ? s("There is no plan to give yet. Make one on the Plans page.") : !g && s("They have what everyone has.")
        }
      ),
      n && /* @__PURE__ */ e.jsx(_, { label: s("Status"), value: /* @__PURE__ */ e.jsx(a.Badge, { variant: p.variant, children: p.label }), action: /* @__PURE__ */ e.jsx(V, { shown: m("status"), name: U(s("Status")), onClick: () => d("status") }), children: n.status === "grace" && s("The period is over. They keep what they have until the grace ends.") }),
      n && g && /* @__PURE__ */ e.jsxs(
        _,
        {
          label: n.status === "grace" ? s("End of grace") : s("End date"),
          value: re(n) === null ? s("No end date") : H(re(n) ?? ""),
          action: /* @__PURE__ */ e.jsx(V, { shown: m("dates"), name: U(s("End date")), onClick: () => d("dates") }),
          children: [
            n.status === "grace" && n.end && `${s("The period ended on :day.", { day: H(n.end) })} `,
            n.cancelled && `${s("Cancelled by the customer.")} `,
            ws(n)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(_, { label: s("Days of grace"), value: String(l.days), action: /* @__PURE__ */ e.jsx(V, { shown: r.grace && !o, name: U(s("Days of grace")), onClick: h }), children: l.own ? /* @__PURE__ */ e.jsx(ne, { own: l.own, said: String(l.own.value) }) : s("Same as everyone") })
    ] })
  ] });
}
const U = (n) => s("Change :name", { name: n }), te = (n) => n !== null && n.status !== "ended", ze = (n) => te(n) ? U(s("Plan")) : s("Give a plan");
function ws({ then: n, chosen: t }) {
  switch (n) {
    case "same":
      return s("Then the next period begins by itself, since it costs nothing.");
    case "next":
      return s("Then they get what they chose: :plan.", { plan: t ?? "" });
    case "grace":
      return s("Then the days of grace begin.");
    case "end":
      return s("Then the plan ends.");
    default:
      return null;
  }
}
const re = (n) => n?.status === "grace" ? n.graceEnd : n?.end ?? null;
function Cs({ what: n, customer: t, plan: i, version: l, products: r, suggested: o, labels: d, onClose: h }) {
  const m = r.filter((C) => C.active), g = m.find((C) => C.id === i?.next) ?? m[0], u = b(`saas/customers/${t.id}/plan/${n}`), p = j.useForm({
    product: g?.id ?? 0,
    interval: g?.intervals.find((C) => C === i?.interval) ?? g?.intervals[0] ?? "",
    forever: !1,
    to: i?.status === "active" ? "ended" : "active",
    until: n === "dates" && re(i) || o,
    reason: ""
  }), { data: c } = p, x = p.errors, v = n === "plan" ? { product: c.product, interval: c.interval, forever: c.forever } : n === "status" ? { to: c.to } : { until: c.until }, y = X(`${u}/impact`, v, p.errors), f = m.find((C) => C.id === c.product), k = r.find((C) => C.id === i?.next), F = n === "plan" ? s("Plan") : n === "status" ? s("Status") : i?.status === "grace" ? s("End of grace") : s("End date"), w = (C) => {
    const E = m.find((O) => O.id === C)?.intervals ?? [];
    p.setData((O) => ({ ...O, product: C, interval: E.includes(O.interval) ? O.interval : E[0] ?? "" }));
  }, J = (C) => {
    C.preventDefault(), p.transform(({ reason: E }) => ({ ...v, version: l, reason: E, confirmed: y })), p.post(u, { preserveScroll: !0, onSuccess: h });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (C) => C || h(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: n === "plan" ? ze(i) : U(F) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: i ? s("For :customer. Now: :state.", { customer: t.name, state: `${i.name} (${G(i.status).label})` }) : s("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: J, className: "saas:grid saas:gap-4", children: [
      n === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(N, { id: "product", label: s("Plan"), error: x.product, help: f && s("Includes: :things. The rest is the same as for everyone.", { things: ae(f.includes) }), children: /* @__PURE__ */ e.jsx(ee, { id: "product", value: String(c.product), onChange: (C) => w(Number(C)), options: m.map((C) => [String(C.id), C.name]) }) }),
        /* @__PURE__ */ e.jsxs(N, { id: "interval", label: s("Period"), error: x.interval, help: c.forever ? s("It stays until staff change it.") : s("It starts now, in place of what they have."), children: [
          !c.forever && /* @__PURE__ */ e.jsx(ee, { id: "interval", value: c.interval, onChange: (C) => p.setData("interval", C), options: (f?.intervals ?? []).map((C) => [C, Me(C)]) }),
          /* @__PURE__ */ e.jsx(ce, { checked: c.forever, onChange: (C) => p.setData("forever", C) })
        ] })
      ] }),
      n === "status" && /* @__PURE__ */ e.jsx(
        N,
        {
          id: "to",
          label: s("Set to"),
          error: x.to,
          help: c.to === "ended" ? s("They have what everyone has from now on.") : k && s("A new period begins, with what :plan includes now: :things.", { plan: k.name, things: ae(k.includes) }),
          children: /* @__PURE__ */ e.jsx(ee, { id: "to", value: c.to, onChange: (C) => p.setData("to", C), options: [
            ...i?.status === "active" ? [] : [["active", G("active").label]],
            ...i?.status === "ended" ? [] : [["ended", G("ended").label]]
          ] })
        }
      ),
      n === "dates" && /* @__PURE__ */ e.jsxs(N, { id: "until", label: s("Last day"), error: x.until, children: [
        c.until !== null && /* @__PURE__ */ e.jsx(a.DatePicker, { id: "until", value: c.until, invalid: x.until !== void 0, onChange: (C) => p.setData("until", C ?? o) }),
        i?.status === "active" && /* @__PURE__ */ e.jsx(ce, { checked: c.until === null, onChange: (C) => p.setData("until", C ? null : i.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(Le, { impact: y, labels: d }),
      /* @__PURE__ */ e.jsx(z, { value: c.reason, onChange: (C) => p.setData("reason", C), error: x.reason }),
      /* @__PURE__ */ e.jsx(T, { message: x.confirmed ?? (n === "status" ? void 0 : x.to) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: h, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: p.processing || y === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function ee({ id: n, value: t, options: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(a.Select, { value: t, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: n, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(a.SelectContent, { children: i.map(([r, o]) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: r, children: o }, r)) })
  ] });
}
function ce({ checked: n, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Checkbox, { id: "no-end", checked: n, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
  ] });
}
function Ns({ customer: n, plan: t, version: i, products: l, grace: r, limits: o, features: d, suggested: h, workspaces: m, may: g, self: u, plansOff: p }) {
  a.useBreadcrumbs([{ label: s("Customers"), href: b("saas/customers") }, { label: n.name }]);
  const [c, x] = S.useState(null), [v, y] = S.useState(null), f = Object.fromEntries(o.map((w) => [w.key, w.label])), k = (w) => /* @__PURE__ */ e.jsx(V, { shown: g.override && !u, name: s("Change :name", { name: w.label }), onClick: () => x(w) }), F = { key: "grace_days", label: s("Days of grace"), ...r };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: n.name,
        description: n.email === n.name ? void 0 : n.email,
        back: { href: b("saas/customers"), label: s("Back to customers") },
        menu: g.log ? [{ label: s("What staff changed"), href: b(`activity?type=customer&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(He, {}) }] : void 0
      }
    ),
    u && (g.override || g.plan || g.dates || g.status || g.grace) && /* @__PURE__ */ e.jsx(D, { children: s("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(ys, { plan: t, off: p, products: l, grace: r, may: g, self: u, onChange: y, onGrace: () => x(F) }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((w) => /* @__PURE__ */ e.jsx(
        _,
        {
          label: w.label,
          action: k(w),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s("May have: :limit", { limit: L(w.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              s("Has: :count", { count: Y(w) })
            ] })
          ] }),
          children: w.own ? /* @__PURE__ */ e.jsx(ne, { own: w.own, said: L(w.own.value) }) : de(w.plan)
        },
        w.key
      )) })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.map((w) => /* @__PURE__ */ e.jsxs(_, { label: w.label, action: k(w), value: /* @__PURE__ */ e.jsx(a.Badge, { variant: w.on ? "success" : "secondary", children: M(w.on) }), children: [
        w.off && /* @__PURE__ */ e.jsx("p", { children: s("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        w.own ? /* @__PURE__ */ e.jsx(ne, { own: w.own, said: M(w.own.value === 1) }) : !w.off && de(w.plan)
      ] }, w.key)) })
    ] }),
    m && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(B, { list: m, empty: s("They are in no workspace yet."), columns: [
        { label: s("Workspace"), cell: (w) => /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/workspaces/${w.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: w.name }) },
        { label: s("Their role"), cell: (w) => P(w.role) },
        { label: s("State"), cell: (w) => /* @__PURE__ */ e.jsx(A, { ...w }) }
      ] })
    ] }),
    c && /* @__PURE__ */ e.jsx(Ss, { customer: n, item: c, suggested: h, labels: f, onClose: () => x(null) }, c.key),
    v && /* @__PURE__ */ e.jsx(Cs, { what: v, customer: n, plan: t, version: i, products: l, suggested: h, labels: f, onClose: () => y(null) })
  ] });
}
const de = (n) => n === null ? s("Same as everyone") : s("By their plan, :plan", { plan: n });
function Ss({ customer: n, item: t, suggested: i, labels: l, onClose: r }) {
  const o = "limit" in t ? t : null, d = "days" in t ? t : null, h = "on" in t ? t : null, m = o ? L(o.free) : d ? String(d.everyone) : M(h?.free === !0), g = "plan" in t ? t.plan : null, u = b(`saas/customers/${n.id}/limits`), p = j.useForm({
    key: t.key,
    to: h ? h.on ? "off" : "on" : "number",
    value: String(o?.limit ?? d?.days ?? ""),
    until: d ? null : i,
    reason: ""
  }), c = p.errors, x = { key: p.data.key, to: p.data.to, value: W(p.data.value), until: p.data.until }, v = X(`${u}/impact`, x, p.errors), y = (f) => {
    f.preventDefault(), p.transform((k) => ({ ...k, ...x, confirmed: v })), p.post(u, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (f) => f || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o ? s("For :customer. May have now: :limit. Has: :count.", { customer: n.name, limit: L(o.limit), count: Y(o) }) : s("For :customer. Now: :state.", { customer: n.name, state: d ? d.days : M(h?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: y, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "to", label: s(o ? "May have" : "Set to"), help: d && s("It counts for grace that begins later. For grace that is running, change its end date."), error: c.to, children: /* @__PURE__ */ e.jsxs(a.Select, { value: p.data.to, onValueChange: (f) => p.setData("to", f), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          h ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("On") }),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
            o && /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(a.SelectItem, { value: "default", children: g === null ? s("Same as everyone (:default)", { default: m }) : s("As in their plan, :plan (:default)", { plan: g, default: m }) })
        ] })
      ] }) }),
      p.data.to === "number" && /* @__PURE__ */ e.jsx(N, { id: "value", label: s(d ? "How many days" : "How many"), error: c.value, children: /* @__PURE__ */ e.jsx(
        a.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: p.data.value,
          "aria-invalid": c.value !== void 0,
          onChange: (f) => p.setData("value", f.target.value)
        }
      ) }),
      p.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        N,
        {
          id: "until",
          label: s("Last day"),
          error: c.until,
          help: p.data.until === null ? s("It stays until staff change it.") : g === null ? s("After that it is the same as everyone again: :default.", { default: m }) : s("After that their plan counts again, :plan: :default.", { plan: g, default: m }),
          children: [
            p.data.until !== null && /* @__PURE__ */ e.jsx(a.DatePicker, { id: "until", value: p.data.until, invalid: c.until !== void 0, onChange: (f) => p.setData("until", f ?? i) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(a.Checkbox, { id: "no-end", checked: p.data.until === null, onCheckedChange: (f) => p.setData("until", f ? null : i) }),
              /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(Le, { impact: v, labels: l }),
      /* @__PURE__ */ e.jsx(z, { value: p.data.reason, onChange: (f) => p.setData("reason", f), error: c.reason }),
      /* @__PURE__ */ e.jsx(T, { message: c.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: p.processing || v === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function Ee() {
  const n = j.useForm({ name: "" }), t = (i) => {
    i.preventDefault(), n.post(b("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(N, { id: "name", label: s("Name"), error: n.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: n.data.name, "aria-invalid": n.errors.name !== void 0, onChange: (i) => n.setData("name", i.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: n.processing, children: s("Make workspace") }) })
  ] });
}
function ks({ name: n, workspaces: t, more: i, things: l, waiting: r, creating: o }) {
  const d = l.every((h) => h.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(Ds, { name: n, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Hello, :name", { name: n }) }),
    r && /* @__PURE__ */ e.jsxs(D, { children: [
      s("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(j.Link, { href: b("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: s("See what you use") })
    ] }),
    l.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: l.map((h) => /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: h.label }),
        d && h.create && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: Y(h) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          h.list && h.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: h.list, children: s("Open") }) }),
          h.create && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: h.create, children: [
            /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
            s("Add")
          ] }) })
        ] })
      ] })
    ] }, h.key)) }),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((h) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(j.Link, { href: b(`workspaces/${h.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: h.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: P(h.role) })
          ] }),
          !h.active && /* @__PURE__ */ e.jsx(A, { ...h }),
          /* @__PURE__ */ e.jsx(Ce, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, h.id)),
        i > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(j.Link, { href: b("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: s("And :count more", { count: i }) }) })
      ] })
    ] })
  ] });
}
function Ds({ name: n, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Welcome, :name", { name: n }), description: t.may ? s("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(Ee, {}) })
    ] }) : /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(a.CardDescription, { children: [
        t.why,
        " ",
        s("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    t.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function Ts({ status: n }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(a.Badge, { variant: "success", children: s("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", children: s("No longer valid") });
    default:
      return /* @__PURE__ */ e.jsx(a.Badge, { variant: "warning", children: s("To be paid") });
  }
}
const Is = ({ plan: n, interval: t }) => t === "year" ? s(":plan, for a year", { plan: n }) : s(":plan, for a month", { plan: n });
function $s({ href: n, number: t }) {
  return /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: n, target: "_blank", rel: "noopener", "aria-label": s("Open :number to read or print", { number: t }), children: /* @__PURE__ */ e.jsx(hs, {}) }) });
}
function Re(n) {
  return [
    { label: s("What it is for"), cell: Is },
    { label: s("Total"), cell: (t) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: q(t.total, t.currency) }) },
    { label: s("Date"), cell: (t) => H(t.issued) },
    { label: s("State"), cell: (t) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(Ts, { status: t.status }),
      t.status === "open" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: s("By :day", { day: H(t.due) }) })
    ] }) },
    { label: s("Print"), action: !0, cell: (t) => /* @__PURE__ */ e.jsx($s, { href: n(t), number: t.number }) }
  ];
}
function Bs({ query: n, invoices: t, may: i }) {
  a.useBreadcrumbs([{ label: s("Invoices") }]);
  const l = (r) => {
    const o = { ...n, ...r };
    j.router.get(b("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Invoices") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Invoices"), description: s("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: n.search, onSearch: (r) => l({ search: r }), placeholder: s("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: n.status ?? "all", onValueChange: (r) => l({ status: r === "all" ? null : r }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-48", "aria-label": s("State"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All invoices") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "open", children: s("To be paid") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "paid", children: s("Paid") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "void", children: s("No longer valid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(B, { list: t, empty: n.search || n.status ? s("No invoice matches this.") : s("No invoices yet."), columns: [
      {
        label: s("Number"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: r.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: i.customers ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${r.customer.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: r.customer.name }) : r.customer.name })
        ] })
      },
      ...Re((r) => b(`saas/invoices/${r.id}/print`))
    ] }) })
  ] });
}
function Hs({ title: n, text: t, invitation: i }) {
  const [l, r] = S.useState(!1), [o, d] = S.useState(), h = () => {
    r(!0), j.router.post(i?.accept ?? "", {}, { onError: (m) => d(Object.values(m)[0]), onFinish: () => r(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: n }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: i ? `${s(":name would like to work with you there.", { name: i.by })} ${i.role === "admin" ? s("As a workspace admin you can add and delete things, and invite people.") : s("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(T, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: i ? /* @__PURE__ */ e.jsx(a.Button, { disabled: l, onClick: h, children: s("Accept the invitation") }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: b(""), children: s("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function Ps({ url: n, invoices: t }) {
  return a.useBreadcrumbs([{ label: s("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Invoices") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Your invoices"), description: s("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(B, { list: t, empty: s("No invoices yet."), columns: [{ label: s("Number"), cell: (i) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: i.number }) }, ...Re((i) => `${n}/${i.id}/print`)] }) })
  ] });
}
function Ws({ workspaces: n, creating: t }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const [i, l] = S.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: s("Workspaces"),
        description: t.why ?? s("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(a.Button, { onClick: () => l(!0), children: [
          /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
          s("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(B, { list: n, empty: s("You are not in a workspace yet."), columns: [
      { label: s("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(j.Link, { href: b(`workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: s("Your role"), cell: (r) => P(r.role) },
      { label: s("State"), cell: (r) => /* @__PURE__ */ e.jsx(A, { ...r }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(a.Dialog, { open: i, onOpenChange: l, children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("New workspace") }),
        /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(Ee, {})
    ] }) })
  ] });
}
function $({ title: n, action: t, destructive: i = !1, ready: l = !0, back: r = s("Cancel"), more: o, onClose: d, send: h, children: m }) {
  const [g, u] = S.useState(!1), [p, c] = S.useState(), x = () => {
    u(!0), h({ preserveScroll: !0, onSuccess: d, onError: (v) => c(Object.values(v)[0]), onFinish: () => u(!1) });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (v) => v || d(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: n }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: m })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(T, { message: p }),
    /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: d, children: r }),
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: i ? "destructive" : "default", disabled: g || !l, onClick: x, children: t })
    ] })
  ] }) });
}
function Fs({ url: n, workspace: t, owner: i, people: l, invitations: r, may: o }) {
  const [d, h] = S.useState(null), m = () => h(null), g = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, u = { ...l, rows: l.page === 1 ? [{ id: 0, ...i, ...g }, ...l.rows] : l.rows, total: l.total + 1 }, p = (x) => [
    ...x.promote ? [{ label: s("Make workspace admin"), what: "promote" }] : [],
    ...x.demote ? [{ label: s("Make member"), what: "demote" }] : [],
    ...x.offered ? [{ label: s("Withdraw the offer"), what: "withdraw" }] : o.offer && x.id > 0 ? [{ label: s("Offer the workspace"), what: "offer" }] : [],
    ...x.remove ? [{ label: s("Remove from the workspace"), what: "remove" }] : []
  ], c = u.rows.some((x) => p(x).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(a.Button, { size: "sm", onClick: () => h({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(ms, { "aria-hidden": "true" }),
          s("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(B, { list: u, empty: null, columns: [
        { label: s("Person"), cell: (x) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(Os, { ...x }),
          x.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: s("Invited by :name", { name: x.by }) })
        ] }) },
        { label: s("Role"), cell: (x) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          P(x.role),
          x.offered && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", children: s("Workspace offered") })
        ] }) },
        ...c ? [{
          label: s("Actions"),
          action: !0,
          cell: (x) => p(x).length > 0 && /* @__PURE__ */ e.jsx(ue, { of: x.name, items: p(x).map(({ label: v, what: y }) => ({ label: v, destructive: y === "remove", onSelect: () => h({ what: y, who: x }) })) })
        }] : []
      ] })
    ] }),
    r !== null && r.total > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Invitations") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(B, { list: r, empty: null, columns: [
        { label: s("Email address"), cell: (x) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: x.email }) },
        { label: s("Role"), cell: (x) => P(x.role) },
        { label: s("Invited by"), cell: (x) => x.by },
        { label: s("Works until"), cell: (x) => x.expired ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "warning", children: s("Expired") }) : H(x.until) },
        {
          label: s("Actions"),
          action: !0,
          cell: (x) => x.remove && /* @__PURE__ */ e.jsx(ue, { of: x.email, items: [
            ...o.invite ? [{ label: s("Send again"), onSelect: () => h({ what: "invite", email: x.email, role: x.role }) }] : [],
            { label: s("Withdraw"), destructive: !0, onSelect: () => h({ what: "revoke", invitation: x }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(As, { url: n, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: m }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx($, { title: s("Withdraw the invitation?"), action: s("Withdraw"), onClose: m, send: (x) => j.router.delete(`${n}/people/${d.invitation.id}`, x), children: s("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs($, { title: s("Remove :name?", { name: d.who.name }), action: s("Remove from the workspace"), destructive: !0, onClose: m, send: (x) => j.router.delete(`${n}/people/${d.who.id}`, x), children: [
      s("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      he(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx($, { title: s("Make :name a workspace admin?", { name: d.who.name }), action: s("Make workspace admin"), onClose: m, send: (x) => j.router.put(`${n}/people/${d.who.id}`, { role: "admin" }, x), children: s("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs($, { title: s("Make :name a member?", { name: d.who.name }), action: s("Make member"), onClose: m, send: (x) => j.router.put(`${n}/people/${d.who.id}`, { role: "member" }, x), children: [
      s("They can still see and edit, and no longer add, delete or invite."),
      he(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx($, { title: s("Offer :workspace to :name?", { workspace: t, name: d.who.name }), action: s("Send the offer"), onClose: m, send: (x) => j.router.post(`${n}/offer`, { member: d.who.id }, x), children: s("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx($, { title: s("Withdraw the offer?"), action: s("Withdraw"), onClose: m, send: (x) => j.router.delete(`${n}/offer`, x), children: s("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const he = (n) => n.length > 0 && ` ${s("Open invitations they sent are withdrawn: :emails.", { emails: n.join(", ") })}`;
function ue({ of: n, items: t }) {
  return /* @__PURE__ */ e.jsxs(a.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(a.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Actions for :name", { name: n }), children: /* @__PURE__ */ e.jsx(os, {}) }) }),
    /* @__PURE__ */ e.jsx(a.DropdownMenuContent, { align: "end", children: t.map(({ label: i, destructive: l, onSelect: r }) => /* @__PURE__ */ e.jsx(a.DropdownMenuItem, { variant: l ? "destructive" : "default", onSelect: r, children: i }, i)) })
  ] });
}
function Os({ name: n, email: t, you: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n }),
    i && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      s("you"),
      ")"
    ] }),
    t && t !== n && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: t })
  ] });
}
function As({ url: n, admin: t, onClose: i, ...l }) {
  const r = j.useForm({ email: l.email, role: l.role }), o = (d) => {
    d.preventDefault(), r.post(`${n}/invitations`, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (d) => d || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Invite someone") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "email", label: s("Email address"), error: r.errors.email, children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: r.data.email, "aria-invalid": r.errors.email !== void 0, onChange: (d) => r.setData("email", d.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(N, { id: "role", label: s("Role"), error: r.errors.role, help: r.data.role === "admin" ? s("Can also add, delete, and invite people.") : s("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(a.Select, { value: r.data.role, onValueChange: (d) => r.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "member", children: P("member") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "admin", children: P("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing, children: s("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function Ls({ workspace: n, role: t, owner: i, people: l, invitations: r, invited: o, offer: d, things: h, may: m }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: b("workspaces") }, { label: n.name }]);
  const [g, u] = S.useState(null), [p, c] = S.useState(), x = b(`workspaces/${n.id}`), v = () => u(null), y = { preserveScroll: !0, onError: (f) => c(Object.values(f)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: n.name,
        back: { href: b("workspaces"), label: s("Back to workspaces") },
        description: s("You are here as: :role", { role: P(t) }),
        menu: [
          ...m.rename ? [{ label: s("Rename"), icon: /* @__PURE__ */ e.jsx(ds, {}), onSelect: () => u("rename") }] : [],
          ...m.switchOff ? [{ label: s("Switch off"), icon: /* @__PURE__ */ e.jsx(Ie, {}), onSelect: () => u("off") }] : [],
          ...m.leave ? [{ label: s("Leave"), icon: /* @__PURE__ */ e.jsx(cs, {}), onSelect: () => u("leave") }] : [],
          ...m.delete ? [{ label: s("Delete"), icon: /* @__PURE__ */ e.jsx(We, {}), destructive: !0, onSelect: () => u("delete") }] : []
        ],
        children: !n.active && /* @__PURE__ */ e.jsx(A, { ...n })
      }
    ),
    n.why && /* @__PURE__ */ e.jsxs(D, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        n.why,
        " ",
        s("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      m.switchOn && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", className: "saas:mt-3", onClick: () => j.router.post(`${x}/switch`, { on: !0 }, y), children: s("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: H(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(a.Button, { onClick: () => u("take-over"), children: s("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(T, { message: p }),
    h.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: h.map((f) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: f.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: f.total === 0 ? s("Nothing here yet.") : Y(f) })
        ] }),
        f.list && f.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: f.list, children: s("Open") }) }),
        f.create && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: f.create, children: [
          /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
          s("Add")
        ] }) })
      ] }, f.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(Fs, { url: x, workspace: n.name, owner: i, people: l, invitations: r, may: m }),
    g === "rename" && /* @__PURE__ */ e.jsx(Ms, { name: n.name, url: x, onClose: v }),
    g === "off" && /* @__PURE__ */ e.jsx($, { title: s("Switch :name off?", { name: n.name }), action: s("Switch off"), onClose: v, send: (f) => j.router.post(`${x}/switch`, { on: !1 }, f), children: s("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    g === "leave" && /* @__PURE__ */ e.jsxs($, { title: s("Leave :name?", { name: n.name }), action: s("Leave"), destructive: !0, onClose: v, send: (f) => j.router.post(`${x}/leave`, {}, f), children: [
      s("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${s("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    g === "take-over" && /* @__PURE__ */ e.jsx($, { title: s("Take over :name?", { name: n.name }), action: s("Take it over"), onClose: v, send: (f) => j.router.post(`${x}/take-over`, {}, f), children: s("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: i.name }) }),
    g === "delete" && /* @__PURE__ */ e.jsx($, { title: s("Delete :name?", { name: n.name }), action: s("Delete"), destructive: !0, onClose: v, send: (f) => j.router.delete(x, f), children: s("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function Ms({ name: n, url: t, onClose: i }) {
  const l = j.useForm({ name: n }), r = (o) => {
    o.preventDefault(), l.put(t, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (o) => o || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: r, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "name", label: s("Name"), error: l.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, value: l.data.name, "aria-invalid": l.errors.name !== void 0, onChange: (o) => l.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: l.processing, children: s("Save") })
      ] })
    ] })
  ] }) });
}
const le = () => s("Then you have what comes without a plan.");
function zs({ url: n, version: t, plan: i, has: l, lost: r, products: o, may: d, labels: h, features: m, contact: g, impersonating: u }) {
  a.useBreadcrumbs([{ label: s("Plan") }]);
  const [p, c] = S.useState(null), x = o.some(({ prices: y }) => y.some(({ price: f }) => f > 0)), v = i !== null && Object.keys(r).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Plan") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Your plan"), description: s("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    u && /* @__PURE__ */ e.jsx(D, { children: s("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(a.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: i?.name ?? s("You have no plan") }),
          i?.status === "trialing" && /* @__PURE__ */ e.jsx(a.Badge, { variant: "success", children: s("On trial") }),
          i?.status === "grace" && /* @__PURE__ */ e.jsx(a.Badge, { variant: "warning", children: s("Period over") }),
          i?.cancelled && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", children: s("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: i === null ? s("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(Es, { plan: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(_e, { items: l }),
        v && /* @__PURE__ */ e.jsx(Ve, { lost: r, labels: h, features: m, later: !0 })
      ] }),
      !u && (d.keep || d.cancel) && /* @__PURE__ */ e.jsxs(a.CardFooter, { className: "saas:gap-2", children: [
        d.keep && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", onClick: () => c({ what: "keep" }), children: i?.cancelled ? s("Don't cancel") : s("Undo the change") }),
        d.cancel && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", onClick: () => c({ what: "cancel" }), children: s("Cancel plan") })
      ] })
    ] }),
    o.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: s("All plans") }),
        x && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(_s, { contact: g }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: o.map((y) => /* @__PURE__ */ e.jsx(Ys, { product: y, mine: i?.product === y.id, readOnly: u, onChoose: (f, k) => c({ what: f, product: y, interval: k }) }, y.id)) })
    ] }),
    p && /* @__PURE__ */ e.jsx(Vs, { choice: p, url: n, version: t, plan: i, labels: h, features: m, onClose: () => c(null) })
  ] });
}
function Es({ plan: n }) {
  if (n.over) return s("This period is over. What comes next starts within a few minutes.");
  if (n.then === "never") return s("It has no end date.");
  const t = H((n.status === "grace" ? n.graceEnd : n.end) ?? "");
  return n.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n.end && s("Your period ended on :day.", { day: H(n.end) }),
    " ",
    s("You keep what you have until :day.", { day: t }),
    " ",
    n.then === "next" ? s("Then you get :plan.", { plan: n.next?.name ?? "" }) : le()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s("Until :day.", { day: t }),
    " ",
    Rs(n)
  ] });
}
function Rs({ then: n, next: t, graceDays: i }) {
  switch (n) {
    case "same":
      return s("Then it goes on by itself. It costs nothing.");
    case "next":
      return t?.free ? s("Then you get :plan.", { plan: t.name }) : s("Then you get :plan. Ask us before that day how to pay for it.", { plan: t?.name ?? "" });
    case "grace":
      return s("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: i });
    default:
      return le();
  }
}
function _e({ items: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: n.map(({ label: t, feature: i, value: l }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: i ? M(l === 1) : L(l) })
  ] }, t)) });
}
function _s({ contact: n }) {
  return n === null ? s("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s("To get a plan that has a price, contact us:"),
    " ",
    n.url ? /* @__PURE__ */ e.jsx("a", { href: n.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: n.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: n.text })
  ] });
}
const Ye = (n, t, i) => n === 0 ? s("Free") : t === "year" ? s(":price a year", { price: q(n, i) }) : s(":price a month", { price: q(n, i) });
function Ys({ product: n, mine: t, readOnly: i, onChoose: l }) {
  const { options: r, prices: o, currency: d } = n, h = (m, g) => {
    const u = m === "trial" ? s("Try it for :count days", { count: n.trialDays }) : s(m === "start" ? "Take this plan" : "Take it after this period");
    return r.filter((p) => p.what === m).length > 1 ? `${u} (${s(g === "year" ? "By the year" : "By the month")})` : u;
  };
  return /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(a.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: n.name }),
        t && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", children: s("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: m, interval: g }) => Ye(m, g, d)))].map((m) => /* @__PURE__ */ e.jsx("p", { children: m }, m)) }),
      n.description && /* @__PURE__ */ e.jsx(a.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.description })
    ] }),
    /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(_e, { items: n.includes }) }),
    !i && r.length > 0 && /* @__PURE__ */ e.jsx(a.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: r.map(({ what: m, interval: g }) => /* @__PURE__ */ e.jsx(a.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: m === "next" ? "outline" : "default", "aria-label": `${n.name}: ${h(m, g)}`, onClick: () => l(m, g), children: h(m, g) }, m + g)) })
  ] });
}
function Ve({ lost: n, labels: t, features: i, later: l = !1 }) {
  const r = Object.entries(n).map(([d, h]) => i.includes(d) ? t[d] : `${t[d]}: ${h}`).join(", "), o = Object.keys(n).some((d) => !i.includes(d));
  return /* @__PURE__ */ e.jsxs(D, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      l ? s("As things are now, this goes out of use then: :things.", { things: r }) : s("This goes out of use: :things.", { things: r }),
      " ",
      s("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: s(l ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function Vs({ choice: { what: n, product: t, interval: i }, url: l, version: r, plan: o, labels: d, features: h, onClose: m }) {
  const [g, u] = S.useState({}), p = { product: t?.id, interval: i }, c = X(`${l}/${n}/impact`, p, g), x = t?.name ?? o?.name ?? "", v = o?.end ? H(o.end) : "", y = t?.prices.find((k) => k.interval === i), f = {
    trial: { title: s("Try :plan?", { plan: x }), action: s("Start the trial"), text: [s("You get it now, for :count days. It costs nothing and stops by itself.", { count: t?.trialDays ?? 0 }), s("You can try one plan, once.")] },
    start: { title: s("Take :plan?", { plan: x }), action: s("Take this plan"), text: [s("It starts now, goes on by itself, and costs nothing.")] },
    next: { title: s("Take :plan after this period?", { plan: x }), action: s("Take it after this period"), text: [s("You keep what you have until :day. Then you get :plan.", { day: v, plan: x }), y && y.price > 0 ? s("It costs :price. Ask us before that day how to pay for it.", { price: Ye(y.price, y.interval, t?.currency ?? "") }) : s("It costs nothing."), s("You can undo this until then.")] },
    cancel: { title: s("Cancel :plan?", { plan: x }), action: s("Cancel plan"), text: [s("You keep it until :day.", { day: v }), le(), s("You can undo this until then.")] },
    keep: { title: s("Keep :plan?", { plan: x }), action: s("Yes, undo it"), text: [s("What you chose for after this period is undone.")] }
  }[n];
  return /* @__PURE__ */ e.jsx(
    $,
    {
      title: f.title,
      action: f.action,
      back: s("Back"),
      destructive: n === "cancel",
      ready: c !== null,
      onClose: m,
      more: c !== null && Object.keys(c).length > 0 && /* @__PURE__ */ e.jsx(Ve, { lost: c, labels: d, features: h, later: n === "next" || n === "cancel" }),
      send: (k) => j.router.post(`${l}/${n}`, { ...p, version: r, confirmed: c }, { ...k, onError: (F) => {
        u(F), k.onError(F);
      } }),
      children: f.text.join(" ")
    }
  );
}
function Us(n) {
  return /* @__PURE__ */ e.jsx(Ks, { ...n }, n.version);
}
function Ks({ version: n, plans: t, trials: i, graceDays: l, people: r, settingsNav: o }) {
  a.useBreadcrumbs([{ label: s("Settings"), href: b("settings") }, { label: s("Plan rules") }]);
  const d = j.useForm({ plans: t, trials: i, graceDays: String(l), reason: "" }), { data: h } = d, m = d.errors, g = () => {
    d.transform((u) => ({ ...u, version: n, graceDays: W(u.graceDays) })), d.put(b("settings/plans"), { preserveScroll: !0 });
  };
  return a.useUnsavedChanges(d.isDirty, g), /* @__PURE__ */ e.jsxs(a.SettingsLayout, { items: o, current: "plans", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), g();
    }, children: [
      /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Plan rules"), description: s("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            K,
            {
              id: "plans",
              label: s("Plans"),
              help: s("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: h.plans,
              onChange: (u) => d.setData("plans", u)
            }
          ),
          /* @__PURE__ */ e.jsx(T, { message: m.plans }),
          t && !h.plans && /* @__PURE__ */ e.jsxs(D, { children: [
            r.all === 1 ? s("1 person has a plan now, and keeps what it gives.") : s(":count people have a plan now, and keep what it gives.", { count: r.all }),
            " ",
            s("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !t && h.plans && r.all > 0 && /* @__PURE__ */ e.jsxs(D, { children: [
            r.all === 1 ? s("1 person has a plan now, and sees it from then on.") : s(":count people have a plan now, and see it from then on.", { count: r.all }),
            " ",
            r.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              r.over === 1 ? s("For 1 of them the end has passed.") : s("For :count of them the end has passed.", { count: r.over }),
              " ",
              s("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(K, { id: "trials", label: s("Trials"), help: s("On: a customer can try one plan that has days of trial, once per account."), checked: h.trials, onChange: (u) => d.setData("trials", u) }),
          i && !h.trials && r.trialing > 0 && /* @__PURE__ */ e.jsx(D, { children: r.trialing === 1 ? s("1 person is on trial now, and finishes it.") : s(":count people are on trial now, and finish it.", { count: r.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("After a period") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(N, { id: "grace", label: s("Days of grace"), error: m.graceDays, help: s("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(a.Input, { id: "grace", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: h.graceDays, "aria-invalid": m.graceDays !== void 0, onChange: (u) => d.setData("graceDays", u.target.value) }) }),
          W(h.graceDays) !== l && r.grace > 0 && /* @__PURE__ */ e.jsxs(D, { children: [
            r.grace === 1 ? s("1 person is in grace now. Their end date stays as it is.") : s(":count people are in grace now. Their end dates stay as they are.", { count: r.grace }),
            " ",
            s("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: h.reason, onChange: (u) => d.setData("reason", u), error: m.reason }),
        /* @__PURE__ */ e.jsx(T, { message: m.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: d.processing, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
const me = (n) => n.trim() === "" ? null : W(n) ?? n;
function qs(n) {
  return /* @__PURE__ */ e.jsx(Xs, { ...n }, n.product.version);
}
function Xs({ id: n, product: t, customers: i, list: l }) {
  const r = n === null ? s("New plan") : t.name;
  a.useBreadcrumbs([l ? { label: s("Plans"), href: b("saas/products") } : { label: s("Plans") }, { label: r }]);
  const o = j.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    trial: String(t.trial),
    includes: Object.fromEntries(t.includes.map(({ key: u, to: p, value: c }) => [u, { to: p, value: c === null ? "" : String(c) }]))
  }), { data: d } = o, h = o.errors, m = () => {
    o.transform((u) => ({
      ...u,
      version: t.version,
      monthly: me(u.monthly),
      yearly: me(u.yearly),
      trial: W(u.trial),
      includes: Object.fromEntries(Object.entries(u.includes).map(([p, { to: c, value: x }]) => [p, { to: c, value: W(x) }]))
    })), n === null ? o.post(b("saas/products")) : o.put(b(`saas/products/${n}`));
  };
  a.useUnsavedChanges(o.isDirty, m);
  const g = (u, p) => o.setData("includes", { ...d.includes, [u]: { to: "default", value: "", ...d.includes[u], ...p } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
    u.preventDefault(), m();
  }, children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: r }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: r, back: l ? { href: b("saas/products"), label: s("Back to plans") } : void 0 }),
    n !== null && /* @__PURE__ */ e.jsxs(D, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        i === 1 ? s("1 customer has this plan now.") : s(":count customers have this plan now.", { count: i }),
        " ",
        s("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: s("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Plan") }) }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(N, { id: "name", label: s("Name"), error: h.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 100, value: d.name, "aria-invalid": h.name !== void 0, onChange: (u) => o.setData("name", u.target.value) }) }),
        /* @__PURE__ */ e.jsx(N, { id: "description", label: s("Description"), error: h.description, children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: d.description, "aria-invalid": h.description !== void 0, onChange: (u) => o.setData("description", u.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((u) => /* @__PURE__ */ e.jsx(
          N,
          {
            id: u,
            label: u === "monthly" ? s("Price a month (:currency)", { currency: t.currency }) : s("Price a year (:currency)", { currency: t.currency }),
            error: h[u],
            help: s("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(a.Input, { id: u, type: "number", min: 0, step: 1, inputMode: "numeric", value: d[u], "aria-invalid": h[u] !== void 0, onChange: (p) => o.setData(u, p.target.value) })
          },
          u
        )) }),
        /* @__PURE__ */ e.jsx(N, { id: "trial", label: s("Days of trial"), error: h.trial, help: s("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(a.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: d.trial, "aria-invalid": h.trial !== void 0, onChange: (u) => o.setData("trial", u.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(a.Switch, { id: "active", checked: d.active, onCheckedChange: (u) => o.setData("active", u) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "active", className: "saas:font-normal", children: s("Sold") }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: s("Off: nobody gets it any more. Who has it keeps it, also for the next periods.") })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What it includes") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("For all the workspaces a customer owns. A limit set on a customer's own page comes before the one here.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: u, label: p, feature: c, everyone: x }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `include-${u}`, children: p }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(a.Select, { value: d.includes[u]?.to, onValueChange: (v) => g(u, { to: v }), children: [
            /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `include-${u}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(a.SelectItem, { value: "default", children: s("Same as everyone (:default)", { default: c ? M(x === 1) : L(x) }) }),
              c ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("On") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
              ] })
            ] })
          ] }),
          d.includes[u]?.to === "number" && /* @__PURE__ */ e.jsx(
            a.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": s("How many :things", { things: p }),
              value: d.includes[u]?.value ?? "",
              "aria-invalid": h[`includes.${u}.value`] !== void 0,
              onChange: (v) => g(u, { value: v.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(T, { message: h[`includes.${u}.to`] ?? h[`includes.${u}.value`] })
      ] }, u)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(T, { message: h.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: o.processing, children: s("Save") }) })
    ] })
  ] });
}
function Gs({ monthly: n, yearly: t, currency: i, trial: l }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n !== null && /* @__PURE__ */ e.jsx("div", { children: s(":price a month", { price: q(n, i) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: s(":price a year", { price: q(t, i) }) }),
    n === null && t === null && s("No price"),
    l > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: s(":count days of trial", { count: l }) })
  ] });
}
function Zs({ products: n, may: t }) {
  a.useBreadcrumbs([{ label: s("Plans") }]);
  const [i, l] = S.useState(null), [r, o] = S.useState(!1), d = (m, g) => {
    const u = n.map((p) => p.id);
    u.splice(g, 0, ...u.splice(m, 1)), j.router.put(b("saas/products/order"), { ids: u }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, h = /* @__PURE__ */ e.jsx(a.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: b("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(Z, {}),
    s("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Plans") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Plans"), description: s("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? h : void 0 }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(B, { list: { rows: n, total: n.length, page: 1, pages: 1, previous: null, next: null }, empty: s("No plans yet."), columns: [
      {
        label: s("Plan"),
        cell: (m) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/products/${m.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: m.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.name }),
          !m.active && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", className: "saas:ml-2", children: s("No longer sold") }),
          m.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: m.description })
        ] })
      },
      { label: s("Price"), cell: (m) => /* @__PURE__ */ e.jsx(Gs, { ...m }) },
      { label: s("Includes"), cell: (m) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: ae(m.includes) }) },
      { label: s("Customers"), cell: (m) => m.customers },
      ...t.update || t.delete ? [{
        label: s("Order and delete"),
        action: !0,
        cell: (m) => {
          const g = n.indexOf(m);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !m.used && /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Delete :name", { name: m.name }), onClick: () => l(m), children: /* @__PURE__ */ e.jsx(We, {}) }),
            t.update && n.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: r || g === 0, "aria-label": s("Move :name up", { name: m.name }), onClick: () => d(g, g - 1), children: /* @__PURE__ */ e.jsx(is, {}) }),
              /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: r || g === n.length - 1, "aria-label": s("Move :name down", { name: m.name }), onClick: () => d(g, g + 1), children: /* @__PURE__ */ e.jsx(ts, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    i && /* @__PURE__ */ e.jsx(
      $,
      {
        title: s("Delete :name?", { name: i.name }),
        action: s("Delete"),
        destructive: !0,
        onClose: () => l(null),
        send: (m) => j.router.delete(b(`saas/products/${i.id}`), m),
        children: s("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function Js({ usage: n }) {
  return a.useBreadcrumbs([{ label: s("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Usage") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Usage"), description: s("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: n.map(({ key: t, ...i }) => /* @__PURE__ */ e.jsx(Qs, { ...i }, t)) }),
    n.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: i, waiting: l }) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(B, { list: l, empty: null, columns: [
        { label: s("Name"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: r.title }) },
        { label: s("What you can do"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: r.why }) }
      ] })
    ] }, t))
  ] });
}
function Qs({ label: n, limit: t, total: i, inUse: l }) {
  const r = t === null ? 0 : t === 0 ? 100 : Math.min(100, i / t * 100), o = t !== null && i >= t;
  return /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: n }),
      i !== l && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s(":used in use, :waiting not in use", { used: l, waiting: i - l }) })
    ] }),
    /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: t === null ? i : s(":used of :limit", { used: i, limit: t }) }),
      t === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${r}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? i > t ? s("More than your limit. The newest are not in use.") : s("No room for more. Delete one you do not need, or ask us for more room.") : s("Room for :count more", { count: t - i }) })
      ] })
    ] })
  ] });
}
function ea({ query: n, entities: t, workspaces: i }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const l = (r) => {
    const o = { ...n, ...r };
    j.router.get(b("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Workspaces"), description: s("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(a.SearchInput, { value: n.search, onSearch: (r) => l({ search: r }), placeholder: s("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(a.Select, { value: n.state ?? "all", onValueChange: (r) => l({ state: r === "all" ? null : r }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "saas:w-56", "aria-label": s("State"), children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "all", children: s("All workspaces") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("In use") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(B, { list: i, empty: n.search || n.state ? s("No workspace matches this.") : s("No workspaces yet. Customers make them."), columns: [
      { label: s("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: s("Owner"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        r.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.owner.email !== r.owner.name && r.owner.email })
      ] }) },
      { label: s("People"), cell: (r) => r.people },
      ...t.map((r) => ({ label: r.label, cell: (o) => Y(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("State"), cell: (r) => /* @__PURE__ */ e.jsx(A, { ...r }) }
    ] }) })
  ] });
}
function sa({ workspace: n, people: t, entities: i, may: l, self: r }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: b("saas/workspaces") }, { label: n.name }]);
  const [o, d] = S.useState(null), [h, m] = S.useState(!1), g = b(`saas/workspaces/${n.id}`), u = l.switch && !r;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: n.name,
        back: { href: b("saas/workspaces"), label: s("Back to workspaces") },
        menu: [
          ...u ? [{
            label: n.staff ? s("Switch on again") : s("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Ie, {}),
            destructive: !n.staff,
            onSelect: () => d({ url: `${g}/switch`, name: n.name, on: n.staff, whole: !0 })
          }] : [],
          ...l.transfer ? [{ label: s("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(rs, {}), onSelect: () => m(!0) }] : [],
          ...l.log ? [{ label: s("What staff changed"), href: b(`activity?type=workspace&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(He, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(A, { ...n })
      }
    ),
    r && l.switch && /* @__PURE__ */ e.jsx(D, { children: s("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Owner") }) }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:text-sm", children: [
        l.customers ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${n.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: n.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n.owner.name }),
        n.owner.email !== n.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: n.owner.email })
      ] })
    ] }),
    i.map((p) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: p.label }) }),
      /* @__PURE__ */ e.jsx(B, { list: p, empty: s("Nothing here yet."), columns: [
        { label: s("Name"), cell: (c) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.title }) },
        { label: s("State"), cell: (c) => /* @__PURE__ */ e.jsx(A, { ...c }) },
        ...u ? [{
          label: s("Actions"),
          action: !0,
          cell: (c) => /* @__PURE__ */ e.jsx(
            a.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": c.staff ? s("Switch :name on again", { name: c.title }) : s("Switch :name off", { name: c.title }),
              onClick: () => d({ url: `${g}/${p.key}/${c.id}/switch`, name: c.title, on: c.staff, whole: !1 }),
              children: c.staff ? s("Switch on again") : s("Switch off")
            }
          )
        }] : []
      ] })
    ] }, p.key)),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Other people") }) }),
      /* @__PURE__ */ e.jsx(B, { list: t, empty: s("Only the owner is in this workspace."), columns: [
        { label: s("Person"), cell: (p) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: p.name }),
          p.email !== p.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: p.email })
        ] }) },
        { label: s("Role"), cell: (p) => p.invited ? s(":role, invited", { role: P(p.role) }) : P(p.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(aa, { switching: o, onClose: () => d(null) }),
    h && /* @__PURE__ */ e.jsx(na, { workspace: n, url: `${g}/transfer`, labels: Object.fromEntries(i.map((p) => [p.key, p.label])), onClose: () => m(!1) })
  ] });
}
function aa({ switching: { url: n, name: t, on: i, whole: l }, onClose: r }) {
  const o = j.useForm({ on: i, reason: "" }), d = (h) => {
    h.preventDefault(), o.post(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (h) => h || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: i ? s("Switch :name on again?", { name: t }) : s("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s(i ? "It is in use again as soon as the owner has room for it." : l ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !i && " ",
        !i && s("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (h) => o.setData("reason", h), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(T, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", variant: i ? "default" : "destructive", disabled: o.processing, children: s(i ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function na({ workspace: n, url: t, labels: i, onClose: l }) {
  const r = j.useForm({ email: "", reason: "" }), o = r.errors, d = X(`${t}/impact`, { email: r.data.email }, r.errors), h = Object.entries(d ?? {}), m = (g) => {
    g.preventDefault(), r.transform((u) => ({ ...u, confirmed: d })), r.post(t, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (g) => g || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Transfer :name", { name: n.name }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: n.owner.name }),
        " ",
        s("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: m, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "email", label: s("Email address of the new owner"), error: o.email, help: s("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, value: r.data.email, "aria-invalid": o.email !== void 0, onChange: (g) => r.setData("email", g.target.value) }) }),
      h.length > 0 && /* @__PURE__ */ e.jsx(D, { children: s("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: h.map(([g, u]) => `${i[g] ?? s("Workspaces")}: ${u}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(z, { value: r.data.reason, onChange: (g) => r.setData("reason", g), error: o.reason }),
      /* @__PURE__ */ e.jsx(T, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing || d === null, children: s("Transfer") })
      ] })
    ] })
  ] }) });
}
Ke({
  pages: {
    "Saas/Customers/Index": bs,
    "Saas/Customers/Show": Ns,
    "Saas/Products/Index": Zs,
    "Saas/Products/Edit": qs,
    "Saas/Workspaces/Index": ea,
    "Saas/Workspaces/Show": sa,
    "Saas/Invoices/Index": Bs,
    "Saas/Access": gs,
    "Saas/PlanRules": Us,
    "Saas/Billing": fs,
    // Customers
    "Saas/Home": ks,
    "Saas/MyWorkspaces/Index": Ws,
    "Saas/MyWorkspaces/Show": Ls,
    "Saas/Plan": zs,
    "Saas/MyInvoices/Index": Ps,
    "Saas/Usage": Js,
    "Saas/Invitation": Hs
  }
});
