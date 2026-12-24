function xe() {
  const n = globalThis.Sunrice;
  if (!n)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return n;
}
function na(n) {
  const t = xe();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [i, r] of Object.entries(n.pages ?? {}))
    t.registerPage(i, r);
  for (const [i, r] of Object.entries(n.lazyPages ?? {}))
    t.registerPageLoader(i, r);
}
function a(n, t = {}) {
  return xe().t(n, t);
}
function b(n = "") {
  return xe().adminUrl(n);
}
const ke = globalThis.Sunrice;
if (!ke) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = ke.modules["react/jsx-runtime"], Se = globalThis.Sunrice;
if (!Se) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const s = Se.modules["@imajiner/admin-sdk/ui"], Te = globalThis.Sunrice;
if (!Te) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const j = Te.modules["@inertiajs/react"], De = globalThis.Sunrice;
if (!De) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const S = De.modules.react, ta = (n) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n) ? n : (n.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ra(n, t, i = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: ta(n),
    size: 24,
    node: t,
    ...i.length > 0 ? { aliases: i } : {}
  };
}
const ia = (n) => {
  let t = "", i = !1;
  for (const r of n) {
    if (r === "-" || r === "_" || r <= " ") {
      i = t.length > 0;
      continue;
    }
    t.length === 0 ? t += r.toLowerCase() : t += i ? r.toUpperCase() : r, i = !1;
  }
  return t;
}, la = (n) => {
  const t = ia(n);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, de = (...n) => {
  const t = /* @__PURE__ */ new Set();
  for (const i of n)
    if (typeof i == "string")
      for (const r of i.split(/\s+/))
        r && t.add(r);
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
function le(n) {
  return n != null;
}
function oa(n, t = {}) {
  const i = t.attributeNames ?? {}, r = (m) => i[m] ?? m, l = n.size ?? n.width ?? _.width, o = n.size ?? n.height ?? _.height, d = n.aliases?.filter((m) => typeof m == "string" && m.trim() !== "").map((m) => `lucide-${m}`) ?? [], x = [...n.name ? [`lucide-${n.name}`] : [], ...d], c = t.className?.split(" ").filter(Boolean) ?? [], p = t.includeDefaultClasses === !1 ? de(...c) : de("lucide", ...x, ...c);
  let h = t.strokeWidth ?? _["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const m = Number(h) * Number(n.size ?? n.width ?? _.width) / Number(t.size ?? t.width ?? _.width);
    Number.isFinite(m) && (h = m);
  }
  return [
    "svg",
    {
      ...Object.entries(_).reduce((m, [u, g]) => (m[r(u)] = g, m), {}),
      ..."color" in t && t.color && {
        [r("stroke")]: t.color
      },
      ..."size" in t && le(t.size) && {
        [r("width")]: t.size,
        [r("height")]: t.size
      },
      ..."width" in t && le(t.width) && {
        [r("width")]: t.width
      },
      ..."height" in t && le(t.height) && {
        [r("height")]: t.height
      },
      [r("stroke-width")]: h,
      ...p && {
        [r("class")]: p
      },
      [r("viewBox")]: `0 0 ${l} ${o}`,
      ...t.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    n.node.map((m) => {
      const [u, g, v] = m, y = t.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...g } : g;
      return v ? [u, y, v] : [u, y];
    })
  ];
}
function da(n, t = {}) {
  return oa(n, {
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
}, ha = S.createContext({}), ua = () => S.useContext(ha), ma = S.forwardRef(
  ({
    color: n,
    size: t,
    width: i,
    height: r,
    strokeWidth: l,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: x = "",
    children: c,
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
      strokeWidth: g = 2,
      absoluteStrokeWidth: v = !1,
      nonScalingStroke: y = !1,
      color: T = "currentColor",
      className: $ = ""
    } = ua() ?? {}, F = ca(f), [w, N, L = []] = da(h, {
      color: n ?? T,
      width: i ?? t ?? u,
      height: r ?? t ?? u,
      strokeWidth: l ?? g,
      absoluteStrokeWidth: o ?? v,
      nonScalingStroke: d ?? y,
      className: de($, x),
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
        ...L.map(([O, ee]) => S.createElement(O, ee)),
        ...Array.isArray(c) ? c : [c]
      ]
    );
  }
);
function B(n, t = [], i = []) {
  const r = typeof n == "string" ? ra(n, t, i) : n, l = S.forwardRef(
    ({ className: o, ...d }, x) => S.createElement(ma, {
      ref: x,
      icon: r,
      className: o,
      ...d
    })
  );
  return r.name && (l.displayName = la(r.name)), l;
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
const xa = B(Ie), $e = {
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
const pa = B($e), Pe = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Pe.node;
const fa = B(Pe), Be = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
Be.node;
const ja = B(Be), He = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
He.node;
const ga = B(He), Fe = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Fe.node;
const We = B(Fe), Ae = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
Ae.node;
const va = B(Ae), Oe = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Oe.node;
const ya = B(Oe), Le = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Le.node;
const ba = B(Le), Me = {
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
Me.node;
const wa = B(Me), ze = {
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
const Ca = B(Ye), _e = {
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
const Na = B(Ge), Xe = {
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
const ka = B(Xe);
function C({ id: n, label: t, help: i, error: r, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, children: t }),
    l,
    i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: i }),
    /* @__PURE__ */ e.jsx(P, { message: r })
  ] });
}
function P({ message: n }) {
  return n ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: n }) : null;
}
function K({ id: n, label: t, help: i, checked: r, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(s.Switch, { id: n, checked: r, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(s.Label, { htmlFor: n, className: "saas:font-normal", children: t }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: i })
    ] })
  ] });
}
function z({ value: n, onChange: t, error: i }) {
  return /* @__PURE__ */ e.jsx(C, { id: "reason", label: a("Reason"), error: i, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "reason", rows: 2, maxLength: 250, value: n, "aria-invalid": i !== void 0, onChange: (r) => t(r.target.value) }) });
}
function I({ children: n }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Na, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: n })
  ] });
}
function qe(n, t, i) {
  const r = JSON.stringify(t), [l, o] = S.useState(null);
  return S.useEffect(() => {
    const d = new AbortController(), x = window.setTimeout(async () => {
      try {
        const c = document.cookie.split("; ").find((h) => h.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", p = await fetch(n, {
          method: "POST",
          body: r,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(c) }
        });
        o({ body: r, errors: i, said: p.ok ? { ...await p.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: r, errors: i, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), d.abort();
    };
  }, [n, r, i]), l?.body === r && l.errors === i ? l.said : null;
}
function G(n, t, i) {
  return qe(n, t, i);
}
function pe({ impact: n, labels: t }) {
  const i = Object.entries(n ?? {});
  return i.length > 0 ? /* @__PURE__ */ e.jsx(I, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([r, l]) => `${t[r] ?? r}: ${l}`).join(", ") }) }) : n === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function W(n) {
  return /^\d+$/.test(n.trim()) ? Number(n) : null;
}
function k(n) {
  const [t = 0, i = 1, r = 1] = n.split("-").map(Number);
  return new Date(t, i - 1, r).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const Sa = ({ limits: n, features: t, customers: i }) => ({
  limits: Object.fromEntries(n.map(({ key: r, value: l }) => [r, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(n.filter(({ open: r }) => r !== null).map(({ key: r, open: l }) => [r, l === !0])),
  features: Object.fromEntries(t.map(({ key: r, state: l }) => [r, l])),
  customers: i,
  reason: ""
}), Ta = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Da(n) {
  return /* @__PURE__ */ e.jsx(Ia, { ...n }, n.version);
}
function Ia(n) {
  const { version: t, limits: i, features: r, settingsNav: l } = n;
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Access") }]);
  const o = j.useForm(Sa(n)), d = o.errors, x = {
    version: t,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([m, { to: u, value: g }]) => [m, { to: u, value: W(g) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, c = G(b("saas/access/impact"), x, o.errors), p = () => {
    o.transform((m) => ({ ...x, reason: m.reason, confirmed: c })), o.put(b("settings/access"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(o.isDirty, p);
  const h = (m, u) => o.setData("limits", { ...o.data.limits, [m]: { to: "number", value: "", ...o.data.limits[m], ...u } }), f = (m) => c?.[m] ?? 0;
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: l, current: "access", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
      m.preventDefault(), p();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: m, label: u, open: g }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `limit-${m}`, children: u }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.limits[m]?.to, onValueChange: (v) => h(m, { to: v }), children: [
                /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `limit-${m}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              o.data.limits[m]?.to === "number" && /* @__PURE__ */ e.jsx(
                s.Input,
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
                  onChange: (v) => h(m, { value: v.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: d[`limits.${m}.to`] ?? d[`limits.${m}.value`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(I, { children: f(m) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: f(m) }) }),
          g !== null && /* @__PURE__ */ e.jsx(
            K,
            {
              id: `open-${m}`,
              label: a("New ones can be added"),
              help: a("Off closes this for everyone. What is there already stays in use."),
              checked: o.data.open[m] === !0,
              onChange: (v) => o.setData("open", { ...o.data.open, [m]: v })
            }
          )
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:grid saas:gap-5", children: Ta().map(({ key: m, label: u, help: g }) => /* @__PURE__ */ e.jsx(
          K,
          {
            id: `customers-${m}`,
            label: u,
            help: g,
            checked: o.data.customers[m] === !0,
            onChange: (v) => o.setData("customers", { ...o.data.customers, [m]: v })
          },
          m
        )) })
      ] }),
      r.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.map(({ key: m, label: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `feature-${m}`, children: u }),
            /* @__PURE__ */ e.jsxs(s.Select, { value: o.data.features[m], onValueChange: (g) => o.setData("features", { ...o.data.features, [m]: g }), children: [
              /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: `feature-${m}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(P, { message: d[`features.${m}`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(I, { children: f(m) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: f(m) }) })
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (m) => o.setData("reason", m), error: d.reason }),
        /* @__PURE__ */ e.jsx(P, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing || c === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function $a(n) {
  return /* @__PURE__ */ e.jsx(Pa, { ...n }, n.version);
}
function Pa({ version: n, values: t, plans: i, open: r, waiting: l, held: o, settingsNav: d }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Billing") }]);
  const x = j.useForm({ ...t, numberDigits: String(t.numberDigits), daysToPay: String(t.daysToPay), reason: "" }), { data: c } = x, p = x.errors, h = { numberFormat: c.numberFormat, numberDigits: W(c.numberDigits), numberYearly: c.numberYearly }, f = qe(b("saas/billing/number"), h, x.errors), m = () => {
    x.transform((g) => ({ ...g, version: n, taxRate: g.taxRate.trim().replace(",", "."), numberDigits: W(g.numberDigits), daysToPay: W(g.daysToPay) })), x.put(b("settings/billing"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(x.isDirty, m);
  const u = (g) => ({
    id: g,
    value: c[g],
    "aria-invalid": p[g] !== void 0,
    onChange: (v) => x.setData(g, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: d, current: "billing", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (g) => {
      g.preventDefault(), m();
    }, children: [
      /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          K,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: c.billing,
            onChange: (g) => x.setData("billing", g)
          }
        ),
        /* @__PURE__ */ e.jsx(P, { message: p.billing }),
        !i && /* @__PURE__ */ e.jsx(I, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        t.billing && !c.billing && r > 0 && /* @__PURE__ */ e.jsx(I, { children: r === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: r }) }),
        t.billing && !c.billing && o > 0 && /* @__PURE__ */ e.jsx(I, { children: o === 1 ? a("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : a(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: o }) }),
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
                checked: c.bankTransfer,
                onChange: (g) => x.setData("bankTransfer", g)
              }
            ),
            /* @__PURE__ */ e.jsx(P, { message: p.bankTransfer }),
            t.bankTransfer && !c.bankTransfer && l > 0 && /* @__PURE__ */ e.jsx(I, { children: l === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: l }) })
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
          /* @__PURE__ */ e.jsx(C, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: c.taxIncluded ? "included" : "added", onValueChange: (g) => x.setData("taxIncluded", g === "included"), children: [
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
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([g, v]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: g }),
            /* @__PURE__ */ e.jsx("dd", { children: v })
          ] }, g)) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: p.numberDigits, children: /* @__PURE__ */ e.jsx(s.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...u("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(C, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: c.numberYearly ? "yearly" : "never", onValueChange: (g) => x.setData("numberYearly", g === "yearly"), children: [
            /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(s.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: c.reason, onChange: (g) => x.setData("reason", g), error: p.reason }),
        /* @__PURE__ */ e.jsx(P, { message: p.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: x.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function A({ list: n, columns: t, empty: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Table, { children: [
      /* @__PURE__ */ e.jsx(s.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(s.TableRow, { children: t.map((r) => /* @__PURE__ */ e.jsx(s.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: r.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: r.label }) : r.label }, r.label)) }) }),
      /* @__PURE__ */ e.jsxs(s.TableBody, { className: "saas:max-lg:block", children: [
        n.rows.map((r) => /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: t.map((l, o) => {
          const d = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(s.TableCell, { className: d ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: l.cell(r) })
          ] }, l.label);
        }) }, r.id)),
        n.rows.length === 0 && /* @__PURE__ */ e.jsx(s.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(s.TableCell, { colSpan: t.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: i }) })
      ] })
    ] }),
    n.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: n.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: n.page, pages: n.pages }) }),
        /* @__PURE__ */ e.jsx(ve, { href: n.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(ga, {}) }),
        /* @__PURE__ */ e.jsx(ve, { href: n.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(We, {}) })
      ] })
    ] })
  ] });
}
function ve({ href: n, label: t, children: i }) {
  return n === null ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": t, children: i }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: n, preserveScroll: !0, "aria-label": t, children: i }) });
}
function E({ active: n, state: t }) {
  return /* @__PURE__ */ e.jsx(s.Badge, { variant: n ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: t });
}
function ce(n) {
  return n.length === 0 ? a("The same as everyone") : n.map(({ label: t, feature: i, value: r }) => `${t}: ${i ? Y(r === 1) : R(r)}`).join(", ");
}
const D = (n, t) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: t, maximumFractionDigits: 0 }).format(n), R = (n) => n === null ? a("Unlimited") : String(n), Y = (n) => a(n ? "On" : "Off");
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
function Ba({ query: n, holds: t, entities: i, customers: r }) {
  s.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (o) => {
    const d = { ...n, ...o };
    j.router.get(b("saas/customers"), { ...d.search && { search: d.search }, ...d.show && { show: d.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (o) => l({ search: o }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.show ?? "all", onValueChange: (o) => l({ show: o === "own" || o === "held" ? o : null }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("Who to show"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "own", children: a("With limits set by staff") }),
          (t || n.show === "held") && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "held", children: a("Paid plan is over, but stays") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: r, empty: n.search || n.show ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }),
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
function fe({ customer: n, link: t }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    t ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${n.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: n.name }) : n.name,
    n.on && ` (${a("on the invoice: :name", { name: n.on })})`
  ] });
}
function Z({ status: n }) {
  switch (n) {
    case "paid":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("No longer valid") });
    default:
      return /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("To be paid") });
  }
}
function je({ status: n, mine: t = !1 }) {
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
function Je({ list: n, mine: t, link: i }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: n.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      i ? /* @__PURE__ */ e.jsx(j.Link, { href: i(r.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: D(r.amount, r.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: D(r.amount, r.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        k(r.day)
      ] }),
      r.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a("Paid back: :amount", { amount: D(r.refunded, r.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(je, { status: r.status, mine: t })
  ] }, r.id)) });
}
function se({ facts: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: n.map(([t, i]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: i })
  ] }, t)) });
}
const q = ({ plan: n, interval: t }) => t === "year" ? a(":plan, for a year", { plan: n }) : a(":plan, for a month", { plan: n });
function ie({ href: n, number: t }) {
  return /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: n, target: "_blank", rel: "noopener", "aria-label": a("Open :number to read or print", { number: t }), children: /* @__PURE__ */ e.jsx(Ca, {}) }) });
}
function Qe(n) {
  return [
    { label: a("What it is for"), cell: q },
    { label: a("Total"), cell: (t) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: D(t.total, t.currency) }) },
    { label: a("Date"), cell: (t) => k(t.issued) },
    { label: a("State"), cell: (t) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(Z, { status: t.status }),
      t.status === "open" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("By :day", { day: k(t.due) }) })
    ] }) },
    { label: a("Print"), action: !0, cell: (t) => /* @__PURE__ */ e.jsx(ie, { href: n(t), number: t.number }) }
  ];
}
const ge = (n) => a(n === "year" ? "By the year" : "By the month");
function ae(n) {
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
function V({ label: n, value: t, action: i, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: t }),
      r && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r })
    ] }),
    i
  ] });
}
function J({ shown: n, name: t, label: i = a("Change"), onClick: r }) {
  return n ? /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", "aria-label": t, onClick: r, children: i }) : null;
}
function he({ own: n, said: t }) {
  const i = { said: t, until: n.until ? k(n.until) : "", by: n.by ?? a("the system"), on: n.on ? k(n.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: n.until ? a("Set to :said until :until, by :by on :on.", i) : a("Set to :said with no end date, by :by on :on.", i) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: n.reason }) })
  ] });
}
function Ha({ plan: n, off: t, products: i, grace: r, may: l, self: o, onChange: d, onGrace: x }) {
  const c = (m) => l[m] && !o && !t, p = ue(n), h = l.plan && !i.some((m) => m.active), f = ae(n?.status ?? "");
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
              ge(n.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(J, { shown: c("plan") && !h, name: Ze(n), label: ue(n) ? void 0 : a("Give a plan"), onClick: () => d("plan") }),
          children: h ? a("There is no plan to give yet. Make one on the Plans page.") : !p && a("They have what everyone has.")
        }
      ),
      n && /* @__PURE__ */ e.jsx(V, { label: a("Status"), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: f.variant, children: f.label }), action: /* @__PURE__ */ e.jsx(J, { shown: c("status"), name: Q(a("Status")), onClick: () => d("status") }), children: n.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      n && p && /* @__PURE__ */ e.jsxs(
        V,
        {
          label: n.status === "grace" ? a("End of grace") : a("End date"),
          value: me(n) === null ? a("No end date") : k(me(n) ?? ""),
          action: /* @__PURE__ */ e.jsx(J, { shown: c("dates"), name: Q(a("End date")), onClick: () => d("dates") }),
          children: [
            n.status === "grace" && n.end && `${a("The period ended on :day.", { day: k(n.end) })} `,
            n.cancelled && `${a("Cancelled by the customer.")} `,
            Fa(n)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(V, { label: a("Days of grace"), value: String(r.days), action: /* @__PURE__ */ e.jsx(J, { shown: l.grace && !o, name: Q(a("Days of grace")), onClick: x }), children: r.own ? /* @__PURE__ */ e.jsx(he, { own: r.own, said: String(r.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const Q = (n) => a("Change :name", { name: n }), ue = (n) => n !== null && n.status !== "ended", Ze = (n) => ue(n) ? Q(a("Plan")) : a("Give a plan");
function Fa({ then: n, chosen: t }) {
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
const me = (n) => n?.status === "grace" ? n.graceEnd : n?.end ?? null;
function Wa({ what: n, customer: t, plan: i, version: r, products: l, suggested: o, labels: d, onClose: x }) {
  const c = l.filter((N) => N.active), p = c.find((N) => N.id === i?.next) ?? c[0], h = b(`saas/customers/${t.id}/plan/${n}`), f = j.useForm({
    product: p?.id ?? 0,
    interval: p?.intervals.find((N) => N === i?.interval) ?? p?.intervals[0] ?? "",
    forever: !1,
    to: i?.status === "active" ? "ended" : "active",
    until: n === "dates" && me(i) || o,
    reason: ""
  }), { data: m } = f, u = f.errors, g = n === "plan" ? { product: m.product, interval: m.interval, forever: m.forever } : n === "status" ? { to: m.to } : { until: m.until }, v = G(`${h}/impact`, g, f.errors), y = c.find((N) => N.id === m.product), T = l.find((N) => N.id === i?.next), $ = n === "plan" ? a("Plan") : n === "status" ? a("Status") : i?.status === "grace" ? a("End of grace") : a("End date"), F = (N) => {
    const L = c.find((O) => O.id === N)?.intervals ?? [];
    f.setData((O) => ({ ...O, product: N, interval: L.includes(O.interval) ? O.interval : L[0] ?? "" }));
  }, w = (N) => {
    N.preventDefault(), f.transform(({ reason: L }) => ({ ...g, version: r, reason: L, confirmed: v })), f.post(h, { preserveScroll: !0, onSuccess: x });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (N) => N || x(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n === "plan" ? Ze(i) : Q($) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: i ? a("For :customer. Now: :state.", { customer: t.name, state: `${i.name} (${ae(i.status).label})` }) : a("For :customer, who has no plan now.", { customer: t.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: w, className: "saas:grid saas:gap-4", children: [
      n === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: u.product, help: y && a("Includes: :things. The rest is the same as for everyone.", { things: ce(y.includes) }), children: /* @__PURE__ */ e.jsx(U, { id: "product", value: String(m.product), onChange: (N) => F(Number(N)), options: c.map((N) => [String(N.id), N.name]) }) }),
        /* @__PURE__ */ e.jsxs(C, { id: "interval", label: a("Period"), error: u.interval, help: m.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !m.forever && /* @__PURE__ */ e.jsx(U, { id: "interval", value: m.interval, onChange: (N) => f.setData("interval", N), options: (y?.intervals ?? []).map((N) => [N, ge(N)]) }),
          /* @__PURE__ */ e.jsx(ye, { checked: m.forever, onChange: (N) => f.setData("forever", N) })
        ] })
      ] }),
      n === "status" && /* @__PURE__ */ e.jsx(
        C,
        {
          id: "to",
          label: a("Set to"),
          error: u.to,
          help: m.to === "ended" ? a("They have what everyone has from now on.") : T && a("A new period begins, with what :plan includes now: :things.", { plan: T.name, things: ce(T.includes) }),
          children: /* @__PURE__ */ e.jsx(U, { id: "to", value: m.to, onChange: (N) => f.setData("to", N), options: [
            ...i?.status === "active" ? [] : [["active", ae("active").label]],
            ...i?.status === "ended" ? [] : [["ended", ae("ended").label]]
          ] })
        }
      ),
      n === "dates" && /* @__PURE__ */ e.jsxs(C, { id: "until", label: a("Last day"), error: u.until, children: [
        m.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: m.until, invalid: u.until !== void 0, onChange: (N) => f.setData("until", N ?? o) }),
        i?.status === "active" && /* @__PURE__ */ e.jsx(ye, { checked: m.until === null, onChange: (N) => f.setData("until", N ? null : i.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(pe, { impact: v, labels: d }),
      /* @__PURE__ */ e.jsx(z, { value: m.reason, onChange: (N) => f.setData("reason", N), error: u.reason }),
      /* @__PURE__ */ e.jsx(P, { message: u.confirmed ?? (n === "status" ? void 0 : u.to) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: x, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: f.processing || v === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function U({ id: n, value: t, options: i, empty: r, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(s.Select, { value: t, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: n, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, { placeholder: r }) }),
    /* @__PURE__ */ e.jsx(s.SelectContent, { children: i.map(([o, d]) => /* @__PURE__ */ e.jsx(s.SelectItem, { value: o, children: d }, o)) })
  ] });
}
function ye({ checked: n, onChange: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: n, onCheckedChange: t }),
    /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Aa({ mayMake: n, ...t }) {
  const { invoices: i, customer: r, plan: l } = t, [o, d] = S.useState(!1), x = t.products.filter((c) => (c.active || c.id === l?.next && l.status !== "ended") && c.prices.some((p) => p !== null && p > 0));
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoices") }) }),
    i && /* @__PURE__ */ e.jsx(s.CardContent, { children: i.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: i.map((c) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/invoices/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          q(c),
          " · ",
          D(c.total, c.currency),
          " · ",
          k(c.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Z, { status: c.status })
    ] }, c.id)) }) }),
    (n && x.length > 0 || (i?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      n && x.length > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => d(!0), children: a("Make an invoice") }),
      i && i.length > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: `${b("saas/invoices")}?search=${encodeURIComponent(r.email)}`, children: a("See all of them") }) })
    ] }),
    o && /* @__PURE__ */ e.jsx(Oa, { ...t, sold: x, onClose: () => d(!1) })
  ] });
}
function Oa({ customer: n, plan: t, version: i, sold: r, onClose: l }) {
  const o = r.find((v) => v.id === t?.next) ?? r[0], d = (v) => v?.intervals.filter((y, T) => (v.prices[T] ?? 0) > 0) ?? [], x = (v, y) => ({ product: v?.id ?? 0, interval: d(v).find((T) => T === y) ?? d(v)[0] ?? "" }), c = j.useForm({ ...x(o, t?.nextInterval), reason: "" }), { data: p } = c, h = c.errors, f = r.find((v) => v.id === p.product), m = f?.prices[f.intervals.indexOf(p.interval)] ?? 0, u = t !== null && t.status !== "ended" && t.end !== null && t.next === p.product && t.nextInterval === p.interval, g = (v) => {
    v.preventDefault(), c.transform((y) => ({ ...y, version: i })), c.post(b(`saas/customers/${n.id}/invoices`), { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (v) => v || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Make an invoice") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: g, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "product", label: a("Plan"), error: h.product, children: /* @__PURE__ */ e.jsx(
        U,
        {
          id: "product",
          value: String(p.product),
          options: r.map((v) => [String(v.id), v.name]),
          onChange: (v) => c.setData((y) => ({ ...y, ...x(r.find((T) => T.id === Number(v)), y.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        C,
        {
          id: "interval",
          label: a("Period"),
          error: h.interval,
          help: a(u ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(U, { id: "interval", value: p.interval, onChange: (v) => c.setData("interval", v), options: d(f).map((v) => [v, ge(v)]) })
        }
      ),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("Price: :price. Tax is counted as in Settings → Billing.", { price: D(m, f?.currency ?? "IDR") }) }),
      /* @__PURE__ */ e.jsx(z, { value: p.reason, onChange: (v) => c.setData("reason", v), error: h.reason ?? h.to }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function La({ customer: n, plan: t, version: i, products: r, grace: l, limits: o, features: d, invoices: x, suggested: c, workspaces: p, may: h, self: f, plansOff: m }) {
  s.useBreadcrumbs([{ label: a("Customers"), href: b("saas/customers") }, { label: n.name }]);
  const [u, g] = S.useState(null), [v, y] = S.useState(null), T = Object.fromEntries(o.map((w) => [w.key, w.label])), $ = (w) => /* @__PURE__ */ e.jsx(J, { shown: h.override && !f, name: a("Change :name", { name: w.label }), onClick: () => g(w) }), F = { key: "grace_days", label: a("Days of grace"), ...l };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        description: n.email === n.name ? void 0 : n.email,
        back: { href: b("saas/customers"), label: a("Back to customers") },
        menu: h.log ? [{ label: a("What staff changed"), href: b(`activity?type=customer&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Ve, {}) }] : void 0
      }
    ),
    f && (h.override || h.plan || h.dates || h.status || h.grace) && /* @__PURE__ */ e.jsx(I, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Ha, { plan: t, off: m, products: r, grace: l, may: h, self: f, onChange: y, onGrace: () => g(F) }),
    (x !== null || h.invoice) && /* @__PURE__ */ e.jsx(Aa, { invoices: x, customer: n, plan: t, version: i, products: r, mayMake: h.invoice && !f }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.map((w) => /* @__PURE__ */ e.jsx(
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
          children: w.own ? /* @__PURE__ */ e.jsx(he, { own: w.own, said: R(w.own.value) }) : be(w.plan)
        },
        w.key
      )) })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.map((w) => /* @__PURE__ */ e.jsxs(V, { label: w.label, action: $(w), value: /* @__PURE__ */ e.jsx(s.Badge, { variant: w.on ? "success" : "secondary", children: Y(w.on) }), children: [
        w.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        w.own ? /* @__PURE__ */ e.jsx(he, { own: w.own, said: Y(w.own.value === 1) }) : !w.off && be(w.plan)
      ] }, w.key)) })
    ] }),
    p && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(A, { list: p, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (w) => /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/workspaces/${w.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: w.name }) },
        { label: a("Their role"), cell: (w) => M(w.role) },
        { label: a("State"), cell: (w) => /* @__PURE__ */ e.jsx(E, { ...w }) }
      ] })
    ] }),
    u && /* @__PURE__ */ e.jsx(Ma, { customer: n, item: u, suggested: c, labels: T, onClose: () => g(null) }, u.key),
    v && /* @__PURE__ */ e.jsx(Wa, { what: v, customer: n, plan: t, version: i, products: r, suggested: c, labels: T, onClose: () => y(null) })
  ] });
}
const be = (n) => n === null ? a("Same as everyone") : a("By their plan, :plan", { plan: n });
function Ma({ customer: n, item: t, suggested: i, labels: r, onClose: l }) {
  const o = "limit" in t ? t : null, d = "days" in t ? t : null, x = "on" in t ? t : null, c = o ? R(o.free) : d ? String(d.everyone) : Y(x?.free === !0), p = "plan" in t ? t.plan : null, h = b(`saas/customers/${n.id}/limits`), f = j.useForm({
    key: t.key,
    to: x ? x.on ? "off" : "on" : "number",
    value: String(o?.limit ?? d?.days ?? ""),
    until: d ? null : i,
    reason: ""
  }), m = f.errors, u = { key: f.data.key, to: f.data.to, value: W(f.data.value), until: f.data.until }, g = G(`${h}/impact`, u, f.errors), v = (y) => {
    y.preventDefault(), f.transform((T) => ({ ...T, ...u, confirmed: g })), f.post(h, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (y) => y || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Change :name", { name: t.label }) }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: o ? a("For :customer. May have now: :limit. Has: :count.", { customer: n.name, limit: R(o.limit), count: X(o) }) : a("For :customer. Now: :state.", { customer: n.name, state: d ? d.days : Y(x?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: v, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "to", label: a(o ? "May have" : "Set to"), help: d && a("It counts for grace that begins later. For grace that is running, change its end date."), error: m.to, children: /* @__PURE__ */ e.jsxs(s.Select, { value: f.data.to, onValueChange: (y) => f.setData("to", y), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          x ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(s.SelectItem, { value: "number", children: a("A number") }),
            o && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          t.own && /* @__PURE__ */ e.jsx(s.SelectItem, { value: "default", children: p === null ? a("Same as everyone (:default)", { default: c }) : a("As in their plan, :plan (:default)", { plan: p, default: c }) })
        ] })
      ] }) }),
      f.data.to === "number" && /* @__PURE__ */ e.jsx(C, { id: "value", label: a(d ? "How many days" : "How many"), error: m.value, children: /* @__PURE__ */ e.jsx(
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
          onChange: (y) => f.setData("value", y.target.value)
        }
      ) }),
      f.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        C,
        {
          id: "until",
          label: a("Last day"),
          error: m.until,
          help: f.data.until === null ? a("It stays until staff change it.") : p === null ? a("After that it is the same as everyone again: :default.", { default: c }) : a("After that their plan counts again, :plan: :default.", { plan: p, default: c }),
          children: [
            f.data.until !== null && /* @__PURE__ */ e.jsx(s.DatePicker, { id: "until", value: f.data.until, invalid: m.until !== void 0, onChange: (y) => f.setData("until", y ?? i) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(s.Checkbox, { id: "no-end", checked: f.data.until === null, onCheckedChange: (y) => f.setData("until", y ? null : i) }),
              /* @__PURE__ */ e.jsx(s.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      o && /* @__PURE__ */ e.jsx(pe, { impact: g, labels: r }),
      /* @__PURE__ */ e.jsx(z, { value: f.data.reason, onChange: (y) => f.setData("reason", y), error: m.reason }),
      /* @__PURE__ */ e.jsx(P, { message: m.confirmed }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: f.processing || g === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ea() {
  const n = j.useForm({ name: "" }), t = (i) => {
    i.preventDefault(), n.post(b("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: t, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: n.errors.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: n.data.name, "aria-invalid": n.errors.name !== void 0, onChange: (i) => n.setData("name", i.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: n.processing, children: a("Make workspace") }) })
  ] });
}
function za({ name: n, workspaces: t, more: i, things: r, waiting: l, creating: o }) {
  const d = r.every((x) => x.total === 0);
  return t.length === 0 ? /* @__PURE__ */ e.jsx(Ea, { name: n, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Hello, :name", { name: n }) }),
    l && /* @__PURE__ */ e.jsxs(I, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(j.Link, { href: b("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    r.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: r.map((x) => /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: x.label }),
        d && x.create && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: X(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: x.list, children: a("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        t.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(j.Link, { href: b(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: M(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(E, { ...x }),
          /* @__PURE__ */ e.jsx(We, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        i > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(j.Link, { href: b("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: i }) }) })
      ] })
    ] })
  ] });
}
function Ea({ name: n, creating: t }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Welcome, :name", { name: n }), description: t.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    t.may ? /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(ea, {}) })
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
function Ra({ query: n, invoices: t, may: i }) {
  s.useBreadcrumbs([{ label: a("Invoices") }]);
  const r = (l) => {
    const o = { ...n, ...l };
    j.router.get(b("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => r({ search: l }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (l) => r({ status: l === "all" ? null : l }), children: [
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
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/invoices/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(fe, { customer: l.customer, link: i.customers }) })
        ] })
      },
      ...Qe((l) => b(`saas/invoices/${l.id}/print`))
    ] }) })
  ] });
}
function H({ title: n, action: t, destructive: i = !1, ready: r = !0, back: l = a("Cancel"), more: o, onClose: d, send: x, children: c }) {
  const [p, h] = S.useState(!1), [f, m] = S.useState(), u = () => {
    h(!0), x({ preserveScroll: !0, onSuccess: d, onError: (g) => m(Object.values(g)[0]), onFinish: () => h(!1) });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (g) => g || d(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: n }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: c })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(P, { message: f }),
    /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: d, children: l }),
      /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: i ? "destructive" : "default", disabled: p || !r, onClick: u, children: t })
    ] })
  ] }) });
}
function Ya({ invoice: n, customer: t, payments: i, may: r }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: b("saas/invoices") }, { label: n.number }]);
  const [l, o] = S.useState(!1), [d, x] = S.useState(""), c = b(`saas/invoices/${n.id}`), p = (h, f, m) => h ? [[f, m]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: n.number, description: q(n), actions: /* @__PURE__ */ e.jsx(ie, { href: `${c}/print`, number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(se, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(Z, { status: n.status })],
          [a("Total"), D(n.total, n.currency)],
          [a("Customer"), /* @__PURE__ */ e.jsx(fe, { customer: t, link: r.customers })],
          [a("Date"), k(n.issued)],
          ...p(n.status === "open", a("To be paid by"), k(n.due)),
          ...p(n.paid, a("Paid on"), k(n.paid ?? "")),
          ...p(n.voided, a("No longer valid since"), k(n.voided ?? "")),
          ...p(n.start && n.end, a("Period"), `${k(n.start ?? "")} – ${k(n.end ?? "")}`),
          ...p(n.status === "paid" && !n.end, a("Period"), a("After the one they have")),
          ...p(n.credit, a("Taken off for days not used"), D(n.credit, n.currency)),
          ...p(n.credited, a("Taken off a later invoice"), D(n.credited, n.currency))
        ] }) }),
        r.void && /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => o(!0), children: a("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Payments") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(Je, { list: i, link: r.payments ? (h) => b(`saas/payments/${h}`) : void 0 }) })
      ] })
    ] }),
    l && /* @__PURE__ */ e.jsxs(
      H,
      {
        title: a("Make :number void?", { number: n.number }),
        action: a("Make it void"),
        destructive: !0,
        onClose: () => o(!1),
        more: /* @__PURE__ */ e.jsx(z, { value: d, onChange: x }),
        send: (h) => j.router.post(`${c}/void`, { reason: d }, h),
        children: [
          a("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          n.renews && a("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function _a({ title: n, text: t, invitation: i }) {
  const [r, l] = S.useState(!1), [o, d] = S.useState(), x = () => {
    l(!0), j.router.post(i?.accept ?? "", {}, { onError: (c) => d(Object.values(c)[0]), onFinish: () => l(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: n }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: i ? `${a(":name would like to work with you there.", { name: i.by })} ${i.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : t })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(P, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: i ? /* @__PURE__ */ e.jsx(s.Button, { disabled: r, onClick: x, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: b(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function Va({ url: n, invoices: t }) {
  return s.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: t, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (i) => /* @__PURE__ */ e.jsx(j.Link, { href: `${n}/${i.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.number }) }, ...Qe((i) => `${n}/${i.id}/print`)] }) })
  ] });
}
function Ua({ invoice: n, shorter: t, list: i, payment: r, history: l, takesProof: o, midtrans: d, maxKilobytes: x, ask: c, impersonating: p }) {
  s.useBreadcrumbs([{ label: a("Invoices"), href: i }, { label: n.number }]);
  const h = `${i}/${n.id}`, f = D(n.total, n.currency), m = l.reduce((y, T) => y + T.refunded, 0), u = n.status === "open" && r?.status === "failed", g = n.status === "open" && o && r?.account;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.number }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: n.number, description: q(n), actions: /* @__PURE__ */ e.jsx(ie, { href: `${h}/print`, number: n.number }) }),
    p && /* @__PURE__ */ e.jsx(I, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(se, { facts: [
          [a("State"), /* @__PURE__ */ e.jsx(Z, { status: n.status })],
          [a("Total"), f],
          [a("Date"), k(n.issued)],
          ...n.status === "open" ? [[a("To be paid by"), k(n.due)]] : [],
          ...n.start && n.end ? [[a("Period"), `${k(n.start)} – ${k(n.end)}`]] : []
        ] }) })
      ] }),
      d.offered && /* @__PURE__ */ e.jsx(Ka, { url: `${h}/midtrans`, total: f, state: d.state, disabled: p }),
      g && r?.account && /* @__PURE__ */ e.jsxs(s.Card, { className: d.offered ? "saas:lg:col-span-2" : void 0, children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: d.offered ? a("Or pay by bank transfer") : a("Pay by bank transfer") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Transfer exactly this amount, and put the number of the invoice in the message.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(se, { facts: [
            [a("Amount"), /* @__PURE__ */ e.jsx(oe, { text: String(n.total), shown: f })],
            [a("Bank"), r.account.bank],
            [a("Account number"), /* @__PURE__ */ e.jsx(oe, { text: r.account.number })],
            [a("Account holder"), r.account.holder],
            [a("Message"), /* @__PURE__ */ e.jsx(oe, { text: n.number })]
          ] }),
          r.account.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: r.account.instructions })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:lg:col-span-2", children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What happens next") }),
          /* @__PURE__ */ e.jsx(s.CardDescription, { children: v() })
        ] }),
        (u || r?.message) && /* @__PURE__ */ e.jsx(s.CardContent, { children: u ? /* @__PURE__ */ e.jsxs(I, { children: [
          /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
          r?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r.message })
        ] }) : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: r?.message }) }),
        t > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: t }) }) }),
        o && !p && /* @__PURE__ */ e.jsx(Ga, { url: `${h}/proof`, maxKilobytes: x }),
        n.status === "open" && n.credit > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a(":credit came off for days you paid and would not use. If you pay later than the day of this invoice, the new period is shorter by the days you used until then.", { credit: D(n.credit, n.currency) }) }) }),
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
  function v() {
    switch (!0) {
      case (n.status === "paid" && m > 0):
        return a("Nothing. We have your payment, and sent you back :amount.", { amount: D(m, n.currency) });
      case (n.status === "paid" && !n.end):
        return a("Nothing. We have your payment. Your next period of :plan starts when the one you have ends.", { plan: n.plan });
      case n.status === "paid":
        return a("Nothing. We have your payment, and you have :plan until :day.", { plan: n.plan, day: k(n.end ?? "") });
      case d.state === "review":
        return a("Midtrans told us about your payment, and somebody has to look at it. You need not do anything, and please do not pay again.");
      case r?.status === "review":
        return a("You sent a proof on :day. We look whether the money is there, and send you a mail.", { day: k(r?.day ?? "") });
      case n.status === "void":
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
function Ka({ url: n, total: t, state: i, disabled: r }) {
  const l = j.useForm({});
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Pay online") }),
      /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.") })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
      i === "chosen" && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.") }),
      l.errors.midtrans && /* @__PURE__ */ e.jsx(I, { children: l.errors.midtrans }),
      /* @__PURE__ */ e.jsx(s.Button, { className: "saas:w-full saas:sm:w-fit", disabled: r || l.processing, onClick: () => l.post(n, { preserveScroll: !0 }), children: i === null ? a("Pay :amount", { amount: t }) : a("Open the payment page again") })
    ] })
  ] });
}
function Ga({ url: n, maxKilobytes: t }) {
  const i = j.useForm({ proof: null }), r = i.data.proof !== null && i.data.proof.size > t * 1024, l = Math.round(t / 102.4) / 10;
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:contents", onSubmit: (o) => {
    o.preventDefault(), i.post(n, { preserveScroll: !0, forceFormData: !0 });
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
function oe({ text: n, shown: t = n }) {
  const [i, r] = S.useState(!1), l = async () => {
    await navigator.clipboard?.writeText(n), r(!0), window.setTimeout(() => r(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-1 saas:tabular-nums", children: [
    t,
    /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-7", "aria-label": i ? a("Copied") : a("Copy :text", { text: t }), onClick: l, children: i ? /* @__PURE__ */ e.jsx(ja, {}) : /* @__PURE__ */ e.jsx(va, {}) })
  ] });
}
function Xa({ workspaces: n, creating: t }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [i, r] = S.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: a("Workspaces"),
        description: t.why ?? a("Where your things are kept, and who works on them with you."),
        primary: t.may && /* @__PURE__ */ e.jsxs(s.Button, { onClick: () => r(!0), children: [
          /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: n, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(j.Link, { href: b(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Your role"), cell: (l) => M(l.role) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(E, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(s.Dialog, { open: i, onOpenChange: r, children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(ea, {})
    ] }) })
  ] });
}
function qa({ url: n, workspace: t, owner: i, people: r, invitations: l, may: o }) {
  const [d, x] = S.useState(null), c = () => x(null), p = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, h = { ...r, rows: r.page === 1 ? [{ id: 0, ...i, ...p }, ...r.rows] : r.rows, total: r.total + 1 }, f = (u) => [
    ...u.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...u.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...u.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && u.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...u.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], m = h.rows.some((u) => f(u).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(s.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(ka, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(A, { list: h, empty: null, columns: [
        { label: a("Person"), cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(Ja, { ...u }),
          u.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: u.by }) })
        ] }) },
        { label: a("Role"), cell: (u) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          M(u.role),
          u.offered && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...m ? [{
          label: a("Actions"),
          action: !0,
          cell: (u) => f(u).length > 0 && /* @__PURE__ */ e.jsx(Ce, { of: u.name, items: f(u).map(({ label: g, what: v }) => ({ label: g, destructive: v === "remove", onSelect: () => x({ what: v, who: u }) })) })
        }] : []
      ] })
    ] }),
    l !== null && l.total > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(A, { list: l, empty: null, columns: [
        { label: a("Email address"), cell: (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.email }) },
        { label: a("Role"), cell: (u) => M(u.role) },
        { label: a("Invited by"), cell: (u) => u.by },
        { label: a("Works until"), cell: (u) => u.expired ? /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Expired") }) : k(u.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (u) => u.remove && /* @__PURE__ */ e.jsx(Ce, { of: u.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => x({ what: "invite", email: u.email, role: u.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: u }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(Qa, { url: n, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: c }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(H, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: c, send: (u) => j.router.delete(`${n}/people/${d.invitation.id}`, u), children: a("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(H, { title: a("Remove :name?", { name: d.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: c, send: (u) => j.router.delete(`${n}/people/${d.who.id}`, u), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: t }),
      we(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(H, { title: a("Make :name a workspace admin?", { name: d.who.name }), action: a("Make workspace admin"), onClose: c, send: (u) => j.router.put(`${n}/people/${d.who.id}`, { role: "admin" }, u), children: a("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(H, { title: a("Make :name a member?", { name: d.who.name }), action: a("Make member"), onClose: c, send: (u) => j.router.put(`${n}/people/${d.who.id}`, { role: "member" }, u), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      we(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(H, { title: a("Offer :workspace to :name?", { workspace: t, name: d.who.name }), action: a("Send the offer"), onClose: c, send: (u) => j.router.post(`${n}/offer`, { member: d.who.id }, u), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(H, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: c, send: (u) => j.router.delete(`${n}/offer`, u), children: a("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const we = (n) => n.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: n.join(", ") })}`;
function Ce({ of: n, items: t }) {
  return /* @__PURE__ */ e.jsxs(s.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(s.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: n }), children: /* @__PURE__ */ e.jsx(ya, {}) }) }),
    /* @__PURE__ */ e.jsx(s.DropdownMenuContent, { align: "end", children: t.map(({ label: i, destructive: r, onSelect: l }) => /* @__PURE__ */ e.jsx(s.DropdownMenuItem, { variant: r ? "destructive" : "default", onSelect: l, children: i }, i)) })
  ] });
}
function Ja({ name: n, email: t, you: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n }),
    i && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      a("you"),
      ")"
    ] }),
    t && t !== n && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: t })
  ] });
}
function Qa({ url: n, admin: t, onClose: i, ...r }) {
  const l = j.useForm({ email: r.email, role: r.role }), o = (d) => {
    d.preventDefault(), l.post(`${n}/invitations`, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (d) => d || i(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(s.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address"), error: l.errors.email, children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: l.data.email, "aria-invalid": l.errors.email !== void 0, onChange: (d) => l.setData("email", d.target.value) }) }),
      t && /* @__PURE__ */ e.jsx(C, { id: "role", label: a("Role"), error: l.errors.role, help: l.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(s.Select, { value: l.data.role, onValueChange: (d) => l.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "member", children: M("member") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "admin", children: M("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: l.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function Za({ workspace: n, role: t, owner: i, people: r, invitations: l, invited: o, offer: d, things: x, may: c }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: b("workspaces") }, { label: n.name }]);
  const [p, h] = S.useState(null), [f, m] = S.useState(), u = b(`workspaces/${n.id}`), g = () => h(null), v = { preserveScroll: !0, onError: (y) => m(Object.values(y)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: b("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: M(t) }),
        menu: [
          ...c.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(wa, {}), onSelect: () => h("rename") }] : [],
          ...c.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(Re, {}), onSelect: () => h("off") }] : [],
          ...c.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(ba, {}), onSelect: () => h("leave") }] : [],
          ...c.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Ke, {}), destructive: !0, onSelect: () => h("delete") }] : []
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
      c.switchOn && /* @__PURE__ */ e.jsx(s.Button, { size: "sm", className: "saas:mt-3", onClick: () => j.router.post(`${u}/switch`, { on: !0 }, v), children: a("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: k(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx(s.Button, { onClick: () => h("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(P, { message: f }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((y) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: y.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: y.total === 0 ? a("Nothing here yet.") : X(y) })
        ] }),
        y.list && y.total > 0 && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: y.list, children: a("Open") }) }),
        y.create && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: y.create, children: [
          /* @__PURE__ */ e.jsx(re, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, y.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(qa, { url: u, workspace: n.name, owner: i, people: r, invitations: l, may: c }),
    p === "rename" && /* @__PURE__ */ e.jsx(es, { name: n.name, url: u, onClose: g }),
    p === "off" && /* @__PURE__ */ e.jsx(H, { title: a("Switch :name off?", { name: n.name }), action: a("Switch off"), onClose: g, send: (y) => j.router.post(`${u}/switch`, { on: !1 }, y), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    p === "leave" && /* @__PURE__ */ e.jsxs(H, { title: a("Leave :name?", { name: n.name }), action: a("Leave"), destructive: !0, onClose: g, send: (y) => j.router.post(`${u}/leave`, {}, y), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    p === "take-over" && /* @__PURE__ */ e.jsx(H, { title: a("Take over :name?", { name: n.name }), action: a("Take it over"), onClose: g, send: (y) => j.router.post(`${u}/take-over`, {}, y), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: i.name }) }),
    p === "delete" && /* @__PURE__ */ e.jsx(H, { title: a("Delete :name?", { name: n.name }), action: a("Delete"), destructive: !0, onClose: g, send: (y) => j.router.delete(u, y), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function es({ name: n, url: t, onClose: i }) {
  const r = j.useForm({ name: n }), l = (o) => {
    o.preventDefault(), r.put(t, { preserveScroll: !0, onSuccess: i });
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
function as({ query: n, payments: t }) {
  s.useBreadcrumbs([{ label: a("Payments") }]);
  const i = (r) => {
    const l = { ...n, ...r };
    j.router.get(b("saas/payments"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Payments") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payments"), description: a("What customers transferred. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (r) => i({ search: r }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.status ?? "all", onValueChange: (r) => i({ status: r === "all" ? null : r }), children: [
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
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/payments/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(fe, { customer: r.customer, link: !1 }) })
        ] })
      },
      { label: a("What it is for"), cell: q },
      { label: a("Amount"), cell: (r) => /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: D(r.amount, r.currency) }) },
      { label: a("Changed"), cell: (r) => k(r.day) },
      { label: a("State"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(je, { status: r.status }),
        r.refunded > 0 && r.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("Paid back: :amount", { amount: D(r.refunded, r.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function ss({ payment: n, customer: t, plan: i, labels: r, onClose: l }) {
  const o = b(`saas/payments/${n.id}/refund`), d = n.status === "review", x = j.useForm({ amount: String(n.left), end: "", reason: "" }), { data: c } = x, p = x.errors, h = { amount: W(c.amount), ...n.has && c.end && { end: c.end === "yes" } }, f = G(`${o}/impact`, { end: h.end === !0 }, x.errors), m = (u) => {
    u.preventDefault(), x.transform(({ reason: g }) => ({ ...h, refunded: n.refunded, reason: g, confirmed: f })), x.post(o, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (u) => u || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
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
          help: d ? a("All of it, as nobody approved this payment. They get nothing for it.") : a(":amount at most.", { amount: D(n.left, n.currency) }),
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
              readOnly: d,
              value: c.amount,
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
          help: n.has === "next" ? a("This paid for the period after the one they have.") : a("They have :plan now with this payment.", { plan: i }),
          children: /* @__PURE__ */ e.jsx(U, { id: "end", value: c.end, empty: a("Choose"), onChange: (u) => x.setData("end", u), options: n.has === "next" ? [["no", a("They keep the next period")], ["yes", a("The next period doesn't come, and the plan is cancelled")]] : [["no", a("They keep the plan")], ["yes", a("The plan ends now")]] })
        }
      ),
      n.has === "now" && c.end === "yes" && /* @__PURE__ */ e.jsx(pe, { impact: f, labels: r }),
      /* @__PURE__ */ e.jsx(z, { value: c.reason, onChange: (u) => x.setData("reason", u), error: p.reason }),
      /* @__PURE__ */ e.jsx(P, { message: p.confirmed ?? p.refunded }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: x.processing || f === null || n.has !== null && c.end === "", children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ns({ payment: n, invoice: t, shorter: i, customer: r, has: l, labels: o, may: d }) {
  s.useBreadcrumbs([{ label: a("Payments"), href: b("saas/payments") }, { label: n.invoice }]);
  const [x, c] = S.useState(null), [p, h] = S.useState(!1), [f, m] = S.useState(""), u = b(`saas/payments/${n.id}`), g = D(n.amount, n.currency), v = n.status === "review";
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.invoice }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Payment of :number", { number: n.invoice }), description: q(n), actions: d.invoices && /* @__PURE__ */ e.jsx(ie, { href: b(`saas/invoices/${t.id}/print`), number: t.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(s.CardTitle, { children: a(v ? "Is the money there?" : "Payment") }),
          v && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") })
        ] }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(se, { facts: [
            [a("State"), /* @__PURE__ */ e.jsx(je, { status: n.status })],
            [a("Amount"), g],
            ...n.refunded > 0 ? [[a("Paid back"), D(n.refunded, n.currency)]] : [],
            ...n.account ? [[a("To the account"), `${n.account.bank} ${n.account.number}, ${n.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              d.customers ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${r.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: r.name }) : r.name,
              " (",
              r.email,
              ")"
            ] })],
            [a("Name on the invoice"), n.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              d.invoices ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/invoices/${t.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: t.number }) : t.number,
              /* @__PURE__ */ e.jsx(Z, { status: t.status })
            ] })],
            ...t.end ? [[a("Paid until"), k(t.end)]] : []
          ] }),
          n.message && /* @__PURE__ */ e.jsx(C, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.message }) }),
          v && l && /* @__PURE__ */ e.jsx(I, { children: l.status === "grace" ? l.held ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: l.name }) : a("The period of :plan is over, and they keep it until :day. The new period follows on that one.", { plan: l.name, day: k(l.end ?? "") }) : t.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: l.name, day: k(l.end ?? "") }) : l.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: l.name, day: k(l.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: l.name }) })
        ] }),
        i > 0 && /* @__PURE__ */ e.jsx(s.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as they kept their plan for that long after the last one ended.", { count: i }) }) }),
        (v && d.review || n.left > 0 && d.refund) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          v && d.review && /* @__PURE__ */ e.jsx(s.Button, { onClick: () => c("approve"), children: a("Approve") }),
          v && d.review && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => c("reject"), children: a("Reject") }),
          n.left > 0 && d.refund && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => h(!0), children: a("Money went back") })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(s.Card, { children: [
        /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(s.CardContent, { children: [
          n.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${u}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${u}/proof`, alt: a("The proof of :customer", { customer: r.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          n.proof === "pdf" && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${u}/proof`, children: a("Download the PDF") }) }),
          n.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    p && /* @__PURE__ */ e.jsx(ss, { payment: n, customer: r.name, plan: n.plan, labels: o, onClose: () => h(!1) }),
    x && /* @__PURE__ */ e.jsx(
      H,
      {
        title: x === "approve" ? a("Approve :amount?", { amount: g }) : a("Reject this payment?"),
        action: a(x === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: x === "reject",
        onClose: () => c(null),
        more: /* @__PURE__ */ e.jsx(C, { id: "note", label: a(x === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "note", rows: 3, maxLength: 500, value: f, onChange: (y) => m(y.target.value) }) }),
        send: (y) => j.router.post(`${u}/${x}`, { note: f }, y),
        children: x === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: r.name, plan: n.plan }) : a(":customer can send another proof. This one is deleted.", { customer: r.name })
      }
    )
  ] });
}
const ne = () => a("Then you have what comes without a plan.");
function ts({ url: n, version: t, plan: i, renews: r, has: l, lost: o, products: d, may: x, labels: c, features: p, invoice: h, billTo: f, contact: m, impersonating: u }) {
  s.useBreadcrumbs([{ label: a("Plan") }]);
  const [g, v] = S.useState(null), y = d.some(({ prices: $ }) => $.some(({ price: F }) => F > 0)) && !h?.waits && (!r || i?.then === "never"), T = i !== null && Object.keys(o).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    u && /* @__PURE__ */ e.jsx(I, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    h && /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: h.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: h.waits ? a("You sent a proof for :number. You get a mail when we have looked at it.", { number: h.number }) : a(":number: :total, by :day.", { number: h.number, total: D(h.total, h.currency), day: k(h.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(s.CardFooter, { children: /* @__PURE__ */ e.jsx(s.Button, { variant: h.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: h.url, children: h.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: i?.name ?? a("You have no plan") }),
          i?.status === "trialing" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "success", children: a("On trial") }),
          i?.status === "grace" && /* @__PURE__ */ e.jsx(s.Badge, { variant: "warning", children: a("Period over") }),
          i?.cancelled && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: i === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(rs, { plan: i, renews: r }) })
      ] }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(aa, { items: l }),
        T && /* @__PURE__ */ e.jsx(sa, { lost: o, labels: c, features: p, later: !0 })
      ] }),
      !u && (x.keep || x.cancel) && /* @__PURE__ */ e.jsxs(s.CardFooter, { className: "saas:gap-2", children: [
        x.keep && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => v({ what: "keep" }), children: i?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        x.cancel && /* @__PURE__ */ e.jsx(s.Button, { variant: "outline", onClick: () => v({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        y && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(ls, { contact: m }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: d.map(($) => /* @__PURE__ */ e.jsx(os, { product: $, mine: i?.product === $.id, readOnly: u, onChoose: (F, w) => v({ what: F, product: $, interval: w }) }, $.id)) })
    ] }),
    g && /* @__PURE__ */ e.jsx(ds, { choice: g, url: n, version: t, plan: i, labels: c, features: p, billTo: f, renews: r, open: h?.number, onClose: () => v(null) })
  ] });
}
function rs({ plan: n, renews: t }) {
  if (n.status === "grace" && n.held) return a("Your period is over. You keep what you have while we look at your payment.");
  if (n.then === "held") return a("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: k(n.end ?? "") });
  if (n.over) return a("This period is over. What comes next starts within a few minutes.");
  if (n.then === "never") return a("It has no end date.");
  const i = k((n.status === "grace" ? n.graceEnd : n.end) ?? "");
  return n.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n.end && a("Your period ended on :day.", { day: k(n.end) }),
    " ",
    a("You keep what you have until :day.", { day: i }),
    " ",
    n.then === "next" ? a("Then you get :plan.", { plan: n.next?.name ?? "" }) : ne()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: i }),
    " ",
    is(n, t)
  ] });
}
function is({ then: n, next: t, graceDays: i, paidUntil: r, cancelled: l }, o) {
  switch (n) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: k(r ?? "") })}${l ? ` ${ne()}` : ""}`;
    case "next":
      return t?.free ? a("Then you get :plan.", { plan: t.name }) : o ? a("Then you get :plan. You get an invoice for it before that day.", { plan: t?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: t?.name ?? "" });
    case "grace":
      return o ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: i }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: i });
    default:
      return ne();
  }
}
function aa({ items: n }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: n.map(({ label: t, feature: i, value: r }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: i ? Y(r === 1) : R(r) })
  ] }, t)) });
}
function ls({ contact: n }) {
  return n === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    n.url ? /* @__PURE__ */ e.jsx("a", { href: n.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: n.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: n.text })
  ] });
}
const te = (n, t, i) => n === 0 ? a("Free") : t === "year" ? a(":price a year", { price: D(n, i) }) : a(":price a month", { price: D(n, i) });
function os({ product: n, mine: t, readOnly: i, onChoose: r }) {
  const { options: l, prices: o, currency: d } = n, x = (c, p) => {
    const h = c === "trial" ? a("Try it for :count days", { count: n.trialDays }) : a(c === "start" ? "Take this plan" : c === "buy" ? "Buy" : "Take it after this period");
    return (c === "buy" || c === "next") && new Set(o.map((f) => te(f.price, f.interval, d))).size > 1 ? `${h} (${a(p === "year" ? "By the year" : "By the month")})` : h;
  };
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(s.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: n.name }),
        t && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: c, interval: p }) => te(c, p, d)))].map((c) => /* @__PURE__ */ e.jsx("p", { children: c }, c)) }),
      o.some(({ price: c, credit: p, total: h }) => h > c - p) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      n.description && /* @__PURE__ */ e.jsx(s.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: n.description })
    ] }),
    /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(aa, { items: n.includes }) }),
    !i && l.length > 0 && /* @__PURE__ */ e.jsx(s.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: l.map(({ what: c, interval: p }) => /* @__PURE__ */ e.jsx(s.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: c === "next" || c === "trial" && l.some((h) => h.what === "buy") ? "outline" : "default", "aria-label": `${n.name}: ${x(c, p)}`, onClick: () => r(c, p), children: x(c, p) }, c + p)) })
  ] });
}
function sa({ lost: n, labels: t, features: i, later: r = !1 }) {
  const l = Object.entries(n).map(([d, x]) => i.includes(d) ? t[d] : `${t[d]}: ${x}`).join(", "), o = Object.keys(n).some((d) => !i.includes(d));
  return /* @__PURE__ */ e.jsxs(I, { children: [
    /* @__PURE__ */ e.jsxs("p", { children: [
      r ? a("As things are now, this goes out of use then: :things.", { things: l }) : a("This goes out of use: :things.", { things: l }),
      " ",
      a("Nothing is deleted.")
    ] }),
    o && /* @__PURE__ */ e.jsx("p", { children: a(r ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function ds({ choice: { what: n, product: t, interval: i }, url: r, version: l, plan: o, labels: d, features: x, billTo: c, renews: p, open: h, onClose: f }) {
  const [m, u] = S.useState(c ?? { name: "", address: "", taxNumber: "" }), [g, v] = S.useState({}), y = { product: t?.id, interval: i }, T = G(`${r}/${n}/impact`, y, g), $ = t?.name ?? o?.name ?? "", F = o?.end ? k(o.end) : "", w = t?.prices.find((O) => O.interval === i), N = h ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: h }) : "", L = {
    trial: { title: a("Try :plan?", { plan: $ }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: t?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: $ }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: $ }),
      action: a("Make the invoice"),
      text: [
        w ? a("You get an invoice of :total, for :period.", { total: D(w.total, t?.currency ?? ""), period: a(i === "year" ? "a year" : "a month") }) : "",
        w && w.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: D(w.price, t?.currency ?? ""), credit: D(w.credit, t?.currency ?? "") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: F }) : a("The plan starts when we have your payment, in place of what you have."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        w && w.shorter > 0 ? a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: w.shorter }) : "",
        N
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: $ }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: F, plan: $ }), w && w.price > 0 ? p ? a("It costs :price. You get an invoice before that day.", { price: te(w.price, w.interval, t?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: te(w.price, w.interval, t?.currency ?? "") }) : a("It costs nothing."), N, a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: $ }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: o?.paidUntil ? k(o.paidUntil) : F }), ne(), h ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: h }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: $ }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[n];
  return /* @__PURE__ */ e.jsx(
    H,
    {
      title: L.title,
      action: L.action,
      back: a("Back"),
      destructive: n === "cancel",
      ready: T !== null,
      onClose: f,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        T !== null && Object.keys(T).length > 0 && /* @__PURE__ */ e.jsx(sa, { lost: T, labels: d, features: x, later: n === "next" || n === "cancel" || n === "buy" }),
        n === "buy" && /* @__PURE__ */ e.jsx(cs, { to: m, onChange: u })
      ] }),
      send: (O) => j.router.post(`${r}/${n}`, { ...y, version: l, confirmed: T, ...n === "buy" && m }, { ...O, onError: (ee) => {
        v(ee), O.onError(ee);
      } }),
      children: L.text.filter(Boolean).join(" ")
    }
  );
}
function cs({ to: n, onChange: t }) {
  const i = (r) => ({ id: r, value: n[r], onChange: (l) => t({ ...n, [r]: l.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 100, autoComplete: "organization", ...i("name") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(s.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...i("address") }) }),
    /* @__PURE__ */ e.jsx(C, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(s.Input, { maxLength: 50, autoComplete: "off", ...i("taxNumber") }) })
  ] });
}
function hs(n) {
  return /* @__PURE__ */ e.jsx(us, { ...n }, n.version);
}
function us({ version: n, plans: t, trials: i, graceDays: r, renewalDays: l, reminderDays: o, people: d, settingsNav: x }) {
  s.useBreadcrumbs([{ label: a("Settings"), href: b("settings") }, { label: a("Plan rules") }]);
  const c = j.useForm({ plans: t, trials: i, graceDays: String(r), renewalDays: String(l), reminderDays: String(o), reason: "" }), { data: p } = c, h = c.errors, f = () => {
    c.transform((u) => ({ ...u, version: n, graceDays: W(u.graceDays), renewalDays: W(u.renewalDays), reminderDays: W(u.reminderDays) })), c.put(b("settings/plans"), { preserveScroll: !0 });
  };
  s.useUnsavedChanges(c.isDirty, f);
  const m = (u, g, v) => ({
    id: u,
    type: "number",
    min: g,
    max: v,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: p[u],
    "aria-invalid": h[u] !== void 0,
    onChange: (y) => c.setData(u, y.target.value)
  });
  return /* @__PURE__ */ e.jsxs(s.SettingsLayout, { items: x, current: "plans", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Plan rules") }),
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
              onChange: (u) => c.setData("plans", u)
            }
          ),
          /* @__PURE__ */ e.jsx(P, { message: h.plans }),
          t && !p.plans && /* @__PURE__ */ e.jsxs(I, { children: [
            d.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: d.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !t && p.plans && d.all > 0 && /* @__PURE__ */ e.jsxs(I, { children: [
            d.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: d.all }),
            " ",
            d.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              d.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: d.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(K, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: p.trials, onChange: (u) => c.setData("trials", u) }),
          i && !p.trials && d.trialing > 0 && /* @__PURE__ */ e.jsx(I, { children: d.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: d.trialing }) })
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
          W(p.graceDays) !== r && d.grace > 0 && /* @__PURE__ */ e.jsxs(I, { children: [
            d.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: d.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(s.Card, { children: /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(z, { value: p.reason, onChange: (u) => c.setData("reason", u), error: h.reason }),
        /* @__PURE__ */ e.jsx(P, { message: h.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const Ne = (n) => n.trim() === "" ? null : W(n) ?? n;
function ms(n) {
  return /* @__PURE__ */ e.jsx(xs, { ...n }, n.product.version);
}
function xs({ id: n, product: t, customers: i, list: r }) {
  const l = n === null ? a("New plan") : t.name;
  s.useBreadcrumbs([r ? { label: a("Plans"), href: b("saas/products") } : { label: a("Plans") }, { label: l }]);
  const o = j.useForm({
    name: t.name,
    description: t.description,
    active: t.active,
    monthly: t.monthly === null ? "" : String(t.monthly),
    yearly: t.yearly === null ? "" : String(t.yearly),
    trial: String(t.trial),
    includes: Object.fromEntries(t.includes.map(({ key: h, to: f, value: m }) => [h, { to: f, value: m === null ? "" : String(m) }]))
  }), { data: d } = o, x = o.errors, c = () => {
    o.transform((h) => ({
      ...h,
      version: t.version,
      monthly: Ne(h.monthly),
      yearly: Ne(h.yearly),
      trial: W(h.trial),
      includes: Object.fromEntries(Object.entries(h.includes).map(([f, { to: m, value: u }]) => [f, { to: m, value: W(u) }]))
    })), n === null ? o.post(b("saas/products")) : o.put(b(`saas/products/${n}`));
  };
  s.useUnsavedChanges(o.isDirty, c);
  const p = (h, f) => o.setData("includes", { ...d.includes, [h]: { to: "default", value: "", ...d.includes[h], ...f } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
    h.preventDefault(), c();
  }, children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: l }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: l, back: r ? { href: b("saas/products"), label: a("Back to plans") } : void 0 }),
    n !== null && /* @__PURE__ */ e.jsxs(I, { children: [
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
        /* @__PURE__ */ e.jsx(C, { id: "name", label: a("Name"), error: x.name, children: /* @__PURE__ */ e.jsx(s.Input, { id: "name", required: !0, maxLength: 100, value: d.name, "aria-invalid": x.name !== void 0, onChange: (h) => o.setData("name", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(C, { id: "description", label: a("Description"), error: x.description, children: /* @__PURE__ */ e.jsx(s.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: d.description, "aria-invalid": x.description !== void 0, onChange: (h) => o.setData("description", h.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((h) => /* @__PURE__ */ e.jsx(
          C,
          {
            id: h,
            label: h === "monthly" ? a("Price a month (:currency)", { currency: t.currency }) : a("Price a year (:currency)", { currency: t.currency }),
            error: x[h],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(s.Input, { id: h, type: "number", min: 0, step: 1, inputMode: "numeric", value: d[h], "aria-invalid": x[h] !== void 0, onChange: (f) => o.setData(h, f.target.value) })
          },
          h
        )) }),
        /* @__PURE__ */ e.jsx(C, { id: "trial", label: a("Days of trial"), error: x.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: d.trial, "aria-invalid": x.trial !== void 0, onChange: (h) => o.setData("trial", h.target.value) }) }),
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
      /* @__PURE__ */ e.jsx(s.CardContent, { className: "saas:divide-y saas:divide-border/60", children: t.includes.map(({ key: h, label: f, feature: m, everyone: u }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(s.Label, { htmlFor: `include-${h}`, children: f }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(s.Select, { value: d.includes[h]?.to, onValueChange: (g) => p(h, { to: g }), children: [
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
              "aria-invalid": x[`includes.${h}.value`] !== void 0,
              onChange: (g) => p(h, { value: g.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ e.jsx(P, { message: x[`includes.${h}.to`] ?? x[`includes.${h}.value`] })
      ] }, h)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(P, { message: x.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(s.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function ps({ monthly: n, yearly: t, currency: i, trial: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: D(n, i) }) }),
    t !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: D(t, i) }) }),
    n === null && t === null && a("No price"),
    r > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: r }) })
  ] });
}
function fs({ products: n, may: t }) {
  s.useBreadcrumbs([{ label: a("Plans") }]);
  const [i, r] = S.useState(null), [l, o] = S.useState(!1), d = (c, p) => {
    const h = n.map((f) => f.id);
    h.splice(p, 0, ...h.splice(c, 1)), j.router.put(b("saas/products/order"), { ids: h }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, x = /* @__PURE__ */ e.jsx(s.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: b("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(re, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: t.create ? x : void 0 }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: { rows: n, total: n.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (c) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.update ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/products/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.name }),
          !c.active && /* @__PURE__ */ e.jsx(s.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          c.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: c.description })
        ] })
      },
      { label: a("Price"), cell: (c) => /* @__PURE__ */ e.jsx(ps, { ...c }) },
      { label: a("Includes"), cell: (c) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: ce(c.includes) }) },
      { label: a("Customers"), cell: (c) => c.customers },
      ...t.update || t.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (c) => {
          const p = n.indexOf(c);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            t.delete && !c.used && /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: c.name }), onClick: () => r(c), children: /* @__PURE__ */ e.jsx(Ke, {}) }),
            t.update && n.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || p === 0, "aria-label": a("Move :name up", { name: c.name }), onClick: () => d(p, p - 1), children: /* @__PURE__ */ e.jsx(fa, {}) }),
              /* @__PURE__ */ e.jsx(s.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || p === n.length - 1, "aria-label": a("Move :name down", { name: c.name }), onClick: () => d(p, p + 1), children: /* @__PURE__ */ e.jsx(xa, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    i && /* @__PURE__ */ e.jsx(
      H,
      {
        title: a("Delete :name?", { name: i.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => r(null),
        send: (c) => j.router.delete(b(`saas/products/${i.id}`), c),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function js({ usage: n }) {
  return s.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: n.map(({ key: t, ...i }) => /* @__PURE__ */ e.jsx(gs, { ...i }, t)) }),
    n.filter(({ waiting: t }) => t.total > 0).map(({ key: t, label: i, waiting: r }) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(s.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(s.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(A, { list: r, empty: null, columns: [
        { label: a("Name"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: l.title }) },
        { label: a("What you can do"), cell: (l) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: l.why }) }
      ] })
    ] }, t))
  ] });
}
function gs({ label: n, limit: t, total: i, inUse: r }) {
  const l = t === null ? 0 : t === 0 ? 100 : Math.min(100, i / t * 100), o = t !== null && i >= t;
  return /* @__PURE__ */ e.jsxs(s.Card, { children: [
    /* @__PURE__ */ e.jsxs(s.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(s.CardTitle, { children: n }),
      i !== r && /* @__PURE__ */ e.jsx(s.CardDescription, { children: a(":used in use, :waiting not in use", { used: r, waiting: i - r }) })
    ] }),
    /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: t === null ? i : a(":used of :limit", { used: i, limit: t }) }),
      t === null ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No limit") }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${o ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${l}%` } }) }),
        /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: o ? i > t ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") : a("Room for :count more", { count: t - i }) })
      ] })
    ] })
  ] });
}
function vs({ query: n, entities: t, workspaces: i }) {
  s.useBreadcrumbs([{ label: a("Workspaces") }]);
  const r = (l) => {
    const o = { ...n, ...l };
    j.router.get(b("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(s.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(s.SearchInput, { value: n.search, onSearch: (l) => r({ search: l }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(s.Select, { value: n.state ?? "all", onValueChange: (l) => r({ state: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(s.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(s.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(s.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(s.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(A, { list: i, empty: n.search || n.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: a("People"), cell: (l) => l.people },
      ...t.map((l) => ({ label: l.label, cell: (o) => X(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(E, { ...l }) }
    ] }) })
  ] });
}
function ys({ workspace: n, people: t, entities: i, may: r, self: l }) {
  s.useBreadcrumbs([{ label: a("Workspaces"), href: b("saas/workspaces") }, { label: n.name }]);
  const [o, d] = S.useState(null), [x, c] = S.useState(!1), p = b(`saas/workspaces/${n.id}`), h = r.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: n.name }),
    /* @__PURE__ */ e.jsx(
      s.PageHeader,
      {
        title: n.name,
        back: { href: b("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...h ? [{
            label: n.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Re, {}),
            destructive: !n.staff,
            onSelect: () => d({ url: `${p}/switch`, name: n.name, on: n.staff, whole: !0 })
          }] : [],
          ...r.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(pa, {}), onSelect: () => c(!0) }] : [],
          ...r.log ? [{ label: a("What staff changed"), href: b(`activity?type=workspace&subject=${n.id}`), icon: /* @__PURE__ */ e.jsx(Ve, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(E, { ...n })
      }
    ),
    l && r.switch && /* @__PURE__ */ e.jsx(I, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(s.Card, { children: [
      /* @__PURE__ */ e.jsx(s.CardHeader, { children: /* @__PURE__ */ e.jsx(s.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(s.CardContent, { className: "saas:text-sm", children: [
        r.customers ? /* @__PURE__ */ e.jsx(j.Link, { href: b(`saas/customers/${n.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: n.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: n.owner.name }),
        n.owner.email !== n.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: n.owner.email })
      ] })
    ] }),
    i.map((f) => /* @__PURE__ */ e.jsxs(s.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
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
              onClick: () => d({ url: `${p}/${f.key}/${m.id}/switch`, name: m.title, on: m.staff, whole: !1 }),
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
    o && /* @__PURE__ */ e.jsx(bs, { switching: o, onClose: () => d(null) }),
    x && /* @__PURE__ */ e.jsx(ws, { workspace: n, url: `${p}/transfer`, labels: Object.fromEntries(i.map((f) => [f.key, f.label])), onClose: () => c(!1) })
  ] });
}
function bs({ switching: { url: n, name: t, on: i, whole: r }, onClose: l }) {
  const o = j.useForm({ on: i, reason: "" }), d = (x) => {
    x.preventDefault(), o.post(n, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (x) => x || l(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: i ? a("Switch :name on again?", { name: t }) : a("Switch :name off?", { name: t }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a(i ? "It is in use again as soon as the owner has room for it." : r ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !i && " ",
        !i && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(z, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(P, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(s.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(s.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(s.Button, { type: "submit", variant: i ? "default" : "destructive", disabled: o.processing, children: a(i ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function ws({ workspace: n, url: t, labels: i, onClose: r }) {
  const l = j.useForm({ email: "", reason: "" }), o = l.errors, d = G(`${t}/impact`, { email: l.data.email }, l.errors), x = Object.entries(d ?? {}), c = (p) => {
    p.preventDefault(), l.transform((h) => ({ ...h, confirmed: d })), l.post(t, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(s.Dialog, { open: !0, onOpenChange: (p) => p || r(), children: /* @__PURE__ */ e.jsxs(s.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(s.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(s.DialogTitle, { children: a("Transfer :name", { name: n.name }) }),
      /* @__PURE__ */ e.jsxs(s.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: n.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(C, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(s.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (p) => l.setData("email", p.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx(I, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([p, h]) => `${i[p] ?? a("Workspaces")}: ${h}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(z, { value: l.data.reason, onChange: (p) => l.setData("reason", p), error: o.reason }),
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
    "Saas/Customers/Index": Ba,
    "Saas/Customers/Show": La,
    "Saas/Products/Index": fs,
    "Saas/Products/Edit": ms,
    "Saas/Workspaces/Index": vs,
    "Saas/Workspaces/Show": ys,
    "Saas/Invoices/Index": Ra,
    "Saas/Invoices/Show": Ya,
    "Saas/Payments/Index": as,
    "Saas/Payments/Show": ns,
    "Saas/Access": Da,
    "Saas/PlanRules": hs,
    "Saas/Billing": $a,
    // Customers
    "Saas/Home": za,
    "Saas/MyWorkspaces/Index": Xa,
    "Saas/MyWorkspaces/Show": Za,
    "Saas/Plan": ts,
    "Saas/MyInvoices/Index": Va,
    "Saas/MyInvoices/Show": Ua,
    "Saas/Usage": js,
    "Saas/Invitation": _a
  }
});
