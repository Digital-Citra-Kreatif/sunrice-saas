function pe() {
  const s = globalThis.Sunrice;
  if (!s)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return s;
}
function pa(s) {
  const n = pe();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, i] of Object.entries(s.pages ?? {}))
    n.registerPage(r, i);
  for (const [r, i] of Object.entries(s.lazyPages ?? {}))
    n.registerPageLoader(r, i);
}
function a(s, n = {}) {
  return pe().t(s, n);
}
function C(s = "") {
  return pe().adminUrl(s);
}
const Ie = globalThis.Sunrice;
if (!Ie) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = Ie.modules["react/jsx-runtime"], $e = globalThis.Sunrice;
if (!$e) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const t = $e.modules["@imajiner/admin-sdk/ui"], Pe = globalThis.Sunrice;
if (!Pe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const y = Pe.modules["@inertiajs/react"], Be = globalThis.Sunrice;
if (!Be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const k = Be.modules.react, fa = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ? s : (s.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ja(s, n, r = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: fa(s),
    size: 24,
    node: n,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const ga = (s) => {
  let n = "", r = !1;
  for (const i of s) {
    if (i === "-" || i === "_" || i <= " ") {
      r = n.length > 0;
      continue;
    }
    n.length === 0 ? n += i.toLowerCase() : n += r ? i.toUpperCase() : i, r = !1;
  }
  return n;
}, va = (s) => {
  const n = ga(s);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, he = (...s) => {
  const n = /* @__PURE__ */ new Set();
  for (const r of s)
    if (typeof r == "string")
      for (const i of r.split(/\s+/))
        i && n.add(i);
  return [...n].join(" ");
}, K = {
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
function de(s) {
  return s != null;
}
function ya(s, n = {}) {
  const r = n.attributeNames ?? {}, i = (p) => r[p] ?? p, l = s.size ?? s.width ?? K.width, o = s.size ?? s.height ?? K.height, c = s.aliases?.filter((p) => typeof p == "string" && p.trim() !== "").map((p) => `lucide-${p}`) ?? [], f = [...s.name ? [`lucide-${s.name}`] : [], ...c], h = n.className?.split(" ").filter(Boolean) ?? [], m = n.includeDefaultClasses === !1 ? he(...h) : he("lucide", ...f, ...h);
  let d = n.strokeWidth ?? K["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const p = Number(d) * Number(s.size ?? s.width ?? K.width) / Number(n.size ?? n.width ?? K.width);
    Number.isFinite(p) && (d = p);
  }
  return [
    "svg",
    {
      ...Object.entries(K).reduce((p, [u, x]) => (p[i(u)] = x, p), {}),
      ..."color" in n && n.color && {
        [i("stroke")]: n.color
      },
      ..."size" in n && de(n.size) && {
        [i("width")]: n.size,
        [i("height")]: n.size
      },
      ..."width" in n && de(n.width) && {
        [i("width")]: n.width
      },
      ..."height" in n && de(n.height) && {
        [i("height")]: n.height
      },
      [i("stroke-width")]: d,
      ...m && {
        [i("class")]: m
      },
      [i("viewBox")]: `0 0 ${l} ${o}`,
      ...n.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    s.node.map((p) => {
      const [u, x, g] = p, b = n.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...x } : x;
      return g ? [u, b, g] : [u, b];
    })
  ];
}
function ba(s, n = {}) {
  return ya(s, {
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
const wa = (s) => {
  if (s == null || typeof s != "object")
    return !1;
  for (const n in s)
    if (Object.prototype.hasOwnProperty.call(s, n) && (n.startsWith("aria-") || n === "role" || n === "title") && s[n] != null)
      return !0;
  return !1;
}, Ca = k.createContext({}), Na = () => k.useContext(Ca), ka = k.forwardRef(
  ({
    color: s,
    size: n,
    width: r,
    height: i,
    strokeWidth: l,
    absoluteStrokeWidth: o,
    nonScalingStroke: c,
    className: f = "",
    children: h,
    iconNode: m = [],
    icon: d = {
      node: m,
      aliases: [],
      size: 24
    },
    ...j
  }, p) => {
    const {
      size: u = 24,
      strokeWidth: x = 2,
      absoluteStrokeWidth: g = !1,
      nonScalingStroke: b = !1,
      color: w = "currentColor",
      className: D = ""
    } = Na() ?? {}, I = wa(j), [H, $, v = []] = ba(d, {
      color: s ?? w,
      width: r ?? n ?? u,
      height: i ?? n ?? u,
      strokeWidth: l ?? x,
      absoluteStrokeWidth: o ?? g,
      nonScalingStroke: c ?? b,
      className: he(D, f),
      hasA11yProp: I,
      attributes: j
    });
    return k.createElement(
      H,
      {
        ref: p,
        ...$
      },
      [
        ...v.map(([E, L]) => k.createElement(E, L)),
        ...Array.isArray(h) ? h : [h]
      ]
    );
  }
);
function F(s, n = [], r = []) {
  const i = typeof s == "string" ? ja(s, n, r) : s, l = k.forwardRef(
    ({ className: o, ...c }, f) => k.createElement(ka, {
      ref: f,
      icon: i,
      className: o,
      ...c
    })
  );
  return i.name && (l.displayName = va(i.name)), l;
}
const He = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
He.node;
const Sa = F(He), Fe = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
Fe.node;
const Ta = F(Fe), Me = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Me.node;
const Da = F(Me), We = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
We.node;
const Ia = F(We), Ae = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Ae.node;
const $a = F(Ae), Oe = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Oe.node;
const Le = F(Oe), ze = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
ze.node;
const Pa = F(ze), Ee = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
Ee.node;
const Ba = F(Ee), Re = {
  name: "file-text",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "M10 9H8", key: "b1mrlr" }],
    ["path", { d: "M16 13H8", key: "t4e002" }],
    ["path", { d: "M16 17H8", key: "z1uh3a" }]
  ]
};
Re.node;
const Ha = F(Re), Ye = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Ye.node;
const Fa = F(Ye), _e = {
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
_e.node;
const Ma = F(_e), Ue = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Ue.node;
const le = F(Ue), Ve = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Ve.node;
const Ge = F(Ve), Ke = {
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
Ke.node;
const Wa = F(Ke), Xe = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Xe.node;
const qe = F(Xe), Je = {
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
Je.node;
const Qe = F(Je), Ze = {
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
Ze.node;
const Aa = F(Ze), ea = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
};
ea.node;
const Oa = F(ea), aa = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
aa.node;
const La = F(aa);
function V({ active: s, state: n }) {
  return /* @__PURE__ */ e.jsx(t.Badge, { variant: s ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function ue(s) {
  return s.length === 0 ? a("The same as everyone") : s.map(({ label: n, feature: r, value: i, monthly: l }) => `${n}: ${r ? G(i === 1) : z(i, l)}`).join(", ");
}
const P = (s, n) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: n, maximumFractionDigits: 0 }).format(s), M = (s) => new Intl.NumberFormat(document.documentElement.lang || void 0).format(s), z = (s, n = !1) => s === null ? a("Unlimited") : n ? a(":count per month", { count: M(s) }) : M(s), G = (s) => a(s ? "On" : "Off");
function q({ total: s, inUse: n }) {
  return s === n ? M(s) : a(":used of :total in use", { used: M(n), total: M(s) });
}
function R(s) {
  switch (s) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function N({ id: s, label: n, help: r, error: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, children: n }),
    l,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(B, { message: i })
  ] });
}
function B({ message: s }) {
  return s ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: s }) : null;
}
function U({ id: s, label: n, help: r, checked: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(t.Switch, { id: s, checked: i, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function Y({ value: s, onChange: n, error: r }) {
  return /* @__PURE__ */ e.jsx(N, { id: "reason", label: a("Reason"), error: r, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "reason", rows: 2, maxLength: 250, value: s, "aria-invalid": r !== void 0, onChange: (i) => n(i.target.value) }) });
}
function T({ children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Aa, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function sa(s, n, r) {
  const i = JSON.stringify(n), [l, o] = k.useState(null);
  return k.useEffect(() => {
    const c = new AbortController(), f = window.setTimeout(async () => {
      try {
        const h = document.cookie.split("; ").find((d) => d.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", m = await fetch(s, {
          method: "POST",
          body: i,
          signal: c.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(h) }
        });
        o({ body: i, errors: r, said: m.ok ? { ...await m.json() } : {} });
      } catch {
        c.signal.aborted || o({ body: i, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(f), c.abort();
    };
  }, [s, i, r]), l?.body === i && l.errors === r ? l.said : null;
}
function J(s, n, r) {
  return sa(s, n, r);
}
function ta(s, n, r) {
  const i = r.filter((l) => s[l] !== void 0).map((l) => `${n[l]} (${s[l] === Number.MAX_SAFE_INTEGER ? a("no longer unlimited") : `−${M(s[l] ?? 0)}`})`);
  return i.length === 0 ? null : i.join(", ");
}
function fe({ impact: s, labels: n, amounts: r }) {
  const i = Object.entries(s ?? {}).filter(([o]) => !r.includes(o)), l = ta(s ?? {}, n, r);
  return i.length > 0 || l !== null ? /* @__PURE__ */ e.jsxs(T, { children: [
    i.length > 0 && /* @__PURE__ */ e.jsx("p", { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([o, c]) => `${n[o] ?? o}: ${M(c)}`).join(", ") }) }),
    l !== null && /* @__PURE__ */ e.jsx("p", { children: a("Less per month: :things. That counts at once, and what was used this month stays used.", { things: l }) })
  ] }) : s === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function A(s) {
  return /^\d+$/.test(s.trim()) ? Number(s) : null;
}
function S(s) {
  const [n = 0, r = 1, i = 1] = s.split("-").map(Number), { lang: l } = document.documentElement;
  return new Date(n, r - 1, i).toLocaleDateString(l === "en" ? "en-GB" : l || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const za = ({ limits: s, features: n, customers: r }) => ({
  limits: Object.fromEntries(s.map(({ key: i, value: l }) => [i, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(s.filter(({ open: i }) => i !== null).map(({ key: i, open: l }) => [i, l === !0])),
  features: Object.fromEntries(n.map(({ key: i, state: l }) => [i, l])),
  customers: r,
  reason: ""
}), Ea = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Ra(s) {
  return /* @__PURE__ */ e.jsx(Ya, { ...s }, s.version);
}
function Ya(s) {
  const { version: n, limits: r, features: i, settingsNav: l } = s;
  t.useBreadcrumbs([{ label: a("Settings"), href: C("settings") }, { label: a("Access") }]);
  const o = y.useForm(za(s)), c = o.errors, f = {
    version: n,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([x, { to: g, value: b }]) => [x, { to: g, value: A(b) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, h = J(C("saas/access/impact"), f, o.errors), m = () => {
    o.transform((x) => ({ ...f, reason: x.reason, confirmed: h })), o.put(C("settings/access"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(o.isDirty, m);
  const d = (x, g) => o.setData("limits", { ...o.data.limits, [x]: { to: "number", value: "", ...o.data.limits[x], ...g } }), j = (x) => h?.[x] ?? 0, p = r.filter(({ monthly: x }) => x), u = ({ key: x, label: g, open: b, monthly: w }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `limit-${x}`, children: g }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
        /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.limits[x]?.to, onValueChange: (D) => d(x, { to: D }), children: [
          /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `limit-${x}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] })
        ] }),
        o.data.limits[x]?.to === "number" && /* @__PURE__ */ e.jsx(
          t.Input,
          {
            type: "number",
            min: 0,
            step: 1,
            inputMode: "numeric",
            required: !0,
            className: "saas:w-28",
            "aria-label": a("How many :things", { things: g }),
            value: o.data.limits[x]?.value ?? "",
            "aria-invalid": c[`limits.${x}.value`] !== void 0,
            onChange: (D) => d(x, { value: D.target.value })
          }
        ),
        w && o.data.limits[x]?.to === "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:self-center saas:text-sm saas:text-muted-foreground", children: a("per month") })
      ] }),
      /* @__PURE__ */ e.jsx(B, { message: c[`limits.${x}.to`] ?? c[`limits.${x}.value`] })
    ] }),
    j(x) > 0 && /* @__PURE__ */ e.jsx(T, { children: w ? j(x) === 1 ? a("1 person has less per month from now on.") : a(":count people have less per month from now on.", { count: j(x) }) : j(x) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: j(x) }) }),
    b !== null && /* @__PURE__ */ e.jsx(
      U,
      {
        id: `open-${x}`,
        label: a("New ones can be added"),
        help: a("Off closes this for everyone. What is there already stays in use."),
        checked: o.data.open[x] === !0,
        onChange: (D) => o.setData("open", { ...o.data.open, [x]: D })
      }
    )
  ] }, x);
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: l, current: "access", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (x) => {
      x.preventDefault(), m();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.filter(({ monthly: x }) => !x).map(u) })
      ] }),
      p.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Per month, for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much one person may use in a calendar month, in all the workspaces they own. At 0 only who gets it from a plan or from staff has any.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: p.map(u) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:grid saas:gap-5", children: Ea().map(({ key: x, label: g, help: b }) => /* @__PURE__ */ e.jsx(
          U,
          {
            id: `customers-${x}`,
            label: g,
            help: b,
            checked: o.data.customers[x] === !0,
            onChange: (w) => o.setData("customers", { ...o.data.customers, [x]: w })
          },
          x
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: x, label: g }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `feature-${x}`, children: g }),
            /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.features[x], onValueChange: (b) => o.setData("features", { ...o.data.features, [x]: b }), children: [
              /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `feature-${x}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(B, { message: c[`features.${x}`] })
          ] }),
          j(x) > 0 && /* @__PURE__ */ e.jsx(T, { children: j(x) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: j(x) }) })
        ] }, x)) })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: c.reason }),
        /* @__PURE__ */ e.jsx(B, { message: c.confirmed ?? c.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing || h === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function _a(s) {
  return /* @__PURE__ */ e.jsx(Ua, { ...s }, s.version);
}
function Ua({ version: s, values: n, midtrans: r, plans: i, open: l, waiting: o, held: c, settingsNav: f }) {
  t.useBreadcrumbs([{ label: a("Settings"), href: C("settings") }, { label: a("Billing") }]);
  const h = y.useForm({ ...n, numberDigits: String(n.numberDigits), daysToPay: String(n.daysToPay), reason: "" }), { data: m } = h, d = h.errors, j = { numberFormat: m.numberFormat, numberDigits: A(m.numberDigits), numberYearly: m.numberYearly }, p = sa(C("saas/billing/number"), j, h.errors), u = () => {
    h.transform((g) => ({ ...g, version: s, taxRate: g.taxRate.trim().replace(",", "."), numberDigits: A(g.numberDigits), daysToPay: A(g.daysToPay) })), h.put(C("settings/billing"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(h.isDirty, u);
  const x = (g) => ({
    id: g,
    value: m[g],
    "aria-invalid": d[g] !== void 0,
    onChange: (b) => h.setData(g, b.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: f, current: "billing", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (g) => {
      g.preventDefault(), u();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          U,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: m.billing,
            onChange: (g) => h.setData("billing", g)
          }
        ),
        /* @__PURE__ */ e.jsx(B, { message: d.billing }),
        !i && /* @__PURE__ */ e.jsx(T, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        n.billing && !m.billing && l > 0 && /* @__PURE__ */ e.jsx(T, { children: l === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: l }) }),
        n.billing && !m.billing && c > 0 && /* @__PURE__ */ e.jsx(T, { children: c === 1 ? a("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : a(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: c }) }),
        /* @__PURE__ */ e.jsx(N, { id: "daysToPay", label: a("Days to pay"), help: a("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: d.daysToPay, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...x("daysToPay") }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              U,
              {
                id: "bankTransfer",
                label: a("Bank transfer"),
                help: a("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: m.bankTransfer,
                onChange: (g) => h.setData("bankTransfer", g)
              }
            ),
            /* @__PURE__ */ e.jsx(B, { message: d.bankTransfer }),
            n.bankTransfer && !m.bankTransfer && o > 0 && /* @__PURE__ */ e.jsx(T, { children: o === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: o }) })
          ] }),
          /* @__PURE__ */ e.jsx(N, { id: "bankName", label: a("Bank"), error: d.bankName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...x("bankName") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "bankNumber", label: a("Account number"), error: d.bankNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...x("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "bankHolder", label: a("Account holder"), error: d.bankHolder, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...x("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: d.bankInstructions, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, ...x("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "proofEmail", label: a("Mail for each payment that waits to (optional)"), help: a("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: d.proofEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...x("proofEmail") }) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5", children: [
            /* @__PURE__ */ e.jsx(
              U,
              {
                id: "midtrans",
                label: "Midtrans",
                help: a("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),
                checked: m.midtrans,
                onChange: (g) => h.setData("midtrans", g)
              }
            ),
            /* @__PURE__ */ e.jsx(B, { message: d.midtrans }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: r.hasKey ? r.sandbox ? a("The key is on the server, and Midtrans is set to its sandbox.") : a("The key is on the server, and Midtrans is set to production.") : a("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.") }),
            r.hasKey && r.problem && /* @__PURE__ */ e.jsx(T, { children: r.problem }),
            r.hasKey && r.sandbox && m.midtrans && /* @__PURE__ */ e.jsx(T, { children: a("The sandbox is for trying out: customers get a plan without paying real money.") }),
            n.midtrans && !m.midtrans && /* @__PURE__ */ e.jsx(T, { children: a("Who has a page of Midtrans open can still pay on it, and that counts.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(N, { id: "sellerName", label: a("Name"), error: d.sellerName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...x("sellerName") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "sellerTaxNumber", label: a("Tax number"), error: d.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, ...x("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "sellerAddress", label: a("Address"), error: d.sellerAddress, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 3, maxLength: 500, ...x("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: d.sellerEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...x("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(N, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: d.taxRate, children: /* @__PURE__ */ e.jsx(t.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...x("taxRate") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: m.taxIncluded ? "included" : "added", onValueChange: (g) => h.setData("taxIncluded", g === "included"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "taxIncluded", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "added", children: a("Is without tax: it is added") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "included", children: a("Has the tax in it") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoice number") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("The counter goes on when you change the format.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs(N, { id: "numberFormat", label: a("Format"), error: d.numberFormat ?? p?.problem, children: [
            /* @__PURE__ */ e.jsx(t.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...x("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: p?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([g, b]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: g }),
            /* @__PURE__ */ e.jsx("dd", { children: b })
          ] }, g)) }),
          /* @__PURE__ */ e.jsx(N, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: d.numberDigits, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...x("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(N, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: m.numberYearly ? "yearly" : "never", onValueChange: (g) => h.setData("numberYearly", g === "yearly"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (g) => h.setData("reason", g), error: d.reason }),
        /* @__PURE__ */ e.jsx(B, { message: d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: h.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function O({ list: s, columns: n, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Table, { children: [
      /* @__PURE__ */ e.jsx(t.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(t.TableRow, { children: n.map((i) => /* @__PURE__ */ e.jsx(t.TableHead, { className: `saas:first:pl-6 saas:last:pr-6 ${i.number ? "saas:text-right" : ""}`, children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(t.TableBody, { className: "saas:max-lg:block", children: [
        s.rows.map((i) => /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((l, o) => {
          const c = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(t.TableCell, { className: c ? `${l.number ? "saas:text-right saas:tabular-nums" : ""} saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal` : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            c && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: l.cell(i) })
          ] }, l.label);
        }) }, i.id)),
        s.rows.length === 0 && /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(t.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: r }) })
      ] })
    ] }),
    s.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: s.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: s.page, pages: s.pages }) }),
        /* @__PURE__ */ e.jsx(Ce, { href: s.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx($a, {}) }),
        /* @__PURE__ */ e.jsx(Ce, { href: s.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(Le, {}) })
      ] })
    ] })
  ] });
}
function Ce({ href: s, label: n, children: r }) {
  return s === null ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: r }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: s, preserveScroll: !0, "aria-label": n, children: r }) });
}
function Va({ query: s, holds: n, entities: r, customers: i }) {
  t.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (o) => {
    const c = { ...s, ...o };
    y.router.get(C("saas/customers"), { ...c.search && { search: c.search }, ...c.show && { show: c.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (o) => l({ search: o }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.show ?? "all", onValueChange: (o) => l({ show: o === "own" || o === "held" ? o : null }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": a("Who to show"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("With limits set by staff") }),
          (n || s.show === "held") && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "held", children: a("Paid plan is over, but stays") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: i, empty: s.search || s.show ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/customers/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }),
          o.email !== o.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: o.email })
        ] })
      },
      { label: a("Plan"), cell: (o) => o.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (o) => o.workspaces },
      ...r.map((o) => ({ label: o.label, cell: (c) => q(c.usage[o.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (o) => o.own ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: o.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
function je({ customer: s, link: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/customers/${s.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: s.name }) : s.name,
    s.on && ` (${a("on the invoice: :name", { name: s.on })})`
  ] });
}
function ae({ state: s }) {
  switch (s) {
    case "paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("Paid") });
    case "void":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Void") });
    case "overdue":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "destructive", children: a("Overdue") });
    case "review":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("In review") });
    default:
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Unpaid") });
  }
}
function ge({ method: s, status: n }) {
  switch (s === "midtrans" ? `online ${n}` : n) {
    case "online paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("Paid") });
    case "online failed":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Not paid") });
    case "online pending":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("Not paid yet") });
    case "paid":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("Approved") });
    case "online review":
    case "review":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("To review") });
    case "online refunded":
    case "refunded":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Refunded") });
    case "failed":
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Rejected or replaced") });
    default:
      return /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("No proof yet") });
  }
}
const na = (s) => s === "midtrans" ? "Midtrans" : a("Bank transfer");
function Ga({ list: s, link: n }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: s.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      n ? /* @__PURE__ */ e.jsx(y.Link, { href: n(r.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: P(r.amount, r.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: P(r.amount, r.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        S(r.day),
        " · ",
        na(r.method)
      ] }),
      r.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a("Refunded: :amount", { amount: P(r.refunded, r.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(ge, { method: r.method, status: r.status })
  ] }, r.id)) });
}
function ve({ facts: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: s.map(([n, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, n)) });
}
const se = ({ plan: s, interval: n }) => `${s}, ${ye(n)}`, ye = (s) => a(s === "year" ? "1 year" : "1 month");
function ra({ invoice: s }) {
  const { lines: n, currency: r, percent: i, taxIncluded: l, start: o, end: c } = s, f = (m, d, j = "") => /* @__PURE__ */ e.jsxs("div", { className: `saas:flex saas:justify-between saas:gap-4 ${j}`, children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: m }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:shrink-0 saas:tabular-nums", children: P(d, r) })
  ] }), h = (m) => /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-[13px] saas:font-normal saas:text-muted-foreground", children: m });
  return /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: [
    n.map((m, d) => /* @__PURE__ */ e.jsx(k.Fragment, { children: m.interval === "credit" ? f(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      a("Credit for unused days"),
      h(a("From invoice :number", { number: m.name }))
    ] }), m.amount) : f(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: m.name }),
      h(ye(m.interval)),
      o && c && h(`${S(o)} – ${S(c)}`)
    ] }), m.amount) }, d)),
    i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      f(a(l ? "Subtotal before tax" : "Subtotal"), s.subtotal, "saas:border-t saas:border-border saas:pt-3 saas:text-muted-foreground"),
      f(l ? a("Tax :percent (included)", { percent: i }) : a("Tax :percent", { percent: i }), s.tax, "saas:text-muted-foreground")
    ] }),
    f(a("Total"), s.total, "saas:border-t saas:border-border saas:pt-3 saas:font-semibold")
  ] });
}
function oe({ href: s, number: n, small: r = !1 }) {
  return /* @__PURE__ */ e.jsx(t.Button, { variant: r ? "ghost" : "outline", size: r ? "icon" : "default", className: r ? "saas:size-8" : void 0, asChild: !0, children: /* @__PURE__ */ e.jsxs("a", { href: s, target: "_blank", rel: "noopener", children: [
    /* @__PURE__ */ e.jsx(Wa, { "aria-hidden": "true" }),
    /* @__PURE__ */ e.jsx("span", { className: r ? "saas:sr-only" : void 0, children: a("Print or PDF") }),
    " ",
    /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: n })
  ] }) });
}
function ia(s) {
  return [
    { label: a("Description"), cell: (n) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      n.plan,
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: ye(n.interval) })
    ] }) },
    { label: a("Invoice date"), cell: (n) => S(n.issued) },
    { label: a("Due date"), cell: (n) => /* @__PURE__ */ e.jsx("span", { className: n.state === "overdue" ? "saas:font-medium saas:text-destructive" : n.state === "open" ? "" : "saas:text-muted-foreground", children: S(n.due) }) },
    { label: a("Status"), cell: (n) => /* @__PURE__ */ e.jsx(ae, { state: n.state }) },
    { label: a("Total"), number: !0, cell: (n) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: P(n.total, n.currency) }) },
    { label: a("Print or PDF"), action: !0, cell: (n) => /* @__PURE__ */ e.jsx(oe, { small: !0, href: s(n), number: n.number }) }
  ];
}
const be = (s) => a(s === "year" ? "By the year" : "By the month");
function te(s) {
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
function _({ label: s, value: n, action: r, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: s }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: n }),
      i && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    r
  ] });
}
function Z({ shown: s, name: n, label: r = a("Change"), onClick: i }) {
  return s ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", "aria-label": n, onClick: i, children: r }) : null;
}
function ne({ own: s, said: n }) {
  const r = { said: n, until: s.until ? S(s.until) : "", by: s.by ?? a("the system"), on: s.on ? S(s.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: s.until ? a("Set to :said until :until, by :by on :on.", r) : a("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: s.reason }) })
  ] });
}
function Ka({ plan: s, off: n, products: r, grace: i, may: l, self: o, onChange: c, onGrace: f }) {
  const h = (p) => l[p] && !o && !n, m = me(s), d = l.plan && !r.some((p) => p.active), j = te(s?.status ?? "");
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Plan") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      n && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: a("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        _,
        {
          label: a("Plan"),
          value: s ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              be(s.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(Z, { shown: h("plan") && !d, name: la(s), label: me(s) ? void 0 : a("Give a plan"), onClick: () => c("plan") }),
          children: d ? a("There is no plan to give yet. Make one on the Plans page.") : !m && a("They have what everyone has.")
        }
      ),
      s && /* @__PURE__ */ e.jsx(_, { label: a("Status"), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: j.variant, children: j.label }), action: /* @__PURE__ */ e.jsx(Z, { shown: h("status"), name: ee(a("Status")), onClick: () => c("status") }), children: s.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      s && m && /* @__PURE__ */ e.jsxs(
        _,
        {
          label: s.status === "grace" ? a("End of grace") : a("End date"),
          value: xe(s) === null ? a("No end date") : S(xe(s) ?? ""),
          action: /* @__PURE__ */ e.jsx(Z, { shown: h("dates"), name: ee(a("End date")), onClick: () => c("dates") }),
          children: [
            s.status === "grace" && s.end && `${a("The period ended on :day.", { day: S(s.end) })} `,
            s.cancelled && `${a("Cancelled by the customer.")} `,
            Xa(s)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(_, { label: a("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(Z, { shown: l.grace && !o, name: ee(a("Days of grace")), onClick: f }), children: i.own ? /* @__PURE__ */ e.jsx(ne, { own: i.own, said: String(i.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const ee = (s) => a("Change :name", { name: s }), me = (s) => s !== null && s.status !== "ended", la = (s) => me(s) ? ee(a("Plan")) : a("Give a plan");
function Xa({ then: s, chosen: n }) {
  switch (s) {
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
const xe = (s) => s?.status === "grace" ? s.graceEnd : s?.end ?? null;
function qa({ what: s, customer: n, plan: r, version: i, products: l, suggested: o, labels: c, amounts: f, onClose: h }) {
  const m = l.filter((v) => v.active), d = m.find((v) => v.id === r?.next) ?? m[0], j = C(`saas/customers/${n.id}/plan/${s}`), p = y.useForm({
    product: d?.id ?? 0,
    interval: d?.intervals.find((v) => v === r?.interval) ?? d?.intervals[0] ?? "",
    forever: !1,
    to: r?.status === "active" ? "ended" : "active",
    until: s === "dates" && xe(r) || o,
    reason: ""
  }), { data: u } = p, x = p.errors, g = s === "plan" ? { product: u.product, interval: u.interval, forever: u.forever } : s === "status" ? { to: u.to } : { until: u.until }, b = J(`${j}/impact`, g, p.errors), w = m.find((v) => v.id === u.product), D = l.find((v) => v.id === r?.next), I = s === "plan" ? a("Plan") : s === "status" ? a("Status") : r?.status === "grace" ? a("End of grace") : a("End date"), H = (v) => {
    const E = m.find((L) => L.id === v)?.intervals ?? [];
    p.setData((L) => ({ ...L, product: v, interval: E.includes(L.interval) ? L.interval : E[0] ?? "" }));
  }, $ = (v) => {
    v.preventDefault(), p.transform(({ reason: E }) => ({ ...g, version: i, reason: E, confirmed: b })), p.post(j, { preserveScroll: !0, onSuccess: h });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (v) => v || h(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s === "plan" ? la(r) : ee(I) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: r ? a("For :customer. Now: :state.", { customer: n.name, state: `${r.name} (${te(r.status).label})` }) : a("For :customer, who has no plan now.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: $, className: "saas:grid saas:gap-4", children: [
      s === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(N, { id: "product", label: a("Plan"), error: x.product, help: w && a("Includes: :things. The rest is the same as for everyone.", { things: ue(w.includes) }), children: /* @__PURE__ */ e.jsx(X, { id: "product", value: String(u.product), onChange: (v) => H(Number(v)), options: m.map((v) => [String(v.id), v.name]) }) }),
        /* @__PURE__ */ e.jsxs(N, { id: "interval", label: a("Period"), error: x.interval, help: u.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !u.forever && /* @__PURE__ */ e.jsx(X, { id: "interval", value: u.interval, onChange: (v) => p.setData("interval", v), options: (w?.intervals ?? []).map((v) => [v, be(v)]) }),
          /* @__PURE__ */ e.jsx(Ne, { checked: u.forever, onChange: (v) => p.setData("forever", v) })
        ] })
      ] }),
      s === "status" && /* @__PURE__ */ e.jsx(
        N,
        {
          id: "to",
          label: a("Set to"),
          error: x.to,
          help: u.to === "ended" ? a("They have what everyone has from now on.") : D && a("A new period begins, with what :plan includes now: :things.", { plan: D.name, things: ue(D.includes) }),
          children: /* @__PURE__ */ e.jsx(X, { id: "to", value: u.to, onChange: (v) => p.setData("to", v), options: [
            ...r?.status === "active" ? [] : [["active", te("active").label]],
            ...r?.status === "ended" ? [] : [["ended", te("ended").label]]
          ] })
        }
      ),
      s === "dates" && /* @__PURE__ */ e.jsxs(N, { id: "until", label: a("Last day"), error: x.until, children: [
        u.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: u.until, invalid: x.until !== void 0, onChange: (v) => p.setData("until", v ?? o) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(Ne, { checked: u.until === null, onChange: (v) => p.setData("until", v ? null : r.end ?? o) })
      ] }),
      /* @__PURE__ */ e.jsx(fe, { impact: b, labels: c, amounts: f }),
      /* @__PURE__ */ e.jsx(Y, { value: u.reason, onChange: (v) => p.setData("reason", v), error: x.reason }),
      /* @__PURE__ */ e.jsx(B, { message: x.confirmed ?? (s === "status" ? void 0 : x.to) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: h, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: p.processing || b === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function X({ id: s, value: n, options: r, empty: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(t.Select, { value: n, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: s, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, { placeholder: i }) }),
    /* @__PURE__ */ e.jsx(t.SelectContent, { children: r.map(([o, c]) => /* @__PURE__ */ e.jsx(t.SelectItem, { value: o, children: c }, o)) })
  ] });
}
function Ne({ checked: s, onChange: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: s, onCheckedChange: n }),
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Ja({ mayMake: s, ...n }) {
  const { invoices: r, customer: i, plan: l } = n, [o, c] = k.useState(!1), f = n.products.filter((h) => (h.active || h.id === l?.next && l.status !== "ended") && h.prices.some((m) => m !== null && m > 0));
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoices") }) }),
    r && /* @__PURE__ */ e.jsx(t.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: r.map((h) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/invoices/${h.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: h.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          se(h),
          " · ",
          P(h.total, h.currency),
          " · ",
          S(h.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ae, { state: h.state })
    ] }, h.id)) }) }),
    (s && f.length > 0 || (r?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      s && f.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => c(!0), children: a("Make an invoice") }),
      r && r.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: `${C("saas/invoices")}?search=${encodeURIComponent(i.email)}`, children: a("See all of them") }) })
    ] }),
    o && /* @__PURE__ */ e.jsx(Qa, { ...n, sold: f, onClose: () => c(!1) })
  ] });
}
function Qa({ customer: s, plan: n, version: r, sold: i, onClose: l }) {
  const o = i.find((g) => g.id === n?.next) ?? i[0], c = (g) => g?.intervals.filter((b, w) => (g.prices[w] ?? 0) > 0) ?? [], f = (g, b) => ({ product: g?.id ?? 0, interval: c(g).find((w) => w === b) ?? c(g)[0] ?? "" }), h = y.useForm({ ...f(o, n?.nextInterval), reason: "" }), { data: m } = h, d = h.errors, j = i.find((g) => g.id === m.product), p = j?.prices[j.intervals.indexOf(m.interval)] ?? 0, u = n !== null && n.status !== "ended" && n.end !== null && n.next === m.product && n.nextInterval === m.interval, x = (g) => {
    g.preventDefault(), h.transform((b) => ({ ...b, version: r })), h.post(C(`saas/customers/${s.id}/invoices`), { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (g) => g || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Make an invoice") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.", { customer: s.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: x, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "product", label: a("Plan"), error: d.product, children: /* @__PURE__ */ e.jsx(
        X,
        {
          id: "product",
          value: String(m.product),
          options: i.map((g) => [String(g.id), g.name]),
          onChange: (g) => h.setData((b) => ({ ...b, ...f(i.find((w) => w.id === Number(g)), b.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        N,
        {
          id: "interval",
          label: a("Period"),
          error: d.interval,
          help: a(u ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(X, { id: "interval", value: m.interval, onChange: (g) => h.setData("interval", g), options: c(j).map((g) => [g, be(g)]) })
        }
      ),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("Price: :price. Tax is counted as in Settings → Billing.", { price: P(p, j?.currency ?? "IDR") }) }),
      /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (g) => h.setData("reason", g), error: d.reason ?? d.to }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: h.processing, children: a("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function Za({ customer: s, plan: n, version: r, products: i, grace: l, limits: o, features: c, invoices: f, suggested: h, workspaces: m, may: d, self: j, plansOff: p }) {
  t.useBreadcrumbs([{ label: a("Customers"), href: C("saas/customers") }, { label: s.name }]);
  const [u, x] = k.useState(null), [g, b] = k.useState(null), w = Object.fromEntries(o.map((v) => [v.key, v.label])), D = (v) => /* @__PURE__ */ e.jsx(Z, { shown: d.override && !j, name: a("Change :name", { name: v.label }), onClick: () => x(v) }), I = o.filter(({ monthly: v }) => v), H = I.map(({ key: v }) => v), $ = { key: "grace_days", label: a("Days of grace"), ...l };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        description: s.email === s.name ? void 0 : s.email,
        back: { href: C("saas/customers"), label: a("Back to customers") },
        menu: d.log ? [{ label: a("What staff changed"), href: C(`activity?type=customer&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(qe, {}) }] : void 0
      }
    ),
    j && (d.override || d.plan || d.dates || d.status || d.grace) && /* @__PURE__ */ e.jsx(T, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Ka, { plan: n, off: p, products: i, grace: l, may: d, self: j, onChange: b, onGrace: () => x($) }),
    (f !== null || d.invoice) && /* @__PURE__ */ e.jsx(Ja, { invoices: f, customer: s, plan: n, version: r, products: i, mayMake: d.invoice && !j }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: o.filter(({ monthly: v }) => !v).map((v) => /* @__PURE__ */ e.jsx(
        _,
        {
          label: v.label,
          action: D(v),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: z(v.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: q(v) })
            ] })
          ] }),
          children: v.own ? /* @__PURE__ */ e.jsx(ne, { own: v.own, said: z(v.own.value) }) : ce(v.plan)
        },
        v.key
      )) })
    ] }),
    I.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Per month") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much they may use in a calendar month, in all the workspaces they own. Nothing goes out of use when it is used up.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: I.map((v) => /* @__PURE__ */ e.jsx(
        _,
        {
          label: v.label,
          action: D(v),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: z(v.limit, !0) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Used this month: :count", { count: v.total })
            ] })
          ] }),
          children: v.own ? /* @__PURE__ */ e.jsx(ne, { own: v.own, said: z(v.own.value, !0) }) : ce(v.plan)
        },
        v.key
      )) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: c.map((v) => /* @__PURE__ */ e.jsxs(_, { label: v.label, action: D(v), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: v.on ? "success" : "secondary", children: G(v.on) }), children: [
        v.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        v.own ? /* @__PURE__ */ e.jsx(ne, { own: v.own, said: G(v.own.value === 1) }) : !v.off && ce(v.plan)
      ] }, v.key)) })
    ] }),
    m && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(O, { list: m, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (v) => /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/workspaces/${v.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: v.name }) },
        { label: a("Their role"), cell: (v) => R(v.role) },
        { label: a("State"), cell: (v) => /* @__PURE__ */ e.jsx(V, { ...v }) }
      ] })
    ] }),
    u && /* @__PURE__ */ e.jsx(es, { customer: s, item: u, suggested: h, labels: w, amounts: H, onClose: () => x(null) }, u.key),
    g && /* @__PURE__ */ e.jsx(qa, { what: g, customer: s, plan: n, version: r, products: i, suggested: h, labels: w, amounts: H, onClose: () => b(null) })
  ] });
}
const ce = (s) => s === null ? a("Same as everyone") : a("By their plan, :plan", { plan: s });
function es({ customer: s, item: n, suggested: r, labels: i, amounts: l, onClose: o }) {
  const c = "limit" in n ? n : null, f = "days" in n ? n : null, h = "on" in n ? n : null, m = c ? z(c.free, c.monthly) : f ? String(f.everyone) : G(h?.free === !0), d = "plan" in n ? n.plan : null, j = C(`saas/customers/${s.id}/limits`), p = y.useForm({
    key: n.key,
    to: h ? h.on ? "off" : "on" : "number",
    value: String(c?.limit ?? f?.days ?? ""),
    until: f ? null : r,
    reason: ""
  }), u = p.errors, x = { key: p.data.key, to: p.data.to, value: A(p.data.value), until: p.data.until }, g = J(`${j}/impact`, x, p.errors), b = (w) => {
    w.preventDefault(), p.transform((D) => ({ ...D, ...x, confirmed: g })), p.post(j, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (w) => w || o(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: c?.monthly ? a("For :customer. May have now: :limit. Used this month: :count.", { customer: s.name, limit: z(c.limit, !0), count: c.total }) : c ? a("For :customer. May have now: :limit. Has: :count.", { customer: s.name, limit: z(c.limit), count: q(c) }) : a("For :customer. Now: :state.", { customer: s.name, state: f ? f.days : G(h?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: b, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "to", label: a(c ? "May have" : "Set to"), help: f && a("It counts for grace that begins later. For grace that is running, change its end date."), error: u.to, children: /* @__PURE__ */ e.jsxs(t.Select, { value: p.data.to, onValueChange: (w) => p.setData("to", w), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          h ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
            c && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: d === null ? a("Same as everyone (:default)", { default: m }) : a("As in their plan, :plan (:default)", { plan: d, default: m }) })
        ] })
      ] }) }),
      p.data.to === "number" && /* @__PURE__ */ e.jsx(N, { id: "value", label: f ? a("How many days") : c?.monthly ? a("How many per month") : a("How many"), error: u.value, children: /* @__PURE__ */ e.jsx(
        t.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: p.data.value,
          "aria-invalid": u.value !== void 0,
          onChange: (w) => p.setData("value", w.target.value)
        }
      ) }),
      p.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        N,
        {
          id: "until",
          label: a("Last day"),
          error: u.until,
          help: p.data.until === null ? a("It stays until staff change it.") : d === null ? a("After that it is the same as everyone again: :default.", { default: m }) : a("After that their plan counts again, :plan: :default.", { plan: d, default: m }),
          children: [
            p.data.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: p.data.until, invalid: u.until !== void 0, onChange: (w) => p.setData("until", w ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: p.data.until === null, onCheckedChange: (w) => p.setData("until", w ? null : r) }),
              /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      c && /* @__PURE__ */ e.jsx(fe, { impact: g, labels: i, amounts: l }),
      /* @__PURE__ */ e.jsx(Y, { value: p.data.reason, onChange: (w) => p.setData("reason", w), error: u.reason }),
      /* @__PURE__ */ e.jsx(B, { message: u.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: p.processing || g === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function oa({ invoice: s }) {
  const { number: n, waits: r, refused: i } = s;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(r ? "We are looking at your payment" : "You have an invoice to pay") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: r ? a("You get an email about :number when we have checked it.", { number: n }) : a(":number: :total, by :day.", { number: n, total: P(s.total, s.currency), day: S(s.due) }) }),
      i && /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-destructive", children: [
        a("We could not accept the proof you sent."),
        " ",
        a("Open the invoice to send another proof.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: r ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: s.url, children: a(r || i ? "Open the invoice" : "Pay") }) }) })
  ] });
}
const re = () => a("Then you have what comes without a plan.");
function da({ plan: s, renews: n = !1 }) {
  if (s.status === "grace" && s.held) return a("Your period is over. You keep what you have while we look at your payment.");
  if (s.then === "held") return a("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: S(s.end ?? "") });
  if (s.over) return a("This period is over. What comes next starts within a few minutes.");
  if (s.then === "never") return a("It has no end date.");
  const r = S((s.status === "grace" ? s.graceEnd : s.end) ?? "");
  return s.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s.end && a("Your period ended on :day.", { day: S(s.end) }),
    " ",
    a("You keep what you have until :day.", { day: r }),
    " ",
    s.then === "next" ? a("Then you get :plan.", { plan: s.next?.name ?? "" }) : re()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: r }),
    " ",
    as(s, n)
  ] });
}
function as({ then: s, next: n, graceDays: r, paidUntil: i, cancelled: l }, o) {
  switch (s) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: S(i ?? "") })}${l ? ` ${re()}` : ""}`;
    case "next":
      return n?.free ? a("Then you get :plan.", { plan: n.name }) : o ? a("Then you get :plan. You get an invoice for it before that day.", { plan: n?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: n?.name ?? "" });
    case "grace":
      return o ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: r }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return re();
  }
}
function ca() {
  const s = y.useForm({ name: "" }), n = (r) => {
    r.preventDefault(), s.post(C("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(N, { id: "name", label: a("Name"), error: s.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: s.data.name, "aria-invalid": s.errors.name !== void 0, onChange: (r) => s.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: s.processing, children: a("Make workspace") }) })
  ] });
}
function ss({ name: s, workspaces: n, more: r, things: i, ending: l, invoice: o, waiting: c, creating: f }) {
  const h = i.every((d) => d.total === 0), m = /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    l && /* @__PURE__ */ e.jsx(T, { children: /* @__PURE__ */ e.jsx(da, { plan: l }) }),
    o && /* @__PURE__ */ e.jsx(oa, { invoice: o })
  ] });
  return n.length === 0 ? /* @__PURE__ */ e.jsx(ts, { name: s, creating: f, children: m }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Hello, :name", { name: s }) }),
    m,
    c && /* @__PURE__ */ e.jsxs(T, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(y.Link, { href: C("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((d) => /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: d.label }),
        h && d.create && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: q(d) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          d.list && d.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: d.list, children: a("Open") }) }),
          d.create && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(y.Link, { href: d.create, children: [
            /* @__PURE__ */ e.jsx(le, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, d.key)) }),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((d) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(y.Link, { href: C(`workspaces/${d.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: d.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: R(d.role) })
          ] }),
          !d.active && /* @__PURE__ */ e.jsx(V, { ...d }),
          /* @__PURE__ */ e.jsx(Le, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, d.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(y.Link, { href: C("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function ts({ name: s, creating: n, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Welcome, :name", { name: s }), description: n.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    r,
    n.may ? /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(ca, {}) })
    ] }) : /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("You are not in a workspace yet") }),
      /* @__PURE__ */ e.jsxs(t.CardDescription, { children: [
        n.why,
        " ",
        a("Ask someone who has one to invite you, with the email address of this account.")
      ] })
    ] }) }),
    n.may && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Were you invited to one? Then open the link in the email you got, and you are in.") })
  ] });
}
function ns({ query: s, invoices: n, may: r }) {
  t.useBreadcrumbs([{ label: a("Invoices") }]);
  const i = (l) => {
    const o = { ...s, ...l };
    y.router.get(C("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Invoices"), description: a("What customers have to pay, and what they paid. An invoice stays as it was issued.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.status ?? "all", onValueChange: (l) => i({ status: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-48", "aria-label": a("Status"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All invoices") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "open", children: a("Unpaid") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "paid", children: a("Paid") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "void", children: a("Void") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: n, empty: s.search || s.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/invoices/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:lg:min-w-40 saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(je, { customer: l.customer, link: r.customers }) })
        ] })
      },
      ...ia((l) => C(`saas/invoices/${l.id}/print`))
    ] }) })
  ] });
}
function W({ title: s, action: n, destructive: r = !1, ready: i = !0, back: l = a("Cancel"), more: o, onClose: c, send: f, children: h }) {
  const [m, d] = k.useState(!1), [j, p] = k.useState(), u = () => {
    d(!0), f({ preserveScroll: !0, onSuccess: c, onError: (x) => p(Object.values(x)[0]), onFinish: () => d(!1) });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (x) => x || c(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: h })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(B, { message: j }),
    /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: c, children: l }),
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: r ? "destructive" : "default", disabled: m || !i, onClick: u, children: n })
    ] })
  ] }) });
}
function rs({ invoice: s, customer: n, payments: r, may: i }) {
  t.useBreadcrumbs([{ label: a("Invoices"), href: C("saas/invoices") }, { label: s.number }]);
  const [l, o] = k.useState(!1), [c, f] = k.useState(""), h = C(`saas/invoices/${s.id}`), m = (d, j, p) => d ? [[j, p]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s.number, description: se(s), actions: /* @__PURE__ */ e.jsx(oe, { href: `${h}/print`, number: s.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-6", children: [
          /* @__PURE__ */ e.jsx(ve, { facts: [
            [a("Status"), /* @__PURE__ */ e.jsx(ae, { state: s.state })],
            [a("Customer"), /* @__PURE__ */ e.jsx(je, { customer: n, link: i.customers })],
            [a("Invoice date"), S(s.issued)],
            [a("Due date"), S(s.due)],
            ...m(s.paid, a("Paid on"), S(s.paid ?? "")),
            ...m(s.voided, a("Void since"), S(s.voided ?? "")),
            ...m(s.status === "paid" && !s.end, a("Period"), a("After the one they have")),
            ...m(s.credited, a("Credited to a later invoice"), P(s.credited, s.currency))
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:border-t saas:border-border saas:pt-6", children: /* @__PURE__ */ e.jsx(ra, { invoice: s }) })
        ] }),
        i.void && /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => o(!0), children: a("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Payments") }) }),
        /* @__PURE__ */ e.jsx(t.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No payments yet.") }) : /* @__PURE__ */ e.jsx(Ga, { list: r, link: i.payments ? (d) => C(`saas/payments/${d}`) : void 0 }) })
      ] })
    ] }),
    l && /* @__PURE__ */ e.jsxs(
      W,
      {
        title: a("Make :number void?", { number: s.number }),
        action: a("Make it void"),
        destructive: !0,
        onClose: () => o(!1),
        more: /* @__PURE__ */ e.jsx(Y, { value: c, onChange: f }),
        send: (d) => y.router.post(`${h}/void`, { reason: c }, d),
        children: [
          a("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          s.renews && a("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function is({ title: s, text: n, invitation: r }) {
  const [i, l] = k.useState(!1), [o, c] = k.useState(), f = () => {
    l(!0), y.router.post(r?.accept ?? "", {}, { onError: (h) => c(Object.values(h)[0]), onFinish: () => l(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: s }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r ? `${a(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : n })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(B, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(t.Button, { disabled: i, onClick: f, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: C(""), children: a("To the dashboard") }) }) })
      ] })
    ] })
  ] });
}
function ls({ url: s, invoices: n }) {
  return t.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: n, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (r) => /* @__PURE__ */ e.jsx(y.Link, { href: `${s}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...ia((r) => `${s}/${r.id}/print`)] }) })
  ] });
}
function os({ invoice: s, shorter: n, list: r, payment: i, history: l, takesProof: o, midtrans: c, maxKilobytes: f, ask: h, impersonating: m }) {
  t.useBreadcrumbs([{ label: a("Invoices"), href: r }, { label: s.number }]);
  const d = `${r}/${s.id}`, j = P(s.total, s.currency), p = l.reduce((I, H) => I + H.refunded, 0), u = s.state === "review", x = s.status === "open" && !u, g = x && i?.status === "failed", b = o ? i?.account : null, w = /* @__PURE__ */ e.jsx("a", { href: `mailto:${h}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: h });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s.number, description: se(s), actions: /* @__PURE__ */ e.jsx(oe, { href: `${d}/print`, number: s.number }) }),
    m && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
          /* @__PURE__ */ e.jsxs("dl", { className: "saas:flex saas:flex-wrap saas:items-start saas:gap-x-8 saas:gap-y-4 saas:text-sm", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "saas:mr-auto", children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a(x ? "Amount due" : "Total") }),
              /* @__PURE__ */ e.jsx("dd", { className: `saas:text-3xl saas:font-semibold saas:tracking-tight saas:tabular-nums ${s.status === "void" ? "saas:text-muted-foreground saas:line-through" : ""}`, children: j })
            ] }),
            x && /* @__PURE__ */ e.jsxs("div", { children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a("Due date") }),
              /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1 saas:font-medium", children: S(s.due) })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a("Status") }),
              /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1", children: /* @__PURE__ */ e.jsx(ae, { state: s.state }) })
            ] })
          ] }),
          g && /* @__PURE__ */ e.jsxs(T, { children: [
            /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
            i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message })
          ] }),
          /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: D() }),
          !g && i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message }),
          i?.hasProof && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", className: "saas:w-fit", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${d}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) })
        ] }),
        (c.offered || o) && /* @__PURE__ */ e.jsxs(t.CardContent, { className: `saas:grid saas:gap-6 saas:border-t saas:border-border saas:pt-6 ${c.offered && o ? "saas:lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] saas:lg:gap-8" : ""}`, children: [
          c.offered && /* @__PURE__ */ e.jsx(ds, { url: `${d}/midtrans`, total: j, state: c.state, disabled: m }),
          o && /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "transfer", className: c.offered ? "saas:grid saas:content-start saas:gap-6 saas:max-lg:border-t saas:max-lg:border-border saas:max-lg:pt-6 saas:lg:border-l saas:lg:border-border saas:lg:pl-8" : "saas:grid saas:gap-6 saas:lg:grid-cols-2 saas:lg:gap-8", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:content-start saas:gap-4", children: [
              /* @__PURE__ */ e.jsx(ha, { id: "transfer", title: a("Bank transfer"), children: a("Transfer exactly this amount, with the invoice number as the message.") }),
              b && /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-1 saas:text-sm", children: [
                /* @__PURE__ */ e.jsx(Q, { label: a("Bank"), children: b.bank }),
                /* @__PURE__ */ e.jsx(Q, { label: a("Account number"), copy: b.number, children: b.number }),
                /* @__PURE__ */ e.jsx(Q, { label: a("Account holder"), children: b.holder }),
                /* @__PURE__ */ e.jsx(Q, { label: a("Amount"), copy: String(s.total), children: j }),
                /* @__PURE__ */ e.jsx(Q, { label: a("Transfer message"), copy: s.number, children: s.number })
              ] }),
              b?.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: b.instructions })
            ] }),
            !m && /* @__PURE__ */ e.jsx(cs, { url: `${d}/proof`, maxKilobytes: f })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Details") }) }),
          /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
            /* @__PURE__ */ e.jsx(ra, { invoice: s }),
            n > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: n }) }),
            x && s.credit > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("If you pay later than the invoice date, the new period is shorter by the days of your current plan that you used until then.") })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("History") }) }),
          /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(hs, { invoice: s, history: l }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      w
    ] })
  ] });
  function D() {
    switch (!0) {
      case (s.status === "paid" && p > 0):
        return a("We received your payment, and refunded :amount.", { amount: P(p, s.currency) });
      case (s.status === "paid" && !s.end):
        return a("We received your payment. Your next period of :plan starts when the current one ends.", { plan: s.plan });
      case s.status === "paid":
        return a("We received your payment. You have :plan until :day.", { plan: s.plan, day: S(s.end ?? "") });
      case (u && i?.status === "review" && c.state !== "review"):
        return a("We received your proof on :day. We check whether the money is there, and send you an email.", { day: S(i?.day ?? "") });
      case u:
        return a("We are checking your payment through Midtrans. You need not do anything, and please do not pay again.");
      case s.status === "void":
        return a("This invoice is no longer valid. Do not pay it.");
      case (c.offered && o):
        return a("Choose one way to pay: online, and your plan starts by itself, or by bank transfer, and it starts when we have checked your proof.");
      case c.offered:
        return a("Pay online, and your plan starts by itself, mostly within a few minutes.");
      case o:
        return a("Transfer the amount, then send us the proof. Your plan starts when we have checked it.");
      default:
        return a("You can't send another proof here. Contact us about this invoice.");
    }
  }
}
function ha({ id: s, title: n, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
    /* @__PURE__ */ e.jsx("h2", { id: s, className: "saas:text-[15px] saas:font-semibold", children: n }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r })
  ] });
}
function ds({ url: s, total: n, state: r, disabled: i }) {
  const l = y.useForm({});
  return /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "online", className: "saas:grid saas:content-start saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(ha, { id: "online", title: a("Pay online"), children: a("With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.") }),
    r === "chosen" && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.") }),
    l.errors.midtrans && /* @__PURE__ */ e.jsx(T, { children: l.errors.midtrans }),
    /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:w-full saas:whitespace-normal saas:sm:w-fit", disabled: i || l.processing, onClick: () => l.post(s, { preserveScroll: !0 }), children: r === null ? a("Pay :amount", { amount: n }) : a("Open the payment page again") })
  ] });
}
const ke = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
function cs({ url: s, maxKilobytes: n }) {
  const r = y.useForm({ proof: null }), i = r.data.proof, [l, o] = k.useState(null), [c, f] = k.useState(!1), h = (u) => Math.max(0.1, Math.round(u / 104857.6) / 10), m = h(n * 1024), d = i === null ? void 0 : i.type !== "" && !ke.includes(i.type) ? a("Choose a JPG, PNG, WebP or PDF.") : i.size > n * 1024 ? a("This file is too large. It can have :size MB at most.", { size: m }) : void 0;
  k.useEffect(() => {
    const u = i?.type.startsWith("image/") ? URL.createObjectURL(i) : null;
    return o(u), () => {
      u && URL.revokeObjectURL(u);
    };
  }, [i]);
  const j = (u) => {
    !u || r.processing || (r.clearErrors(), r.setData("proof", u));
  }, p = (u, x) => {
    u.preventDefault(), f(x);
  };
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:grid saas:content-start saas:gap-3", onSubmit: (u) => {
    u.preventDefault(), r.post(s, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "proof", children: a("Proof of transfer") }),
    /* @__PURE__ */ e.jsxs(
      "label",
      {
        onDragOver: (u) => p(u, !0),
        onDragLeave: (u) => p(u, !1),
        onDrop: (u) => {
          p(u, !1), j(u.dataTransfer.files[0]);
        },
        className: `saas:flex saas:min-h-24 saas:cursor-pointer saas:items-center saas:gap-4 saas:rounded-md saas:border saas:border-dashed saas:p-4 saas:text-sm saas:hover:bg-muted/50 saas:has-focus-visible:outline-2 saas:has-focus-visible:outline-offset-2 saas:has-focus-visible:outline-foreground ${c ? "saas:border-foreground saas:bg-muted" : "saas:border-muted-foreground/50"}`,
        children: [
          /* @__PURE__ */ e.jsx("input", { id: "proof", type: "file", accept: ke.join(","), "aria-describedby": "proof-help", className: "saas:sr-only", onChange: (u) => j(u.target.files?.[0]) }),
          l ? /* @__PURE__ */ e.jsx("img", { src: l, alt: "", className: "saas:size-16 saas:shrink-0 saas:rounded-sm saas:object-cover" }) : i ? /* @__PURE__ */ e.jsx(Ha, { "aria-hidden": "true", className: "saas:size-8 saas:shrink-0 saas:text-muted-foreground" }) : /* @__PURE__ */ e.jsx(Oa, { "aria-hidden": "true", className: "saas:size-5 saas:shrink-0 saas:text-muted-foreground" }),
          /* @__PURE__ */ e.jsxs("span", { className: "saas:grid saas:min-w-0 saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: i ? i.name : a("Choose a file, or drop it here") }),
            /* @__PURE__ */ e.jsx("span", { id: "proof-help", className: "saas:text-muted-foreground", children: i ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              a(":size MB", { size: h(i.size) }),
              " · ",
              /* @__PURE__ */ e.jsx("span", { className: "saas:underline saas:underline-offset-4", children: a("Choose another file") })
            ] }) : a("JPG, PNG, WebP or PDF, :size MB at most.", { size: m }) })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ e.jsx(B, { message: d ?? r.errors.proof }),
    /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: i ? "default" : "outline", className: "saas:w-full saas:sm:w-fit", disabled: r.processing || i === null || d !== void 0, children: a("Send the proof") })
  ] });
}
function Q({ label: s, copy: n, children: r }) {
  const [i, l] = k.useState(!1), o = async (c) => {
    await navigator.clipboard?.writeText(c), l(!0), window.setTimeout(() => l(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-h-8 saas:grid-cols-[7.5rem_minmax(0,1fr)_2rem] saas:items-center saas:gap-x-2", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums saas:[overflow-wrap:anywhere]", children: r }),
    n !== void 0 && /* @__PURE__ */ e.jsx("dd", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": i ? a("Copied") : a("Copy :text", { text: r }), onClick: () => o(n), children: i ? /* @__PURE__ */ e.jsx(Ia, {}) : /* @__PURE__ */ e.jsx(Pa, {}) }) })
  ] });
}
function hs({ invoice: s, history: n }) {
  const r = ({ method: l, status: o }) => {
    const c = l === "midtrans";
    switch (o) {
      case "paid":
        return a(c ? "Paid online" : "Paid by bank transfer");
      case "review":
        return a(c ? "Payment in review" : "Proof sent, in review");
      case "refunded":
        return a("Payment refunded");
      default:
        return a(c ? "Payment not accepted" : "Proof not accepted");
    }
  }, i = [
    { what: a("Invoice issued"), when: s.issued },
    ...[...n].reverse().map((l) => ({ what: r(l), when: l.day, more: l.refunded > 0 ? a("Refunded: :amount", { amount: P(l.refunded, l.currency) }) : void 0 })),
    ...s.status === "void" ? [{ what: a("No longer valid") }] : []
  ];
  return /* @__PURE__ */ e.jsx("ol", { className: "saas:ml-1 saas:text-sm", children: i.map(({ what: l, when: o, more: c }, f) => /* @__PURE__ */ e.jsxs("li", { className: "saas:relative saas:border-l saas:border-border saas:pb-5 saas:pl-5 saas:last:border-transparent saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", className: `saas:absolute saas:top-1.5 saas:-left-1 saas:size-2 saas:rounded-full ${f === i.length - 1 ? "saas:bg-foreground" : "saas:bg-muted-foreground"}` }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:font-medium", children: l }),
    o && /* @__PURE__ */ e.jsx("p", { className: "saas:text-muted-foreground", children: S(o) }),
    c && /* @__PURE__ */ e.jsx("p", { children: c })
  ] }, f)) });
}
function us({ workspaces: s, creating: n }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [r, i] = k.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: a("Workspaces"),
        description: n.why ?? a("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(t.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(le, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: s, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(y.Link, { href: C(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Your role"), cell: (l) => R(l.role) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(V, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(t.Dialog, { open: r, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(ca, {})
    ] }) })
  ] });
}
function ms({ url: s, workspace: n, owner: r, people: i, invitations: l, may: o }) {
  const [c, f] = k.useState(null), h = () => f(null), m = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, d = { ...i, rows: i.page === 1 ? [{ id: 0, ...r, ...m }, ...i.rows] : i.rows, total: i.total + 1 }, j = (u) => [
    ...u.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...u.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...u.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && u.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...u.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], p = d.rows.some((u) => j(u).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(t.Button, { size: "sm", onClick: () => f({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(La, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(O, { list: d, empty: null, columns: [
        { label: a("Person"), cell: (u) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(xs, { ...u }),
          u.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: u.by }) })
        ] }) },
        { label: a("Role"), cell: (u) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          R(u.role),
          u.offered && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...p ? [{
          label: a("Actions"),
          action: !0,
          cell: (u) => j(u).length > 0 && /* @__PURE__ */ e.jsx(Te, { of: u.name, items: j(u).map(({ label: x, what: g }) => ({ label: x, destructive: g === "remove", onSelect: () => f({ what: g, who: u }) })) })
        }] : []
      ] })
    ] }),
    l !== null && l.total > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(O, { list: l, empty: null, columns: [
        { label: a("Email address"), cell: (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.email }) },
        { label: a("Role"), cell: (u) => R(u.role) },
        { label: a("Invited by"), cell: (u) => u.by },
        { label: a("Works until"), cell: (u) => u.expired ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Expired") }) : S(u.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (u) => u.remove && /* @__PURE__ */ e.jsx(Te, { of: u.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => f({ what: "invite", email: u.email, role: u.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => f({ what: "revoke", invitation: u }) }
          ] })
        }
      ] })
    ] }),
    c?.what === "invite" && /* @__PURE__ */ e.jsx(ps, { url: s, admin: o.inviteAdmin, email: c.email ?? "", role: c.role ?? "member", onClose: h }),
    c?.what === "revoke" && /* @__PURE__ */ e.jsx(W, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: h, send: (u) => y.router.delete(`${s}/people/${c.invitation.id}`, u), children: a("The link that :email got stops working.", { email: c.invitation.email }) }),
    c?.what === "remove" && /* @__PURE__ */ e.jsxs(W, { title: a("Remove :name?", { name: c.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: h, send: (u) => y.router.delete(`${s}/people/${c.who.id}`, u), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: n }),
      Se(c.who.invited)
    ] }),
    c?.what === "promote" && /* @__PURE__ */ e.jsx(W, { title: a("Make :name a workspace admin?", { name: c.who.name }), action: a("Make workspace admin"), onClose: h, send: (u) => y.router.put(`${s}/people/${c.who.id}`, { role: "admin" }, u), children: a("They can then add and delete things, and invite and remove members.") }),
    c?.what === "demote" && /* @__PURE__ */ e.jsxs(W, { title: a("Make :name a member?", { name: c.who.name }), action: a("Make member"), onClose: h, send: (u) => y.router.put(`${s}/people/${c.who.id}`, { role: "member" }, u), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      Se(c.who.invited)
    ] }),
    c?.what === "offer" && /* @__PURE__ */ e.jsx(W, { title: a("Offer :workspace to :name?", { workspace: n, name: c.who.name }), action: a("Send the offer"), onClose: h, send: (u) => y.router.post(`${s}/offer`, { member: c.who.id }, u), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    c?.what === "withdraw" && /* @__PURE__ */ e.jsx(W, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: h, send: (u) => y.router.delete(`${s}/offer`, u), children: a("You stay the owner. :name can no longer take the workspace over.", { name: c.who.name }) })
  ] });
}
const Se = (s) => s.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: s.join(", ") })}`;
function Te({ of: s, items: n }) {
  return /* @__PURE__ */ e.jsxs(t.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(t.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: s }), children: /* @__PURE__ */ e.jsx(Ba, {}) }) }),
    /* @__PURE__ */ e.jsx(t.DropdownMenuContent, { align: "end", children: n.map(({ label: r, destructive: i, onSelect: l }) => /* @__PURE__ */ e.jsx(t.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: l, children: r }, r)) })
  ] });
}
function xs({ name: s, email: n, you: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s }),
    r && /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
      " (",
      a("you"),
      ")"
    ] }),
    n && n !== s && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: n })
  ] });
}
function ps({ url: s, admin: n, onClose: r, ...i }) {
  const l = y.useForm({ email: i.email, role: i.role }), o = (c) => {
    c.preventDefault(), l.post(`${s}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (c) => c || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "email", label: a("Email address"), error: l.errors.email, children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: l.data.email, "aria-invalid": l.errors.email !== void 0, onChange: (c) => l.setData("email", c.target.value) }) }),
      n && /* @__PURE__ */ e.jsx(N, { id: "role", label: a("Role"), error: l.errors.role, help: l.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: l.data.role, onValueChange: (c) => l.setData("role", c), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "member", children: R("member") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "admin", children: R("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function fs({ workspace: s, role: n, owner: r, people: i, invitations: l, invited: o, offer: c, things: f, may: h }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: C("workspaces") }, { label: s.name }]);
  const [m, d] = k.useState(null), [j, p] = k.useState(), u = C(`workspaces/${s.id}`), x = () => d(null), g = { preserveScroll: !0, onError: (b) => p(Object.values(b)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: C("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: R(n) }),
        menu: [
          ...h.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(Ma, {}), onSelect: () => d("rename") }] : [],
          ...h.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(Ge, {}), onSelect: () => d("off") }] : [],
          ...h.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(Fa, {}), onSelect: () => d("leave") }] : [],
          ...h.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(Qe, {}), destructive: !0, onSelect: () => d("delete") }] : []
        ],
        children: !s.active && /* @__PURE__ */ e.jsx(V, { ...s })
      }
    ),
    s.why && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        s.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      h.switchOn && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", className: "saas:mt-3", onClick: () => y.router.post(`${u}/switch`, { on: !0 }, g), children: a("Switch on") })
    ] }),
    c && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(":name offers you this workspace", { name: c.by }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: c.contents, day: S(c.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(t.Button, { onClick: () => d("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(B, { message: j }),
    f.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: f.map((b) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: b.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: b.total === 0 ? a("Nothing here yet.") : q(b) })
        ] }),
        b.list && b.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(y.Link, { href: b.list, children: a("Open") }) }),
        b.create && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(y.Link, { href: b.create, children: [
          /* @__PURE__ */ e.jsx(le, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, b.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(ms, { url: u, workspace: s.name, owner: r, people: i, invitations: l, may: h }),
    m === "rename" && /* @__PURE__ */ e.jsx(js, { name: s.name, url: u, onClose: x }),
    m === "off" && /* @__PURE__ */ e.jsx(W, { title: a("Switch :name off?", { name: s.name }), action: a("Switch off"), onClose: x, send: (b) => y.router.post(`${u}/switch`, { on: !1 }, b), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    m === "leave" && /* @__PURE__ */ e.jsxs(W, { title: a("Leave :name?", { name: s.name }), action: a("Leave"), destructive: !0, onClose: x, send: (b) => y.router.post(`${u}/leave`, {}, b), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    m === "take-over" && /* @__PURE__ */ e.jsx(W, { title: a("Take over :name?", { name: s.name }), action: a("Take it over"), onClose: x, send: (b) => y.router.post(`${u}/take-over`, {}, b), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    m === "delete" && /* @__PURE__ */ e.jsx(W, { title: a("Delete :name?", { name: s.name }), action: a("Delete"), destructive: !0, onClose: x, send: (b) => y.router.delete(u, b), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function js({ name: s, url: n, onClose: r }) {
  const i = y.useForm({ name: s }), l = (o) => {
    o.preventDefault(), i.put(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (o) => o || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "name", label: a("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (o) => i.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: i.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function gs({ query: s, payments: n }) {
  t.useBreadcrumbs([{ label: a("Payments") }]);
  const r = (i) => {
    const l = { ...s, ...i };
    y.router.get(C("saas/payments"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Payments") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Payments"), description: a("What customers paid. First what you have to look at, the oldest on top.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (i) => r({ search: i }), placeholder: a("Search by number, name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.status ?? "all", onValueChange: (i) => r({ status: i === "all" ? null : i }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-60", "aria-label": a("Status"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All payments") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "review", children: a("To review") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "pending", children: a("Not paid yet") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "paid", children: a("Paid") }),
          s.status === "back" && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "back", children: a("Went back at Midtrans") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "refunded", children: a("Refunded, all or a part") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "failed", children: a("Rejected, replaced or not paid") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: n, empty: s.search || s.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/payments/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(je, { customer: i.customer, link: !1 }) })
        ] })
      },
      { label: a("Description"), cell: se },
      { label: a("Amount"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: P(i.amount, i.currency) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: na(i.method) })
      ] }) },
      { label: a("Changed"), cell: (i) => S(i.day) },
      { label: a("Status"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(ge, { method: i.method, status: i.status }),
        i.refunded > 0 && i.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("Refunded: :amount", { amount: P(i.refunded, i.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function vs({ payment: s, customer: n, plan: r, labels: i, amounts: l, onClose: o }) {
  const c = C(`saas/payments/${s.id}/refund`), f = s.status === "review", h = y.useForm({ amount: String(s.left), end: "", reason: "" }), { data: m } = h, d = h.errors, j = { amount: A(m.amount), ...s.has && m.end && { end: m.end === "yes" } }, p = J(`${c}/impact`, { end: j.end === !0 }, h.errors), u = (x) => {
    x.preventDefault(), h.transform(({ reason: g }) => ({ ...j, refunded: s.refunded, reason: g, confirmed: p })), h.post(c, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (x) => x || o(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Money back to :customer", { customer: n }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s.method === "midtrans" ? a("Give the money back in Midtrans first. Here you only note that it went back, and the customer gets a mail.") : a("Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(
        N,
        {
          id: "amount",
          label: a("How much went back"),
          error: d.amount,
          help: f ? a("All of it, as nobody approved this payment. They get nothing for it.") : a(":amount at most.", { amount: P(s.left, s.currency) }),
          children: /* @__PURE__ */ e.jsx(
            t.Input,
            {
              id: "amount",
              type: "number",
              min: 1,
              max: s.left,
              step: 1,
              inputMode: "numeric",
              required: !0,
              readOnly: f,
              value: m.amount,
              "aria-invalid": d.amount !== void 0,
              onChange: (x) => h.setData("amount", x.target.value)
            }
          )
        }
      ),
      s.has && /* @__PURE__ */ e.jsx(
        N,
        {
          id: "end",
          label: a("What happens with the plan"),
          error: d.end,
          help: s.has === "next" ? a("This paid for the period after the one they have.") : s.has === "credit" ? a("They bought the plan they have now with credit from this payment.") : a("They have :plan now with this payment.", { plan: r }),
          children: /* @__PURE__ */ e.jsx(X, { id: "end", value: m.end, empty: a("Choose"), onChange: (x) => h.setData("end", x), options: s.has === "next" ? [["no", a("They keep the next period")], ["yes", a("The next period doesn't come, and the plan is cancelled")]] : [["no", a("They keep the plan")], ["yes", a("The plan ends now")]] })
        }
      ),
      (s.has === "now" || s.has === "credit") && m.end === "yes" && /* @__PURE__ */ e.jsx(fe, { impact: p, labels: i, amounts: l }),
      /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (x) => h.setData("reason", x), error: d.reason }),
      /* @__PURE__ */ e.jsx(B, { message: d.confirmed ?? d.refunded }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: h.processing || p === null || s.has !== null && m.end === "", children: a("Save") })
      ] })
    ] })
  ] }) });
}
function ys({ payment: s, invoice: n, shorter: r, customer: i, has: l, labels: o, amounts: c, may: f }) {
  t.useBreadcrumbs([{ label: a("Payments"), href: C("saas/payments") }, { label: s.invoice }]);
  const [h, m] = k.useState(null), [d, j] = k.useState(!1), [p, u] = k.useState(""), x = C(`saas/payments/${s.id}`), g = P(s.amount, s.currency), b = s.status === "review", w = s.midtrans, D = b && f.review && (w === null || w.replaces || w.came && !w.wentBack && w.ownMode && n.status === "open"), I = b && f.review && (w === null || w.stuck), H = s.left > 0 && f.refund;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s.invoice }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Payment of :number", { number: s.invoice }), description: se(s), actions: f.invoices && /* @__PURE__ */ e.jsx(oe, { href: C(`saas/invoices/${n.id}/print`), number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(b && !w ? "Is the money there?" : "Payment") }),
          b && !w && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") }),
          b && w?.came && !w.wentBack && /* @__PURE__ */ e.jsx(t.CardDescription, { children: w.replaces ? a("This invoice was paid twice, and the first payment went back. Approve this one in its place, or give it back.") : n.status === "open" && w.ownMode ? a("The money is at Midtrans, and it could not be settled by itself. Approve it, or give it back.") : a("The money is at Midtrans, and this invoice can't be paid any more. Give it back.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(ve, { facts: [
            [a("Status"), /* @__PURE__ */ e.jsx(ge, { method: s.method, status: s.status })],
            [a("Amount"), g],
            ...s.refunded > 0 ? [[a("Refunded"), P(s.refunded, s.currency)]] : [],
            ...s.account ? [[a("To the account"), `${s.account.bank} ${s.account.number}, ${s.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              f.customers ? /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/customers/${i.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: i.name }) : i.name,
              " (",
              i.email,
              ")"
            ] })],
            [a("Name on the invoice"), s.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              f.invoices ? /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/invoices/${n.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: n.number }) : n.number,
              /* @__PURE__ */ e.jsx(ae, { state: n.state })
            ] })],
            ...n.end ? [[a("Paid until"), S(n.end)]] : []
          ] }),
          s.message && /* @__PURE__ */ e.jsx(N, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.message }) }),
          b && l && !w?.replaces && /* @__PURE__ */ e.jsx(T, { children: l.status === "grace" ? l.held ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: l.name }) : a("The period of :plan is over, and they keep it until :day. The new period follows on that one.", { plan: l.name, day: S(l.end ?? "") }) : n.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: l.name, day: S(l.end ?? "") }) : l.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: l.name, day: S(l.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: l.name }) })
        ] }),
        r > 0 && /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as they kept their plan for that long after the last one ended.", { count: r }) }) }),
        (D || I || H) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          D && /* @__PURE__ */ e.jsx(t.Button, { onClick: () => m("approve"), children: a("Approve") }),
          I && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => m("reject"), children: a("Reject") }),
          H && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => j(!0), children: a("Money went back") })
        ] })
      ] }),
      w ? /* @__PURE__ */ e.jsx(bs, { payment: s, online: w, waits: b }) : /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { children: [
          s.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${x}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${x}/proof`, alt: a("The proof of :customer", { customer: i.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          s.proof === "pdf" && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${x}/proof`, children: a("Download the PDF") }) }),
          s.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsx(vs, { payment: s, customer: i.name, plan: s.plan, labels: o, amounts: c, onClose: () => j(!1) }),
    h && /* @__PURE__ */ e.jsx(
      W,
      {
        title: h === "approve" ? a("Approve :amount?", { amount: g }) : a("Reject this payment?"),
        action: a(h === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: h === "reject",
        onClose: () => m(null),
        more: /* @__PURE__ */ e.jsx(N, { id: "note", label: a(h === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "note", rows: 3, maxLength: 500, value: p, onChange: ($) => u($.target.value) }) }),
        send: ($) => y.router.post(`${x}/${h}`, { note: p }, $),
        children: h === "approve" && w?.replaces ? a("This payment takes the place of the one that went back. The plan of :customer stays as it is.", { customer: i.name }) : h === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: i.name, plan: s.plan }) : w ? a("Only when you are sure that nothing was paid. :customer can pay in another way then.", { customer: i.name }) : a(":customer can send another proof. This one is deleted.", { customer: i.name })
      }
    )
  ] });
}
function bs({ payment: s, online: n, waits: r }) {
  const i = n.amount && (Number(n.amount) !== s.amount || n.currency !== s.currency) ? P(Number(n.amount), n.currency ?? s.currency) : null, l = n.unrecorded || r && n.back !== 0;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: "Midtrans" }) }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
      n.sandbox && /* @__PURE__ */ e.jsx(T, { children: a("This is a test in the sandbox of Midtrans: there is no real money.") }),
      n.stuck && /* @__PURE__ */ e.jsx(T, { children: a("Midtrans can't say what became of this payment. Look for the order there. If nothing was paid, reject it here.") }),
      r && !n.came && !n.stuck && /* @__PURE__ */ e.jsx(T, { children: a("Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.") }),
      n.came && i && /* @__PURE__ */ e.jsx(T, { children: a("Another amount came than the invoice asks: :amount.", { amount: i }) }),
      l && /* @__PURE__ */ e.jsxs(T, { children: [
        n.back === null ? a('Midtrans says that a part of this money went back. Look there how much, and note it here with "Money went back".') : a('Midtrans says that :amount of this money went back. Note it here with "Money went back".', { amount: P(n.back, s.currency) }),
        n.unrecorded && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " ",
          a("Until then they get no credit for it.")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ve, { facts: [
        [a("Status at Midtrans"), n.status ?? a("No way to pay chosen yet")],
        ...n.type ? [[a("Way to pay"), n.type.replaceAll("_", " ")]] : [],
        [a("Order at Midtrans"), n.order],
        ...n.transaction ? [[a("Transaction"), n.transaction]] : []
      ] })
    ] })
  ] });
}
function ws({ url: s, version: n, plan: r, renews: i, has: l, lost: o, products: c, may: f, labels: h, features: m, amounts: d, invoice: j, billTo: p, contact: u, impersonating: x }) {
  t.useBreadcrumbs([{ label: a("Plan") }]);
  const [g, b] = k.useState(null), w = c.some(({ prices: I }) => I.some(({ price: H }) => H > 0)) && !j?.waits && (!i || r?.then === "never"), D = r !== null && Object.keys(o).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    x && /* @__PURE__ */ e.jsx(T, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    j && /* @__PURE__ */ e.jsx(oa, { invoice: j }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? a("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(da, { plan: r, renews: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(ua, { items: l }),
        D && /* @__PURE__ */ e.jsx(ma, { lost: o, labels: h, features: m, amounts: d, when: "end" })
      ] }),
      !x && (f.keep || f.cancel) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:gap-2", children: [
        f.keep && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => b({ what: "keep" }), children: r?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        f.cancel && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => b({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        w && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(Cs, { contact: u }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: c.map((I) => /* @__PURE__ */ e.jsx(Ns, { product: I, mine: r?.product === I.id, readOnly: x, onChoose: (H, $) => b({ what: H, product: I, interval: $ }) }, I.id)) })
    ] }),
    g && /* @__PURE__ */ e.jsx(ks, { choice: g, url: s, version: n, plan: r, labels: h, features: m, amounts: d, billTo: p, renews: i, open: j?.number, onClose: () => b(null) })
  ] });
}
function ua({ items: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: s.map(({ label: n, feature: r, value: i, monthly: l }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? G(i === 1) : z(i, l) })
  ] }, n)) });
}
function Cs({ contact: s }) {
  return s === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    s.url ? /* @__PURE__ */ e.jsx("a", { href: s.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: s.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: s.text })
  ] });
}
const ie = (s, n, r) => s === 0 ? a("Free") : n === "year" ? a(":price a year", { price: P(s, r) }) : a(":price a month", { price: P(s, r) });
function Ns({ product: s, mine: n, readOnly: r, onChoose: i }) {
  const { options: l, prices: o, currency: c } = s, f = (h, m) => {
    const d = h === "trial" ? a("Try it for :count days", { count: s.trialDays }) : a(h === "start" ? "Take this plan" : h === "buy" ? "Buy" : "Take it after this period");
    return (h === "buy" || h === "next") && new Set(o.map((j) => ie(j.price, j.interval, c))).size > 1 ? `${d} (${a(m === "year" ? "By the year" : "By the month")})` : d;
  };
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: s.name }),
        n && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: h, interval: m }) => ie(h, m, c)))].map((h) => /* @__PURE__ */ e.jsx("p", { children: h }, h)) }),
      o.some(({ price: h, credit: m, total: d }) => d > h - m) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      s.description && /* @__PURE__ */ e.jsx(t.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.description })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(ua, { items: s.includes }) }),
    !r && l.length > 0 && /* @__PURE__ */ e.jsx(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: l.map(({ what: h, interval: m }) => /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: h === "next" || h === "trial" && l.some((d) => d.what === "buy") ? "outline" : "default", "aria-label": `${s.name}: ${f(h, m)}`, onClick: () => i(h, m), children: f(h, m) }, h + m)) })
  ] });
}
function ma({ lost: s, labels: n, features: r, amounts: i, when: l }) {
  const o = l !== "now", c = Object.entries(s).filter(([d]) => !i.includes(d)), f = ta(s, n, i), h = c.map(([d, j]) => r.includes(d) ? n[d] : a(":things: :count", { things: n[d]?.toLowerCase() ?? d, count: M(j) })).join(", "), m = c.some(([d]) => !r.includes(d));
  return /* @__PURE__ */ e.jsxs(T, { children: [
    c.length > 0 && /* @__PURE__ */ e.jsxs("p", { children: [
      o ? a("As things are now, this goes out of use then: :things.", { things: h }) : a("This goes out of use: :things.", { things: h }),
      " ",
      a("Nothing is deleted.")
    ] }),
    f !== null && /* @__PURE__ */ e.jsx("p", { children: o ? a("As things are now, you have less per month then: :things.", { things: f }) : a("You have less per month: :things.", { things: f }) }),
    m && /* @__PURE__ */ e.jsx("p", { children: a(l === "end" ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function ks({ choice: { what: s, product: n, interval: r }, url: i, version: l, plan: o, labels: c, features: f, amounts: h, billTo: m, renews: d, open: j, onClose: p }) {
  const [u, x] = k.useState(m ?? { name: "", address: "", taxNumber: "" }), [g, b] = k.useState({}), w = { product: n?.id, interval: r }, D = J(`${i}/${s}/impact`, w, g), I = n?.name ?? o?.name ?? "", H = o?.end ? S(o.end) : "", $ = n?.prices.find((L) => L.interval === r), v = j ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: j }) : "", E = {
    trial: { title: a("Try :plan?", { plan: I }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: n?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: I }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: I }),
      action: a("Make the invoice"),
      text: [
        $ ? a("You get an invoice of :total, for :period.", { total: P($.total, n?.currency ?? ""), period: a(r === "year" ? "a year" : "a month") }) : "",
        $ && $.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: P($.price, n?.currency ?? ""), credit: P($.credit, n?.currency ?? "") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: H }) : a(o === null ? "The plan starts when we have your payment." : "The plan starts when we have your payment, in place of what you have."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        $ && $.shorter > 0 ? a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: $.shorter }) : "",
        v
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: I }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: H, plan: I }), $ && $.price > 0 ? d ? a("It costs :price. You get an invoice before that day.", { price: ie($.price, $.interval, n?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: ie($.price, $.interval, n?.currency ?? "") }) : a("It costs nothing."), v, a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: I }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: o?.paidUntil ? S(o.paidUntil) : H }), re(), j ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: j }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: I }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[s];
  return /* @__PURE__ */ e.jsx(
    W,
    {
      title: E.title,
      action: E.action,
      back: a("Back"),
      destructive: s === "cancel",
      ready: D !== null,
      onClose: p,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        D !== null && Object.keys(D).length > 0 && /* @__PURE__ */ e.jsx(ma, { lost: D, labels: c, features: f, amounts: h, when: s === "buy" ? "paid" : s === "next" || s === "cancel" ? "end" : "now" }),
        s === "buy" && /* @__PURE__ */ e.jsx(Ss, { to: u, onChange: x })
      ] }),
      send: (L) => y.router.post(`${i}/${s}`, { ...w, version: l, confirmed: D, ...s === "buy" && u }, { ...L, onError: (we) => {
        b(we), L.onError(we);
      } }),
      children: E.text.filter(Boolean).join(" ")
    }
  );
}
function Ss({ to: s, onChange: n }) {
  const r = (i) => ({ id: i, value: s[i], onChange: (l) => n({ ...s, [i]: l.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(N, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(N, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(N, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function Ts(s) {
  return /* @__PURE__ */ e.jsx(Ds, { ...s }, s.version);
}
function Ds({ version: s, plans: n, trials: r, graceDays: i, renewalDays: l, reminderDays: o, people: c, settingsNav: f }) {
  t.useBreadcrumbs([{ label: a("Settings"), href: C("settings") }, { label: a("Plan rules") }]);
  const h = y.useForm({ plans: n, trials: r, graceDays: String(i), renewalDays: String(l), reminderDays: String(o), reason: "" }), { data: m } = h, d = h.errors, j = () => {
    h.transform((u) => ({ ...u, version: s, graceDays: A(u.graceDays), renewalDays: A(u.renewalDays), reminderDays: A(u.reminderDays) })), h.put(C("settings/plans"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(h.isDirty, j);
  const p = (u, x, g) => ({
    id: u,
    type: "number",
    min: x,
    max: g,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: m[u],
    "aria-invalid": d[u] !== void 0,
    onChange: (b) => h.setData(u, b.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: f, current: "plans", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (u) => {
      u.preventDefault(), j();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            U,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: m.plans,
              onChange: (u) => h.setData("plans", u)
            }
          ),
          /* @__PURE__ */ e.jsx(B, { message: d.plans }),
          n && !m.plans && /* @__PURE__ */ e.jsxs(T, { children: [
            c.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: c.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !n && m.plans && c.all > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            c.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: c.all }),
            " ",
            c.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              c.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: c.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(U, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: m.trials, onChange: (u) => h.setData("trials", u) }),
          r && !m.trials && c.trialing > 0 && /* @__PURE__ */ e.jsx(T, { children: c.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: c.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(N, { id: "renewalDays", label: a("Send the invoice, days before the end"), error: d.renewalDays, help: a("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(t.Input, { ...p("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(N, { id: "reminderDays", label: a("Send a reminder, days before the end"), error: d.reminderDays, help: a("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(t.Input, { ...p("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(N, { id: "graceDays", label: a("Days of grace"), error: d.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(t.Input, { ...p("graceDays", 0, 365) }) }),
          A(m.graceDays) !== i && c.grace > 0 && /* @__PURE__ */ e.jsxs(T, { children: [
            c.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: c.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(Y, { value: m.reason, onChange: (u) => h.setData("reason", u), error: d.reason }),
        /* @__PURE__ */ e.jsx(B, { message: d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: h.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const De = (s) => s.trim() === "" ? null : A(s) ?? s;
function Is(s) {
  return /* @__PURE__ */ e.jsx($s, { ...s }, s.product.version);
}
function $s({ id: s, product: n, customers: r, list: i }) {
  const l = s === null ? a("New plan") : n.name;
  t.useBreadcrumbs([i ? { label: a("Plans"), href: C("saas/products") } : { label: a("Plans") }, { label: l }]);
  const o = y.useForm({
    name: n.name,
    description: n.description,
    active: n.active,
    monthly: n.monthly === null ? "" : String(n.monthly),
    yearly: n.yearly === null ? "" : String(n.yearly),
    trial: String(n.trial),
    includes: Object.fromEntries(n.includes.map(({ key: d, to: j, value: p }) => [d, { to: j, value: p === null ? "" : String(p) }]))
  }), { data: c } = o, f = o.errors, h = () => {
    o.transform((d) => ({
      ...d,
      version: n.version,
      monthly: De(d.monthly),
      yearly: De(d.yearly),
      trial: A(d.trial),
      includes: Object.fromEntries(Object.entries(d.includes).map(([j, { to: p, value: u }]) => [j, { to: p, value: A(u) }]))
    })), s === null ? o.post(C("saas/products")) : o.put(C(`saas/products/${s}`));
  };
  t.useUnsavedChanges(o.isDirty, h);
  const m = (d, j) => o.setData("includes", { ...c.includes, [d]: { to: "default", value: "", ...c.includes[d], ...j } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (d) => {
    d.preventDefault(), h();
  }, children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: l }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: l, back: i ? { href: C("saas/products"), label: a("Back to plans") } : void 0 }),
    s !== null && /* @__PURE__ */ e.jsxs(T, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        r === 1 ? a("1 customer has this plan now.") : a(":count customers have this plan now.", { count: r }),
        " ",
        a("What you change here reaches them with their next period. Until then they keep what they have.")
      ] }),
      /* @__PURE__ */ e.jsx("p", { children: a("A plan without an end date has no next period: give it to the customer again.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Plan") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(N, { id: "name", label: a("Name"), error: f.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 100, value: c.name, "aria-invalid": f.name !== void 0, onChange: (d) => o.setData("name", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(N, { id: "description", label: a("Description"), error: f.description, children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: c.description, "aria-invalid": f.description !== void 0, onChange: (d) => o.setData("description", d.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((d) => /* @__PURE__ */ e.jsx(
          N,
          {
            id: d,
            label: d === "monthly" ? a("Price a month (:currency)", { currency: n.currency }) : a("Price a year (:currency)", { currency: n.currency }),
            error: f[d],
            help: a("Empty: not offered. 0: free, and customers can take it themselves."),
            children: /* @__PURE__ */ e.jsx(t.Input, { id: d, type: "number", min: 0, step: 1, inputMode: "numeric", value: c[d], "aria-invalid": f[d] !== void 0, onChange: (j) => o.setData(d, j.target.value) })
          },
          d
        )) }),
        /* @__PURE__ */ e.jsx(N, { id: "trial", label: a("Days of trial"), error: f.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: c.trial, "aria-invalid": f.trial !== void 0, onChange: (d) => o.setData("trial", d.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(t.Switch, { id: "active", checked: c.active, onCheckedChange: (d) => o.setData("active", d) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "active", className: "saas:font-normal", children: a("Sold") }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: a("Off: nobody gets it any more. Who has it keeps it, also for the next periods.") })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What it includes") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("For all the workspaces a customer owns. A limit set on a customer's own page comes before the one here.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.includes.map(({ key: d, label: j, feature: p, everyone: u, monthly: x }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `include-${d}`, children: j }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(t.Select, { value: c.includes[d]?.to, onValueChange: (g) => m(d, { to: g }), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `include-${d}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: p ? G(u === 1) : z(u, x) }) }),
              p ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          c.includes[d]?.to === "number" && /* @__PURE__ */ e.jsx(
            t.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: j }),
              value: c.includes[d]?.value ?? "",
              "aria-invalid": f[`includes.${d}.value`] !== void 0,
              onChange: (g) => m(d, { value: g.target.value })
            }
          ),
          x && c.includes[d]?.to === "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:self-center saas:text-sm saas:text-muted-foreground", children: a("per month") })
        ] }),
        /* @__PURE__ */ e.jsx(B, { message: f[`includes.${d}.to`] ?? f[`includes.${d}.value`] })
      ] }, d)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(B, { message: f.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing, children: a("Save") }) })
    ] })
  ] });
}
function Ps({ monthly: s, yearly: n, currency: r, trial: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: P(s, r) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: P(n, r) }) }),
    s === null && n === null && a("No price"),
    i > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: i }) })
  ] });
}
function Bs({ products: s, may: n }) {
  t.useBreadcrumbs([{ label: a("Plans") }]);
  const [r, i] = k.useState(null), [l, o] = k.useState(!1), c = (h, m) => {
    const d = s.map((j) => j.id);
    d.splice(m, 0, ...d.splice(h, 1)), y.router.put(C("saas/products/order"), { ids: d }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, f = /* @__PURE__ */ e.jsx(t.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(y.Link, { href: C("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(le, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: n.create ? f : void 0 }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: { rows: s, total: s.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.update ? /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/products/${h.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: h.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.name }),
          !h.active && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          h.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: h.description })
        ] })
      },
      { label: a("Price"), cell: (h) => /* @__PURE__ */ e.jsx(Ps, { ...h }) },
      { label: a("Includes"), cell: (h) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: ue(h.includes) }) },
      { label: a("Customers"), cell: (h) => h.customers },
      ...n.update || n.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (h) => {
          const m = s.indexOf(h);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            n.delete && !h.used && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: h.name }), onClick: () => i(h), children: /* @__PURE__ */ e.jsx(Qe, {}) }),
            n.update && s.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || m === 0, "aria-label": a("Move :name up", { name: h.name }), onClick: () => c(m, m - 1), children: /* @__PURE__ */ e.jsx(Da, {}) }),
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || m === s.length - 1, "aria-label": a("Move :name down", { name: h.name }), onClick: () => c(m, m + 1), children: /* @__PURE__ */ e.jsx(Sa, {}) })
            ] })
          ] });
        }
      }] : []
    ] }) }),
    r && /* @__PURE__ */ e.jsx(
      W,
      {
        title: a("Delete :name?", { name: r.name }),
        action: a("Delete"),
        destructive: !0,
        onClose: () => i(null),
        send: (h) => y.router.delete(C(`saas/products/${r.id}`), h),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function Hs({ usage: s, amounts: n, plans: r }) {
  return t.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: [
      s.map(({ key: i, ...l }) => /* @__PURE__ */ e.jsx(Fs, { plans: r, ...l }, i)),
      n.map(({ key: i, ...l }) => /* @__PURE__ */ e.jsx(Ms, { ...l }, i))
    ] }),
    s.filter(({ waiting: i }) => i.total > 0).map(({ key: i, label: l, waiting: o }) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Not in use: :things", { things: l }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(O, { list: o, empty: null, columns: [
        { label: a("Name"), cell: (c) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.title }) },
        { label: a("What you can do"), cell: (c) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: c.why }) }
      ] })
    ] }, i))
  ] });
}
function Fs({ label: s, limit: n, total: r, inUse: i, plans: l }) {
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s }),
      r !== i && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a(":used in use, :waiting not in use", { used: M(i), waiting: M(r - i) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx(xa, { used: r, limit: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n === null ? a("No limit") : r < n ? a("Room for :count more", { count: M(n - r) }) : r > n ? a("More than your limit. The newest are not in use.") : l === null ? a("No room for more. Delete one you do not need, or ask us for more room.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        a("No room for more. Delete one you do not need, or upgrade your plan."),
        " ",
        /* @__PURE__ */ e.jsx(y.Link, { href: l, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4", children: a("See the plans") })
      ] }) })
    ] })
  ] });
}
function Ms({ label: s, limit: n, used: r, again: i }) {
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s }),
      n !== 0 && /* @__PURE__ */ e.jsx(t.CardDescription, { children: z(n, !0) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      n !== 0 && /* @__PURE__ */ e.jsx(xa, { used: r, limit: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n === null ? a("Used this month") : n === 0 ? a("What you have now does not include this.") : r < n ? a(":count left this month. It starts again on :day.", { count: M(n - r), day: S(i) }) : a("Used up for this month. It starts again on :day.", { day: S(i) }) })
    ] })
  ] });
}
function xa({ used: s, limit: n }) {
  const r = n === null ? 0 : n === 0 ? 100 : Math.min(100, s / n * 100);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? M(s) : a(":used of :limit", { used: M(s), limit: M(n) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${s >= n ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${r}%` } }) })
  ] });
}
function Ws({ query: s, entities: n, workspaces: r }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const i = (l) => {
    const o = { ...s, ...l };
    y.router.get(C("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (l) => i({ search: l }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.state ?? "all", onValueChange: (l) => i({ state: l === "all" ? null : l }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(O, { list: r, empty: s.search || s.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: a("People"), cell: (l) => l.people },
      ...n.map((l) => ({ label: l.label, cell: (o) => q(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(V, { ...l }) }
    ] }) })
  ] });
}
function As({ workspace: s, people: n, entities: r, may: i, self: l }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: C("saas/workspaces") }, { label: s.name }]);
  const [o, c] = k.useState(null), [f, h] = k.useState(!1), m = C(`saas/workspaces/${s.id}`), d = i.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(y.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: C("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...d ? [{
            label: s.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Ge, {}),
            destructive: !s.staff,
            onSelect: () => c({ url: `${m}/switch`, name: s.name, on: s.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(Ta, {}), onSelect: () => h(!0) }] : [],
          ...i.log ? [{ label: a("What staff changed"), href: C(`activity?type=workspace&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(qe, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(V, { ...s })
      }
    ),
    l && i.switch && /* @__PURE__ */ e.jsx(T, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(y.Link, { href: C(`saas/customers/${s.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: s.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s.owner.name }),
        s.owner.email !== s.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: s.owner.email })
      ] })
    ] }),
    r.map((j) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: j.label }) }),
      /* @__PURE__ */ e.jsx(O, { list: j, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (p) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: p.title }) },
        { label: a("State"), cell: (p) => /* @__PURE__ */ e.jsx(V, { ...p }) },
        ...d ? [{
          label: a("Actions"),
          action: !0,
          cell: (p) => /* @__PURE__ */ e.jsx(
            t.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": p.staff ? a("Switch :name on again", { name: p.title }) : a("Switch :name off", { name: p.title }),
              onClick: () => c({ url: `${m}/${j.key}/${p.id}/switch`, name: p.title, on: p.staff, whole: !1 }),
              children: p.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, j.key)),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(O, { list: n, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (j) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: j.name }),
          j.email !== j.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: j.email })
        ] }) },
        { label: a("Role"), cell: (j) => j.invited ? a(":role, invited", { role: R(j.role) }) : R(j.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(Os, { switching: o, onClose: () => c(null) }),
    f && /* @__PURE__ */ e.jsx(Ls, { workspace: s, url: `${m}/transfer`, labels: Object.fromEntries(r.map((j) => [j.key, j.label])), onClose: () => h(!1) })
  ] });
}
function Os({ switching: { url: s, name: n, on: r, whole: i }, onClose: l }) {
  const o = y.useForm({ on: r, reason: "" }), c = (f) => {
    f.preventDefault(), o.post(s, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (f) => f || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: r ? a("Switch :name on again?", { name: n }) : a("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        a(r ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(Y, { value: o.data.reason, onChange: (f) => o.setData("reason", f), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(B, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: o.processing, children: a(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Ls({ workspace: s, url: n, labels: r, onClose: i }) {
  const l = y.useForm({ email: "", reason: "" }), o = l.errors, c = J(`${n}/impact`, { email: l.data.email }, l.errors), f = Object.entries(c ?? {}), h = (m) => {
    m.preventDefault(), l.transform((d) => ({ ...d, confirmed: c })), l.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (m) => m || i(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Transfer :name", { name: s.name }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: s.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: h, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(N, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (m) => l.setData("email", m.target.value) }) }),
      f.length > 0 && /* @__PURE__ */ e.jsx(T, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: f.map(([m, d]) => `${r[m] ?? a("Workspaces")}: ${d}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(Y, { value: l.data.reason, onChange: (m) => l.setData("reason", m), error: o.reason }),
      /* @__PURE__ */ e.jsx(B, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing || c === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
pa({
  pages: {
    "Saas/Customers/Index": Va,
    "Saas/Customers/Show": Za,
    "Saas/Products/Index": Bs,
    "Saas/Products/Edit": Is,
    "Saas/Workspaces/Index": Ws,
    "Saas/Workspaces/Show": As,
    "Saas/Invoices/Index": ns,
    "Saas/Invoices/Show": rs,
    "Saas/Payments/Index": gs,
    "Saas/Payments/Show": ys,
    "Saas/Access": Ra,
    "Saas/PlanRules": Ts,
    "Saas/Billing": _a,
    // Customers
    "Saas/Home": ss,
    "Saas/MyWorkspaces/Index": us,
    "Saas/MyWorkspaces/Show": fs,
    "Saas/Plan": ws,
    "Saas/MyInvoices/Index": ls,
    "Saas/MyInvoices/Show": os,
    "Saas/Usage": Hs,
    "Saas/Invitation": is
  }
});
