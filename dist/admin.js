function he() {
  const n = globalThis.Sunrice;
  if (!n)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return n;
}
function aa(n) {
  const t = he();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, l] of Object.entries(n.pages ?? {}))
    t.registerPage(r, l);
  for (const [r, l] of Object.entries(n.lazyPages ?? {}))
    t.registerPageLoader(r, l);
}
function a(n, t = {}) {
  return he().t(n, t);
}
function b(n = "") {
  return he().adminUrl(n);
}
const be = globalThis.Sunrice;
if (!be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = be.modules["react/jsx-runtime"], ye = globalThis.Sunrice;
if (!ye) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const s = ye.modules["@imajiner/admin-sdk/ui"], we = globalThis.Sunrice;
if (!we) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const f = we.modules["@inertiajs/react"], Ce = globalThis.Sunrice;
if (!Ce) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const k = Ce.modules.react, sa = (n) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n) ? n : (n.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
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
  for (const l of n) {
    if (l === "-" || l === "_" || l <= " ") {
      r = t.length > 0;
      continue;
    }
    t.length === 0 ? t += l.toLowerCase() : t += r ? l.toUpperCase() : l, r = !1;
  }
  return t;
}, ra = (n) => {
  const t = ta(n);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, re = (...n) => {
  const t = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const l of r.split(/\s+/))
        l && t.add(l);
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
function se(n) {
  return n != null;
}
function la(n, t = {}) {
  const r = t.attributeNames ?? {}, l = (d) => r[d] ?? d, i = n.size ?? n.width ?? _.width, o = n.size ?? n.height ?? _.height, c = n.aliases?.filter((d) => typeof d == "string" && d.trim() !== "").map((d) => `lucide-${d}`) ?? [], x = [...n.name ? [`lucide-${n.name}`] : [], ...c], u = t.className?.split(" ").filter(Boolean) ?? [], j = t.includeDefaultClasses === !1 ? re(...u) : re("lucide", ...x, ...u);
  let m = t.strokeWidth ?? _["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const d = Number(m) * Number(n.size ?? n.width ?? _.width) / Number(t.size ?? t.width ?? _.width);
    Number.isFinite(d) && (m = d);
  }
  return [
    "svg",
    {
      ...Object.entries(_).reduce((d, [h, v]) => (d[l(h)] = v, d), {}),
      ..."color" in t && t.color && {
        [l("stroke")]: t.color
      },
      ..."size" in t && se(t.size) && {
        [l("width")]: t.size,
        [l("height")]: t.size
      },
      ..."width" in t && se(t.width) && {
        [l("width")]: t.width
      },
      ..."height" in t && se(t.height) && {
        [l("height")]: t.height
      },
      [l("stroke-width")]: m,
      ...j && {
        [l("class")]: j
      },
      [l("viewBox")]: `0 0 ${i} ${o}`,
      ...t.hasA11yProp === !1 ? {
        [l("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    n.node.map((d) => {
      const [h, v, N] = d, g = t.nonScalingStroke ? { [l("vector-effect")]: "non-scaling-stroke", ...v } : v;
      return N ? [h, g, N] : [h, g];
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
    height: l,
    strokeWidth: i,
    absoluteStrokeWidth: o,
    nonScalingStroke: c,
    className: x = "",
    children: u,
    iconNode: j = [],
    icon: m = {
      node: j,
      aliases: [],
      size: 24
    },
    ...p
  }, d) => {
    const {
      size: h = 24,
      strokeWidth: v = 2,
      absoluteStrokeWidth: N = !1,
      nonScalingStroke: g = !1,
      color: I = "currentColor",
      className: D = ""
    } = da() ?? {}, y = oa(p), [$, w, O = []] = ia(m, {
      color: n ?? I,
      width: r ?? t ?? h,
      height: l ?? t ?? h,
      strokeWidth: i ?? v,
      absoluteStrokeWidth: o ?? N,
      nonScalingStroke: c ?? g,
      className: re(D, x),
      hasA11yProp: y,
      attributes: p
    });
    return k.createElement(
      $,
      {
        ref: d,
        ...w
      },
      [
        ...O.map(([L, ea]) => k.createElement(L, ea)),
        ...Array.isArray(u) ? u : [u]
      ]
    );
  }
);
function B(n, t = [], r = []) {
  const l = typeof n == "string" ? na(n, t, r) : n, i = k.forwardRef(
    ({ className: o, ...c }, x) => k.createElement(ha, {
      ref: x,
      icon: l,
      className: o,
      ...c
    })
  );
  return l.name && (i.displayName = ra(l.name)), i;
}
const Ne = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
Ne.node;
const ua = B(Ne), ke = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
ke.node;
const ma = B(ke), Se = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Se.node;
const xa = B(Se), Te = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
Te.node;
const pa = B(Te), De = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
De.node;
const ja = B(De), Ie = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Ie.node;
const $e = B(Ie), Pe = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
Pe.node;
const fa = B(Pe), Be = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Be.node;
const ga = B(Be), He = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
He.node;
const va = B(He), We = {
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
We.node;
const ba = B(We), Fe = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Fe.node;
const ee = B(Fe), Ae = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Ae.node;
const Oe = B(Ae), Le = {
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
Le.node;
const ya = B(Le), Me = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Me.node;
const ze = B(Me), Ee = {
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
Ee.node;
const Ye = B(Ee), Re = {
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
const wa = B(Re), _e = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
_e.node;
const Ca = B(_e);
function C({ id: n, label: t, help: r, error: l, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, children: t }),
    i,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(P, { message: l })
  ] });
}
function P({ message: n }) {
  return n ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: n }) : null;
}
function U({ id: n, label: t, help: r, checked: l, onChange: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(s.Switch, { id: n, checked: l, onCheckedChange: i }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function R({ value: n, onChange: t, error: r }) {
  return /* @__PURE__ */ e.jsx(C, { id: "reason", label: a("Reason"), error: r, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "reason", rows: 2, maxLength: 250, value: n, "aria-invalid": r !== void 0, onChange: (l) => t(l.target.value) }) });
}
function T({ children: n }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(wa, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: n })
  ] });
}
function Ve(n, t, r) {
  const l = JSON.stringify(t), [i, o] = k.useState(null);
  return k.useEffect(() => {
    const c = new AbortController(), x = window.setTimeout(async () => {
      try {
        const u = document.cookie.split("; ").find((m) => m.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", j = await fetch(n, {
          method: "POST",
          body: l,
          signal: c.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(u) }
        });
        o({ body: l, errors: r, said: j.ok ? { ...await j.json() } : {} });
      } catch {
        c.signal.aborted || o({ body: l, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), c.abort();
    };
  }, [n, l, r]), i?.body === l && i.errors === r ? i.said : null;
}
function q(n, t, r) {
  return Ve(n, t, r);
}
function Ue({ impact: n, labels: t }) {
  const r = Object.entries(n ?? {});
  return r.length > 0 ? /* @__PURE__ */ e.jsx(T, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: r.map(([l, i]) => `${t[l] ?? l}: ${i}`).join(", ") }) }) : n === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function A(n) {
  return /^\d+$/.test(n.trim()) ? Number(n) : null;
}
function S(n) {
  const [t = 0, r = 1, l = 1] = n.split("-").map(Number);
  return new Date(t, r - 1, l).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Na = ({ limits: n, features: t, customers: r }) => ({
  limits: Object.fromEntries(n.map(({ key: l, value: i }) => [l, { to: i === null ? "unlimited" : "number", value: i === null ? "" : String(i) }])),
  open: Object.fromEntries(n.filter(({ open: l }) => l !== null).map(({ key: l, open: i }) => [l, i === !0])),
  features: Object.fromEntries(t.map(({ key: l, state: i }) => [l, i])),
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
  const { version: t, limits: r, features: l, settingsNav: i } = n;
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Access") }]);
  const o = f.useForm(Na(n)), c = o.errors, x = {
    version: t,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([d, { to: h, value: v }]) => [d, { to: h, value: A(v) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, u = q(b("saas/access/impact"), x, o.errors), j = () => {
    o.transform((d) => ({ ...x, reason: d.reason, confirmed: u })), o.put(b("settings/access"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(o.isDirty, j);
  const m = (d, h) => o.setData("limits", { ...o.data.limits, [d]: { to: "number", value: "", ...o.data.limits[d], ...h } }), p = (d) => u?.[d] ?? 0;
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: i, current: "access", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (d) => {
      d.preventDefault(), j();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: d, label: h, open: v }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `limit-${d}`, children: h }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.limits[d]?.to, onValueChange: (N) => m(d, { to: N }), children: [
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
                  "aria-label": a("How many :things", { things: h }),
                  value: o.data.limits[d]?.value ?? "",
                  "aria-invalid": c[`limits.${d}.value`] !== void 0,
                  onChange: (N) => m(d, { value: N.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: c[`limits.${d}.to`] ?? c[`limits.${d}.value`] })
          ] }),
          p(d) > 0 && /* @__PURE__ */ e.jsx(T, { children: p(d) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: p(d) }) }),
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
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:grid saas:gap-5", children: ka().map(({ key: d, label: h, help: v }) => /* @__PURE__ */ e.jsx(
          U,
          {
            id: `customers-${d}`,
            label: h,
            help: v,
            checked: o.data.customers[d] === !0,
            onChange: (N) => o.setData("customers", { ...o.data.customers, [d]: N })
          },
          d
        )) })
      ] }),
      l.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: l.map(({ key: d, label: h }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `feature-${d}`, children: h }),
            /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.features[d], onValueChange: (v) => o.setData("features", { ...o.data.features, [d]: v }), children: [
              /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `feature-${d}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: c[`features.${d}`] })
          ] }),
          p(d) > 0 && /* @__PURE__ */ e.jsx(T, { children: p(d) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: p(d) }) })
        ] }, d)) })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: o.data.reason, onChange: (d) => o.setData("reason", d), error: c.reason }),
        /* @__PURE__ */ e.jsx(P, { message: c.confirmed ?? c.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing || u === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function Da(n) {
  return /* @__PURE__ */ e.jsx(Ia, { ...n }, n.version);
}
function Ia({ version: n, values: t, plans: r, open: l, waiting: i, settingsNav: o }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Billing") }]);
  const c = f.useForm({ ...t, numberDigits: String(t.numberDigits), daysToPay: String(t.daysToPay), reason: "" }), { data: x } = c, u = c.errors, j = { numberFormat: x.numberFormat, numberDigits: A(x.numberDigits), numberYearly: x.numberYearly }, m = Ve(b("saas/billing/number"), j, c.errors), p = () => {
    c.transform((h) => ({ ...h, version: n, taxRate: h.taxRate.trim().replace(",", "."), numberDigits: A(h.numberDigits), daysToPay: A(h.daysToPay) })), c.put(b("settings/billing"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(c.isDirty, p);
  const d = (h) => ({
    id: h,
    value: x[h],
    "aria-invalid": u[h] !== void 0,
    onChange: (v) => c.setData(h, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: o, current: "billing", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
      h.preventDefault(), p();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          U,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: x.billing,
            onChange: (h) => c.setData("billing", h)
          }
        ),
        /* @__PURE__ */ e.jsx(P, { message: u.billing }),
        !r && /* @__PURE__ */ e.jsx(T, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        t.billing && !x.billing && l > 0 && /* @__PURE__ */ e.jsx(T, { children: l === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: l }) }),
        /* @__PURE__ */ e.jsx(C, { id: "daysToPay", label: a("Days to pay"), help: a("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: u.daysToPay, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...d("daysToPay") }) })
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
                checked: x.bankTransfer,
                onChange: (h) => c.setData("bankTransfer", h)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: u.bankTransfer }),
            t.bankTransfer && !x.bankTransfer && i > 0 && /* @__PURE__ */ e.jsx(T, { children: i === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: i }) })
          ] }),
          /* @__PURE__ */ e.jsx(C, { id: "bankName", label: a("Bank"), error: u.bankName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...d("bankName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankNumber", label: a("Account number"), error: u.bankNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...d("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankHolder", label: a("Account holder"), error: u.bankHolder, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...d("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: u.bankInstructions, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, ...d("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "proofEmail", label: a("Mail for each new proof to (optional)"), help: a("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: u.proofEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...d("proofEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "sellerName", label: a("Name"), error: u.sellerName, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, ...d("sellerName") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerTaxNumber", label: a("Tax number"), error: u.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, ...d("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerAddress", label: a("Address"), error: u.sellerAddress, children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 3, maxLength: 500, ...d("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: u.sellerEmail, children: /* @__PURE__ */ e.jsx(s.Input, { type: "email", maxLength: 255, ...d("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: u.taxRate, children: /* @__PURE__ */ e.jsx(s.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...d("taxRate") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: x.taxIncluded ? "included" : "added", onValueChange: (h) => c.setData("taxIncluded", h === "included"), children: [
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
          /* @__PURE__ */ e.jsxs(C, { id: "numberFormat", label: a("Format"), error: u.numberFormat ?? m?.problem, children: [
            /* @__PURE__ */ e.jsx(s.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...d("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: m?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([h, v]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: h }),
            /* @__PURE__ */ e.jsx("dd", { children: v })
          ] }, h)) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: u.numberDigits, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...d("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: x.numberYearly ? "yearly" : "never", onValueChange: (h) => c.setData("numberYearly", h === "yearly"), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: x.reason, onChange: (h) => c.setData("reason", h), error: u.reason }),
        /* @__PURE__ */ e.jsx(P, { message: u.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function F({ list: n, columns: t, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Table, { children: [
      /* @__PURE__ */ e.jsx(s.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(s.TableRow, { children: t.map((l) => /* @__PURE__ */ e.jsx(s.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: l.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: l.label }) : l.label }, l.label)) }) }),
      /* @__PURE__ */ e.jsxs(s.TableBody, { className: "saas:max-lg:block", children: [
        n.rows.map((l) => /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: t.map((i, o) => {
          const c = o > 0 && !i.action;
          return /* @__PURE__ */ e.jsxs(s.TableCell, { className: c ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${i.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            c && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: i.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: i.cell(l) })
          ] }, i.label);
        }) }, l.id)),
        n.rows.length === 0 && /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(s.TableCell, { colSpan: t.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: r }) })
      ] })
    ] }),
    n.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: n.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: n.page, pages: n.pages }) }),
        /* @__PURE__ */ e.jsx(xe, { href: n.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(ja, {}) }),
        /* @__PURE__ */ e.jsx(xe, { href: n.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx($e, {}) })
      ] })
    ] })
  ] });
}
function xe({ href: n, label: t, children: r }) {
  return n === null ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: r }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: n, preserveScroll: !0, "aria-label": t, children: r }) });
}
function z({ active: n, state: t }) {
  return /* @__PURE__ */ e.jsx(s.Badge, { variant: n ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function le(n) {
  return n.length === 0 ? a("The same as everyone") : n.map(({ label: t, feature: r, value: l }) => `${t}: ${r ? Y(l === 1) : E(l)}`).join(", ");
}
const W = (n, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(n), E = (n) => n === null ? a("Unlimited") : String(n), Y = (n) => a(n ? "On" : "Off");
function K({ total: n, inUse: t }) {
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
function $a({ query: n, entities: t, customers: r }) {
  s.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (i) => {
    const o = { ...n, ...i };
    f.router.get(b("saas/customers"), { ...o.search && { search: o.search }, ...o.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (i) => l({ search: i }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.own ? "own" : "all", onValueChange: (i) => l({ own: i === "own" }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("Limits"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: r, empty: n.search || n.own ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/customers/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.name }),
          i.email !== i.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: i.email })
        ] })
      },
      { label: a("Plan"), cell: (i) => i.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (i) => i.workspaces },
      ...t.map((i) => ({ label: i.label, cell: (o) => K(o.usage[i.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (i) => i.own ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: i.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
const Ke = (n) => a(n === "year" ? "By the year" : "By the month");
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
function V({ label: n, value: t, action: r, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: t }),
      l && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: l })
    ] }),
    r
  ] });
}
function G({ shown: n, name: t, label: r = a("Change"), onClick: l }) {
  return n ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", "aria-label": t, onClick: l, children: r }) : null;
}
function ie({ own: n, said: t }) {
  const r = { said: t, until: n.until ? S(n.until) : "", by: n.by ?? a("the system"), on: n.on ? S(n.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: n.until ? a("Set to :said until :until, by :by on :on.", r) : a("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: n.reason }) })
  ] });
}
function Pa({ plan: n, off: t, products: r, grace: l, may: i, self: o, onChange: c, onGrace: x }) {
  const u = (d) => i[d] && !o && !t, j = oe(n), m = i.plan && !r.some((d) => d.active), p = J(n?.status ?? "");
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
              Ke(n.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(G, { shown: u("plan") && !m, name: Ge(n), label: oe(n) ? void 0 : a("Give a plan"), onClick: () => c("plan") }),
          children: m ? a("There is no plan to give yet. Make one on the Plans page.") : !j && a("They have what everyone has.")
        }
      ),
      n && /* @__PURE__ */ e.jsx(V, { label: a("Status"), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: p.variant, children: p.label }), action: /* @__PURE__ */ e.jsx(G, { shown: u("status"), name: X(a("Status")), onClick: () => c("status") }), children: n.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      n && j && /* @__PURE__ */ e.jsxs(
        V,
        {
          label: n.status === "grace" ? a("End of grace") : a("End date"),
          value: ce(n) === null ? a("No end date") : S(ce(n) ?? ""),
          action: /* @__PURE__ */ e.jsx(G, { shown: u("dates"), name: X(a("End date")), onClick: () => c("dates") }),
          children: [
            n.status === "grace" && n.end && `${a("The period ended on :day.", { day: S(n.end) })} `,
            n.cancelled && `${a("Cancelled by the customer.")} `,
            Ba(n)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(V, { label: a("Days of grace"), value: String(l.days), action: /* @__PURE__ */ e.jsx(G, { shown: i.grace && !o, name: X(a("Days of grace")), onClick: x }), children: l.own ? /* @__PURE__ */ e.jsx(ie, { own: l.own, said: String(l.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const X = (n) => a("Change :name", { name: n }), oe = (n) => n !== null && n.status !== "ended", Ge = (n) => oe(n) ? X(a("Plan")) : a("Give a plan");
function Ba({ then: n, chosen: t }) {
  switch (n) {
    case "same":
      return a("Then the next period begins by itself, since it costs nothing.");
    case "paid":
      return a("The next period is paid already, and begins then.");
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
const ce = (n) => n?.status === "grace" ? n.graceEnd : n?.end ?? null;
function Ha({ what: n, customer: t, plan: r, version: l, products: i, suggested: o, labels: c, onClose: x }) {
  const u = i.filter((w) => w.active), j = u.find((w) => w.id === r?.next) ?? u[0], m = b(`saas/customers/${t.id}/plan/${n}`), p = f.useForm({
    product: j?.id ?? 0,
    interval: j?.intervals.find((w) => w === r?.interval) ?? j?.intervals[0] ?? "",
    forever: !1,
    to: r?.status === "active" ? "ended" : "active",
    until: n === "dates" && ce(r) || o,
    reason: ""
  }), { data: d } = p, h = p.errors, v = n === "plan" ? { product: d.product, interval: d.interval, forever: d.forever } : n === "status" ? { to: d.to } : { until: d.until }, N = q(`${m}/impact`, v, p.errors), g = u.find((w) => w.id === d.product), I = i.find((w) => w.id === r?.next), D = n === "plan" ? a("Plan") : n === "status" ? a("Status") : r?.status === "grace" ? a("End of grace") : a("End date"), y = (w) => {
    const O = u.find((L) => L.id === w)?.intervals ?? [];
    p.setData((L) => ({ ...L, product: w, interval: O.includes(L.interval) ? L.interval : O[0] ?? "" }));
  }, $ = (w) => {
    w.preventDefault(), p.transform(({ reason: O }) => ({ ...v, version: l, reason: O, confirmed: N })), p.post(m, { preserveScroll: !0, onSuccess: x });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (w) => w || x(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n === "plan" ? Ge(r) : X(D) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: r ? a("For :customer. Now: :state.", { customer: t.name, state: `${r.name} (${J(r.status).label})` }) : a("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: $, className: "saas:grid saas:gap-4", children: [
      n === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: h.product, help: g && a("Includes: :things. The rest is the same as for everyone.", { things: le(g.includes) }), children: /* @__PURE__ */ e.jsx(ne, { id: "product", value: String(d.product), onChange: (w) => y(Number(w)), options: u.map((w) => [String(w.id), w.name]) }) }),
        /* @__PURE__ */ e.jsxs(C, { id: "interval", label: a("Period"), error: h.interval, help: d.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !d.forever && /* @__PURE__ */ e.jsx(ne, { id: "interval", value: d.interval, onChange: (w) => p.setData("interval", w), options: (g?.intervals ?? []).map((w) => [w, Ke(w)]) }),
          /* @__PURE__ */ e.jsx(pe, { checked: d.forever, onChange: (w) => p.setData("forever", w) })
        ] })
      ] }),
      n === "status" && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "to",
          label: a("Set to"),
          error: h.to,
          help: d.to === "ended" ? a("They have what everyone has from now on.") : I && a("A new period begins, with what :plan includes now: :things.", { plan: I.name, things: le(I.includes) }),
          children: /* @__PURE__ */ e.jsx(ne, { id: "to", value: d.to, onChange: (w) => p.setData("to", w), options: [
            ...r?.status === "active" ? [] : [["active", J("active").label]],
            ...r?.status === "ended" ? [] : [["ended", J("ended").label]]
          ] })
        }
      ),
      n === "dates" && /* @__PURE__ */ e.jsxs(C, { id: "until", label: a("Last day"), error: h.until, children: [
        d.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: d.until, invalid: h.until !== void 0, onChange: (w) => p.setData("until", w ?? o) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(pe, { checked: d.until === null, onChange: (w) => p.setData("until", w ? null : r.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(Ue, { impact: N, labels: c }),
      /* @__PURE__ */ e.jsx(R, { value: d.reason, onChange: (w) => p.setData("reason", w), error: h.reason }),
      /* @__PURE__ */ e.jsx(P, { message: h.confirmed ?? (n === "status" ? void 0 : h.to) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: x, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: p.processing || N === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ne({ id: n, value: t, options: r, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(s.Select, { value: t, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: n, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(s.SelectContent, { children: r.map(([i, o]) => /* @__PURE__ */ e.jsx(s.SelectItem, { value: i, children: o }, i)) })
  ] });
}
function pe({ checked: n, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: n, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Wa({ customer: n, plan: t, version: r, products: l, grace: i, limits: o, features: c, suggested: x, workspaces: u, may: j, self: m, plansOff: p }) {
  s.useBreadcrumbs([{ label: a("Customers"), href: b("saas/customers") }, { label: n.name }]);
  const [d, h] = k.useState(null), [v, N] = k.useState(null), g = Object.fromEntries(o.map((y) => [y.key, y.label])), I = (y) => /* @__PURE__ */ e.jsx(G, { shown: j.override && !m, name: a("Change :name", { name: y.label }), onClick: () => h(y) }), D = { key: "grace_days", label: a("Days of grace"), ...i };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        description: n.email === n.name ? void 0 : n.email,
        back: { href: b("saas/customers"), label: a("Back to customers") },
        menu: j.log ? [{ label: a("What staff changed"), href: b(`activity?type=customer&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(ze, {}) }] : void 0
      }
    ),
    m && (j.override || j.plan || j.dates || j.status || j.grace) && /* @__PURE__ */ e.jsx(T, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Pa, { plan: t, off: p, products: l, grace: i, may: j, self: m, onChange: N, onGrace: () => h(D) }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((y) => /* @__PURE__ */ e.jsx(
        V,
        {
          label: y.label,
          action: I(y),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: E(y.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: K(y) })
            ] })
          ] }),
          children: y.own ? /* @__PURE__ */ e.jsx(ie, { own: y.own, said: E(y.own.value) }) : je(y.plan)
        },
        y.key
      )) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: c.map((y) => /* @__PURE__ */ e.jsxs(V, { label: y.label, action: I(y), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: y.on ? "success" : "secondary", children: Y(y.on) }), children: [
        y.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        y.own ? /* @__PURE__ */ e.jsx(ie, { own: y.own, said: Y(y.own.value === 1) }) : !y.off && je(y.plan)
      ] }, y.key)) })
    ] }),
    u && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(F, { list: u, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (y) => /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/workspaces/${y.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: y.name }) },
        { label: a("Their role"), cell: (y) => M(y.role) },
        { label: a("State"), cell: (y) => /* @__PURE__ */ e.jsx(z, { ...y }) }
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsx(Fa, { customer: n, item: d, suggested: x, labels: g, onClose: () => h(null) }, d.key),
    v && /* @__PURE__ */ e.jsx(Ha, { what: v, customer: n, plan: t, version: r, products: l, suggested: x, labels: g, onClose: () => N(null) })
  ] });
}
const je = (n) => n === null ? a("Same as everyone") : a("By their plan, :plan", { plan: n });
function Fa({ customer: n, item: t, suggested: r, labels: l, onClose: i }) {
  const o = "limit" in t ? t : null, c = "days" in t ? t : null, x = "on" in t ? t : null, u = o ? E(o.free) : c ? String(c.everyone) : Y(x?.free === !0), j = "plan" in t ? t.plan : null, m = b(`saas/customers/${n.id}/limits`), p = f.useForm({
    key: t.key,
    to: x ? x.on ? "off" : "on" : "number",
    value: String(o?.limit ?? c?.days ?? ""),
    until: c ? null : r,
    reason: ""
  }), d = p.errors, h = { key: p.data.key, to: p.data.to, value: A(p.data.value), until: p.data.until }, v = q(`${m}/impact`, h, p.errors), N = (g) => {
    g.preventDefault(), p.transform((I) => ({ ...I, ...h, confirmed: v })), p.post(m, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (g) => g || i(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: o ? a("For :customer. May have now: :limit. Has: :count.", { customer: n.name, limit: E(o.limit), count: K(o) }) : a("For :customer. Now: :state.", { customer: n.name, state: c ? c.days : Y(x?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: N, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "to", label: a(o ? "May have" : "Set to"), help: c && a("It counts for grace that begins later. For grace that is running, change its end date."), error: d.to, children: /* @__PURE__ */ e.jsxs(s.Select, { value: p.data.to, onValueChange: (g) => p.setData("to", g), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          x ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
            o && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: j === null ? a("Same as everyone (:default)", { default: u }) : a("As in their plan, :plan (:default)", { plan: j, default: u }) })
        ] })
      ] }) }),
      p.data.to === "number" && /* @__PURE__ */ e.jsx(C, { id: "value", label: a(c ? "How many days" : "How many"), error: d.value, children: /* @__PURE__ */ e.jsx(
        s.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: p.data.value,
          "aria-invalid": d.value !== void 0,
          onChange: (g) => p.setData("value", g.target.value)
        }
      ) }),
      p.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        C,
        {
          id: "until",
          label: a("Last day"),
          error: d.until,
          help: p.data.until === null ? a("It stays until staff change it.") : j === null ? a("After that it is the same as everyone again: :default.", { default: u }) : a("After that their plan counts again, :plan: :default.", { plan: j, default: u }),
          children: [
            p.data.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: p.data.until, invalid: d.until !== void 0, onChange: (g) => p.setData("until", g ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: p.data.until === null, onCheckedChange: (g) => p.setData("until", g ? null : r) }),
              /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(Ue, { impact: v, labels: l }),
      /* @__PURE__ */ e.jsx(R, { value: p.data.reason, onChange: (g) => p.setData("reason", g), error: d.reason }),
      /* @__PURE__ */ e.jsx(P, { message: d.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: p.processing || v === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Xe() {
  const n = f.useForm({ name: "" }), t = (r) => {
    r.preventDefault(), n.post(b("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: n.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: n.data.name, "aria-invalid": n.errors.name !== void 0, onChange: (r) => n.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: n.processing, children: a("Make workspace") }) })
  ] });
}
function Aa({ name: n, workspaces: t, more: r, things: l, waiting: i, creating: o }) {
  const c = l.every((x) => x.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(Oa, { name: n, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Hello, :name", { name: n }) }),
    i && /* @__PURE__ */ e.jsxs(T, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(f.Link, { href: b("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    l.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: l.map((x) => /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: x.label }),
        c && x.create && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: K(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: x.list, children: a("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(ee, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(f.Link, { href: b(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: M(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(z, { ...x }),
          /* @__PURE__ */ e.jsx($e, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(f.Link, { href: b("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function Oa({ name: n, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Welcome, :name", { name: n }), description: t.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Xe, {}) })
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
function ue({ status: n }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("No longer valid") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("To be paid") });
  }
}
function qe({ status: n }) {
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
function de({ facts: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: n.map(([t, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, t)) });
}
const ae = ({ plan: n, interval: t }) => t === "year" ? a(":plan, for a year", { plan: n }) : a(":plan, for a month", { plan: n });
function me({ href: n, number: t }) {
  return /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: n, target: "_blank", rel: "noopener", "aria-label": a("Open :number to read or print", { number: t }), children: /* @__PURE__ */ e.jsx(ya, {}) }) });
}
function Je(n) {
  return [
    { label: a("What it is for"), cell: ae },
    { label: a("Total"), cell: (t) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: W(t.total, t.currency) }) },
    { label: a("Date"), cell: (t) => S(t.issued) },
    { label: a("State"), cell: (t) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(ue, { status: t.status }),
      t.status === "open" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("By :day", { day: S(t.due) }) })
    ] }) },
    { label: a("Print"), action: !0, cell: (t) => /* @__PURE__ */ e.jsx(me, { href: n(t), number: t.number }) }
  ];
}
function La({ query: n, invoices: t, may: r }) {
  s.useBreadcrumbs([{ label: a("Invoices") }]);
  const l = (i) => {
    const o = { ...n, ...i };
    f.router.get(b("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (i) => l({ search: i }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (i) => l({ status: i === "all" ? null : i }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-48", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All invoices") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "open", children: a("To be paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "paid", children: a("Paid") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "void", children: a("No longer valid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: t, empty: n.search || n.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: i.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.customers ? /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/customers/${i.customer.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: i.customer.name }) : i.customer.name })
        ] })
      },
      ...Je((i) => b(`saas/invoices/${i.id}/print`))
    ] }) })
  ] });
}
function Ma({ title: n, text: t, invitation: r }) {
  const [l, i] = k.useState(!1), [o, c] = k.useState(), x = () => {
    i(!0), f.router.post(r?.accept ?? "", {}, { onError: (u) => c(Object.values(u)[0]), onFinish: () => i(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: n }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: r ? `${a(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(P, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(s.Button, { disabled: l, onClick: x, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: b(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function za({ url: n, invoices: t }) {
  return s.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: t, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (r) => /* @__PURE__ */ e.jsx(f.Link, { href: `${n}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...Je((r) => `${n}/${r.id}/print`)] }) })
  ] });
}
function Ea({ invoice: n, list: t, payment: r, takesProof: l, maxKilobytes: i, ask: o, impersonating: c }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: t }, { label: n.number }]);
  const x = `${t}/${n.id}`, u = W(n.total, n.currency), j = n.status === "open" && r?.status === "failed";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: n.number, description: ae(n), actions: /* @__PURE__ */ e.jsx(me, { href: `${x}/print`, number: n.number }) }),
    c && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(de, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(ue, { status: n.status })],
          [a("Total"), u],
          [a("Date"), S(n.issued)],
          ...n.status === "open" ? [[a("To be paid by"), S(n.due)]] : [],
          ...n.start && n.end ? [[a("Period"), `${S(n.start)} – ${S(n.end)}`]] : []
        ] }) })
      ] }),
      n.status === "open" && l && r?.account && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Pay by bank transfer") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Transfer exactly this amount, and put the number of the invoice in the message.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(de, { facts: [
            [a("Amount"), /* @__PURE__ */ e.jsx(te, { text: String(n.total), shown: u })],
            [a("Bank"), r.account.bank],
            [a("Account number"), /* @__PURE__ */ e.jsx(te, { text: r.account.number })],
            [a("Account holder"), r.account.holder],
            [a("Message"), /* @__PURE__ */ e.jsx(te, { text: n.number })]
          ] }),
          r.account.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r.account.instructions })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What happens next") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: m() })
        ] }),
        (j || r?.message) && /* @__PURE__ */ e.jsx(s.CardContent, { children: j ? /* @__PURE__ */ e.jsxs(T, { children: [
          /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
          r?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r.message })
        ] }) : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r?.message }) }),
        l && !c && /* @__PURE__ */ e.jsx(Ya, { url: `${x}/proof`, maxKilobytes: i }),
        n.status === "open" && n.credit > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a(":credit came off for days you paid and would not use. If you pay later than the day of this invoice, the new period is shorter by the days you used until then.", { credit: W(n.credit, n.currency) }) }) }),
        r?.hasProof && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${x}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) }) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      /* @__PURE__ */ e.jsx("a", { href: `mailto:${o}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: o })
    ] })
  ] });
  function m() {
    switch (!0) {
      case (n.status === "paid" && !n.end):
        return a("Nothing. We have your payment. Your next period of :plan starts when the one you have ends.", { plan: n.plan });
      case n.status === "paid":
        return a("Nothing. We have your payment, and you have :plan until :day.", { plan: n.plan, day: S(n.end ?? "") });
      case n.status === "void":
        return a("Nothing. This invoice is no longer valid, so do not pay it.");
      case r?.status === "review":
        return a("You sent a proof on :day. We look whether the money is there, and send you a mail.", { day: S(r?.day ?? "") });
      case l:
        return a("Send a picture or PDF of the transfer here. We look whether the money is there, and send you a mail.");
      default:
        return a("You cannot send another proof here. Ask us how to go on.");
    }
  }
}
function Ya({ url: n, maxKilobytes: t }) {
  const r = f.useForm({ proof: null }), l = r.data.proof !== null && r.data.proof.size > t * 1024, i = Math.round(t / 102.4) / 10;
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:contents", onSubmit: (o) => {
    o.preventDefault(), r.post(n, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(
      C,
      {
        id: "proof",
        label: a("Proof of the transfer"),
        help: a("JPG, PNG, WebP or PDF, :size MB at most.", { size: i }),
        error: l ? a("This file is too large. It can have :size MB at most.", { size: i }) : r.errors.proof,
        children: /* @__PURE__ */ e.jsx(s.Input, { id: "proof", type: "file", accept: "image/jpeg,image/png,image/webp,application/pdf", className: "saas:max-w-md", onChange: (o) => {
          r.clearErrors(), r.setData("proof", o.target.files?.[0] ?? null);
        } })
      }
    ) }),
    /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: r.processing || r.data.proof === null || l, children: a("Send the proof") }) })
  ] });
}
function te({ text: n, shown: t = n }) {
  const [r, l] = k.useState(!1), i = async () => {
    await navigator.clipboard?.writeText(n), l(!0), window.setTimeout(() => l(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-1 saas:tabular-nums", children: [
    t,
    /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-7", "aria-label": r ? a("Copied") : a("Copy :text", { text: t }), onClick: i, children: r ? /* @__PURE__ */ e.jsx(pa, {}) : /* @__PURE__ */ e.jsx(fa, {}) })
  ] });
}
function Ra({ workspaces: n, creating: t }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [r, l] = k.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: a("Workspaces"),
        description: t.why ?? a("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(s.Button, { onClick: () => l(!0), children: [
          /* @__PURE__ */ e.jsx(ee, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: n, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (i) => /* @__PURE__ */ e.jsx(f.Link, { href: b(`workspaces/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.name }) },
      { label: a("Your role"), cell: (i) => M(i.role) },
      { label: a("State"), cell: (i) => /* @__PURE__ */ e.jsx(z, { ...i }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(s.Dialog, { open: r, onOpenChange: l, children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(Xe, {})
    ] }) })
  ] });
}
function H({ title: n, action: t, destructive: r = !1, ready: l = !0, back: i = a("Cancel"), more: o, onClose: c, send: x, children: u }) {
  const [j, m] = k.useState(!1), [p, d] = k.useState(), h = () => {
    m(!0), x({ preserveScroll: !0, onSuccess: c, onError: (v) => d(Object.values(v)[0]), onFinish: () => m(!1) });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (v) => v || c(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: u })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(P, { message: p }),
    /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: c, children: i }),
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: r ? "destructive" : "default", disabled: j || !l, onClick: h, children: t })
    ] })
  ] }) });
}
function _a({ url: n, workspace: t, owner: r, people: l, invitations: i, may: o }) {
  const [c, x] = k.useState(null), u = () => x(null), j = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, m = { ...l, rows: l.page === 1 ? [{ id: 0, ...r, ...j }, ...l.rows] : l.rows, total: l.total + 1 }, p = (h) => [
    ...h.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...h.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...h.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && h.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...h.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], d = m.rows.some((h) => p(h).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(s.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Ca, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(F, { list: m, empty: null, columns: [
        { label: a("Person"), cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(Va, { ...h }),
          h.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: h.by }) })
        ] }) },
        { label: a("Role"), cell: (h) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          M(h.role),
          h.offered && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...d ? [{
          label: a("Actions"),
          action: !0,
          cell: (h) => p(h).length > 0 && /* @__PURE__ */ e.jsx(ge, { of: h.name, items: p(h).map(({ label: v, what: N }) => ({ label: v, destructive: N === "remove", onSelect: () => x({ what: N, who: h }) })) })
        }] : []
      ] })
    ] }),
    i !== null && i.total > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(F, { list: i, empty: null, columns: [
        { label: a("Email address"), cell: (h) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.email }) },
        { label: a("Role"), cell: (h) => M(h.role) },
        { label: a("Invited by"), cell: (h) => h.by },
        { label: a("Works until"), cell: (h) => h.expired ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Expired") }) : S(h.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (h) => h.remove && /* @__PURE__ */ e.jsx(ge, { of: h.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => x({ what: "invite", email: h.email, role: h.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: h }) }
          ] })
        }
      ] })
    ] }),
    c?.what === "invite" && /* @__PURE__ */ e.jsx(Ua, { url: n, admin: o.inviteAdmin, email: c.email ?? "", role: c.role ?? "member", onClose: u }),
    c?.what === "revoke" && /* @__PURE__ */ e.jsx(H, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: u, send: (h) => f.router.delete(`${n}/people/${c.invitation.id}`, h), children: a("The link that :email got stops working.", { email: c.invitation.email }) }),
    c?.what === "remove" && /* @__PURE__ */ e.jsxs(H, { title: a("Remove :name?", { name: c.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: u, send: (h) => f.router.delete(`${n}/people/${c.who.id}`, h), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      fe(c.who.invited)
    ] }),
    c?.what === "promote" && /* @__PURE__ */ e.jsx(H, { title: a("Make :name a workspace admin?", { name: c.who.name }), action: a("Make workspace admin"), onClose: u, send: (h) => f.router.put(`${n}/people/${c.who.id}`, { role: "admin" }, h), children: a("They can then add and delete things, and invite and remove members.") }),
    c?.what === "demote" && /* @__PURE__ */ e.jsxs(H, { title: a("Make :name a member?", { name: c.who.name }), action: a("Make member"), onClose: u, send: (h) => f.router.put(`${n}/people/${c.who.id}`, { role: "member" }, h), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      fe(c.who.invited)
    ] }),
    c?.what === "offer" && /* @__PURE__ */ e.jsx(H, { title: a("Offer :workspace to :name?", { workspace: t, name: c.who.name }), action: a("Send the offer"), onClose: u, send: (h) => f.router.post(`${n}/offer`, { member: c.who.id }, h), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    c?.what === "withdraw" && /* @__PURE__ */ e.jsx(H, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: u, send: (h) => f.router.delete(`${n}/offer`, h), children: a("You stay the owner. :name can no longer take the workspace over.", { name: c.who.name }) })
  ] });
}
const fe = (n) => n.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: n.join(", ") })}`;
function ge({ of: n, items: t }) {
  return /* @__PURE__ */ e.jsxs(s.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(s.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: n }), children: /* @__PURE__ */ e.jsx(ga, {}) }) }),
    /* @__PURE__ */ e.jsx(s.DropdownMenuContent, { align: "end", children: t.map(({ label: r, destructive: l, onSelect: i }) => /* @__PURE__ */ e.jsx(s.DropdownMenuItem, { variant: l ? "destructive" : "default", onSelect: i, children: r }, r)) })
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
function Ua({ url: n, admin: t, onClose: r, ...l }) {
  const i = f.useForm({ email: l.email, role: l.role }), o = (c) => {
    c.preventDefault(), i.post(`${n}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (c) => c || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address"), error: i.errors.email, children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: i.data.email, "aria-invalid": i.errors.email !== void 0, onChange: (c) => i.setData("email", c.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(C, { id: "role", label: a("Role"), error: i.errors.role, help: i.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: i.data.role, onValueChange: (c) => i.setData("role", c), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "member", children: M("member") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "admin", children: M("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: i.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function Ka({ workspace: n, role: t, owner: r, people: l, invitations: i, invited: o, offer: c, things: x, may: u }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: b("workspaces") }, { label: n.name }]);
  const [j, m] = k.useState(null), [p, d] = k.useState(), h = b(`workspaces/${n.id}`), v = () => m(null), N = { preserveScroll: !0, onError: (g) => d(Object.values(g)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: b("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: M(t) }),
        menu: [
          ...u.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(ba, {}), onSelect: () => m("rename") }] : [],
          ...u.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(Oe, {}), onSelect: () => m("off") }] : [],
          ...u.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(va, {}), onSelect: () => m("leave") }] : [],
          ...u.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Ye, {}), destructive: !0, onSelect: () => m("delete") }] : []
        ],
        children: !n.active && /* @__PURE__ */ e.jsx(z, { ...n })
      }
    ),
    n.why && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        n.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      u.switchOn && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", className: "saas:mt-3", onClick: () => f.router.post(`${h}/switch`, { on: !0 }, N), children: a("Switch on") })
    ] }),
    c && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(":name offers you this workspace", { name: c.by }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: c.contents, day: S(c.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(s.Button, { onClick: () => m("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(P, { message: p }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((g) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: g.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: g.total === 0 ? a("Nothing here yet.") : K(g) })
        ] }),
        g.list && g.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: g.list, children: a("Open") }) }),
        g.create && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: g.create, children: [
          /* @__PURE__ */ e.jsx(ee, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, g.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(_a, { url: h, workspace: n.name, owner: r, people: l, invitations: i, may: u }),
    j === "rename" && /* @__PURE__ */ e.jsx(Ga, { name: n.name, url: h, onClose: v }),
    j === "off" && /* @__PURE__ */ e.jsx(H, { title: a("Switch :name off?", { name: n.name }), action: a("Switch off"), onClose: v, send: (g) => f.router.post(`${h}/switch`, { on: !1 }, g), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    j === "leave" && /* @__PURE__ */ e.jsxs(H, { title: a("Leave :name?", { name: n.name }), action: a("Leave"), destructive: !0, onClose: v, send: (g) => f.router.post(`${h}/leave`, {}, g), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    j === "take-over" && /* @__PURE__ */ e.jsx(H, { title: a("Take over :name?", { name: n.name }), action: a("Take it over"), onClose: v, send: (g) => f.router.post(`${h}/take-over`, {}, g), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    j === "delete" && /* @__PURE__ */ e.jsx(H, { title: a("Delete :name?", { name: n.name }), action: a("Delete"), destructive: !0, onClose: v, send: (g) => f.router.delete(h, g), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function Ga({ name: n, url: t, onClose: r }) {
  const l = f.useForm({ name: n }), i = (o) => {
    o.preventDefault(), l.put(t, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (o) => o || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: i, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: l.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, value: l.data.name, "aria-invalid": l.errors.name !== void 0, onChange: (o) => l.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Xa({ query: n, payments: t }) {
  s.useBreadcrumbs([{ label: a("Payments") }]);
  const r = (l) => {
    const i = { ...n, ...l };
    f.router.get(b("saas/payments"), { ...i.search && { search: i.search }, ...i.status && { status: i.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Payments") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payments"), description: a("What customers transferred. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => r({ search: l }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (l) => r({ status: l === "all" ? null : l }), children: [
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
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: t, empty: n.search || n.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/payments/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.customer })
        ] })
      },
      { label: a("What it is for"), cell: ae },
      { label: a("Amount"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: W(l.amount, l.currency) }) },
      { label: a("Changed"), cell: (l) => S(l.day) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(qe, { status: l.status }) }
    ] }) })
  ] });
}
function qa({ payment: n, invoice: t, customer: r, has: l, may: i }) {
  s.useBreadcrumbs([{ label: a("Payments"), href: b("saas/payments") }, { label: n.invoice }]);
  const [o, c] = k.useState(null), [x, u] = k.useState(""), j = b(`saas/payments/${n.id}`), m = W(n.amount, n.currency), p = n.status === "review";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.invoice }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payment of :number", { number: n.invoice }), description: ae(n), actions: i.invoices && /* @__PURE__ */ e.jsx(me, { href: b(`saas/invoices/${t.id}/print`), number: t.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(p ? "Is the money there?" : "Payment") }),
          p && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(de, { facts: [
            [a("State"), /* @__PURE__ */ e.jsx(qe, { status: n.status })],
            [a("Amount"), m],
            ...n.account ? [[a("To the account"), `${n.account.bank} ${n.account.number}, ${n.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              i.customers ? /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/customers/${r.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: r.name }) : r.name,
              " (",
              r.email,
              ")"
            ] })],
            [a("Name on the invoice"), n.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsx(ue, { status: t.status })],
            ...t.end ? [[a("Paid until"), S(t.end)]] : []
          ] }),
          n.message && /* @__PURE__ */ e.jsx(C, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.message }) }),
          p && l && /* @__PURE__ */ e.jsx(T, { children: l.status === "grace" ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: l.name }) : t.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: l.name, day: S(l.end ?? "") }) : l.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: l.name, day: S(l.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: l.name }) })
        ] }),
        p && i.review && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
          /* @__PURE__ */ e.jsx(s.Button, { onClick: () => c("approve"), children: a("Approve") }),
          /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => c("reject"), children: a("Reject") })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { children: [
          n.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${j}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${j}/proof`, alt: a("The proof of :customer", { customer: r.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          n.proof === "pdf" && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${j}/proof`, children: a("Download the PDF") }) }),
          n.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(
      H,
      {
        title: o === "approve" ? a("Approve :amount?", { amount: m }) : a("Reject this payment?"),
        action: a(o === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: o === "reject",
        onClose: () => c(null),
        more: /* @__PURE__ */ e.jsx(C, { id: "note", label: a(o === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "note", rows: 3, maxLength: 500, value: x, onChange: (d) => u(d.target.value) }) }),
        send: (d) => f.router.post(`${j}/${o}`, { note: x }, d),
        children: o === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: r.name, plan: n.plan }) : a(":customer can send another proof. This one is deleted.", { customer: r.name })
      }
    )
  ] });
}
const Z = () => a("Then you have what comes without a plan.");
function Ja({ url: n, version: t, plan: r, renews: l, has: i, lost: o, products: c, may: x, labels: u, features: j, invoice: m, billTo: p, contact: d, impersonating: h }) {
  s.useBreadcrumbs([{ label: a("Plan") }]);
  const [v, N] = k.useState(null), g = c.some(({ prices: D }) => D.some(({ price: y }) => y > 0)) && !m?.waits && (!l || r?.then === "never"), I = r !== null && Object.keys(o).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    h && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    m && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: m.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: m.waits ? a("You sent a proof for :number. You get a mail when we have looked at it.", { number: m.number }) : a(":number: :total, by :day.", { number: m.number, total: W(m.total, m.currency), day: S(m.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: m.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(f.Link, { href: m.url, children: m.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? a("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: r === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(Za, { plan: r, waits: m?.waits === !0, renews: l }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(Ze, { items: i }),
        I && /* @__PURE__ */ e.jsx(Qe, { lost: o, labels: u, features: j, later: !0 })
      ] }),
      !h && (x.keep || x.cancel) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
        x.keep && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => N({ what: "keep" }), children: r?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        x.cancel && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => N({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        g && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(es, { contact: d }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: c.map((D) => /* @__PURE__ */ e.jsx(as, { product: D, mine: r?.product === D.id, readOnly: h, onChoose: (y, $) => N({ what: y, product: D, interval: $ }) }, D.id)) })
    ] }),
    v && /* @__PURE__ */ e.jsx(ss, { choice: v, url: n, version: t, plan: r, labels: u, features: j, billTo: p, renews: l, open: m?.number, onClose: () => N(null) })
  ] });
}
function Za({ plan: n, waits: t, renews: r }) {
  if (n.status === "grace" && t) return a("Your period is over. You keep what you have while we look at your payment.");
  if (n.over) return a("This period is over. What comes next starts within a few minutes.");
  if (n.then === "never") return a("It has no end date.");
  const l = S((n.status === "grace" ? n.graceEnd : n.end) ?? "");
  return n.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n.end && a("Your period ended on :day.", { day: S(n.end) }),
    " ",
    a("You keep what you have until :day.", { day: l }),
    " ",
    n.then === "next" ? a("Then you get :plan.", { plan: n.next?.name ?? "" }) : Z()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: l }),
    " ",
    Qa(n, r)
  ] });
}
function Qa({ then: n, next: t, graceDays: r, paidUntil: l, cancelled: i }, o) {
  switch (n) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: S(l ?? "") })}${i ? ` ${Z()}` : ""}`;
    case "next":
      return t?.free ? a("Then you get :plan.", { plan: t.name }) : o ? a("Then you get :plan. You get an invoice for it before that day.", { plan: t?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: t?.name ?? "" });
    case "grace":
      return o ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: r }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return Z();
  }
}
function Ze({ items: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: n.map(({ label: t, feature: r, value: l }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? Y(l === 1) : E(l) })
  ] }, t)) });
}
function es({ contact: n }) {
  return n === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    n.url ? /* @__PURE__ */ e.jsx("a", { href: n.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: n.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: n.text })
  ] });
}
const Q = (n, t, r) => n === 0 ? a("Free") : t === "year" ? a(":price a year", { price: W(n, r) }) : a(":price a month", { price: W(n, r) });
function as({ product: n, mine: t, readOnly: r, onChoose: l }) {
  const { options: i, prices: o, currency: c } = n, x = (u, j) => {
    const m = u === "trial" ? a("Try it for :count days", { count: n.trialDays }) : a(u === "start" ? "Take this plan" : u === "buy" ? "Buy" : "Take it after this period");
    return (u === "buy" || u === "next") && new Set(o.map((p) => Q(p.price, p.interval, c))).size > 1 ? `${m} (${a(j === "year" ? "By the year" : "By the month")})` : m;
  };
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: n.name }),
        t && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: u, interval: j }) => Q(u, j, c)))].map((u) => /* @__PURE__ */ e.jsx("p", { children: u }, u)) }),
      o.some(({ price: u, credit: j, total: m }) => m > u - j) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      n.description && /* @__PURE__ */ e.jsx(s.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.description })
    ] }),
    /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(Ze, { items: n.includes }) }),
    !r && i.length > 0 && /* @__PURE__ */ e.jsx(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: i.map(({ what: u, interval: j }) => /* @__PURE__ */ e.jsx(s.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: u === "next" || u === "trial" && i.some((m) => m.what === "buy") ? "outline" : "default", "aria-label": `${n.name}: ${x(u, j)}`, onClick: () => l(u, j), children: x(u, j) }, u + j)) })
  ] });
}
function Qe({ lost: n, labels: t, features: r, later: l = !1 }) {
  const i = Object.entries(n).map(([c, x]) => r.includes(c) ? t[c] : `${t[c]}: ${x}`).join(", "), o = Object.keys(n).some((c) => !r.includes(c));
  return /* @__PURE__ */ e.jsxs(T, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      l ? a("As things are now, this goes out of use then: :things.", { things: i }) : a("This goes out of use: :things.", { things: i }),
      " ",
      a("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: a(l ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function ss({ choice: { what: n, product: t, interval: r }, url: l, version: i, plan: o, labels: c, features: x, billTo: u, renews: j, open: m, onClose: p }) {
  const [d, h] = k.useState(u ?? { name: "", address: "", taxNumber: "" }), [v, N] = k.useState({}), g = { product: t?.id, interval: r }, I = q(`${l}/${n}/impact`, g, v), D = t?.name ?? o?.name ?? "", y = o?.end ? S(o.end) : "", $ = t?.prices.find((O) => O.interval === r), w = {
    trial: { title: a("Try :plan?", { plan: D }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: t?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: D }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: D }),
      action: a("Make the invoice"),
      text: [
        $ ? a("You get an invoice of :total, for :period.", { total: W($.total, t?.currency ?? ""), period: a(r === "year" ? "a year" : "a month") }) : "",
        $ && $.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: W($.price, t?.currency ?? ""), credit: W($.credit, t?.currency ?? "") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: y }) : a("The plan starts when we have your payment, in place of what you have."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        m ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: m }) : ""
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: D }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: y, plan: D }), $ && $.price > 0 ? j ? a("It costs :price. You get an invoice before that day.", { price: Q($.price, $.interval, t?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: Q($.price, $.interval, t?.currency ?? "") }) : a("It costs nothing."), a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: D }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: o?.paidUntil ? S(o.paidUntil) : y }), Z(), m ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: m }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: D }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[n];
  return /* @__PURE__ */ e.jsx(
    H,
    {
      title: w.title,
      action: w.action,
      back: a("Back"),
      destructive: n === "cancel",
      ready: I !== null,
      onClose: p,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        I !== null && Object.keys(I).length > 0 && /* @__PURE__ */ e.jsx(Qe, { lost: I, labels: c, features: x, later: n === "next" || n === "cancel" || n === "buy" }),
        n === "buy" && /* @__PURE__ */ e.jsx(ns, { to: d, onChange: h })
      ] }),
      send: (O) => f.router.post(`${l}/${n}`, { ...g, version: i, confirmed: I, ...n === "buy" && d }, { ...O, onError: (L) => {
        N(L), O.onError(L);
      } }),
      children: w.text.filter(Boolean).join(" ")
    }
  );
}
function ns({ to: n, onChange: t }) {
  const r = (l) => ({ id: l, value: n[l], onChange: (i) => t({ ...n, [l]: i.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function ts(n) {
  return /* @__PURE__ */ e.jsx(rs, { ...n }, n.version);
}
function rs({ version: n, plans: t, trials: r, graceDays: l, renewalDays: i, reminderDays: o, people: c, settingsNav: x }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Plan rules") }]);
  const u = f.useForm({ plans: t, trials: r, graceDays: String(l), renewalDays: String(i), reminderDays: String(o), reason: "" }), { data: j } = u, m = u.errors, p = () => {
    u.transform((h) => ({ ...h, version: n, graceDays: A(h.graceDays), renewalDays: A(h.renewalDays), reminderDays: A(h.reminderDays) })), u.put(b("settings/plans"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(u.isDirty, p);
  const d = (h, v, N) => ({
    id: h,
    type: "number",
    min: v,
    max: N,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: j[h],
    "aria-invalid": m[h] !== void 0,
    onChange: (g) => u.setData(h, g.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: x, current: "plans", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
      h.preventDefault(), p();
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
              checked: j.plans,
              onChange: (h) => u.setData("plans", h)
            }
          ),
          /* @__PURE__ */ e.jsx(P, { message: m.plans }),
          t && !j.plans && /* @__PURE__ */ e.jsxs(T, { children: [
            c.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: c.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !t && j.plans && c.all > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            c.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: c.all }),
            " ",
            c.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              c.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: c.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(U, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: j.trials, onChange: (h) => u.setData("trials", h) }),
          r && !j.trials && c.trialing > 0 && /* @__PURE__ */ e.jsx(T, { children: c.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: c.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(C, { id: "renewalDays", label: a("Send the invoice, days before the end"), error: m.renewalDays, help: a("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(s.Input, { ...d("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(C, { id: "reminderDays", label: a("Send a reminder, days before the end"), error: m.reminderDays, help: a("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(s.Input, { ...d("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(C, { id: "graceDays", label: a("Days of grace"), error: m.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(s.Input, { ...d("graceDays", 0, 365) }) }),
          A(j.graceDays) !== l && c.grace > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            c.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: c.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: j.reason, onChange: (h) => u.setData("reason", h), error: m.reason }),
        /* @__PURE__ */ e.jsx(P, { message: m.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: u.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const ve = (n) => n.trim() === "" ? null : A(n) ?? n;
function ls(n) {
  return /* @__PURE__ */ e.jsx(is, { ...n }, n.product.version);
}
function is({ id: n, product: t, customers: r, list: l }) {
  const i = n === null ? a("New plan") : t.name;
  s.useBreadcrumbs([l ? { label: a("Plans"), href: b("saas/products") } : { label: a("Plans") }, { label: i }]);
  const o = f.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    trial: String(t.trial),
    includes: Object.fromEntries(t.includes.map(({ key: m, to: p, value: d }) => [m, { to: p, value: d === null ? "" : String(d) }]))
  }), { data: c } = o, x = o.errors, u = () => {
    o.transform((m) => ({
      ...m,
      version: t.version,
      monthly: ve(m.monthly),
      yearly: ve(m.yearly),
      trial: A(m.trial),
      includes: Object.fromEntries(Object.entries(m.includes).map(([p, { to: d, value: h }]) => [p, { to: d, value: A(h) }]))
    })), n === null ? o.post(b("saas/products")) : o.put(b(`saas/products/${n}`));
  };
  s.useUnsavedChanges(o.isDirty, u);
  const j = (m, p) => o.setData("includes", { ...c.includes, [m]: { to: "default", value: "", ...c.includes[m], ...p } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
    m.preventDefault(), u();
  }, children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: i }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: i, back: l ? { href: b("saas/products"), label: a("Back to plans") } : void 0 }),
    n !== null && /* @__PURE__ */ e.jsxs(T, { children: [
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
        /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: x.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 100, value: c.name, "aria-invalid": x.name !== void 0, onChange: (m) => o.setData("name", m.target.value) }) }),
        /* @__PURE__ */ e.jsx(C, { id: "description", label: a("Description"), error: x.description, children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: c.description, "aria-invalid": x.description !== void 0, onChange: (m) => o.setData("description", m.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((m) => /* @__PURE__ */ e.jsx(
          C,
          {
            id: m,
            label: m === "monthly" ? a("Price a month (:currency)", { currency: t.currency }) : a("Price a year (:currency)", { currency: t.currency }),
            error: x[m],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(s.Input, { id: m, type: "number", min: 0, step: 1, inputMode: "numeric", value: c[m], "aria-invalid": x[m] !== void 0, onChange: (p) => o.setData(m, p.target.value) })
          },
          m
        )) }),
        /* @__PURE__ */ e.jsx(C, { id: "trial", label: a("Days of trial"), error: x.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: c.trial, "aria-invalid": x.trial !== void 0, onChange: (m) => o.setData("trial", m.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(s.Switch, { id: "active", checked: c.active, onCheckedChange: (m) => o.setData("active", m) }),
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
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: m, label: p, feature: d, everyone: h }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `include-${m}`, children: p }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(s.Select, { value: c.includes[m]?.to, onValueChange: (v) => j(m, { to: v }), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `include-${m}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: d ? Y(h === 1) : E(h) }) }),
              d ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          c.includes[m]?.to === "number" && /* @__PURE__ */ e.jsx(
            s.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: p }),
              value: c.includes[m]?.value ?? "",
              "aria-invalid": x[`includes.${m}.value`] !== void 0,
              onChange: (v) => j(m, { value: v.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(P, { message: x[`includes.${m}.to`] ?? x[`includes.${m}.value`] })
      ] }, m)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(P, { message: x.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function os({ monthly: n, yearly: t, currency: r, trial: l }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: W(n, r) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: W(t, r) }) }),
    n === null && t === null && a("No price"),
    l > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: l }) })
  ] });
}
function cs({ products: n, may: t }) {
  s.useBreadcrumbs([{ label: a("Plans") }]);
  const [r, l] = k.useState(null), [i, o] = k.useState(!1), c = (u, j) => {
    const m = n.map((p) => p.id);
    m.splice(j, 0, ...m.splice(u, 1)), f.router.put(b("saas/products/order"), { ids: m }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, x = /* @__PURE__ */ e.jsx(s.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(f.Link, { href: b("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(ee, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? x : void 0 }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: { rows: n, total: n.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/products/${u.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: u.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.name }),
          !u.active && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          u.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: u.description })
        ] })
      },
      { label: a("Price"), cell: (u) => /* @__PURE__ */ e.jsx(os, { ...u }) },
      { label: a("Includes"), cell: (u) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: le(u.includes) }) },
      { label: a("Customers"), cell: (u) => u.customers },
      ...t.update || t.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (u) => {
          const j = n.indexOf(u);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !u.used && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: u.name }), onClick: () => l(u), children: /* @__PURE__ */ e.jsx(Ye, {}) }),
            t.update && n.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: i || j === 0, "aria-label": a("Move :name up", { name: u.name }), onClick: () => c(j, j - 1), children: /* @__PURE__ */ e.jsx(xa, {}) }),
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: i || j === n.length - 1, "aria-label": a("Move :name down", { name: u.name }), onClick: () => c(j, j + 1), children: /* @__PURE__ */ e.jsx(ua, {}) })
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
        onClose: () => l(null),
        send: (u) => f.router.delete(b(`saas/products/${r.id}`), u),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function ds({ usage: n }) {
  return s.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: n.map(({ key: t, ...r }) => /* @__PURE__ */ e.jsx(hs, { ...r }, t)) }),
    n.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: r, waiting: l }) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Not in use: :things", { things: r }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(F, { list: l, empty: null, columns: [
        { label: a("Name"), cell: (i) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: i.title }) },
        { label: a("What you can do"), cell: (i) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: i.why }) }
      ] })
    ] }, t))
  ] });
}
function hs({ label: n, limit: t, total: r, inUse: l }) {
  const i = t === null ? 0 : t === 0 ? 100 : Math.min(100, r / t * 100), o = t !== null && r >= t;
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: n }),
      r !== l && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a(":used in use, :waiting not in use", { used: l, waiting: r - l }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: t === null ? r : a(":used of :limit", { used: r, limit: t }) }),
      t === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${i}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? r > t ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: t - r }) })
      ] })
    ] })
  ] });
}
function us({ query: n, entities: t, workspaces: r }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const l = (i) => {
    const o = { ...n, ...i };
    f.router.get(b("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (i) => l({ search: i }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.state ?? "all", onValueChange: (i) => l({ state: i === "all" ? null : i }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(F, { list: r, empty: n.search || n.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (i) => /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/workspaces/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.name }) },
      { label: a("Owner"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        i.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: i.owner.email !== i.owner.name && i.owner.email })
      ] }) },
      { label: a("People"), cell: (i) => i.people },
      ...t.map((i) => ({ label: i.label, cell: (o) => K(o.usage[i.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (i) => /* @__PURE__ */ e.jsx(z, { ...i }) }
    ] }) })
  ] });
}
function ms({ workspace: n, people: t, entities: r, may: l, self: i }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: b("saas/workspaces") }, { label: n.name }]);
  const [o, c] = k.useState(null), [x, u] = k.useState(!1), j = b(`saas/workspaces/${n.id}`), m = l.switch && !i;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(f.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: b("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...m ? [{
            label: n.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Oe, {}),
            destructive: !n.staff,
            onSelect: () => c({ url: `${j}/switch`, name: n.name, on: n.staff, whole: !0 })
          }] : [],
          ...l.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(ma, {}), onSelect: () => u(!0) }] : [],
          ...l.log ? [{ label: a("What staff changed"), href: b(`activity?type=workspace&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(ze, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(z, { ...n })
      }
    ),
    i && l.switch && /* @__PURE__ */ e.jsx(T, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:text-sm", children: [
        l.customers ? /* @__PURE__ */ e.jsx(f.Link, { href: b(`saas/customers/${n.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: n.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n.owner.name }),
        n.owner.email !== n.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: n.owner.email })
      ] })
    ] }),
    r.map((p) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: p.label }) }),
      /* @__PURE__ */ e.jsx(F, { list: p, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (d) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: d.title }) },
        { label: a("State"), cell: (d) => /* @__PURE__ */ e.jsx(z, { ...d }) },
        ...m ? [{
          label: a("Actions"),
          action: !0,
          cell: (d) => /* @__PURE__ */ e.jsx(
            s.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": d.staff ? a("Switch :name on again", { name: d.title }) : a("Switch :name off", { name: d.title }),
              onClick: () => c({ url: `${j}/${p.key}/${d.id}/switch`, name: d.title, on: d.staff, whole: !1 }),
              children: d.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, p.key)),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(F, { list: t, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (p) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: p.name }),
          p.email !== p.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: p.email })
        ] }) },
        { label: a("Role"), cell: (p) => p.invited ? a(":role, invited", { role: M(p.role) }) : M(p.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(xs, { switching: o, onClose: () => c(null) }),
    x && /* @__PURE__ */ e.jsx(ps, { workspace: n, url: `${j}/transfer`, labels: Object.fromEntries(r.map((p) => [p.key, p.label])), onClose: () => u(!1) })
  ] });
}
function xs({ switching: { url: n, name: t, on: r, whole: l }, onClose: i }) {
  const o = f.useForm({ on: r, reason: "" }), c = (x) => {
    x.preventDefault(), o.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (x) => x || i(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: r ? a("Switch :name on again?", { name: t }) : a("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a(r ? "It is in use again as soon as the owner has room for it." : l ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(R, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: o.processing, children: a(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function ps({ workspace: n, url: t, labels: r, onClose: l }) {
  const i = f.useForm({ email: "", reason: "" }), o = i.errors, c = q(`${t}/impact`, { email: i.data.email }, i.errors), x = Object.entries(c ?? {}), u = (j) => {
    j.preventDefault(), i.transform((m) => ({ ...m, confirmed: c })), i.post(t, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (j) => j || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Transfer :name", { name: n.name }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: n.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, value: i.data.email, "aria-invalid": o.email !== void 0, onChange: (j) => i.setData("email", j.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx(T, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([j, m]) => `${r[j] ?? a("Workspaces")}: ${m}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(R, { value: i.data.reason, onChange: (j) => i.setData("reason", j), error: o.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: i.processing || c === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
aa({
  pages: {
    "Saas/Customers/Index": $a,
    "Saas/Customers/Show": Wa,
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
    "Saas/MyWorkspaces/Index": Ra,
    "Saas/MyWorkspaces/Show": Ka,
    "Saas/Plan": Ja,
    "Saas/MyInvoices/Index": za,
    "Saas/MyInvoices/Show": Ea,
    "Saas/Usage": ds,
    "Saas/Invitation": Ma
  }
});
