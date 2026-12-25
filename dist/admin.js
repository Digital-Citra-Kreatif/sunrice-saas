function ve() {
  const s = globalThis.Sunrice;
  if (!s)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return s;
}
function xa(s) {
  const n = ve();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, i] of Object.entries(s.pages ?? {}))
    n.registerPage(r, i);
  for (const [r, i] of Object.entries(s.lazyPages ?? {}))
    n.registerPageLoader(r, i);
}
function a(s, n = {}) {
  return ve().t(s, n);
}
function N(s = "") {
  return ve().adminUrl(s);
}
const Be = globalThis.Sunrice;
if (!Be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = Be.modules["react/jsx-runtime"], He = globalThis.Sunrice;
if (!He) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const t = He.modules["@imajiner/admin-sdk/ui"], Fe = globalThis.Sunrice;
if (!Fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const b = Fe.modules["@inertiajs/react"], Me = globalThis.Sunrice;
if (!Me) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const D = Me.modules.react, pa = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ? s : (s.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function fa(s, n, r = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: pa(s),
    size: 24,
    node: n,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const ja = (s) => {
  let n = "", r = !1;
  for (const i of s) {
    if (i === "-" || i === "_" || i <= " ") {
      r = n.length > 0;
      continue;
    }
    n.length === 0 ? n += i.toLowerCase() : n += r ? i.toUpperCase() : i, r = !1;
  }
  return n;
}, ga = (s) => {
  const n = ja(s);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, pe = (...s) => {
  const n = /* @__PURE__ */ new Set();
  for (const r of s)
    if (typeof r == "string")
      for (const i of r.split(/\s+/))
        i && n.add(i);
  return [...n].join(" ");
}, X = {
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
function me(s) {
  return s != null;
}
function va(s, n = {}) {
  const r = n.attributeNames ?? {}, i = (j) => r[j] ?? j, l = s.size ?? s.width ?? X.width, o = s.size ?? s.height ?? X.height, d = s.aliases?.filter((j) => typeof j == "string" && j.trim() !== "").map((j) => `lucide-${j}`) ?? [], x = [...s.name ? [`lucide-${s.name}`] : [], ...d], c = n.className?.split(" ").filter(Boolean) ?? [], u = n.includeDefaultClasses === !1 ? pe(...c) : pe("lucide", ...x, ...c);
  let p = n.strokeWidth ?? X["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const j = Number(p) * Number(s.size ?? s.width ?? X.width) / Number(n.size ?? n.width ?? X.width);
    Number.isFinite(j) && (p = j);
  }
  return [
    "svg",
    {
      ...Object.entries(X).reduce((j, [h, m]) => (j[i(h)] = m, j), {}),
      ..."color" in n && n.color && {
        [i("stroke")]: n.color
      },
      ..."size" in n && me(n.size) && {
        [i("width")]: n.size,
        [i("height")]: n.size
      },
      ..."width" in n && me(n.width) && {
        [i("width")]: n.width
      },
      ..."height" in n && me(n.height) && {
        [i("height")]: n.height
      },
      [i("stroke-width")]: p,
      ...u && {
        [i("class")]: u
      },
      [i("viewBox")]: `0 0 ${l} ${o}`,
      ...n.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    s.node.map((j) => {
      const [h, m, y] = j, v = n.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...m } : m;
      return y ? [h, v, y] : [h, v];
    })
  ];
}
function ya(s, n = {}) {
  return va(s, {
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
const ba = (s) => {
  if (s == null || typeof s != "object")
    return !1;
  for (const n in s)
    if (Object.prototype.hasOwnProperty.call(s, n) && (n.startsWith("aria-") || n === "role" || n === "title") && s[n] != null)
      return !0;
  return !1;
}, wa = D.createContext({}), Ca = () => D.useContext(wa), Na = D.forwardRef(
  ({
    color: s,
    size: n,
    width: r,
    height: i,
    strokeWidth: l,
    absoluteStrokeWidth: o,
    nonScalingStroke: d,
    className: x = "",
    children: c,
    iconNode: u = [],
    icon: p = {
      node: u,
      aliases: [],
      size: 24
    },
    ...f
  }, j) => {
    const {
      size: h = 24,
      strokeWidth: m = 2,
      absoluteStrokeWidth: y = !1,
      nonScalingStroke: v = !1,
      color: w = "currentColor",
      className: g = ""
    } = Ca() ?? {}, k = ba(f), [B, $, A = []] = ya(p, {
      color: s ?? w,
      width: r ?? n ?? h,
      height: i ?? n ?? h,
      strokeWidth: l ?? m,
      absoluteStrokeWidth: o ?? y,
      nonScalingStroke: d ?? v,
      className: pe(g, x),
      hasA11yProp: k,
      attributes: f
    });
    return D.createElement(
      B,
      {
        ref: j,
        ...$
      },
      [
        ...A.map(([C, Y]) => D.createElement(C, Y)),
        ...Array.isArray(c) ? c : [c]
      ]
    );
  }
);
function M(s, n = [], r = []) {
  const i = typeof s == "string" ? fa(s, n, r) : s, l = D.forwardRef(
    ({ className: o, ...d }, x) => D.createElement(Na, {
      ref: x,
      icon: i,
      className: o,
      ...d
    })
  );
  return i.name && (l.displayName = ga(i.name)), l;
}
const We = {
  name: "arrow-down",
  size: 24,
  node: [
    ["path", { d: "M12 5v14", key: "s699le" }],
    ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
  ]
};
We.node;
const ka = M(We), Ae = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
Ae.node;
const Sa = M(Ae), Oe = {
  name: "arrow-up",
  size: 24,
  node: [
    ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
    ["path", { d: "M12 19V5", key: "x0mq9r" }]
  ]
};
Oe.node;
const Ta = M(Oe), Le = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
Le.node;
const Da = M(Le), ze = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
ze.node;
const Ia = M(ze), Ee = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Ee.node;
const Re = M(Ee), Ye = {
  name: "copy",
  size: 24,
  node: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
  ]
};
Ye.node;
const $a = M(Ye), _e = {
  name: "ellipsis",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
    ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
  ],
  aliases: ["more-horizontal"]
};
_e.node;
const Pa = M(_e), Ue = {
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
Ue.node;
const Ba = M(Ue), Ve = {
  name: "log-out",
  size: 24,
  node: [
    ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
    ["path", { d: "M21 12H9", key: "dn1m92" }],
    ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
  ]
};
Ve.node;
const Ha = M(Ve), Ke = {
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
Ke.node;
const Fa = M(Ke), Ge = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Ge.node;
const ce = M(Ge), Xe = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
Xe.node;
const qe = M(Xe), Je = {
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
Je.node;
const Ma = M(Je), Qe = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
Qe.node;
const Ze = M(Qe), ea = {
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
ea.node;
const aa = M(ea), sa = {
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
sa.node;
const Wa = M(sa), ta = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
};
ta.node;
const Aa = M(ta), na = {
  name: "user-plus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
na.node;
const Oa = M(na);
function S({ id: s, label: n, help: r, error: i, children: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-w-0 saas:grid-cols-1 saas:content-start saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, children: n }),
    l,
    r && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r }),
    /* @__PURE__ */ e.jsx(F, { message: i })
  ] });
}
function F({ message: s }) {
  return s ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: s }) : null;
}
function V({ id: s, label: n, help: r, checked: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
    /* @__PURE__ */ e.jsx(t.Switch, { id: s, checked: i, onCheckedChange: l }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, className: "saas:font-normal", children: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: r })
    ] })
  ] });
}
function R({ value: s, onChange: n, error: r }) {
  return /* @__PURE__ */ e.jsx(S, { id: "reason", label: a("Reason"), error: r, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "reason", rows: 2, maxLength: 250, value: s, "aria-invalid": r !== void 0, onChange: (i) => n(i.target.value) }) });
}
function P({ children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Wa, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function ye(s, n, r) {
  const i = JSON.stringify(n), [l, o] = D.useState(null);
  return D.useEffect(() => {
    if (s === null) return;
    const d = new AbortController(), x = window.setTimeout(async () => {
      try {
        const c = document.cookie.split("; ").find((p) => p.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", u = await fetch(s, {
          method: "POST",
          body: i,
          signal: d.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(c) }
        });
        o({ body: i, errors: r, said: u.ok ? { ...await u.json() } : {} });
      } catch {
        d.signal.aborted || o({ body: i, errors: r, said: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(x), d.abort();
    };
  }, [s, i, r]), l?.body === i && l.errors === r ? l.said : null;
}
function J(s, n, r) {
  return ye(s, n, r);
}
function ra(s, n, r) {
  const i = r.filter((l) => s[l] !== void 0).map((l) => `${n[l]} (${s[l] === Number.MAX_SAFE_INTEGER ? a("no longer unlimited") : `−${s[l]}`})`);
  return i.length === 0 ? null : i.join(", ");
}
function be({ impact: s, labels: n, amounts: r }) {
  const i = Object.entries(s ?? {}).filter(([o]) => !r.includes(o)), l = ra(s ?? {}, n, r);
  return i.length > 0 || l !== null ? /* @__PURE__ */ e.jsxs(P, { children: [
    i.length > 0 && /* @__PURE__ */ e.jsx("p", { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: i.map(([o, d]) => `${n[o] ?? o}: ${d}`).join(", ") }) }),
    l !== null && /* @__PURE__ */ e.jsx("p", { children: a("Less per month: :things. That counts at once, and what was used this month stays used.", { things: l }) })
  ] }) : s === null ? null : /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") });
}
function O(s) {
  return /^\d+$/.test(s.trim()) ? Number(s) : null;
}
function I(s) {
  const [n = 0, r = 1, i = 1] = s.split("-").map(Number);
  return new Date(n, r - 1, i).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const La = ({ limits: s, features: n, customers: r }) => ({
  limits: Object.fromEntries(s.map(({ key: i, value: l }) => [i, { to: l === null ? "unlimited" : "number", value: l === null ? "" : String(l) }])),
  open: Object.fromEntries(s.filter(({ open: i }) => i !== null).map(({ key: i, open: l }) => [i, l === !0])),
  features: Object.fromEntries(n.map(({ key: i, state: l }) => [i, l])),
  customers: r,
  reason: ""
}), za = () => [
  { key: "create", label: a("Make workspaces"), help: a("Off: customers work in the workspaces they have now.") },
  { key: "invite", label: a("Invite people"), help: a("Off: open invitations stop working. Who is in a workspace stays in it.") },
  { key: "transfer", label: a("Transfer a workspace"), help: a("Off: owners cannot offer a workspace to a member, and open offers stop working.") }
];
function Ea(s) {
  return /* @__PURE__ */ e.jsx(Ra, { ...s }, s.version);
}
function Ra(s) {
  const { version: n, limits: r, features: i, settingsNav: l } = s;
  t.useBreadcrumbs([{ label: a("Settings"), href: N("settings") }, { label: a("Access") }]);
  const o = b.useForm(La(s)), d = o.errors, x = {
    version: n,
    limits: Object.fromEntries(Object.entries(o.data.limits).map(([m, { to: y, value: v }]) => [m, { to: y, value: O(v) }])),
    open: o.data.open,
    features: o.data.features,
    customers: o.data.customers
  }, c = J(N("saas/access/impact"), x, o.errors), u = () => {
    o.transform((m) => ({ ...x, reason: m.reason, confirmed: c })), o.put(N("settings/access"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(o.isDirty, u);
  const p = (m, y) => o.setData("limits", { ...o.data.limits, [m]: { to: "number", value: "", ...o.data.limits[m], ...y } }), f = (m) => c?.[m] ?? 0, j = r.filter(({ monthly: m }) => m), h = ({ key: m, label: y, open: v, monthly: w }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `limit-${m}`, children: y }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
        /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.limits[m]?.to, onValueChange: (g) => p(m, { to: g }), children: [
          /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `limit-${m}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] })
        ] }),
        o.data.limits[m]?.to === "number" && /* @__PURE__ */ e.jsx(
          t.Input,
          {
            type: "number",
            min: 0,
            step: 1,
            inputMode: "numeric",
            required: !0,
            className: "saas:w-28",
            "aria-label": a("How many :things", { things: y }),
            value: o.data.limits[m]?.value ?? "",
            "aria-invalid": d[`limits.${m}.value`] !== void 0,
            onChange: (g) => p(m, { value: g.target.value })
          }
        ),
        w && o.data.limits[m]?.to === "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:self-center saas:text-sm saas:text-muted-foreground", children: a("per month") })
      ] }),
      /* @__PURE__ */ e.jsx(F, { message: d[`limits.${m}.to`] ?? d[`limits.${m}.value`] })
    ] }),
    f(m) > 0 && /* @__PURE__ */ e.jsx(P, { children: w ? f(m) === 1 ? a("1 person has less per month from now on.") : a(":count people have less per month from now on.", { count: f(m) }) : f(m) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: f(m) }) }),
    v !== null && /* @__PURE__ */ e.jsx(
      V,
      {
        id: `open-${m}`,
        label: a("New ones can be added"),
        help: a("Off closes this for everyone. What is there already stays in use."),
        checked: o.data.open[m] === !0,
        onChange: (g) => o.setData("open", { ...o.data.open, [m]: g })
      }
    )
  ] }, m);
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: l, current: "access", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (m) => {
      m.preventDefault(), u();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: r.filter(({ monthly: m }) => !m).map(h) })
      ] }),
      j.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Per month, for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much one person may use in a calendar month, in all the workspaces they own. At 0 only who gets it from a plan or from staff has any.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: j.map(h) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What customers can do themselves") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What is there stays, and staff can still make changes.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:grid saas:gap-5", children: za().map(({ key: m, label: y, help: v }) => /* @__PURE__ */ e.jsx(
          V,
          {
            id: `customers-${m}`,
            label: y,
            help: v,
            checked: o.data.customers[m] === !0,
            onChange: (w) => o.setData("customers", { ...o.data.customers, [m]: w })
          },
          m
        )) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: m, label: y }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `feature-${m}`, children: y }),
            /* @__PURE__ */ e.jsxs(t.Select, { value: o.data.features[m], onValueChange: (v) => o.setData("features", { ...o.data.features, [m]: v }), children: [
              /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `feature-${m}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(F, { message: d[`features.${m}`] })
          ] }),
          f(m) > 0 && /* @__PURE__ */ e.jsx(P, { children: f(m) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: f(m) }) })
        ] }, m)) })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: o.data.reason, onChange: (m) => o.setData("reason", m), error: d.reason }),
        /* @__PURE__ */ e.jsx(F, { message: d.confirmed ?? d.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: o.processing || c === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function Ya(s) {
  return /* @__PURE__ */ e.jsx(_a, { ...s }, s.version);
}
function _a({ version: s, values: n, midtrans: r, plans: i, open: l, waiting: o, held: d, settingsNav: x }) {
  t.useBreadcrumbs([{ label: a("Settings"), href: N("settings") }, { label: a("Billing") }]);
  const c = b.useForm({ ...n, numberDigits: String(n.numberDigits), daysToPay: String(n.daysToPay), reason: "" }), { data: u } = c, p = c.errors, f = { numberFormat: u.numberFormat, numberDigits: O(u.numberDigits), numberYearly: u.numberYearly }, j = ye(N("saas/billing/number"), f, c.errors), h = () => {
    c.transform((y) => ({ ...y, version: s, taxRate: y.taxRate.trim().replace(",", "."), numberDigits: O(y.numberDigits), daysToPay: O(y.daysToPay) })), c.put(N("settings/billing"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(c.isDirty, h);
  const m = (y) => ({
    id: y,
    value: u[y],
    "aria-invalid": p[y] !== void 0,
    onChange: (v) => c.setData(y, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: x, current: "billing", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Billing") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (y) => {
      y.preventDefault(), h();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Billing"), description: a("How customers pay, and what is on an invoice. An invoice that was issued stays as it is, whatever you change here.") }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(
          V,
          {
            id: "billing",
            label: a("Billing"),
            help: a("On: customers can buy a plan that has a price. Off: no new invoices. Those there are stay, and what was paid or sent still counts."),
            checked: u.billing,
            onChange: (y) => c.setData("billing", y)
          }
        ),
        /* @__PURE__ */ e.jsx(F, { message: p.billing }),
        !i && /* @__PURE__ */ e.jsx(P, { children: a("Plans are off. Turn them on first, under Plan rules.") }),
        n.billing && !u.billing && l > 0 && /* @__PURE__ */ e.jsx(P, { children: l === 1 ? a("1 invoice is still to be paid, and stays.") : a(":count invoices are still to be paid, and stay.", { count: l }) }),
        n.billing && !u.billing && d > 0 && /* @__PURE__ */ e.jsx(P, { children: d === 1 ? a("1 customer has a plan they paid. It doesn't end while billing is off, as they can't pay for the next period.") : a(":count customers have a plan they paid. Those don't end while billing is off, as they can't pay for the next period.", { count: d }) }),
        /* @__PURE__ */ e.jsx(S, { id: "daysToPay", label: a("Days to pay"), help: a("For new invoices. The last day counts in full. After 30 more days an invoice is no longer valid."), error: p.daysToPay, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 60, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...m("daysToPay") }) })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Ways to pay") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5", children: [
            /* @__PURE__ */ e.jsx(
              V,
              {
                id: "bankTransfer",
                label: a("Bank transfer"),
                help: a("Customers transfer the amount and send a proof. You look whether the money is there, and approve it under Payments."),
                checked: u.bankTransfer,
                onChange: (y) => c.setData("bankTransfer", y)
              }
            ),
            /* @__PURE__ */ e.jsx(F, { message: p.bankTransfer }),
            n.bankTransfer && !u.bankTransfer && o > 0 && /* @__PURE__ */ e.jsx(P, { children: o === 1 ? a("1 payment waits for you. You can still approve it.") : a(":count payments wait for you. You can still approve them.", { count: o }) })
          ] }),
          /* @__PURE__ */ e.jsx(S, { id: "bankName", label: a("Bank"), error: p.bankName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...m("bankName") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "bankNumber", label: a("Account number"), error: p.bankNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, inputMode: "numeric", autoComplete: "off", ...m("bankNumber") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "bankHolder", label: a("Account holder"), error: p.bankHolder, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...m("bankHolder") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "bankInstructions", label: a("What else to know (optional)"), help: a("Shown under the account. A new account is for new invoices: who was told this one keeps it."), error: p.bankInstructions, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, ...m("bankInstructions") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "proofEmail", label: a("Mail for each payment that waits to (optional)"), help: a("The mail has the number of the invoice, and nothing else about it. Payments that wait are also on the dashboard."), error: p.proofEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...m("proofEmail") }) }),
          /* @__PURE__ */ e.jsxs("div", { className: "saas:sm:col-span-2 saas:grid saas:gap-5 saas:border-t saas:border-border/60 saas:pt-5", children: [
            /* @__PURE__ */ e.jsx(
              V,
              {
                id: "midtrans",
                label: "Midtrans",
                help: a("Customers pay on a page of Midtrans, with QRIS, an e-wallet, a virtual account or a card, and their plan starts by itself."),
                checked: u.midtrans,
                onChange: (y) => c.setData("midtrans", y)
              }
            ),
            /* @__PURE__ */ e.jsx(F, { message: p.midtrans }),
            /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: r.hasKey ? r.sandbox ? a("The key is on the server, and Midtrans is set to its sandbox.") : a("The key is on the server, and Midtrans is set to production.") : a("There is no key of Midtrans on the server yet. Your developer puts it there: it is never kept here.") }),
            r.hasKey && r.problem && /* @__PURE__ */ e.jsx(P, { children: r.problem }),
            r.hasKey && r.sandbox && u.midtrans && /* @__PURE__ */ e.jsx(P, { children: a("The sandbox is for trying out: customers get a plan without paying real money.") }),
            n.midtrans && !u.midtrans && /* @__PURE__ */ e.jsx(P, { children: a("Who has a page of Midtrans open can still pay on it, and that counts.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Who sells") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("It is on every invoice, so billing needs it. The tax number only when you ask tax.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(S, { id: "sellerName", label: a("Name"), error: p.sellerName, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, ...m("sellerName") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "sellerTaxNumber", label: a("Tax number"), error: p.sellerTaxNumber, children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, ...m("sellerTaxNumber") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "sellerAddress", label: a("Address"), error: p.sellerAddress, children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 3, maxLength: 500, ...m("sellerAddress") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "sellerEmail", label: a("Email address"), help: a("Where customers can ask about an invoice."), error: p.sellerEmail, children: /* @__PURE__ */ e.jsx(t.Input, { type: "email", maxLength: 255, ...m("sellerEmail") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Tax") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(S, { id: "taxRate", label: a("Rate in percent"), help: a("0: no tax on the invoice."), error: p.taxRate, children: /* @__PURE__ */ e.jsx(t.Input, { inputMode: "decimal", maxLength: 6, className: "saas:w-28", ...m("taxRate") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "taxIncluded", label: a("The price of a plan"), help: a("The tax is counted over the whole invoice. Half a unit goes up."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: u.taxIncluded ? "included" : "added", onValueChange: (y) => c.setData("taxIncluded", y === "included"), children: [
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
          /* @__PURE__ */ e.jsxs(S, { id: "numberFormat", label: a("Format"), error: p.numberFormat ?? j?.problem, children: [
            /* @__PURE__ */ e.jsx(t.Input, { maxLength: 40, spellCheck: !1, autoComplete: "off", ...m("numberFormat") }),
            /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm", "aria-live": "polite", children: [
              a("The next one:"),
              " ",
              /* @__PURE__ */ e.jsx("strong", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: j?.next ?? "…" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:content-start saas:gap-1.5 saas:text-sm saas:text-muted-foreground", children: [["{number}", a("the counter")], ["{year}", a("the year it is issued in, such as 2027")], ["{month}", a("the month, such as 03")]].map(([y, v]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
            /* @__PURE__ */ e.jsx("dt", { className: "saas:font-mono saas:text-foreground", children: y }),
            /* @__PURE__ */ e.jsx("dd", { children: v })
          ] }, y)) }),
          /* @__PURE__ */ e.jsx(S, { id: "numberDigits", label: a("Digits of the counter"), help: a("With zeros in front. It gets longer when it has to."), error: p.numberDigits, children: /* @__PURE__ */ e.jsx(t.Input, { type: "number", min: 1, max: 10, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", ...m("numberDigits") }) }),
          /* @__PURE__ */ e.jsx(S, { id: "numberYearly", label: a("Start again from 1"), help: a("It counts from the next new year. Until then the counter goes on."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: u.numberYearly ? "yearly" : "never", onValueChange: (y) => c.setData("numberYearly", y === "yearly"), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "numberYearly", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "yearly", children: a("Each year") }),
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "never", children: a("Never") })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: u.reason, onChange: (y) => c.setData("reason", y), error: p.reason }),
        /* @__PURE__ */ e.jsx(F, { message: p.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function L({ list: s, columns: n, empty: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Table, { children: [
      /* @__PURE__ */ e.jsx(t.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(t.TableRow, { children: n.map((i) => /* @__PURE__ */ e.jsx(t.TableHead, { className: `saas:first:pl-6 saas:last:pr-6 ${i.number ? "saas:text-right" : ""}`, children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(t.TableBody, { className: "saas:max-lg:block", children: [
        s.rows.map((i) => /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((l, o) => {
          const d = o > 0 && !l.action;
          return /* @__PURE__ */ e.jsxs(t.TableCell, { className: d ? `${l.number ? "saas:text-right saas:tabular-nums" : ""} saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal` : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${l.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            d && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: l.label }),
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
        /* @__PURE__ */ e.jsx(Te, { href: s.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(Ia, {}) }),
        /* @__PURE__ */ e.jsx(Te, { href: s.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(Re, {}) })
      ] })
    ] })
  ] });
}
function Te({ href: s, label: n, children: r }) {
  return s === null ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: r }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: s, preserveScroll: !0, "aria-label": n, children: r }) });
}
function K({ active: s, state: n }) {
  return /* @__PURE__ */ e.jsx(t.Badge, { variant: s ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function fe(s) {
  return s.length === 0 ? a("The same as everyone") : s.map(({ label: n, feature: r, value: i, monthly: l }) => `${n}: ${r ? G(i === 1) : z(i, l)}`).join(", ");
}
const H = (s, n) => new Intl.NumberFormat(document.documentElement.lang || void 0, { style: "currency", currency: n, maximumFractionDigits: 0 }).format(s), z = (s, n = !1) => s === null ? a("Unlimited") : n ? a(":count per month", { count: s }) : String(s), G = (s) => a(s ? "On" : "Off");
function Q({ total: s, inUse: n }) {
  return s === n ? String(s) : a(":used of :total in use", { used: n, total: s });
}
function E(s) {
  switch (s) {
    case "owner":
      return a("Owner");
    case "admin":
      return a("Workspace admin");
    default:
      return a("Member");
  }
}
function Ua({ query: s, holds: n, entities: r, customers: i }) {
  t.useBreadcrumbs([{ label: a("Customers") }]);
  const l = (o) => {
    const d = { ...s, ...o };
    b.router.get(N("saas/customers"), { ...d.search && { search: d.search }, ...d.show && { show: d.show } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Customers") }),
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
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: i, empty: s.search || s.show ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/customers/${o.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: o.name }),
          o.email !== o.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: o.email })
        ] })
      },
      { label: a("Plan"), cell: (o) => o.plan ?? /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("None") }) },
      { label: a("Workspaces they own"), cell: (o) => o.workspaces },
      ...r.map((o) => ({ label: o.label, cell: (d) => Q(d.usage[o.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (o) => o.own ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: o.plan ? a("By their plan") : a("Same as everyone") }) }
    ] }) })
  ] });
}
function we({ customer: s, link: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/customers/${s.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: s.name }) : s.name,
    s.on && ` (${a("on the invoice: :name", { name: s.on })})`
  ] });
}
function te({ state: s }) {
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
function Ce({ method: s, status: n }) {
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
const ia = (s) => s === "midtrans" ? "Midtrans" : a("Bank transfer");
function Va({ list: s, link: n }) {
  return /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: s.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      n ? /* @__PURE__ */ e.jsx(b.Link, { href: n(r.id), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: H(r.amount, r.currency) }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: H(r.amount, r.currency) }),
      /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
        " · ",
        I(r.day),
        " · ",
        ia(r.method)
      ] }),
      r.refunded > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: a("Refunded: :amount", { amount: H(r.refunded, r.currency) }) })
    ] }),
    /* @__PURE__ */ e.jsx(Ce, { method: r.method, status: r.status })
  ] }, r.id)) });
}
function Ne({ facts: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: s.map(([n, r]) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:justify-between saas:gap-x-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: r })
  ] }, n)) });
}
const ne = ({ plan: s, interval: n }) => `${s}, ${ke(n)}`, ke = (s) => a(s === "year" ? "1 year" : "1 month");
function Se({ invoice: s }) {
  const { lines: n, currency: r, percent: i, taxIncluded: l, start: o, end: d } = s, x = (u, p, f = "") => /* @__PURE__ */ e.jsxs("div", { className: `saas:flex saas:justify-between saas:gap-4 ${f}`, children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: u }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:shrink-0 saas:tabular-nums", children: H(p, r) })
  ] }), c = (u) => /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-[13px] saas:font-normal saas:text-muted-foreground", children: u });
  return /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-3 saas:text-sm", children: [
    n.map((u, p) => /* @__PURE__ */ e.jsx(D.Fragment, { children: u.interval === "credit" ? x(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      a("Credit for unused days"),
      c(a("From invoice :number", { number: u.name }))
    ] }), u.amount) : x(/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: u.name }),
      c(ke(u.interval)),
      o && d && c(`${I(o)} – ${I(d)}`)
    ] }), u.amount) }, p)),
    i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      x(a(l ? "Subtotal before tax" : "Subtotal"), s.subtotal, "saas:border-t saas:border-border saas:pt-3 saas:text-muted-foreground"),
      x(l ? a("Tax :percent (included)", { percent: i }) : a("Tax :percent", { percent: i }), s.tax, "saas:text-muted-foreground")
    ] }),
    x(a("Total"), s.total, "saas:border-t saas:border-border saas:pt-3 saas:font-semibold")
  ] });
}
function he({ href: s, number: n, small: r = !1 }) {
  return /* @__PURE__ */ e.jsx(t.Button, { variant: r ? "ghost" : "outline", size: r ? "icon" : "default", className: r ? "saas:size-8" : void 0, asChild: !0, children: /* @__PURE__ */ e.jsxs("a", { href: s, target: "_blank", rel: "noopener", children: [
    /* @__PURE__ */ e.jsx(Ma, { "aria-hidden": "true" }),
    /* @__PURE__ */ e.jsx("span", { className: r ? "saas:sr-only" : void 0, children: a("Print or PDF") }),
    " ",
    /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: n })
  ] }) });
}
function la(s) {
  return [
    { label: a("Description"), cell: (n) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      n.plan,
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: ke(n.interval) })
    ] }) },
    { label: a("Invoice date"), cell: (n) => I(n.issued) },
    { label: a("Due date"), cell: (n) => /* @__PURE__ */ e.jsx("span", { className: n.state === "overdue" ? "saas:font-medium saas:text-destructive" : n.state === "open" ? "" : "saas:text-muted-foreground", children: I(n.due) }) },
    { label: a("Status"), cell: (n) => /* @__PURE__ */ e.jsx(te, { state: n.state }) },
    { label: a("Total"), number: !0, cell: (n) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: H(n.total, n.currency) }) },
    { label: a("Print or PDF"), action: !0, cell: (n) => /* @__PURE__ */ e.jsx(he, { small: !0, href: s(n), number: n.number }) }
  ];
}
const ue = (s) => a(s === "year" ? "By the year" : "By the month");
function ie(s) {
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
function U({ label: s, value: n, action: r, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: s }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:[overflow-wrap:anywhere]", children: n }),
      i && /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    r
  ] });
}
function ae({ shown: s, name: n, label: r = a("Change"), onClick: i }) {
  return s ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", "aria-label": n, onClick: i, children: r }) : null;
}
function le({ own: s, said: n }) {
  const r = { said: n, until: s.until ? I(s.until) : "", by: s.by ?? a("the system"), on: s.on ? I(s.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: s.until ? a("Set to :said until :until, by :by on :on.", r) : a("Set to :said with no end date, by :by on :on.", r) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: s.reason }) })
  ] });
}
function Ka({ plan: s, off: n, products: r, grace: i, may: l, self: o, onChange: d, onGrace: x }) {
  const c = (j) => l[j] && !o && !n, u = je(s), p = l.plan && !r.some((j) => j.active), f = ie(s?.status ?? "");
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Plan") }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What they have for all the workspaces they own.") })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: [
      n && /* @__PURE__ */ e.jsx("p", { className: "saas:pb-4 saas:text-sm saas:text-muted-foreground", children: a("Plans are off. What somebody has stays as it is, and nothing about it can be changed. Turn them on under Settings → Plan rules.") }),
      /* @__PURE__ */ e.jsx(
        U,
        {
          label: a("Plan"),
          value: s ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            s.name,
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              ue(s.interval)
            ] })
          ] }) : a("None"),
          action: /* @__PURE__ */ e.jsx(ae, { shown: c("plan") && !p, name: oa(s), label: je(s) ? void 0 : a("Give a plan"), onClick: () => d("plan") }),
          children: p ? a("There is no plan to give yet. Make one on the Plans page.") : !u && a("They have what everyone has.")
        }
      ),
      s && /* @__PURE__ */ e.jsx(U, { label: a("Status"), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: f.variant, children: f.label }), action: /* @__PURE__ */ e.jsx(ae, { shown: c("status"), name: se(a("Status")), onClick: () => d("status") }), children: s.status === "grace" && a("The period is over. They keep what they have until the grace ends.") }),
      s && u && /* @__PURE__ */ e.jsxs(
        U,
        {
          label: s.status === "grace" ? a("End of grace") : a("End date"),
          value: ge(s) === null ? a("No end date") : I(ge(s) ?? ""),
          action: /* @__PURE__ */ e.jsx(ae, { shown: c("dates"), name: se(a("End date")), onClick: () => d("dates") }),
          children: [
            s.status === "grace" && s.end && `${a("The period ended on :day.", { day: I(s.end) })} `,
            s.cancelled && `${a("Cancelled by the customer.")} `,
            Ga(s)
          ]
        }
      ),
      /* @__PURE__ */ e.jsx(U, { label: a("Days of grace"), value: String(i.days), action: /* @__PURE__ */ e.jsx(ae, { shown: l.grace && !o, name: se(a("Days of grace")), onClick: x }), children: i.own ? /* @__PURE__ */ e.jsx(le, { own: i.own, said: String(i.own.value) }) : a("Same as everyone") })
    ] })
  ] });
}
const se = (s) => a("Change :name", { name: s }), je = (s) => s !== null && s.status !== "ended", oa = (s) => je(s) ? se(a("Plan")) : a("Give a plan");
function Ga({ then: s, chosen: n }) {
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
const ge = (s) => s?.status === "grace" ? s.graceEnd : s?.end ?? null;
function Xa({ what: s, customer: n, plan: r, open: i, version: l, products: o, suggested: d, labels: x, amounts: c, onClose: u }) {
  const p = o.filter((T) => T.active), f = p.find((T) => T.id === r?.next) ?? p[0], j = N(`saas/customers/${n.id}/plan/${s}`), h = b.useForm({
    product: f?.id ?? 0,
    interval: f?.intervals.find((T) => T === r?.interval) ?? f?.intervals[0] ?? "",
    forever: !1,
    to: "",
    // Neither is what they came for more than the other.
    until: s === "dates" && ge(r) || d,
    reason: ""
  }), { data: m } = h, y = h.errors, v = s === "plan" ? { product: m.product, interval: m.interval, forever: m.forever } : s === "status" ? { to: m.to } : { until: m.until }, w = J(s === "status" && m.to === "" ? null : `${j}/impact`, v, h.errors), g = p.find((T) => T.id === m.product), k = o.find((T) => T.id === r?.next), B = s === "status" && m.to === "ended", $ = s === "plan" ? m.forever : s === "dates" && m.until === null, A = s === "plan" ? a("Plan") : s === "status" ? a("Status") : r?.status === "grace" ? a("End of grace") : a("End date"), C = (T) => {
    const re = p.find((Z) => Z.id === T)?.intervals ?? [];
    h.setData((Z) => ({ ...Z, product: T, interval: re.includes(Z.interval) ? Z.interval : re[0] ?? "" }));
  }, Y = (T) => {
    T.preventDefault(), h.transform(({ reason: re }) => ({ ...v, version: l, reason: re, confirmed: w })), h.post(j, { preserveScroll: !0, onSuccess: u });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (T) => T || u(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s === "plan" ? oa(r) : se(A) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: r ? a("For :customer. Now: :state.", { customer: n.name, state: `${r.name} (${ie(r.status).label})` }) : a("For :customer, who has no plan now.", { customer: n.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: Y, className: "saas:grid saas:gap-4", children: [
      s === "plan" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(S, { id: "product", label: a("Plan"), error: y.product, help: g && a("Includes: :things. The rest is the same as for everyone.", { things: fe(g.includes) }), children: /* @__PURE__ */ e.jsx(q, { id: "product", value: String(m.product), onChange: (T) => C(Number(T)), options: p.map((T) => [String(T.id), T.name]) }) }),
        /* @__PURE__ */ e.jsxs(S, { id: "interval", label: a("Period"), error: y.interval, help: m.forever ? a("It stays until staff change it.") : a("It starts now, in place of what they have."), children: [
          !m.forever && /* @__PURE__ */ e.jsx(q, { id: "interval", value: m.interval, onChange: (T) => h.setData("interval", T), options: (g?.intervals ?? []).map((T) => [T, ue(T)]) }),
          /* @__PURE__ */ e.jsx(De, { checked: m.forever, onChange: (T) => h.setData("forever", T) })
        ] })
      ] }),
      s === "status" && /* @__PURE__ */ e.jsx(
        S,
        {
          id: "to",
          label: a("Set to"),
          error: y.to,
          help: B ? a("They have what everyone has from now on.") : m.to !== "" && k && a("A new period begins, with what :plan includes now: :things.", { plan: k.name, things: fe(k.includes) }),
          children: /* @__PURE__ */ e.jsx(q, { id: "to", value: m.to, empty: a("Choose"), onChange: (T) => h.setData("to", T), options: [
            ...r?.status === "active" ? [] : [["active", ie("active").label]],
            ...r?.status === "ended" ? [] : [["ended", ie("ended").label]]
          ] })
        }
      ),
      s === "dates" && /* @__PURE__ */ e.jsxs(S, { id: "until", label: a("Last day"), error: y.until, children: [
        m.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: m.until, invalid: y.until !== void 0, onChange: (T) => h.setData("until", T ?? d) }),
        r?.status === "active" && /* @__PURE__ */ e.jsx(De, { checked: m.until === null, onChange: (T) => h.setData("until", T ? null : r.end ?? d) })
      ] }),
      r?.paid && (s === "plan" || B) && /* @__PURE__ */ e.jsx(P, { children: a("They have paid until :day. The days that are left are lost, and give no credit. To give them more time, change the end date instead.", { day: I(r.paid) }) }),
      r?.nextPaid && ($ || B) && /* @__PURE__ */ e.jsx(P, { children: a("They have also paid for the next period, until :day. It no longer begins by itself.", { day: I(r.nextPaid) }) }),
      i && (s === "plan" || $) && /* @__PURE__ */ e.jsx(P, { children: qa(i, $) }),
      /* @__PURE__ */ e.jsx(be, { impact: w, labels: x, amounts: c }),
      /* @__PURE__ */ e.jsx(R, { value: m.reason, onChange: (T) => h.setData("reason", T), error: y.reason }),
      /* @__PURE__ */ e.jsx(F, { message: y.confirmed ?? (s === "status" ? void 0 : y.to) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: u, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: B ? "destructive" : "default", disabled: h.processing || w === null, children: a(B ? "End the plan" : "Save") })
      ] })
    ] })
  ] }) });
}
function qa({ number: s, plan: n, waits: r }, i) {
  return r ? a("A payment for invoice :number is waiting for an answer, so that invoice stays. If you approve it, :plan takes the place of this plan.", { number: s, plan: n }) : i ? a("Invoice :number for :plan is still unpaid. It becomes void when you save.", { number: s, plan: n }) : a("Invoice :number for :plan is still unpaid. Once it is paid, :plan takes the place of this plan.", { number: s, plan: n });
}
function q({ id: s, value: n, options: r, empty: i, onChange: l }) {
  return /* @__PURE__ */ e.jsxs(t.Select, { value: n, onValueChange: l, children: [
    /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: s, className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, { placeholder: i }) }),
    /* @__PURE__ */ e.jsx(t.SelectContent, { children: r.map(([o, d]) => /* @__PURE__ */ e.jsx(t.SelectItem, { value: o, children: d }, o)) })
  ] });
}
function De({ checked: s, onChange: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: s, onCheckedChange: n }),
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
  ] });
}
function Ja({ mayMake: s, ...n }) {
  const { invoices: r, customer: i, plan: l } = n, [o, d] = D.useState(!1), x = n.products.filter((c) => (c.active || c.id === l?.next && l.status !== "ended") && c.prices.some((u) => u !== null && u > 0));
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoices") }) }),
    r && /* @__PURE__ */ e.jsx(t.CardContent, { children: r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No invoices yet.") }) : /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border/60 saas:text-sm", children: r.map((c) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-x-4 saas:gap-y-1 saas:py-3 saas:first:pt-0 saas:last:pb-0", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: [
        /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/invoices/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.number }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:text-muted-foreground", children: [
          ne(c),
          " · ",
          H(c.total, c.currency),
          " · ",
          I(c.issued)
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(te, { state: c.state })
    ] }, c.id)) }) }),
    (s && x.length > 0 || (r?.length ?? 0) > 0) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
      s && x.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => d(!0), children: a("Make an invoice") }),
      r && r.length > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: `${N("saas/invoices")}?search=${encodeURIComponent(i.email)}`, children: a("See all of them") }) })
    ] }),
    o && /* @__PURE__ */ e.jsx(Qa, { ...n, sold: x, onClose: () => d(!1) })
  ] });
}
function Qa({ customer: s, plan: n, version: r, sold: i, onClose: l }) {
  const o = i.find((v) => v.id === n?.next) ?? i[0], d = (v) => v?.intervals.filter((w, g) => (v.prices[g] ?? 0) > 0) ?? [], x = (v, w) => ({ product: v?.id ?? 0, interval: d(v).find((g) => g === w) ?? d(v)[0] ?? "" }), c = b.useForm({ ...x(o, n?.nextInterval), reason: "" }), { data: u } = c, p = c.errors, f = i.find((v) => v.id === u.product), j = N(`saas/customers/${s.id}/invoices`), h = ye(`${j}/preview`, { product: u.product, interval: u.interval }, c.errors), m = n !== null && n.status !== "ended" && n.end !== null && n.next === u.product && n.nextInterval === u.interval, y = (v) => {
    v.preventDefault(), c.transform((w) => ({ ...w, version: r })), c.post(j, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (v) => v || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Make an invoice") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("For :customer, who gets it by mail and pays it on their own page. One that is still to be paid is no longer valid then. Did they transfer the money for that one already? Then ask them to send the proof there, and make no new one.", { customer: s.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: y, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "product", label: a("Plan"), error: p.product, children: /* @__PURE__ */ e.jsx(
        q,
        {
          id: "product",
          value: String(u.product),
          options: i.map((v) => [String(v.id), v.name]),
          onChange: (v) => c.setData((w) => ({ ...w, ...x(i.find((g) => g.id === Number(v)), w.interval) }))
        }
      ) }),
      /* @__PURE__ */ e.jsx(
        S,
        {
          id: "interval",
          label: a("Period"),
          error: p.interval,
          help: a(m ? "This is their next period. It starts when the one they have ends." : "It starts when it is paid, in place of what they have. Days they paid and would not use come off."),
          children: /* @__PURE__ */ e.jsx(q, { id: "interval", value: u.interval, onChange: (v) => c.setData("interval", v), options: d(f).map((v) => [v, ue(v)]) })
        }
      ),
      h?.lines && /* @__PURE__ */ e.jsx("div", { className: "saas:rounded-md saas:border saas:border-border saas:p-4", children: /* @__PURE__ */ e.jsx(Se, { invoice: h }) }),
      /* @__PURE__ */ e.jsx(R, { value: u.reason, onChange: (v) => c.setData("reason", v), error: p.reason ?? p.to }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing || h === null, children: a("Make the invoice") })
      ] })
    ] })
  ] }) });
}
function Za({ customer: s, plan: n, open: r, version: i, products: l, grace: o, limits: d, features: x, invoices: c, suggested: u, workspaces: p, may: f, self: j, plansOff: h }) {
  t.useBreadcrumbs([{ label: a("Customers"), href: N("saas/customers") }, { label: s.name }]);
  const [m, y] = D.useState(null), [v, w] = D.useState(null), g = Object.fromEntries(d.map((C) => [C.key, C.label])), k = (C) => /* @__PURE__ */ e.jsx(ae, { shown: f.override && !j, name: a("Change :name", { name: C.label }), onClick: () => y(C) }), B = d.filter(({ monthly: C }) => C), $ = B.map(({ key: C }) => C), A = { key: "grace_days", label: a("Days of grace"), ...o };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        description: s.email === s.name ? void 0 : s.email,
        back: { href: N("saas/customers"), label: a("Back to customers") },
        menu: f.log ? [{ label: a("What staff changed"), href: N(`activity?type=customer&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Ze, {}) }] : void 0
      }
    ),
    j && (f.override || f.plan || f.dates || f.status || f.grace) && /* @__PURE__ */ e.jsx(P, { children: a("This is your own account. A colleague has to change its plan, limits and features.") }),
    /* @__PURE__ */ e.jsx(Ka, { plan: n, off: h, products: l, grace: o, may: f, self: j, onChange: w, onGrace: () => y(A) }),
    (c !== null || f.invoice) && /* @__PURE__ */ e.jsx(Ja, { invoices: c, customer: s, plan: n, version: i, products: l, mayMake: f.invoice && !j }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: d.filter(({ monthly: C }) => !C).map((C) => /* @__PURE__ */ e.jsx(
        U,
        {
          label: C.label,
          action: k(C),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: z(C.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: Q(C) })
            ] })
          ] }),
          children: C.own ? /* @__PURE__ */ e.jsx(le, { own: C.own, said: z(C.own.value) }) : xe(C.plan)
        },
        C.key
      )) })
    ] }),
    B.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Per month") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much they may use in a calendar month, in all the workspaces they own. Nothing goes out of use when it is used up.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: B.map((C) => /* @__PURE__ */ e.jsx(
        U,
        {
          label: C.label,
          action: k(C),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: z(C.limit, !0) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Used this month: :count", { count: C.total })
            ] })
          ] }),
          children: C.own ? /* @__PURE__ */ e.jsx(le, { own: C.own, said: z(C.own.value, !0) }) : xe(C.plan)
        },
        C.key
      )) })
    ] }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: x.map((C) => /* @__PURE__ */ e.jsxs(U, { label: C.label, action: k(C), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: C.on ? "success" : "secondary", children: G(C.on) }), children: [
        C.off && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        C.own ? /* @__PURE__ */ e.jsx(le, { own: C.own, said: G(C.own.value === 1) }) : !C.off && xe(C.plan)
      ] }, C.key)) })
    ] }),
    p && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(L, { list: p, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (C) => /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/workspaces/${C.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: C.name }) },
        { label: a("Their role"), cell: (C) => E(C.role) },
        { label: a("State"), cell: (C) => /* @__PURE__ */ e.jsx(K, { ...C }) }
      ] })
    ] }),
    m && /* @__PURE__ */ e.jsx(es, { customer: s, item: m, suggested: u, labels: g, amounts: $, onClose: () => y(null) }, m.key),
    v && /* @__PURE__ */ e.jsx(Xa, { what: v, customer: s, plan: n, open: r, version: i, products: l, suggested: u, labels: g, amounts: $, onClose: () => w(null) })
  ] });
}
const xe = (s) => s === null ? a("Same as everyone") : a("By their plan, :plan", { plan: s });
function es({ customer: s, item: n, suggested: r, labels: i, amounts: l, onClose: o }) {
  const d = "limit" in n ? n : null, x = "days" in n ? n : null, c = "on" in n ? n : null, u = d ? z(d.free, d.monthly) : x ? String(x.everyone) : G(c?.free === !0), p = "plan" in n ? n.plan : null, f = N(`saas/customers/${s.id}/limits`), j = b.useForm({
    key: n.key,
    to: c ? c.on ? "off" : "on" : "number",
    value: String(d?.limit ?? x?.days ?? ""),
    until: x ? null : r,
    reason: ""
  }), h = j.errors, m = { key: j.data.key, to: j.data.to, value: O(j.data.value), until: j.data.until }, y = J(`${f}/impact`, m, j.errors), v = (w) => {
    w.preventDefault(), j.transform((g) => ({ ...g, ...m, confirmed: y })), j.post(f, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (w) => w || o(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: d?.monthly ? a("For :customer. May have now: :limit. Used this month: :count.", { customer: s.name, limit: z(d.limit, !0), count: d.total }) : d ? a("For :customer. May have now: :limit. Has: :count.", { customer: s.name, limit: z(d.limit), count: Q(d) }) : a("For :customer. Now: :state.", { customer: s.name, state: x ? x.days : G(c?.on === !0) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: v, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "to", label: a(d ? "May have" : "Set to"), help: x && a("It counts for grace that begins later. For grace that is running, change its end date."), error: h.to, children: /* @__PURE__ */ e.jsxs(t.Select, { value: j.data.to, onValueChange: (w) => j.setData("to", w), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          c ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
            d && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: p === null ? a("Same as everyone (:default)", { default: u }) : a("As in their plan, :plan (:default)", { plan: p, default: u }) })
        ] })
      ] }) }),
      j.data.to === "number" && /* @__PURE__ */ e.jsx(S, { id: "value", label: x ? a("How many days") : d?.monthly ? a("How many per month") : a("How many"), error: h.value, children: /* @__PURE__ */ e.jsx(
        t.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: j.data.value,
          "aria-invalid": h.value !== void 0,
          onChange: (w) => j.setData("value", w.target.value)
        }
      ) }),
      j.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        S,
        {
          id: "until",
          label: a("Last day"),
          error: h.until,
          help: j.data.until === null ? a("It stays until staff change it.") : p === null ? a("After that it is the same as everyone again: :default.", { default: u }) : a("After that their plan counts again, :plan: :default.", { plan: p, default: u }),
          children: [
            j.data.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: j.data.until, invalid: h.until !== void 0, onChange: (w) => j.setData("until", w ?? r) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: j.data.until === null, onCheckedChange: (w) => j.setData("until", w ? null : r) }),
              /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      d && /* @__PURE__ */ e.jsx(be, { impact: y, labels: i, amounts: l }),
      /* @__PURE__ */ e.jsx(R, { value: j.data.reason, onChange: (w) => j.setData("reason", w), error: h.reason }),
      /* @__PURE__ */ e.jsx(F, { message: h.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: j.processing || y === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function da() {
  const s = b.useForm({ name: "" }), n = (r) => {
    r.preventDefault(), s.post(N("workspaces"));
  };
  return /* @__PURE__ */ e.jsxs("form", { onSubmit: n, className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(S, { id: "name", label: a("Name"), error: s.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, autoComplete: "organization", value: s.data.name, "aria-invalid": s.errors.name !== void 0, onChange: (r) => s.setData("name", r.target.value) }) }),
    /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: s.processing, children: a("Make workspace") }) })
  ] });
}
function as({ name: s, workspaces: n, more: r, things: i, waiting: l, creating: o }) {
  const d = i.every((x) => x.total === 0);
  return n.length === 0 ? /* @__PURE__ */ e.jsx(ss, { name: s, creating: o }) : /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Hello, :name", { name: s }) }),
    l && /* @__PURE__ */ e.jsxs(P, { children: [
      a("Something is not in use. Nothing is lost."),
      " ",
      /* @__PURE__ */ e.jsx(b.Link, { href: N("usage"), className: "saas:font-medium saas:underline saas:underline-offset-4", children: a("See what you use") })
    ] }),
    i.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: i.map((x) => /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: x.label }),
        d && x.create && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Your workspace is ready. This is where to start.") })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:flex saas:flex-wrap saas:items-center saas:justify-between saas:gap-3", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: Q(x) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:gap-2", children: [
          x.list && x.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: x.list, children: a("Open") }) }),
          x.create && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(b.Link, { href: x.create, children: [
            /* @__PURE__ */ e.jsx(ce, { "aria-hidden": "true" }),
            a("Add")
          ] }) })
        ] })
      ] })
    ] }, x.key)) }),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Your workspaces") }) }),
      /* @__PURE__ */ e.jsxs("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: [
        n.map((x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(b.Link, { href: N(`workspaces/${x.id}`), className: "saas:flex saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:hover:bg-muted/50", children: [
          /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:text-sm saas:font-medium saas:[overflow-wrap:anywhere]", children: x.name }),
            /* @__PURE__ */ e.jsx("span", { className: "saas:text-xs saas:text-muted-foreground", children: E(x.role) })
          ] }),
          !x.active && /* @__PURE__ */ e.jsx(K, { ...x }),
          /* @__PURE__ */ e.jsx(Re, { "aria-hidden": "true", className: "saas:size-4 saas:shrink-0 saas:text-muted-foreground" })
        ] }) }, x.id)),
        r > 0 && /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx(b.Link, { href: N("workspaces"), className: "saas:block saas:px-6 saas:py-3 saas:text-sm saas:hover:bg-muted/50", children: a("And :count more", { count: r }) }) })
      ] })
    ] })
  ] });
}
function ss({ name: s, creating: n }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:flex saas:w-full saas:max-w-lg saas:flex-col saas:gap-6 saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Home") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Welcome, :name", { name: s }), description: n.may ? a("Start with a workspace. That is where your things are kept, and where you work on them, alone or with others.") : void 0 }),
    n.may ? /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Make your first workspace") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(da, {}) })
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
function ts({ query: s, invoices: n, may: r }) {
  t.useBreadcrumbs([{ label: a("Invoices") }]);
  const i = (l) => {
    const o = { ...s, ...l };
    b.router.get(N("saas/invoices"), { ...o.search && { search: o.search }, ...o.status && { status: o.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Invoices") }),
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
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: n, empty: s.search || s.status ? a("No invoice matches this.") : a("No invoices yet."), columns: [
      {
        label: a("Number"),
        cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/invoices/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.number }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:lg:min-w-40 saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(we, { customer: l.customer, link: r.customers }) })
        ] })
      },
      ...la((l) => N(`saas/invoices/${l.id}/print`))
    ] }) })
  ] });
}
function W({ title: s, action: n, destructive: r = !1, ready: i = !0, back: l = a("Cancel"), more: o, onClose: d, send: x, children: c }) {
  const [u, p] = D.useState(!1), [f, j] = D.useState(), h = () => {
    p(!0), x({ preserveScroll: !0, onSuccess: d, onError: (m) => j(Object.values(m)[0]), onFinish: () => p(!1) });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (m) => m || d(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: s }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: c })
    ] }),
    o,
    /* @__PURE__ */ e.jsx(F, { message: f }),
    /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: d, children: l }),
      /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: r ? "destructive" : "default", disabled: u || !i, onClick: h, children: n })
    ] })
  ] }) });
}
function ns({ invoice: s, customer: n, payments: r, proof: i, may: l }) {
  t.useBreadcrumbs([{ label: a("Invoices"), href: N("saas/invoices") }, { label: s.number }]);
  const [o, d] = D.useState(!1), [x, c] = D.useState(""), u = N(`saas/invoices/${s.id}`), p = (f, j, h) => f ? [[j, h]] : [];
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s.number, description: ne(s), actions: /* @__PURE__ */ e.jsx(he, { href: `${u}/print`, number: s.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invoice") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-6", children: [
          /* @__PURE__ */ e.jsx(Ne, { facts: [
            [a("Status"), /* @__PURE__ */ e.jsx(te, { state: s.state })],
            [a("Customer"), /* @__PURE__ */ e.jsx(we, { customer: n, link: l.customers })],
            [a("Invoice date"), I(s.issued)],
            [a("Due date"), I(s.due)],
            ...p(s.paid, a("Paid on"), I(s.paid ?? "")),
            ...p(s.voided, a("Void since"), I(s.voided ?? "")),
            ...p(s.status === "paid" && !s.end, a("Period"), a("After the one they have")),
            ...p(s.credited, a("Credited to a later invoice"), H(s.credited, s.currency))
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:border-t saas:border-border saas:pt-6", children: /* @__PURE__ */ e.jsx(Se, { invoice: s }) })
        ] }),
        l.void && /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => d(!0), children: a("Make it void") }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Payments") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
          r.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("No payments yet.") }) : /* @__PURE__ */ e.jsx(Va, { list: r, link: l.payments ? (f) => N(`saas/payments/${f}`) : void 0 }),
          i && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("Is the money in the bank already? Ask the customer to send the proof on their invoice page, then approve it under Payments.") })
        ] })
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsxs(
      W,
      {
        title: a("Make :number void?", { number: s.number }),
        action: a("Make it void"),
        destructive: !0,
        onClose: () => d(!1),
        more: /* @__PURE__ */ e.jsx(R, { value: x, onChange: c }),
        send: (f) => b.router.post(`${u}/void`, { reason: x }, f),
        children: [
          a("It keeps its number, and nobody can pay it any more. This can't be undone."),
          " ",
          s.renews && a("It is for the next period: while the plan goes on, a new invoice is made for that within minutes, with the price of now.")
        ]
      }
    )
  ] });
}
function rs({ title: s, text: n, invitation: r }) {
  const [i, l] = D.useState(!1), [o, d] = D.useState(), x = () => {
    l(!0), b.router.post(r?.accept ?? "", {}, { onError: (c) => d(Object.values(c)[0]), onFinish: () => l(!1) });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:mx-auto saas:w-full saas:max-w-lg saas:py-4 saas:md:py-12", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { className: "saas:text-xl saas:[overflow-wrap:anywhere]", children: s }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r ? `${a(":name would like to work with you there.", { name: r.by })} ${r.role === "admin" ? a("As a workspace admin you can add and delete things, and invite people.") : a("As a member you can see and edit what is in it.")}` : n })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
        /* @__PURE__ */ e.jsx(F, { message: o }),
        /* @__PURE__ */ e.jsx("div", { children: r ? /* @__PURE__ */ e.jsx(t.Button, { disabled: i, onClick: x, children: a("Accept the invitation") }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: N(""), children: a("To the first page") }) }) })
      ] })
    ] })
  ] });
}
function is({ url: s, invoices: n }) {
  return t.useBreadcrumbs([{ label: a("Invoices") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Invoices") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Your invoices"), description: a("Nobody else in your workspaces sees them.") }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: n, empty: a("No invoices yet."), columns: [{ label: a("Number"), cell: (r) => /* @__PURE__ */ e.jsx(b.Link, { href: `${s}/${r.id}`, className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.number }) }, ...la((r) => `${s}/${r.id}/print`)] }) })
  ] });
}
function ls({ invoice: s, shorter: n, list: r, payment: i, history: l, takesProof: o, midtrans: d, maxKilobytes: x, ask: c, impersonating: u }) {
  t.useBreadcrumbs([{ label: a("Invoices"), href: r }, { label: s.number }]);
  const p = `${r}/${s.id}`, f = H(s.total, s.currency), j = l.reduce((k, B) => k + B.refunded, 0), h = s.state === "review", m = s.status === "open" && !h, y = m && i?.status === "failed", v = o ? i?.account : null, w = /* @__PURE__ */ e.jsx("a", { href: `mailto:${c}`, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: c });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.number }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: s.number, description: ne(s), actions: /* @__PURE__ */ e.jsx(he, { href: `${p}/print`, number: s.number }) }),
    u && /* @__PURE__ */ e.jsx(P, { children: a("You are using the panel as someone else, so you can only look.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
          /* @__PURE__ */ e.jsxs("dl", { className: "saas:flex saas:flex-wrap saas:items-start saas:justify-between saas:gap-x-8 saas:gap-y-4", children: [
            /* @__PURE__ */ e.jsxs("div", { children: [
              /* @__PURE__ */ e.jsx("dt", { className: "saas:text-sm saas:text-muted-foreground", children: a(m ? "Amount due" : "Total") }),
              /* @__PURE__ */ e.jsx("dd", { className: `saas:text-3xl saas:font-semibold saas:tracking-tight saas:tabular-nums ${s.status === "void" ? "saas:text-muted-foreground saas:line-through" : ""}`, children: f })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-x-8 saas:gap-y-4 saas:text-sm", children: [
              m && /* @__PURE__ */ e.jsxs("div", { children: [
                /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a("Due date") }),
                /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1 saas:font-medium", children: I(s.due) })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { children: [
                /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: a("Status") }),
                /* @__PURE__ */ e.jsx("dd", { className: "saas:mt-1", children: /* @__PURE__ */ e.jsx(te, { state: s.state }) })
              ] })
            ] })
          ] }),
          y && /* @__PURE__ */ e.jsxs(P, { children: [
            /* @__PURE__ */ e.jsx("p", { children: a("We could not accept the proof you sent.") }),
            i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message })
          ] }),
          /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: g() }),
          !y && i?.message && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: i.message }),
          i?.hasProof && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", className: "saas:w-fit", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${p}/proof`, target: "_blank", rel: "noopener", children: a("See the proof you sent") }) })
        ] }),
        (d.offered || o) && /* @__PURE__ */ e.jsxs(t.CardContent, { className: `saas:grid saas:gap-6 saas:border-t saas:border-border saas:pt-6 ${d.offered && o ? "saas:lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] saas:lg:gap-8" : ""}`, children: [
          d.offered && /* @__PURE__ */ e.jsx(os, { url: `${p}/midtrans`, total: f, state: d.state, disabled: u }),
          o && /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "transfer", className: d.offered ? "saas:grid saas:content-start saas:gap-6 saas:max-lg:border-t saas:max-lg:border-border saas:max-lg:pt-6 saas:lg:border-l saas:lg:border-border saas:lg:pl-8" : "saas:grid saas:gap-6 saas:lg:grid-cols-2 saas:lg:gap-8", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:content-start saas:gap-4", children: [
              /* @__PURE__ */ e.jsx(ca, { id: "transfer", title: a("Bank transfer"), children: a("Transfer exactly this amount, with the invoice number as the message.") }),
              v && /* @__PURE__ */ e.jsxs("dl", { className: "saas:grid saas:gap-1 saas:text-sm", children: [
                /* @__PURE__ */ e.jsx(ee, { label: a("Bank"), children: v.bank }),
                /* @__PURE__ */ e.jsx(ee, { label: a("Account number"), copy: v.number, children: v.number }),
                /* @__PURE__ */ e.jsx(ee, { label: a("Account holder"), children: v.holder }),
                /* @__PURE__ */ e.jsx(ee, { label: a("Amount"), copy: String(s.total), children: f }),
                /* @__PURE__ */ e.jsx(ee, { label: a("Transfer message"), copy: s.number, children: s.number })
              ] }),
              v?.instructions && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:whitespace-pre-line saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: v.instructions })
            ] }),
            !u && /* @__PURE__ */ e.jsx(ds, { url: `${p}/proof`, maxKilobytes: x })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-6", children: [
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Details") }) }),
          /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
            /* @__PURE__ */ e.jsx(Se, { invoice: s }),
            n > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: n }) }),
            m && s.credit > 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("If you pay later than the invoice date, the new period is shorter by the days of your current plan that you used until then.") })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs(t.Card, { children: [
          /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("History") }) }),
          /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(cs, { invoice: s, history: l }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "saas:text-sm saas:text-muted-foreground", children: [
      a("Questions about this invoice?"),
      " ",
      w
    ] })
  ] });
  function g() {
    switch (!0) {
      case (s.status === "paid" && j > 0):
        return a("We received your payment, and refunded :amount.", { amount: H(j, s.currency) });
      case (s.status === "paid" && !s.end):
        return a("We received your payment. Your next period of :plan starts when the current one ends.", { plan: s.plan });
      case s.status === "paid":
        return a("We received your payment. You have :plan until :day.", { plan: s.plan, day: I(s.end ?? "") });
      case (h && i?.status === "review" && d.state !== "review"):
        return a("We received your proof on :day. We check whether the money is there, and send you an email.", { day: I(i?.day ?? "") });
      case h:
        return a("We are checking your payment through Midtrans. You need not do anything, and please do not pay again.");
      case s.status === "void":
        return a("This invoice is no longer valid. Do not pay it.");
      case (d.offered && o):
        return a("Choose one way to pay: online, and your plan starts by itself, or by bank transfer, and it starts when we have checked your proof.");
      case d.offered:
        return a("Pay online, and your plan starts by itself, mostly within a few minutes.");
      case o:
        return a("Transfer the amount, then send us the proof. Your plan starts when we have checked it.");
      default:
        return a("You can't send another proof here. Contact us about this invoice.");
    }
  }
}
function ca({ id: s, title: n, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
    /* @__PURE__ */ e.jsx("h2", { id: s, className: "saas:text-[15px] saas:font-semibold", children: n }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: r })
  ] });
}
function os({ url: s, total: n, state: r, disabled: i }) {
  const l = b.useForm({});
  return /* @__PURE__ */ e.jsxs("section", { "aria-labelledby": "online", className: "saas:grid saas:content-start saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(ca, { id: "online", title: a("Pay online"), children: a("With QRIS, an e-wallet, a virtual account or a card, on the page of Midtrans.") }),
    r === "chosen" && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("We are waiting for your payment. Did you pay already? Then it can take a few minutes, and you need not do anything.") }),
    l.errors.midtrans && /* @__PURE__ */ e.jsx(P, { children: l.errors.midtrans }),
    /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:w-full saas:whitespace-normal saas:sm:w-fit", disabled: i || l.processing, onClick: () => l.post(s, { preserveScroll: !0 }), children: r === null ? a("Pay :amount", { amount: n }) : a("Open the payment page again") })
  ] });
}
const Ie = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
function ds({ url: s, maxKilobytes: n }) {
  const r = b.useForm({ proof: null }), i = r.data.proof, [l, o] = D.useState(null), [d, x] = D.useState(!1), c = (h) => Math.max(0.1, Math.round(h / 104857.6) / 10), u = c(n * 1024), p = i === null ? void 0 : i.type !== "" && !Ie.includes(i.type) ? a("Choose a JPG, PNG, WebP or PDF.") : i.size > n * 1024 ? a("This file is too large. It can have :size MB at most.", { size: u }) : void 0;
  D.useEffect(() => {
    const h = i?.type.startsWith("image/") ? URL.createObjectURL(i) : null;
    return o(h), () => {
      h && URL.revokeObjectURL(h);
    };
  }, [i]);
  const f = (h) => {
    !h || r.processing || (r.clearErrors(), r.setData("proof", h));
  }, j = (h, m) => {
    h.preventDefault(), x(m);
  };
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:grid saas:content-start saas:gap-3", onSubmit: (h) => {
    h.preventDefault(), r.post(s, { preserveScroll: !0, forceFormData: !0 });
  }, children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "proof", children: a("Proof of transfer") }),
    /* @__PURE__ */ e.jsxs(
      "label",
      {
        onDragOver: (h) => j(h, !0),
        onDragLeave: (h) => j(h, !1),
        onDrop: (h) => {
          j(h, !1), f(h.dataTransfer.files[0]);
        },
        className: `saas:flex saas:min-h-24 saas:cursor-pointer saas:items-center saas:gap-4 saas:rounded-md saas:border saas:border-dashed saas:p-4 saas:text-sm saas:hover:bg-muted/50 saas:has-focus-visible:outline-2 saas:has-focus-visible:outline-offset-2 saas:has-focus-visible:outline-foreground ${d ? "saas:border-foreground saas:bg-muted" : "saas:border-muted-foreground/50"}`,
        children: [
          /* @__PURE__ */ e.jsx("input", { id: "proof", type: "file", accept: Ie.join(","), "aria-describedby": "proof-help", className: "saas:sr-only", onChange: (h) => f(h.target.files?.[0]) }),
          l ? /* @__PURE__ */ e.jsx("img", { src: l, alt: "", className: "saas:size-16 saas:shrink-0 saas:rounded-sm saas:object-cover" }) : i ? /* @__PURE__ */ e.jsx(Ba, { "aria-hidden": "true", className: "saas:size-8 saas:shrink-0 saas:text-muted-foreground" }) : /* @__PURE__ */ e.jsx(Aa, { "aria-hidden": "true", className: "saas:size-5 saas:shrink-0 saas:text-muted-foreground" }),
          /* @__PURE__ */ e.jsxs("span", { className: "saas:grid saas:min-w-0 saas:gap-0.5", children: [
            /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:[overflow-wrap:anywhere]", children: i ? i.name : a("Choose a file, or drop it here") }),
            /* @__PURE__ */ e.jsx("span", { id: "proof-help", className: "saas:text-muted-foreground", children: i ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              a(":size MB", { size: c(i.size) }),
              " · ",
              /* @__PURE__ */ e.jsx("span", { className: "saas:underline saas:underline-offset-4", children: a("Choose another file") })
            ] }) : a("JPG, PNG, WebP or PDF, :size MB at most.", { size: u }) })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ e.jsx(F, { message: p ?? r.errors.proof }),
    /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: i ? "default" : "outline", className: "saas:w-full saas:sm:w-fit", disabled: r.processing || i === null || p !== void 0, children: a("Send the proof") })
  ] });
}
function ee({ label: s, copy: n, children: r }) {
  const [i, l] = D.useState(!1), o = async (d) => {
    await navigator.clipboard?.writeText(d), l(!0), window.setTimeout(() => l(!1), 1500);
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:min-h-8 saas:grid-cols-[7.5rem_minmax(0,1fr)_2rem] saas:items-center saas:gap-x-2", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums saas:[overflow-wrap:anywhere]", children: r }),
    n !== void 0 && /* @__PURE__ */ e.jsx("dd", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": i ? a("Copied") : a("Copy :text", { text: r }), onClick: () => o(n), children: i ? /* @__PURE__ */ e.jsx(Da, {}) : /* @__PURE__ */ e.jsx($a, {}) }) })
  ] });
}
function cs({ invoice: s, history: n }) {
  const r = ({ method: l, status: o }) => {
    const d = l === "midtrans";
    switch (o) {
      case "paid":
        return a(d ? "Paid online" : "Paid by bank transfer");
      case "review":
        return a(d ? "Payment in review" : "Proof sent, in review");
      case "refunded":
        return a("Payment refunded");
      default:
        return a(d ? "Payment not accepted" : "Proof not accepted");
    }
  }, i = [
    { what: a("Invoice issued"), when: s.issued },
    ...[...n].reverse().map((l) => ({ what: r(l), when: l.day, more: l.refunded > 0 ? a("Refunded: :amount", { amount: H(l.refunded, l.currency) }) : void 0 })),
    ...s.status === "void" ? [{ what: a("No longer valid") }] : []
  ];
  return /* @__PURE__ */ e.jsx("ol", { className: "saas:ml-1 saas:text-sm", children: i.map(({ what: l, when: o, more: d }, x) => /* @__PURE__ */ e.jsxs("li", { className: "saas:relative saas:border-l saas:border-border saas:pb-5 saas:pl-5 saas:last:border-transparent saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", className: `saas:absolute saas:top-1.5 saas:-left-1 saas:size-2 saas:rounded-full ${x === i.length - 1 ? "saas:bg-foreground" : "saas:bg-muted-foreground"}` }),
    /* @__PURE__ */ e.jsx("p", { className: "saas:font-medium", children: l }),
    o && /* @__PURE__ */ e.jsx("p", { className: "saas:text-muted-foreground", children: I(o) }),
    d && /* @__PURE__ */ e.jsx("p", { children: d })
  ] }, x)) });
}
function hs({ workspaces: s, creating: n }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const [r, i] = D.useState(!1);
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: a("Workspaces"),
        description: n.why ?? a("Where your things are kept, and who works on them with you."),
        primary: n.may && /* @__PURE__ */ e.jsxs(t.Button, { onClick: () => i(!0), children: [
          /* @__PURE__ */ e.jsx(ce, { "aria-hidden": "true" }),
          a("New workspace")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: s, empty: a("You are not in a workspace yet."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(b.Link, { href: N(`workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Your role"), cell: (l) => E(l.role) },
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(K, { ...l }) }
    ] }) }),
    /* @__PURE__ */ e.jsx(t.Dialog, { open: r, onOpenChange: i, children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
      /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
        /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("New workspace") }),
        /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("Name it after your company or your project. You can change the name later.") })
      ] }),
      /* @__PURE__ */ e.jsx(da, {})
    ] }) })
  ] });
}
function us({ url: s, workspace: n, owner: r, people: i, invitations: l, may: o }) {
  const [d, x] = D.useState(null), c = () => x(null), u = { by: null, promote: !1, demote: !1, remove: !1, offered: !1, invited: [] }, p = { ...i, rows: i.page === 1 ? [{ id: 0, ...r, ...u }, ...i.rows] : i.rows, total: i.total + 1 }, f = (h) => [
    ...h.promote ? [{ label: a("Make workspace admin"), what: "promote" }] : [],
    ...h.demote ? [{ label: a("Make member"), what: "demote" }] : [],
    ...h.offered ? [{ label: a("Withdraw the offer"), what: "withdraw" }] : o.offer && h.id > 0 ? [{ label: a("Offer the workspace"), what: "offer" }] : [],
    ...h.remove ? [{ label: a("Remove from the workspace"), what: "remove" }] : []
  ], j = p.rows.some((h) => f(h).length > 0);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:flex saas:items-center saas:justify-between saas:gap-3 saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("People") }),
        o.invite && /* @__PURE__ */ e.jsxs(t.Button, { size: "sm", onClick: () => x({ what: "invite" }), children: [
          /* @__PURE__ */ e.jsx(Oa, { "aria-hidden": "true" }),
          a("Invite someone")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(L, { list: p, empty: null, columns: [
        { label: a("Person"), cell: (h) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(ms, { ...h }),
          h.by && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a("Invited by :name", { name: h.by }) })
        ] }) },
        { label: a("Role"), cell: (h) => /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:flex-wrap saas:items-center saas:justify-end saas:gap-2", children: [
          E(h.role),
          h.offered && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Workspace offered") })
        ] }) },
        ...j ? [{
          label: a("Actions"),
          action: !0,
          cell: (h) => f(h).length > 0 && /* @__PURE__ */ e.jsx(Pe, { of: h.name, items: f(h).map(({ label: m, what: y }) => ({ label: m, destructive: y === "remove", onSelect: () => x({ what: y, who: h }) })) })
        }] : []
      ] })
    ] }),
    l !== null && l.total > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Invitations") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Sent, and not accepted yet.") })
      ] }),
      /* @__PURE__ */ e.jsx(L, { list: l, empty: null, columns: [
        { label: a("Email address"), cell: (h) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: h.email }) },
        { label: a("Role"), cell: (h) => E(h.role) },
        { label: a("Invited by"), cell: (h) => h.by },
        { label: a("Works until"), cell: (h) => h.expired ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Expired") }) : I(h.until) },
        {
          label: a("Actions"),
          action: !0,
          cell: (h) => h.remove && /* @__PURE__ */ e.jsx(Pe, { of: h.email, items: [
            ...o.invite ? [{ label: a("Send again"), onSelect: () => x({ what: "invite", email: h.email, role: h.role }) }] : [],
            { label: a("Withdraw"), destructive: !0, onSelect: () => x({ what: "revoke", invitation: h }) }
          ] })
        }
      ] })
    ] }),
    d?.what === "invite" && /* @__PURE__ */ e.jsx(xs, { url: s, admin: o.inviteAdmin, email: d.email ?? "", role: d.role ?? "member", onClose: c }),
    d?.what === "revoke" && /* @__PURE__ */ e.jsx(W, { title: a("Withdraw the invitation?"), action: a("Withdraw"), onClose: c, send: (h) => b.router.delete(`${s}/people/${d.invitation.id}`, h), children: a("The link that :email got stops working.", { email: d.invitation.email }) }),
    d?.what === "remove" && /* @__PURE__ */ e.jsxs(W, { title: a("Remove :name?", { name: d.who.name }), action: a("Remove from the workspace"), destructive: !0, onClose: c, send: (h) => b.router.delete(`${s}/people/${d.who.id}`, h), children: [
      a("They can no longer open :workspace, from now on. What they made stays. They get an email about it.", { workspace: n }),
      $e(d.who.invited)
    ] }),
    d?.what === "promote" && /* @__PURE__ */ e.jsx(W, { title: a("Make :name a workspace admin?", { name: d.who.name }), action: a("Make workspace admin"), onClose: c, send: (h) => b.router.put(`${s}/people/${d.who.id}`, { role: "admin" }, h), children: a("They can then add and delete things, and invite and remove members.") }),
    d?.what === "demote" && /* @__PURE__ */ e.jsxs(W, { title: a("Make :name a member?", { name: d.who.name }), action: a("Make member"), onClose: c, send: (h) => b.router.put(`${s}/people/${d.who.id}`, { role: "member" }, h), children: [
      a("They can still see and edit, and no longer add, delete or invite."),
      $e(d.who.invited)
    ] }),
    d?.what === "offer" && /* @__PURE__ */ e.jsx(W, { title: a("Offer :workspace to :name?", { workspace: n, name: d.who.name }), action: a("Send the offer"), onClose: c, send: (h) => b.router.post(`${s}/offer`, { member: d.who.id }, h), children: a("They get an email. When they take it over, the workspace and everything in it are theirs and count for their account. You stay in it as a workspace admin. Until then nothing changes, and you can withdraw the offer.") }),
    d?.what === "withdraw" && /* @__PURE__ */ e.jsx(W, { title: a("Withdraw the offer?"), action: a("Withdraw"), onClose: c, send: (h) => b.router.delete(`${s}/offer`, h), children: a("You stay the owner. :name can no longer take the workspace over.", { name: d.who.name }) })
  ] });
}
const $e = (s) => s.length > 0 && ` ${a("Open invitations they sent are withdrawn: :emails.", { emails: s.join(", ") })}`;
function Pe({ of: s, items: n }) {
  return /* @__PURE__ */ e.jsxs(t.DropdownMenu, { children: [
    /* @__PURE__ */ e.jsx(t.DropdownMenuTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Actions for :name", { name: s }), children: /* @__PURE__ */ e.jsx(Pa, {}) }) }),
    /* @__PURE__ */ e.jsx(t.DropdownMenuContent, { align: "end", children: n.map(({ label: r, destructive: i, onSelect: l }) => /* @__PURE__ */ e.jsx(t.DropdownMenuItem, { variant: i ? "destructive" : "default", onSelect: l, children: r }, r)) })
  ] });
}
function ms({ name: s, email: n, you: r }) {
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
function xs({ url: s, admin: n, onClose: r, ...i }) {
  const l = b.useForm({ email: i.email, role: i.role }), o = (d) => {
    d.preventDefault(), l.post(`${s}/invitations`, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (d) => d || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Invite someone") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("They get an email with a link that works once, for 7 days, and only for this address.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: o, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "email", label: a("Email address"), error: l.errors.email, children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, maxLength: 255, autoComplete: "off", value: l.data.email, "aria-invalid": l.errors.email !== void 0, onChange: (d) => l.setData("email", d.target.value) }) }),
      n && /* @__PURE__ */ e.jsx(S, { id: "role", label: a("Role"), error: l.errors.role, help: l.data.role === "admin" ? a("Can also add, delete, and invite people.") : a("Can see and edit what is in the workspace."), children: /* @__PURE__ */ e.jsxs(t.Select, { value: l.data.role, onValueChange: (d) => l.setData("role", d), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "role", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "member", children: E("member") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "admin", children: E("admin") })
        ] })
      ] }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing, children: a("Send the invitation") })
      ] })
    ] })
  ] }) });
}
function ps({ workspace: s, role: n, owner: r, people: i, invitations: l, invited: o, offer: d, things: x, may: c }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: N("workspaces") }, { label: s.name }]);
  const [u, p] = D.useState(null), [f, j] = D.useState(), h = N(`workspaces/${s.id}`), m = () => p(null), y = { preserveScroll: !0, onError: (v) => j(Object.values(v)[0]) };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: N("workspaces"), label: a("Back to workspaces") },
        description: a("You are here as: :role", { role: E(n) }),
        menu: [
          ...c.rename ? [{ label: a("Rename"), icon: /* @__PURE__ */ e.jsx(Fa, {}), onSelect: () => p("rename") }] : [],
          ...c.switchOff ? [{ label: a("Switch off"), icon: /* @__PURE__ */ e.jsx(qe, {}), onSelect: () => p("off") }] : [],
          ...c.leave ? [{ label: a("Leave"), icon: /* @__PURE__ */ e.jsx(Ha, {}), onSelect: () => p("leave") }] : [],
          ...c.delete ? [{ label: a("Delete"), icon: /* @__PURE__ */ e.jsx(aa, {}), destructive: !0, onSelect: () => p("delete") }] : []
        ],
        children: !s.active && /* @__PURE__ */ e.jsx(K, { ...s })
      }
    ),
    s.why && /* @__PURE__ */ e.jsxs(P, { children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        s.why,
        " ",
        a("Until then everything here can be seen, exported and deleted, but not changed.")
      ] }),
      c.switchOn && /* @__PURE__ */ e.jsx(t.Button, { size: "sm", className: "saas:mt-3", onClick: () => b.router.post(`${h}/switch`, { on: !0 }, y), children: a("Switch on") })
    ] }),
    d && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(":name offers you this workspace", { name: d.by }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Take it over, and it is yours with everything in it: :contents. It then counts for your account. The offer stands until :day.", { contents: d.contents, day: I(d.until) }) })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx(t.Button, { onClick: () => p("take-over"), children: a("Take it over") }) })
    ] }),
    /* @__PURE__ */ e.jsx(F, { message: f }),
    x.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What is in it") }) }),
      /* @__PURE__ */ e.jsx("ul", { className: "saas:divide-y saas:divide-border saas:border-t saas:border-border", children: x.map((v) => /* @__PURE__ */ e.jsxs("li", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-3 saas:px-6 saas:py-3 saas:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "saas:min-w-0 saas:flex-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium", children: v.label }),
          /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: v.total === 0 ? a("Nothing here yet.") : Q(v) })
        ] }),
        v.list && v.total > 0 && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: v.list, children: a("Open") }) }),
        v.create && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e.jsxs(b.Link, { href: v.create, children: [
          /* @__PURE__ */ e.jsx(ce, { "aria-hidden": "true" }),
          a("Add")
        ] }) })
      ] }, v.key)) })
    ] }),
    /* @__PURE__ */ e.jsx(us, { url: h, workspace: s.name, owner: r, people: i, invitations: l, may: c }),
    u === "rename" && /* @__PURE__ */ e.jsx(fs, { name: s.name, url: h, onClose: m }),
    u === "off" && /* @__PURE__ */ e.jsx(W, { title: a("Switch :name off?", { name: s.name }), action: a("Switch off"), onClose: m, send: (v) => b.router.post(`${h}/switch`, { on: !1 }, v), children: a("The workspace and everything in it go out of use. Nothing is deleted, and you can switch it on again while there is room for it.") }),
    u === "leave" && /* @__PURE__ */ e.jsxs(W, { title: a("Leave :name?", { name: s.name }), action: a("Leave"), destructive: !0, onClose: m, send: (v) => b.router.post(`${h}/leave`, {}, v), children: [
      a("You can no longer open it, and what you made stays there. To come back, somebody has to invite you again."),
      o.length > 0 && ` ${a("Open invitations you sent are withdrawn: :emails.", { emails: o.join(", ") })}`
    ] }),
    u === "take-over" && /* @__PURE__ */ e.jsx(W, { title: a("Take over :name?", { name: s.name }), action: a("Take it over"), onClose: m, send: (v) => b.router.post(`${h}/take-over`, {}, v), children: a("You become the owner, and :name stays in it as a workspace admin. Open invitations for new workspace admins are withdrawn.", { name: r.name }) }),
    u === "delete" && /* @__PURE__ */ e.jsx(W, { title: a("Delete :name?", { name: s.name }), action: a("Delete"), destructive: !0, onClose: m, send: (v) => b.router.delete(h, v), children: a("Only an empty workspace can be deleted. The people in it lose their access to it. This cannot be undone.") })
  ] });
}
function fs({ name: s, url: n, onClose: r }) {
  const i = b.useForm({ name: s }), l = (o) => {
    o.preventDefault(), i.put(n, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (o) => o || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Rename the workspace") }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("Everyone in it sees the new name. Links to it keep working.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: l, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "name", label: a("Name"), error: i.errors.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 255, value: i.data.name, "aria-invalid": i.errors.name !== void 0, onChange: (o) => i.setData("name", o.target.value) }) }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: i.processing, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function js({ query: s, payments: n }) {
  t.useBreadcrumbs([{ label: a("Payments") }]);
  const r = (i) => {
    const l = { ...s, ...i };
    b.router.get(N("saas/payments"), { ...l.search && { search: l.search }, ...l.status && { status: l.status } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Payments") }),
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
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: n, empty: s.search || s.status ? a("No payment matches this.") : a("No payments yet."), columns: [
      {
        label: a("Invoice"),
        cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/payments/${i.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: i.invoice }),
          /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:whitespace-normal saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(we, { customer: i.customer, link: !1 }) })
        ] })
      },
      { label: a("Description"), cell: ne },
      { label: a("Amount"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:tabular-nums", children: H(i.amount, i.currency) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: ia(i.method) })
      ] }) },
      { label: a("Changed"), cell: (i) => I(i.day) },
      { label: a("Status"), cell: (i) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(Ce, { method: i.method, status: i.status }),
        i.refunded > 0 && i.status === "paid" && /* @__PURE__ */ e.jsx("div", { className: "saas:mt-1 saas:text-xs saas:text-muted-foreground", children: a("Refunded: :amount", { amount: H(i.refunded, i.currency) }) })
      ] }) }
    ] }) })
  ] });
}
function gs({ payment: s, customer: n, plan: r, labels: i, amounts: l, onClose: o }) {
  const d = N(`saas/payments/${s.id}/refund`), x = s.status === "review", c = b.useForm({ amount: String(s.left), end: "", reason: "" }), { data: u } = c, p = c.errors, f = { amount: O(u.amount), ...s.has && u.end && { end: u.end === "yes" } }, j = J(`${d}/impact`, { end: f.end === !0 }, c.errors), h = (m) => {
    m.preventDefault(), c.transform(({ reason: y }) => ({ ...f, refunded: s.refunded, reason: y, confirmed: j })), c.post(d, { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (m) => m || o(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Money back to :customer", { customer: n }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: s.method === "midtrans" ? a("Give the money back in Midtrans first. Here you only note that it went back, and the customer gets a mail.") : a("Send the money in your bank first. Here you only note that it went back, and the customer gets a mail.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: h, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(
        S,
        {
          id: "amount",
          label: a("How much went back"),
          error: p.amount,
          help: x ? a("All of it, as nobody approved this payment. They get nothing for it.") : a(":amount at most.", { amount: H(s.left, s.currency) }),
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
              readOnly: x,
              value: u.amount,
              "aria-invalid": p.amount !== void 0,
              onChange: (m) => c.setData("amount", m.target.value)
            }
          )
        }
      ),
      s.has && /* @__PURE__ */ e.jsx(
        S,
        {
          id: "end",
          label: a("What happens with the plan"),
          error: p.end,
          help: s.has === "next" ? a("This paid for the period after the one they have.") : s.has === "credit" ? a("They bought the plan they have now with credit from this payment.") : a("They have :plan now with this payment.", { plan: r }),
          children: /* @__PURE__ */ e.jsx(q, { id: "end", value: u.end, empty: a("Choose"), onChange: (m) => c.setData("end", m), options: s.has === "next" ? [["no", a("They keep the next period")], ["yes", a("The next period doesn't come, and the plan is cancelled")]] : [["no", a("They keep the plan")], ["yes", a("The plan ends now")]] })
        }
      ),
      (s.has === "now" || s.has === "credit") && u.end === "yes" && /* @__PURE__ */ e.jsx(be, { impact: j, labels: i, amounts: l }),
      /* @__PURE__ */ e.jsx(R, { value: u.reason, onChange: (m) => c.setData("reason", m), error: p.reason }),
      /* @__PURE__ */ e.jsx(F, { message: p.confirmed ?? p.refunded }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: o, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing || j === null || s.has !== null && u.end === "", children: a("Save") })
      ] })
    ] })
  ] }) });
}
function vs({ payment: s, invoice: n, shorter: r, customer: i, has: l, labels: o, amounts: d, may: x }) {
  t.useBreadcrumbs([{ label: a("Payments"), href: N("saas/payments") }, { label: s.invoice }]);
  const [c, u] = D.useState(null), [p, f] = D.useState(!1), [j, h] = D.useState(""), m = N(`saas/payments/${s.id}`), y = H(s.amount, s.currency), v = s.status === "review", w = s.midtrans, g = v && x.review && (w === null || w.replaces || w.came && !w.wentBack && w.ownMode && n.status === "open"), k = v && x.review && (w === null || w.stuck), B = s.left > 0 && x.refund;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.invoice }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Payment of :number", { number: s.invoice }), description: ne(s), actions: x.invoices && /* @__PURE__ */ e.jsx(he, { href: N(`saas/invoices/${n.id}/print`), number: n.number }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:items-start saas:gap-6 saas:lg:grid-cols-2", children: [
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a(v && !w ? "Is the money there?" : "Payment") }),
          v && !w && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Look in your bank for this amount. A proof alone shows no money.") }),
          v && w?.came && !w.wentBack && /* @__PURE__ */ e.jsx(t.CardDescription, { children: w.replaces ? a("This invoice was paid twice, and the first payment went back. Approve this one in its place, or give it back.") : n.status === "open" && w.ownMode ? a("The money is at Midtrans, and it could not be settled by itself. Approve it, or give it back.") : a("The money is at Midtrans, and this invoice can't be paid any more. Give it back.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(Ne, { facts: [
            [a("Status"), /* @__PURE__ */ e.jsx(Ce, { method: s.method, status: s.status })],
            [a("Amount"), y],
            ...s.refunded > 0 ? [[a("Refunded"), H(s.refunded, s.currency)]] : [],
            ...s.account ? [[a("To the account"), `${s.account.bank} ${s.account.number}, ${s.account.holder}`]] : [],
            [a("Customer"), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              x.customers ? /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/customers/${i.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: i.name }) : i.name,
              " (",
              i.email,
              ")"
            ] })],
            [a("Name on the invoice"), s.customer],
            [a("Invoice"), /* @__PURE__ */ e.jsxs("span", { className: "saas:inline-flex saas:items-center saas:gap-2", children: [
              x.invoices ? /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/invoices/${n.id}`), className: "saas:underline-offset-4 saas:hover:underline", children: n.number }) : n.number,
              /* @__PURE__ */ e.jsx(te, { state: n.state })
            ] })],
            ...n.end ? [[a("Paid until"), I(n.end)]] : []
          ] }),
          s.message && /* @__PURE__ */ e.jsx(S, { id: "said", label: a("What we told the customer"), children: /* @__PURE__ */ e.jsx("p", { id: "said", className: "saas:text-sm saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.message }) }),
          v && l && !w?.replaces && /* @__PURE__ */ e.jsx(P, { children: l.status === "grace" ? l.held ? a("The period of :plan is over, and they keep it while this waits. The new period follows on that one.", { plan: l.name }) : a("The period of :plan is over, and they keep it until :day. The new period follows on that one.", { plan: l.name, day: I(l.end ?? "") }) : n.renews ? a("They have :plan now, until :day. This is for the period after it, which starts then.", { plan: l.name, day: I(l.end ?? "") }) : l.end ? a("They have :plan now, until :day. Approving this starts the new plan at once, in its place.", { plan: l.name, day: I(l.end) }) : a("They have :plan now, without an end. Approving this starts the new plan at once, in its place.", { plan: l.name }) })
        ] }),
        r > 0 && /* @__PURE__ */ e.jsx(t.CardContent, { children: /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm", children: a("The new period is :count days shorter, as they kept their plan for that long after the last one ended.", { count: r }) }) }),
        (g || k || B) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: [
          g && /* @__PURE__ */ e.jsx(t.Button, { onClick: () => u("approve"), children: a("Approve") }),
          k && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => u("reject"), children: a("Reject") }),
          B && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => f(!0), children: a("Money went back") })
        ] })
      ] }),
      w ? /* @__PURE__ */ e.jsx(ys, { payment: s, online: w, waits: v }) : /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Proof") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { children: [
          s.proof === "picture" && /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, target: "_blank", rel: "noopener", children: /* @__PURE__ */ e.jsx("img", { src: `${m}/proof`, alt: a("The proof of :customer", { customer: i.name }), className: "saas:max-h-[36rem] saas:max-w-full saas:rounded-md saas:border saas:border-border" }) }),
          s.proof === "pdf" && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx("a", { href: `${m}/proof`, children: a("Download the PDF") }) }),
          s.proof === null && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: s.status === "pending" ? a("The customer has not sent one yet.") : a("There is none. The proof of a rejected payment is not kept.") })
        ] })
      ] })
    ] }),
    p && /* @__PURE__ */ e.jsx(gs, { payment: s, customer: i.name, plan: s.plan, labels: o, amounts: d, onClose: () => f(!1) }),
    c && /* @__PURE__ */ e.jsx(
      W,
      {
        title: c === "approve" ? a("Approve :amount?", { amount: y }) : a("Reject this payment?"),
        action: a(c === "approve" ? "Yes, the money is there" : "Reject"),
        destructive: c === "reject",
        onClose: () => u(null),
        more: /* @__PURE__ */ e.jsx(S, { id: "note", label: a(c === "approve" ? "Note for the customer (optional)" : "What is wrong"), help: a("The customer reads this in the mail and on the invoice."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "note", rows: 3, maxLength: 500, value: j, onChange: ($) => h($.target.value) }) }),
        send: ($) => b.router.post(`${m}/${c}`, { note: j }, $),
        children: c === "approve" && w?.replaces ? a("This payment takes the place of the one that went back. The plan of :customer stays as it is.", { customer: i.name }) : c === "approve" ? a(":customer gets :plan. This can't be undone here.", { customer: i.name, plan: s.plan }) : w ? a("Only when you are sure that nothing was paid. :customer can pay in another way then.", { customer: i.name }) : a(":customer can send another proof. This one is deleted.", { customer: i.name })
      }
    )
  ] });
}
function ys({ payment: s, online: n, waits: r }) {
  const i = n.amount && (Number(n.amount) !== s.amount || n.currency !== s.currency) ? H(Number(n.amount), n.currency ?? s.currency) : null, l = n.unrecorded || r && n.back !== 0;
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: "Midtrans" }) }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
      n.sandbox && /* @__PURE__ */ e.jsx(P, { children: a("This is a test in the sandbox of Midtrans: there is no real money.") }),
      n.stuck && /* @__PURE__ */ e.jsx(P, { children: a("Midtrans can't say what became of this payment. Look for the order there. If nothing was paid, reject it here.") }),
      r && !n.came && !n.stuck && /* @__PURE__ */ e.jsx(P, { children: a("Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.") }),
      n.came && i && /* @__PURE__ */ e.jsx(P, { children: a("Another amount came than the invoice asks: :amount.", { amount: i }) }),
      l && /* @__PURE__ */ e.jsxs(P, { children: [
        n.back === null ? a('Midtrans says that a part of this money went back. Look there how much, and note it here with "Money went back".') : a('Midtrans says that :amount of this money went back. Note it here with "Money went back".', { amount: H(n.back, s.currency) }),
        n.unrecorded && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " ",
          a("Until then they get no credit for it.")
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Ne, { facts: [
        [a("Status at Midtrans"), n.status ?? a("No way to pay chosen yet")],
        ...n.type ? [[a("Way to pay"), n.type.replaceAll("_", " ")]] : [],
        [a("Order at Midtrans"), n.order],
        ...n.transaction ? [[a("Transaction"), n.transaction]] : []
      ] })
    ] })
  ] });
}
const oe = () => a("Then you have what comes without a plan.");
function bs({ url: s, version: n, plan: r, renews: i, has: l, lost: o, products: d, may: x, labels: c, features: u, amounts: p, invoice: f, billTo: j, contact: h, impersonating: m }) {
  t.useBreadcrumbs([{ label: a("Plan") }]);
  const [y, v] = D.useState(null), w = d.some(({ prices: k }) => k.some(({ price: B }) => B > 0)) && !f?.waits && (!i || r?.then === "never"), g = r !== null && Object.keys(o).length > 0;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Plan") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Your plan"), description: a("It is for all the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    m && /* @__PURE__ */ e.jsx(P, { children: a("You are using the panel as someone else. Change a plan on the page of the customer.") }),
    f && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: f.waits ? a("We are looking at your payment") : a("You have an invoice to pay") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: f.waits ? a("You get an email about :number when we have checked it.", { number: f.number }) : a(":number: :total, by :day.", { number: f.number, total: H(f.total, f.currency), day: I(f.due) }) })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardFooter, { children: /* @__PURE__ */ e.jsx(t.Button, { variant: f.waits ? "outline" : "default", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: f.url, children: f.waits ? a("Open the invoice") : a("Pay") }) }) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: r?.name ?? a("You have no plan") }),
          r?.status === "trialing" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "success", children: a("On trial") }),
          r?.status === "grace" && /* @__PURE__ */ e.jsx(t.Badge, { variant: "warning", children: a("Period over") }),
          r?.cancelled && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Cancelled") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: r === null ? a("This is what you have without a plan.") : /* @__PURE__ */ e.jsx(ws, { plan: r, renews: i }) })
      ] }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
        /* @__PURE__ */ e.jsx(ha, { items: l }),
        g && /* @__PURE__ */ e.jsx(ua, { lost: o, labels: c, features: u, amounts: p, later: !0 })
      ] }),
      !m && (x.keep || x.cancel) && /* @__PURE__ */ e.jsxs(t.CardFooter, { className: "saas:gap-2", children: [
        x.keep && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => v({ what: "keep" }), children: r?.cancelled ? a("Don't cancel") : a("Undo the change") }),
        x.cancel && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", onClick: () => v({ what: "cancel" }), children: a("Cancel plan") })
      ] })
    ] }),
    d.length > 0 && /* @__PURE__ */ e.jsxs("section", { className: "saas:grid saas:gap-4", "aria-labelledby": "plans", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-1", children: [
        /* @__PURE__ */ e.jsx("h2", { id: "plans", className: "saas:text-lg saas:font-medium", children: a("All plans") }),
        w && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: /* @__PURE__ */ e.jsx(Ns, { contact: h }) })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-4 saas:sm:grid-cols-2 saas:xl:grid-cols-3", children: d.map((k) => /* @__PURE__ */ e.jsx(ks, { product: k, mine: r?.product === k.id, readOnly: m, onChoose: (B, $) => v({ what: B, product: k, interval: $ }) }, k.id)) })
    ] }),
    y && /* @__PURE__ */ e.jsx(Ss, { choice: y, url: s, version: n, plan: r, labels: c, features: u, amounts: p, billTo: j, renews: i, open: f?.number, onClose: () => v(null) })
  ] });
}
function ws({ plan: s, renews: n }) {
  if (s.status === "grace" && s.held) return a("Your period is over. You keep what you have while we look at your payment.");
  if (s.then === "held") return a("Paid until :day. You can't pay for the next period now, so you keep what you have after that day too. You get an invoice when you can.", { day: I(s.end ?? "") });
  if (s.over) return a("This period is over. What comes next starts within a few minutes.");
  if (s.then === "never") return a("It has no end date.");
  const r = I((s.status === "grace" ? s.graceEnd : s.end) ?? "");
  return s.status === "grace" ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s.end && a("Your period ended on :day.", { day: I(s.end) }),
    " ",
    a("You keep what you have until :day.", { day: r }),
    " ",
    s.then === "next" ? a("Then you get :plan.", { plan: s.next?.name ?? "" }) : oe()
  ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("Until :day.", { day: r }),
    " ",
    Cs(s, n)
  ] });
}
function Cs({ then: s, next: n, graceDays: r, paidUntil: i, cancelled: l }, o) {
  switch (s) {
    case "same":
      return a("Then it goes on by itself. It costs nothing.");
    case "paid":
      return `${a("You paid for the next period too: that is until :day.", { day: I(i ?? "") })}${l ? ` ${oe()}` : ""}`;
    case "next":
      return n?.free ? a("Then you get :plan.", { plan: n.name }) : o ? a("Then you get :plan. You get an invoice for it before that day.", { plan: n?.name ?? "" }) : a("Then you get :plan. Ask us before that day how to pay for it.", { plan: n?.name ?? "" });
    case "grace":
      return o ? a("The next period starts when you pay its invoice, which you get before that day. If you don't, you keep what you have for :count more days, and then you have what comes without a plan.", { count: r }) : a("To keep it, ask us before that day. You keep what you have for :count more days, and then you have what comes without a plan.", { count: r });
    default:
      return oe();
  }
}
function ha({ items: s }) {
  return /* @__PURE__ */ e.jsx("dl", { className: "saas:grid saas:gap-2 saas:text-sm", children: s.map(({ label: n, feature: r, value: i, monthly: l }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-between saas:gap-4", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "saas:text-muted-foreground", children: n }),
    /* @__PURE__ */ e.jsx("dd", { className: "saas:font-medium saas:tabular-nums", children: r ? G(i === 1) : z(i, l) })
  ] }, n)) });
}
function Ns({ contact: s }) {
  return s === null ? a("To get a plan that has a price, contact us.") : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a("To get a plan that has a price, contact us:"),
    " ",
    s.url ? /* @__PURE__ */ e.jsx("a", { href: s.url, className: "saas:font-medium saas:text-foreground saas:underline saas:underline-offset-4 saas:[overflow-wrap:anywhere]", children: s.text }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium saas:text-foreground", children: s.text })
  ] });
}
const de = (s, n, r) => s === 0 ? a("Free") : n === "year" ? a(":price a year", { price: H(s, r) }) : a(":price a month", { price: H(s, r) });
function ks({ product: s, mine: n, readOnly: r, onChoose: i }) {
  const { options: l, prices: o, currency: d } = s, x = (c, u) => {
    const p = c === "trial" ? a("Try it for :count days", { count: s.trialDays }) : a(c === "start" ? "Take this plan" : c === "buy" ? "Buy" : "Take it after this period");
    return (c === "buy" || c === "next") && new Set(o.map((f) => de(f.price, f.interval, d))).size > 1 ? `${p} (${a(u === "year" ? "By the year" : "By the month")})` : p;
  };
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsxs(t.CardTitle, { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { className: "saas:[overflow-wrap:anywhere]", children: s.name }),
        n && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", children: a("Your plan") })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:font-medium", children: [...new Set(o.map(({ price: c, interval: u }) => de(c, u, d)))].map((c) => /* @__PURE__ */ e.jsx("p", { children: c }, c)) }),
      o.some(({ price: c, credit: u, total: p }) => p > c - u) && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Tax comes on top.") }),
      s.description && /* @__PURE__ */ e.jsx(t.CardDescription, { className: "saas:whitespace-pre-line saas:[overflow-wrap:anywhere]", children: s.description })
    ] }),
    /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:flex-1", children: /* @__PURE__ */ e.jsx(ha, { items: s.includes }) }),
    !r && l.length > 0 && /* @__PURE__ */ e.jsx(t.CardFooter, { className: "saas:flex-wrap saas:gap-2", children: l.map(({ what: c, interval: u }) => /* @__PURE__ */ e.jsx(t.Button, { className: "saas:h-auto saas:min-h-10 saas:max-w-full saas:whitespace-normal", variant: c === "next" || c === "trial" && l.some((p) => p.what === "buy") ? "outline" : "default", "aria-label": `${s.name}: ${x(c, u)}`, onClick: () => i(c, u), children: x(c, u) }, c + u)) })
  ] });
}
function ua({ lost: s, labels: n, features: r, amounts: i, later: l = !1 }) {
  const o = Object.entries(s).filter(([u]) => !i.includes(u)), d = ra(s, n, i), x = o.map(([u, p]) => r.includes(u) ? n[u] : `${n[u]}: ${p}`).join(", "), c = o.some(([u]) => !r.includes(u));
  return /* @__PURE__ */ e.jsxs(P, { children: [
    o.length > 0 && /* @__PURE__ */ e.jsxs("p", { children: [
      l ? a("As things are now, this goes out of use then: :things.", { things: x }) : a("This goes out of use: :things.", { things: x }),
      " ",
      a("Nothing is deleted.")
    ] }),
    d !== null && /* @__PURE__ */ e.jsx("p", { children: l ? a("As things are now, you have less per month then: :things.", { things: d }) : a("You have less per month: :things.", { things: d }) }),
    c && /* @__PURE__ */ e.jsx("p", { children: a(l ? "The newest go first. To choose yourself, switch off what you can miss before that day." : "The newest go first. To choose yourself, switch off what you can miss first.") })
  ] });
}
function Ss({ choice: { what: s, product: n, interval: r }, url: i, version: l, plan: o, labels: d, features: x, amounts: c, billTo: u, renews: p, open: f, onClose: j }) {
  const [h, m] = D.useState(u ?? { name: "", address: "", taxNumber: "" }), [y, v] = D.useState({}), w = { product: n?.id, interval: r }, g = J(`${i}/${s}/impact`, w, y), k = n?.name ?? o?.name ?? "", B = o?.end ? I(o.end) : "", $ = n?.prices.find((Y) => Y.interval === r), A = f ? a("Invoice :number is no longer valid then. Did you transfer the money for it already? Then go back and send the proof of that one.", { number: f }) : "", C = {
    trial: { title: a("Try :plan?", { plan: k }), action: a("Start the trial"), text: [a("You get it now, for :count days. It costs nothing and stops by itself.", { count: n?.trialDays ?? 0 }), a("You can try one plan, once.")] },
    start: { title: a("Take :plan?", { plan: k }), action: a("Take this plan"), text: [a("It starts now, goes on by itself, and costs nothing.")] },
    buy: {
      title: a("Buy :plan?", { plan: k }),
      action: a("Make the invoice"),
      text: [
        $ ? a("You get an invoice of :total, for :period.", { total: H($.total, n?.currency ?? ""), period: a(r === "year" ? "a year" : "a month") }) : "",
        $ && $.credit > 0 ? a("The price is :price. :credit comes off, for days you paid and will not use. If you pay later than today, the new period is shorter by the days you used until then.", { price: H($.price, n?.currency ?? ""), credit: H($.credit, n?.currency ?? "") }) : "",
        o?.status === "grace" ? a("It follows on your period that ended on :day, so that is the day it counts from.", { day: B }) : a("The plan starts when we have your payment, in place of what you have."),
        o?.status === "trialing" ? a("Days of your trial that are left by then are not kept.") : "",
        $ && $.shorter > 0 ? a("The new period is :count days shorter, as you kept your plan for that long after the last one ended.", { count: $.shorter }) : "",
        A
      ]
    },
    next: { title: a("Take :plan after this period?", { plan: k }), action: a("Take it after this period"), text: [a("You keep what you have until :day. Then you get :plan.", { day: B, plan: k }), $ && $.price > 0 ? p ? a("It costs :price. You get an invoice before that day.", { price: de($.price, $.interval, n?.currency ?? "") }) : a("It costs :price. Ask us before that day how to pay for it.", { price: de($.price, $.interval, n?.currency ?? "") }) : a("It costs nothing."), A, a("You can undo this until then.")] },
    cancel: { title: a("Cancel :plan?", { plan: k }), action: a("Cancel plan"), text: [a("You keep it until :day.", { day: o?.paidUntil ? I(o.paidUntil) : B }), oe(), f ? a("Invoice :number is no longer valid then, unless you sent a proof for it.", { number: f }) : "", a("You can undo this until then.")] },
    keep: { title: a("Keep :plan?", { plan: k }), action: a("Yes, undo it"), text: [a("What you chose for after this period is undone.")] }
  }[s];
  return /* @__PURE__ */ e.jsx(
    W,
    {
      title: C.title,
      action: C.action,
      back: a("Back"),
      destructive: s === "cancel",
      ready: g !== null,
      onClose: j,
      more: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        g !== null && Object.keys(g).length > 0 && /* @__PURE__ */ e.jsx(ua, { lost: g, labels: d, features: x, amounts: c, later: s === "next" || s === "cancel" || s === "buy" }),
        s === "buy" && /* @__PURE__ */ e.jsx(Ts, { to: h, onChange: m })
      ] }),
      send: (Y) => b.router.post(`${i}/${s}`, { ...w, version: l, confirmed: g, ...s === "buy" && h }, { ...Y, onError: (T) => {
        v(T), Y.onError(T);
      } }),
      children: C.text.filter(Boolean).join(" ")
    }
  );
}
function Ts({ to: s, onChange: n }) {
  const r = (i) => ({ id: i, value: s[i], onChange: (l) => n({ ...s, [i]: l.target.value }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
    /* @__PURE__ */ e.jsx(S, { id: "name", label: a("Name on the invoice"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 100, autoComplete: "organization", ...r("name") }) }),
    /* @__PURE__ */ e.jsx(S, { id: "address", label: a("Address (optional)"), children: /* @__PURE__ */ e.jsx(t.Textarea, { rows: 2, maxLength: 500, autoComplete: "street-address", ...r("address") }) }),
    /* @__PURE__ */ e.jsx(S, { id: "taxNumber", label: a("Tax number (optional)"), children: /* @__PURE__ */ e.jsx(t.Input, { maxLength: 50, autoComplete: "off", ...r("taxNumber") }) })
  ] });
}
function Ds(s) {
  return /* @__PURE__ */ e.jsx(Is, { ...s }, s.version);
}
function Is({ version: s, plans: n, trials: r, graceDays: i, renewalDays: l, reminderDays: o, people: d, settingsNav: x }) {
  t.useBreadcrumbs([{ label: a("Settings"), href: N("settings") }, { label: a("Plan rules") }]);
  const c = b.useForm({ plans: n, trials: r, graceDays: String(i), renewalDays: String(l), reminderDays: String(o), reason: "" }), { data: u } = c, p = c.errors, f = () => {
    c.transform((h) => ({ ...h, version: s, graceDays: O(h.graceDays), renewalDays: O(h.renewalDays), reminderDays: O(h.reminderDays) })), c.put(N("settings/plans"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(c.isDirty, f);
  const j = (h, m, y) => ({
    id: h,
    type: "number",
    min: m,
    max: y,
    step: 1,
    inputMode: "numeric",
    required: !0,
    className: "saas:w-28",
    value: u[h],
    "aria-invalid": p[h] !== void 0,
    onChange: (v) => c.setData(h, v.target.value)
  });
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: x, current: "plans", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Plan rules") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (h) => {
      h.preventDefault(), f();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Plan rules"), description: a("For all plans and everyone who has one. What you sell is under Plans.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("What customers can do") }) }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(
            V,
            {
              id: "plans",
              label: a("Plans"),
              help: a("On: customers have a page where they see their plan, take a free one, choose something smaller, and cancel. Plans end on their day."),
              checked: u.plans,
              onChange: (h) => c.setData("plans", h)
            }
          ),
          /* @__PURE__ */ e.jsx(F, { message: p.plans }),
          n && !u.plans && /* @__PURE__ */ e.jsxs(P, { children: [
            d.all === 1 ? a("1 person has a plan now, and keeps what it gives.") : a(":count people have a plan now, and keep what it gives.", { count: d.all }),
            " ",
            a("Until you turn this on again no plan ends or renews, nobody can change one, staff included, and customers do not see the page.")
          ] }),
          !n && u.plans && d.all > 0 && /* @__PURE__ */ e.jsxs(P, { children: [
            d.all === 1 ? a("1 person has a plan now, and sees it from then on.") : a(":count people have a plan now, and see it from then on.", { count: d.all }),
            " ",
            d.over > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              d.over === 1 ? a("For 1 of them the end has passed.") : a("For :count of them the end has passed.", { count: d.over }),
              " ",
              a("Nobody loses it today: they get the days of grace from now, and at least one. A free plan goes on.")
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(V, { id: "trials", label: a("Trials"), help: a("On: a customer can try one plan that has days of trial, once per account."), checked: u.trials, onChange: (h) => c.setData("trials", h) }),
          r && !u.trials && d.trialing > 0 && /* @__PURE__ */ e.jsx(P, { children: d.trialing === 1 ? a("1 person is on trial now, and finishes it.") : a(":count people are on trial now, and finish it.", { count: d.trialing }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Before the end of a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("With billing on, a plan that has a price is renewed by an invoice. Who pays it early loses no days: the next period starts when this one ends.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:grid-cols-1 saas:gap-5 saas:sm:grid-cols-2", children: [
          /* @__PURE__ */ e.jsx(S, { id: "renewalDays", label: a("Send the invoice, days before the end"), error: p.renewalDays, help: a("Counts from the next run. Invoices that were sent stay."), children: /* @__PURE__ */ e.jsx(t.Input, { ...j("renewalDays", 1, 60) }) }),
          /* @__PURE__ */ e.jsx(S, { id: "reminderDays", label: a("Send a reminder, days before the end"), error: p.reminderDays, help: a("Only to who has not paid. They also get a mail when the days of grace start, and one day before those are over."), children: /* @__PURE__ */ e.jsx(t.Input, { ...j("reminderDays", 1, 60) }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("After a period") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A plan that is not paid for the next period stays for some days, so that a late payment takes nothing away.") })
        ] }),
        /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-5", children: [
          /* @__PURE__ */ e.jsx(S, { id: "graceDays", label: a("Days of grace"), error: p.graceDays, help: a("0: the plan ends at once. A number set on a customer's own page comes before this one."), children: /* @__PURE__ */ e.jsx(t.Input, { ...j("graceDays", 0, 365) }) }),
          O(u.graceDays) !== i && d.grace > 0 && /* @__PURE__ */ e.jsxs(P, { children: [
            d.grace === 1 ? a("1 person is in grace now. Their end date stays as it is.") : a(":count people are in grace now. Their end dates stay as they are.", { count: d.grace }),
            " ",
            a("This is for grace that begins later.")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(R, { value: u.reason, onChange: (h) => c.setData("reason", h), error: p.reason }),
        /* @__PURE__ */ e.jsx(F, { message: p.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: c.processing, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
const _ = (s) => s.trim() === "" ? null : O(s) ?? s;
function $s(s) {
  return /* @__PURE__ */ e.jsx(Ps, { ...s }, s.product.version);
}
function Ps({ id: s, product: n, customers: r, renewing: i, list: l }) {
  const o = s === null ? a("New plan") : n.name;
  t.useBreadcrumbs([l ? { label: a("Plans"), href: N("saas/products") } : { label: a("Plans") }, { label: o }]);
  const d = b.useForm({
    name: n.name,
    description: n.description,
    active: n.active,
    monthly: n.monthly === null ? "" : String(n.monthly),
    yearly: n.yearly === null ? "" : String(n.yearly),
    trial: String(n.trial),
    includes: Object.fromEntries(n.includes.map(({ key: g, to: k, value: B }) => [g, { to: k, value: B === null ? "" : String(B) }]))
  }), { data: x } = d, c = d.errors, [u, p] = D.useState(!1), f = (g) => _(x[g]) === 0 && x.active && !(s !== null && n.active && n[g] === 0), j = ["monthly", "yearly"].filter((g) => typeof _(x[g]) == "number" && (f(g) || i[g] > 0 && _(x[g]) !== n[g])), h = (g) => {
    d.transform((k) => ({
      ...k,
      version: n.version,
      monthly: _(k.monthly),
      yearly: _(k.yearly),
      trial: O(k.trial),
      includes: Object.fromEntries(Object.entries(k.includes).map(([B, { to: $, value: A }]) => [B, { to: $, value: O(A) }]))
    })), s === null ? d.post(N("saas/products"), g) : d.put(N(`saas/products/${s}`), g);
  }, m = () => j.length > 0 ? p(!0) : h(), y = (g) => typeof g != "number" ? a("Not offered") : g === 0 ? a("Free") : H(g, n.currency), v = (g) => {
    const k = _(x[g]);
    return typeof k == "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:block saas:font-medium saas:text-foreground", children: k === 0 ? a("Free") : g === "monthly" ? a(":price a month", { price: H(k, n.currency) }) : a(":price a year", { price: H(k, n.currency) }) });
  };
  t.useUnsavedChanges(d.isDirty, m);
  const w = (g, k) => d.setData("includes", { ...x.includes, [g]: { to: "default", value: "", ...x.includes[g], ...k } });
  return /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (g) => {
    g.preventDefault(), m();
  }, children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: o }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: o, back: l ? { href: N("saas/products"), label: a("Back to plans") } : void 0 }),
    s !== null && /* @__PURE__ */ e.jsxs(P, { children: [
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
        /* @__PURE__ */ e.jsx(S, { id: "name", label: a("Name"), error: c.name, children: /* @__PURE__ */ e.jsx(t.Input, { id: "name", required: !0, maxLength: 100, value: x.name, "aria-invalid": c.name !== void 0, onChange: (g) => d.setData("name", g.target.value) }) }),
        /* @__PURE__ */ e.jsx(S, { id: "description", label: a("Description"), error: c.description, children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "description", rows: 3, maxLength: 1e3, value: x.description, "aria-invalid": c.description !== void 0, onChange: (g) => d.setData("description", g.target.value) }) }),
        /* @__PURE__ */ e.jsx("div", { className: "saas:grid saas:gap-5 saas:sm:grid-cols-2", children: ["monthly", "yearly"].map((g) => /* @__PURE__ */ e.jsx(
          S,
          {
            id: g,
            label: g === "monthly" ? a("Price a month (:currency)", { currency: n.currency }) : a("Price a year (:currency)", { currency: n.currency }),
            error: c[g],
            help: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              v(g),
              a("Empty: not offered. 0: free, and customers can take it themselves.")
            ] }),
            children: /* @__PURE__ */ e.jsx(t.Input, { id: g, type: "number", min: 0, step: 1, inputMode: "numeric", value: x[g], "aria-invalid": c[g] !== void 0, onChange: (k) => d.setData(g, k.target.value) })
          },
          g
        )) }),
        /* @__PURE__ */ e.jsx(S, { id: "trial", label: a("Days of trial"), error: c.trial, help: a("0: no trial. A customer can try one plan, once per account, and starts it themselves. Then they pay, or have what everyone has."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "trial", type: "number", min: 0, max: 365, step: 1, inputMode: "numeric", required: !0, className: "saas:w-28", value: x.trial, "aria-invalid": c.trial !== void 0, onChange: (g) => d.setData("trial", g.target.value) }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
          /* @__PURE__ */ e.jsx(t.Switch, { id: "active", checked: x.active, onCheckedChange: (g) => d.setData("active", g) }),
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
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.includes.map(({ key: g, label: k, feature: B, everyone: $, monthly: A }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
        /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `include-${g}`, children: k }),
        /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
          /* @__PURE__ */ e.jsxs(t.Select, { value: x.includes[g]?.to, onValueChange: (C) => w(g, { to: C }), children: [
            /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `include-${g}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: B ? G($ === 1) : z($, A) }) }),
              B ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
              ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
              ] })
            ] })
          ] }),
          x.includes[g]?.to === "number" && /* @__PURE__ */ e.jsx(
            t.Input,
            {
              type: "number",
              min: 0,
              step: 1,
              inputMode: "numeric",
              required: !0,
              className: "saas:w-28",
              "aria-label": a("How many :things", { things: k }),
              value: x.includes[g]?.value ?? "",
              "aria-invalid": c[`includes.${g}.value`] !== void 0,
              onChange: (C) => w(g, { value: C.target.value })
            }
          ),
          A && x.includes[g]?.to === "number" && /* @__PURE__ */ e.jsx("span", { className: "saas:self-center saas:text-sm saas:text-muted-foreground", children: a("per month") })
        ] }),
        /* @__PURE__ */ e.jsx(F, { message: c[`includes.${g}.to`] ?? c[`includes.${g}.value`] })
      ] }, g)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(F, { message: c.version }),
      /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: d.processing, children: a("Save") }) })
    ] }),
    u && /* @__PURE__ */ e.jsx(W, { title: a("Save the new price?"), action: a("Save"), onClose: () => p(!1), send: h, children: j.map((g) => /* @__PURE__ */ e.jsxs("span", { className: "saas:mb-3 saas:block saas:last:mb-0", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "saas:block saas:font-medium saas:text-foreground", children: [
        ue(g === "monthly" ? "month" : "year"),
        ": ",
        y(n[g]),
        " → ",
        y(_(x[g]))
      ] }),
      i[g] > 0 && /* @__PURE__ */ e.jsx("span", { className: "saas:block", children: _(x[g]) === 0 ? a("Customers it concerns: :count. Their next period begins by itself, for free.", { count: i[g] }) : a("Customers it concerns: :count, from their next invoice on. An invoice that is there already keeps its price.", { count: i[g] }) }),
      f(g) && /* @__PURE__ */ e.jsx("span", { className: "saas:block", children: a("Customers can take this plan themselves then, without paying.") })
    ] }, g)) })
  ] });
}
function Bs({ monthly: s, yearly: n, currency: r, trial: i }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a month", { price: H(s, r) }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { children: a(":price a year", { price: H(n, r) }) }),
    s === null && n === null && a("No price"),
    i > 0 && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: a(":count days of trial", { count: i }) })
  ] });
}
function Hs({ products: s, may: n }) {
  t.useBreadcrumbs([{ label: a("Plans") }]);
  const [r, i] = D.useState(null), [l, o] = D.useState(!1), d = (c, u) => {
    const p = s.map((f) => f.id);
    p.splice(u, 0, ...p.splice(c, 1)), b.router.put(N("saas/products/order"), { ids: p }, { preserveScroll: !0, onStart: () => o(!0), onFinish: () => o(!1) });
  }, x = /* @__PURE__ */ e.jsx(t.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(b.Link, { href: N("saas/products/create"), children: [
    /* @__PURE__ */ e.jsx(ce, {}),
    a("New plan")
  ] }) });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Plans") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Plans"), description: a("What customers can get on top of what everyone has. A change to a plan reaches the customers who have it with their next period: until then they keep what they have."), actions: n.create ? x : void 0 }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: { rows: s, total: s.length, page: 1, pages: 1, previous: null, next: null }, empty: a("No plans yet."), columns: [
      {
        label: a("Plan"),
        cell: (c) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.update ? /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/products/${c.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: c.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: c.name }),
          !c.active && /* @__PURE__ */ e.jsx(t.Badge, { variant: "secondary", className: "saas:ml-2", children: a("No longer sold") }),
          c.description && /* @__PURE__ */ e.jsx("div", { className: "saas:max-w-56 saas:truncate saas:text-xs saas:text-muted-foreground", children: c.description })
        ] })
      },
      { label: a("Price"), cell: (c) => /* @__PURE__ */ e.jsx(Bs, { ...c }) },
      { label: a("Includes"), cell: (c) => /* @__PURE__ */ e.jsx("div", { className: "saas:whitespace-normal saas:lg:min-w-44", children: fe(c.includes) }) },
      { label: a("Customers"), cell: (c) => c.customers },
      ...n.update || n.delete ? [{
        label: a("Order and delete"),
        action: !0,
        cell: (c) => {
          const u = s.indexOf(c);
          return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:justify-end saas:gap-1", children: [
            n.delete && !c.used && /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", "aria-label": a("Delete :name", { name: c.name }), onClick: () => i(c), children: /* @__PURE__ */ e.jsx(aa, {}) }),
            n.update && s.length > 1 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || u === 0, "aria-label": a("Move :name up", { name: c.name }), onClick: () => d(u, u - 1), children: /* @__PURE__ */ e.jsx(Ta, {}) }),
              /* @__PURE__ */ e.jsx(t.Button, { variant: "ghost", size: "icon", className: "saas:size-8", disabled: l || u === s.length - 1, "aria-label": a("Move :name down", { name: c.name }), onClick: () => d(u, u + 1), children: /* @__PURE__ */ e.jsx(ka, {}) })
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
        send: (c) => b.router.delete(N(`saas/products/${r.id}`), c),
        children: a("Nobody ever had or chose this plan. It can't be brought back.")
      }
    )
  ] });
}
function Fs({ usage: s, amounts: n }) {
  return t.useBreadcrumbs([{ label: a("Usage") }]), /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Usage") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Usage"), description: a("What you use in the workspaces you own. What you do in the workspaces of others counts for their owner.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-4 saas:md:grid-cols-2", children: [
      s.map(({ key: r, ...i }) => /* @__PURE__ */ e.jsx(Ms, { ...i }, r)),
      n.map(({ key: r, ...i }) => /* @__PURE__ */ e.jsx(Ws, { ...i }, r))
    ] }),
    s.filter(({ waiting: r }) => r.total > 0).map(({ key: r, label: i, waiting: l }) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { className: "saas:pb-5", children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Not in use: :things", { things: i }) }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("Nothing here is deleted. You can still open and export it.") })
      ] }),
      /* @__PURE__ */ e.jsx(L, { list: l, empty: null, columns: [
        { label: a("Name"), cell: (o) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: o.title }) },
        { label: a("What you can do"), cell: (o) => /* @__PURE__ */ e.jsx("span", { className: "saas:whitespace-normal", children: o.why }) }
      ] })
    ] }, r))
  ] });
}
function Ms({ label: s, limit: n, total: r, inUse: i }) {
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s }),
      r !== i && /* @__PURE__ */ e.jsx(t.CardDescription, { children: a(":used in use, :waiting not in use", { used: i, waiting: r - i }) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx(ma, { used: r, limit: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n === null ? a("No limit") : r < n ? a("Room for :count more", { count: n - r }) : r > n ? a("More than your limit. The newest are not in use.") : a("No room for more. Delete one you do not need, or ask us for more room.") })
    ] })
  ] });
}
function Ws({ label: s, limit: n, used: r, again: i }) {
  return /* @__PURE__ */ e.jsxs(t.Card, { children: [
    /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
      /* @__PURE__ */ e.jsx(t.CardTitle, { children: s }),
      /* @__PURE__ */ e.jsx(t.CardDescription, { children: z(n, !0) })
    ] }),
    /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-3", children: [
      /* @__PURE__ */ e.jsx(ma, { used: r, limit: n }),
      /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: n === null ? a("Used this month") : n === 0 ? a("What you have now does not include this.") : r < n ? a(":count left this month. It starts again on :day.", { count: n - r, day: I(i) }) : a("Used up for this month. It starts again on :day.", { day: I(i) }) })
    ] })
  ] });
}
function ma({ used: s, limit: n }) {
  const r = n === null ? 0 : n === 0 ? 100 : Math.min(100, s / n * 100);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "saas:text-2xl saas:font-medium saas:tabular-nums", children: n === null ? s : a(":used of :limit", { used: s, limit: n }) }),
    n !== null && /* @__PURE__ */ e.jsx("div", { "aria-hidden": "true", className: "saas:h-1.5 saas:overflow-hidden saas:rounded-full saas:bg-muted", children: /* @__PURE__ */ e.jsx("div", { className: `saas:h-full saas:rounded-full ${s >= n ? "saas:bg-amber-500" : "saas:bg-foreground/70"}`, style: { width: `${r}%` } }) })
  ] });
}
function As({ query: s, entities: n, workspaces: r }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const i = (l) => {
    const o = { ...s, ...l };
    b.router.get(N("saas/workspaces"), { ...o.search && { search: o.search }, ...o.state && { state: o.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Workspaces") }),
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
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(L, { list: r, empty: s.search || s.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (l) => /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/workspaces/${l.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: l.name }) },
      { label: a("Owner"), cell: (l) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        l.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: l.owner.email !== l.owner.name && l.owner.email })
      ] }) },
      { label: a("People"), cell: (l) => l.people },
      ...n.map((l) => ({ label: l.label, cell: (o) => Q(o.usage[l.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (l) => /* @__PURE__ */ e.jsx(K, { ...l }) }
    ] }) })
  ] });
}
function Os({ workspace: s, people: n, entities: r, may: i, self: l }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: N("saas/workspaces") }, { label: s.name }]);
  const [o, d] = D.useState(null), [x, c] = D.useState(!1), u = N(`saas/workspaces/${s.id}`), p = i.switch && !l;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: N("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...p ? [{
            label: s.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(qe, {}),
            destructive: !s.staff,
            onSelect: () => d({ url: `${u}/switch`, name: s.name, on: s.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(Sa, {}), onSelect: () => c(!0) }] : [],
          ...i.log ? [{ label: a("What staff changed"), href: N(`activity?type=workspace&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Ze, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx(K, { ...s })
      }
    ),
    l && i.switch && /* @__PURE__ */ e.jsx(P, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(b.Link, { href: N(`saas/customers/${s.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: s.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s.owner.name }),
        s.owner.email !== s.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: s.owner.email })
      ] })
    ] }),
    r.map((f) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: f.label }) }),
      /* @__PURE__ */ e.jsx(L, { list: f, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (j) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: j.title }) },
        { label: a("State"), cell: (j) => /* @__PURE__ */ e.jsx(K, { ...j }) },
        ...p ? [{
          label: a("Actions"),
          action: !0,
          cell: (j) => /* @__PURE__ */ e.jsx(
            t.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": j.staff ? a("Switch :name on again", { name: j.title }) : a("Switch :name off", { name: j.title }),
              onClick: () => d({ url: `${u}/${f.key}/${j.id}/switch`, name: j.title, on: j.staff, whole: !1 }),
              children: j.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, f.key)),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(L, { list: n, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (f) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: f.name }),
          f.email !== f.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: f.email })
        ] }) },
        { label: a("Role"), cell: (f) => f.invited ? a(":role, invited", { role: E(f.role) }) : E(f.role) }
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsx(Ls, { switching: o, onClose: () => d(null) }),
    x && /* @__PURE__ */ e.jsx(zs, { workspace: s, url: `${u}/transfer`, labels: Object.fromEntries(r.map((f) => [f.key, f.label])), onClose: () => c(!1) })
  ] });
}
function Ls({ switching: { url: s, name: n, on: r, whole: i }, onClose: l }) {
  const o = b.useForm({ on: r, reason: "" }), d = (x) => {
    x.preventDefault(), o.post(s, { preserveScroll: !0, onSuccess: l });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (x) => x || l(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: r ? a("Switch :name on again?", { name: n }) : a("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        a(r ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again."),
        !r && " ",
        !r && a("This stops only this one: they can make another while they have room. To stop a person, lock their account.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: d, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(R, { value: o.data.reason, onChange: (x) => o.setData("reason", x), error: o.errors.reason }),
      /* @__PURE__ */ e.jsx(F, { message: o.errors.on }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: l, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: r ? "default" : "destructive", disabled: o.processing, children: a(r ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function zs({ workspace: s, url: n, labels: r, onClose: i }) {
  const l = b.useForm({ email: "", reason: "" }), o = l.errors, d = J(`${n}/impact`, { email: l.data.email }, l.errors), x = Object.entries(d ?? {}), c = (u) => {
    u.preventDefault(), l.transform((p) => ({ ...p, confirmed: d })), l.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (u) => u || i(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Transfer :name", { name: s.name }) }),
      /* @__PURE__ */ e.jsxs(t.DialogDescription, { children: [
        a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: s.owner.name }),
        " ",
        a("Open invitations for new workspace admins are withdrawn.")
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: c, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(S, { id: "email", label: a("Email address of the new owner"), error: o.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, value: l.data.email, "aria-invalid": o.email !== void 0, onChange: (u) => l.setData("email", u.target.value) }) }),
      x.length > 0 && /* @__PURE__ */ e.jsx(P, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: x.map(([u, p]) => `${r[u] ?? a("Workspaces")}: ${p}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(R, { value: l.data.reason, onChange: (u) => l.setData("reason", u), error: o.reason }),
      /* @__PURE__ */ e.jsx(F, { message: o.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing || d === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
xa({
  pages: {
    "Saas/Customers/Index": Ua,
    "Saas/Customers/Show": Za,
    "Saas/Products/Index": Hs,
    "Saas/Products/Edit": $s,
    "Saas/Workspaces/Index": As,
    "Saas/Workspaces/Show": Os,
    "Saas/Invoices/Index": ts,
    "Saas/Invoices/Show": ns,
    "Saas/Payments/Index": js,
    "Saas/Payments/Show": vs,
    "Saas/Access": Ea,
    "Saas/PlanRules": Ds,
    "Saas/Billing": Ya,
    // Customers
    "Saas/Home": as,
    "Saas/MyWorkspaces/Index": hs,
    "Saas/MyWorkspaces/Show": ps,
    "Saas/Plan": bs,
    "Saas/MyInvoices/Index": is,
    "Saas/MyInvoices/Show": ls,
    "Saas/Usage": Fs,
    "Saas/Invitation": rs
  }
});
