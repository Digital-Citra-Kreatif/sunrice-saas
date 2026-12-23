function z() {
  const s = globalThis.Sunrice;
  if (!s)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return s;
}
function ce(s) {
  const n = z();
  if (n.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${n.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [c, i] of Object.entries(s.pages ?? {}))
    n.registerPage(c, i);
  for (const [c, i] of Object.entries(s.lazyPages ?? {}))
    n.registerPageLoader(c, i);
}
function a(s, n = {}) {
  return z().t(s, n);
}
function p(s = "") {
  return z().adminUrl(s);
}
const M = globalThis.Sunrice;
if (!M) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = M.modules["react/jsx-runtime"], V = globalThis.Sunrice;
if (!V) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const t = V.modules["@imajiner/admin-sdk/ui"], U = globalThis.Sunrice;
if (!U) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const b = U.modules["@inertiajs/react"], K = globalThis.Sunrice;
if (!K) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const w = K.modules.react, de = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ? s : (s.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function he(s, n, c = []) {
  if (n == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: de(s),
    size: 24,
    node: n,
    ...c.length > 0 ? { aliases: c } : {}
  };
}
const ue = (s) => {
  let n = "", c = !1;
  for (const i of s) {
    if (i === "-" || i === "_" || i <= " ") {
      c = n.length > 0;
      continue;
    }
    n.length === 0 ? n += i.toLowerCase() : n += c ? i.toUpperCase() : i, c = !1;
  }
  return n;
}, me = (s) => {
  const n = ue(s);
  return n.charAt(0).toUpperCase() + n.slice(1);
}, F = (...s) => {
  const n = /* @__PURE__ */ new Set();
  for (const c of s)
    if (typeof c == "string")
      for (const i of c.split(/\s+/))
        i && n.add(i);
  return [...n].join(" ");
}, C = {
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
function L(s) {
  return s != null;
}
function xe(s, n = {}) {
  const c = n.attributeNames ?? {}, i = (o) => c[o] ?? o, r = s.size ?? s.width ?? C.width, l = s.size ?? s.height ?? C.height, u = s.aliases?.filter((o) => typeof o == "string" && o.trim() !== "").map((o) => `lucide-${o}`) ?? [], g = [...s.name ? [`lucide-${s.name}`] : [], ...u], h = n.className?.split(" ").filter(Boolean) ?? [], m = n.includeDefaultClasses === !1 ? F(...h) : F("lucide", ...g, ...h);
  let d = n.strokeWidth ?? C["stroke-width"];
  if (n.absoluteStrokeWidth) {
    const o = Number(d) * Number(s.size ?? s.width ?? C.width) / Number(n.size ?? n.width ?? C.width);
    Number.isFinite(o) && (d = o);
  }
  return [
    "svg",
    {
      ...Object.entries(C).reduce((o, [j, f]) => (o[i(j)] = f, o), {}),
      ..."color" in n && n.color && {
        [i("stroke")]: n.color
      },
      ..."size" in n && L(n.size) && {
        [i("width")]: n.size,
        [i("height")]: n.size
      },
      ..."width" in n && L(n.width) && {
        [i("width")]: n.width
      },
      ..."height" in n && L(n.height) && {
        [i("height")]: n.height
      },
      [i("stroke-width")]: d,
      ...m && {
        [i("class")]: m
      },
      [i("viewBox")]: `0 0 ${r} ${l}`,
      ...n.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in n && n.attributes
    },
    s.node.map((o) => {
      const [j, f, v] = o, D = n.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...f } : f;
      return v ? [j, D, v] : [j, D];
    })
  ];
}
function fe(s, n = {}) {
  return xe(s, {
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
const ge = (s) => {
  if (s == null || typeof s != "object")
    return !1;
  for (const n in s)
    if (Object.prototype.hasOwnProperty.call(s, n) && (n.startsWith("aria-") || n === "role" || n === "title") && s[n] != null)
      return !0;
  return !1;
}, je = w.createContext({}), pe = () => w.useContext(je), be = w.forwardRef(
  ({
    color: s,
    size: n,
    width: c,
    height: i,
    strokeWidth: r,
    absoluteStrokeWidth: l,
    nonScalingStroke: u,
    className: g = "",
    children: h,
    iconNode: m = [],
    icon: d = {
      node: m,
      aliases: [],
      size: 24
    },
    ...x
  }, o) => {
    const {
      size: j = 24,
      strokeWidth: f = 2,
      absoluteStrokeWidth: v = !1,
      nonScalingStroke: D = !1,
      color: se = "currentColor",
      className: ae = ""
    } = pe() ?? {}, te = ge(x), [ne, ie, re = []] = fe(d, {
      color: s ?? se,
      width: c ?? n ?? j,
      height: i ?? n ?? j,
      strokeWidth: r ?? f,
      absoluteStrokeWidth: l ?? v,
      nonScalingStroke: u ?? D,
      className: F(ae, g),
      hasA11yProp: te,
      attributes: x
    });
    return w.createElement(
      ne,
      {
        ref: o,
        ...ie
      },
      [
        ...re.map(([le, oe]) => w.createElement(le, oe)),
        ...Array.isArray(h) ? h : [h]
      ]
    );
  }
);
function y(s, n = [], c = []) {
  const i = typeof s == "string" ? he(s, n, c) : s, r = w.forwardRef(
    ({ className: l, ...u }, g) => w.createElement(be, {
      ref: g,
      icon: i,
      className: l,
      ...u
    })
  );
  return i.name && (r.displayName = me(i.name)), r;
}
const X = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
X.node;
const ve = y(X), Z = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Z.node;
const we = y(Z), J = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
J.node;
const Se = y(J), q = {
  name: "power",
  size: 24,
  node: [
    ["path", { d: "M12 2v10", key: "mnfbl" }],
    ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
  ]
};
q.node;
const Ce = y(q), G = {
  name: "rotate-ccw-clock",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
  ],
  aliases: ["history"]
};
G.node;
const Q = y(G), Y = {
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
Y.node;
const Ne = y(Y);
function k({ id: s, label: n, help: c, error: i, children: r }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
    /* @__PURE__ */ e.jsx(t.Label, { htmlFor: s, children: n }),
    r,
    c && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: c }),
    /* @__PURE__ */ e.jsx(S, { message: i })
  ] });
}
function S({ message: s }) {
  return s ? /* @__PURE__ */ e.jsx("p", { role: "alert", className: "saas:text-sm saas:text-destructive", children: s }) : null;
}
function A({ value: s, onChange: n, error: c }) {
  return /* @__PURE__ */ e.jsx(k, { id: "reason", label: a("Reason"), error: c, help: a("Kept in the activity log with your name. The customer does not see it."), children: /* @__PURE__ */ e.jsx(t.Textarea, { id: "reason", rows: 2, maxLength: 250, value: s, "aria-invalid": c !== void 0, onChange: (i) => n(i.target.value) }) });
}
function N({ children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "saas:flex saas:items-start saas:gap-2 saas:rounded-md saas:bg-amber-500/10 saas:p-3 saas:text-sm saas:text-amber-800 saas:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Ne, { "aria-hidden": "true", className: "saas:mt-0.5 saas:size-4 saas:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function E(s, n, c) {
  const i = JSON.stringify(n), [r, l] = w.useState(null);
  return w.useEffect(() => {
    const u = new AbortController(), g = window.setTimeout(async () => {
      try {
        const h = document.cookie.split("; ").find((d) => d.startsWith("XSRF-TOKEN="))?.slice(11) ?? "", m = await fetch(s, {
          method: "POST",
          body: i,
          signal: u.signal,
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": decodeURIComponent(h) }
        });
        l({ body: i, errors: c, impact: m.ok ? { ...await m.json() } : {} });
      } catch {
        u.signal.aborted || l({ body: i, errors: c, impact: {} });
      }
    }, 250);
    return () => {
      window.clearTimeout(g), u.abort();
    };
  }, [s, i, c]), r?.body === i && r.errors === c ? r.impact : null;
}
function ee(s) {
  return /^\d+$/.test(s.trim()) ? Number(s) : null;
}
function B(s) {
  const [n = 0, c = 1, i = 1] = s.split("-").map(Number);
  return new Date(n, c - 1, i).toLocaleDateString(document.documentElement.lang || void 0, { day: "numeric", month: "long", year: "numeric" });
}
const ye = ({ limits: s, features: n }) => ({
  limits: Object.fromEntries(s.map(({ key: c, value: i }) => [c, { to: i === null ? "unlimited" : "number", value: i === null ? "" : String(i) }])),
  open: Object.fromEntries(s.filter(({ open: c }) => c !== null).map(({ key: c, open: i }) => [c, i === !0])),
  features: Object.fromEntries(n.map(({ key: c, state: i }) => [c, i])),
  reason: ""
});
function ke(s) {
  return /* @__PURE__ */ e.jsx(Te, { ...s }, s.version);
}
function Te(s) {
  const { version: n, limits: c, features: i, settingsNav: r } = s;
  t.useBreadcrumbs([{ label: a("Settings"), href: p("settings") }, { label: a("Access") }]);
  const l = b.useForm(ye(s)), u = l.errors, g = {
    version: n,
    limits: Object.fromEntries(Object.entries(l.data.limits).map(([o, { to: j, value: f }]) => [o, { to: j, value: ee(f) }])),
    open: l.data.open,
    features: l.data.features
  }, h = E(p("saas/access/impact"), g, l.errors), m = () => {
    l.transform((o) => ({ ...g, reason: o.reason, confirmed: h })), l.put(p("settings/access"), { preserveScroll: !0 });
  };
  t.useUnsavedChanges(l.isDirty, m);
  const d = (o, j) => l.setData("limits", { ...l.data.limits, [o]: { to: "number", value: "", ...l.data.limits[o], ...j } }), x = (o) => h?.[o] ?? 0;
  return /* @__PURE__ */ e.jsxs(t.SettingsLayout, { items: r, current: "access", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Access") }),
    /* @__PURE__ */ e.jsxs("form", { className: "saas:flex saas:flex-col saas:gap-6", onSubmit: (o) => {
      o.preventDefault(), m();
    }, children: [
      /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Access"), description: a("What every customer may have. A limit set on a customer's own page comes before the one here.") }),
      /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits for everyone") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much one person may have in all the workspaces they own.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: c.map(({ key: o, label: j, open: f }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `limit-${o}`, children: j }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:gap-2", children: [
              /* @__PURE__ */ e.jsxs(t.Select, { value: l.data.limits[o]?.to, onValueChange: (v) => d(o, { to: v }), children: [
                /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `limit-${o}`, className: "saas:w-40", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
                /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                  /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
                  /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
                ] })
              ] }),
              l.data.limits[o]?.to === "number" && /* @__PURE__ */ e.jsx(
                t.Input,
                {
                  type: "number",
                  min: 0,
                  step: 1,
                  inputMode: "numeric",
                  required: !0,
                  className: "saas:w-28",
                  "aria-label": a("How many :things", { things: j }),
                  value: l.data.limits[o]?.value ?? "",
                  "aria-invalid": u[`limits.${o}.value`] !== void 0,
                  onChange: (v) => d(o, { value: v.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx(S, { message: u[`limits.${o}.to`] ?? u[`limits.${o}.value`] })
          ] }),
          x(o) > 0 && /* @__PURE__ */ e.jsx(N, { children: x(o) === 1 ? a("1 person has more in use. The newest go out of use for them, and nothing is deleted.") : a(":count people have more in use. The newest go out of use for them, and nothing is deleted.", { count: x(o) }) }),
          f !== null && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:gap-3", children: [
            /* @__PURE__ */ e.jsx(t.Switch, { id: `open-${o}`, checked: l.data.open[o], onCheckedChange: (v) => l.setData("open", { ...l.data.open, [o]: v }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-0.5", children: [
              /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `open-${o}`, className: "saas:font-normal", children: a("New ones can be added") }),
              /* @__PURE__ */ e.jsx("p", { className: "saas:text-[13px] saas:text-muted-foreground", children: a("Off closes this for everyone. What is there already stays in use.") })
            ] })
          ] })
        ] }, o)) })
      ] }),
      i.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
        /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
          /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
          /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("A feature that is off for everyone is also off for customers who were given it.") })
        ] }),
        /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: i.map(({ key: o, label: j }) => /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-3 saas:py-5 saas:first:pt-0 saas:last:pb-0", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "saas:grid saas:gap-2", children: [
            /* @__PURE__ */ e.jsx(t.Label, { htmlFor: `feature-${o}`, children: j }),
            /* @__PURE__ */ e.jsxs(t.Select, { value: l.data.features[o], onValueChange: (f) => l.setData("features", { ...l.data.features, [o]: f }), children: [
              /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: `feature-${o}`, className: "saas:w-full saas:sm:w-72", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
              /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "everyone", children: a("Everyone has it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("Only customers who were given it") }),
                /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off for everyone") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(S, { message: u[`features.${o}`] })
          ] }),
          x(o) > 0 && /* @__PURE__ */ e.jsx(N, { children: x(o) === 1 ? a("1 person loses it.") : a(":count people lose it.", { count: x(o) }) })
        ] }, o)) })
      ] }),
      /* @__PURE__ */ e.jsx(t.Card, { children: /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:grid saas:gap-4", children: [
        /* @__PURE__ */ e.jsx(A, { value: l.data.reason, onChange: (o) => l.setData("reason", o), error: u.reason }),
        /* @__PURE__ */ e.jsx(S, { message: u.confirmed ?? u.version }),
        /* @__PURE__ */ e.jsx("div", { children: /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: l.processing || h === null, children: a("Save") }) })
      ] }) })
    ] })
  ] });
}
function T({ list: s, columns: n, empty: c }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(t.Table, { children: [
      /* @__PURE__ */ e.jsx(t.TableHeader, { className: "saas:bg-muted/60 saas:max-lg:hidden", children: /* @__PURE__ */ e.jsx(t.TableRow, { children: n.map((i) => /* @__PURE__ */ e.jsx(t.TableHead, { className: "saas:first:pl-6 saas:last:pr-6", children: i.action ? /* @__PURE__ */ e.jsx("span", { className: "saas:sr-only", children: i.label }) : i.label }, i.label)) }) }),
      /* @__PURE__ */ e.jsxs(t.TableBody, { className: "saas:max-lg:block", children: [
        s.rows.map((i) => /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:grid saas:max-lg:grid-cols-[minmax(0,1fr)_auto] saas:max-lg:gap-1.5 saas:max-lg:px-6 saas:max-lg:py-3", children: n.map((r, l) => {
          const u = l > 0 && !r.action;
          return /* @__PURE__ */ e.jsxs(t.TableCell, { className: u ? "saas:lg:last:pr-6 saas:max-lg:col-span-2 saas:max-lg:row-auto saas:max-lg:flex saas:max-lg:items-baseline saas:max-lg:justify-between saas:max-lg:gap-3 saas:max-lg:p-0! saas:max-lg:text-right saas:max-lg:text-[0.8125rem] saas:max-lg:whitespace-normal" : `saas:max-lg:row-start-1 saas:max-lg:block saas:max-lg:p-0! saas:lg:first:pl-6 saas:lg:last:pr-6 saas:max-lg:whitespace-normal ${r.action ? "saas:text-right" : "saas:max-lg:col-start-1"}`, children: [
            u && /* @__PURE__ */ e.jsx("span", { className: "saas:shrink-0 saas:text-muted-foreground saas:lg:hidden", children: r.label }),
            /* @__PURE__ */ e.jsx("div", { className: "saas:min-w-0 saas:[overflow-wrap:anywhere]", children: r.cell(i) })
          ] }, r.label);
        }) }, i.id)),
        s.rows.length === 0 && /* @__PURE__ */ e.jsx(t.TableRow, { className: "saas:max-lg:block", children: /* @__PURE__ */ e.jsx(t.TableCell, { colSpan: n.length, className: "saas:h-24 saas:text-center saas:whitespace-normal saas:text-muted-foreground saas:max-lg:block saas:max-lg:h-auto saas:max-lg:py-8", children: c }) })
      ] })
    ] }),
    s.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:justify-between saas:gap-4 saas:border-t saas:border-border saas:px-6 saas:py-3 saas:text-sm saas:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("span", { children: a(":count in total", { count: s.total }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
        /* @__PURE__ */ e.jsx("span", { children: a("Page :page of :pages", { page: s.page, pages: s.pages }) }),
        /* @__PURE__ */ e.jsx(P, { href: s.previous, label: a("Previous page"), children: /* @__PURE__ */ e.jsx(we, {}) }),
        /* @__PURE__ */ e.jsx(P, { href: s.next, label: a("Next page"), children: /* @__PURE__ */ e.jsx(Se, {}) })
      ] })
    ] })
  ] });
}
function P({ href: s, label: n, children: c }) {
  return s === null ? /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", disabled: !0, "aria-label": n, children: c }) : /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "icon", className: "saas:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(b.Link, { href: s, preserveScroll: !0, "aria-label": n, children: c }) });
}
function $({ active: s, state: n }) {
  return /* @__PURE__ */ e.jsx(t.Badge, { variant: s ? "success" : "warning", className: "saas:max-w-full saas:whitespace-normal", children: n });
}
function W({ total: s, inUse: n }) {
  return s === n ? String(s) : a(":used of :total in use", { used: n, total: s });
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
function De({ query: s, entities: n, customers: c }) {
  t.useBreadcrumbs([{ label: a("Customers") }]);
  const i = (r) => {
    const l = { ...s, ...r };
    b.router.get(p("saas/customers"), { ...l.search && { search: l.search }, ...l.own && { own: 1 } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Customers") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Customers"), description: a("Everyone with an account who is not staff, what they have, and what they may have.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (r) => i({ search: r }), placeholder: a("Search by name or email…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.own ? "own" : "all", onValueChange: (r) => i({ own: r === "own" }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": a("Limits"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All customers") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "own", children: a("With limits set by staff") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(T, { list: c, empty: s.search || s.own ? a("No customer matches this.") : a("No customers yet. They appear here once they have an account."), columns: [
      {
        label: a("Customer"),
        cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(b.Link, { href: p(`saas/customers/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }),
          r.email !== r.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.email })
        ] })
      },
      { label: a("Workspaces they own"), cell: (r) => r.workspaces },
      ...n.map((r) => ({ label: r.label, cell: (l) => W(l.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("Limits"), cell: (r) => r.own ? /* @__PURE__ */ e.jsx(t.Badge, { variant: "outline", children: a("Set by staff") }) : /* @__PURE__ */ e.jsx("span", { className: "saas:text-muted-foreground", children: a("Same as everyone") }) }
    ] }) })
  ] });
}
const O = (s) => s === null ? a("Unlimited") : String(s), I = (s) => a(s ? "On" : "Off");
function $e({ customer: s, limits: n, features: c, suggested: i, workspaces: r, may: l, self: u }) {
  t.useBreadcrumbs([{ label: a("Customers"), href: p("saas/customers") }, { label: s.name }]);
  const [g, h] = w.useState(null), m = (d) => l.override && !u && /* @__PURE__ */ e.jsx(t.Button, { variant: "outline", size: "sm", "aria-label": a("Change :name", { name: d.label }), onClick: () => h(d), children: a("Change") });
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        description: s.email === s.name ? void 0 : s.email,
        back: { href: p("saas/customers"), label: a("Back to customers") },
        menu: l.log ? [{ label: a("What staff changed"), href: p(`activity?type=customer&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Q, {}) }] : void 0
      }
    ),
    u && l.override && /* @__PURE__ */ e.jsx(N, { children: a("This is your own account. A colleague has to change its limits and features.") }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Limits") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("How much they may have in all the workspaces they own. What is over it is not in use, and comes back when there is room.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: n.map((d) => /* @__PURE__ */ e.jsx(
        R,
        {
          label: d.label,
          action: m(d),
          value: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            a("May have: :limit", { limit: O(d.limit) }),
            /* @__PURE__ */ e.jsxs("span", { className: "saas:text-muted-foreground", children: [
              " · ",
              a("Has: :count", { count: W(d) })
            ] })
          ] }),
          children: d.own ? /* @__PURE__ */ e.jsx(_, { own: d.own }) : a("Same as everyone")
        },
        d.key
      )) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsxs(t.CardHeader, { children: [
        /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Features") }),
        /* @__PURE__ */ e.jsx(t.CardDescription, { children: a("What works in the workspaces they own.") })
      ] }),
      /* @__PURE__ */ e.jsx(t.CardContent, { className: "saas:divide-y saas:divide-border/60", children: c.map((d) => /* @__PURE__ */ e.jsxs(R, { label: d.label, action: m(d), value: /* @__PURE__ */ e.jsx(t.Badge, { variant: d.on ? "success" : "secondary", children: I(d.on) }), children: [
        d.everyone === "off" && /* @__PURE__ */ e.jsx("p", { children: a("Off for everyone, in Settings → Access. That comes before what is set here.") }),
        d.own ? /* @__PURE__ */ e.jsx(_, { own: d.own, said: I(d.own.value === 1) }) : d.everyone !== "off" && a("Same as everyone")
      ] }, d.key)) })
    ] }),
    r && /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Workspaces") }) }),
      /* @__PURE__ */ e.jsx(T, { list: r, empty: a("They are in no workspace yet."), columns: [
        { label: a("Workspace"), cell: (d) => /* @__PURE__ */ e.jsx(b.Link, { href: p(`saas/workspaces/${d.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: d.name }) },
        { label: a("Their role"), cell: (d) => H(d.role) },
        { label: a("State"), cell: (d) => /* @__PURE__ */ e.jsx($, { ...d }) }
      ] })
    ] }),
    g && /* @__PURE__ */ e.jsx(Oe, { customer: s, item: g, suggested: i, labels: Object.fromEntries(n.map((d) => [d.key, d.label])), onClose: () => h(null) }, g.key)
  ] });
}
function R({ label: s, value: n, action: c, children: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-start saas:justify-between saas:gap-4 saas:py-4 saas:first:pt-0 saas:last:pb-0", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "saas:min-w-0 saas:space-y-1 saas:text-sm", children: [
      /* @__PURE__ */ e.jsx("h3", { className: "saas:font-medium", children: s }),
      /* @__PURE__ */ e.jsx("div", { children: n }),
      /* @__PURE__ */ e.jsx("div", { className: "saas:text-[13px] saas:text-muted-foreground saas:[overflow-wrap:anywhere]", children: i })
    ] }),
    c
  ] });
}
function _({ own: s, said: n }) {
  const c = { said: n ?? O(s.value), until: s.until ? B(s.until) : "", by: s.by ?? a("the system"), on: s.on ? B(s.on) : "" };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { children: s.until ? a("Set to :said until :until, by :by on :on.", c) : a("Set to :said with no end date, by :by on :on.", c) }),
    /* @__PURE__ */ e.jsx("p", { children: a("Reason: :reason", { reason: s.reason }) })
  ] });
}
function Oe({ customer: s, item: n, suggested: c, labels: i, onClose: r }) {
  const l = "limit" in n ? n : null, u = l ? O(l.free) : I(n.everyone === "everyone"), g = p(`saas/customers/${s.id}/limits`), h = b.useForm({
    key: n.key,
    to: l ? "number" : n.on ? "off" : "on",
    value: l?.limit == null ? "" : String(l.limit),
    until: c,
    reason: ""
  }), m = h.errors, d = { key: h.data.key, to: h.data.to, value: ee(h.data.value), until: h.data.until }, x = E(`${g}/impact`, d, h.errors), o = Object.entries(x ?? {}), j = (f) => {
    f.preventDefault(), h.transform((v) => ({ ...v, ...d, confirmed: x })), h.post(g, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (f) => f || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { className: "saas:max-h-[calc(100dvh-2rem)] saas:overflow-y-auto", children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Change :name", { name: n.label }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: l ? a("For :customer. May have now: :limit. Has: :count.", { customer: s.name, limit: O(l.limit), count: W(l) }) : a("For :customer. Now: :state.", { customer: s.name, state: I(n.on) }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: j, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(k, { id: "to", label: a(l ? "May have" : "Set to"), error: m.to, children: /* @__PURE__ */ e.jsxs(t.Select, { value: h.data.to, onValueChange: (f) => h.setData("to", f), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { id: "to", className: "saas:w-full", children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          l ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "number", children: a("A number") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "unlimited", children: a("Unlimited") })
          ] }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("On") }),
            /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Off") })
          ] }),
          n.own && /* @__PURE__ */ e.jsx(t.SelectItem, { value: "default", children: a("Same as everyone (:default)", { default: u }) })
        ] })
      ] }) }),
      l && h.data.to === "number" && /* @__PURE__ */ e.jsx(k, { id: "value", label: a("How many"), error: m.value, children: /* @__PURE__ */ e.jsx(
        t.Input,
        {
          id: "value",
          type: "number",
          min: 0,
          step: 1,
          inputMode: "numeric",
          required: !0,
          value: h.data.value,
          "aria-invalid": m.value !== void 0,
          onChange: (f) => h.setData("value", f.target.value)
        }
      ) }),
      h.data.to !== "default" && /* @__PURE__ */ e.jsxs(
        k,
        {
          id: "until",
          label: a("Last day"),
          error: m.until,
          help: h.data.until ? a("After that it is the same as everyone again: :default.", { default: u }) : a("It stays until staff change it."),
          children: [
            h.data.until !== null && /* @__PURE__ */ e.jsx(t.DatePicker, { id: "until", value: h.data.until, invalid: m.until !== void 0, onChange: (f) => h.setData("until", f ?? c) }),
            /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:items-center saas:gap-2", children: [
              /* @__PURE__ */ e.jsx(t.Checkbox, { id: "no-end", checked: h.data.until === null, onCheckedChange: (f) => h.setData("until", f ? null : c) }),
              /* @__PURE__ */ e.jsx(t.Label, { htmlFor: "no-end", className: "saas:font-normal", children: a("No end date") })
            ] })
          ]
        }
      ),
      l && o.length > 0 && /* @__PURE__ */ e.jsx(N, { children: a("This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: o.map(([f, v]) => `${i[f] ?? f}: ${v}`).join(", ") }) }),
      l && x !== null && o.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "saas:text-sm saas:text-muted-foreground", children: a("Nothing goes out of use.") }),
      /* @__PURE__ */ e.jsx(A, { value: h.data.reason, onChange: (f) => h.setData("reason", f), error: m.reason }),
      /* @__PURE__ */ e.jsx(S, { message: m.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: h.processing || x === null, children: a("Save") })
      ] })
    ] })
  ] }) });
}
function Ie({ query: s, entities: n, workspaces: c }) {
  t.useBreadcrumbs([{ label: a("Workspaces") }]);
  const i = (r) => {
    const l = { ...s, ...r };
    b.router.get(p("saas/workspaces"), { ...l.search && { search: l.search }, ...l.state && { state: l.state } }, { preserveState: !0, replace: !0 });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: a("Workspaces") }),
    /* @__PURE__ */ e.jsx(t.PageHeader, { title: a("Workspaces"), description: a("Where customers keep their things and work with others. Each has one owner, whose limits count.") }),
    /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-wrap saas:items-center saas:gap-2", children: [
      /* @__PURE__ */ e.jsx(t.SearchInput, { value: s.search, onSearch: (r) => i({ search: r }), placeholder: a("Search by name or owner…") }),
      /* @__PURE__ */ e.jsxs(t.Select, { value: s.state ?? "all", onValueChange: (r) => i({ state: r === "all" ? null : r }), children: [
        /* @__PURE__ */ e.jsx(t.SelectTrigger, { className: "saas:w-56", "aria-label": a("State"), children: /* @__PURE__ */ e.jsx(t.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(t.SelectContent, { children: [
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "all", children: a("All workspaces") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "on", children: a("In use") }),
          /* @__PURE__ */ e.jsx(t.SelectItem, { value: "off", children: a("Not in use") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:py-0", children: /* @__PURE__ */ e.jsx(T, { list: c, empty: s.search || s.state ? a("No workspace matches this.") : a("No workspaces yet. Customers make them."), columns: [
      { label: a("Workspace"), cell: (r) => /* @__PURE__ */ e.jsx(b.Link, { href: p(`saas/workspaces/${r.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: r.name }) },
      { label: a("Owner"), cell: (r) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        r.owner.name,
        /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: r.owner.email !== r.owner.name && r.owner.email })
      ] }) },
      { label: a("People"), cell: (r) => r.people },
      ...n.map((r) => ({ label: r.label, cell: (l) => W(l.usage[r.key] ?? { total: 0, inUse: 0 }) })),
      { label: a("State"), cell: (r) => /* @__PURE__ */ e.jsx($, { ...r }) }
    ] }) })
  ] });
}
function Ae({ workspace: s, people: n, entities: c, may: i, self: r }) {
  t.useBreadcrumbs([{ label: a("Workspaces"), href: p("saas/workspaces") }, { label: s.name }]);
  const [l, u] = w.useState(null), [g, h] = w.useState(!1), m = p(`saas/workspaces/${s.id}`), d = i.switch && !r;
  return /* @__PURE__ */ e.jsxs("div", { className: "saas:flex saas:flex-col saas:gap-6", children: [
    /* @__PURE__ */ e.jsx(b.Head, { title: s.name }),
    /* @__PURE__ */ e.jsx(
      t.PageHeader,
      {
        title: s.name,
        back: { href: p("saas/workspaces"), label: a("Back to workspaces") },
        menu: [
          ...d ? [{
            label: s.staff ? a("Switch on again") : a("Switch off"),
            icon: /* @__PURE__ */ e.jsx(Ce, {}),
            destructive: !s.staff,
            onSelect: () => u({ url: `${m}/switch`, name: s.name, on: s.staff, whole: !0 })
          }] : [],
          ...i.transfer ? [{ label: a("Transfer to someone else"), icon: /* @__PURE__ */ e.jsx(ve, {}), onSelect: () => h(!0) }] : [],
          ...i.log ? [{ label: a("What staff changed"), href: p(`activity?type=workspace&subject=${s.id}`), icon: /* @__PURE__ */ e.jsx(Q, {}) }] : []
        ],
        children: /* @__PURE__ */ e.jsx($, { ...s })
      }
    ),
    r && i.switch && /* @__PURE__ */ e.jsx(N, { children: a("This is your own workspace. A colleague has to switch it, or what is in it, off and on.") }),
    /* @__PURE__ */ e.jsxs(t.Card, { children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Owner") }) }),
      /* @__PURE__ */ e.jsxs(t.CardContent, { className: "saas:text-sm", children: [
        i.customers ? /* @__PURE__ */ e.jsx(b.Link, { href: p(`saas/customers/${s.owner.id}`), className: "saas:font-medium saas:underline-offset-4 saas:hover:underline", children: s.owner.name }) : /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: s.owner.name }),
        s.owner.email !== s.owner.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-muted-foreground", children: s.owner.email })
      ] })
    ] }),
    c.map((x) => /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: x.label }) }),
      /* @__PURE__ */ e.jsx(T, { list: x, empty: a("Nothing here yet."), columns: [
        { label: a("Name"), cell: (o) => /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: o.title }) },
        { label: a("State"), cell: (o) => /* @__PURE__ */ e.jsx($, { ...o }) },
        ...d ? [{
          label: a("Actions"),
          action: !0,
          cell: (o) => /* @__PURE__ */ e.jsx(
            t.Button,
            {
              variant: "outline",
              size: "sm",
              "aria-label": o.staff ? a("Switch :name on again", { name: o.title }) : a("Switch :name off", { name: o.title }),
              onClick: () => u({ url: `${m}/${x.key}/${o.id}/switch`, name: o.title, on: o.staff, whole: !1 }),
              children: o.staff ? a("Switch on again") : a("Switch off")
            }
          )
        }] : []
      ] })
    ] }, x.key)),
    /* @__PURE__ */ e.jsxs(t.Card, { className: "saas:gap-0 saas:overflow-hidden saas:pb-0", children: [
      /* @__PURE__ */ e.jsx(t.CardHeader, { className: "saas:pb-5", children: /* @__PURE__ */ e.jsx(t.CardTitle, { children: a("Other people") }) }),
      /* @__PURE__ */ e.jsx(T, { list: n, empty: a("Only the owner is in this workspace."), columns: [
        { label: a("Person"), cell: (x) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("span", { className: "saas:font-medium", children: x.name }),
          x.email !== x.name && /* @__PURE__ */ e.jsx("div", { className: "saas:text-xs saas:text-muted-foreground", children: x.email })
        ] }) },
        { label: a("Role"), cell: (x) => x.invited ? a(":role, invited", { role: H(x.role) }) : H(x.role) }
      ] })
    ] }),
    l && /* @__PURE__ */ e.jsx(We, { switching: l, onClose: () => u(null) }),
    g && /* @__PURE__ */ e.jsx(Le, { workspace: s, url: `${m}/transfer`, labels: Object.fromEntries(c.map((x) => [x.key, x.label])), onClose: () => h(!1) })
  ] });
}
function We({ switching: { url: s, name: n, on: c, whole: i }, onClose: r }) {
  const l = b.useForm({ on: c, reason: "" }), u = (g) => {
    g.preventDefault(), l.post(s, { preserveScroll: !0, onSuccess: r });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (g) => g || r(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: c ? a("Switch :name on again?", { name: n }) : a("Switch :name off?", { name: n }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a(c ? "It is in use again as soon as the owner has room for it." : i ? "The workspace and everything in it go out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again." : "It goes out of use. People can still open and export it, and nothing is deleted. Only staff can switch it on again.") })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: u, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(A, { value: l.data.reason, onChange: (g) => l.setData("reason", g), error: l.errors.reason }),
      /* @__PURE__ */ e.jsx(S, { message: l.errors.on }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", variant: c ? "default" : "destructive", disabled: l.processing, children: a(c ? "Switch on again" : "Switch off") })
      ] })
    ] })
  ] }) });
}
function Le({ workspace: s, url: n, labels: c, onClose: i }) {
  const r = b.useForm({ email: "", reason: "" }), l = r.errors, u = E(`${n}/impact`, { email: r.data.email }, r.errors), g = Object.entries(u ?? {}), h = (m) => {
    m.preventDefault(), r.transform((d) => ({ ...d, confirmed: u })), r.post(n, { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ e.jsx(t.Dialog, { open: !0, onOpenChange: (m) => m || i(), children: /* @__PURE__ */ e.jsxs(t.DialogContent, { children: [
    /* @__PURE__ */ e.jsxs(t.DialogHeader, { children: [
      /* @__PURE__ */ e.jsx(t.DialogTitle, { children: a("Transfer :name", { name: s.name }) }),
      /* @__PURE__ */ e.jsx(t.DialogDescription, { children: a("The new owner gets the workspace and everything in it, and their limits count from then on. :owner stays in it as a workspace admin.", { owner: s.owner.name }) })
    ] }),
    /* @__PURE__ */ e.jsxs("form", { onSubmit: h, className: "saas:grid saas:gap-4", children: [
      /* @__PURE__ */ e.jsx(k, { id: "email", label: a("Email address of the new owner"), error: l.email, help: a("Someone with a verified account. They needn't be in the workspace yet."), children: /* @__PURE__ */ e.jsx(t.Input, { id: "email", type: "email", required: !0, value: r.data.email, "aria-invalid": l.email !== void 0, onChange: (m) => r.setData("email", m.target.value) }) }),
      g.length > 0 && /* @__PURE__ */ e.jsx(N, { children: a("They have no room for everything. This goes out of use: :things. Nothing is deleted, and it comes back when there is room.", { things: g.map(([m, d]) => `${c[m] ?? a("Workspaces")}: ${d}`).join(", ") }) }),
      /* @__PURE__ */ e.jsx(A, { value: r.data.reason, onChange: (m) => r.setData("reason", m), error: l.reason }),
      /* @__PURE__ */ e.jsx(S, { message: l.confirmed }),
      /* @__PURE__ */ e.jsxs(t.DialogFooter, { children: [
        /* @__PURE__ */ e.jsx(t.Button, { type: "button", variant: "outline", onClick: i, children: a("Cancel") }),
        /* @__PURE__ */ e.jsx(t.Button, { type: "submit", disabled: r.processing || u === null, children: a("Transfer") })
      ] })
    ] })
  ] }) });
}
ce({
  pages: {
    "Saas/Customers/Index": De,
    "Saas/Customers/Show": $e,
    "Saas/Workspaces/Index": Ie,
    "Saas/Workspaces/Show": Ae,
    "Saas/Access": ke
  }
});
