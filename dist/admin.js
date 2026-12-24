function ce() {
  const n = globalThis.Sunrice;
  if (!n)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return n;
}
function aa(n) {
  const t = ce();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, i] of Object.entries(n.pages ?? {}))
    t.registerPage(r, i);
  for (const [r, i] of Object.entries(n.lazyPages ?? {}))
    t.registerPageLoader(r, i);
}
function a(n, t = {}) {
  return ce().t(n, t);
}
function b(n = "") {
  return ce().adminUrl(n);
}
const ve = globalThis.Sunrice;
if (!ve) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = ve.modules["react/jsx-runtime"], be = globalThis.Sunrice;
if (!be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const s = be.modules["@imajiner/admin-sdk/ui"], ye = globalThis.Sunrice;
if (!ye) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const g = ye.modules["@inertiajs/react"], we = globalThis.Sunrice;
if (!we) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const k = we.modules.react, sa = (n) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n) ? n : (n.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function na(n, t, r = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: sa(n),
    size: 24,
    node: t,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const ta = (n) => {
  let t = "", r = !1;
  for (const i of n) {
    if (i === "-" || i === "_" || i <= " ") {
      r = t.length > 0;
      continue;
    }
    t.length === 0 ? t += i.toLowerCase() : t += r ? i.toUpperCase() : i, r = !1;
  }
  return t;
}, ra = (n) => {
  const t = ta(n);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, ne = (...n) => {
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
function ee(n) {
  return n != null;
}
function la(n, t = {}) {
  const r = t.attributeNames ?? {}, i = (d) => r[d] ?? d, l = n.size ?? n.width ?? _.width, o = n.size ?? n.height ?? _.height, c = n.aliases?.filter((d) => typeof d == "string" && d.trim() !== "").map((d) => `lucide-${d}`) ?? [], m = [...n.name ? [`lucide-${n.name}`] : [], ...c], h = t.className?.split(" ").filter(Boolean) ?? [], p = t.includeDefaultClasses === !1 ? ne(...h) : ne("lucide", ...m, ...h);
  let x = t.strokeWidth ?? _["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const d = Number(x) * Number(n.size ?? n.width ?? _.width) / Number(t.size ?? t.width ?? _.width);
    Number.isFinite(d) && (x = d);
  }
  return [
    "svg",
    {
      ...Object.entries(_).reduce((d, [u, v]) => (d[i(u)] = v, d), {}),
      ..."color" in t && t.color && {
        [i("stroke")]: t.color
      },
      ..."size" in t && ee(t.size) && {
        [i("width")]: t.size,
        [i("height")]: t.size
      },
      ..."width" in t && ee(t.width) && {
        [i("width")]: t.width
      },
      ..."height" in t && ee(t.height) && {
        [i("height")]: t.height
      },
      [i("stroke-width")]: x,
      ...p && {
        [i("class")]: p
      },
      [i("viewBox")]: `0 0 ${l} ${o}`,
      ...t.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    n.node.map((d) => {
      const [u, v, N] = d, f = t.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...v } : v;
      return N ? [u, f, N] : [u, f];
    })
  ];
}
function ia(n, t = {}) {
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
const oa = (n) => {
  if (n == null || typeof n != "object")
    return !1;
  for (const t in n)
    if (Object.prototype.hasOwnProperty.call(n, t) && (t.startsWith("aria-") || t === "role" || t === "title") && n[t] != null)
      return !0;
  return !1;
}, ca = k.createContext({}), da = () => k.useContext(ca), ha = k.forwardRef(
  ({
    color: n,
    size: t,
    width: r,
    height: i,
    strokeWidth: l,
    absoluteStrokeWidth: o,
    nonScalingStroke: c,
    className: m = "",
    children: h,
    iconNode: p = [],
    icon: x = {
      node: p,
      aliases: [],
      size: 24
    },
    ...j
  }, d) => {
    const {
      size: u = 24,
      strokeWidth: v = 2,
      absoluteStrokeWidth: N = !1,
      nonScalingStroke: f = !1,
      color: S = "currentColor",
      className: P = ""
    } = da() ?? {}, y = oa(j), [L, w, A = []] = ia(x, {
      color: n ?? S,
      width: r ?? t ?? u,
      height: i ?? t ?? u,
      strokeWidth: l ?? v,
      absoluteStrokeWidth: o ?? N,
      nonScalingStroke: c ?? f,
      className: ne(P, m),
      hasA11yProp: y,
      attributes: j
    });
    return k.createElement(
      L,
      {
        ref: d,
        ...w
      },
      [
        ...A.map(([M, ea]) => k.createElement(M, ea)),
        ...Array.isArray(h) ? h : [h]
      ]
    );
  }
);
function $(n, t = [], r = []) {
  const i = typeof n == "string" ? na(n, t, r) : n, l = k.forwardRef(
    ({ className: o, ...c }, m) => k.createElement(ha, {
      ref: m,
      icon: i,
      className: o,
      ...c
    })
  );
  return i.name && (l.displayName = ra(i.name)), l;
}
const Ce = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
Ce.node;
const ua = $(Ce), Ne = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
Ne.node;
const ma = $(Ne), ke = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
ke.node;
const xa = $(ke), Se = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
Se.node;
const pa = $(Se), Te = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Te.node;
const ja = $(Te), De = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
De.node;
const Ie = $(De), $e = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
$e.node;
const ga = $($e), Pe = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Pe.node;
const fa = $(Pe), Be = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Be.node;
const va = $(Be), He = {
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
He.node;
const ba = $(He), Fe = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Fe.node;
const Z = $(Fe), We = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
We.node;
const Ae = $(We), Oe = {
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
Oe.node;
const ya = $(Oe), Le = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Le.node;
const Me = $(Le), ze = {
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
ze.node;
const Ee = $(ze), Re = {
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
Re.node;
const wa = $(Re), Ye = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
Ye.node;
const Ca = $(Ye);
function C({ id: n, label: t, help: r, error: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, children: t }),
    l,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(I, { message: i })
  ] });
}
function I({ message: n }) {
  return n ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: n }) : null;
}
function U({ id: n, label: t, help: r, checked: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(s.Switch, { id: n, checked: i, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function Y({ value: n, onChange: t, error: r }) {
  return /* @__PURE__ */ e.jsx(C, { id: "reason", label: a("Reason"), error: r, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "reason", rows: 2, maxLength: 250, value: n, "aria-invalid": r !== void 0, onChange: (i) => t(i.target.value) }) });
}
function D({ children: n }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(wa, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: n })
  ] });
}
function _e(n, t, r) {
  const i = JSON.stringify(t), [l, o] = k.useState(null);
  return k.useEffect(() => {
    const c = new AbortController(), m = window.setTimeout(async () => {
      try {
        const h = document.cookie.split("; ").find((x) => x.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", p = await fetch(n, {
          method: "POST",
          body: i,
          signal: c.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(h) }
        });
        o({ body: i, errors: r, said: p.ok ? { ...await p.json() } : {} });
      } catch {
        c.signal.aborted || o({ body: i, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(m), c.abort();
    };
  }, [n, i, r]), l?.body === i && l.errors === r ? l.said : null;
}
function q(n, t, r) {
  return _e(n, t, r);
}
function Ve({ impact: n, labels: t }) {
  const r = Object.entries(n ?? {});
  return r.length > 0 ? /* @__PURE__ */ e.jsx(D, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: r.map(([i, l]) => `${t[i] ?? i}: ${l}`).join(", ") }) }) : n === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function O(n) {
  return /^\d+$/.test(n.trim()) ? Number(n) : null;
}
function T(n) {
  const [t = 0, r = 1, i = 1] = n.split("-").map(Number);
  return new Date(t, r - 1, i).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Na = ({ limits: n, features: t, customers: r }) => ({
  limits: Object.fromEntries(n.map(({ key: i, value: l }) => [i, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(n.filter(({ open: i }) => i !== null).map(({ key: i, open: l }) => [i, l === !0])),
  features: Object.fromEntries(t.map(({ key: i, state: l }) => [i, l])),
  customers: r,
  reason: ""
}), ka = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Sa(n) {
  return /* @__PURE__ */ e.jsx(Ta, { ...n }, n.version);
}
function Ta(n) {
  const { version: t, limits: r, features: i, settingsNav: l } = n;
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Access") }]);
  const o = g.useForm(Na(n)), c = o.errors, m = {
    version: t,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([d, { to: u, value: v }]) => [d, { to: u, value: O(v) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, h = q(b("saas/access/impact"), m, o.errors), p = () => {
    o.transform((d) => ({ ...m, reason: d.reason, confirmed: h })), o.put(b("settings/access"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(o.isDirty, p);
  const x = (d, u) => o.setData("limits", { ...o.data.limits, [d]: { to: "number", value: "", ...o.data.limits[d], ...u } }), j = (d) => h?.[d] ?? 0;
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: l, current: "access", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (d) => {
      d.preventDefault(), p();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: d, label: u, open: v }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `limit-${d}`, children: u }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.limits[d]?.to, onValueChange: (N) => x(d, { to: N }), children: [
                /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `limit-${d}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              o.data.limits[d]?.to === "number" && /* @__PURE__ */ e.jsx(
                s.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": a("How many :things", { things: u }),
                  value: o.data.limits[d]?.value ?? "",
                  "aria-invalid": c[`limits.${d}.value`] !== void 0,
                  onChange: (N) => x(d, { value: N.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(I, { message: c[`limits.${d}.to`] ?? c[`limits.${d}.value`] })
          ] }),
          j(d) > 0 && /* @__PURE__ */ e.jsx(D, { children: j(d) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: j(d) }) }),
          v !== null && /* @__PURE__ */ e.jsx(
            U,
            {
              id: `open-${d}`,
              label: a("New ones can be added"),
              help: a("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[d] === !0,
              onChange: (N) => o.setData("open", { ...o.data.open, [d]: N })
            }
          )
        ] }, d)) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:grid saas:gap-5", children: ka().map(({ key: d, label: u, help: v }) => /* @__PURE__ */ e.jsx(
          U,
          {
            id: `customers-${d}`,
            label: u,
            help: v,
            checked: o.data.customers[d] === !0,
            onChange: (N) => o.setData("customers", { ...o.data.customers, [d]: N })
          },
          d
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: d, label: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `feature-${d}`, children: u }),
            /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.features[d], onValueChange: (v) => o.setData("features", { ...o.data.features, [d]: v }), children: [
              /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `feature-${d}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(I, { message: c[`features.${d}`] })
          ] }),
          j(d) > 0 && /* @__PURE__ */ e.jsx(D, { children: j(d) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: j(d) }) })
        ] }, d)) })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: o.data.reason, onChange: (d) => o.setData("reason", d), error: c.reason }),
        /* @__PURE__ */ e.jsx(I, { message: c.confirmed ?? c.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing || h === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function Da(n) {
  return /* @__PURE__ */ e.jsx(Ia, { ...n }, n.version);
}
function Ia({ version: n, values: t, plans: r, open: i, waiting: l, settingsNav: o }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Billing") }]);
  const c = g.useForm({ ...t, numberDigits: String(t.numberDigits), reason: "" }), { data: m } = c, h = c.errors, p = { numberFormat: m.numberFormat, numberDigits: O(m.numberDigits), numberYearly: m.numberYearly }, x = _e(b("saas/billing/number"), p, c.errors), j = () => {
    c.transform((u) => ({ ...u, version: n, taxRate: u.taxRate.trim().replace(",", "."), numberDigits: O(u.numberDigits) })), c.put(b("settings/billing"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(c.isDirty, j);
  const d = (u) => ({
    id: u,
    value: m[u],
    "aria-invalid": h[u] !== void 0,
    onChange: (v) => c.setData(u, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: o, current: "billing", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), j();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          U,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: m.billing,
            onChange: (u) => c.setData("billing", u)
          }
        ),
        /* @__PURE__ */ e.jsx(I, { message: h.billing }),
        !r && /* @__PURE__ */ e.jsx(D, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        t.billing && !m.billing && i > 0 && /* @__PURE__ */ e.jsx(D, { children: i === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: i }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              U,
              {
                id: "bankTransfer",
                label: a("Bank transfer"),
                help: a("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: m.bankTransfer,
                onChange: (u) => c.setData("bankTransfer", u)
              }
            ),
            /* @__PURE__ */ e.jsx(I, { message: h.bankTransfer }),
            t.bankTransfer && !m.bankTransfer && l > 0 && /* @__PURE__ */ e.jsx(D, { children: l === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: l }) })
          ] }),
          /* @__PURE__ */ e.jsx(C, { id: "bankName", label: a("Bank"), error: h.bankName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...d("bankName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankNumber", label: a("Account number"), error: h.bankNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...d("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankHolder", label: a("Account holder"), error: h.bankHolder, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...d("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: h.bankInstructions, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, ...d("bankInstructions") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("It is on every invoice, so billing needs all of it.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "sellerName", label: a("Name"), error: h.sellerName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...d("sellerName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerTaxNumber", label: a("Tax number"), error: h.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, ...d("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerAddress", label: a("Address"), error: h.sellerAddress, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 3, maxLength: 500, ...d("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: h.sellerEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...d("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: h.taxRate, children: /* @__PURE__ */ e.jsx(s.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...d("taxRate") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: m.taxIncluded ? "included" : "added", onValueChange: (u) => c.setData("taxIncluded", u === "included"), children: [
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
          /* @__PURE__ */ e.jsxs(C, { id: "numberFormat", label: a("Format"), error: h.numberFormat ?? x?.problem, children: [
            /* @__PURE__ */ e.jsx(s.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...d("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: x?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([u, v]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: u }),
            /* @__PURE__ */ e.jsx("dd", { children: v })
          ] }, u)) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: h.numberDigits, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...d("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: m.numberYearly ? "yearly" : "never", onValueChange: (u) => c.setData("numberYearly", u === "yearly"), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (u) => c.setData("reason", u), error: h.reason }),
        /* @__PURE__ */ e.jsx(I, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function H({ list: n, columns: t, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Table, { children: [
      /* @__PURE__ */ e.jsx(s.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(s.TableRow, { children: t.map((i) => /* @__PURE__ */ e.jsx(s.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(s.TableBody, { className: "saas:max-lg:block", children: [
        n.rows.map((i) => /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: t.map((l, o) => {
          const c = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(s.TableCell, { className: c ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            c && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: l.cell(i) })
          ] }, l.label);
        }) }, i.id)),
        n.rows.length === 0 && /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(s.TableCell, { colSpan: t.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: r }) })
      ] })
    ] }),
    n.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: n.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: n.page, pages: n.pages }) }),
        /* @__PURE__ */ e.jsx(me, { href: n.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(ja, {}) }),
        /* @__PURE__ */ e.jsx(me, { href: n.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(Ie, {}) })
      ] })
    ] })
  ] });
}
function me({ href: n, label: t, children: r }) {
  return n === null ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: r }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: n, preserveScroll: !0, "aria-label": t, children: r }) });
}
function z({ active: n, state: t }) {
  return /* @__PURE__ */ e.jsx(s.Badge, { variant: n ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function te(n) {
  return n.length === 0 ? a("The same as everyone") : n.map(({ label: t, feature: r, value: i }) => `${t}: ${r ? R(i === 1) : E(i)}`).join(", ");
}
const F = (n, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(n), E = (n) => n === null ? a("Unlimited") : String(n), R = (n) => a(n ? "On" : "Off");
function K({ total: n, inUse: t }) {
  return n === t ? String(n) : a(":used of :total in use", { used: t, total: n });
}
function W(n) {
  switch (n) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function $a({ query: n, entities: t, customers: r }) {
  s.useBreadcrumbs([{ label: a("Customers") }]);
  const i = (l) => {
    const o = { ...n, ...l };
    g.router.get(b("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.own ? "own" : "all", onValueChange: (l) => i({ own: l === "own" }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("Limits"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: r, empty: n.search || n.own ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/customers/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }),
          l.email !== l.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.email })
        ] })
      },
      { label: a("Plan"), cell: (l) => l.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (l) => l.workspaces },
      ...t.map((l) => ({ label: l.label, cell: (o) => K(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (l) => l.own ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: l.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
const Ue = (n) => a(n === "year" ? "By the year" : "By the month");
function J(n) {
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
function G({ shown: n, name: t, label: r = a("Change"), onClick: i }) {
  return n ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", "aria-label": t, onClick: i, children: r }) : null;
}
function re({ own: n, said: t }) {
  const r = { said: t, until: n.until ? T(n.until) : "", by: n.by ?? a("the system"), on: n.on ? T(n.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: n.until ? a("Set to :said until :until, by :by on :on.", r) : a("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: n.reason }) })
  ] });
}
function Pa({ plan: n, off: t, products: r, grace: i, may: l, self: o, onChange: c, onGrace: m }) {
  const h = (d) => l[d] && !o && !t, p = le(n), x = l.plan && !r.some((d) => d.active), j = J(n?.status ?? "");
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
              Ue(n.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(G, { shown: h("plan") && !x, name: Ke(n), label: le(n) ? void 0 : a("Give a plan"), onClick: () => c("plan") }),
          children: x ? a("There is no plan to give yet. Make one on the Plans page.") : !p && a("They have what everyone has.")
        }
      ),
      n && /* @__PURE__ */ e.jsx(V, { label: a("Status"), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: j.variant, children: j.label }), action: /* @__PURE__ */ e.jsx(G, { shown: h("status"), name: X(a("Status")), onClick: () => c("status") }), children: n.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      n && p && /* @__PURE__ */ e.jsxs(
        V,
        {
          label: n.status === "grace" ? a("End of grace") : a("End date"),
          value: ie(n) === null ? a("No end date") : T(ie(n) ?? ""),
          action: /* @__PURE__ */ e.jsx(G, { shown: h("dates"), name: X(a("End date")), onClick: () => c("dates") }),
          children: [
            n.status === "grace" && n.end && `${a("The period ended on :day.", { day: T(n.end) })} `,
            n.cancelled && `${a("Cancelled by the customer.")} `,
            Ba(n)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(V, { label: a("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(G, { shown: l.grace && !o, name: X(a("Days of grace")), onClick: m }), children: i.own ? /* @__PURE__ */ e.jsx(re, { own: i.own, said: String(i.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const X = (n) => a("Change :name", { name: n }), le = (n) => n !== null && n.status !== "ended", Ke = (n) => le(n) ? X(a("Plan")) : a("Give a plan");
function Ba({ then: n, chosen: t }) {
  switch (n) {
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
const ie = (n) => n?.status === "grace" ? n.graceEnd : n?.end ?? null;
function Ha({ what: n, customer: t, plan: r, version: i, products: l, suggested: o, labels: c, onClose: m }) {
  const h = l.filter((w) => w.active), p = h.find((w) => w.id === r?.next) ?? h[0], x = b(`saas/customers/${t.id}/plan/${n}`), j = g.useForm({
    product: p?.id ?? 0,
    interval: p?.intervals.find((w) => w === r?.interval) ?? p?.intervals[0] ?? "",
    forever: !1,
    to: r?.status === "active" ? "ended" : "active",
    until: n === "dates" && ie(r) || o,
    reason: ""
  }), { data: d } = j, u = j.errors, v = n === "plan" ? { product: d.product, interval: d.interval, forever: d.forever } : n === "status" ? { to: d.to } : { until: d.until }, N = q(`${x}/impact`, v, j.errors), f = h.find((w) => w.id === d.product), S = l.find((w) => w.id === r?.next), P = n === "plan" ? a("Plan") : n === "status" ? a("Status") : r?.status === "grace" ? a("End of grace") : a("End date"), y = (w) => {
    const A = h.find((M) => M.id === w)?.intervals ?? [];
    j.setData((M) => ({ ...M, product: w, interval: A.includes(M.interval) ? M.interval : A[0] ?? "" }));
  }, L = (w) => {
    w.preventDefault(), j.transform(({ reason: A }) => ({ ...v, version: i, reason: A, confirmed: N })), j.post(x, { preserveScroll: !0, onSuccess: m });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (w) => w || m(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n === "plan" ? Ke(r) : X(P) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: r ? a("For :customer. Now: :state.", { customer: t.name, state: `${r.name} (${J(r.status).label})` }) : a("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: L, className: "saas:grid saas:gap-4", children: [
      n === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: u.product, help: f && a("Includes: :things. The rest is the same as for everyone.", { things: te(f.includes) }), children: /* @__PURE__ */ e.jsx(ae, { id: "product", value: String(d.product), onChange: (w) => y(Number(w)), options: h.map((w) => [String(w.id), w.name]) }) }),
        /* @__PURE__ */ e.jsxs(C, { id: "interval", label: a("Period"), error: u.interval, help: d.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !d.forever && /* @__PURE__ */ e.jsx(ae, { id: "interval", value: d.interval, onChange: (w) => j.setData("interval", w), options: (f?.intervals ?? []).map((w) => [w, Ue(w)]) }),
          /* @__PURE__ */ e.jsx(xe, { checked: d.forever, onChange: (w) => j.setData("forever", w) })
        ] })
      ] }),
      n === "status" && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "to",
          label: a("Set to"),
          error: u.to,
          help: d.to === "ended" ? a("They have what everyone has from now on.") : S && a("A new period begins, with what :plan includes now: :things.", { plan: S.name, things: te(S.includes) }),
          children: /* @__PURE__ */ e.jsx(ae, { id: "to", value: d.to, onChange: (w) => j.setData("to", w), options: [
            ...r?.status === "active" ? [] : [["active", J("active").label]],
            ...r?.status === "ended" ? [] : [["ended", J("ended").label]]
          ] })
        }
      ),
      n === "dates" && /* @__PURE__ */ e.jsxs(C, { id: "until", label: a("Last day"), error: u.until, children: [
        d.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: d.until, invalid: u.until !== void 0, onChange: (w) => j.setData("until", w ?? o) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(xe, { checked: d.until === null, onChange: (w) => j.setData("until", w ? null : r.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(Ve, { impact: N, labels: c }),
      /* @__PURE__ */ e.jsx(Y, { value: d.reason, onChange: (w) => j.setData("reason", w), error: u.reason }),
      /* @__PURE__ */ e.jsx(I, { message: u.confirmed ?? (n === "status" ? void 0 : u.to) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: m, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: j.processing || N === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ae({ id: n, value: t, options: r, onChange: i }) {
  return /* @__PURE__ */ e.jsxs(s.Select, { value: t, onValueChange: i, children: [
    /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: n, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(s.SelectContent, { children: r.map(([l, o]) => /* @__PURE__ */ e.jsx(s.SelectItem, { value: l, children: o }, l)) })
  ] });
}
function xe({ checked: n, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: n, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Fa({ customer: n, plan: t, version: r, products: i, grace: l, limits: o, features: c, suggested: m, workspaces: h, may: p, self: x, plansOff: j }) {
  s.useBreadcrumbs([{ label: a("Customers"), href: b("saas/customers") }, { label: n.name }]);
  const [d, u] = k.useState(null), [v, N] = k.useState(null), f = Object.fromEntries(o.map((y) => [y.key, y.label])), S = (y) => /* @__PURE__ */ e.jsx(G, { shown: p.override && !x, name: a("Change :name", { name: y.label }), onClick: () => u(y) }), P = { key: "grace_days", label: a("Days of grace"), ...l };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        description: n.email === n.name ? void 0 : n.email,
        back: { href: b("saas/customers"), label: a("Back to customers") },
        menu: p.log ? [{ label: a("What staff changed"), href: b(`activity?type=customer&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Me, {}) }] : void 0
      }
    ),
    x && (p.override || p.plan || p.dates || p.status || p.grace) && /* @__PURE__ */ e.jsx(D, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Pa, { plan: t, off: j, products: i, grace: l, may: p, self: x, onChange: N, onGrace: () => u(P) }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((y) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: y.label,
          action: S(y),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: E(y.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: K(y) })
            ] })
          ] }),
          children: y.own ? /* @__PURE__ */ e.jsx(re, { own: y.own, said: E(y.own.value) }) : pe(y.plan)
        },
        y.key
      )) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: c.map((y) => /* @__PURE__ */ e.jsxs(V, { label: y.label, action: S(y), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: y.on ? "success" : "secondary", children: R(y.on) }), children: [
        y.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        y.own ? /* @__PURE__ */ e.jsx(re, { own: y.own, said: R(y.own.value === 1) }) : !y.off && pe(y.plan)
      ] }, y.key)) })
    ] }),
    h && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(H, { list: h, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (y) => /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/workspaces/${y.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: y.name }) },
        { label: a("Their role"), cell: (y) => W(y.role) },
        { label: a("State"), cell: (y) => /* @__PURE__ */ e.jsx(z, { ...y }) }
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsx(Wa, { customer: n, item: d, suggested: m, labels: f, onClose: () => u(null) }, d.key),
    v && /* @__PURE__ */ e.jsx(Ha, { what: v, customer: n, plan: t, version: r, products: i, suggested: m, labels: f, onClose: () => N(null) })
  ] });
}
const pe = (n) => n === null ? a("Same as everyone") : a("By their plan, :plan", { plan: n });
function Wa({ customer: n, item: t, suggested: r, labels: i, onClose: l }) {
  const o = "limit" in t ? t : null, c = "days" in t ? t : null, m = "on" in t ? t : null, h = o ? E(o.free) : c ? String(c.everyone) : R(m?.free === !0), p = "plan" in t ? t.plan : null, x = b(`saas/customers/${n.id}/limits`), j = g.useForm({
    key: t.key,
    to: m ? m.on ? "off" : "on" : "number",
    value: String(o?.limit ?? c?.days ?? ""),
    until: c ? null : r,
    reason: ""
  }), d = j.errors, u = { key: j.data.key, to: j.data.to, value: O(j.data.value), until: j.data.until }, v = q(`${x}/impact`, u, j.errors), N = (f) => {
    f.preventDefault(), j.transform((S) => ({ ...S, ...u, confirmed: v })), j.post(x, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (f) => f || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: o ? a("For :customer. May have now: :limit. Has: :count.", { customer: n.name, limit: E(o.limit), count: K(o) }) : a("For :customer. Now: :state.", { customer: n.name, state: c ? c.days : R(m?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: N, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "to", label: a(o ? "May have" : "Set to"), help: c && a("It counts for grace that begins later. For grace that is running, change its end date."), error: d.to, children: /* @__PURE__ */ e.jsxs(s.Select, { value: j.data.to, onValueChange: (f) => j.setData("to", f), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          m ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
            o && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: p === null ? a("Same as everyone (:default)", { default: h }) : a("As in their plan, :plan (:default)", { plan: p, default: h }) })
        ] })
      ] }) }),
      j.data.to === "number" && /* @__PURE__ */ e.jsx(C, { id: "value", label: a(c ? "How many days" : "How many"), error: d.value, children: /* @__PURE__ */ e.jsx(
        s.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: j.data.value,
          "aria-invalid": d.value !== void 0,
          onChange: (f) => j.setData("value", f.target.value)
        }
      ) }),
      j.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        C,
        {
          id: "until",
          label: a("Last day"),
          error: d.until,
          help: j.data.until === null ? a("It stays until staff change it.") : p === null ? a("After that it is the same as everyone again: :default.", { default: h }) : a("After that their plan counts again, :plan: :default.", { plan: p, default: h }),
          children: [
            j.data.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: j.data.until, invalid: d.until !== void 0, onChange: (f) => j.setData("until", f ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: j.data.until === null, onCheckedChange: (f) => j.setData("until", f ? null : r) }),
              /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(Ve, { impact: v, labels: i }),
      /* @__PURE__ */ e.jsx(Y, { value: j.data.reason, onChange: (f) => j.setData("reason", f), error: d.reason }),
      /* @__PURE__ */ e.jsx(I, { message: d.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: j.processing || v === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Ge() {
  const n = g.useForm({ name: "" }), t = (r) => {
    r.preventDefault(), n.post(b("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: n.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: n.data.name, "aria-invalid": n.errors.name !== void 0, onChange: (r) => n.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: n.processing, children: a("Make workspace") }) })
  ] });
}
function Aa({ name: n, workspaces: t, more: r, things: i, waiting: l, creating: o }) {
  const c = i.every((m) => m.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(Oa, { name: n, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Hello, :name", { name: n }) }),
    l && /* @__PURE__ */ e.jsxs(D, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(g.Link, { href: b("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((m) => /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: m.label }),
        c && m.create && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: K(m) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          m.list && m.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: m.list, children: a("Open") }) }),
          m.create && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: m.create, children: [
            /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, m.key)) }),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((m) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(g.Link, { href: b(`workspaces/${m.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: m.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: W(m.role) })
          ] }),
          !m.active && /* @__PURE__ */ e.jsx(z, { ...m }),
          /* @__PURE__ */ e.jsx(Ie, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, m.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(g.Link, { href: b("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function Oa({ name: n, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Welcome, :name", { name: n }), description: t.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Ge, {}) })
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
function de({ status: n }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("No longer valid") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("To be paid") });
  }
}
function Xe({ status: n }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Approved") });
    case "review":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("To review") });
    case "failed":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Rejected or replaced") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("No proof yet") });
  }
}
function oe({ facts: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: n.map(([t, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, t)) });
}
const Q = ({ plan: n, interval: t }) => t === "year" ? a(":plan, for a year", { plan: n }) : a(":plan, for a month", { plan: n });
function he({ href: n, number: t }) {
  return /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: n, target: "_blank", rel: "noopener", "aria-label": a("Open :number to read or print", { number: t }), children: /* @__PURE__ */ e.jsx(ya, {}) }) });
}
function qe(n) {
  return [
    { label: a("What it is for"), cell: Q },
    { label: a("Total"), cell: (t) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: F(t.total, t.currency) }) },
    { label: a("Date"), cell: (t) => T(t.issued) },
    { label: a("State"), cell: (t) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(de, { status: t.status }),
      t.status === "open" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("By :day", { day: T(t.due) }) })
    ] }) },
    { label: a("Print"), action: !0, cell: (t) => /* @__PURE__ */ e.jsx(he, { href: n(t), number: t.number }) }
  ];
}
function La({ query: n, invoices: t, may: r }) {
  s.useBreadcrumbs([{ label: a("Invoices") }]);
  const i = (l) => {
    const o = { ...n, ...l };
    g.router.get(b("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (l) => i({ status: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-48", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All invoices") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "open", children: a("To be paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "paid", children: a("Paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "void", children: a("No longer valid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: t, empty: n.search || n.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/customers/${l.customer.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: l.customer.name }) : l.customer.name })
        ] })
      },
      ...qe((l) => b(`saas/invoices/${l.id}/print`))
    ] }) })
  ] });
}
function Ma({ title: n, text: t, invitation: r }) {
  const [i, l] = k.useState(!1), [o, c] = k.useState(), m = () => {
    l(!0), g.router.post(r?.accept ?? "", {}, { onError: (h) => c(Object.values(h)[0]), onFinish: () => l(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: n }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: r ? `${a(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(I, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(s.Button, { disabled: i, onClick: m, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: b(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function za({ url: n, invoices: t }) {
  return s.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: t, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (r) => /* @__PURE__ */ e.jsx(g.Link, { href: `${n}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...qe((r) => `${n}/${r.id}/print`)] }) })
  ] });
}
function Ea({ invoice: n, list: t, payment: r, takesProof: i, maxKilobytes: l, ask: o, impersonating: c }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: t }, { label: n.number }]);
  const m = `${t}/${n.id}`, h = F(n.total, n.currency), p = n.status === "open" && r?.status === "failed";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: n.number, description: Q(n), actions: /* @__PURE__ */ e.jsx(he, { href: `${m}/print`, number: n.number }) }),
    c && /* @__PURE__ */ e.jsx(D, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(oe, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(de, { status: n.status })],
          [a("Total"), h],
          [a("Date"), T(n.issued)],
          ...n.status === "open" ? [[a("To be paid by"), T(n.due)]] : [],
          ...n.start && n.end ? [[a("Period"), `${T(n.start)} – ${T(n.end)}`]] : []
        ] }) })
      ] }),
      n.status === "open" && i && r?.account && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Pay by bank transfer") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Transfer exactly this amount, and put the number of the invoice in the message.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(oe, { facts: [
            [a("Amount"), /* @__PURE__ */ e.jsx(se, { text: String(n.total), shown: h })],
            [a("Bank"), r.account.bank],
            [a("Account number"), /* @__PURE__ */ e.jsx(se, { text: r.account.number })],
            [a("Account holder"), r.account.holder],
            [a("Message"), /* @__PURE__ */ e.jsx(se, { text: n.number })]
          ] }),
          r.account.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r.account.instructions })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What happens next") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: x() })
        ] }),
        (p || r?.message) && /* @__PURE__ */ e.jsx(s.CardContent, { children: p ? /* @__PURE__ */ e.jsxs(D, { children: [
          /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
          r?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r.message })
        ] }) : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r?.message }) }),
        i && !c && /* @__PURE__ */ e.jsx(Ra, { url: `${m}/proof`, maxKilobytes: l }),
        r?.hasProof && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) }) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      /* @__PURE__ */ e.jsx("a", { href: `mailto:${o}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: o })
    ] })
  ] });
  function x() {
    switch (!0) {
      case n.status === "paid":
        return a("Nothing. We have your payment, and you have :plan until :day.", { plan: n.plan, day: T(n.end ?? "") });
      case n.status === "void":
        return a("Nothing. This invoice is no longer valid, so do not pay it.");
      case r?.status === "review":
        return a("You sent a proof on :day. We look whether the money is there, and send you a mail. Your plan starts then.", { day: T(r?.day ?? "") });
      case i:
        return a("Send a picture or PDF of the transfer here. We look whether the money is there, and send you a mail. Your plan starts then.");
      default:
        return a("You cannot send another proof here. Ask us how to go on.");
    }
  }
}
function Ra({ url: n, maxKilobytes: t }) {
  const r = g.useForm({ proof: null }), i = r.data.proof !== null && r.data.proof.size > t * 1024, l = Math.round(t / 102.4) / 10;
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:contents", onSubmit: (o) => {
    o.preventDefault(), r.post(n, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(
      C,
      {
        id: "proof",
        label: a("Proof of the transfer"),
        help: a("JPG, PNG, WebP or PDF, :size MB at most.", { size: l }),
        error: i ? a("This file is too large. It can have :size MB at most.", { size: l }) : r.errors.proof,
        children: /* @__PURE__ */ e.jsx(s.Input, { id: "proof", type: "file", accept: "image/jpeg,image/png,image/webp,application/pdf", className: "saas:max-w-md", onChange: (o) => {
          r.clearErrors(), r.setData("proof", o.target.files?.[0] ?? null);
        } })
      }
    ) }),
    /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: r.processing || r.data.proof === null || i, children: a("Send the proof") }) })
  ] });
}
function se({ text: n, shown: t = n }) {
  const [r, i] = k.useState(!1), l = async () => {
    await navigator.clipboard?.writeText(n), i(!0), window.setTimeout(() => i(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-1 saas:tabular-nums", children: [
    t,
    /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-7", "aria-label": r ? a("Copied") : a("Copy :text", { text: t }), onClick: l, children: r ? /* @__PURE__ */ e.jsx(pa, {}) : /* @__PURE__ */ e.jsx(ga, {}) })
  ] });
}
function Ya({ workspaces: n, creating: t }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [r, i] = k.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: a("Workspaces"),
        description: t.why ?? a("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(s.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: n, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(g.Link, { href: b(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Your role"), cell: (l) => W(l.role) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(z, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(s.Dialog, { open: r, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(Ge, {})
    ] }) })
  ] });
}
function B({ title: n, action: t, destructive: r = !1, ready: i = !0, back: l = a("Cancel"), more: o, onClose: c, send: m, children: h }) {
  const [p, x] = k.useState(!1), [j, d] = k.useState(), u = () => {
    x(!0), m({ preserveScroll: !0, onSuccess: c, onError: (v) => d(Object.values(v)[0]), onFinish: () => x(!1) });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (v) => v || c(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: h })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(I, { message: j }),
    /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: c, children: l }),
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: r ? "destructive" : "default", disabled: p || !i, onClick: u, children: t })
    ] })
  ] }) });
}
function _a({ url: n, workspace: t, owner: r, people: i, invitations: l, may: o }) {
  const [c, m] = k.useState(null), h = () => m(null), p = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, x = { ...i, rows: i.page === 1 ? [{ id: 0, ...r, ...p }, ...i.rows] : i.rows, total: i.total + 1 }, j = (u) => [
    ...u.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...u.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...u.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && u.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...u.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], d = x.rows.some((u) => j(u).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(s.Button, { size: "sm", onClick: () => m({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Ca, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(H, { list: x, empty: null, columns: [
        { label: a("Person"), cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(Va, { ...u }),
          u.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: u.by }) })
        ] }) },
        { label: a("Role"), cell: (u) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          W(u.role),
          u.offered && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...d ? [{
          label: a("Actions"),
          action: !0,
          cell: (u) => j(u).length > 0 && /* @__PURE__ */ e.jsx(ge, { of: u.name, items: j(u).map(({ label: v, what: N }) => ({ label: v, destructive: N === "remove", onSelect: () => m({ what: N, who: u }) })) })
        }] : []
      ] })
    ] }),
    l !== null && l.total > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(H, { list: l, empty: null, columns: [
        { label: a("Email address"), cell: (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.email }) },
        { label: a("Role"), cell: (u) => W(u.role) },
        { label: a("Invited by"), cell: (u) => u.by },
        { label: a("Works until"), cell: (u) => u.expired ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Expired") }) : T(u.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (u) => u.remove && /* @__PURE__ */ e.jsx(ge, { of: u.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => m({ what: "invite", email: u.email, role: u.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => m({ what: "revoke", invitation: u }) }
          ] })
        }
      ] })
    ] }),
    c?.what === "invite" && /* @__PURE__ */ e.jsx(Ua, { url: n, admin: o.inviteAdmin, email: c.email ?? "", role: c.role ?? "member", onClose: h }),
    c?.what === "revoke" && /* @__PURE__ */ e.jsx(B, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: h, send: (u) => g.router.delete(`${n}/people/${c.invitation.id}`, u), children: a("The link that :email got stops working.", { email: c.invitation.email }) }),
    c?.what === "remove" && /* @__PURE__ */ e.jsxs(B, { title: a("Remove :name?", { name: c.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: h, send: (u) => g.router.delete(`${n}/people/${c.who.id}`, u), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      je(c.who.invited)
    ] }),
    c?.what === "promote" && /* @__PURE__ */ e.jsx(B, { title: a("Make :name a workspace admin?", { name: c.who.name }), action: a("Make workspace admin"), onClose: h, send: (u) => g.router.put(`${n}/people/${c.who.id}`, { role: "admin" }, u), children: a("They can then add and delete things, and invite and remove members.") }),
    c?.what === "demote" && /* @__PURE__ */ e.jsxs(B, { title: a("Make :name a member?", { name: c.who.name }), action: a("Make member"), onClose: h, send: (u) => g.router.put(`${n}/people/${c.who.id}`, { role: "member" }, u), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      je(c.who.invited)
    ] }),
    c?.what === "offer" && /* @__PURE__ */ e.jsx(B, { title: a("Offer :workspace to :name?", { workspace: t, name: c.who.name }), action: a("Send the offer"), onClose: h, send: (u) => g.router.post(`${n}/offer`, { member: c.who.id }, u), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    c?.what === "withdraw" && /* @__PURE__ */ e.jsx(B, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: h, send: (u) => g.router.delete(`${n}/offer`, u), children: a("You stay the owner. :name can no longer take the workspace over.", { name: c.who.name }) })
  ] });
}
const je = (n) => n.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: n.join(", ") })}`;
function ge({ of: n, items: t }) {
  return /* @__PURE__ */ e.jsxs(s.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(s.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: n }), children: /* @__PURE__ */ e.jsx(fa, {}) }) }),
    /* @__PURE__ */ e.jsx(s.DropdownMenuContent, { align: "end", children: t.map(({ label: r, destructive: i, onSelect: l }) => /* @__PURE__ */ e.jsx(s.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: l, children: r }, r)) })
  ] });
}
function Va({ name: n, email: t, you: r }) {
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
function Ua({ url: n, admin: t, onClose: r, ...i }) {
  const l = g.useForm({ email: i.email, role: i.role }), o = (c) => {
    c.preventDefault(), l.post(`${n}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (c) => c || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address"), error: l.errors.email, children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: l.data.email, "aria-invalid": l.errors.email !== void 0, onChange: (c) => l.setData("email", c.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(C, { id: "role", label: a("Role"), error: l.errors.role, help: l.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: l.data.role, onValueChange: (c) => l.setData("role", c), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "member", children: W("member") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "admin", children: W("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function Ka({ workspace: n, role: t, owner: r, people: i, invitations: l, invited: o, offer: c, things: m, may: h }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: b("workspaces") }, { label: n.name }]);
  const [p, x] = k.useState(null), [j, d] = k.useState(), u = b(`workspaces/${n.id}`), v = () => x(null), N = { preserveScroll: !0, onError: (f) => d(Object.values(f)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: b("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: W(t) }),
        menu: [
          ...h.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(ba, {}), onSelect: () => x("rename") }] : [],
          ...h.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(Ae, {}), onSelect: () => x("off") }] : [],
          ...h.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(va, {}), onSelect: () => x("leave") }] : [],
          ...h.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Ee, {}), destructive: !0, onSelect: () => x("delete") }] : []
        ],
        children: !n.active && /* @__PURE__ */ e.jsx(z, { ...n })
      }
    ),
    n.why && /* @__PURE__ */ e.jsxs(D, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        n.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      h.switchOn && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", className: "saas:mt-3", onClick: () => g.router.post(`${u}/switch`, { on: !0 }, N), children: a("Switch on") })
    ] }),
    c && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(":name offers you this workspace", { name: c.by }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: c.contents, day: T(c.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(s.Button, { onClick: () => x("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(I, { message: j }),
    m.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: m.map((f) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: f.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: f.total === 0 ? a("Nothing here yet.") : K(f) })
        ] }),
        f.list && f.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: f.list, children: a("Open") }) }),
        f.create && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: f.create, children: [
          /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, f.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(_a, { url: u, workspace: n.name, owner: r, people: i, invitations: l, may: h }),
    p === "rename" && /* @__PURE__ */ e.jsx(Ga, { name: n.name, url: u, onClose: v }),
    p === "off" && /* @__PURE__ */ e.jsx(B, { title: a("Switch :name off?", { name: n.name }), action: a("Switch off"), onClose: v, send: (f) => g.router.post(`${u}/switch`, { on: !1 }, f), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    p === "leave" && /* @__PURE__ */ e.jsxs(B, { title: a("Leave :name?", { name: n.name }), action: a("Leave"), destructive: !0, onClose: v, send: (f) => g.router.post(`${u}/leave`, {}, f), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    p === "take-over" && /* @__PURE__ */ e.jsx(B, { title: a("Take over :name?", { name: n.name }), action: a("Take it over"), onClose: v, send: (f) => g.router.post(`${u}/take-over`, {}, f), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    p === "delete" && /* @__PURE__ */ e.jsx(B, { title: a("Delete :name?", { name: n.name }), action: a("Delete"), destructive: !0, onClose: v, send: (f) => g.router.delete(u, f), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function Ga({ name: n, url: t, onClose: r }) {
  const i = g.useForm({ name: n }), l = (o) => {
    o.preventDefault(), i.put(t, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (o) => o || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (o) => i.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: i.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Xa({ query: n, payments: t }) {
  s.useBreadcrumbs([{ label: a("Payments") }]);
  const r = (i) => {
    const l = { ...n, ...i };
    g.router.get(b("saas/payments"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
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
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "failed", children: a("Rejected or replaced") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: t, empty: n.search || n.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/payments/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: i.customer })
        ] })
      },
      { label: a("What it is for"), cell: Q },
      { label: a("Amount"), cell: (i) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: F(i.amount, i.currency) }) },
      { label: a("Changed"), cell: (i) => T(i.day) },
      { label: a("State"), cell: (i) => /* @__PURE__ */ e.jsx(Xe, { status: i.status }) }
    ] }) })
  ] });
}
function qa({ payment: n, invoice: t, customer: r, has: i, may: l }) {
  s.useBreadcrumbs([{ label: a("Payments"), href: b("saas/payments") }, { label: n.invoice }]);
  const [o, c] = k.useState(null), [m, h] = k.useState(""), p = b(`saas/payments/${n.id}`), x = F(n.amount, n.currency), j = n.status === "review";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.invoice }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payment of :number", { number: n.invoice }), description: Q(n), actions: l.invoices && /* @__PURE__ */ e.jsx(he, { href: b(`saas/invoices/${t.id}/print`), number: t.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(j ? "Is the money there?" : "Payment") }),
          j && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(oe, { facts: [
            [a("State"), /* @__PURE__ */ e.jsx(Xe, { status: n.status })],
            [a("Amount"), x],
            ...n.account ? [[a("To the account"), `${n.account.bank} ${n.account.number}, ${n.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              l.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/customers/${r.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: r.name }) : r.name,
              " (",
              r.email,
              ")"
            ] })],
            [a("Name on the invoice"), n.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsx(de, { status: t.status })],
            ...t.end ? [[a("Paid until"), T(t.end)]] : []
          ] }),
          n.message && /* @__PURE__ */ e.jsx(C, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.message }) }),
          j && i && /* @__PURE__ */ e.jsx(D, { children: i.status === "grace" ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: i.name }) : i.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: i.name, day: T(i.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: i.name }) })
        ] }),
        j && l.review && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
          /* @__PURE__ */ e.jsx(s.Button, { onClick: () => c("approve"), children: a("Approve") }),
          /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => c("reject"), children: a("Reject") })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { children: [
          n.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${p}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${p}/proof`, alt: a("The proof of :customer", { customer: r.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          n.proof === "pdf" && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${p}/proof`, children: a("Download the PDF") }) }),
          n.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(
      B,
      {
        title: o === "approve" ? a("Approve :amount?", { amount: x }) : a("Reject this payment?"),
        action: a(o === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: o === "reject",
        onClose: () => c(null),
        more: /* @__PURE__ */ e.jsx(C, { id: "note", label: a(o === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "note", rows: 3, maxLength: 500, value: m, onChange: (d) => h(d.target.value) }) }),
        send: (d) => g.router.post(`${p}/${o}`, { note: m }, d),
        children: o === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: r.name, plan: n.plan }) : a(":customer can send another proof. This one is deleted.", { customer: r.name })
      }
    )
  ] });
}
const ue = () => a("Then you have what comes without a plan.");
function Ja({ url: n, version: t, plan: r, has: i, lost: l, products: o, may: c, labels: m, features: h, invoice: p, billTo: x, contact: j, impersonating: d }) {
  s.useBreadcrumbs([{ label: a("Plan") }]);
  const [u, v] = k.useState(null), N = o.some(({ prices: S }) => S.some(({ price: P }) => P > 0)) && !p?.waits && !o.some(({ options: S }) => S.some(({ what: P }) => P === "buy")), f = r !== null && Object.keys(l).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    d && /* @__PURE__ */ e.jsx(D, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    p && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: p.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: p.waits ? a("You sent a proof for :number. You get a mail when we have looked at it.", { number: p.number }) : a(":number: :total, by :day. Your plan starts when we have your payment.", { number: p.number, total: F(p.total, p.currency), day: T(p.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: p.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: p.url, children: p.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? a("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: r === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(Za, { plan: r, waits: p?.waits === !0 }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(Je, { items: i }),
        f && /* @__PURE__ */ e.jsx(Qe, { lost: l, labels: m, features: h, later: !0 })
      ] }),
      !d && (c.keep || c.cancel) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
        c.keep && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => v({ what: "keep" }), children: r?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        c.cancel && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => v({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    o.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        N && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(es, { contact: j }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: o.map((S) => /* @__PURE__ */ e.jsx(as, { product: S, mine: r?.product === S.id, readOnly: d, onChoose: (P, y) => v({ what: P, product: S, interval: y }) }, S.id)) })
    ] }),
    u && /* @__PURE__ */ e.jsx(ss, { choice: u, url: n, version: t, plan: r, labels: m, features: h, billTo: x, open: p?.number, onClose: () => v(null) })
  ] });
}
function Za({ plan: n, waits: t }) {
  if (n.status === "grace" && t) return a("Your period is over. You keep what you have while we look at your payment.");
  if (n.over) return a("This period is over. What comes next starts within a few minutes.");
  if (n.then === "never") return a("It has no end date.");
  const r = T((n.status === "grace" ? n.graceEnd : n.end) ?? "");
  return n.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n.end && a("Your period ended on :day.", { day: T(n.end) }),
    " ",
    a("You keep what you have until :day.", { day: r }),
    " ",
    n.then === "next" ? a("Then you get :plan.", { plan: n.next?.name ?? "" }) : ue()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: r }),
    " ",
    Qa(n)
  ] });
}
function Qa({ then: n, next: t, graceDays: r }) {
  switch (n) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "next":
      return t?.free ? a("Then you get :plan.", { plan: t.name }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: t?.name ?? "" });
    case "grace":
      return a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return ue();
  }
}
function Je({ items: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: n.map(({ label: t, feature: r, value: i }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? R(i === 1) : E(i) })
  ] }, t)) });
}
function es({ contact: n }) {
  return n === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    n.url ? /* @__PURE__ */ e.jsx("a", { href: n.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: n.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: n.text })
  ] });
}
const Ze = (n, t, r) => n === 0 ? a("Free") : t === "year" ? a(":price a year", { price: F(n, r) }) : a(":price a month", { price: F(n, r) });
function as({ product: n, mine: t, readOnly: r, onChoose: i }) {
  const { options: l, prices: o, currency: c } = n, m = (h, p) => {
    const x = h === "trial" ? a("Try it for :count days", { count: n.trialDays }) : a(h === "start" ? "Take this plan" : h === "buy" ? "Buy" : "Take it after this period");
    return l.filter((j) => j.what === h).length > 1 ? `${x} (${a(p === "year" ? "By the year" : "By the month")})` : x;
  };
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: n.name }),
        t && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: h, interval: p }) => Ze(h, p, c)))].map((h) => /* @__PURE__ */ e.jsx("p", { children: h }, h)) }),
      o.some(({ price: h, total: p }) => p > h) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      n.description && /* @__PURE__ */ e.jsx(s.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.description })
    ] }),
    /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(Je, { items: n.includes }) }),
    !r && l.length > 0 && /* @__PURE__ */ e.jsx(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: l.map(({ what: h, interval: p }) => /* @__PURE__ */ e.jsx(s.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: h === "next" || h === "trial" && l.some((x) => x.what === "buy") ? "outline" : "default", "aria-label": `${n.name}: ${m(h, p)}`, onClick: () => i(h, p), children: m(h, p) }, h + p)) })
  ] });
}
function Qe({ lost: n, labels: t, features: r, later: i = !1 }) {
  const l = Object.entries(n).map(([c, m]) => r.includes(c) ? t[c] : `${t[c]}: ${m}`).join(", "), o = Object.keys(n).some((c) => !r.includes(c));
  return /* @__PURE__ */ e.jsxs(D, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      i ? a("As things are now, this goes out of use then: :things.", { things: l }) : a("This goes out of use: :things.", { things: l }),
      " ",
      a("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: a(i ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function ss({ choice: { what: n, product: t, interval: r }, url: i, version: l, plan: o, labels: c, features: m, billTo: h, open: p, onClose: x }) {
  const [j, d] = k.useState(h ?? { name: "", address: "", taxNumber: "" }), [u, v] = k.useState({}), N = { product: t?.id, interval: r }, f = q(`${i}/${n}/impact`, N, u), S = t?.name ?? o?.name ?? "", P = o?.end ? T(o.end) : "", y = t?.prices.find((w) => w.interval === r), L = {
    trial: { title: a("Try :plan?", { plan: S }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: t?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: S }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: S }),
      action: a("Make the invoice"),
      text: [
        y ? a("You get an invoice of :total, for :period.", { total: F(y.total, t?.currency ?? ""), period: a(r === "year" ? "a year" : "a month") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: P }) : a("The plan starts when we have your payment."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        p ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: p }) : ""
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: S }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: P, plan: S }), y && y.price > 0 ? a("It costs :price. Ask us before that day how to pay for it.", { price: Ze(y.price, y.interval, t?.currency ?? "") }) : a("It costs nothing."), a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: S }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: P }), ue(), a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: S }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[n];
  return /* @__PURE__ */ e.jsx(
    B,
    {
      title: L.title,
      action: L.action,
      back: a("Back"),
      destructive: n === "cancel",
      ready: f !== null,
      onClose: x,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        f !== null && Object.keys(f).length > 0 && /* @__PURE__ */ e.jsx(Qe, { lost: f, labels: c, features: m, later: n === "next" || n === "cancel" || n === "buy" }),
        n === "buy" && /* @__PURE__ */ e.jsx(ns, { to: j, onChange: d })
      ] }),
      send: (w) => g.router.post(`${i}/${n}`, { ...N, version: l, confirmed: f, ...n === "buy" && j }, { ...w, onError: (A) => {
        v(A), w.onError(A);
      } }),
      children: L.text.filter(Boolean).join(" ")
    }
  );
}
function ns({ to: n, onChange: t }) {
  const r = (i) => ({ id: i, value: n[i], onChange: (l) => t({ ...n, [i]: l.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function ts(n) {
  return /* @__PURE__ */ e.jsx(rs, { ...n }, n.version);
}
function rs({ version: n, plans: t, trials: r, graceDays: i, people: l, settingsNav: o }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Plan rules") }]);
  const c = g.useForm({ plans: t, trials: r, graceDays: String(i), reason: "" }), { data: m } = c, h = c.errors, p = () => {
    c.transform((x) => ({ ...x, version: n, graceDays: O(x.graceDays) })), c.put(b("settings/plans"), { preserveScroll: !0 });
  };
  return s.useUnsavedChanges(c.isDirty, p), /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: o, current: "plans", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (x) => {
      x.preventDefault(), p();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            U,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: m.plans,
              onChange: (x) => c.setData("plans", x)
            }
          ),
          /* @__PURE__ */ e.jsx(I, { message: h.plans }),
          t && !m.plans && /* @__PURE__ */ e.jsxs(D, { children: [
            l.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: l.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !t && m.plans && l.all > 0 && /* @__PURE__ */ e.jsxs(D, { children: [
            l.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: l.all }),
            " ",
            l.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              l.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: l.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(U, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: m.trials, onChange: (x) => c.setData("trials", x) }),
          r && !m.trials && l.trialing > 0 && /* @__PURE__ */ e.jsx(D, { children: l.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: l.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(C, { id: "grace", label: a("Days of grace"), error: h.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "grace", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: m.graceDays, "aria-invalid": h.graceDays !== void 0, onChange: (x) => c.setData("graceDays", x.target.value) }) }),
          O(m.graceDays) !== i && l.grace > 0 && /* @__PURE__ */ e.jsxs(D, { children: [
            l.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: l.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (x) => c.setData("reason", x), error: h.reason }),
        /* @__PURE__ */ e.jsx(I, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const fe = (n) => n.trim() === "" ? null : O(n) ?? n;
function ls(n) {
  return /* @__PURE__ */ e.jsx(is, { ...n }, n.product.version);
}
function is({ id: n, product: t, customers: r, list: i }) {
  const l = n === null ? a("New plan") : t.name;
  s.useBreadcrumbs([i ? { label: a("Plans"), href: b("saas/products") } : { label: a("Plans") }, { label: l }]);
  const o = g.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    trial: String(t.trial),
    includes: Object.fromEntries(t.includes.map(({ key: x, to: j, value: d }) => [x, { to: j, value: d === null ? "" : String(d) }]))
  }), { data: c } = o, m = o.errors, h = () => {
    o.transform((x) => ({
      ...x,
      version: t.version,
      monthly: fe(x.monthly),
      yearly: fe(x.yearly),
      trial: O(x.trial),
      includes: Object.fromEntries(Object.entries(x.includes).map(([j, { to: d, value: u }]) => [j, { to: d, value: O(u) }]))
    })), n === null ? o.post(b("saas/products")) : o.put(b(`saas/products/${n}`));
  };
  s.useUnsavedChanges(o.isDirty, h);
  const p = (x, j) => o.setData("includes", { ...c.includes, [x]: { to: "default", value: "", ...c.includes[x], ...j } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (x) => {
    x.preventDefault(), h();
  }, children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: l }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: l, back: i ? { href: b("saas/products"), label: a("Back to plans") } : void 0 }),
    n !== null && /* @__PURE__ */ e.jsxs(D, { children: [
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
        /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: m.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 100, value: c.name, "aria-invalid": m.name !== void 0, onChange: (x) => o.setData("name", x.target.value) }) }),
        /* @__PURE__ */ e.jsx(C, { id: "description", label: a("Description"), error: m.description, children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: c.description, "aria-invalid": m.description !== void 0, onChange: (x) => o.setData("description", x.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((x) => /* @__PURE__ */ e.jsx(
          C,
          {
            id: x,
            label: x === "monthly" ? a("Price a month (:currency)", { currency: t.currency }) : a("Price a year (:currency)", { currency: t.currency }),
            error: m[x],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(s.Input, { id: x, type: "number", min: 0, step: 1, inputMode: "numeric", value: c[x], "aria-invalid": m[x] !== void 0, onChange: (j) => o.setData(x, j.target.value) })
          },
          x
        )) }),
        /* @__PURE__ */ e.jsx(C, { id: "trial", label: a("Days of trial"), error: m.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: c.trial, "aria-invalid": m.trial !== void 0, onChange: (x) => o.setData("trial", x.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(s.Switch, { id: "active", checked: c.active, onCheckedChange: (x) => o.setData("active", x) }),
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
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: x, label: j, feature: d, everyone: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `include-${x}`, children: j }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(s.Select, { value: c.includes[x]?.to, onValueChange: (v) => p(x, { to: v }), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `include-${x}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: d ? R(u === 1) : E(u) }) }),
              d ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          c.includes[x]?.to === "number" && /* @__PURE__ */ e.jsx(
            s.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: j }),
              value: c.includes[x]?.value ?? "",
              "aria-invalid": m[`includes.${x}.value`] !== void 0,
              onChange: (v) => p(x, { value: v.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(I, { message: m[`includes.${x}.to`] ?? m[`includes.${x}.value`] })
      ] }, x)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(I, { message: m.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function os({ monthly: n, yearly: t, currency: r, trial: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: F(n, r) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: F(t, r) }) }),
    n === null && t === null && a("No price"),
    i > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: i }) })
  ] });
}
function cs({ products: n, may: t }) {
  s.useBreadcrumbs([{ label: a("Plans") }]);
  const [r, i] = k.useState(null), [l, o] = k.useState(!1), c = (h, p) => {
    const x = n.map((j) => j.id);
    x.splice(p, 0, ...x.splice(h, 1)), g.router.put(b("saas/products/order"), { ids: x }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, m = /* @__PURE__ */ e.jsx(s.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: b("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(Z, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? m : void 0 }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: { rows: n, total: n.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/products/${h.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: h.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.name }),
          !h.active && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          h.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: h.description })
        ] })
      },
      { label: a("Price"), cell: (h) => /* @__PURE__ */ e.jsx(os, { ...h }) },
      { label: a("Includes"), cell: (h) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: te(h.includes) }) },
      { label: a("Customers"), cell: (h) => h.customers },
      ...t.update || t.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (h) => {
          const p = n.indexOf(h);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !h.used && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: h.name }), onClick: () => i(h), children: /* @__PURE__ */ e.jsx(Ee, {}) }),
            t.update && n.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || p === 0, "aria-label": a("Move :name up", { name: h.name }), onClick: () => c(p, p - 1), children: /* @__PURE__ */ e.jsx(xa, {}) }),
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || p === n.length - 1, "aria-label": a("Move :name down", { name: h.name }), onClick: () => c(p, p + 1), children: /* @__PURE__ */ e.jsx(ua, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    r && /* @__PURE__ */ e.jsx(
      B,
      {
        title: a("Delete :name?", { name: r.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => i(null),
        send: (h) => g.router.delete(b(`saas/products/${r.id}`), h),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function ds({ usage: n }) {
  return s.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: n.map(({ key: t, ...r }) => /* @__PURE__ */ e.jsx(hs, { ...r }, t)) }),
    n.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: r, waiting: i }) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Not in use: :things", { things: r }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(H, { list: i, empty: null, columns: [
        { label: a("Name"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.title }) },
        { label: a("What you can do"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: l.why }) }
      ] })
    ] }, t))
  ] });
}
function hs({ label: n, limit: t, total: r, inUse: i }) {
  const l = t === null ? 0 : t === 0 ? 100 : Math.min(100, r / t * 100), o = t !== null && r >= t;
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: n }),
      r !== i && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a(":used in use, :waiting not in use", { used: i, waiting: r - i }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: t === null ? r : a(":used of :limit", { used: r, limit: t }) }),
      t === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${l}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? r > t ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: t - r }) })
      ] })
    ] })
  ] });
}
function us({ query: n, entities: t, workspaces: r }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const i = (l) => {
    const o = { ...n, ...l };
    g.router.get(b("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.state ?? "all", onValueChange: (l) => i({ state: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(H, { list: r, empty: n.search || n.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: a("People"), cell: (l) => l.people },
      ...t.map((l) => ({ label: l.label, cell: (o) => K(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(z, { ...l }) }
    ] }) })
  ] });
}
function ms({ workspace: n, people: t, entities: r, may: i, self: l }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: b("saas/workspaces") }, { label: n.name }]);
  const [o, c] = k.useState(null), [m, h] = k.useState(!1), p = b(`saas/workspaces/${n.id}`), x = i.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: b("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...x ? [{
            label: n.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Ae, {}),
            destructive: !n.staff,
            onSelect: () => c({ url: `${p}/switch`, name: n.name, on: n.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(ma, {}), onSelect: () => h(!0) }] : [],
          ...i.log ? [{ label: a("What staff changed"), href: b(`activity?type=workspace&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Me, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(z, { ...n })
      }
    ),
    l && i.switch && /* @__PURE__ */ e.jsx(D, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(g.Link, { href: b(`saas/customers/${n.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: n.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n.owner.name }),
        n.owner.email !== n.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: n.owner.email })
      ] })
    ] }),
    r.map((j) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: j.label }) }),
      /* @__PURE__ */ e.jsx(H, { list: j, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (d) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: d.title }) },
        { label: a("State"), cell: (d) => /* @__PURE__ */ e.jsx(z, { ...d }) },
        ...x ? [{
          label: a("Actions"),
          action: !0,
          cell: (d) => /* @__PURE__ */ e.jsx(
            s.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": d.staff ? a("Switch :name on again", { name: d.title }) : a("Switch :name off", { name: d.title }),
              onClick: () => c({ url: `${p}/${j.key}/${d.id}/switch`, name: d.title, on: d.staff, whole: !1 }),
              children: d.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, j.key)),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(H, { list: t, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (j) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: j.name }),
          j.email !== j.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: j.email })
        ] }) },
        { label: a("Role"), cell: (j) => j.invited ? a(":role, invited", { role: W(j.role) }) : W(j.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(xs, { switching: o, onClose: () => c(null) }),
    m && /* @__PURE__ */ e.jsx(ps, { workspace: n, url: `${p}/transfer`, labels: Object.fromEntries(r.map((j) => [j.key, j.label])), onClose: () => h(!1) })
  ] });
}
function xs({ switching: { url: n, name: t, on: r, whole: i }, onClose: l }) {
  const o = g.useForm({ on: r, reason: "" }), c = (m) => {
    m.preventDefault(), o.post(n, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (m) => m || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: r ? a("Switch :name on again?", { name: t }) : a("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a(r ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(Y, { value: o.data.reason, onChange: (m) => o.setData("reason", m), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(I, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: o.processing, children: a(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function ps({ workspace: n, url: t, labels: r, onClose: i }) {
  const l = g.useForm({ email: "", reason: "" }), o = l.errors, c = q(`${t}/impact`, { email: l.data.email }, l.errors), m = Object.entries(c ?? {}), h = (p) => {
    p.preventDefault(), l.transform((x) => ({ ...x, confirmed: c })), l.post(t, { preserveScroll: !0, onSuccess: i });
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
    /* @__PURE__ */ e.jsxs("form", { onSubmit: h, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (p) => l.setData("email", p.target.value) }) }),
      m.length > 0 && /* @__PURE__ */ e.jsx(D, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: m.map(([p, x]) => `${r[p] ?? a("Workspaces")}: ${x}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(Y, { value: l.data.reason, onChange: (p) => l.setData("reason", p), error: o.reason }),
      /* @__PURE__ */ e.jsx(I, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing || c === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
aa({
  pages: {
    "Saas/Customers/Index": $a,
    "Saas/Customers/Show": Fa,
    "Saas/Products/Index": cs,
    "Saas/Products/Edit": ls,
    "Saas/Workspaces/Index": us,
    "Saas/Workspaces/Show": ms,
    "Saas/Invoices/Index": La,
    "Saas/Payments/Index": Xa,
    "Saas/Payments/Show": qa,
    "Saas/Access": Sa,
    "Saas/PlanRules": ts,
    "Saas/Billing": Da,
    // Customers
    "Saas/Home": Aa,
    "Saas/MyWorkspaces/Index": Ya,
    "Saas/MyWorkspaces/Show": Ka,
    "Saas/Plan": Ja,
    "Saas/MyInvoices/Index": za,
    "Saas/MyInvoices/Show": Ea,
    "Saas/Usage": ds,
    "Saas/Invitation": Ma
  }
});
