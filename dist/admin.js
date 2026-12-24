function ae() {
  const n = globalThis.Sunrice;
  if (!n)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return n;
}
function Le(n) {
  const t = ae();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [i, l] of Object.entries(n.pages ?? {}))
    t.registerPage(i, l);
  for (const [i, l] of Object.entries(n.lazyPages ?? {}))
    t.registerPageLoader(i, l);
}
function s(n, t = {}) {
  return ae().t(n, t);
}
function y(n = "") {
  return ae().adminUrl(n);
}
const he = globalThis.Sunrice;
if (!he) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = he.modules["react/jsx-runtime"], ue = globalThis.Sunrice;
if (!ue) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const a = ue.modules["@imajiner/admin-sdk/ui"], me = globalThis.Sunrice;
if (!me) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const f = me.modules["@inertiajs/react"], xe = globalThis.Sunrice;
if (!xe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const N = xe.modules.react, ze = (n) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n) ? n : (n.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Ae(n, t, i = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: ze(n),
    size: 24,
    node: t,
    ...i.length > 0 ? { aliases: i } : {}
  };
}
const Me = (n) => {
  let t = "", i = !1;
  for (const l of n) {
    if (l === "-" || l === "_" || l <= " ") {
      i = t.length > 0;
      continue;
    }
    t.length === 0 ? t += l.toLowerCase() : t += i ? l.toUpperCase() : l, i = !1;
  }
  return t;
}, Ee = (n) => {
  const t = Me(n);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, J = (...n) => {
  const t = /* @__PURE__ */ new Set();
  for (const i of n)
    if (typeof i == "string")
      for (const l of i.split(/\s+/))
        l && t.add(l);
  return [...t].join(" ");
}, F = {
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
function Z(n) {
  return n != null;
}
function _e(n, t = {}) {
  const i = t.attributeNames ?? {}, l = (c) => i[c] ?? c, r = n.size ?? n.width ?? F.width, o = n.size ?? n.height ?? F.height, d = n.aliases?.filter((c) => typeof c == "string" && c.trim() !== "").map((c) => `lucide-${c}`) ?? [], x = [...n.name ? [`lucide-${n.name}`] : [], ...d], p = t.className?.split(" ").filter(Boolean) ?? [], j = t.includeDefaultClasses === !1 ? J(...p) : J("lucide", ...x, ...p);
  let m = t.strokeWidth ?? F["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const c = Number(m) * Number(n.size ?? n.width ?? F.width) / Number(t.size ?? t.width ?? F.width);
    Number.isFinite(c) && (m = c);
  }
  return [
    "svg",
    {
      ...Object.entries(F).reduce((c, [h, w]) => (c[l(h)] = w, c), {}),
      ..."color" in t && t.color && {
        [l("stroke")]: t.color
      },
      ..."size" in t && Z(t.size) && {
        [l("width")]: t.size,
        [l("height")]: t.size
      },
      ..."width" in t && Z(t.width) && {
        [l("width")]: t.width
      },
      ..."height" in t && Z(t.height) && {
        [l("height")]: t.height
      },
      [l("stroke-width")]: m,
      ...j && {
        [l("class")]: j
      },
      [l("viewBox")]: `0 0 ${r} ${o}`,
      ...t.hasA11yProp === !1 ? {
        [l("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    n.node.map((c) => {
      const [h, w, C] = c, g = t.nonScalingStroke ? { [l("vector-effect")]: "non-scaling-stroke", ...w } : w;
      return C ? [h, g, C] : [h, g];
    })
  ];
}
function Re(n, t = {}) {
  return _e(n, {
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
const Ve = (n) => {
  if (n == null || typeof n != "object")
    return !1;
  for (const t in n)
    if (Object.prototype.hasOwnProperty.call(n, t) && (t.startsWith("aria-") || t === "role" || t === "title") && n[t] != null)
      return !0;
  return !1;
}, Ue = N.createContext({}), Ye = () => N.useContext(Ue), qe = N.forwardRef(
  ({
    color: n,
    size: t,
    width: i,
    height: l,
    strokeWidth: r,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: x = "",
    children: p,
    iconNode: j = [],
    icon: m = {
      node: j,
      aliases: [],
      size: 24
    },
    ...u
  }, c) => {
    const {
      size: h = 24,
      strokeWidth: w = 2,
      absoluteStrokeWidth: C = !1,
      nonScalingStroke: g = !1,
      color: I = "currentColor",
      className: v = ""
    } = Ye() ?? {}, K = Ve(u), [X, b, P = []] = Re(m, {
      color: n ?? I,
      width: i ?? t ?? h,
      height: l ?? t ?? h,
      strokeWidth: r ?? w,
      absoluteStrokeWidth: o ?? C,
      nonScalingStroke: d ?? g,
      className: J(v, x),
      hasA11yProp: K,
      attributes: u
    });
    return N.createElement(
      X,
      {
        ref: c,
        ...b
      },
      [
        ...P.map(([O, Fe]) => N.createElement(O, Fe)),
        ...Array.isArray(p) ? p : [p]
      ]
    );
  }
);
function k(n, t = [], i = []) {
  const l = typeof n == "string" ? Ae(n, t, i) : n, r = N.forwardRef(
    ({ className: o, ...d }, x) => N.createElement(qe, {
      ref: x,
      icon: l,
      className: o,
      ...d
    })
  );
  return l.name && (r.displayName = Ee(l.name)), r;
}
const pe = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
pe.node;
const Ke = k(pe), je = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
je.node;
const Xe = k(je), fe = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
fe.node;
const Ze = k(fe), ge = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
ge.node;
const Ge = k(ge), ve = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
ve.node;
const be = k(ve), we = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
we.node;
const Je = k(we), ye = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
ye.node;
const Qe = k(ye), Ce = {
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
Ce.node;
const es = k(Ce), Ne = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Ne.node;
const U = k(Ne), Se = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Se.node;
const ke = k(Se), De = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
De.node;
const Te = k(De), $e = {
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
$e.node;
const He = k($e), Ie = {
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
Ie.node;
const ss = k(Ie), We = {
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
const as = k(We);
function S({ id: n, label: t, help: i, error: l, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: n, children: t }),
    r,
    i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: i }),
    /* @__PURE__ */ e.jsx(D, { message: l })
  ] });
}
function D({ message: n }) {
  return n ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: n }) : null;
}
function R({ value: n, onChange: t, error: i }) {
  return /* @__PURE__ */ e.jsx(S, { id: "reason", label: s("Reason"), error: i, help: s("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "reason", rows: 2, maxLength: 250, value: n, "aria-invalid": i !== void 0, onChange: (l) => t(l.target.value) }) });
}
function W({ children: n }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(ss, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: n })
  ] });
}
function Y(n, t, i) {
  const l = JSON.stringify(t), [r, o] = N.useState(null);
  return N.useEffect(() => {
    const d = new AbortController(), x = window.setTimeout(async () => {
      try {
        const p = document.cookie.split("; ").find((m) => m.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", j = await fetch(n, {
          method: "POST",
          body: l,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(p) }
        });
        o({ body: l, errors: i, impact: j.ok ? { ...await j.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: l, errors: i, impact: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), d.abort();
    };
  }, [n, l, i]), r?.body === l && r.errors === i ? r.impact : null;
}
function Oe({ impact: n, labels: t }) {
  const i = Object.entries(n ?? {});
  return i.length > 0 ? /* @__PURE__ */ e.jsx(W, { children: s("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([l, r]) => `${t[l] ?? l}: ${r}`).join(", ") }) }) : n === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s("Nothing goes out of use.") });
}
function q(n) {
  return /^\d+$/.test(n.trim()) ? Number(n) : null;
}
function z(n) {
  const [t = 0, i = 1, l = 1] = n.split("-").map(Number);
  return new Date(t, i - 1, l).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const ns = ({ limits: n, features: t, customers: i }) => ({
  limits: Object.fromEntries(n.map(({ key: l, value: r }) => [l, { to: r === null ? "unlimited" : "number", value: r === null ? "" : String(r) }])),
  open: Object.fromEntries(n.filter(({ open: l }) => l !== null).map(({ key: l, open: r }) => [l, r === !0])),
  features: Object.fromEntries(t.map(({ key: l, state: r }) => [l, r])),
  customers: i,
  reason: ""
}), ts = () => [
  { key: "create", label: s("Make workspaces"), help: s("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: s("Invite people"), help: s("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: s("Transfer a workspace"), help: s("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function rs(n) {
  return /* @__PURE__ */ e.jsx(is, { ...n }, n.version);
}
function is(n) {
  const { version: t, limits: i, features: l, settingsNav: r } = n;
  a.useBreadcrumbs([{ label: s("Settings"), href: y("settings") }, { label: s("Access") }]);
  const o = f.useForm(ns(n)), d = o.errors, x = {
    version: t,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([c, { to: h, value: w }]) => [c, { to: h, value: q(w) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, p = Y(y("saas/access/impact"), x, o.errors), j = () => {
    o.transform((c) => ({ ...x, reason: c.reason, confirmed: p })), o.put(y("settings/access"), { preserveScroll: !0 });
  };
  a.useUnsavedChanges(o.isDirty, j);
  const m = (c, h) => o.setData("limits", { ...o.data.limits, [c]: { to: "number", value: "", ...o.data.limits[c], ...h } }), u = (c) => p?.[c] ?? 0;
  return /* @__PURE__ */ e.jsxs(a.SettingsLayout, { items: r, current: "access", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (c) => {
      c.preventDefault(), j();
    }, children: [
      /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Access"), description: s("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: c, label: h, open: w }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `limit-${c}`, children: h }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(a.Select, { value: o.data.limits[c]?.to, onValueChange: (C) => m(c, { to: C }), children: [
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
                  onChange: (C) => m(c, { value: C.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(D, { message: d[`limits.${c}.to`] ?? d[`limits.${c}.value`] })
          ] }),
          u(c) > 0 && /* @__PURE__ */ e.jsx(W, { children: u(c) === 1 ? s("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : s(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: u(c) }) }),
          w !== null && /* @__PURE__ */ e.jsx(
            ne,
            {
              id: `open-${c}`,
              label: s("New ones can be added"),
              help: s("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[c] === !0,
              onChange: (C) => o.setData("open", { ...o.data.open, [c]: C })
            }
          )
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:grid saas:gap-5", children: ts().map(({ key: c, label: h, help: w }) => /* @__PURE__ */ e.jsx(
          ne,
          {
            id: `customers-${c}`,
            label: h,
            help: w,
            checked: o.data.customers[c] === !0,
            onChange: (C) => o.setData("customers", { ...o.data.customers, [c]: C })
          },
          c
        )) })
      ] }),
      l.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
        /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
          /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map(({ key: c, label: h }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `feature-${c}`, children: h }),
            /* @__PURE__ */ e.jsxs(a.Select, { value: o.data.features[c], onValueChange: (w) => o.setData("features", { ...o.data.features, [c]: w }), children: [
              /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `feature-${c}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "everyone", children: s("Everyone has it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "own", children: s("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(D, { message: d[`features.${c}`] })
          ] }),
          u(c) > 0 && /* @__PURE__ */ e.jsx(W, { children: u(c) === 1 ? s("1 person loses it.") : s(":count people lose it.", { count: u(c) }) })
        ] }, c)) })
      ] }),
      /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: o.data.reason, onChange: (c) => o.setData("reason", c), error: d.reason }),
        /* @__PURE__ */ e.jsx(D, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: o.processing || p === null, children: s("Save") }) })
      ] }) })
    ] })
  ] });
}
function ne({ id: n, label: t, help: i, checked: l, onChange: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(a.Switch, { id: n, checked: l, onCheckedChange: r }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(a.Label, { htmlFor: n, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: i })
    ] })
  ] });
}
function $({ list: n, columns: t, empty: i }) {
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
        /* @__PURE__ */ e.jsx(te, { href: n.previous, label: s("Previous page"), children: /* @__PURE__ */ e.jsx(Ge, {}) }),
        /* @__PURE__ */ e.jsx(te, { href: n.next, label: s("Next page"), children: /* @__PURE__ */ e.jsx(be, {}) })
      ] })
    ] })
  ] });
}
function te({ href: n, label: t, children: i }) {
  return n === null ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: i }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: n, preserveScroll: !0, "aria-label": t, children: i }) });
}
function B({ active: n, state: t }) {
  return /* @__PURE__ */ e.jsx(a.Badge, { variant: n ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function Q(n) {
  return n.length === 0 ? s("The same as everyone") : n.map(({ label: t, feature: i, value: l }) => `${t}: ${i ? M(l === 1) : A(l)}`).join(", ");
}
const A = (n) => n === null ? s("Unlimited") : String(n), M = (n) => s(n ? "On" : "Off");
function E({ total: n, inUse: t }) {
  return n === t ? String(n) : s(":used of :total in use", { used: t, total: n });
}
function H(n) {
  switch (n) {
    case "owner":
      return s("Owner");
    case "admin":
      return s("Workspace admin");
    default:
      return s("Member");
  }
}
function ls({ query: n, entities: t, customers: i }) {
  a.useBreadcrumbs([{ label: s("Customers") }]);
  const l = (r) => {
    const o = { ...n, ...r };
    f.router.get(y("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Customers") }),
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
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx($, { list: i, empty: n.search || n.own ? s("No customer matches this.") : s("No customers yet. They appear here once they have an account."), columns: [
      {
        label: s("Customer"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(f.Link, { href: y(`saas/customers/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }),
          r.email !== r.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.email })
        ] })
      },
      { label: s("Plan"), cell: (r) => r.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: s("None") }) },
      { label: s("Workspaces they own"), cell: (r) => r.workspaces },
      ...t.map((r) => ({ label: r.label, cell: (o) => E(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("Limits"), cell: (r) => r.own ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "outline", children: s("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: r.plan ? s("By their plan") : s("Same as everyone") }) }
    ] }) })
  ] });
}
const Be = (n) => s(n === "year" ? "By the year" : "By the month");
function V(n) {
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
function L({ label: n, value: t, action: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: t }),
      l && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: l })
    ] }),
    i
  ] });
}
function _({ shown: n, name: t, onClick: i }) {
  return n ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", "aria-label": s("Change :name", { name: t }), onClick: i, children: s("Change") }) : null;
}
function ee({ own: n, said: t }) {
  const i = { said: t, until: n.until ? z(n.until) : "", by: n.by ?? s("the system"), on: n.on ? z(n.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: n.until ? s("Set to :said until :until, by :by on :on.", i) : s("Set to :said with no end date, by :by on :on.", i) }),
    /* @__PURE__ */ e.jsx("p", { children: s("Reason: :reason", { reason: n.reason }) })
  ] });
}
function os({ plan: n, products: t, grace: i, may: l, self: r, onChange: o, onGrace: d }) {
  const x = n !== null && n.status !== "ended", p = l.plan && !t.some((m) => m.active), j = V(n?.status ?? "");
  return /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Plan") }),
      /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      /* @__PURE__ */ e.jsx(
        L,
        {
          label: s("Plan"),
          value: n ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            n.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              Be(n.interval)
            ] })
          ] }) : s("None"),
          action: /* @__PURE__ */ e.jsx(_, { shown: l.plan && !r && !p, name: s("Plan"), onClick: () => o("plan") }),
          children: p ? s("There is no plan to give yet. Make one on the Plans page.") : !x && s("They have what everyone has.")
        }
      ),
      n && /* @__PURE__ */ e.jsx(L, { label: s("Status"), value: /* @__PURE__ */ e.jsx(a.Badge, { variant: j.variant, children: j.label }), action: /* @__PURE__ */ e.jsx(_, { shown: l.status && !r, name: s("Status"), onClick: () => o("status") }), children: n.status === "grace" && s("The period is over. They keep what they have until the grace ends.") }),
      n && x && /* @__PURE__ */ e.jsx(
        L,
        {
          label: n.status === "grace" ? s("End of grace") : s("End date"),
          value: se(n) === null ? s("No end date") : z(se(n) ?? ""),
          action: /* @__PURE__ */ e.jsx(_, { shown: l.dates && !r, name: s("End date"), onClick: () => o("dates") }),
          children: n.status === "grace" ? n.end && s("The period ended on :day.", { day: z(n.end) }) : n.status === "active" && n.end && (i.days > 0 ? s("Then the days of grace begin.") : s("Then the plan ends."))
        }
      ),
      /* @__PURE__ */ e.jsx(L, { label: s("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(_, { shown: l.grace && !r, name: s("Days of grace"), onClick: d }), children: i.own ? /* @__PURE__ */ e.jsx(ee, { own: i.own, said: String(i.own.value) }) : s("Same as everyone") })
    ] })
  ] });
}
const se = (n) => n?.status === "grace" ? n.graceEnd : n?.end ?? null;
function cs({ what: n, customer: t, plan: i, version: l, products: r, suggested: o, labels: d, onClose: x }) {
  const p = r.filter((b) => b.active), j = p.find((b) => b.id === i?.next) ?? p[0], m = y(`saas/customers/${t.id}/plan/${n}`), u = f.useForm({
    product: j?.id ?? 0,
    interval: j?.intervals.find((b) => b === i?.interval) ?? j?.intervals[0] ?? "",
    forever: !1,
    to: i?.status === "active" ? "ended" : "active",
    until: n === "dates" && se(i) || o,
    reason: ""
  }), { data: c } = u, h = u.errors, w = n === "plan" ? { product: c.product, interval: c.interval, forever: c.forever } : n === "status" ? { to: c.to } : { until: c.until }, C = Y(`${m}/impact`, w, u.errors), g = p.find((b) => b.id === c.product), I = r.find((b) => b.id === i?.next), v = n === "plan" ? s("Plan") : n === "status" ? s("Status") : i?.status === "grace" ? s("End of grace") : s("End date"), K = (b) => {
    const P = p.find((O) => O.id === b)?.intervals ?? [];
    u.setData((O) => ({ ...O, product: b, interval: P.includes(O.interval) ? O.interval : P[0] ?? "" }));
  }, X = (b) => {
    b.preventDefault(), u.transform(({ reason: P }) => ({ ...w, version: l, reason: P, confirmed: C })), u.post(m, { preserveScroll: !0, onSuccess: x });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (b) => b || x(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Change :name", { name: v }) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: i ? s("For :customer. Now: :state.", { customer: t.name, state: `${i.name} (${V(i.status).label})` }) : s("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: X, className: "saas:grid saas:gap-4", children: [
      n === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(S, { id: "product", label: s("Plan"), error: h.product, help: g && s("Includes: :things. The rest is the same as for everyone.", { things: Q(g.includes) }), children: /* @__PURE__ */ e.jsx(G, { id: "product", value: String(c.product), onChange: (b) => K(Number(b)), options: p.map((b) => [String(b.id), b.name]) }) }),
        /* @__PURE__ */ e.jsxs(S, { id: "interval", label: s("Period"), error: h.interval, help: c.forever ? s("It stays until staff change it.") : s("It starts now, in place of what they have."), children: [
          !c.forever && /* @__PURE__ */ e.jsx(G, { id: "interval", value: c.interval, onChange: (b) => u.setData("interval", b), options: (g?.intervals ?? []).map((b) => [b, Be(b)]) }),
          /* @__PURE__ */ e.jsx(re, { checked: c.forever, onChange: (b) => u.setData("forever", b) })
        ] })
      ] }),
      n === "status" && /* @__PURE__ */ e.jsx(
        S,
        {
          id: "to",
          label: s("Set to"),
          error: h.to,
          help: c.to === "ended" ? s("They have what everyone has from now on.") : I && s("A new period begins, with what :plan includes now: :things.", { plan: I.name, things: Q(I.includes) }),
          children: /* @__PURE__ */ e.jsx(G, { id: "to", value: c.to, onChange: (b) => u.setData("to", b), options: [
            ...i?.status === "active" ? [] : [["active", V("active").label]],
            ...i?.status === "ended" ? [] : [["ended", V("ended").label]]
          ] })
        }
      ),
      n === "dates" && /* @__PURE__ */ e.jsxs(S, { id: "until", label: s("Last day"), error: h.until, children: [
        c.until !== null && /* @__PURE__ */ e.jsx(a.DatePicker, { id: "until", value: c.until, invalid: h.until !== void 0, onChange: (b) => u.setData("until", b ?? o) }),
        i?.status === "active" && /* @__PURE__ */ e.jsx(re, { checked: c.until === null, onChange: (b) => u.setData("until", b ? null : i.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(Oe, { impact: C, labels: d }),
      /* @__PURE__ */ e.jsx(R, { value: c.reason, onChange: (b) => u.setData("reason", b), error: h.reason }),
      /* @__PURE__ */ e.jsx(D, { message: h.confirmed ?? (n === "status" ? void 0 : h.to) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: x, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: u.processing || C === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function G({ id: n, value: t, options: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(a.Select, { value: t, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: n, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(a.SelectContent, { children: i.map(([r, o]) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: r, children: o }, r)) })
  ] });
}
function re({ checked: n, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Checkbox, { id: "no-end", checked: n, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
  ] });
}
function ds({ customer: n, plan: t, version: i, products: l, grace: r, limits: o, features: d, suggested: x, workspaces: p, may: j, self: m }) {
  a.useBreadcrumbs([{ label: s("Customers"), href: y("saas/customers") }, { label: n.name }]);
  const [u, c] = N.useState(null), [h, w] = N.useState(null), C = Object.fromEntries(o.map((v) => [v.key, v.label])), g = (v) => /* @__PURE__ */ e.jsx(_, { shown: j.override && !m, name: v.label, onClick: () => c(v) }), I = { key: "grace_days", label: s("Days of grace"), ...r };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: n.name,
        description: n.email === n.name ? void 0 : n.email,
        back: { href: y("saas/customers"), label: s("Back to customers") },
        menu: j.log ? [{ label: s("What staff changed"), href: y(`activity?type=customer&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Te, {}) }] : void 0
      }
    ),
    m && (j.override || j.plan || j.dates || j.status || j.grace) && /* @__PURE__ */ e.jsx(W, { children: s("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(os, { plan: t, products: l, grace: r, may: j, self: m, onChange: w, onGrace: () => c(I) }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Limits") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((v) => /* @__PURE__ */ e.jsx(
        L,
        {
          label: v.label,
          action: g(v),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s("May have: :limit", { limit: A(v.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              s("Has: :count", { count: E(v) })
            ] })
          ] }),
          children: v.own ? /* @__PURE__ */ e.jsx(ee, { own: v.own, said: A(v.own.value) }) : ie(v.plan)
        },
        v.key
      )) })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Features") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.map((v) => /* @__PURE__ */ e.jsxs(L, { label: v.label, action: g(v), value: /* @__PURE__ */ e.jsx(a.Badge, { variant: v.on ? "success" : "secondary", children: M(v.on) }), children: [
        v.off && /* @__PURE__ */ e.jsx("p", { children: s("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        v.own ? /* @__PURE__ */ e.jsx(ee, { own: v.own, said: M(v.own.value === 1) }) : !v.off && ie(v.plan)
      ] }, v.key)) })
    ] }),
    p && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Workspaces") }) }),
      /* @__PURE__ */ e.jsx($, { list: p, empty: s("They are in no workspace yet."), columns: [
        { label: s("Workspace"), cell: (v) => /* @__PURE__ */ e.jsx(f.Link, { href: y(`saas/workspaces/${v.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: v.name }) },
        { label: s("Their role"), cell: (v) => H(v.role) },
        { label: s("State"), cell: (v) => /* @__PURE__ */ e.jsx(B, { ...v }) }
      ] })
    ] }),
    u && /* @__PURE__ */ e.jsx(hs, { customer: n, item: u, suggested: x, labels: C, onClose: () => c(null) }, u.key),
    h && /* @__PURE__ */ e.jsx(cs, { what: h, customer: n, plan: t, version: i, products: l, suggested: x, labels: C, onClose: () => w(null) })
  ] });
}
const ie = (n) => n === null ? s("Same as everyone") : s("By their plan, :plan", { plan: n });
function hs({ customer: n, item: t, suggested: i, labels: l, onClose: r }) {
  const o = "limit" in t ? t : null, d = "days" in t ? t : null, x = "on" in t ? t : null, p = o ? A(o.free) : d ? String(d.everyone) : M(x?.free === !0), j = "plan" in t ? t.plan : null, m = y(`saas/customers/${n.id}/limits`), u = f.useForm({
    key: t.key,
    to: x ? x.on ? "off" : "on" : "number",
    value: String(o?.limit ?? d?.days ?? ""),
    until: d ? null : i,
    reason: ""
  }), c = u.errors, h = { key: u.data.key, to: u.data.to, value: q(u.data.value), until: u.data.until }, w = Y(`${m}/impact`, h, u.errors), C = (g) => {
    g.preventDefault(), u.transform((I) => ({ ...I, ...h, confirmed: w })), u.post(m, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (g) => g || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o ? s("For :customer. May have now: :limit. Has: :count.", { customer: n.name, limit: A(o.limit), count: E(o) }) : s("For :customer. Now: :state.", { customer: n.name, state: d ? d.days : M(x?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: C, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "to", label: s(o ? "May have" : "Set to"), help: d && s("It counts for grace that begins later. For grace that is running, change its end date."), error: c.to, children: /* @__PURE__ */ e.jsxs(a.Select, { value: u.data.to, onValueChange: (g) => u.setData("to", g), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          x ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("On") }),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
            o && /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(a.SelectItem, { value: "default", children: j === null ? s("Same as everyone (:default)", { default: p }) : s("As in their plan, :plan (:default)", { plan: j, default: p }) })
        ] })
      ] }) }),
      u.data.to === "number" && /* @__PURE__ */ e.jsx(S, { id: "value", label: s(d ? "How many days" : "How many"), error: c.value, children: /* @__PURE__ */ e.jsx(
        a.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: u.data.value,
          "aria-invalid": c.value !== void 0,
          onChange: (g) => u.setData("value", g.target.value)
        }
      ) }),
      u.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        S,
        {
          id: "until",
          label: s("Last day"),
          error: c.until,
          help: u.data.until === null ? s("It stays until staff change it.") : j === null ? s("After that it is the same as everyone again: :default.", { default: p }) : s("After that their plan counts again, :plan: :default.", { plan: j, default: p }),
          children: [
            u.data.until !== null && /* @__PURE__ */ e.jsx(a.DatePicker, { id: "until", value: u.data.until, invalid: c.until !== void 0, onChange: (g) => u.setData("until", g ?? i) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(a.Checkbox, { id: "no-end", checked: u.data.until === null, onCheckedChange: (g) => u.setData("until", g ? null : i) }),
              /* @__PURE__ */ e.jsx(a.Label, { htmlFor: "no-end", className: "saas:font-normal", children: s("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(Oe, { impact: w, labels: l }),
      /* @__PURE__ */ e.jsx(R, { value: u.data.reason, onChange: (g) => u.setData("reason", g), error: c.reason }),
      /* @__PURE__ */ e.jsx(D, { message: c.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: u.processing || w === null, children: s("Save") })
      ] })
    ] })
  ] }) });
}
function Pe() {
  const n = f.useForm({ name: "" }), t = (i) => {
    i.preventDefault(), n.post(y("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name"), error: n.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: n.data.name, "aria-invalid": n.errors.name !== void 0, onChange: (i) => n.setData("name", i.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: n.processing, children: s("Make workspace") }) })
  ] });
}
function us({ name: n, workspaces: t, more: i, things: l, waiting: r, creating: o }) {
  const d = l.every((x) => x.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(ms, { name: n, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Hello, :name", { name: n }) }),
    r && /* @__PURE__ */ e.jsxs(W, { children: [
      s("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(f.Link, { href: y("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: s("See what you use") })
    ] }),
    l.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: l.map((x) => /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: x.label }),
        d && x.create && /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: E(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: x.list, children: s("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(U, { "aria-hidden": "true" }),
            s("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(f.Link, { href: y(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: H(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(B, { ...x }),
          /* @__PURE__ */ e.jsx(be, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        i > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(f.Link, { href: y("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: s("And :count more", { count: i }) }) })
      ] })
    ] })
  ] });
}
function ms({ name: n, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Home") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Welcome, :name", { name: n }), description: t.may ? s("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(Pe, {}) })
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
function xs({ title: n, text: t, invitation: i }) {
  const [l, r] = N.useState(!1), [o, d] = N.useState(), x = () => {
    r(!0), f.router.post(i?.accept ?? "", {}, { onError: (p) => d(Object.values(p)[0]), onFinish: () => r(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: n }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: i ? `${s(":name would like to work with you there.", { name: i.by })} ${i.role === "admin" ? s("As a workspace admin you can add and delete things, and invite people.") : s("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(D, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: i ? /* @__PURE__ */ e.jsx(a.Button, { disabled: l, onClick: x, children: s("Accept the invitation") }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: y(""), children: s("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function ps({ workspaces: n, creating: t }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const [i, l] = N.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: s("Workspaces"),
        description: t.why ?? s("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(a.Button, { onClick: () => l(!0), children: [
          /* @__PURE__ */ e.jsx(U, { "aria-hidden": "true" }),
          s("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx($, { list: n, empty: s("You are not in a workspace yet."), columns: [
      { label: s("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(f.Link, { href: y(`workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: s("Your role"), cell: (r) => H(r.role) },
      { label: s("State"), cell: (r) => /* @__PURE__ */ e.jsx(B, { ...r }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(a.Dialog, { open: i, onOpenChange: l, children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("New workspace") }),
        /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(Pe, {})
    ] }) })
  ] });
}
function T({ title: n, action: t, destructive: i = !1, onClose: l, send: r, children: o }) {
  const [d, x] = N.useState(!1), [p, j] = N.useState(), m = () => {
    x(!0), r({ preserveScroll: !0, onSuccess: l, onError: (u) => j(Object.values(u)[0]), onFinish: () => x(!1) });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (u) => u || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: n }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: o })
    ] }),
    /* @__PURE__ */ e.jsx(D, { message: p }),
    /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: i ? "destructive" : "default", disabled: d, onClick: m, children: t })
    ] })
  ] }) });
}
function js({ url: n, workspace: t, owner: i, people: l, invitations: r, may: o }) {
  const [d, x] = N.useState(null), p = () => x(null), j = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, m = { ...l, rows: l.page === 1 ? [{ id: 0, ...i, ...j }, ...l.rows] : l.rows, total: l.total + 1 }, u = (h) => [
    ...h.promote ? [{ label: s("Make workspace admin"), what: "promote" }] : [],
    ...h.demote ? [{ label: s("Make member"), what: "demote" }] : [],
    ...h.offered ? [{ label: s("Withdraw the offer"), what: "withdraw" }] : o.offer && h.id > 0 ? [{ label: s("Offer the workspace"), what: "offer" }] : [],
    ...h.remove ? [{ label: s("Remove from the workspace"), what: "remove" }] : []
  ], c = m.rows.some((h) => u(h).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(a.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(as, { "aria-hidden": "true" }),
          s("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx($, { list: m, empty: null, columns: [
        { label: s("Person"), cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(fs, { ...h }),
          h.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: s("Invited by :name", { name: h.by }) })
        ] }) },
        { label: s("Role"), cell: (h) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          H(h.role),
          h.offered && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", children: s("Workspace offered") })
        ] }) },
        ...c ? [{
          label: s("Actions"),
          action: !0,
          cell: (h) => u(h).length > 0 && /* @__PURE__ */ e.jsx(oe, { of: h.name, items: u(h).map(({ label: w, what: C }) => ({ label: w, destructive: C === "remove", onSelect: () => x({ what: C, who: h }) })) })
        }] : []
      ] })
    ] }),
    r !== null && r.total > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Invitations") }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx($, { list: r, empty: null, columns: [
        { label: s("Email address"), cell: (h) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.email }) },
        { label: s("Role"), cell: (h) => H(h.role) },
        { label: s("Invited by"), cell: (h) => h.by },
        { label: s("Works until"), cell: (h) => h.expired ? /* @__PURE__ */ e.jsx(a.Badge, { variant: "warning", children: s("Expired") }) : z(h.until) },
        {
          label: s("Actions"),
          action: !0,
          cell: (h) => h.remove && /* @__PURE__ */ e.jsx(oe, { of: h.email, items: [
            ...o.invite ? [{ label: s("Send again"), onSelect: () => x({ what: "invite", email: h.email, role: h.role }) }] : [],
            { label: s("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: h }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(gs, { url: n, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: p }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(T, { title: s("Withdraw the invitation?"), action: s("Withdraw"), onClose: p, send: (h) => f.router.delete(`${n}/people/${d.invitation.id}`, h), children: s("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(T, { title: s("Remove :name?", { name: d.who.name }), action: s("Remove from the workspace"), destructive: !0, onClose: p, send: (h) => f.router.delete(`${n}/people/${d.who.id}`, h), children: [
      s("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      le(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(T, { title: s("Make :name a workspace admin?", { name: d.who.name }), action: s("Make workspace admin"), onClose: p, send: (h) => f.router.put(`${n}/people/${d.who.id}`, { role: "admin" }, h), children: s("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(T, { title: s("Make :name a member?", { name: d.who.name }), action: s("Make member"), onClose: p, send: (h) => f.router.put(`${n}/people/${d.who.id}`, { role: "member" }, h), children: [
      s("They can still see and edit, and no longer add, delete or invite."),
      le(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(T, { title: s("Offer :workspace to :name?", { workspace: t, name: d.who.name }), action: s("Send the offer"), onClose: p, send: (h) => f.router.post(`${n}/offer`, { member: d.who.id }, h), children: s("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(T, { title: s("Withdraw the offer?"), action: s("Withdraw"), onClose: p, send: (h) => f.router.delete(`${n}/offer`, h), children: s("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const le = (n) => n.length > 0 && ` ${s("Open invitations they sent are withdrawn: :emails.", { emails: n.join(", ") })}`;
function oe({ of: n, items: t }) {
  return /* @__PURE__ */ e.jsxs(a.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(a.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Actions for :name", { name: n }), children: /* @__PURE__ */ e.jsx(Je, {}) }) }),
    /* @__PURE__ */ e.jsx(a.DropdownMenuContent, { align: "end", children: t.map(({ label: i, destructive: l, onSelect: r }) => /* @__PURE__ */ e.jsx(a.DropdownMenuItem, { variant: l ? "destructive" : "default", onSelect: r, children: i }, i)) })
  ] });
}
function fs({ name: n, email: t, you: i }) {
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
function gs({ url: n, admin: t, onClose: i, ...l }) {
  const r = f.useForm({ email: l.email, role: l.role }), o = (d) => {
    d.preventDefault(), r.post(`${n}/invitations`, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (d) => d || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Invite someone") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "email", label: s("Email address"), error: r.errors.email, children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: r.data.email, "aria-invalid": r.errors.email !== void 0, onChange: (d) => r.setData("email", d.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(S, { id: "role", label: s("Role"), error: r.errors.role, help: r.data.role === "admin" ? s("Can also add, delete, and invite people.") : s("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(a.Select, { value: r.data.role, onValueChange: (d) => r.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "member", children: H("member") }),
          /* @__PURE__ */ e.jsx(a.SelectItem, { value: "admin", children: H("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing, children: s("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function vs({ workspace: n, role: t, owner: i, people: l, invitations: r, invited: o, offer: d, things: x, may: p }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: y("workspaces") }, { label: n.name }]);
  const [j, m] = N.useState(null), [u, c] = N.useState(), h = y(`workspaces/${n.id}`), w = () => m(null), C = { preserveScroll: !0, onError: (g) => c(Object.values(g)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: n.name,
        back: { href: y("workspaces"), label: s("Back to workspaces") },
        description: s("You are here as: :role", { role: H(t) }),
        menu: [
          ...p.rename ? [{ label: s("Rename"), icon: /* @__PURE__ */ e.jsx(es, {}), onSelect: () => m("rename") }] : [],
          ...p.switchOff ? [{ label: s("Switch off"), icon: /* @__PURE__ */ e.jsx(ke, {}), onSelect: () => m("off") }] : [],
          ...p.leave ? [{ label: s("Leave"), icon: /* @__PURE__ */ e.jsx(Qe, {}), onSelect: () => m("leave") }] : [],
          ...p.delete ? [{ label: s("Delete"), icon: /* @__PURE__ */ e.jsx(He, {}), destructive: !0, onSelect: () => m("delete") }] : []
        ],
        children: !n.active && /* @__PURE__ */ e.jsx(B, { ...n })
      }
    ),
    n.why && /* @__PURE__ */ e.jsxs(W, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        n.why,
        " ",
        s("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      p.switchOn && /* @__PURE__ */ e.jsx(a.Button, { size: "sm", className: "saas:mt-3", onClick: () => f.router.post(`${h}/switch`, { on: !0 }, C), children: s("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: z(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(a.Button, { onClick: () => m("take-over"), children: s("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(D, { message: u }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((g) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: g.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: g.total === 0 ? s("Nothing here yet.") : E(g) })
        ] }),
        g.list && g.total > 0 && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: g.list, children: s("Open") }) }),
        g.create && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: g.create, children: [
          /* @__PURE__ */ e.jsx(U, { "aria-hidden": "true" }),
          s("Add")
        ] }) })
      ] }, g.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(js, { url: h, workspace: n.name, owner: i, people: l, invitations: r, may: p }),
    j === "rename" && /* @__PURE__ */ e.jsx(bs, { name: n.name, url: h, onClose: w }),
    j === "off" && /* @__PURE__ */ e.jsx(T, { title: s("Switch :name off?", { name: n.name }), action: s("Switch off"), onClose: w, send: (g) => f.router.post(`${h}/switch`, { on: !1 }, g), children: s("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    j === "leave" && /* @__PURE__ */ e.jsxs(T, { title: s("Leave :name?", { name: n.name }), action: s("Leave"), destructive: !0, onClose: w, send: (g) => f.router.post(`${h}/leave`, {}, g), children: [
      s("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${s("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    j === "take-over" && /* @__PURE__ */ e.jsx(T, { title: s("Take over :name?", { name: n.name }), action: s("Take it over"), onClose: w, send: (g) => f.router.post(`${h}/take-over`, {}, g), children: s("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: i.name }) }),
    j === "delete" && /* @__PURE__ */ e.jsx(T, { title: s("Delete :name?", { name: n.name }), action: s("Delete"), destructive: !0, onClose: w, send: (g) => f.router.delete(h, g), children: s("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function bs({ name: n, url: t, onClose: i }) {
  const l = f.useForm({ name: n }), r = (o) => {
    o.preventDefault(), l.put(t, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (o) => o || i(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(a.DialogDescription, { children: s("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: r, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name"), error: l.errors.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 255, value: l.data.name, "aria-invalid": l.errors.name !== void 0, onChange: (o) => l.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: i, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: l.processing, children: s("Save") })
      ] })
    ] })
  ] }) });
}
const ce = (n) => n.trim() === "" ? null : q(n) ?? n;
function ws(n) {
  return /* @__PURE__ */ e.jsx(ys, { ...n }, n.product.version);
}
function ys({ id: n, product: t, customers: i, list: l }) {
  const r = n === null ? s("New plan") : t.name;
  a.useBreadcrumbs([l ? { label: s("Plans"), href: y("saas/products") } : { label: s("Plans") }, { label: r }]);
  const o = f.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    includes: Object.fromEntries(t.includes.map(({ key: m, to: u, value: c }) => [m, { to: u, value: c === null ? "" : String(c) }]))
  }), { data: d } = o, x = o.errors, p = () => {
    o.transform((m) => ({
      ...m,
      version: t.version,
      monthly: ce(m.monthly),
      yearly: ce(m.yearly),
      includes: Object.fromEntries(Object.entries(m.includes).map(([u, { to: c, value: h }]) => [u, { to: c, value: q(h) }]))
    })), n === null ? o.post(y("saas/products")) : o.put(y(`saas/products/${n}`));
  };
  a.useUnsavedChanges(o.isDirty, p);
  const j = (m, u) => o.setData("includes", { ...d.includes, [m]: { to: "default", value: "", ...d.includes[m], ...u } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
    m.preventDefault(), p();
  }, children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: r }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: r, back: l ? { href: y("saas/products"), label: s("Back to plans") } : void 0 }),
    n !== null && /* @__PURE__ */ e.jsxs(W, { children: [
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
        /* @__PURE__ */ e.jsx(S, { id: "name", label: s("Name"), error: x.name, children: /* @__PURE__ */ e.jsx(a.Input, { id: "name", required: !0, maxLength: 100, value: d.name, "aria-invalid": x.name !== void 0, onChange: (m) => o.setData("name", m.target.value) }) }),
        /* @__PURE__ */ e.jsx(S, { id: "description", label: s("Description"), error: x.description, children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: d.description, "aria-invalid": x.description !== void 0, onChange: (m) => o.setData("description", m.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((m) => /* @__PURE__ */ e.jsx(
          S,
          {
            id: m,
            label: m === "monthly" ? s("Price a month (:currency)", { currency: t.currency }) : s("Price a year (:currency)", { currency: t.currency }),
            error: x[m],
            help: s("Empty: not offered. 0: free."),
            children: /* @__PURE__ */ e.jsx(a.Input, { id: m, type: "number", min: 0, step: 1, inputMode: "numeric", value: d[m], "aria-invalid": x[m] !== void 0, onChange: (u) => o.setData(m, u.target.value) })
          },
          m
        )) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(a.Switch, { id: "active", checked: d.active, onCheckedChange: (m) => o.setData("active", m) }),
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
      /* @__PURE__ */ e.jsx(a.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: m, label: u, feature: c, everyone: h }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(a.Label, { htmlFor: `include-${m}`, children: u }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(a.Select, { value: d.includes[m]?.to, onValueChange: (w) => j(m, { to: w }), children: [
            /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `include-${m}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(a.SelectItem, { value: "default", children: s("Same as everyone (:default)", { default: c ? M(h === 1) : A(h) }) }),
              c ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "on", children: s("On") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "off", children: s("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "number", children: s("A number") }),
                /* @__PURE__ */ e.jsx(a.SelectItem, { value: "unlimited", children: s("Unlimited") })
              ] })
            ] })
          ] }),
          d.includes[m]?.to === "number" && /* @__PURE__ */ e.jsx(
            a.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": s("How many :things", { things: u }),
              value: d.includes[m]?.value ?? "",
              "aria-invalid": x[`includes.${m}.value`] !== void 0,
              onChange: (w) => j(m, { value: w.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(D, { message: x[`includes.${m}.to`] ?? x[`includes.${m}.value`] })
      ] }, m)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(D, { message: x.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: o.processing, children: s("Save") }) })
    ] })
  ] });
}
const de = (n, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(n);
function Cs({ monthly: n, yearly: t, currency: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n !== null && /* @__PURE__ */ e.jsx("div", { children: s(":price a month", { price: de(n, i) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: s(":price a year", { price: de(t, i) }) }),
    n === null && t === null && s("No price")
  ] });
}
function Ns({ products: n, may: t }) {
  a.useBreadcrumbs([{ label: s("Plans") }]);
  const [i, l] = N.useState(null), [r, o] = N.useState(!1), d = (p, j) => {
    const m = n.map((u) => u.id);
    m.splice(j, 0, ...m.splice(p, 1)), f.router.put(y("saas/products/order"), { ids: m }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, x = /* @__PURE__ */ e.jsx(a.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: y("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(U, {}),
    s("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Plans") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Plans"), description: s("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? x : void 0 }),
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx($, { list: { rows: n, total: n.length, page: 1, pages: 1, previous: null, next: null }, empty: s("No plans yet."), columns: [
      {
        label: s("Plan"),
        cell: (p) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(f.Link, { href: y(`saas/products/${p.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: p.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: p.name }),
          !p.active && /* @__PURE__ */ e.jsx(a.Badge, { variant: "secondary", className: "saas:ml-2", children: s("No longer sold") }),
          p.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: p.description })
        ] })
      },
      { label: s("Price"), cell: (p) => /* @__PURE__ */ e.jsx(Cs, { ...p }) },
      { label: s("Includes"), cell: (p) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: Q(p.includes) }) },
      { label: s("Customers"), cell: (p) => p.customers },
      ...t.update || t.delete ? [{
        label: s("Order and delete"),
        action: !0,
        cell: (p) => {
          const j = n.indexOf(p);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !p.used && /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": s("Delete :name", { name: p.name }), onClick: () => l(p), children: /* @__PURE__ */ e.jsx(He, {}) }),
            t.update && n.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: r || j === 0, "aria-label": s("Move :name up", { name: p.name }), onClick: () => d(j, j - 1), children: /* @__PURE__ */ e.jsx(Ze, {}) }),
              /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: r || j === n.length - 1, "aria-label": s("Move :name down", { name: p.name }), onClick: () => d(j, j + 1), children: /* @__PURE__ */ e.jsx(Ke, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    i && /* @__PURE__ */ e.jsx(
      T,
      {
        title: s("Delete :name?", { name: i.name }),
        action: s("Delete"),
        destructive: !0,
        onClose: () => l(null),
        send: (p) => f.router.delete(y(`saas/products/${i.id}`), p),
        children: s("Nobody ever had this plan. It can't be brought back.")
      }
    )
  ] });
}
function Ss({ usage: n }) {
  return a.useBreadcrumbs([{ label: s("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Usage") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: s("Usage"), description: s("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: n.map(({ key: t, ...i }) => /* @__PURE__ */ e.jsx(ks, { ...i }, t)) }),
    n.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: i, waiting: l }) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(a.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(a.CardDescription, { children: s("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx($, { list: l, empty: null, columns: [
        { label: s("Name"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: r.title }) },
        { label: s("What you can do"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: r.why }) }
      ] })
    ] }, t))
  ] });
}
function ks({ label: n, limit: t, total: i, inUse: l }) {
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
function Ds({ query: n, entities: t, workspaces: i }) {
  a.useBreadcrumbs([{ label: s("Workspaces") }]);
  const l = (r) => {
    const o = { ...n, ...r };
    f.router.get(y("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: s("Workspaces") }),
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
    /* @__PURE__ */ e.jsx(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx($, { list: i, empty: n.search || n.state ? s("No workspace matches this.") : s("No workspaces yet. Customers make them."), columns: [
      { label: s("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(f.Link, { href: y(`saas/workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: s("Owner"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        r.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.owner.email !== r.owner.name && r.owner.email })
      ] }) },
      { label: s("People"), cell: (r) => r.people },
      ...t.map((r) => ({ label: r.label, cell: (o) => E(o.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: s("State"), cell: (r) => /* @__PURE__ */ e.jsx(B, { ...r }) }
    ] }) })
  ] });
}
function Ts({ workspace: n, people: t, entities: i, may: l, self: r }) {
  a.useBreadcrumbs([{ label: s("Workspaces"), href: y("saas/workspaces") }, { label: n.name }]);
  const [o, d] = N.useState(null), [x, p] = N.useState(!1), j = y(`saas/workspaces/${n.id}`), m = l.switch && !r;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: n.name,
        back: { href: y("saas/workspaces"), label: s("Back to workspaces") },
        menu: [
          ...m ? [{
            label: n.staff ? s("Switch on again") : s("Switch off"),
            icon: /* @__PURE__ */ e.jsx(ke, {}),
            destructive: !n.staff,
            onSelect: () => d({ url: `${j}/switch`, name: n.name, on: n.staff, whole: !0 })
          }] : [],
          ...l.transfer ? [{ label: s("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(Xe, {}), onSelect: () => p(!0) }] : [],
          ...l.log ? [{ label: s("What staff changed"), href: y(`activity?type=workspace&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Te, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(B, { ...n })
      }
    ),
    r && l.switch && /* @__PURE__ */ e.jsx(W, { children: s("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Owner") }) }),
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "saas:text-sm", children: [
        l.customers ? /* @__PURE__ */ e.jsx(f.Link, { href: y(`saas/customers/${n.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: n.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n.owner.name }),
        n.owner.email !== n.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: n.owner.email })
      ] })
    ] }),
    i.map((u) => /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: u.label }) }),
      /* @__PURE__ */ e.jsx($, { list: u, empty: s("Nothing here yet."), columns: [
        { label: s("Name"), cell: (c) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.title }) },
        { label: s("State"), cell: (c) => /* @__PURE__ */ e.jsx(B, { ...c }) },
        ...m ? [{
          label: s("Actions"),
          action: !0,
          cell: (c) => /* @__PURE__ */ e.jsx(
            a.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": c.staff ? s("Switch :name on again", { name: c.title }) : s("Switch :name off", { name: c.title }),
              onClick: () => d({ url: `${j}/${u.key}/${c.id}/switch`, name: c.title, on: c.staff, whole: !1 }),
              children: c.staff ? s("Switch on again") : s("Switch off")
            }
          )
        }] : []
      ] })
    ] }, u.key)),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(a.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: s("Other people") }) }),
      /* @__PURE__ */ e.jsx($, { list: t, empty: s("Only the owner is in this workspace."), columns: [
        { label: s("Person"), cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.name }),
          u.email !== u.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: u.email })
        ] }) },
        { label: s("Role"), cell: (u) => u.invited ? s(":role, invited", { role: H(u.role) }) : H(u.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx($s, { switching: o, onClose: () => d(null) }),
    x && /* @__PURE__ */ e.jsx(Hs, { workspace: n, url: `${j}/transfer`, labels: Object.fromEntries(i.map((u) => [u.key, u.label])), onClose: () => p(!1) })
  ] });
}
function $s({ switching: { url: n, name: t, on: i, whole: l }, onClose: r }) {
  const o = f.useForm({ on: i, reason: "" }), d = (x) => {
    x.preventDefault(), o.post(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (x) => x || r(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: i ? s("Switch :name on again?", { name: t }) : s("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s(i ? "It is in use again as soon as the owner has room for it." : l ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !i && " ",
        !i && s("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(R, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(D, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: r, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", variant: i ? "default" : "destructive", disabled: o.processing, children: s(i ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Hs({ workspace: n, url: t, labels: i, onClose: l }) {
  const r = f.useForm({ email: "", reason: "" }), o = r.errors, d = Y(`${t}/impact`, { email: r.data.email }, r.errors), x = Object.entries(d ?? {}), p = (j) => {
    j.preventDefault(), r.transform((m) => ({ ...m, confirmed: d })), r.post(t, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(a.Dialog, { open: !0, onOpenChange: (j) => j || l(), children: /* @__PURE__ */ e.jsxs(a.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(a.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(a.DialogTitle, { children: s("Transfer :name", { name: n.name }) }),
      /* @__PURE__ */ e.jsxs(a.DialogDescription, { children: [
        s("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: n.owner.name }),
        " ",
        s("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: p, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "email", label: s("Email address of the new owner"), error: o.email, help: s("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(a.Input, { id: "email", type: "email", required: !0, value: r.data.email, "aria-invalid": o.email !== void 0, onChange: (j) => r.setData("email", j.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx(W, { children: s("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([j, m]) => `${i[j] ?? s("Workspaces")}: ${m}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(R, { value: r.data.reason, onChange: (j) => r.setData("reason", j), error: o.reason }),
      /* @__PURE__ */ e.jsx(D, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(a.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "outline", onClick: l, children: s("Cancel") }),
        /* @__PURE__ */ e.jsx(a.Button, { type: "submit", disabled: r.processing || d === null, children: s("Transfer") })
      ] })
    ] })
  ] }) });
}
Le({
  pages: {
    "Saas/Customers/Index": ls,
    "Saas/Customers/Show": ds,
    "Saas/Products/Index": Ns,
    "Saas/Products/Edit": ws,
    "Saas/Workspaces/Index": Ds,
    "Saas/Workspaces/Show": Ts,
    "Saas/Access": rs,
    // Customers
    "Saas/Home": us,
    "Saas/MyWorkspaces/Index": ps,
    "Saas/MyWorkspaces/Show": vs,
    "Saas/Usage": Ss,
    "Saas/Invitation": xs
  }
});
