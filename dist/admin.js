function pe() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function na(t) {
  const n = pe();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [i, r] of Object.entries(t.pages ?? {}))
    n.registerPage(i, r);
  for (const [i, r] of Object.entries(t.lazyPages ?? {}))
    n.registerPageLoader(i, r);
}
function a(t, n = {}) {
  return pe().t(t, n);
}
function w(t = "") {
  return pe().adminUrl(t);
}
const ke = globalThis.Sunrice;
if (!ke) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = ke.modules["react/jsx-runtime"], Se = globalThis.Sunrice;
if (!Se) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const s = Se.modules["@imajiner/admin-sdk/ui"], Te = globalThis.Sunrice;
if (!Te) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const v = Te.modules["@inertiajs/react"], De = globalThis.Sunrice;
if (!De) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const S = De.modules.react, ra = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ia(t, n, i = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: ra(t),
    size: 24,
    node: n,
    ...i.length > 0 ? { aliases: i } : {}
  };
}
const la = (t) => {
  let n = "", i = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      i = n.length > 0;
      continue;
    }
    n.length === 0 ? n += r.toLowerCase() : n += i ? r.toUpperCase() : r, i = !1;
  }
  return n;
}, oa = (t) => {
  const n = la(t);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, ce = (...t) => {
  const n = /* @__PURE__ */ new Set();
  for (const i of t)
    if (typeof i == "string")
      for (const r of i.split(/\s+/))
        r && n.add(r);
  return [...n].join(" ");
}, V = {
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
function oe(t) {
  return t != null;
}
function da(t, n = {}) {
  const i = n.attributeNames ?? {}, r = (u) => i[u] ?? u, l = t.size ?? t.width ?? V.width, o = t.size ?? t.height ?? V.height, d = t.aliases?.filter((u) => typeof u == "string" && u.trim() !== "").map((u) => `lucide-${u}`) ?? [], p = [...t.name ? [`lucide-${t.name}`] : [], ...d], c = n.className?.split(" ").filter(Boolean) ?? [], x = n.includeDefaultClasses === !1 ? ce(...c) : ce("lucide", ...p, ...c);
  let h = n.strokeWidth ?? V["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const u = Number(h) * Number(t.size ?? t.width ?? V.width) / Number(n.size ?? n.width ?? V.width);
    Number.isFinite(u) && (h = u);
  }
  return [
    "svg",
    {
      ...Object.entries(V).reduce((u, [m, y]) => (u[r(m)] = y, u), {}),
      ..."color" in n && n.color && {
        [r("stroke")]: n.color
      },
      ..."size" in n && oe(n.size) && {
        [r("width")]: n.size,
        [r("height")]: n.size
      },
      ..."width" in n && oe(n.width) && {
        [r("width")]: n.width
      },
      ..."height" in n && oe(n.height) && {
        [r("height")]: n.height
      },
      [r("stroke-width")]: h,
      ...x && {
        [r("class")]: x
      },
      [r("viewBox")]: `0 0 ${l} ${o}`,
      ...n.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    t.node.map((u) => {
      const [m, y, j] = u, g = n.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...y } : y;
      return j ? [m, g, j] : [m, g];
    })
  ];
}
function ca(t, n = {}) {
  return da(t, {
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
const ha = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const n in t)
    if (Object.prototype.hasOwnProperty.call(t, n) && (n.startsWith("aria-") || n === "role" || n === "title") && t[n] != null)
      return !0;
  return !1;
}, ua = S.createContext({}), ma = () => S.useContext(ua), xa = S.forwardRef(
  ({
    color: t,
    size: n,
    width: i,
    height: r,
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
  }, u) => {
    const {
      size: m = 24,
      strokeWidth: y = 2,
      absoluteStrokeWidth: j = !1,
      nonScalingStroke: g = !1,
      color: D = "currentColor",
      className: $ = ""
    } = ma() ?? {}, H = ha(f), [b, N, O = []] = ca(h, {
      color: t ?? D,
      width: i ?? n ?? m,
      height: r ?? n ?? m,
      strokeWidth: l ?? y,
      absoluteStrokeWidth: o ?? j,
      nonScalingStroke: d ?? g,
      className: ce($, p),
      hasA11yProp: H,
      attributes: f
    });
    return S.createElement(
      b,
      {
        ref: u,
        ...N
      },
      [
        ...O.map(([A, ae]) => S.createElement(A, ae)),
        ...Array.isArray(c) ? c : [c]
      ]
    );
  }
);
function B(t, n = [], i = []) {
  const r = typeof t == "string" ? ia(t, n, i) : t, l = S.forwardRef(
    ({ className: o, ...d }, p) => S.createElement(xa, {
      ref: p,
      icon: r,
      className: o,
      ...d
    })
  );
  return r.name && (l.displayName = oa(r.name)), l;
}
const Ie = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
Ie.node;
const pa = B(Ie), $e = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
$e.node;
const fa = B($e), Pe = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Pe.node;
const ja = B(Pe), Be = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
Be.node;
const ga = B(Be), He = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
He.node;
const va = B(He), Fe = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Fe.node;
const We = B(Fe), Me = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
Me.node;
const ya = B(Me), Ae = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Ae.node;
const ba = B(Ae), Oe = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Oe.node;
const wa = B(Oe), Le = {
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
Le.node;
const Ca = B(Le), ze = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
ze.node;
const re = B(ze), Ee = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Ee.node;
const Re = B(Ee), Ye = {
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
Ye.node;
const Na = B(Ye), _e = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
_e.node;
const Ve = B(_e), Ue = {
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
Ue.node;
const Ke = B(Ue), Ge = {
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
Ge.node;
const ka = B(Ge), Xe = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
Xe.node;
const Sa = B(Xe);
function C({ id: t, label: n, help: i, error: r, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: t, children: n }),
    l,
    i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: i }),
    /* @__PURE__ */ e.jsx(P, { message: r })
  ] });
}
function P({ message: t }) {
  return t ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: t }) : null;
}
function E({ id: t, label: n, help: i, checked: r, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(s.Switch, { id: t, checked: r, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(s.Label, { htmlFor: t, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: i })
    ] })
  ] });
}
function z({ value: t, onChange: n, error: i }) {
  return /* @__PURE__ */ e.jsx(C, { id: "reason", label: a("Reason"), error: i, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "reason", rows: 2, maxLength: 250, value: t, "aria-invalid": i !== void 0, onChange: (r) => n(r.target.value) }) });
}
function T({ children: t }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(ka, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: t })
  ] });
}
function qe(t, n, i) {
  const r = JSON.stringify(n), [l, o] = S.useState(null);
  return S.useEffect(() => {
    const d = new AbortController(), p = window.setTimeout(async () => {
      try {
        const c = document.cookie.split("; ").find((h) => h.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", x = await fetch(t, {
          method: "POST",
          body: r,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(c) }
        });
        o({ body: r, errors: i, said: x.ok ? { ...await x.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: r, errors: i, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(p), d.abort();
    };
  }, [t, r, i]), l?.body === r && l.errors === i ? l.said : null;
}
function G(t, n, i) {
  return qe(t, n, i);
}
function fe({ impact: t, labels: n }) {
  const i = Object.entries(t ?? {});
  return i.length > 0 ? /* @__PURE__ */ e.jsx(T, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([r, l]) => `${n[r] ?? r}: ${l}`).join(", ") }) }) : t === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function W(t) {
  return /^\d+$/.test(t.trim()) ? Number(t) : null;
}
function k(t) {
  const [n = 0, i = 1, r = 1] = t.split("-").map(Number);
  return new Date(n, i - 1, r).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Ta = ({ limits: t, features: n, customers: i }) => ({
  limits: Object.fromEntries(t.map(({ key: r, value: l }) => [r, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(t.filter(({ open: r }) => r !== null).map(({ key: r, open: l }) => [r, l === !0])),
  features: Object.fromEntries(n.map(({ key: r, state: l }) => [r, l])),
  customers: i,
  reason: ""
}), Da = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Ia(t) {
  return /* @__PURE__ */ e.jsx($a, { ...t }, t.version);
}
function $a(t) {
  const { version: n, limits: i, features: r, settingsNav: l } = t;
  s.useBreadcrumbs([{ label: a("Settings"), href: w("settings") }, { label: a("Access") }]);
  const o = v.useForm(Ta(t)), d = o.errors, p = {
    version: n,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([u, { to: m, value: y }]) => [u, { to: m, value: W(y) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, c = G(w("saas/access/impact"), p, o.errors), x = () => {
    o.transform((u) => ({ ...p, reason: u.reason, confirmed: c })), o.put(w("settings/access"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(o.isDirty, x);
  const h = (u, m) => o.setData("limits", { ...o.data.limits, [u]: { to: "number", value: "", ...o.data.limits[u], ...m } }), f = (u) => c?.[u] ?? 0;
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: l, current: "access", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), x();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: u, label: m, open: y }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `limit-${u}`, children: m }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.limits[u]?.to, onValueChange: (j) => h(u, { to: j }), children: [
                /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `limit-${u}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              o.data.limits[u]?.to === "number" && /* @__PURE__ */ e.jsx(
                s.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": a("How many :things", { things: m }),
                  value: o.data.limits[u]?.value ?? "",
                  "aria-invalid": d[`limits.${u}.value`] !== void 0,
                  onChange: (j) => h(u, { value: j.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: d[`limits.${u}.to`] ?? d[`limits.${u}.value`] })
          ] }),
          f(u) > 0 && /* @__PURE__ */ e.jsx(T, { children: f(u) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: f(u) }) }),
          y !== null && /* @__PURE__ */ e.jsx(
            E,
            {
              id: `open-${u}`,
              label: a("New ones can be added"),
              help: a("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[u] === !0,
              onChange: (j) => o.setData("open", { ...o.data.open, [u]: j })
            }
          )
        ] }, u)) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:grid saas:gap-5", children: Da().map(({ key: u, label: m, help: y }) => /* @__PURE__ */ e.jsx(
          E,
          {
            id: `customers-${u}`,
            label: m,
            help: y,
            checked: o.data.customers[u] === !0,
            onChange: (j) => o.setData("customers", { ...o.data.customers, [u]: j })
          },
          u
        )) })
      ] }),
      r.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: u, label: m }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `feature-${u}`, children: m }),
            /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.features[u], onValueChange: (y) => o.setData("features", { ...o.data.features, [u]: y }), children: [
              /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `feature-${u}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: d[`features.${u}`] })
          ] }),
          f(u) > 0 && /* @__PURE__ */ e.jsx(T, { children: f(u) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: f(u) }) })
        ] }, u)) })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (u) => o.setData("reason", u), error: d.reason }),
        /* @__PURE__ */ e.jsx(P, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing || c === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function Pa(t) {
  return /* @__PURE__ */ e.jsx(Ba, { ...t }, t.version);
}
function Ba({ version: t, values: n, midtrans: i, plans: r, open: l, waiting: o, held: d, settingsNav: p }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: w("settings") }, { label: a("Billing") }]);
  const c = v.useForm({ ...n, numberDigits: String(n.numberDigits), daysToPay: String(n.daysToPay), reason: "" }), { data: x } = c, h = c.errors, f = { numberFormat: x.numberFormat, numberDigits: W(x.numberDigits), numberYearly: x.numberYearly }, u = qe(w("saas/billing/number"), f, c.errors), m = () => {
    c.transform((j) => ({ ...j, version: t, taxRate: j.taxRate.trim().replace(",", "."), numberDigits: W(j.numberDigits), daysToPay: W(j.daysToPay) })), c.put(w("settings/billing"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(c.isDirty, m);
  const y = (j) => ({
    id: j,
    value: x[j],
    "aria-invalid": h[j] !== void 0,
    onChange: (g) => c.setData(j, g.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: p, current: "billing", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (j) => {
      j.preventDefault(), m();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          E,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: x.billing,
            onChange: (j) => c.setData("billing", j)
          }
        ),
        /* @__PURE__ */ e.jsx(P, { message: h.billing }),
        !r && /* @__PURE__ */ e.jsx(T, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        n.billing && !x.billing && l > 0 && /* @__PURE__ */ e.jsx(T, { children: l === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: l }) }),
        n.billing && !x.billing && d > 0 && /* @__PURE__ */ e.jsx(T, { children: d === 1 ? a("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : a(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: d }) }),
        /* @__PURE__ */ e.jsx(C, { id: "daysToPay", label: a("Days to pay"), help: a("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: h.daysToPay, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...y("daysToPay") }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              E,
              {
                id: "bankTransfer",
                label: a("Bank transfer"),
                help: a("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: x.bankTransfer,
                onChange: (j) => c.setData("bankTransfer", j)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: h.bankTransfer }),
            n.bankTransfer && !x.bankTransfer && o > 0 && /* @__PURE__ */ e.jsx(T, { children: o === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: o }) })
          ] }),
          /* @__PURE__ */ e.jsx(C, { id: "bankName", label: a("Bank"), error: h.bankName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...y("bankName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankNumber", label: a("Account number"), error: h.bankNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...y("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankHolder", label: a("Account holder"), error: h.bankHolder, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...y("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: h.bankInstructions, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, ...y("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "proofEmail", label: a("Mail for each payment that waits to (optional)"), help: a("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: h.proofEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...y("proofEmail") }) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5", children: [
            /* @__PURE__ */ e.jsx(
              E,
              {
                id: "midtrans",
                label: "Midtrans",
                help: a("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),
                checked: x.midtrans,
                onChange: (j) => c.setData("midtrans", j)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: h.midtrans }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: i.hasKey ? i.sandbox ? a("The key is on the server, and Midtrans is set to its sandbox.") : a("The key is on the server, and Midtrans is set to production.") : a("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.") }),
            i.hasKey && i.problem && /* @__PURE__ */ e.jsx(T, { children: i.problem }),
            i.hasKey && i.sandbox && x.midtrans && /* @__PURE__ */ e.jsx(T, { children: a("The sandbox is for trying out: customers get a plan without paying real money.") }),
            n.midtrans && !x.midtrans && /* @__PURE__ */ e.jsx(T, { children: a("Who has a page of Midtrans open can still pay on it, and that counts.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "sellerName", label: a("Name"), error: h.sellerName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...y("sellerName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerTaxNumber", label: a("Tax number"), error: h.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, ...y("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerAddress", label: a("Address"), error: h.sellerAddress, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 3, maxLength: 500, ...y("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: h.sellerEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...y("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: h.taxRate, children: /* @__PURE__ */ e.jsx(s.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...y("taxRate") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: x.taxIncluded ? "included" : "added", onValueChange: (j) => c.setData("taxIncluded", j === "included"), children: [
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
          /* @__PURE__ */ e.jsxs(C, { id: "numberFormat", label: a("Format"), error: h.numberFormat ?? u?.problem, children: [
            /* @__PURE__ */ e.jsx(s.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...y("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: u?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([j, g]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: j }),
            /* @__PURE__ */ e.jsx("dd", { children: g })
          ] }, j)) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: h.numberDigits, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...y("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: x.numberYearly ? "yearly" : "never", onValueChange: (j) => c.setData("numberYearly", j === "yearly"), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: x.reason, onChange: (j) => c.setData("reason", j), error: h.reason }),
        /* @__PURE__ */ e.jsx(P, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function M({ list: t, columns: n, empty: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Table, { children: [
      /* @__PURE__ */ e.jsx(s.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(s.TableRow, { children: n.map((r) => /* @__PURE__ */ e.jsx(s.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: r.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: r.label }) : r.label }, r.label)) }) }),
      /* @__PURE__ */ e.jsxs(s.TableBody, { className: "saas:max-lg:block", children: [
        t.rows.map((r) => /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((l, o) => {
          const d = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(s.TableCell, { className: d ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: l.cell(r) })
          ] }, l.label);
        }) }, r.id)),
        t.rows.length === 0 && /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(s.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: i }) })
      ] })
    ] }),
    t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: t.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: t.page, pages: t.pages }) }),
        /* @__PURE__ */ e.jsx(ve, { href: t.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(va, {}) }),
        /* @__PURE__ */ e.jsx(ve, { href: t.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(We, {}) })
      ] })
    ] })
  ] });
}
function ve({ href: t, label: n, children: i }) {
  return t === null ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: i }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: t, preserveScroll: !0, "aria-label": n, children: i }) });
}
function R({ active: t, state: n }) {
  return /* @__PURE__ */ e.jsx(s.Badge, { variant: t ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function he(t) {
  return t.length === 0 ? a("The same as everyone") : t.map(({ label: n, feature: i, value: r }) => `${n}: ${i ? _(r === 1) : Y(r)}`).join(", ");
}
const I = (t, n) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: n, maximumFractionDigits: 0 }).format(t), Y = (t) => t === null ? a("Unlimited") : String(t), _ = (t) => a(t ? "On" : "Off");
function X({ total: t, inUse: n }) {
  return t === n ? String(t) : a(":used of :total in use", { used: n, total: t });
}
function L(t) {
  switch (t) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function Ha({ query: t, holds: n, entities: i, customers: r }) {
  s.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (o) => {
    const d = { ...t, ...o };
    v.router.get(w("saas/customers"), { ...d.search && { search: d.search }, ...d.show && { show: d.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: t.search, onSearch: (o) => l({ search: o }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: t.show ?? "all", onValueChange: (o) => l({ show: o === "own" || o === "held" ? o : null }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("Who to show"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("With limits set by staff") }),
          (n || t.show === "held") && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "held", children: a("Paid plan is over, but stays") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: r, empty: t.search || t.show ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }),
          o.email !== o.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: o.email })
        ] })
      },
      { label: a("Plan"), cell: (o) => o.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (o) => o.workspaces },
      ...i.map((o) => ({ label: o.label, cell: (d) => X(d.usage[o.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (o) => o.own ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: o.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
function je({ customer: t, link: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${t.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: t.name }) : t.name,
    t.on && ` (${a("on the invoice: :name", { name: t.on })})`
  ] });
}
function ee({ status: t }) {
  switch (t) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("No longer valid") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("To be paid") });
  }
}
function ie({ method: t, status: n, mine: i = !1 }) {
  switch (t === "midtrans" ? `online ${n}` : n) {
    case "online paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Paid") });
    case "online failed":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Not paid") });
    case "online pending":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("Not paid yet") });
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Approved") });
    case "online review":
    case "review":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a(i ? "We look at it" : "To review") });
    case "online refunded":
    case "refunded":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Paid back") });
    case "failed":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Rejected or replaced") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("No proof yet") });
  }
}
const Qe = (t) => t === "midtrans" ? "Midtrans" : a("Bank transfer");
function Je({ list: t, mine: n, link: i }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: t.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      i ? /* @__PURE__ */ e.jsx(v.Link, { href: i(r.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: I(r.amount, r.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: I(r.amount, r.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        k(r.day),
        " · ",
        Qe(r.method)
      ] }),
      r.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a("Paid back: :amount", { amount: I(r.refunded, r.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(ie, { method: r.method, status: r.status, mine: n })
  ] }, r.id)) });
}
function Z({ facts: t }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: t.map(([n, i]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: i })
  ] }, n)) });
}
const q = ({ plan: t, interval: n }) => n === "year" ? a(":plan, for a year", { plan: t }) : a(":plan, for a month", { plan: t });
function le({ href: t, number: n }) {
  return /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: t, target: "_blank", rel: "noopener", "aria-label": a("Open :number to read or print", { number: n }), children: /* @__PURE__ */ e.jsx(Na, {}) }) });
}
function Ze(t) {
  return [
    { label: a("What it is for"), cell: q },
    { label: a("Total"), cell: (n) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: I(n.total, n.currency) }) },
    { label: a("Date"), cell: (n) => k(n.issued) },
    { label: a("State"), cell: (n) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(ee, { status: n.status }),
      n.status === "open" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("By :day", { day: k(n.due) }) })
    ] }) },
    { label: a("Print"), action: !0, cell: (n) => /* @__PURE__ */ e.jsx(le, { href: t(n), number: n.number }) }
  ];
}
const ge = (t) => a(t === "year" ? "By the year" : "By the month");
function se(t) {
  switch (t) {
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
function U({ label: t, value: n, action: i, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: t }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: n }),
      r && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r })
    ] }),
    i
  ] });
}
function Q({ shown: t, name: n, label: i = a("Change"), onClick: r }) {
  return t ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", "aria-label": n, onClick: r, children: i }) : null;
}
function ue({ own: t, said: n }) {
  const i = { said: n, until: t.until ? k(t.until) : "", by: t.by ?? a("the system"), on: t.on ? k(t.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: t.until ? a("Set to :said until :until, by :by on :on.", i) : a("Set to :said with no end date, by :by on :on.", i) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: t.reason }) })
  ] });
}
function Fa({ plan: t, off: n, products: i, grace: r, may: l, self: o, onChange: d, onGrace: p }) {
  const c = (u) => l[u] && !o && !n, x = me(t), h = l.plan && !i.some((u) => u.active), f = se(t?.status ?? "");
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Plan") }),
      /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      n && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: a("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        U,
        {
          label: a("Plan"),
          value: t ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            t.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              ge(t.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(Q, { shown: c("plan") && !h, name: ea(t), label: me(t) ? void 0 : a("Give a plan"), onClick: () => d("plan") }),
          children: h ? a("There is no plan to give yet. Make one on the Plans page.") : !x && a("They have what everyone has.")
        }
      ),
      t && /* @__PURE__ */ e.jsx(U, { label: a("Status"), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: f.variant, children: f.label }), action: /* @__PURE__ */ e.jsx(Q, { shown: c("status"), name: J(a("Status")), onClick: () => d("status") }), children: t.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      t && x && /* @__PURE__ */ e.jsxs(
        U,
        {
          label: t.status === "grace" ? a("End of grace") : a("End date"),
          value: xe(t) === null ? a("No end date") : k(xe(t) ?? ""),
          action: /* @__PURE__ */ e.jsx(Q, { shown: c("dates"), name: J(a("End date")), onClick: () => d("dates") }),
          children: [
            t.status === "grace" && t.end && `${a("The period ended on :day.", { day: k(t.end) })} `,
            t.cancelled && `${a("Cancelled by the customer.")} `,
            Wa(t)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(U, { label: a("Days of grace"), value: String(r.days), action: /* @__PURE__ */ e.jsx(Q, { shown: l.grace && !o, name: J(a("Days of grace")), onClick: p }), children: r.own ? /* @__PURE__ */ e.jsx(ue, { own: r.own, said: String(r.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const J = (t) => a("Change :name", { name: t }), me = (t) => t !== null && t.status !== "ended", ea = (t) => me(t) ? J(a("Plan")) : a("Give a plan");
function Wa({ then: t, chosen: n }) {
  switch (t) {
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
const xe = (t) => t?.status === "grace" ? t.graceEnd : t?.end ?? null;
function Ma({ what: t, customer: n, plan: i, version: r, products: l, suggested: o, labels: d, onClose: p }) {
  const c = l.filter((N) => N.active), x = c.find((N) => N.id === i?.next) ?? c[0], h = w(`saas/customers/${n.id}/plan/${t}`), f = v.useForm({
    product: x?.id ?? 0,
    interval: x?.intervals.find((N) => N === i?.interval) ?? x?.intervals[0] ?? "",
    forever: !1,
    to: i?.status === "active" ? "ended" : "active",
    until: t === "dates" && xe(i) || o,
    reason: ""
  }), { data: u } = f, m = f.errors, y = t === "plan" ? { product: u.product, interval: u.interval, forever: u.forever } : t === "status" ? { to: u.to } : { until: u.until }, j = G(`${h}/impact`, y, f.errors), g = c.find((N) => N.id === u.product), D = l.find((N) => N.id === i?.next), $ = t === "plan" ? a("Plan") : t === "status" ? a("Status") : i?.status === "grace" ? a("End of grace") : a("End date"), H = (N) => {
    const O = c.find((A) => A.id === N)?.intervals ?? [];
    f.setData((A) => ({ ...A, product: N, interval: O.includes(A.interval) ? A.interval : O[0] ?? "" }));
  }, b = (N) => {
    N.preventDefault(), f.transform(({ reason: O }) => ({ ...y, version: r, reason: O, confirmed: j })), f.post(h, { preserveScroll: !0, onSuccess: p });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (N) => N || p(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: t === "plan" ? ea(i) : J($) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: i ? a("For :customer. Now: :state.", { customer: n.name, state: `${i.name} (${se(i.status).label})` }) : a("For :customer, who has no plan now.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: b, className: "saas:grid saas:gap-4", children: [
      t === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: m.product, help: g && a("Includes: :things. The rest is the same as for everyone.", { things: he(g.includes) }), children: /* @__PURE__ */ e.jsx(K, { id: "product", value: String(u.product), onChange: (N) => H(Number(N)), options: c.map((N) => [String(N.id), N.name]) }) }),
        /* @__PURE__ */ e.jsxs(C, { id: "interval", label: a("Period"), error: m.interval, help: u.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !u.forever && /* @__PURE__ */ e.jsx(K, { id: "interval", value: u.interval, onChange: (N) => f.setData("interval", N), options: (g?.intervals ?? []).map((N) => [N, ge(N)]) }),
          /* @__PURE__ */ e.jsx(ye, { checked: u.forever, onChange: (N) => f.setData("forever", N) })
        ] })
      ] }),
      t === "status" && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "to",
          label: a("Set to"),
          error: m.to,
          help: u.to === "ended" ? a("They have what everyone has from now on.") : D && a("A new period begins, with what :plan includes now: :things.", { plan: D.name, things: he(D.includes) }),
          children: /* @__PURE__ */ e.jsx(K, { id: "to", value: u.to, onChange: (N) => f.setData("to", N), options: [
            ...i?.status === "active" ? [] : [["active", se("active").label]],
            ...i?.status === "ended" ? [] : [["ended", se("ended").label]]
          ] })
        }
      ),
      t === "dates" && /* @__PURE__ */ e.jsxs(C, { id: "until", label: a("Last day"), error: m.until, children: [
        u.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: u.until, invalid: m.until !== void 0, onChange: (N) => f.setData("until", N ?? o) }),
        i?.status === "active" && /* @__PURE__ */ e.jsx(ye, { checked: u.until === null, onChange: (N) => f.setData("until", N ? null : i.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(fe, { impact: j, labels: d }),
      /* @__PURE__ */ e.jsx(z, { value: u.reason, onChange: (N) => f.setData("reason", N), error: m.reason }),
      /* @__PURE__ */ e.jsx(P, { message: m.confirmed ?? (t === "status" ? void 0 : m.to) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: p, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: f.processing || j === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function K({ id: t, value: n, options: i, empty: r, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(s.Select, { value: n, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: t, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, { placeholder: r }) }),
    /* @__PURE__ */ e.jsx(s.SelectContent, { children: i.map(([o, d]) => /* @__PURE__ */ e.jsx(s.SelectItem, { value: o, children: d }, o)) })
  ] });
}
function ye({ checked: t, onChange: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: t, onCheckedChange: n }),
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Aa({ mayMake: t, ...n }) {
  const { invoices: i, customer: r, plan: l } = n, [o, d] = S.useState(!1), p = n.products.filter((c) => (c.active || c.id === l?.next && l.status !== "ended") && c.prices.some((x) => x !== null && x > 0));
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoices") }) }),
    i && /* @__PURE__ */ e.jsx(s.CardContent, { children: i.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: i.map((c) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/invoices/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          q(c),
          " · ",
          I(c.total, c.currency),
          " · ",
          k(c.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ee, { status: c.status })
    ] }, c.id)) }) }),
    (t && p.length > 0 || (i?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      t && p.length > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => d(!0), children: a("Make an invoice") }),
      i && i.length > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: `${w("saas/invoices")}?search=${encodeURIComponent(r.email)}`, children: a("See all of them") }) })
    ] }),
    o && /* @__PURE__ */ e.jsx(Oa, { ...n, sold: p, onClose: () => d(!1) })
  ] });
}
function Oa({ customer: t, plan: n, version: i, sold: r, onClose: l }) {
  const o = r.find((j) => j.id === n?.next) ?? r[0], d = (j) => j?.intervals.filter((g, D) => (j.prices[D] ?? 0) > 0) ?? [], p = (j, g) => ({ product: j?.id ?? 0, interval: d(j).find((D) => D === g) ?? d(j)[0] ?? "" }), c = v.useForm({ ...p(o, n?.nextInterval), reason: "" }), { data: x } = c, h = c.errors, f = r.find((j) => j.id === x.product), u = f?.prices[f.intervals.indexOf(x.interval)] ?? 0, m = n !== null && n.status !== "ended" && n.end !== null && n.next === x.product && n.nextInterval === x.interval, y = (j) => {
    j.preventDefault(), c.transform((g) => ({ ...g, version: i })), c.post(w(`saas/customers/${t.id}/invoices`), { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (j) => j || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Make an invoice") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: y, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: h.product, children: /* @__PURE__ */ e.jsx(
        K,
        {
          id: "product",
          value: String(x.product),
          options: r.map((j) => [String(j.id), j.name]),
          onChange: (j) => c.setData((g) => ({ ...g, ...p(r.find((D) => D.id === Number(j)), g.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "interval",
          label: a("Period"),
          error: h.interval,
          help: a(m ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(K, { id: "interval", value: x.interval, onChange: (j) => c.setData("interval", j), options: d(f).map((j) => [j, ge(j)]) })
        }
      ),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("Price: :price. Tax is counted as in Settings → Billing.", { price: I(u, f?.currency ?? "IDR") }) }),
      /* @__PURE__ */ e.jsx(z, { value: x.reason, onChange: (j) => c.setData("reason", j), error: h.reason ?? h.to }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function La({ customer: t, plan: n, version: i, products: r, grace: l, limits: o, features: d, invoices: p, suggested: c, workspaces: x, may: h, self: f, plansOff: u }) {
  s.useBreadcrumbs([{ label: a("Customers"), href: w("saas/customers") }, { label: t.name }]);
  const [m, y] = S.useState(null), [j, g] = S.useState(null), D = Object.fromEntries(o.map((b) => [b.key, b.label])), $ = (b) => /* @__PURE__ */ e.jsx(Q, { shown: h.override && !f, name: a("Change :name", { name: b.label }), onClick: () => y(b) }), H = { key: "grace_days", label: a("Days of grace"), ...l };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: t.name,
        description: t.email === t.name ? void 0 : t.email,
        back: { href: w("saas/customers"), label: a("Back to customers") },
        menu: h.log ? [{ label: a("What staff changed"), href: w(`activity?type=customer&subject=${t.id}`), icon: /* @__PURE__ */ e.jsx(Ve, {}) }] : void 0
      }
    ),
    f && (h.override || h.plan || h.dates || h.status || h.grace) && /* @__PURE__ */ e.jsx(T, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Fa, { plan: n, off: u, products: r, grace: l, may: h, self: f, onChange: g, onGrace: () => y(H) }),
    (p !== null || h.invoice) && /* @__PURE__ */ e.jsx(Aa, { invoices: p, customer: t, plan: n, version: i, products: r, mayMake: h.invoice && !f }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((b) => /* @__PURE__ */ e.jsx(
        U,
        {
          label: b.label,
          action: $(b),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: Y(b.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: X(b) })
            ] })
          ] }),
          children: b.own ? /* @__PURE__ */ e.jsx(ue, { own: b.own, said: Y(b.own.value) }) : be(b.plan)
        },
        b.key
      )) })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.map((b) => /* @__PURE__ */ e.jsxs(U, { label: b.label, action: $(b), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: b.on ? "success" : "secondary", children: _(b.on) }), children: [
        b.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        b.own ? /* @__PURE__ */ e.jsx(ue, { own: b.own, said: _(b.own.value === 1) }) : !b.off && be(b.plan)
      ] }, b.key)) })
    ] }),
    x && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(M, { list: x, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (b) => /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/workspaces/${b.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: b.name }) },
        { label: a("Their role"), cell: (b) => L(b.role) },
        { label: a("State"), cell: (b) => /* @__PURE__ */ e.jsx(R, { ...b }) }
      ] })
    ] }),
    m && /* @__PURE__ */ e.jsx(za, { customer: t, item: m, suggested: c, labels: D, onClose: () => y(null) }, m.key),
    j && /* @__PURE__ */ e.jsx(Ma, { what: j, customer: t, plan: n, version: i, products: r, suggested: c, labels: D, onClose: () => g(null) })
  ] });
}
const be = (t) => t === null ? a("Same as everyone") : a("By their plan, :plan", { plan: t });
function za({ customer: t, item: n, suggested: i, labels: r, onClose: l }) {
  const o = "limit" in n ? n : null, d = "days" in n ? n : null, p = "on" in n ? n : null, c = o ? Y(o.free) : d ? String(d.everyone) : _(p?.free === !0), x = "plan" in n ? n.plan : null, h = w(`saas/customers/${t.id}/limits`), f = v.useForm({
    key: n.key,
    to: p ? p.on ? "off" : "on" : "number",
    value: String(o?.limit ?? d?.days ?? ""),
    until: d ? null : i,
    reason: ""
  }), u = f.errors, m = { key: f.data.key, to: f.data.to, value: W(f.data.value), until: f.data.until }, y = G(`${h}/impact`, m, f.errors), j = (g) => {
    g.preventDefault(), f.transform((D) => ({ ...D, ...m, confirmed: y })), f.post(h, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (g) => g || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: o ? a("For :customer. May have now: :limit. Has: :count.", { customer: t.name, limit: Y(o.limit), count: X(o) }) : a("For :customer. Now: :state.", { customer: t.name, state: d ? d.days : _(p?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: j, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "to", label: a(o ? "May have" : "Set to"), help: d && a("It counts for grace that begins later. For grace that is running, change its end date."), error: u.to, children: /* @__PURE__ */ e.jsxs(s.Select, { value: f.data.to, onValueChange: (g) => f.setData("to", g), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          p ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
            o && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: x === null ? a("Same as everyone (:default)", { default: c }) : a("As in their plan, :plan (:default)", { plan: x, default: c }) })
        ] })
      ] }) }),
      f.data.to === "number" && /* @__PURE__ */ e.jsx(C, { id: "value", label: a(d ? "How many days" : "How many"), error: u.value, children: /* @__PURE__ */ e.jsx(
        s.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: f.data.value,
          "aria-invalid": u.value !== void 0,
          onChange: (g) => f.setData("value", g.target.value)
        }
      ) }),
      f.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        C,
        {
          id: "until",
          label: a("Last day"),
          error: u.until,
          help: f.data.until === null ? a("It stays until staff change it.") : x === null ? a("After that it is the same as everyone again: :default.", { default: c }) : a("After that their plan counts again, :plan: :default.", { plan: x, default: c }),
          children: [
            f.data.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: f.data.until, invalid: u.until !== void 0, onChange: (g) => f.setData("until", g ?? i) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: f.data.until === null, onCheckedChange: (g) => f.setData("until", g ? null : i) }),
              /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(fe, { impact: y, labels: r }),
      /* @__PURE__ */ e.jsx(z, { value: f.data.reason, onChange: (g) => f.setData("reason", g), error: u.reason }),
      /* @__PURE__ */ e.jsx(P, { message: u.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: f.processing || y === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function aa() {
  const t = v.useForm({ name: "" }), n = (i) => {
    i.preventDefault(), t.post(w("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: t.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: t.data.name, "aria-invalid": t.errors.name !== void 0, onChange: (i) => t.setData("name", i.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: t.processing, children: a("Make workspace") }) })
  ] });
}
function Ea({ name: t, workspaces: n, more: i, things: r, waiting: l, creating: o }) {
  const d = r.every((p) => p.total === 0);
  return n.length === 0 ? /* @__PURE__ */ e.jsx(Ra, { name: t, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Hello, :name", { name: t }) }),
    l && /* @__PURE__ */ e.jsxs(T, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(v.Link, { href: w("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    r.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: r.map((p) => /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: p.label }),
        d && p.create && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: X(p) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          p.list && p.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: p.list, children: a("Open") }) }),
          p.create && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(v.Link, { href: p.create, children: [
            /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, p.key)) }),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((p) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(v.Link, { href: w(`workspaces/${p.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: p.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: L(p.role) })
          ] }),
          !p.active && /* @__PURE__ */ e.jsx(R, { ...p }),
          /* @__PURE__ */ e.jsx(We, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, p.id)),
        i > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(v.Link, { href: w("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: i }) }) })
      ] })
    ] })
  ] });
}
function Ra({ name: t, creating: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Welcome, :name", { name: t }), description: n.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    n.may ? /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(aa, {}) })
    ] }) : /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(s.CardDescription, { children: [
        n.why,
        " ",
        a("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    n.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function Ya({ query: t, invoices: n, may: i }) {
  s.useBreadcrumbs([{ label: a("Invoices") }]);
  const r = (l) => {
    const o = { ...t, ...l };
    v.router.get(w("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: t.search, onSearch: (l) => r({ search: l }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: t.status ?? "all", onValueChange: (l) => r({ status: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-48", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All invoices") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "open", children: a("To be paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "paid", children: a("Paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "void", children: a("No longer valid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: n, empty: t.search || t.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/invoices/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(je, { customer: l.customer, link: i.customers }) })
        ] })
      },
      ...Ze((l) => w(`saas/invoices/${l.id}/print`))
    ] }) })
  ] });
}
function F({ title: t, action: n, destructive: i = !1, ready: r = !0, back: l = a("Cancel"), more: o, onClose: d, send: p, children: c }) {
  const [x, h] = S.useState(!1), [f, u] = S.useState(), m = () => {
    h(!0), p({ preserveScroll: !0, onSuccess: d, onError: (y) => u(Object.values(y)[0]), onFinish: () => h(!1) });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (y) => y || d(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: t }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: c })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(P, { message: f }),
    /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: d, children: l }),
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: i ? "destructive" : "default", disabled: x || !r, onClick: m, children: n })
    ] })
  ] }) });
}
function _a({ invoice: t, customer: n, payments: i, may: r }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: w("saas/invoices") }, { label: t.number }]);
  const [l, o] = S.useState(!1), [d, p] = S.useState(""), c = w(`saas/invoices/${t.id}`), x = (h, f, u) => h ? [[f, u]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: t.number, description: q(t), actions: /* @__PURE__ */ e.jsx(le, { href: `${c}/print`, number: t.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Z, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(ee, { status: t.status })],
          [a("Total"), I(t.total, t.currency)],
          [a("Customer"), /* @__PURE__ */ e.jsx(je, { customer: n, link: r.customers })],
          [a("Date"), k(t.issued)],
          ...x(t.status === "open", a("To be paid by"), k(t.due)),
          ...x(t.paid, a("Paid on"), k(t.paid ?? "")),
          ...x(t.voided, a("No longer valid since"), k(t.voided ?? "")),
          ...x(t.start && t.end, a("Period"), `${k(t.start ?? "")} – ${k(t.end ?? "")}`),
          ...x(t.status === "paid" && !t.end, a("Period"), a("After the one they have")),
          ...x(t.credit, a("Taken off for days not used"), I(t.credit, t.currency)),
          ...x(t.credited, a("Taken off a later invoice"), I(t.credited, t.currency))
        ] }) }),
        r.void && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => o(!0), children: a("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Payments") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: i.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No payments yet.") }) : /* @__PURE__ */ e.jsx(Je, { list: i, link: r.payments ? (h) => w(`saas/payments/${h}`) : void 0 }) })
      ] })
    ] }),
    l && /* @__PURE__ */ e.jsxs(
      F,
      {
        title: a("Make :number void?", { number: t.number }),
        action: a("Make it void"),
        destructive: !0,
        onClose: () => o(!1),
        more: /* @__PURE__ */ e.jsx(z, { value: d, onChange: p }),
        send: (h) => v.router.post(`${c}/void`, { reason: d }, h),
        children: [
          a("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          t.renews && a("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function Va({ title: t, text: n, invitation: i }) {
  const [r, l] = S.useState(!1), [o, d] = S.useState(), p = () => {
    l(!0), v.router.post(i?.accept ?? "", {}, { onError: (c) => d(Object.values(c)[0]), onFinish: () => l(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: t }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: i ? `${a(":name would like to work with you there.", { name: i.by })} ${i.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : n })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(P, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: i ? /* @__PURE__ */ e.jsx(s.Button, { disabled: r, onClick: p, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: w(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function Ua({ url: t, invoices: n }) {
  return s.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: n, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (i) => /* @__PURE__ */ e.jsx(v.Link, { href: `${t}/${i.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.number }) }, ...Ze((i) => `${t}/${i.id}/print`)] }) })
  ] });
}
function Ka({ invoice: t, shorter: n, list: i, payment: r, history: l, takesProof: o, midtrans: d, maxKilobytes: p, ask: c, impersonating: x }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: i }, { label: t.number }]);
  const h = `${i}/${t.id}`, f = I(t.total, t.currency), u = l.reduce((D, $) => D + $.refunded, 0), m = t.status === "open" && r?.status === "failed", y = d.state === "review", j = t.status === "open" && o && r?.account;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: t.number, description: q(t), actions: /* @__PURE__ */ e.jsx(le, { href: `${h}/print`, number: t.number }) }),
    x && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Z, { facts: [
          [a("State"), y ? /* @__PURE__ */ e.jsx(ie, { method: "midtrans", status: "review", mine: !0 }) : /* @__PURE__ */ e.jsx(ee, { status: t.status })],
          [a("Total"), f],
          [a("Date"), k(t.issued)],
          ...t.status === "open" && !y ? [[a("To be paid by"), k(t.due)]] : [],
          ...t.start && t.end ? [[a("Period"), `${k(t.start)} – ${k(t.end)}`]] : []
        ] }) })
      ] }),
      d.offered && /* @__PURE__ */ e.jsx(Ga, { url: `${h}/midtrans`, total: f, state: d.state, disabled: x }),
      j && r?.account && /* @__PURE__ */ e.jsxs(s.Card, { className: d.offered ? "saas:lg:col-span-2" : void 0, children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: d.offered ? a("Or pay by bank transfer") : a("Pay by bank transfer") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Transfer exactly this amount, and put the number of the invoice in the message.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(Z, { facts: [
            [a("Amount"), /* @__PURE__ */ e.jsx(de, { text: String(t.total), shown: f })],
            [a("Bank"), r.account.bank],
            [a("Account number"), /* @__PURE__ */ e.jsx(de, { text: r.account.number })],
            [a("Account holder"), r.account.holder],
            [a("Message"), /* @__PURE__ */ e.jsx(de, { text: t.number })]
          ] }),
          r.account.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r.account.instructions })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What happens next") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: g() })
        ] }),
        (m || r?.message) && /* @__PURE__ */ e.jsx(s.CardContent, { children: m ? /* @__PURE__ */ e.jsxs(T, { children: [
          /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
          r?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r.message })
        ] }) : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r?.message }) }),
        n > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: n }) }) }),
        o && !x && /* @__PURE__ */ e.jsx(Xa, { url: `${h}/proof`, maxKilobytes: p }),
        t.status === "open" && t.credit > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a(":credit came off for days you paid and would not use. If you pay later than the day of this invoice, the new period is shorter by the days you used until then.", { credit: I(t.credit, t.currency) }) }) }),
        r?.hasProof && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${h}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) }) })
      ] }),
      l.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your payments") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Je, { list: l, mine: !0 }) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      /* @__PURE__ */ e.jsx("a", { href: `mailto:${c}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: c })
    ] })
  ] });
  function g() {
    switch (!0) {
      case (t.status === "paid" && u > 0):
        return a("Nothing. We have your payment, and sent you back :amount.", { amount: I(u, t.currency) });
      case (t.status === "paid" && !t.end):
        return a("Nothing. We have your payment. Your next period of :plan starts when the one you have ends.", { plan: t.plan });
      case t.status === "paid":
        return a("Nothing. We have your payment, and you have :plan until :day.", { plan: t.plan, day: k(t.end ?? "") });
      case y:
        return a("Midtrans told us about your payment, and somebody has to look at it. You need not do anything, and please do not pay again.");
      case r?.status === "review":
        return a("You sent a proof on :day. We look whether the money is there, and send you a mail.", { day: k(r?.day ?? "") });
      case t.status === "void":
        return a("Nothing. This invoice is no longer valid, so do not pay it.");
      case (d.offered && o):
        return a("Pay online, and your plan starts by itself. Or transfer the money, and send a picture or PDF of the transfer here. Do only one of the two.");
      case d.offered:
        return a("Pay online, and your plan starts by itself, mostly within a few minutes.");
      case o:
        return a("Send a picture or PDF of the transfer here. We look whether the money is there, and send you a mail.");
      default:
        return a("You cannot send another proof here. Ask us how to go on.");
    }
  }
}
function Ga({ url: t, total: n, state: i, disabled: r }) {
  const l = v.useForm({});
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Pay online") }),
      /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.") })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
      i === "chosen" && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.") }),
      l.errors.midtrans && /* @__PURE__ */ e.jsx(T, { children: l.errors.midtrans }),
      /* @__PURE__ */ e.jsx(s.Button, { className: "saas:w-full saas:sm:w-fit", disabled: r || l.processing, onClick: () => l.post(t, { preserveScroll: !0 }), children: i === null ? a("Pay :amount", { amount: n }) : a("Open the payment page again") })
    ] })
  ] });
}
function Xa({ url: t, maxKilobytes: n }) {
  const i = v.useForm({ proof: null }), r = i.data.proof !== null && i.data.proof.size > n * 1024, l = Math.round(n / 102.4) / 10;
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:contents", onSubmit: (o) => {
    o.preventDefault(), i.post(t, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(
      C,
      {
        id: "proof",
        label: a("Proof of the transfer"),
        help: a("JPG, PNG, WebP or PDF, :size MB at most.", { size: l }),
        error: r ? a("This file is too large. It can have :size MB at most.", { size: l }) : i.errors.proof,
        children: /* @__PURE__ */ e.jsx(s.Input, { id: "proof", type: "file", accept: "image/jpeg,image/png,image/webp,application/pdf", className: "saas:max-w-md", onChange: (o) => {
          i.clearErrors(), i.setData("proof", o.target.files?.[0] ?? null);
        } })
      }
    ) }),
    /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: i.processing || i.data.proof === null || r, children: a("Send the proof") }) })
  ] });
}
function de({ text: t, shown: n = t }) {
  const [i, r] = S.useState(!1), l = async () => {
    await navigator.clipboard?.writeText(t), r(!0), window.setTimeout(() => r(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-1 saas:tabular-nums", children: [
    n,
    /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-7", "aria-label": i ? a("Copied") : a("Copy :text", { text: n }), onClick: l, children: i ? /* @__PURE__ */ e.jsx(ga, {}) : /* @__PURE__ */ e.jsx(ya, {}) })
  ] });
}
function qa({ workspaces: t, creating: n }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [i, r] = S.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: a("Workspaces"),
        description: n.why ?? a("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(s.Button, { onClick: () => r(!0), children: [
          /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: t, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(v.Link, { href: w(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Your role"), cell: (l) => L(l.role) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(R, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(s.Dialog, { open: i, onOpenChange: r, children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(aa, {})
    ] }) })
  ] });
}
function Qa({ url: t, workspace: n, owner: i, people: r, invitations: l, may: o }) {
  const [d, p] = S.useState(null), c = () => p(null), x = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, h = { ...r, rows: r.page === 1 ? [{ id: 0, ...i, ...x }, ...r.rows] : r.rows, total: r.total + 1 }, f = (m) => [
    ...m.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...m.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...m.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && m.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...m.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], u = h.rows.some((m) => f(m).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(s.Button, { size: "sm", onClick: () => p({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Sa, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(M, { list: h, empty: null, columns: [
        { label: a("Person"), cell: (m) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(Ja, { ...m }),
          m.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: m.by }) })
        ] }) },
        { label: a("Role"), cell: (m) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          L(m.role),
          m.offered && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...u ? [{
          label: a("Actions"),
          action: !0,
          cell: (m) => f(m).length > 0 && /* @__PURE__ */ e.jsx(Ce, { of: m.name, items: f(m).map(({ label: y, what: j }) => ({ label: y, destructive: j === "remove", onSelect: () => p({ what: j, who: m }) })) })
        }] : []
      ] })
    ] }),
    l !== null && l.total > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(M, { list: l, empty: null, columns: [
        { label: a("Email address"), cell: (m) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.email }) },
        { label: a("Role"), cell: (m) => L(m.role) },
        { label: a("Invited by"), cell: (m) => m.by },
        { label: a("Works until"), cell: (m) => m.expired ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Expired") }) : k(m.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (m) => m.remove && /* @__PURE__ */ e.jsx(Ce, { of: m.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => p({ what: "invite", email: m.email, role: m.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => p({ what: "revoke", invitation: m }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(Za, { url: t, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: c }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(F, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: c, send: (m) => v.router.delete(`${t}/people/${d.invitation.id}`, m), children: a("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(F, { title: a("Remove :name?", { name: d.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: c, send: (m) => v.router.delete(`${t}/people/${d.who.id}`, m), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: n }),
      we(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(F, { title: a("Make :name a workspace admin?", { name: d.who.name }), action: a("Make workspace admin"), onClose: c, send: (m) => v.router.put(`${t}/people/${d.who.id}`, { role: "admin" }, m), children: a("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(F, { title: a("Make :name a member?", { name: d.who.name }), action: a("Make member"), onClose: c, send: (m) => v.router.put(`${t}/people/${d.who.id}`, { role: "member" }, m), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      we(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(F, { title: a("Offer :workspace to :name?", { workspace: n, name: d.who.name }), action: a("Send the offer"), onClose: c, send: (m) => v.router.post(`${t}/offer`, { member: d.who.id }, m), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(F, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: c, send: (m) => v.router.delete(`${t}/offer`, m), children: a("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const we = (t) => t.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: t.join(", ") })}`;
function Ce({ of: t, items: n }) {
  return /* @__PURE__ */ e.jsxs(s.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(s.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: t }), children: /* @__PURE__ */ e.jsx(ba, {}) }) }),
    /* @__PURE__ */ e.jsx(s.DropdownMenuContent, { align: "end", children: n.map(({ label: i, destructive: r, onSelect: l }) => /* @__PURE__ */ e.jsx(s.DropdownMenuItem, { variant: r ? "destructive" : "default", onSelect: l, children: i }, i)) })
  ] });
}
function Ja({ name: t, email: n, you: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: t }),
    i && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      a("you"),
      ")"
    ] }),
    n && n !== t && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: n })
  ] });
}
function Za({ url: t, admin: n, onClose: i, ...r }) {
  const l = v.useForm({ email: r.email, role: r.role }), o = (d) => {
    d.preventDefault(), l.post(`${t}/invitations`, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (d) => d || i(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address"), error: l.errors.email, children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: l.data.email, "aria-invalid": l.errors.email !== void 0, onChange: (d) => l.setData("email", d.target.value) }) }),
      n && /* @__PURE__ */ e.jsx(C, { id: "role", label: a("Role"), error: l.errors.role, help: l.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: l.data.role, onValueChange: (d) => l.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "member", children: L("member") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "admin", children: L("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function es({ workspace: t, role: n, owner: i, people: r, invitations: l, invited: o, offer: d, things: p, may: c }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: w("workspaces") }, { label: t.name }]);
  const [x, h] = S.useState(null), [f, u] = S.useState(), m = w(`workspaces/${t.id}`), y = () => h(null), j = { preserveScroll: !0, onError: (g) => u(Object.values(g)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: t.name,
        back: { href: w("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: L(n) }),
        menu: [
          ...c.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(Ca, {}), onSelect: () => h("rename") }] : [],
          ...c.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(Re, {}), onSelect: () => h("off") }] : [],
          ...c.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(wa, {}), onSelect: () => h("leave") }] : [],
          ...c.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Ke, {}), destructive: !0, onSelect: () => h("delete") }] : []
        ],
        children: !t.active && /* @__PURE__ */ e.jsx(R, { ...t })
      }
    ),
    t.why && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        t.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      c.switchOn && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", className: "saas:mt-3", onClick: () => v.router.post(`${m}/switch`, { on: !0 }, j), children: a("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: k(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(s.Button, { onClick: () => h("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(P, { message: f }),
    p.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: p.map((g) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: g.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: g.total === 0 ? a("Nothing here yet.") : X(g) })
        ] }),
        g.list && g.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: g.list, children: a("Open") }) }),
        g.create && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(v.Link, { href: g.create, children: [
          /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, g.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(Qa, { url: m, workspace: t.name, owner: i, people: r, invitations: l, may: c }),
    x === "rename" && /* @__PURE__ */ e.jsx(as, { name: t.name, url: m, onClose: y }),
    x === "off" && /* @__PURE__ */ e.jsx(F, { title: a("Switch :name off?", { name: t.name }), action: a("Switch off"), onClose: y, send: (g) => v.router.post(`${m}/switch`, { on: !1 }, g), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    x === "leave" && /* @__PURE__ */ e.jsxs(F, { title: a("Leave :name?", { name: t.name }), action: a("Leave"), destructive: !0, onClose: y, send: (g) => v.router.post(`${m}/leave`, {}, g), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    x === "take-over" && /* @__PURE__ */ e.jsx(F, { title: a("Take over :name?", { name: t.name }), action: a("Take it over"), onClose: y, send: (g) => v.router.post(`${m}/take-over`, {}, g), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: i.name }) }),
    x === "delete" && /* @__PURE__ */ e.jsx(F, { title: a("Delete :name?", { name: t.name }), action: a("Delete"), destructive: !0, onClose: y, send: (g) => v.router.delete(m, g), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function as({ name: t, url: n, onClose: i }) {
  const r = v.useForm({ name: t }), l = (o) => {
    o.preventDefault(), r.put(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (o) => o || i(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: r.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, value: r.data.name, "aria-invalid": r.errors.name !== void 0, onChange: (o) => r.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: r.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ss({ query: t, payments: n }) {
  s.useBreadcrumbs([{ label: a("Payments") }]);
  const i = (r) => {
    const l = { ...t, ...r };
    v.router.get(w("saas/payments"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Payments") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payments"), description: a("What customers paid. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: t.search, onSearch: (r) => i({ search: r }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: t.status ?? "all", onValueChange: (r) => i({ status: r === "all" ? null : r }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-60", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All payments") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "review", children: a("To review") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "pending", children: a("Not paid yet") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "paid", children: a("Paid") }),
          t.status === "back" && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "back", children: a("Went back at Midtrans") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "refunded", children: a("Paid back, or a part") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "failed", children: a("Rejected, replaced or not paid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: n, empty: t.search || t.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/payments/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(je, { customer: r.customer, link: !1 }) })
        ] })
      },
      { label: a("What it is for"), cell: q },
      { label: a("Amount"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: I(r.amount, r.currency) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: Qe(r.method) })
      ] }) },
      { label: a("Changed"), cell: (r) => k(r.day) },
      { label: a("State"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(ie, { method: r.method, status: r.status }),
        r.refunded > 0 && r.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("Paid back: :amount", { amount: I(r.refunded, r.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function ts({ payment: t, customer: n, plan: i, labels: r, onClose: l }) {
  const o = w(`saas/payments/${t.id}/refund`), d = t.status === "review", p = v.useForm({ amount: String(t.left), end: "", reason: "" }), { data: c } = p, x = p.errors, h = { amount: W(c.amount), ...t.has && c.end && { end: c.end === "yes" } }, f = G(`${o}/impact`, { end: h.end === !0 }, p.errors), u = (m) => {
    m.preventDefault(), p.transform(({ reason: y }) => ({ ...h, refunded: t.refunded, reason: y, confirmed: f })), p.post(o, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (m) => m || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Money back to :customer", { customer: n }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: t.method === "midtrans" ? a("Give the money back in Midtrans first. Here you only note that it went back, and the customer gets a mail.") : a("Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "amount",
          label: a("How much went back"),
          error: x.amount,
          help: d ? a("All of it, as nobody approved this payment. They get nothing for it.") : a(":amount at most.", { amount: I(t.left, t.currency) }),
          children: /* @__PURE__ */ e.jsx(
            s.Input,
            {
              id: "amount",
              type: "number",
              min: 1,
              max: t.left,
              step: 1,
              inputMode: "numeric",
              required: !0,
              readOnly: d,
              value: c.amount,
              "aria-invalid": x.amount !== void 0,
              onChange: (m) => p.setData("amount", m.target.value)
            }
          )
        }
      ),
      t.has && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "end",
          label: a("What happens with the plan"),
          error: x.end,
          help: t.has === "next" ? a("This paid for the period after the one they have.") : t.has === "credit" ? a("They bought the plan they have now with credit from this payment.") : a("They have :plan now with this payment.", { plan: i }),
          children: /* @__PURE__ */ e.jsx(K, { id: "end", value: c.end, empty: a("Choose"), onChange: (m) => p.setData("end", m), options: t.has === "next" ? [["no", a("They keep the next period")], ["yes", a("The next period doesn't come, and the plan is cancelled")]] : [["no", a("They keep the plan")], ["yes", a("The plan ends now")]] })
        }
      ),
      (t.has === "now" || t.has === "credit") && c.end === "yes" && /* @__PURE__ */ e.jsx(fe, { impact: f, labels: r }),
      /* @__PURE__ */ e.jsx(z, { value: c.reason, onChange: (m) => p.setData("reason", m), error: x.reason }),
      /* @__PURE__ */ e.jsx(P, { message: x.confirmed ?? x.refunded }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: p.processing || f === null || t.has !== null && c.end === "", children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ns({ payment: t, invoice: n, shorter: i, customer: r, has: l, labels: o, may: d }) {
  s.useBreadcrumbs([{ label: a("Payments"), href: w("saas/payments") }, { label: t.invoice }]);
  const [p, c] = S.useState(null), [x, h] = S.useState(!1), [f, u] = S.useState(""), m = w(`saas/payments/${t.id}`), y = I(t.amount, t.currency), j = t.status === "review", g = t.midtrans, D = j && d.review && (g === null || g.replaces || g.came && !g.wentBack && g.ownMode && n.status === "open"), $ = j && d.review && (g === null || g.stuck), H = t.left > 0 && d.refund;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t.invoice }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payment of :number", { number: t.invoice }), description: q(t), actions: d.invoices && /* @__PURE__ */ e.jsx(le, { href: w(`saas/invoices/${n.id}/print`), number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(j && !g ? "Is the money there?" : "Payment") }),
          j && !g && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") }),
          j && g?.came && !g.wentBack && /* @__PURE__ */ e.jsx(s.CardDescription, { children: g.replaces ? a("This invoice was paid twice, and the first payment went back. Approve this one in its place, or give it back.") : n.status === "open" && g.ownMode ? a("The money is at Midtrans, and it could not be settled by itself. Approve it, or give it back.") : a("The money is at Midtrans, and this invoice can't be paid any more. Give it back.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(Z, { facts: [
            [a("State"), /* @__PURE__ */ e.jsx(ie, { method: t.method, status: t.status })],
            [a("Amount"), y],
            ...t.refunded > 0 ? [[a("Paid back"), I(t.refunded, t.currency)]] : [],
            ...t.account ? [[a("To the account"), `${t.account.bank} ${t.account.number}, ${t.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              d.customers ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${r.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: r.name }) : r.name,
              " (",
              r.email,
              ")"
            ] })],
            [a("Name on the invoice"), t.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              d.invoices ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/invoices/${n.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: n.number }) : n.number,
              /* @__PURE__ */ e.jsx(ee, { status: n.status })
            ] })],
            ...n.end ? [[a("Paid until"), k(n.end)]] : []
          ] }),
          t.message && /* @__PURE__ */ e.jsx(C, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: t.message }) }),
          j && l && !g?.replaces && /* @__PURE__ */ e.jsx(T, { children: l.status === "grace" ? l.held ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: l.name }) : a("The period of :plan is over, and they keep it until :day. The new period follows on that one.", { plan: l.name, day: k(l.end ?? "") }) : n.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: l.name, day: k(l.end ?? "") }) : l.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: l.name, day: k(l.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: l.name }) })
        ] }),
        i > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as they kept their plan for that long after the last one ended.", { count: i }) }) }),
        (D || $ || H) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          D && /* @__PURE__ */ e.jsx(s.Button, { onClick: () => c("approve"), children: a("Approve") }),
          $ && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => c("reject"), children: a("Reject") }),
          H && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => h(!0), children: a("Money went back") })
        ] })
      ] }),
      g ? /* @__PURE__ */ e.jsx(rs, { payment: t, online: g, waits: j }) : /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { children: [
          t.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${m}/proof`, alt: a("The proof of :customer", { customer: r.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          t.proof === "pdf" && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, children: a("Download the PDF") }) }),
          t.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: t.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    x && /* @__PURE__ */ e.jsx(ts, { payment: t, customer: r.name, plan: t.plan, labels: o, onClose: () => h(!1) }),
    p && /* @__PURE__ */ e.jsx(
      F,
      {
        title: p === "approve" ? a("Approve :amount?", { amount: y }) : a("Reject this payment?"),
        action: a(p === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: p === "reject",
        onClose: () => c(null),
        more: /* @__PURE__ */ e.jsx(C, { id: "note", label: a(p === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "note", rows: 3, maxLength: 500, value: f, onChange: (b) => u(b.target.value) }) }),
        send: (b) => v.router.post(`${m}/${p}`, { note: f }, b),
        children: p === "approve" && g?.replaces ? a("This payment takes the place of the one that went back. The plan of :customer stays as it is.", { customer: r.name }) : p === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: r.name, plan: t.plan }) : g ? a("Only when you are sure that nothing was paid. :customer can pay in another way then.", { customer: r.name }) : a(":customer can send another proof. This one is deleted.", { customer: r.name })
      }
    )
  ] });
}
function rs({ payment: t, online: n, waits: i }) {
  const r = n.amount && (Number(n.amount) !== t.amount || n.currency !== t.currency) ? I(Number(n.amount), n.currency ?? t.currency) : null, l = n.unrecorded || i && n.back !== 0;
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: "Midtrans" }) }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
      n.sandbox && /* @__PURE__ */ e.jsx(T, { children: a("This is a test in the sandbox of Midtrans: there is no real money.") }),
      n.stuck && /* @__PURE__ */ e.jsx(T, { children: a("Midtrans can't say what became of this payment. Look for the order there. If nothing was paid, reject it here.") }),
      i && !n.came && !n.stuck && /* @__PURE__ */ e.jsx(T, { children: a("Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.") }),
      n.came && r && /* @__PURE__ */ e.jsx(T, { children: a("Another amount came than the invoice asks: :amount.", { amount: r }) }),
      l && /* @__PURE__ */ e.jsxs(T, { children: [
        n.back === null ? a('Midtrans says that a part of this money went back. Look there how much, and note it here with "Money went back".') : a('Midtrans says that :amount of this money went back. Note it here with "Money went back".', { amount: I(n.back, t.currency) }),
        n.unrecorded && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " ",
          a("Until then they get no credit for it.")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Z, { facts: [
        [a("Status at Midtrans"), n.status ?? a("No way to pay chosen yet")],
        ...n.type ? [[a("Way to pay"), n.type.replaceAll("_", " ")]] : [],
        [a("Order at Midtrans"), n.order],
        ...n.transaction ? [[a("Transaction"), n.transaction]] : []
      ] })
    ] })
  ] });
}
const te = () => a("Then you have what comes without a plan.");
function is({ url: t, version: n, plan: i, renews: r, has: l, lost: o, products: d, may: p, labels: c, features: x, invoice: h, billTo: f, contact: u, impersonating: m }) {
  s.useBreadcrumbs([{ label: a("Plan") }]);
  const [y, j] = S.useState(null), g = d.some(({ prices: $ }) => $.some(({ price: H }) => H > 0)) && !h?.waits && (!r || i?.then === "never"), D = i !== null && Object.keys(o).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    m && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    h && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: h.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: h.waits ? a("You sent a proof for :number. You get a mail when we have looked at it.", { number: h.number }) : a(":number: :total, by :day.", { number: h.number, total: I(h.total, h.currency), day: k(h.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: h.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(v.Link, { href: h.url, children: h.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: i?.name ?? a("You have no plan") }),
          i?.status === "trialing" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("On trial") }),
          i?.status === "grace" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Period over") }),
          i?.cancelled && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: i === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(ls, { plan: i, renews: r }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(sa, { items: l }),
        D && /* @__PURE__ */ e.jsx(ta, { lost: o, labels: c, features: x, later: !0 })
      ] }),
      !m && (p.keep || p.cancel) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
        p.keep && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => j({ what: "keep" }), children: i?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        p.cancel && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => j({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        g && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(ds, { contact: u }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: d.map(($) => /* @__PURE__ */ e.jsx(cs, { product: $, mine: i?.product === $.id, readOnly: m, onChoose: (H, b) => j({ what: H, product: $, interval: b }) }, $.id)) })
    ] }),
    y && /* @__PURE__ */ e.jsx(hs, { choice: y, url: t, version: n, plan: i, labels: c, features: x, billTo: f, renews: r, open: h?.number, onClose: () => j(null) })
  ] });
}
function ls({ plan: t, renews: n }) {
  if (t.status === "grace" && t.held) return a("Your period is over. You keep what you have while we look at your payment.");
  if (t.then === "held") return a("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: k(t.end ?? "") });
  if (t.over) return a("This period is over. What comes next starts within a few minutes.");
  if (t.then === "never") return a("It has no end date.");
  const i = k((t.status === "grace" ? t.graceEnd : t.end) ?? "");
  return t.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    t.end && a("Your period ended on :day.", { day: k(t.end) }),
    " ",
    a("You keep what you have until :day.", { day: i }),
    " ",
    t.then === "next" ? a("Then you get :plan.", { plan: t.next?.name ?? "" }) : te()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: i }),
    " ",
    os(t, n)
  ] });
}
function os({ then: t, next: n, graceDays: i, paidUntil: r, cancelled: l }, o) {
  switch (t) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: k(r ?? "") })}${l ? ` ${te()}` : ""}`;
    case "next":
      return n?.free ? a("Then you get :plan.", { plan: n.name }) : o ? a("Then you get :plan. You get an invoice for it before that day.", { plan: n?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: n?.name ?? "" });
    case "grace":
      return o ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: i }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: i });
    default:
      return te();
  }
}
function sa({ items: t }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: t.map(({ label: n, feature: i, value: r }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: i ? _(r === 1) : Y(r) })
  ] }, n)) });
}
function ds({ contact: t }) {
  return t === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    t.url ? /* @__PURE__ */ e.jsx("a", { href: t.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: t.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: t.text })
  ] });
}
const ne = (t, n, i) => t === 0 ? a("Free") : n === "year" ? a(":price a year", { price: I(t, i) }) : a(":price a month", { price: I(t, i) });
function cs({ product: t, mine: n, readOnly: i, onChoose: r }) {
  const { options: l, prices: o, currency: d } = t, p = (c, x) => {
    const h = c === "trial" ? a("Try it for :count days", { count: t.trialDays }) : a(c === "start" ? "Take this plan" : c === "buy" ? "Buy" : "Take it after this period");
    return (c === "buy" || c === "next") && new Set(o.map((f) => ne(f.price, f.interval, d))).size > 1 ? `${h} (${a(x === "year" ? "By the year" : "By the month")})` : h;
  };
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: t.name }),
        n && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: c, interval: x }) => ne(c, x, d)))].map((c) => /* @__PURE__ */ e.jsx("p", { children: c }, c)) }),
      o.some(({ price: c, credit: x, total: h }) => h > c - x) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      t.description && /* @__PURE__ */ e.jsx(s.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: t.description })
    ] }),
    /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(sa, { items: t.includes }) }),
    !i && l.length > 0 && /* @__PURE__ */ e.jsx(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: l.map(({ what: c, interval: x }) => /* @__PURE__ */ e.jsx(s.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: c === "next" || c === "trial" && l.some((h) => h.what === "buy") ? "outline" : "default", "aria-label": `${t.name}: ${p(c, x)}`, onClick: () => r(c, x), children: p(c, x) }, c + x)) })
  ] });
}
function ta({ lost: t, labels: n, features: i, later: r = !1 }) {
  const l = Object.entries(t).map(([d, p]) => i.includes(d) ? n[d] : `${n[d]}: ${p}`).join(", "), o = Object.keys(t).some((d) => !i.includes(d));
  return /* @__PURE__ */ e.jsxs(T, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      r ? a("As things are now, this goes out of use then: :things.", { things: l }) : a("This goes out of use: :things.", { things: l }),
      " ",
      a("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: a(r ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function hs({ choice: { what: t, product: n, interval: i }, url: r, version: l, plan: o, labels: d, features: p, billTo: c, renews: x, open: h, onClose: f }) {
  const [u, m] = S.useState(c ?? { name: "", address: "", taxNumber: "" }), [y, j] = S.useState({}), g = { product: n?.id, interval: i }, D = G(`${r}/${t}/impact`, g, y), $ = n?.name ?? o?.name ?? "", H = o?.end ? k(o.end) : "", b = n?.prices.find((A) => A.interval === i), N = h ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: h }) : "", O = {
    trial: { title: a("Try :plan?", { plan: $ }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: n?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: $ }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: $ }),
      action: a("Make the invoice"),
      text: [
        b ? a("You get an invoice of :total, for :period.", { total: I(b.total, n?.currency ?? ""), period: a(i === "year" ? "a year" : "a month") }) : "",
        b && b.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: I(b.price, n?.currency ?? ""), credit: I(b.credit, n?.currency ?? "") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: H }) : a("The plan starts when we have your payment, in place of what you have."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        b && b.shorter > 0 ? a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: b.shorter }) : "",
        N
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: $ }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: H, plan: $ }), b && b.price > 0 ? x ? a("It costs :price. You get an invoice before that day.", { price: ne(b.price, b.interval, n?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: ne(b.price, b.interval, n?.currency ?? "") }) : a("It costs nothing."), N, a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: $ }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: o?.paidUntil ? k(o.paidUntil) : H }), te(), h ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: h }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: $ }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[t];
  return /* @__PURE__ */ e.jsx(
    F,
    {
      title: O.title,
      action: O.action,
      back: a("Back"),
      destructive: t === "cancel",
      ready: D !== null,
      onClose: f,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        D !== null && Object.keys(D).length > 0 && /* @__PURE__ */ e.jsx(ta, { lost: D, labels: d, features: p, later: t === "next" || t === "cancel" || t === "buy" }),
        t === "buy" && /* @__PURE__ */ e.jsx(us, { to: u, onChange: m })
      ] }),
      send: (A) => v.router.post(`${r}/${t}`, { ...g, version: l, confirmed: D, ...t === "buy" && u }, { ...A, onError: (ae) => {
        j(ae), A.onError(ae);
      } }),
      children: O.text.filter(Boolean).join(" ")
    }
  );
}
function us({ to: t, onChange: n }) {
  const i = (r) => ({ id: r, value: t[r], onChange: (l) => n({ ...t, [r]: l.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, autoComplete: "organization", ...i("name") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...i("address") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, autoComplete: "off", ...i("taxNumber") }) })
  ] });
}
function ms(t) {
  return /* @__PURE__ */ e.jsx(xs, { ...t }, t.version);
}
function xs({ version: t, plans: n, trials: i, graceDays: r, renewalDays: l, reminderDays: o, people: d, settingsNav: p }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: w("settings") }, { label: a("Plan rules") }]);
  const c = v.useForm({ plans: n, trials: i, graceDays: String(r), renewalDays: String(l), reminderDays: String(o), reason: "" }), { data: x } = c, h = c.errors, f = () => {
    c.transform((m) => ({ ...m, version: t, graceDays: W(m.graceDays), renewalDays: W(m.renewalDays), reminderDays: W(m.reminderDays) })), c.put(w("settings/plans"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(c.isDirty, f);
  const u = (m, y, j) => ({
    id: m,
    type: "number",
    min: y,
    max: j,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: x[m],
    "aria-invalid": h[m] !== void 0,
    onChange: (g) => c.setData(m, g.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: p, current: "plans", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
      m.preventDefault(), f();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            E,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: x.plans,
              onChange: (m) => c.setData("plans", m)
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
          /* @__PURE__ */ e.jsx(E, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: x.trials, onChange: (m) => c.setData("trials", m) }),
          i && !x.trials && d.trialing > 0 && /* @__PURE__ */ e.jsx(T, { children: d.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: d.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "renewalDays", label: a("Send the invoice, days before the end"), error: h.renewalDays, help: a("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(s.Input, { ...u("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(C, { id: "reminderDays", label: a("Send a reminder, days before the end"), error: h.reminderDays, help: a("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(s.Input, { ...u("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(C, { id: "graceDays", label: a("Days of grace"), error: h.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(s.Input, { ...u("graceDays", 0, 365) }) }),
          W(x.graceDays) !== r && d.grace > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            d.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: d.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: x.reason, onChange: (m) => c.setData("reason", m), error: h.reason }),
        /* @__PURE__ */ e.jsx(P, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const Ne = (t) => t.trim() === "" ? null : W(t) ?? t;
function ps(t) {
  return /* @__PURE__ */ e.jsx(fs, { ...t }, t.product.version);
}
function fs({ id: t, product: n, customers: i, list: r }) {
  const l = t === null ? a("New plan") : n.name;
  s.useBreadcrumbs([r ? { label: a("Plans"), href: w("saas/products") } : { label: a("Plans") }, { label: l }]);
  const o = v.useForm({
    name: n.name,
    description: n.description,
    active: n.active,
    monthly: n.monthly === null ? "" : String(n.monthly),
    yearly: n.yearly === null ? "" : String(n.yearly),
    trial: String(n.trial),
    includes: Object.fromEntries(n.includes.map(({ key: h, to: f, value: u }) => [h, { to: f, value: u === null ? "" : String(u) }]))
  }), { data: d } = o, p = o.errors, c = () => {
    o.transform((h) => ({
      ...h,
      version: n.version,
      monthly: Ne(h.monthly),
      yearly: Ne(h.yearly),
      trial: W(h.trial),
      includes: Object.fromEntries(Object.entries(h.includes).map(([f, { to: u, value: m }]) => [f, { to: u, value: W(m) }]))
    })), t === null ? o.post(w("saas/products")) : o.put(w(`saas/products/${t}`));
  };
  s.useUnsavedChanges(o.isDirty, c);
  const x = (h, f) => o.setData("includes", { ...d.includes, [h]: { to: "default", value: "", ...d.includes[h], ...f } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
    h.preventDefault(), c();
  }, children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: l }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: l, back: r ? { href: w("saas/products"), label: a("Back to plans") } : void 0 }),
    t !== null && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        i === 1 ? a("1 customer has this plan now.") : a(":count customers have this plan now.", { count: i }),
        " ",
        a("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: a("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Plan") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: p.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 100, value: d.name, "aria-invalid": p.name !== void 0, onChange: (h) => o.setData("name", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(C, { id: "description", label: a("Description"), error: p.description, children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: d.description, "aria-invalid": p.description !== void 0, onChange: (h) => o.setData("description", h.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((h) => /* @__PURE__ */ e.jsx(
          C,
          {
            id: h,
            label: h === "monthly" ? a("Price a month (:currency)", { currency: n.currency }) : a("Price a year (:currency)", { currency: n.currency }),
            error: p[h],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(s.Input, { id: h, type: "number", min: 0, step: 1, inputMode: "numeric", value: d[h], "aria-invalid": p[h] !== void 0, onChange: (f) => o.setData(h, f.target.value) })
          },
          h
        )) }),
        /* @__PURE__ */ e.jsx(C, { id: "trial", label: a("Days of trial"), error: p.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: d.trial, "aria-invalid": p.trial !== void 0, onChange: (h) => o.setData("trial", h.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(s.Switch, { id: "active", checked: d.active, onCheckedChange: (h) => o.setData("active", h) }),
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
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.includes.map(({ key: h, label: f, feature: u, everyone: m }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `include-${h}`, children: f }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(s.Select, { value: d.includes[h]?.to, onValueChange: (y) => x(h, { to: y }), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `include-${h}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: u ? _(m === 1) : Y(m) }) }),
              u ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          d.includes[h]?.to === "number" && /* @__PURE__ */ e.jsx(
            s.Input,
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
              onChange: (y) => x(h, { value: y.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(P, { message: p[`includes.${h}.to`] ?? p[`includes.${h}.value`] })
      ] }, h)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(P, { message: p.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function js({ monthly: t, yearly: n, currency: i, trial: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    t !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: I(t, i) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: I(n, i) }) }),
    t === null && n === null && a("No price"),
    r > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: r }) })
  ] });
}
function gs({ products: t, may: n }) {
  s.useBreadcrumbs([{ label: a("Plans") }]);
  const [i, r] = S.useState(null), [l, o] = S.useState(!1), d = (c, x) => {
    const h = t.map((f) => f.id);
    h.splice(x, 0, ...h.splice(c, 1)), v.router.put(w("saas/products/order"), { ids: h }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, p = /* @__PURE__ */ e.jsx(s.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(v.Link, { href: w("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(re, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: n.create ? p : void 0 }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: { rows: t, total: t.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (c) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.update ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/products/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.name }),
          !c.active && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          c.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: c.description })
        ] })
      },
      { label: a("Price"), cell: (c) => /* @__PURE__ */ e.jsx(js, { ...c }) },
      { label: a("Includes"), cell: (c) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: he(c.includes) }) },
      { label: a("Customers"), cell: (c) => c.customers },
      ...n.update || n.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (c) => {
          const x = t.indexOf(c);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            n.delete && !c.used && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: c.name }), onClick: () => r(c), children: /* @__PURE__ */ e.jsx(Ke, {}) }),
            n.update && t.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || x === 0, "aria-label": a("Move :name up", { name: c.name }), onClick: () => d(x, x - 1), children: /* @__PURE__ */ e.jsx(ja, {}) }),
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || x === t.length - 1, "aria-label": a("Move :name down", { name: c.name }), onClick: () => d(x, x + 1), children: /* @__PURE__ */ e.jsx(pa, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    i && /* @__PURE__ */ e.jsx(
      F,
      {
        title: a("Delete :name?", { name: i.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => r(null),
        send: (c) => v.router.delete(w(`saas/products/${i.id}`), c),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function vs({ usage: t }) {
  return s.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: t.map(({ key: n, ...i }) => /* @__PURE__ */ e.jsx(ys, { ...i }, n)) }),
    t.filter(({ waiting: n }) => n.total > 0).map(({ key: n, label: i, waiting: r }) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(M, { list: r, empty: null, columns: [
        { label: a("Name"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.title }) },
        { label: a("What you can do"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: l.why }) }
      ] })
    ] }, n))
  ] });
}
function ys({ label: t, limit: n, total: i, inUse: r }) {
  const l = n === null ? 0 : n === 0 ? 100 : Math.min(100, i / n * 100), o = n !== null && i >= n;
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: t }),
      i !== r && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a(":used in use, :waiting not in use", { used: r, waiting: i - r }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? i : a(":used of :limit", { used: i, limit: n }) }),
      n === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${l}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? i > n ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: n - i }) })
      ] })
    ] })
  ] });
}
function bs({ query: t, entities: n, workspaces: i }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const r = (l) => {
    const o = { ...t, ...l };
    v.router.get(w("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: t.search, onSearch: (l) => r({ search: l }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: t.state ?? "all", onValueChange: (l) => r({ state: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(M, { list: i, empty: t.search || t.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: a("People"), cell: (l) => l.people },
      ...n.map((l) => ({ label: l.label, cell: (o) => X(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(R, { ...l }) }
    ] }) })
  ] });
}
function ws({ workspace: t, people: n, entities: i, may: r, self: l }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: w("saas/workspaces") }, { label: t.name }]);
  const [o, d] = S.useState(null), [p, c] = S.useState(!1), x = w(`saas/workspaces/${t.id}`), h = r.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(v.Head, { title: t.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: t.name,
        back: { href: w("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...h ? [{
            label: t.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Re, {}),
            destructive: !t.staff,
            onSelect: () => d({ url: `${x}/switch`, name: t.name, on: t.staff, whole: !0 })
          }] : [],
          ...r.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(fa, {}), onSelect: () => c(!0) }] : [],
          ...r.log ? [{ label: a("What staff changed"), href: w(`activity?type=workspace&subject=${t.id}`), icon: /* @__PURE__ */ e.jsx(Ve, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(R, { ...t })
      }
    ),
    l && r.switch && /* @__PURE__ */ e.jsx(T, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:text-sm", children: [
        r.customers ? /* @__PURE__ */ e.jsx(v.Link, { href: w(`saas/customers/${t.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: t.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: t.owner.name }),
        t.owner.email !== t.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: t.owner.email })
      ] })
    ] }),
    i.map((f) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: f.label }) }),
      /* @__PURE__ */ e.jsx(M, { list: f, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.title }) },
        { label: a("State"), cell: (u) => /* @__PURE__ */ e.jsx(R, { ...u }) },
        ...h ? [{
          label: a("Actions"),
          action: !0,
          cell: (u) => /* @__PURE__ */ e.jsx(
            s.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": u.staff ? a("Switch :name on again", { name: u.title }) : a("Switch :name off", { name: u.title }),
              onClick: () => d({ url: `${x}/${f.key}/${u.id}/switch`, name: u.title, on: u.staff, whole: !1 }),
              children: u.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, f.key)),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(M, { list: n, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (f) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: f.name }),
          f.email !== f.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: f.email })
        ] }) },
        { label: a("Role"), cell: (f) => f.invited ? a(":role, invited", { role: L(f.role) }) : L(f.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(Cs, { switching: o, onClose: () => d(null) }),
    p && /* @__PURE__ */ e.jsx(Ns, { workspace: t, url: `${x}/transfer`, labels: Object.fromEntries(i.map((f) => [f.key, f.label])), onClose: () => c(!1) })
  ] });
}
function Cs({ switching: { url: t, name: n, on: i, whole: r }, onClose: l }) {
  const o = v.useForm({ on: i, reason: "" }), d = (p) => {
    p.preventDefault(), o.post(t, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (p) => p || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: i ? a("Switch :name on again?", { name: n }) : a("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a(i ? "It is in use again as soon as the owner has room for it." : r ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !i && " ",
        !i && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (p) => o.setData("reason", p), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", variant: i ? "default" : "destructive", disabled: o.processing, children: a(i ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Ns({ workspace: t, url: n, labels: i, onClose: r }) {
  const l = v.useForm({ email: "", reason: "" }), o = l.errors, d = G(`${n}/impact`, { email: l.data.email }, l.errors), p = Object.entries(d ?? {}), c = (x) => {
    x.preventDefault(), l.transform((h) => ({ ...h, confirmed: d })), l.post(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (x) => x || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Transfer :name", { name: t.name }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: t.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (x) => l.setData("email", x.target.value) }) }),
      p.length > 0 && /* @__PURE__ */ e.jsx(T, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: p.map(([x, h]) => `${i[x] ?? a("Workspaces")}: ${h}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(z, { value: l.data.reason, onChange: (x) => l.setData("reason", x), error: o.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing || d === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
na({
  pages: {
    "Saas/Customers/Index": Ha,
    "Saas/Customers/Show": La,
    "Saas/Products/Index": gs,
    "Saas/Products/Edit": ps,
    "Saas/Workspaces/Index": bs,
    "Saas/Workspaces/Show": ws,
    "Saas/Invoices/Index": Ya,
    "Saas/Invoices/Show": _a,
    "Saas/Payments/Index": ss,
    "Saas/Payments/Show": ns,
    "Saas/Access": Ia,
    "Saas/PlanRules": ms,
    "Saas/Billing": Pa,
    // Customers
    "Saas/Home": Ea,
    "Saas/MyWorkspaces/Index": qa,
    "Saas/MyWorkspaces/Show": es,
    "Saas/Plan": is,
    "Saas/MyInvoices/Index": Ua,
    "Saas/MyInvoices/Show": Ka,
    "Saas/Usage": vs,
    "Saas/Invitation": Va
  }
});
