function me() {
  const n = globalThis.Sunrice;
  if (!n)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return n;
}
function sa(n) {
  const t = me();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, i] of Object.entries(n.pages ?? {}))
    t.registerPage(r, i);
  for (const [r, i] of Object.entries(n.lazyPages ?? {}))
    t.registerPageLoader(r, i);
}
function a(n, t = {}) {
  return me().t(n, t);
}
function y(n = "") {
  return me().adminUrl(n);
}
const Ce = globalThis.Sunrice;
if (!Ce) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = Ce.modules["react/jsx-runtime"], Ne = globalThis.Sunrice;
if (!Ne) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const s = Ne.modules["@imajiner/admin-sdk/ui"], ke = globalThis.Sunrice;
if (!ke) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const g = ke.modules["@inertiajs/react"], Se = globalThis.Sunrice;
if (!Se) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const S = Se.modules.react, na = (n) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n) ? n : (n.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ta(n, t, r = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: na(n),
    size: 24,
    node: t,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const ra = (n) => {
  let t = "", r = !1;
  for (const i of n) {
    if (i === "-" || i === "_" || i <= " ") {
      r = t.length > 0;
      continue;
    }
    t.length === 0 ? t += i.toLowerCase() : t += r ? i.toUpperCase() : i, r = !1;
  }
  return t;
}, ia = (n) => {
  const t = ra(n);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, oe = (...n) => {
  const t = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const i of r.split(/\s+/))
        i && t.add(i);
  return [...t].join(" ");
}, _ = {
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
function ie(n) {
  return n != null;
}
function la(n, t = {}) {
  const r = t.attributeNames ?? {}, i = (m) => r[m] ?? m, o = n.size ?? n.width ?? _.width, l = n.size ?? n.height ?? _.height, c = n.aliases?.filter((m) => typeof m == "string" && m.trim() !== "").map((m) => `lucide-${m}`) ?? [], x = [...n.name ? [`lucide-${n.name}`] : [], ...c], d = t.className?.split(" ").filter(Boolean) ?? [], p = t.includeDefaultClasses === !1 ? oe(...d) : oe("lucide", ...x, ...d);
  let h = t.strokeWidth ?? _["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const m = Number(h) * Number(n.size ?? n.width ?? _.width) / Number(t.size ?? t.width ?? _.width);
    Number.isFinite(m) && (h = m);
  }
  return [
    "svg",
    {
      ...Object.entries(_).reduce((m, [u, j]) => (m[i(u)] = j, m), {}),
      ..."color" in t && t.color && {
        [i("stroke")]: t.color
      },
      ..."size" in t && ie(t.size) && {
        [i("width")]: t.size,
        [i("height")]: t.size
      },
      ..."width" in t && ie(t.width) && {
        [i("width")]: t.width
      },
      ..."height" in t && ie(t.height) && {
        [i("height")]: t.height
      },
      [i("stroke-width")]: h,
      ...p && {
        [i("class")]: p
      },
      [i("viewBox")]: `0 0 ${o} ${l}`,
      ...t.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    n.node.map((m) => {
      const [u, j, v] = m, b = t.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...j } : j;
      return v ? [u, b, v] : [u, b];
    })
  ];
}
function oa(n, t = {}) {
  return la(n, {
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
const ca = (n) => {
  if (n == null || typeof n != "object")
    return !1;
  for (const t in n)
    if (Object.prototype.hasOwnProperty.call(n, t) && (t.startsWith("aria-") || t === "role" || t === "title") && n[t] != null)
      return !0;
  return !1;
}, da = S.createContext({}), ha = () => S.useContext(da), ua = S.forwardRef(
  ({
    color: n,
    size: t,
    width: r,
    height: i,
    strokeWidth: o,
    absoluteStrokeWidth: l,
    nonScalingStroke: c,
    className: x = "",
    children: d,
    iconNode: p = [],
    icon: h = {
      node: p,
      aliases: [],
      size: 24
    },
    ...f
  }, m) => {
    const {
      size: u = 24,
      strokeWidth: j = 2,
      absoluteStrokeWidth: v = !1,
      nonScalingStroke: b = !1,
      color: D = "currentColor",
      className: $ = ""
    } = ha() ?? {}, F = ca(f), [w, N, O = []] = oa(h, {
      color: n ?? D,
      width: r ?? t ?? u,
      height: i ?? t ?? u,
      strokeWidth: o ?? j,
      absoluteStrokeWidth: l ?? v,
      nonScalingStroke: c ?? b,
      className: oe($, x),
      hasA11yProp: F,
      attributes: f
    });
    return S.createElement(
      w,
      {
        ref: m,
        ...N
      },
      [
        ...O.map(([L, aa]) => S.createElement(L, aa)),
        ...Array.isArray(d) ? d : [d]
      ]
    );
  }
);
function B(n, t = [], r = []) {
  const i = typeof n == "string" ? ta(n, t, r) : n, o = S.forwardRef(
    ({ className: l, ...c }, x) => S.createElement(ua, {
      ref: x,
      icon: i,
      className: l,
      ...c
    })
  );
  return i.name && (o.displayName = ia(i.name)), o;
}
const Te = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
Te.node;
const ma = B(Te), De = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
De.node;
const xa = B(De), Ie = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Ie.node;
const pa = B(Ie), $e = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
$e.node;
const fa = B($e), Pe = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Pe.node;
const ja = B(Pe), Be = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Be.node;
const He = B(Be), Fe = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
Fe.node;
const ga = B(Fe), We = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
We.node;
const va = B(We), Ae = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Ae.node;
const ba = B(Ae), Oe = {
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
Oe.node;
const ya = B(Oe), Le = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Le.node;
const te = B(Le), Me = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Me.node;
const ze = B(Me), Ee = {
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
Ee.node;
const wa = B(Ee), Re = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Re.node;
const Ye = B(Re), _e = {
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
_e.node;
const Ve = B(_e), Ue = {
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
Ue.node;
const Ca = B(Ue), Ke = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
Ke.node;
const Na = B(Ke);
function C({ id: n, label: t, help: r, error: i, children: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, children: t }),
    o,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(P, { message: i })
  ] });
}
function P({ message: n }) {
  return n ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: n }) : null;
}
function K({ id: n, label: t, help: r, checked: i, onChange: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(s.Switch, { id: n, checked: i, onCheckedChange: o }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function z({ value: n, onChange: t, error: r }) {
  return /* @__PURE__ */ e.jsx(C, { id: "reason", label: a("Reason"), error: r, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "reason", rows: 2, maxLength: 250, value: n, "aria-invalid": r !== void 0, onChange: (i) => t(i.target.value) }) });
}
function I({ children: n }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Ca, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: n })
  ] });
}
function Ge(n, t, r) {
  const i = JSON.stringify(t), [o, l] = S.useState(null);
  return S.useEffect(() => {
    const c = new AbortController(), x = window.setTimeout(async () => {
      try {
        const d = document.cookie.split("; ").find((h) => h.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", p = await fetch(n, {
          method: "POST",
          body: i,
          signal: c.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(d) }
        });
        l({ body: i, errors: r, said: p.ok ? { ...await p.json() } : {} });
      } catch {
        c.signal.aborted || l({ body: i, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), c.abort();
    };
  }, [n, i, r]), o?.body === i && o.errors === r ? o.said : null;
}
function G(n, t, r) {
  return Ge(n, t, r);
}
function xe({ impact: n, labels: t }) {
  const r = Object.entries(n ?? {});
  return r.length > 0 ? /* @__PURE__ */ e.jsx(I, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: r.map(([i, o]) => `${t[i] ?? i}: ${o}`).join(", ") }) }) : n === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function W(n) {
  return /^\d+$/.test(n.trim()) ? Number(n) : null;
}
function k(n) {
  const [t = 0, r = 1, i = 1] = n.split("-").map(Number);
  return new Date(t, r - 1, i).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const ka = ({ limits: n, features: t, customers: r }) => ({
  limits: Object.fromEntries(n.map(({ key: i, value: o }) => [i, { to: o === null ? "unlimited" : "number", value: o === null ? "" : String(o) }])),
  open: Object.fromEntries(n.filter(({ open: i }) => i !== null).map(({ key: i, open: o }) => [i, o === !0])),
  features: Object.fromEntries(t.map(({ key: i, state: o }) => [i, o])),
  customers: r,
  reason: ""
}), Sa = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Ta(n) {
  return /* @__PURE__ */ e.jsx(Da, { ...n }, n.version);
}
function Da(n) {
  const { version: t, limits: r, features: i, settingsNav: o } = n;
  s.useBreadcrumbs([{ label: a("Settings"), href: y("settings") }, { label: a("Access") }]);
  const l = g.useForm(ka(n)), c = l.errors, x = {
    version: t,
    limits: Object.fromEntries(Object.entries(l.data.limits).map(([m, { to: u, value: j }]) => [m, { to: u, value: W(j) }])),
    open: l.data.open,
    features: l.data.features,
    customers: l.data.customers
  }, d = G(y("saas/access/impact"), x, l.errors), p = () => {
    l.transform((m) => ({ ...x, reason: m.reason, confirmed: d })), l.put(y("settings/access"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(l.isDirty, p);
  const h = (m, u) => l.setData("limits", { ...l.data.limits, [m]: { to: "number", value: "", ...l.data.limits[m], ...u } }), f = (m) => d?.[m] ?? 0;
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: o, current: "access", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
      m.preventDefault(), p();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: m, label: u, open: j }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `limit-${m}`, children: u }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(s.Select, { value: l.data.limits[m]?.to, onValueChange: (v) => h(m, { to: v }), children: [
                /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `limit-${m}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              l.data.limits[m]?.to === "number" && /* @__PURE__ */ e.jsx(
                s.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": a("How many :things", { things: u }),
                  value: l.data.limits[m]?.value ?? "",
                  "aria-invalid": c[`limits.${m}.value`] !== void 0,
                  onChange: (v) => h(m, { value: v.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: c[`limits.${m}.to`] ?? c[`limits.${m}.value`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(I, { children: f(m) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: f(m) }) }),
          j !== null && /* @__PURE__ */ e.jsx(
            K,
            {
              id: `open-${m}`,
              label: a("New ones can be added"),
              help: a("Off closes this for everyone. What is there already stays in use."),
              checked: l.data.open[m] === !0,
              onChange: (v) => l.setData("open", { ...l.data.open, [m]: v })
            }
          )
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:grid saas:gap-5", children: Sa().map(({ key: m, label: u, help: j }) => /* @__PURE__ */ e.jsx(
          K,
          {
            id: `customers-${m}`,
            label: u,
            help: j,
            checked: l.data.customers[m] === !0,
            onChange: (v) => l.setData("customers", { ...l.data.customers, [m]: v })
          },
          m
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: m, label: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `feature-${m}`, children: u }),
            /* @__PURE__ */ e.jsxs(s.Select, { value: l.data.features[m], onValueChange: (j) => l.setData("features", { ...l.data.features, [m]: j }), children: [
              /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `feature-${m}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: c[`features.${m}`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(I, { children: f(m) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: f(m) }) })
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: l.data.reason, onChange: (m) => l.setData("reason", m), error: c.reason }),
        /* @__PURE__ */ e.jsx(P, { message: c.confirmed ?? c.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing || d === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function Ia(n) {
  return /* @__PURE__ */ e.jsx($a, { ...n }, n.version);
}
function $a({ version: n, values: t, plans: r, open: i, waiting: o, held: l, settingsNav: c }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: y("settings") }, { label: a("Billing") }]);
  const x = g.useForm({ ...t, numberDigits: String(t.numberDigits), daysToPay: String(t.daysToPay), reason: "" }), { data: d } = x, p = x.errors, h = { numberFormat: d.numberFormat, numberDigits: W(d.numberDigits), numberYearly: d.numberYearly }, f = Ge(y("saas/billing/number"), h, x.errors), m = () => {
    x.transform((j) => ({ ...j, version: n, taxRate: j.taxRate.trim().replace(",", "."), numberDigits: W(j.numberDigits), daysToPay: W(j.daysToPay) })), x.put(y("settings/billing"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(x.isDirty, m);
  const u = (j) => ({
    id: j,
    value: d[j],
    "aria-invalid": p[j] !== void 0,
    onChange: (v) => x.setData(j, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: c, current: "billing", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (j) => {
      j.preventDefault(), m();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          K,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: d.billing,
            onChange: (j) => x.setData("billing", j)
          }
        ),
        /* @__PURE__ */ e.jsx(P, { message: p.billing }),
        !r && /* @__PURE__ */ e.jsx(I, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        t.billing && !d.billing && i > 0 && /* @__PURE__ */ e.jsx(I, { children: i === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: i }) }),
        t.billing && !d.billing && l > 0 && /* @__PURE__ */ e.jsx(I, { children: l === 1 ? a("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : a(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: l }) }),
        /* @__PURE__ */ e.jsx(C, { id: "daysToPay", label: a("Days to pay"), help: a("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: p.daysToPay, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...u("daysToPay") }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              K,
              {
                id: "bankTransfer",
                label: a("Bank transfer"),
                help: a("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: d.bankTransfer,
                onChange: (j) => x.setData("bankTransfer", j)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: p.bankTransfer }),
            t.bankTransfer && !d.bankTransfer && o > 0 && /* @__PURE__ */ e.jsx(I, { children: o === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: o }) })
          ] }),
          /* @__PURE__ */ e.jsx(C, { id: "bankName", label: a("Bank"), error: p.bankName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...u("bankName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankNumber", label: a("Account number"), error: p.bankNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...u("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankHolder", label: a("Account holder"), error: p.bankHolder, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...u("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: p.bankInstructions, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, ...u("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "proofEmail", label: a("Mail for each new proof to (optional)"), help: a("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: p.proofEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...u("proofEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "sellerName", label: a("Name"), error: p.sellerName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...u("sellerName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerTaxNumber", label: a("Tax number"), error: p.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, ...u("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerAddress", label: a("Address"), error: p.sellerAddress, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 3, maxLength: 500, ...u("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: p.sellerEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...u("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: p.taxRate, children: /* @__PURE__ */ e.jsx(s.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...u("taxRate") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: d.taxIncluded ? "included" : "added", onValueChange: (j) => x.setData("taxIncluded", j === "included"), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "taxIncluded", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "added", children: a("Is without tax: it is added") }),
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "included", children: a("Has the tax in it") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice number") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("The counter goes on when you change the format.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs(C, { id: "numberFormat", label: a("Format"), error: p.numberFormat ?? f?.problem, children: [
            /* @__PURE__ */ e.jsx(s.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...u("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: f?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([j, v]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: j }),
            /* @__PURE__ */ e.jsx("dd", { children: v })
          ] }, j)) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: p.numberDigits, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...u("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: d.numberYearly ? "yearly" : "never", onValueChange: (j) => x.setData("numberYearly", j === "yearly"), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: d.reason, onChange: (j) => x.setData("reason", j), error: p.reason }),
        /* @__PURE__ */ e.jsx(P, { message: p.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: x.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function A({ list: n, columns: t, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Table, { children: [
      /* @__PURE__ */ e.jsx(s.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(s.TableRow, { children: t.map((i) => /* @__PURE__ */ e.jsx(s.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(s.TableBody, { className: "saas:max-lg:block", children: [
        n.rows.map((i) => /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: t.map((o, l) => {
          const c = l > 0 && !o.action;
          return /* @__PURE__ */ e.jsxs(s.TableCell, { className: c ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${o.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            c && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: o.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: o.cell(i) })
          ] }, o.label);
        }) }, i.id)),
        n.rows.length === 0 && /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(s.TableCell, { colSpan: t.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: r }) })
      ] })
    ] }),
    n.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: n.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: n.page, pages: n.pages }) }),
        /* @__PURE__ */ e.jsx(je, { href: n.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(ja, {}) }),
        /* @__PURE__ */ e.jsx(je, { href: n.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(He, {}) })
      ] })
    ] })
  ] });
}
function je({ href: n, label: t, children: r }) {
  return n === null ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: r }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: n, preserveScroll: !0, "aria-label": t, children: r }) });
}
function E({ active: n, state: t }) {
  return /* @__PURE__ */ e.jsx(s.Badge, { variant: n ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function ce(n) {
  return n.length === 0 ? a("The same as everyone") : n.map(({ label: t, feature: r, value: i }) => `${t}: ${r ? Y(i === 1) : R(i)}`).join(", ");
}
const T = (n, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(n), R = (n) => n === null ? a("Unlimited") : String(n), Y = (n) => a(n ? "On" : "Off");
function X({ total: n, inUse: t }) {
  return n === t ? String(n) : a(":used of :total in use", { used: t, total: n });
}
function M(n) {
  switch (n) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function Pa({ query: n, holds: t, entities: r, customers: i }) {
  s.useBreadcrumbs([{ label: a("Customers") }]);
  const o = (l) => {
    const c = { ...n, ...l };
    g.router.get(y("saas/customers"), { ...c.search && { search: c.search }, ...c.show && { show: c.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => o({ search: l }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.show ?? "all", onValueChange: (l) => o({ show: l === "own" || l === "held" ? l : null }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("Who to show"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("With limits set by staff") }),
          (t || n.show === "held") && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "held", children: a("Paid plan is over, but stays") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: i, empty: n.search || n.show ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/customers/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }),
          l.email !== l.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.email })
        ] })
      },
      { label: a("Plan"), cell: (l) => l.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (l) => l.workspaces },
      ...r.map((l) => ({ label: l.label, cell: (c) => X(c.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (l) => l.own ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: l.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
function Q({ status: n }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("No longer valid") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("To be paid") });
  }
}
function pe({ status: n, mine: t = !1 }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Approved") });
    case "review":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a(t ? "We look at it" : "To review") });
    case "refunded":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Paid back") });
    case "failed":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Rejected or replaced") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("No proof yet") });
  }
}
function Xe({ list: n, mine: t, link: r }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: n.map((i) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      r ? /* @__PURE__ */ e.jsx(g.Link, { href: r(i.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: T(i.amount, i.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: T(i.amount, i.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        k(i.day)
      ] }),
      i.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a("Paid back: :amount", { amount: T(i.refunded, i.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(pe, { status: i.status, mine: t })
  ] }, i.id)) });
}
function ae({ facts: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: n.map(([t, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, t)) });
}
const q = ({ plan: n, interval: t }) => t === "year" ? a(":plan, for a year", { plan: n }) : a(":plan, for a month", { plan: n });
function re({ href: n, number: t }) {
  return /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: n, target: "_blank", rel: "noopener", "aria-label": a("Open :number to read or print", { number: t }), children: /* @__PURE__ */ e.jsx(wa, {}) }) });
}
function qe(n) {
  return [
    { label: a("What it is for"), cell: q },
    { label: a("Total"), cell: (t) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: T(t.total, t.currency) }) },
    { label: a("Date"), cell: (t) => k(t.issued) },
    { label: a("State"), cell: (t) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(Q, { status: t.status }),
      t.status === "open" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("By :day", { day: k(t.due) }) })
    ] }) },
    { label: a("Print"), action: !0, cell: (t) => /* @__PURE__ */ e.jsx(re, { href: n(t), number: t.number }) }
  ];
}
const fe = (n) => a(n === "year" ? "By the year" : "By the month");
function ee(n) {
  switch (n) {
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
function V({ label: n, value: t, action: r, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: t }),
      i && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    r
  ] });
}
function J({ shown: n, name: t, label: r = a("Change"), onClick: i }) {
  return n ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", "aria-label": t, onClick: i, children: r }) : null;
}
function de({ own: n, said: t }) {
  const r = { said: t, until: n.until ? k(n.until) : "", by: n.by ?? a("the system"), on: n.on ? k(n.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: n.until ? a("Set to :said until :until, by :by on :on.", r) : a("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: n.reason }) })
  ] });
}
function Ba({ plan: n, off: t, products: r, grace: i, may: o, self: l, onChange: c, onGrace: x }) {
  const d = (m) => o[m] && !l && !t, p = he(n), h = o.plan && !r.some((m) => m.active), f = ee(n?.status ?? "");
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Plan") }),
      /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      t && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: a("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        V,
        {
          label: a("Plan"),
          value: n ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            n.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              fe(n.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(J, { shown: d("plan") && !h, name: Je(n), label: he(n) ? void 0 : a("Give a plan"), onClick: () => c("plan") }),
          children: h ? a("There is no plan to give yet. Make one on the Plans page.") : !p && a("They have what everyone has.")
        }
      ),
      n && /* @__PURE__ */ e.jsx(V, { label: a("Status"), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: f.variant, children: f.label }), action: /* @__PURE__ */ e.jsx(J, { shown: d("status"), name: Z(a("Status")), onClick: () => c("status") }), children: n.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      n && p && /* @__PURE__ */ e.jsxs(
        V,
        {
          label: n.status === "grace" ? a("End of grace") : a("End date"),
          value: ue(n) === null ? a("No end date") : k(ue(n) ?? ""),
          action: /* @__PURE__ */ e.jsx(J, { shown: d("dates"), name: Z(a("End date")), onClick: () => c("dates") }),
          children: [
            n.status === "grace" && n.end && `${a("The period ended on :day.", { day: k(n.end) })} `,
            n.cancelled && `${a("Cancelled by the customer.")} `,
            Ha(n)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(V, { label: a("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(J, { shown: o.grace && !l, name: Z(a("Days of grace")), onClick: x }), children: i.own ? /* @__PURE__ */ e.jsx(de, { own: i.own, said: String(i.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const Z = (n) => a("Change :name", { name: n }), he = (n) => n !== null && n.status !== "ended", Je = (n) => he(n) ? Z(a("Plan")) : a("Give a plan");
function Ha({ then: n, chosen: t }) {
  switch (n) {
    case "same":
      return a("Then the next period begins by itself, since it costs nothing.");
    case "paid":
      return a("The next period is paid already, and begins then.");
    case "held":
      return a("It stays after that day: billing is off, so nobody can pay for the next period. When billing is on again, the days of grace begin.");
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
const ue = (n) => n?.status === "grace" ? n.graceEnd : n?.end ?? null;
function Fa({ what: n, customer: t, plan: r, version: i, products: o, suggested: l, labels: c, onClose: x }) {
  const d = o.filter((N) => N.active), p = d.find((N) => N.id === r?.next) ?? d[0], h = y(`saas/customers/${t.id}/plan/${n}`), f = g.useForm({
    product: p?.id ?? 0,
    interval: p?.intervals.find((N) => N === r?.interval) ?? p?.intervals[0] ?? "",
    forever: !1,
    to: r?.status === "active" ? "ended" : "active",
    until: n === "dates" && ue(r) || l,
    reason: ""
  }), { data: m } = f, u = f.errors, j = n === "plan" ? { product: m.product, interval: m.interval, forever: m.forever } : n === "status" ? { to: m.to } : { until: m.until }, v = G(`${h}/impact`, j, f.errors), b = d.find((N) => N.id === m.product), D = o.find((N) => N.id === r?.next), $ = n === "plan" ? a("Plan") : n === "status" ? a("Status") : r?.status === "grace" ? a("End of grace") : a("End date"), F = (N) => {
    const O = d.find((L) => L.id === N)?.intervals ?? [];
    f.setData((L) => ({ ...L, product: N, interval: O.includes(L.interval) ? L.interval : O[0] ?? "" }));
  }, w = (N) => {
    N.preventDefault(), f.transform(({ reason: O }) => ({ ...j, version: i, reason: O, confirmed: v })), f.post(h, { preserveScroll: !0, onSuccess: x });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (N) => N || x(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n === "plan" ? Je(r) : Z($) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: r ? a("For :customer. Now: :state.", { customer: t.name, state: `${r.name} (${ee(r.status).label})` }) : a("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: w, className: "saas:grid saas:gap-4", children: [
      n === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: u.product, help: b && a("Includes: :things. The rest is the same as for everyone.", { things: ce(b.includes) }), children: /* @__PURE__ */ e.jsx(U, { id: "product", value: String(m.product), onChange: (N) => F(Number(N)), options: d.map((N) => [String(N.id), N.name]) }) }),
        /* @__PURE__ */ e.jsxs(C, { id: "interval", label: a("Period"), error: u.interval, help: m.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !m.forever && /* @__PURE__ */ e.jsx(U, { id: "interval", value: m.interval, onChange: (N) => f.setData("interval", N), options: (b?.intervals ?? []).map((N) => [N, fe(N)]) }),
          /* @__PURE__ */ e.jsx(ge, { checked: m.forever, onChange: (N) => f.setData("forever", N) })
        ] })
      ] }),
      n === "status" && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "to",
          label: a("Set to"),
          error: u.to,
          help: m.to === "ended" ? a("They have what everyone has from now on.") : D && a("A new period begins, with what :plan includes now: :things.", { plan: D.name, things: ce(D.includes) }),
          children: /* @__PURE__ */ e.jsx(U, { id: "to", value: m.to, onChange: (N) => f.setData("to", N), options: [
            ...r?.status === "active" ? [] : [["active", ee("active").label]],
            ...r?.status === "ended" ? [] : [["ended", ee("ended").label]]
          ] })
        }
      ),
      n === "dates" && /* @__PURE__ */ e.jsxs(C, { id: "until", label: a("Last day"), error: u.until, children: [
        m.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: m.until, invalid: u.until !== void 0, onChange: (N) => f.setData("until", N ?? l) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(ge, { checked: m.until === null, onChange: (N) => f.setData("until", N ? null : r.end ?? l) })
      ] }),
      /* @__PURE__ */ e.jsx(xe, { impact: v, labels: c }),
      /* @__PURE__ */ e.jsx(z, { value: m.reason, onChange: (N) => f.setData("reason", N), error: u.reason }),
      /* @__PURE__ */ e.jsx(P, { message: u.confirmed ?? (n === "status" ? void 0 : u.to) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: x, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: f.processing || v === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function U({ id: n, value: t, options: r, empty: i, onChange: o }) {
  return /* @__PURE__ */ e.jsxs(s.Select, { value: t, onValueChange: o, children: [
    /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: n, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, { placeholder: i }) }),
    /* @__PURE__ */ e.jsx(s.SelectContent, { children: r.map(([l, c]) => /* @__PURE__ */ e.jsx(s.SelectItem, { value: l, children: c }, l)) })
  ] });
}
function ge({ checked: n, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: n, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Wa({ mayMake: n, ...t }) {
  const { invoices: r, customer: i, plan: o } = t, [l, c] = S.useState(!1), x = t.products.filter((d) => (d.active || d.id === o?.next && o.status !== "ended") && d.prices.some((p) => p !== null && p > 0));
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoices") }) }),
    r && /* @__PURE__ */ e.jsx(s.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: r.map((d) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/invoices/${d.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: d.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          q(d),
          " · ",
          T(d.total, d.currency),
          " · ",
          k(d.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Q, { status: d.status })
    ] }, d.id)) }) }),
    (n && x.length > 0 || (r?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      n && x.length > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => c(!0), children: a("Make an invoice") }),
      r && r.length > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: `${y("saas/invoices")}?search=${encodeURIComponent(i.email)}`, children: a("See all of them") }) })
    ] }),
    l && /* @__PURE__ */ e.jsx(Aa, { ...t, sold: x, onClose: () => c(!1) })
  ] });
}
function Aa({ customer: n, plan: t, version: r, sold: i, onClose: o }) {
  const l = i.find((v) => v.id === t?.next) ?? i[0], c = (v) => v?.intervals.filter((b, D) => (v.prices[D] ?? 0) > 0) ?? [], x = (v, b) => ({ product: v?.id ?? 0, interval: c(v).find((D) => D === b) ?? c(v)[0] ?? "" }), d = g.useForm({ ...x(l, t?.nextInterval), reason: "" }), { data: p } = d, h = d.errors, f = i.find((v) => v.id === p.product), m = f?.prices[f.intervals.indexOf(p.interval)] ?? 0, u = t !== null && t.status !== "ended" && t.end !== null && t.next === p.product && t.nextInterval === p.interval, j = (v) => {
    v.preventDefault(), d.transform((b) => ({ ...b, version: r })), d.post(y(`saas/customers/${n.id}/invoices`), { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (v) => v || o(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Make an invoice") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: j, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: h.product, children: /* @__PURE__ */ e.jsx(
        U,
        {
          id: "product",
          value: String(p.product),
          options: i.map((v) => [String(v.id), v.name]),
          onChange: (v) => d.setData((b) => ({ ...b, ...x(i.find((D) => D.id === Number(v)), b.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "interval",
          label: a("Period"),
          error: h.interval,
          help: a(u ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(U, { id: "interval", value: p.interval, onChange: (v) => d.setData("interval", v), options: c(f).map((v) => [v, fe(v)]) })
        }
      ),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("Price: :price. Tax is counted as in Settings → Billing.", { price: T(m, f?.currency ?? "IDR") }) }),
      /* @__PURE__ */ e.jsx(z, { value: p.reason, onChange: (v) => d.setData("reason", v), error: h.reason ?? h.to }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: d.processing, children: a("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function Oa({ customer: n, plan: t, version: r, products: i, grace: o, limits: l, features: c, invoices: x, suggested: d, workspaces: p, may: h, self: f, plansOff: m }) {
  s.useBreadcrumbs([{ label: a("Customers"), href: y("saas/customers") }, { label: n.name }]);
  const [u, j] = S.useState(null), [v, b] = S.useState(null), D = Object.fromEntries(l.map((w) => [w.key, w.label])), $ = (w) => /* @__PURE__ */ e.jsx(J, { shown: h.override && !f, name: a("Change :name", { name: w.label }), onClick: () => j(w) }), F = { key: "grace_days", label: a("Days of grace"), ...o };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        description: n.email === n.name ? void 0 : n.email,
        back: { href: y("saas/customers"), label: a("Back to customers") },
        menu: h.log ? [{ label: a("What staff changed"), href: y(`activity?type=customer&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Ye, {}) }] : void 0
      }
    ),
    f && (h.override || h.plan || h.dates || h.status || h.grace) && /* @__PURE__ */ e.jsx(I, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Ba, { plan: t, off: m, products: i, grace: o, may: h, self: f, onChange: b, onGrace: () => j(F) }),
    (x !== null || h.invoice) && /* @__PURE__ */ e.jsx(Wa, { invoices: x, customer: n, plan: t, version: r, products: i, mayMake: h.invoice && !f }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map((w) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: w.label,
          action: $(w),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: R(w.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: X(w) })
            ] })
          ] }),
          children: w.own ? /* @__PURE__ */ e.jsx(de, { own: w.own, said: R(w.own.value) }) : ve(w.plan)
        },
        w.key
      )) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: c.map((w) => /* @__PURE__ */ e.jsxs(V, { label: w.label, action: $(w), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: w.on ? "success" : "secondary", children: Y(w.on) }), children: [
        w.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        w.own ? /* @__PURE__ */ e.jsx(de, { own: w.own, said: Y(w.own.value === 1) }) : !w.off && ve(w.plan)
      ] }, w.key)) })
    ] }),
    p && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(A, { list: p, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (w) => /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/workspaces/${w.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: w.name }) },
        { label: a("Their role"), cell: (w) => M(w.role) },
        { label: a("State"), cell: (w) => /* @__PURE__ */ e.jsx(E, { ...w }) }
      ] })
    ] }),
    u && /* @__PURE__ */ e.jsx(La, { customer: n, item: u, suggested: d, labels: D, onClose: () => j(null) }, u.key),
    v && /* @__PURE__ */ e.jsx(Fa, { what: v, customer: n, plan: t, version: r, products: i, suggested: d, labels: D, onClose: () => b(null) })
  ] });
}
const ve = (n) => n === null ? a("Same as everyone") : a("By their plan, :plan", { plan: n });
function La({ customer: n, item: t, suggested: r, labels: i, onClose: o }) {
  const l = "limit" in t ? t : null, c = "days" in t ? t : null, x = "on" in t ? t : null, d = l ? R(l.free) : c ? String(c.everyone) : Y(x?.free === !0), p = "plan" in t ? t.plan : null, h = y(`saas/customers/${n.id}/limits`), f = g.useForm({
    key: t.key,
    to: x ? x.on ? "off" : "on" : "number",
    value: String(l?.limit ?? c?.days ?? ""),
    until: c ? null : r,
    reason: ""
  }), m = f.errors, u = { key: f.data.key, to: f.data.to, value: W(f.data.value), until: f.data.until }, j = G(`${h}/impact`, u, f.errors), v = (b) => {
    b.preventDefault(), f.transform((D) => ({ ...D, ...u, confirmed: j })), f.post(h, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (b) => b || o(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: l ? a("For :customer. May have now: :limit. Has: :count.", { customer: n.name, limit: R(l.limit), count: X(l) }) : a("For :customer. Now: :state.", { customer: n.name, state: c ? c.days : Y(x?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: v, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "to", label: a(l ? "May have" : "Set to"), help: c && a("It counts for grace that begins later. For grace that is running, change its end date."), error: m.to, children: /* @__PURE__ */ e.jsxs(s.Select, { value: f.data.to, onValueChange: (b) => f.setData("to", b), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          x ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
            l && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: p === null ? a("Same as everyone (:default)", { default: d }) : a("As in their plan, :plan (:default)", { plan: p, default: d }) })
        ] })
      ] }) }),
      f.data.to === "number" && /* @__PURE__ */ e.jsx(C, { id: "value", label: a(c ? "How many days" : "How many"), error: m.value, children: /* @__PURE__ */ e.jsx(
        s.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: f.data.value,
          "aria-invalid": m.value !== void 0,
          onChange: (b) => f.setData("value", b.target.value)
        }
      ) }),
      f.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        C,
        {
          id: "until",
          label: a("Last day"),
          error: m.until,
          help: f.data.until === null ? a("It stays until staff change it.") : p === null ? a("After that it is the same as everyone again: :default.", { default: d }) : a("After that their plan counts again, :plan: :default.", { plan: p, default: d }),
          children: [
            f.data.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: f.data.until, invalid: m.until !== void 0, onChange: (b) => f.setData("until", b ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: f.data.until === null, onCheckedChange: (b) => f.setData("until", b ? null : r) }),
              /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      l && /* @__PURE__ */ e.jsx(xe, { impact: j, labels: i }),
      /* @__PURE__ */ e.jsx(z, { value: f.data.reason, onChange: (b) => f.setData("reason", b), error: m.reason }),
      /* @__PURE__ */ e.jsx(P, { message: m.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: f.processing || j === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Ze() {
  const n = g.useForm({ name: "" }), t = (r) => {
    r.preventDefault(), n.post(y("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: n.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: n.data.name, "aria-invalid": n.errors.name !== void 0, onChange: (r) => n.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: n.processing, children: a("Make workspace") }) })
  ] });
}
function Ma({ name: n, workspaces: t, more: r, things: i, waiting: o, creating: l }) {
  const c = i.every((x) => x.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(za, { name: n, creating: l }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Hello, :name", { name: n }) }),
    o && /* @__PURE__ */ e.jsxs(I, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(g.Link, { href: y("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((x) => /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: x.label }),
        c && x.create && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: X(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: x.list, children: a("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(te, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(g.Link, { href: y(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: M(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(E, { ...x }),
          /* @__PURE__ */ e.jsx(He, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(g.Link, { href: y("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function za({ name: n, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Welcome, :name", { name: n }), description: t.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Ze, {}) })
    ] }) : /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(s.CardDescription, { children: [
        t.why,
        " ",
        a("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    t.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function Ea({ query: n, invoices: t, may: r }) {
  s.useBreadcrumbs([{ label: a("Invoices") }]);
  const i = (o) => {
    const l = { ...n, ...o };
    g.router.get(y("saas/invoices"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (o) => i({ search: o }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (o) => i({ status: o === "all" ? null : o }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-48", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All invoices") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "open", children: a("To be paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "paid", children: a("Paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "void", children: a("No longer valid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: t, empty: n.search || n.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/invoices/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/customers/${o.customer.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: o.customer.name }) : o.customer.name })
        ] })
      },
      ...qe((o) => y(`saas/invoices/${o.id}/print`))
    ] }) })
  ] });
}
function H({ title: n, action: t, destructive: r = !1, ready: i = !0, back: o = a("Cancel"), more: l, onClose: c, send: x, children: d }) {
  const [p, h] = S.useState(!1), [f, m] = S.useState(), u = () => {
    h(!0), x({ preserveScroll: !0, onSuccess: c, onError: (j) => m(Object.values(j)[0]), onFinish: () => h(!1) });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (j) => j || c(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: d })
    ] }),
    l,
    /* @__PURE__ */ e.jsx(P, { message: f }),
    /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: c, children: o }),
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: r ? "destructive" : "default", disabled: p || !i, onClick: u, children: t })
    ] })
  ] }) });
}
function Ra({ invoice: n, customer: t, payments: r, may: i }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: y("saas/invoices") }, { label: n.number }]);
  const [o, l] = S.useState(!1), [c, x] = S.useState(""), d = y(`saas/invoices/${n.id}`), p = (h, f, m) => h ? [[f, m]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: n.number, description: q(n), actions: /* @__PURE__ */ e.jsx(re, { href: `${d}/print`, number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(ae, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(Q, { status: n.status })],
          [a("Total"), T(n.total, n.currency)],
          [a("Customer"), i.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/customers/${t.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: t.name }) : t.name],
          [a("Date"), k(n.issued)],
          ...p(n.status === "open", a("To be paid by"), k(n.due)),
          ...p(n.paid, a("Paid on"), k(n.paid ?? "")),
          ...p(n.voided, a("No longer valid since"), k(n.voided ?? "")),
          ...p(n.start && n.end, a("Period"), `${k(n.start ?? "")} – ${k(n.end ?? "")}`),
          ...p(n.status === "paid" && !n.end, a("Period"), a("After the one they have")),
          ...p(n.credit, a("Taken off for days not used"), T(n.credit, n.currency)),
          ...p(n.credited, a("Taken off a later invoice"), T(n.credited, n.currency))
        ] }) }),
        i.void && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => l(!0), children: a("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Payments") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Xe, { list: r, link: i.payments ? (h) => y(`saas/payments/${h}`) : void 0 }) })
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsxs(
      H,
      {
        title: a("Make :number void?", { number: n.number }),
        action: a("Make it void"),
        destructive: !0,
        onClose: () => l(!1),
        more: /* @__PURE__ */ e.jsx(z, { value: c, onChange: x }),
        send: (h) => g.router.post(`${d}/void`, { reason: c }, h),
        children: [
          a("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          n.renews && a("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function Ya({ title: n, text: t, invitation: r }) {
  const [i, o] = S.useState(!1), [l, c] = S.useState(), x = () => {
    o(!0), g.router.post(r?.accept ?? "", {}, { onError: (d) => c(Object.values(d)[0]), onFinish: () => o(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: n }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: r ? `${a(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(P, { message: l }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(s.Button, { disabled: i, onClick: x, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: y(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function _a({ url: n, invoices: t }) {
  return s.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: t, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (r) => /* @__PURE__ */ e.jsx(g.Link, { href: `${n}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...qe((r) => `${n}/${r.id}/print`)] }) })
  ] });
}
function Va({ invoice: n, list: t, payment: r, history: i, takesProof: o, maxKilobytes: l, ask: c, impersonating: x }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: t }, { label: n.number }]);
  const d = `${t}/${n.id}`, p = T(n.total, n.currency), h = i.reduce((u, j) => u + j.refunded, 0), f = n.status === "open" && r?.status === "failed";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: n.number, description: q(n), actions: /* @__PURE__ */ e.jsx(re, { href: `${d}/print`, number: n.number }) }),
    x && /* @__PURE__ */ e.jsx(I, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(ae, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(Q, { status: n.status })],
          [a("Total"), p],
          [a("Date"), k(n.issued)],
          ...n.status === "open" ? [[a("To be paid by"), k(n.due)]] : [],
          ...n.start && n.end ? [[a("Period"), `${k(n.start)} – ${k(n.end)}`]] : []
        ] }) })
      ] }),
      n.status === "open" && o && r?.account && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Pay by bank transfer") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Transfer exactly this amount, and put the number of the invoice in the message.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(ae, { facts: [
            [a("Amount"), /* @__PURE__ */ e.jsx(le, { text: String(n.total), shown: p })],
            [a("Bank"), r.account.bank],
            [a("Account number"), /* @__PURE__ */ e.jsx(le, { text: r.account.number })],
            [a("Account holder"), r.account.holder],
            [a("Message"), /* @__PURE__ */ e.jsx(le, { text: n.number })]
          ] }),
          r.account.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r.account.instructions })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What happens next") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: m() })
        ] }),
        (f || r?.message) && /* @__PURE__ */ e.jsx(s.CardContent, { children: f ? /* @__PURE__ */ e.jsxs(I, { children: [
          /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
          r?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r.message })
        ] }) : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r?.message }) }),
        o && !x && /* @__PURE__ */ e.jsx(Ua, { url: `${d}/proof`, maxKilobytes: l }),
        n.status === "open" && n.credit > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a(":credit came off for days you paid and would not use. If you pay later than the day of this invoice, the new period is shorter by the days you used until then.", { credit: T(n.credit, n.currency) }) }) }),
        r?.hasProof && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${d}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) }) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your payments") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Xe, { list: i, mine: !0 }) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      /* @__PURE__ */ e.jsx("a", { href: `mailto:${c}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: c })
    ] })
  ] });
  function m() {
    switch (!0) {
      case (n.status === "paid" && h > 0):
        return a("Nothing. We have your payment, and sent you back :amount.", { amount: T(h, n.currency) });
      case (n.status === "paid" && !n.end):
        return a("Nothing. We have your payment. Your next period of :plan starts when the one you have ends.", { plan: n.plan });
      case n.status === "paid":
        return a("Nothing. We have your payment, and you have :plan until :day.", { plan: n.plan, day: k(n.end ?? "") });
      case r?.status === "review":
        return a("You sent a proof on :day. We look whether the money is there, and send you a mail.", { day: k(r?.day ?? "") });
      case n.status === "void":
        return a("Nothing. This invoice is no longer valid, so do not pay it.");
      case o:
        return a("Send a picture or PDF of the transfer here. We look whether the money is there, and send you a mail.");
      default:
        return a("You cannot send another proof here. Ask us how to go on.");
    }
  }
}
function Ua({ url: n, maxKilobytes: t }) {
  const r = g.useForm({ proof: null }), i = r.data.proof !== null && r.data.proof.size > t * 1024, o = Math.round(t / 102.4) / 10;
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:contents", onSubmit: (l) => {
    l.preventDefault(), r.post(n, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(
      C,
      {
        id: "proof",
        label: a("Proof of the transfer"),
        help: a("JPG, PNG, WebP or PDF, :size MB at most.", { size: o }),
        error: i ? a("This file is too large. It can have :size MB at most.", { size: o }) : r.errors.proof,
        children: /* @__PURE__ */ e.jsx(s.Input, { id: "proof", type: "file", accept: "image/jpeg,image/png,image/webp,application/pdf", className: "saas:max-w-md", onChange: (l) => {
          r.clearErrors(), r.setData("proof", l.target.files?.[0] ?? null);
        } })
      }
    ) }),
    /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: r.processing || r.data.proof === null || i, children: a("Send the proof") }) })
  ] });
}
function le({ text: n, shown: t = n }) {
  const [r, i] = S.useState(!1), o = async () => {
    await navigator.clipboard?.writeText(n), i(!0), window.setTimeout(() => i(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-1 saas:tabular-nums", children: [
    t,
    /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-7", "aria-label": r ? a("Copied") : a("Copy :text", { text: t }), onClick: o, children: r ? /* @__PURE__ */ e.jsx(fa, {}) : /* @__PURE__ */ e.jsx(ga, {}) })
  ] });
}
function Ka({ workspaces: n, creating: t }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [r, i] = S.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: a("Workspaces"),
        description: t.why ?? a("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(s.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(te, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: n, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (o) => /* @__PURE__ */ e.jsx(g.Link, { href: y(`workspaces/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }) },
      { label: a("Your role"), cell: (o) => M(o.role) },
      { label: a("State"), cell: (o) => /* @__PURE__ */ e.jsx(E, { ...o }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(s.Dialog, { open: r, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(Ze, {})
    ] }) })
  ] });
}
function Ga({ url: n, workspace: t, owner: r, people: i, invitations: o, may: l }) {
  const [c, x] = S.useState(null), d = () => x(null), p = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, h = { ...i, rows: i.page === 1 ? [{ id: 0, ...r, ...p }, ...i.rows] : i.rows, total: i.total + 1 }, f = (u) => [
    ...u.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...u.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...u.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : l.offer && u.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...u.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], m = h.rows.some((u) => f(u).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("People") }),
        l.invite && /* @__PURE__ */ e.jsxs(s.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Na, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(A, { list: h, empty: null, columns: [
        { label: a("Person"), cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(Xa, { ...u }),
          u.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: u.by }) })
        ] }) },
        { label: a("Role"), cell: (u) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          M(u.role),
          u.offered && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...m ? [{
          label: a("Actions"),
          action: !0,
          cell: (u) => f(u).length > 0 && /* @__PURE__ */ e.jsx(ye, { of: u.name, items: f(u).map(({ label: j, what: v }) => ({ label: j, destructive: v === "remove", onSelect: () => x({ what: v, who: u }) })) })
        }] : []
      ] })
    ] }),
    o !== null && o.total > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(A, { list: o, empty: null, columns: [
        { label: a("Email address"), cell: (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.email }) },
        { label: a("Role"), cell: (u) => M(u.role) },
        { label: a("Invited by"), cell: (u) => u.by },
        { label: a("Works until"), cell: (u) => u.expired ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Expired") }) : k(u.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (u) => u.remove && /* @__PURE__ */ e.jsx(ye, { of: u.email, items: [
            ...l.invite ? [{ label: a("Send again"), onSelect: () => x({ what: "invite", email: u.email, role: u.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: u }) }
          ] })
        }
      ] })
    ] }),
    c?.what === "invite" && /* @__PURE__ */ e.jsx(qa, { url: n, admin: l.inviteAdmin, email: c.email ?? "", role: c.role ?? "member", onClose: d }),
    c?.what === "revoke" && /* @__PURE__ */ e.jsx(H, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: d, send: (u) => g.router.delete(`${n}/people/${c.invitation.id}`, u), children: a("The link that :email got stops working.", { email: c.invitation.email }) }),
    c?.what === "remove" && /* @__PURE__ */ e.jsxs(H, { title: a("Remove :name?", { name: c.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: d, send: (u) => g.router.delete(`${n}/people/${c.who.id}`, u), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      be(c.who.invited)
    ] }),
    c?.what === "promote" && /* @__PURE__ */ e.jsx(H, { title: a("Make :name a workspace admin?", { name: c.who.name }), action: a("Make workspace admin"), onClose: d, send: (u) => g.router.put(`${n}/people/${c.who.id}`, { role: "admin" }, u), children: a("They can then add and delete things, and invite and remove members.") }),
    c?.what === "demote" && /* @__PURE__ */ e.jsxs(H, { title: a("Make :name a member?", { name: c.who.name }), action: a("Make member"), onClose: d, send: (u) => g.router.put(`${n}/people/${c.who.id}`, { role: "member" }, u), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      be(c.who.invited)
    ] }),
    c?.what === "offer" && /* @__PURE__ */ e.jsx(H, { title: a("Offer :workspace to :name?", { workspace: t, name: c.who.name }), action: a("Send the offer"), onClose: d, send: (u) => g.router.post(`${n}/offer`, { member: c.who.id }, u), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    c?.what === "withdraw" && /* @__PURE__ */ e.jsx(H, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: d, send: (u) => g.router.delete(`${n}/offer`, u), children: a("You stay the owner. :name can no longer take the workspace over.", { name: c.who.name }) })
  ] });
}
const be = (n) => n.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: n.join(", ") })}`;
function ye({ of: n, items: t }) {
  return /* @__PURE__ */ e.jsxs(s.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(s.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: n }), children: /* @__PURE__ */ e.jsx(va, {}) }) }),
    /* @__PURE__ */ e.jsx(s.DropdownMenuContent, { align: "end", children: t.map(({ label: r, destructive: i, onSelect: o }) => /* @__PURE__ */ e.jsx(s.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: o, children: r }, r)) })
  ] });
}
function Xa({ name: n, email: t, you: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n }),
    r && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      a("you"),
      ")"
    ] }),
    t && t !== n && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: t })
  ] });
}
function qa({ url: n, admin: t, onClose: r, ...i }) {
  const o = g.useForm({ email: i.email, role: i.role }), l = (c) => {
    c.preventDefault(), o.post(`${n}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (c) => c || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address"), error: o.errors.email, children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: o.data.email, "aria-invalid": o.errors.email !== void 0, onChange: (c) => o.setData("email", c.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(C, { id: "role", label: a("Role"), error: o.errors.role, help: o.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.role, onValueChange: (c) => o.setData("role", c), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "member", children: M("member") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "admin", children: M("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function Ja({ workspace: n, role: t, owner: r, people: i, invitations: o, invited: l, offer: c, things: x, may: d }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: y("workspaces") }, { label: n.name }]);
  const [p, h] = S.useState(null), [f, m] = S.useState(), u = y(`workspaces/${n.id}`), j = () => h(null), v = { preserveScroll: !0, onError: (b) => m(Object.values(b)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: y("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: M(t) }),
        menu: [
          ...d.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(ya, {}), onSelect: () => h("rename") }] : [],
          ...d.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(ze, {}), onSelect: () => h("off") }] : [],
          ...d.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(ba, {}), onSelect: () => h("leave") }] : [],
          ...d.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Ve, {}), destructive: !0, onSelect: () => h("delete") }] : []
        ],
        children: !n.active && /* @__PURE__ */ e.jsx(E, { ...n })
      }
    ),
    n.why && /* @__PURE__ */ e.jsxs(I, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        n.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      d.switchOn && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", className: "saas:mt-3", onClick: () => g.router.post(`${u}/switch`, { on: !0 }, v), children: a("Switch on") })
    ] }),
    c && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(":name offers you this workspace", { name: c.by }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: c.contents, day: k(c.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(s.Button, { onClick: () => h("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(P, { message: f }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((b) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: b.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: b.total === 0 ? a("Nothing here yet.") : X(b) })
        ] }),
        b.list && b.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: b.list, children: a("Open") }) }),
        b.create && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: b.create, children: [
          /* @__PURE__ */ e.jsx(te, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, b.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(Ga, { url: u, workspace: n.name, owner: r, people: i, invitations: o, may: d }),
    p === "rename" && /* @__PURE__ */ e.jsx(Za, { name: n.name, url: u, onClose: j }),
    p === "off" && /* @__PURE__ */ e.jsx(H, { title: a("Switch :name off?", { name: n.name }), action: a("Switch off"), onClose: j, send: (b) => g.router.post(`${u}/switch`, { on: !1 }, b), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    p === "leave" && /* @__PURE__ */ e.jsxs(H, { title: a("Leave :name?", { name: n.name }), action: a("Leave"), destructive: !0, onClose: j, send: (b) => g.router.post(`${u}/leave`, {}, b), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      l.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: l.join(", ") })}`
    ] }),
    p === "take-over" && /* @__PURE__ */ e.jsx(H, { title: a("Take over :name?", { name: n.name }), action: a("Take it over"), onClose: j, send: (b) => g.router.post(`${u}/take-over`, {}, b), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    p === "delete" && /* @__PURE__ */ e.jsx(H, { title: a("Delete :name?", { name: n.name }), action: a("Delete"), destructive: !0, onClose: j, send: (b) => g.router.delete(u, b), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function Za({ name: n, url: t, onClose: r }) {
  const i = g.useForm({ name: n }), o = (l) => {
    l.preventDefault(), i.put(t, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (l) => l || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (l) => i.setData("name", l.target.value) }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: i.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Qa({ query: n, payments: t }) {
  s.useBreadcrumbs([{ label: a("Payments") }]);
  const r = (i) => {
    const o = { ...n, ...i };
    g.router.get(y("saas/payments"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Payments") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payments"), description: a("What customers transferred. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (i) => r({ search: i }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (i) => r({ status: i === "all" ? null : i }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-48", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All payments") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "review", children: a("To review") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "pending", children: a("No proof yet") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "paid", children: a("Approved") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "refunded", children: a("Paid back, or a part") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "failed", children: a("Rejected or replaced") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: t, empty: n.search || n.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/payments/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: i.customer })
        ] })
      },
      { label: a("What it is for"), cell: q },
      { label: a("Amount"), cell: (i) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: T(i.amount, i.currency) }) },
      { label: a("Changed"), cell: (i) => k(i.day) },
      { label: a("State"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(pe, { status: i.status }),
        i.refunded > 0 && i.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("Paid back: :amount", { amount: T(i.refunded, i.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function es({ payment: n, customer: t, plan: r, labels: i, onClose: o }) {
  const l = y(`saas/payments/${n.id}/refund`), c = n.status === "review", x = g.useForm({ amount: String(n.left), end: "", reason: "" }), { data: d } = x, p = x.errors, h = { amount: W(d.amount), ...n.has && d.end && { end: d.end === "yes" } }, f = G(`${l}/impact`, { end: h.end === !0 }, x.errors), m = (u) => {
    u.preventDefault(), x.transform(({ reason: j }) => ({ ...h, refunded: n.refunded, reason: j, confirmed: f })), x.post(l, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (u) => u || o(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Money back to :customer", { customer: t }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: m, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "amount",
          label: a("How much went back"),
          error: p.amount,
          help: c ? a("All of it, as nobody approved this payment. They get nothing for it.") : a(":amount at most.", { amount: T(n.left, n.currency) }),
          children: /* @__PURE__ */ e.jsx(
            s.Input,
            {
              id: "amount",
              type: "number",
              min: 1,
              max: n.left,
              step: 1,
              inputMode: "numeric",
              required: !0,
              readOnly: c,
              value: d.amount,
              "aria-invalid": p.amount !== void 0,
              onChange: (u) => x.setData("amount", u.target.value)
            }
          )
        }
      ),
      n.has && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "end",
          label: a("What happens with the plan"),
          error: p.end,
          help: n.has === "next" ? a("This paid for the period after the one they have.") : a("They have :plan now with this payment.", { plan: r }),
          children: /* @__PURE__ */ e.jsx(U, { id: "end", value: d.end, empty: a("Choose"), onChange: (u) => x.setData("end", u), options: n.has === "next" ? [["no", a("They keep the next period")], ["yes", a("The next period doesn't come, and the plan is cancelled")]] : [["no", a("They keep the plan")], ["yes", a("The plan ends now")]] })
        }
      ),
      n.has === "now" && d.end === "yes" && /* @__PURE__ */ e.jsx(xe, { impact: f, labels: i }),
      /* @__PURE__ */ e.jsx(z, { value: d.reason, onChange: (u) => x.setData("reason", u), error: p.reason }),
      /* @__PURE__ */ e.jsx(P, { message: p.confirmed ?? p.refunded }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: x.processing || f === null || n.has !== null && d.end === "", children: a("Save") })
      ] })
    ] })
  ] }) });
}
function as({ payment: n, invoice: t, customer: r, has: i, labels: o, may: l }) {
  s.useBreadcrumbs([{ label: a("Payments"), href: y("saas/payments") }, { label: n.invoice }]);
  const [c, x] = S.useState(null), [d, p] = S.useState(!1), [h, f] = S.useState(""), m = y(`saas/payments/${n.id}`), u = T(n.amount, n.currency), j = n.status === "review";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.invoice }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payment of :number", { number: n.invoice }), description: q(n), actions: l.invoices && /* @__PURE__ */ e.jsx(re, { href: y(`saas/invoices/${t.id}/print`), number: t.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(j ? "Is the money there?" : "Payment") }),
          j && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(ae, { facts: [
            [a("State"), /* @__PURE__ */ e.jsx(pe, { status: n.status })],
            [a("Amount"), u],
            ...n.refunded > 0 ? [[a("Paid back"), T(n.refunded, n.currency)]] : [],
            ...n.account ? [[a("To the account"), `${n.account.bank} ${n.account.number}, ${n.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              l.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/customers/${r.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: r.name }) : r.name,
              " (",
              r.email,
              ")"
            ] })],
            [a("Name on the invoice"), n.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              l.invoices ? /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/invoices/${t.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: t.number }) : t.number,
              /* @__PURE__ */ e.jsx(Q, { status: t.status })
            ] })],
            ...t.end ? [[a("Paid until"), k(t.end)]] : []
          ] }),
          n.message && /* @__PURE__ */ e.jsx(C, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.message }) }),
          j && i && /* @__PURE__ */ e.jsx(I, { children: i.status === "grace" ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: i.name }) : t.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: i.name, day: k(i.end ?? "") }) : i.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: i.name, day: k(i.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: i.name }) })
        ] }),
        (j && l.review || n.left > 0 && l.refund) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          j && l.review && /* @__PURE__ */ e.jsx(s.Button, { onClick: () => x("approve"), children: a("Approve") }),
          j && l.review && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => x("reject"), children: a("Reject") }),
          n.left > 0 && l.refund && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => p(!0), children: a("Money went back") })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { children: [
          n.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${m}/proof`, alt: a("The proof of :customer", { customer: r.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          n.proof === "pdf" && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, children: a("Download the PDF") }) }),
          n.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsx(es, { payment: n, customer: r.name, plan: n.plan, labels: o, onClose: () => p(!1) }),
    c && /* @__PURE__ */ e.jsx(
      H,
      {
        title: c === "approve" ? a("Approve :amount?", { amount: u }) : a("Reject this payment?"),
        action: a(c === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: c === "reject",
        onClose: () => x(null),
        more: /* @__PURE__ */ e.jsx(C, { id: "note", label: a(c === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "note", rows: 3, maxLength: 500, value: h, onChange: (v) => f(v.target.value) }) }),
        send: (v) => g.router.post(`${m}/${c}`, { note: h }, v),
        children: c === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: r.name, plan: n.plan }) : a(":customer can send another proof. This one is deleted.", { customer: r.name })
      }
    )
  ] });
}
const se = () => a("Then you have what comes without a plan.");
function ss({ url: n, version: t, plan: r, renews: i, has: o, lost: l, products: c, may: x, labels: d, features: p, invoice: h, billTo: f, contact: m, impersonating: u }) {
  s.useBreadcrumbs([{ label: a("Plan") }]);
  const [j, v] = S.useState(null), b = c.some(({ prices: $ }) => $.some(({ price: F }) => F > 0)) && !h?.waits && (!i || r?.then === "never"), D = r !== null && Object.keys(l).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    u && /* @__PURE__ */ e.jsx(I, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    h && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: h.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: h.waits ? a("You sent a proof for :number. You get a mail when we have looked at it.", { number: h.number }) : a(":number: :total, by :day.", { number: h.number, total: T(h.total, h.currency), day: k(h.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: h.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: h.url, children: h.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? a("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: r === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(ns, { plan: r, waits: h?.waits === !0, renews: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(Qe, { items: o }),
        D && /* @__PURE__ */ e.jsx(ea, { lost: l, labels: d, features: p, later: !0 })
      ] }),
      !u && (x.keep || x.cancel) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
        x.keep && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => v({ what: "keep" }), children: r?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        x.cancel && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => v({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        b && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(rs, { contact: m }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: c.map(($) => /* @__PURE__ */ e.jsx(is, { product: $, mine: r?.product === $.id, readOnly: u, onChoose: (F, w) => v({ what: F, product: $, interval: w }) }, $.id)) })
    ] }),
    j && /* @__PURE__ */ e.jsx(ls, { choice: j, url: n, version: t, plan: r, labels: d, features: p, billTo: f, renews: i, open: h?.number, onClose: () => v(null) })
  ] });
}
function ns({ plan: n, waits: t, renews: r }) {
  if (n.status === "grace" && t) return a("Your period is over. You keep what you have while we look at your payment.");
  if (n.then === "held") return a("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: k(n.end ?? "") });
  if (n.over) return a("This period is over. What comes next starts within a few minutes.");
  if (n.then === "never") return a("It has no end date.");
  const i = k((n.status === "grace" ? n.graceEnd : n.end) ?? "");
  return n.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n.end && a("Your period ended on :day.", { day: k(n.end) }),
    " ",
    a("You keep what you have until :day.", { day: i }),
    " ",
    n.then === "next" ? a("Then you get :plan.", { plan: n.next?.name ?? "" }) : se()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: i }),
    " ",
    ts(n, r)
  ] });
}
function ts({ then: n, next: t, graceDays: r, paidUntil: i, cancelled: o }, l) {
  switch (n) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: k(i ?? "") })}${o ? ` ${se()}` : ""}`;
    case "next":
      return t?.free ? a("Then you get :plan.", { plan: t.name }) : l ? a("Then you get :plan. You get an invoice for it before that day.", { plan: t?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: t?.name ?? "" });
    case "grace":
      return l ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: r }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return se();
  }
}
function Qe({ items: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: n.map(({ label: t, feature: r, value: i }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? Y(i === 1) : R(i) })
  ] }, t)) });
}
function rs({ contact: n }) {
  return n === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    n.url ? /* @__PURE__ */ e.jsx("a", { href: n.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: n.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: n.text })
  ] });
}
const ne = (n, t, r) => n === 0 ? a("Free") : t === "year" ? a(":price a year", { price: T(n, r) }) : a(":price a month", { price: T(n, r) });
function is({ product: n, mine: t, readOnly: r, onChoose: i }) {
  const { options: o, prices: l, currency: c } = n, x = (d, p) => {
    const h = d === "trial" ? a("Try it for :count days", { count: n.trialDays }) : a(d === "start" ? "Take this plan" : d === "buy" ? "Buy" : "Take it after this period");
    return (d === "buy" || d === "next") && new Set(l.map((f) => ne(f.price, f.interval, c))).size > 1 ? `${h} (${a(p === "year" ? "By the year" : "By the month")})` : h;
  };
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: n.name }),
        t && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(l.map(({ price: d, interval: p }) => ne(d, p, c)))].map((d) => /* @__PURE__ */ e.jsx("p", { children: d }, d)) }),
      l.some(({ price: d, credit: p, total: h }) => h > d - p) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      n.description && /* @__PURE__ */ e.jsx(s.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.description })
    ] }),
    /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(Qe, { items: n.includes }) }),
    !r && o.length > 0 && /* @__PURE__ */ e.jsx(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: o.map(({ what: d, interval: p }) => /* @__PURE__ */ e.jsx(s.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: d === "next" || d === "trial" && o.some((h) => h.what === "buy") ? "outline" : "default", "aria-label": `${n.name}: ${x(d, p)}`, onClick: () => i(d, p), children: x(d, p) }, d + p)) })
  ] });
}
function ea({ lost: n, labels: t, features: r, later: i = !1 }) {
  const o = Object.entries(n).map(([c, x]) => r.includes(c) ? t[c] : `${t[c]}: ${x}`).join(", "), l = Object.keys(n).some((c) => !r.includes(c));
  return /* @__PURE__ */ e.jsxs(I, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      i ? a("As things are now, this goes out of use then: :things.", { things: o }) : a("This goes out of use: :things.", { things: o }),
      " ",
      a("Nothing is deleted.")
    ] }),
    l && /* @__PURE__ */ e.jsx("p", { children: a(i ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function ls({ choice: { what: n, product: t, interval: r }, url: i, version: o, plan: l, labels: c, features: x, billTo: d, renews: p, open: h, onClose: f }) {
  const [m, u] = S.useState(d ?? { name: "", address: "", taxNumber: "" }), [j, v] = S.useState({}), b = { product: t?.id, interval: r }, D = G(`${i}/${n}/impact`, b, j), $ = t?.name ?? l?.name ?? "", F = l?.end ? k(l.end) : "", w = t?.prices.find((O) => O.interval === r), N = {
    trial: { title: a("Try :plan?", { plan: $ }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: t?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: $ }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: $ }),
      action: a("Make the invoice"),
      text: [
        w ? a("You get an invoice of :total, for :period.", { total: T(w.total, t?.currency ?? ""), period: a(r === "year" ? "a year" : "a month") }) : "",
        w && w.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: T(w.price, t?.currency ?? ""), credit: T(w.credit, t?.currency ?? "") }) : "",
        l?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: F }) : a("The plan starts when we have your payment, in place of what you have."),
        l?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        h ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: h }) : ""
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: $ }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: F, plan: $ }), w && w.price > 0 ? p ? a("It costs :price. You get an invoice before that day.", { price: ne(w.price, w.interval, t?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: ne(w.price, w.interval, t?.currency ?? "") }) : a("It costs nothing."), a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: $ }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: l?.paidUntil ? k(l.paidUntil) : F }), se(), h ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: h }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: $ }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[n];
  return /* @__PURE__ */ e.jsx(
    H,
    {
      title: N.title,
      action: N.action,
      back: a("Back"),
      destructive: n === "cancel",
      ready: D !== null,
      onClose: f,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        D !== null && Object.keys(D).length > 0 && /* @__PURE__ */ e.jsx(ea, { lost: D, labels: c, features: x, later: n === "next" || n === "cancel" || n === "buy" }),
        n === "buy" && /* @__PURE__ */ e.jsx(os, { to: m, onChange: u })
      ] }),
      send: (O) => g.router.post(`${i}/${n}`, { ...b, version: o, confirmed: D, ...n === "buy" && m }, { ...O, onError: (L) => {
        v(L), O.onError(L);
      } }),
      children: N.text.filter(Boolean).join(" ")
    }
  );
}
function os({ to: n, onChange: t }) {
  const r = (i) => ({ id: i, value: n[i], onChange: (o) => t({ ...n, [i]: o.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function cs(n) {
  return /* @__PURE__ */ e.jsx(ds, { ...n }, n.version);
}
function ds({ version: n, plans: t, trials: r, graceDays: i, renewalDays: o, reminderDays: l, people: c, settingsNav: x }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: y("settings") }, { label: a("Plan rules") }]);
  const d = g.useForm({ plans: t, trials: r, graceDays: String(i), renewalDays: String(o), reminderDays: String(l), reason: "" }), { data: p } = d, h = d.errors, f = () => {
    d.transform((u) => ({ ...u, version: n, graceDays: W(u.graceDays), renewalDays: W(u.renewalDays), reminderDays: W(u.reminderDays) })), d.put(y("settings/plans"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(d.isDirty, f);
  const m = (u, j, v) => ({
    id: u,
    type: "number",
    min: j,
    max: v,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: p[u],
    "aria-invalid": h[u] !== void 0,
    onChange: (b) => d.setData(u, b.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: x, current: "plans", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), f();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            K,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: p.plans,
              onChange: (u) => d.setData("plans", u)
            }
          ),
          /* @__PURE__ */ e.jsx(P, { message: h.plans }),
          t && !p.plans && /* @__PURE__ */ e.jsxs(I, { children: [
            c.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: c.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !t && p.plans && c.all > 0 && /* @__PURE__ */ e.jsxs(I, { children: [
            c.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: c.all }),
            " ",
            c.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              c.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: c.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(K, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: p.trials, onChange: (u) => d.setData("trials", u) }),
          r && !p.trials && c.trialing > 0 && /* @__PURE__ */ e.jsx(I, { children: c.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: c.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "renewalDays", label: a("Send the invoice, days before the end"), error: h.renewalDays, help: a("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(s.Input, { ...m("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(C, { id: "reminderDays", label: a("Send a reminder, days before the end"), error: h.reminderDays, help: a("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(s.Input, { ...m("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(C, { id: "graceDays", label: a("Days of grace"), error: h.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(s.Input, { ...m("graceDays", 0, 365) }) }),
          W(p.graceDays) !== i && c.grace > 0 && /* @__PURE__ */ e.jsxs(I, { children: [
            c.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: c.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: p.reason, onChange: (u) => d.setData("reason", u), error: h.reason }),
        /* @__PURE__ */ e.jsx(P, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: d.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const we = (n) => n.trim() === "" ? null : W(n) ?? n;
function hs(n) {
  return /* @__PURE__ */ e.jsx(us, { ...n }, n.product.version);
}
function us({ id: n, product: t, customers: r, list: i }) {
  const o = n === null ? a("New plan") : t.name;
  s.useBreadcrumbs([i ? { label: a("Plans"), href: y("saas/products") } : { label: a("Plans") }, { label: o }]);
  const l = g.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    trial: String(t.trial),
    includes: Object.fromEntries(t.includes.map(({ key: h, to: f, value: m }) => [h, { to: f, value: m === null ? "" : String(m) }]))
  }), { data: c } = l, x = l.errors, d = () => {
    l.transform((h) => ({
      ...h,
      version: t.version,
      monthly: we(h.monthly),
      yearly: we(h.yearly),
      trial: W(h.trial),
      includes: Object.fromEntries(Object.entries(h.includes).map(([f, { to: m, value: u }]) => [f, { to: m, value: W(u) }]))
    })), n === null ? l.post(y("saas/products")) : l.put(y(`saas/products/${n}`));
  };
  s.useUnsavedChanges(l.isDirty, d);
  const p = (h, f) => l.setData("includes", { ...c.includes, [h]: { to: "default", value: "", ...c.includes[h], ...f } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
    h.preventDefault(), d();
  }, children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: o }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: o, back: i ? { href: y("saas/products"), label: a("Back to plans") } : void 0 }),
    n !== null && /* @__PURE__ */ e.jsxs(I, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        r === 1 ? a("1 customer has this plan now.") : a(":count customers have this plan now.", { count: r }),
        " ",
        a("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: a("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Plan") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: x.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 100, value: c.name, "aria-invalid": x.name !== void 0, onChange: (h) => l.setData("name", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(C, { id: "description", label: a("Description"), error: x.description, children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: c.description, "aria-invalid": x.description !== void 0, onChange: (h) => l.setData("description", h.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((h) => /* @__PURE__ */ e.jsx(
          C,
          {
            id: h,
            label: h === "monthly" ? a("Price a month (:currency)", { currency: t.currency }) : a("Price a year (:currency)", { currency: t.currency }),
            error: x[h],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(s.Input, { id: h, type: "number", min: 0, step: 1, inputMode: "numeric", value: c[h], "aria-invalid": x[h] !== void 0, onChange: (f) => l.setData(h, f.target.value) })
          },
          h
        )) }),
        /* @__PURE__ */ e.jsx(C, { id: "trial", label: a("Days of trial"), error: x.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: c.trial, "aria-invalid": x.trial !== void 0, onChange: (h) => l.setData("trial", h.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(s.Switch, { id: "active", checked: c.active, onCheckedChange: (h) => l.setData("active", h) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "active", className: "saas:font-normal", children: a("Sold") }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: a("Off: nobody gets it any more. Who has it keeps it, also for the next periods.") })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What it includes") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("For all the workspaces a customer owns. A limit set on a customer's own page comes before the one here.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: h, label: f, feature: m, everyone: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `include-${h}`, children: f }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(s.Select, { value: c.includes[h]?.to, onValueChange: (j) => p(h, { to: j }), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `include-${h}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: m ? Y(u === 1) : R(u) }) }),
              m ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          c.includes[h]?.to === "number" && /* @__PURE__ */ e.jsx(
            s.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: f }),
              value: c.includes[h]?.value ?? "",
              "aria-invalid": x[`includes.${h}.value`] !== void 0,
              onChange: (j) => p(h, { value: j.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(P, { message: x[`includes.${h}.to`] ?? x[`includes.${h}.value`] })
      ] }, h)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(P, { message: x.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing, children: a("Save") }) })
    ] })
  ] });
}
function ms({ monthly: n, yearly: t, currency: r, trial: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: T(n, r) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: T(t, r) }) }),
    n === null && t === null && a("No price"),
    i > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: i }) })
  ] });
}
function xs({ products: n, may: t }) {
  s.useBreadcrumbs([{ label: a("Plans") }]);
  const [r, i] = S.useState(null), [o, l] = S.useState(!1), c = (d, p) => {
    const h = n.map((f) => f.id);
    h.splice(p, 0, ...h.splice(d, 1)), g.router.put(y("saas/products/order"), { ids: h }, { preserveScroll: !0, onStart: () => l(!0), onFinish: () => l(!1) });
  }, x = /* @__PURE__ */ e.jsx(s.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: y("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(te, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? x : void 0 }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: { rows: n, total: n.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (d) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/products/${d.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: d.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: d.name }),
          !d.active && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          d.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: d.description })
        ] })
      },
      { label: a("Price"), cell: (d) => /* @__PURE__ */ e.jsx(ms, { ...d }) },
      { label: a("Includes"), cell: (d) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: ce(d.includes) }) },
      { label: a("Customers"), cell: (d) => d.customers },
      ...t.update || t.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (d) => {
          const p = n.indexOf(d);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !d.used && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: d.name }), onClick: () => i(d), children: /* @__PURE__ */ e.jsx(Ve, {}) }),
            t.update && n.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: o || p === 0, "aria-label": a("Move :name up", { name: d.name }), onClick: () => c(p, p - 1), children: /* @__PURE__ */ e.jsx(pa, {}) }),
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: o || p === n.length - 1, "aria-label": a("Move :name down", { name: d.name }), onClick: () => c(p, p + 1), children: /* @__PURE__ */ e.jsx(ma, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    r && /* @__PURE__ */ e.jsx(
      H,
      {
        title: a("Delete :name?", { name: r.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => i(null),
        send: (d) => g.router.delete(y(`saas/products/${r.id}`), d),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function ps({ usage: n }) {
  return s.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: n.map(({ key: t, ...r }) => /* @__PURE__ */ e.jsx(fs, { ...r }, t)) }),
    n.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: r, waiting: i }) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Not in use: :things", { things: r }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(A, { list: i, empty: null, columns: [
        { label: a("Name"), cell: (o) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: o.title }) },
        { label: a("What you can do"), cell: (o) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: o.why }) }
      ] })
    ] }, t))
  ] });
}
function fs({ label: n, limit: t, total: r, inUse: i }) {
  const o = t === null ? 0 : t === 0 ? 100 : Math.min(100, r / t * 100), l = t !== null && r >= t;
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: n }),
      r !== i && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a(":used in use, :waiting not in use", { used: i, waiting: r - i }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: t === null ? r : a(":used of :limit", { used: r, limit: t }) }),
      t === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${l ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${o}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: l ? r > t ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: t - r }) })
      ] })
    ] })
  ] });
}
function js({ query: n, entities: t, workspaces: r }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const i = (o) => {
    const l = { ...n, ...o };
    g.router.get(y("saas/workspaces"), { ...l.search && { search: l.search }, ...l.state && { state: l.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (o) => i({ search: o }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.state ?? "all", onValueChange: (o) => i({ state: o === "all" ? null : o }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: r, empty: n.search || n.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (o) => /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/workspaces/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }) },
      { label: a("Owner"), cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        o.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: o.owner.email !== o.owner.name && o.owner.email })
      ] }) },
      { label: a("People"), cell: (o) => o.people },
      ...t.map((o) => ({ label: o.label, cell: (l) => X(l.usage[o.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (o) => /* @__PURE__ */ e.jsx(E, { ...o }) }
    ] }) })
  ] });
}
function gs({ workspace: n, people: t, entities: r, may: i, self: o }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: y("saas/workspaces") }, { label: n.name }]);
  const [l, c] = S.useState(null), [x, d] = S.useState(!1), p = y(`saas/workspaces/${n.id}`), h = i.switch && !o;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: y("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...h ? [{
            label: n.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(ze, {}),
            destructive: !n.staff,
            onSelect: () => c({ url: `${p}/switch`, name: n.name, on: n.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(xa, {}), onSelect: () => d(!0) }] : [],
          ...i.log ? [{ label: a("What staff changed"), href: y(`activity?type=workspace&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Ye, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(E, { ...n })
      }
    ),
    o && i.switch && /* @__PURE__ */ e.jsx(I, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: y(`saas/customers/${n.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: n.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n.owner.name }),
        n.owner.email !== n.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: n.owner.email })
      ] })
    ] }),
    r.map((f) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: f.label }) }),
      /* @__PURE__ */ e.jsx(A, { list: f, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (m) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.title }) },
        { label: a("State"), cell: (m) => /* @__PURE__ */ e.jsx(E, { ...m }) },
        ...h ? [{
          label: a("Actions"),
          action: !0,
          cell: (m) => /* @__PURE__ */ e.jsx(
            s.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": m.staff ? a("Switch :name on again", { name: m.title }) : a("Switch :name off", { name: m.title }),
              onClick: () => c({ url: `${p}/${f.key}/${m.id}/switch`, name: m.title, on: m.staff, whole: !1 }),
              children: m.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, f.key)),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(A, { list: t, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (f) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: f.name }),
          f.email !== f.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: f.email })
        ] }) },
        { label: a("Role"), cell: (f) => f.invited ? a(":role, invited", { role: M(f.role) }) : M(f.role) }
      ] })
    ] }),
    l && /* @__PURE__ */ e.jsx(vs, { switching: l, onClose: () => c(null) }),
    x && /* @__PURE__ */ e.jsx(bs, { workspace: n, url: `${p}/transfer`, labels: Object.fromEntries(r.map((f) => [f.key, f.label])), onClose: () => d(!1) })
  ] });
}
function vs({ switching: { url: n, name: t, on: r, whole: i }, onClose: o }) {
  const l = g.useForm({ on: r, reason: "" }), c = (x) => {
    x.preventDefault(), l.post(n, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (x) => x || o(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: r ? a("Switch :name on again?", { name: t }) : a("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a(r ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(z, { value: l.data.reason, onChange: (x) => l.setData("reason", x), error: l.errors.reason }),
      /* @__PURE__ */ e.jsx(P, { message: l.errors.on }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: l.processing, children: a(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function bs({ workspace: n, url: t, labels: r, onClose: i }) {
  const o = g.useForm({ email: "", reason: "" }), l = o.errors, c = G(`${t}/impact`, { email: o.data.email }, o.errors), x = Object.entries(c ?? {}), d = (p) => {
    p.preventDefault(), o.transform((h) => ({ ...h, confirmed: c })), o.post(t, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (p) => p || i(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Transfer :name", { name: n.name }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: n.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address of the new owner"), error: l.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, value: o.data.email, "aria-invalid": l.email !== void 0, onChange: (p) => o.setData("email", p.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx(I, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([p, h]) => `${r[p] ?? a("Workspaces")}: ${h}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (p) => o.setData("reason", p), error: l.reason }),
      /* @__PURE__ */ e.jsx(P, { message: l.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing || c === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
sa({
  pages: {
    "Saas/Customers/Index": Pa,
    "Saas/Customers/Show": Oa,
    "Saas/Products/Index": xs,
    "Saas/Products/Edit": hs,
    "Saas/Workspaces/Index": js,
    "Saas/Workspaces/Show": gs,
    "Saas/Invoices/Index": Ea,
    "Saas/Invoices/Show": Ra,
    "Saas/Payments/Index": Qa,
    "Saas/Payments/Show": as,
    "Saas/Access": Ta,
    "Saas/PlanRules": cs,
    "Saas/Billing": Ia,
    // Customers
    "Saas/Home": Ma,
    "Saas/MyWorkspaces/Index": Ka,
    "Saas/MyWorkspaces/Show": Ja,
    "Saas/Plan": ss,
    "Saas/MyInvoices/Index": _a,
    "Saas/MyInvoices/Show": Va,
    "Saas/Usage": ps,
    "Saas/Invitation": Ya
  }
});
