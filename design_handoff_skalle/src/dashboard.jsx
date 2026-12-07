/* Skalle CMO Command Center — Dashboard */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "emerald",
  "density": "comfortable",
  "heroVariant": "live",
  "showAmbient": true
}/*EDITMODE-END*/;

/* ---------- Mock data (realistic for a CMO agent) ---------- */
const USER = { name: "Arafat", plan: "Scale", credits: 18420, creditsMax: 25000 };

const KPIS = [
  { key: "rev", label: "Revenu attribué (30j)", value: "€184 320", delta: "+23.4%", deltaPos: true, sub: "vs. période précédente", spark: [12, 18, 14, 22, 26, 24, 32, 30, 38, 42, 48, 56] },
  { key: "pipe", label: "Pipeline généré", value: "€612k", delta: "+41 leads", deltaPos: true, sub: "342 prospects qualifiés", spark: [8, 14, 12, 18, 22, 20, 28, 32, 36, 34, 44, 52] },
  { key: "cac", label: "CAC blended", value: "€87", delta: "−12%", deltaPos: true, sub: "objectif €95", spark: [60, 56, 58, 52, 50, 48, 46, 44, 42, 40, 38, 38] },
  { key: "roas", label: "ROAS Superscale", value: "4.8×", delta: "+0.6", deltaPos: true, sub: "ads actives 12", spark: [22, 26, 24, 28, 32, 30, 34, 38, 36, 40, 44, 48] },
];

const DECISIONS = [
  {
    id: "d1", priority: "P0", impact: "high",
    type: "BUDGET_REALLOC",
    title: "Réallouer €4 200 du Meta vers Google Search",
    why: "Search montre un ROAS 6.2× vs Meta 2.8× sur les 7 derniers jours. CPL Search baissé de 38%.",
    eta: "Auto-applicable", confidence: 94, channel: "Ads",
  },
  {
    id: "d2", priority: "P0", impact: "high",
    type: "SEO_QUICKWIN",
    title: "12 quick-wins SEO détectés (position 4-8 → top 3)",
    why: "Mots-clés à fort intent commercial avec gap de contenu de 1 200 mots vs. concurrents.",
    eta: "8h de prod", confidence: 89, channel: "SEO",
  },
  {
    id: "d3", priority: "P1", impact: "medium",
    type: "CONTENT_REPURPOSE",
    title: "Republier l'article \"Lead Scoring\" en 14 posts LinkedIn",
    why: "Engagement organique en hausse de 64% sur LinkedIn. Stock de contenu sous-exploité.",
    eta: "Génération 2min", confidence: 86, channel: "Social",
  },
  {
    id: "d4", priority: "P1", impact: "medium",
    type: "PROSPECTION_BOOST",
    title: "Lancer séquence cold email — segment \"SaaS B2B 20-50 emp\"",
    why: "Lookalike de 248 prospects scorés 80+. Taux de réponse projeté 11.4%.",
    eta: "Setup en 4min", confidence: 91, channel: "Sales",
  },
  {
    id: "d5", priority: "P2", impact: "low",
    type: "CREATIVE_REFRESH",
    title: "3 créa Meta en fatigue (CTR -22%) — refresh recommandé",
    why: "Frequency >4.2 sur audience cold. Variations à tester déjà générées.",
    eta: "1-click", confidence: 78, channel: "Ads",
  },
];

const AGENTS = [
  { name: "SEO Sentinel", status: "thinking", task: "Audit semantique — 47/120 pages", icon: "📡", color: "emerald" },
  { name: "Ads Optimizer", status: "active", task: "Bid pacing Meta + Google", icon: "⚡", color: "violet" },
  { name: "Content Factory", status: "idle", task: "En attente de brief", icon: "✦", color: "amber" },
  { name: "Lead Scorer", status: "active", task: "Re-score 1 248 prospects", icon: "◎", color: "emerald" },
  { name: "Outreach Agent", status: "thinking", task: "Compose 24 messages perso.", icon: "✉", color: "violet" },
  { name: "Brand Watcher", status: "active", task: "Veille mentions × 14 sources", icon: "◐", color: "emerald" },
];

const SIGNALS = [
  { time: "2 min", text: "Concurrent <strong>Hubspot</strong> a lancé une campagne sur vos kw stratégiques", sev: "high" },
  { time: "14 min", text: "Pic d'engagement détecté sur LinkedIn — post \"AI for Marketing\"", sev: "info" },
  { time: "38 min", text: "47 nouveaux backlinks gagnés cette semaine (+18%)", sev: "good" },
  { time: "1 h", text: "Drop de trafic organique sur 3 pages produit — investigation en cours", sev: "warn" },
  { time: "2 h", text: "Email \"Q2 Pricing\" — taux d'ouverture 64% (top 5%)", sev: "good" },
];

const CHANNELS = [
  { name: "Organic Search", value: 42, revenue: "€77.4k", color: "emerald" },
  { name: "Paid Ads", value: 28, revenue: "€51.6k", color: "violet" },
  { name: "Email", value: 14, revenue: "€25.8k", color: "amber" },
  { name: "Social", value: 9, revenue: "€16.6k", color: "emerald" },
  { name: "Direct/Referral", value: 7, revenue: "€12.9k", color: "violet" },
];

/* ---------- Helpers ---------- */
const accentMap = {
  emerald: { fg: "oklch(0.74 0.17 158)", soft: "oklch(0.74 0.17 158 / 0.14)", line: "oklch(0.74 0.17 158 / 0.35)" },
  violet:  { fg: "oklch(0.70 0.18 295)", soft: "oklch(0.70 0.18 295 / 0.14)", line: "oklch(0.70 0.18 295 / 0.35)" },
  amber:   { fg: "oklch(0.78 0.16 75)",  soft: "oklch(0.78 0.16 75 / 0.14)",  line: "oklch(0.78 0.16 75 / 0.35)" },
};

function Sparkline({ data, color = "emerald", height = 36 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const w = 120, h = height;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / Math.max(1, max - min)) * h;
    return [x, y];
  });
  const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  const fill = `${d} L${w},${h} L0,${h} Z`;
  const c = accentMap[color]?.fg || accentMap.emerald.fg;
  const id = "sg-" + color;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.45" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#${id})`} />
      <path d={d} stroke={c} strokeWidth="1.5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={c} />
    </svg>
  );
}

function Bar({ data, color = "emerald" }) {
  const max = Math.max(...data);
  const c = accentMap[color]?.fg || accentMap.emerald.fg;
  return (
    <div className="flex items-end gap-[3px] h-10">
      {data.map((v, i) => (
        <div key={i} className="grow-up" style={{
          width: 6, height: `${(v / max) * 100}%`,
          background: `linear-gradient(180deg, ${c}, ${c.replace(')', ' / 0.3)')})`,
          borderRadius: 2, animationDelay: `${i * 30}ms`,
        }} />
      ))}
    </div>
  );
}

/* ---------- Sidebar ---------- */
function Sidebar({ accent }) {
  const c = accentMap[accent];
  const sections = [
    { label: "Command", items: [
      { name: "Dashboard", icon: "▣", active: true },
      { name: "Autopilot", icon: "✦", badge: "IA" },
    ]},
    { label: "Intelligence", items: [
      { name: "Keywords", icon: "◎" },
      { name: "Concurrents", icon: "⌕" },
      { name: "Brand Watch", icon: "◐" },
    ]},
    { label: "Création", items: [
      { name: "Superscale Ads", icon: "⚡" },
      { name: "SEO Factory", icon: "▤" },
      { name: "Content Factory", icon: "✶" },
      { name: "Calendrier", icon: "▦" },
      { name: "Images IA", icon: "▢" },
    ]},
    { label: "Reporting", items: [
      { name: "Analytics", icon: "↗" },
      { name: "Attribution", icon: "◇" },
    ]},
  ];

  return (
    <aside className="w-[240px] shrink-0 h-screen sticky top-0 flex flex-col"
      style={{ background: "oklch(0.12 0.018 260 / 0.85)", borderRight: "1px solid var(--line)", backdropFilter: "blur(20px)" }}>
      {/* Logo */}
      <div className="h-14 px-4 flex items-center gap-2.5 border-b" style={{ borderColor: "var(--line)" }}>
        <div className="h-7 w-7 rounded-lg flex items-center justify-center font-display font-bold text-[14px]"
          style={{ background: c.soft, border: `1px solid ${c.line}`, color: c.fg }}>S</div>
        <span className="font-display font-bold text-[15px]">Skalle</span>
        <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded font-mono"
          style={{ background: c.soft, color: c.fg, border: `1px solid ${c.line}` }}>CMO</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {sections.map((sec) => (
          <div key={sec.label}>
            <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>
              {sec.label}
            </p>
            <ul className="space-y-0.5">
              {sec.items.map((it) => (
                <li key={it.name}>
                  <a className="group flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[13px] font-medium transition-all cursor-pointer"
                    style={it.active
                      ? { background: c.soft, color: "white", borderLeft: `2px solid ${c.fg}`, paddingLeft: 6 }
                      : { color: "var(--fg-dim)", borderLeft: "2px solid transparent", paddingLeft: 6 }}
                    onMouseEnter={(e) => { if (!it.active) e.currentTarget.style.background = "oklch(1 0 0 / 0.04)"; }}
                    onMouseLeave={(e) => { if (!it.active) e.currentTarget.style.background = "transparent"; }}>
                    <span className="font-mono text-[14px]" style={{ color: it.active ? c.fg : "var(--fg-mute)" }}>{it.icon}</span>
                    <span className="flex-1 truncate">{it.name}</span>
                    {it.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded font-mono"
                        style={{ background: c.soft, color: c.fg, border: `1px solid ${c.line}` }}>
                        {it.badge}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Budget IA */}
        <div className="card-soft p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium" style={{ color: "var(--fg-dim)" }}>Budget IA</span>
            <span className="text-[11px] font-bold font-mono" style={{ color: c.fg }}>$24.80 / $50</span>
          </div>
          <div className="h-1 rounded-full overflow-hidden" style={{ background: "oklch(1 0 0 / 0.08)" }}>
            <div className="h-full rounded-full" style={{ width: "49.6%", background: c.fg }} />
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="dot pulse-dot" style={{ background: c.fg }}></span>
            <span className="text-[10px]" style={{ color: "var(--fg-mute)" }}>3 agents en activité</span>
          </div>
        </div>

        {/* Switch CSO */}
        <a className="flex items-center gap-2 px-2.5 py-2 rounded-md text-[12px] font-medium cursor-pointer"
          style={{ background: "oklch(0.70 0.18 295 / 0.12)", border: "1px solid oklch(0.70 0.18 295 / 0.25)", color: "oklch(0.78 0.15 295)" }}>
          <span className="font-mono">→</span>
          <span className="flex-1">Sales OS</span>
          <span className="text-[10px] opacity-60">⌘K</span>
        </a>
      </nav>

      {/* User */}
      <div className="p-3 border-t" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold"
            style={{ background: c.soft, color: c.fg, border: `1px solid ${c.line}` }}>AE</div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold truncate">{USER.name} Etoure</p>
            <p className="text-[10px] truncate" style={{ color: "var(--fg-mute)" }}>arafat@skalle.io</p>
          </div>
          <button className="p-1.5 rounded-md text-[12px]" style={{ color: "var(--fg-mute)" }}>⏻</button>
        </div>
      </div>
    </aside>
  );
}

/* ---------- Top bar ---------- */
function TopBar({ accent, heroVariant }) {
  const c = accentMap[accent];
  const now = new Date();
  const greeting = now.getHours() < 12 ? "Bonjour" : now.getHours() < 18 ? "Bon après-midi" : "Bonsoir";
  const dateStr = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl"
      style={{ background: "oklch(0.14 0.018 260 / 0.78)", borderBottom: "1px solid var(--line)" }}>
      <div className="px-8 h-14 flex items-center gap-4">
        <div className="flex items-center gap-2 text-[12px] font-mono" style={{ color: "var(--fg-mute)" }}>
          <span>marketing-os</span>
          <span style={{ color: "var(--fg-mute)" }}>/</span>
          <span style={{ color: "var(--fg)" }}>command-center</span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md mx-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px]"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            <span className="font-mono">⌕</span>
            <span className="flex-1">Demander à l'agent... <span style={{ color: "var(--fg-mute)" }}>"améliore le ROAS Meta"</span></span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: "oklch(1 0 0 / 0.05)", border: "1px solid var(--line)", color: "var(--fg-mute)" }}>⌘K</kbd>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium"
            style={{ background: c.soft, color: c.fg, border: `1px solid ${c.line}` }}>
            <span className="dot pulse-dot" style={{ background: c.fg }}></span>
            Autopilot ON
          </span>
          <button className="h-8 w-8 rounded-md text-[14px] flex items-center justify-center"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            <span className="font-mono">◔</span>
          </button>
          <button className="h-8 w-8 rounded-md text-[14px] flex items-center justify-center relative"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            <span className="font-mono">⛭</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero / Morning Brief ---------- */
function Hero({ accent }) {
  const c = accentMap[accent];
  return (
    <section className="card relative overflow-hidden">
      {/* Decorative orbits */}
      <div className="absolute inset-0 bg-grid opacity-[0.4] pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${c.soft}, transparent 60%)`, filter: "blur(40px)" }}></div>

      <div className="relative p-8 grid grid-cols-12 gap-8">
        {/* Left — greeting + brief */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] mb-3" style={{ color: "var(--fg-mute)" }}>
              <span className="dot pulse-dot" style={{ background: c.fg }}></span>
              Morning Brief · Lundi 27 avril
            </div>
            <h1 className="font-display text-[44px] leading-[1.05] font-semibold">
              Bonjour <span className="text-grad-emerald">{USER.name}</span>.<br />
              <span style={{ color: "var(--fg-dim)" }}>Votre agent a travaillé </span>
              <span className="tabular">7h21</span>
              <span style={{ color: "var(--fg-dim)" }}> cette nuit.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed max-w-xl" style={{ color: "var(--fg-dim)" }}>
              <strong style={{ color: "var(--fg)" }}>5 décisions</strong> sont prêtes à être validées,
              dont <strong style={{ color: c.fg }}>2 prioritaires</strong> qui peuvent générer
              <strong style={{ color: "var(--fg)" }}> +€32k de pipeline</strong> sur les 14 prochains jours.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 rounded-lg font-semibold text-[13px] transition-all hover:brightness-110"
              style={{ background: c.fg, color: "oklch(0.14 0.018 260)" }}>
              Examiner les 5 décisions →
            </button>
            <button className="px-5 py-2.5 rounded-lg font-medium text-[13px]"
              style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line-strong)", color: "var(--fg)" }}>
              Tout auto-valider
            </button>
            <span className="text-[11px] ml-2 font-mono" style={{ color: "var(--fg-mute)" }}>
              Confiance moyenne 87%
            </span>
          </div>
        </div>

        {/* Right — Live agent radar */}
        <div className="col-span-12 lg:col-span-5">
          <div className="card-soft p-5 h-full relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Agent activity</p>
                <p className="font-display text-[18px] font-semibold mt-1">Live</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>Tâches/min</p>
                <p className="font-display text-[22px] font-bold tabular" style={{ color: c.fg }}>14.2</p>
              </div>
            </div>

            {/* Radar viz */}
            <div className="relative h-[160px] flex items-center justify-center my-2">
              <div className="absolute h-32 w-32 rounded-full border" style={{ borderColor: c.line, opacity: 0.4 }}></div>
              <div className="absolute h-24 w-24 rounded-full border" style={{ borderColor: c.line, opacity: 0.5 }}></div>
              <div className="absolute h-16 w-16 rounded-full border" style={{ borderColor: c.line, opacity: 0.6 }}></div>
              <div className="absolute h-3 w-3 rounded-full radar-ring" style={{ background: c.fg }}></div>
              <div className="absolute h-3 w-3 rounded-full radar-ring" style={{ background: c.fg, animationDelay: "0.8s" }}></div>
              <div className="absolute h-3 w-3 rounded-full radar-ring" style={{ background: c.fg, animationDelay: "1.6s" }}></div>
              <div className="relative h-10 w-10 rounded-full flex items-center justify-center font-mono text-[16px]"
                style={{ background: c.soft, border: `1px solid ${c.line}`, color: c.fg }}>◉</div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t" style={{ borderColor: "var(--line)" }}>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>Décisions</p>
                <p className="font-display text-[18px] font-bold tabular">128</p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>Exécutées</p>
                <p className="font-display text-[18px] font-bold tabular" style={{ color: c.fg }}>94</p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>Économies</p>
                <p className="font-display text-[18px] font-bold tabular">€8.4k</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- KPI strip ---------- */
function KpiStrip({ accent }) {
  const c = accentMap[accent];
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {KPIS.map((k, i) => (
        <div key={k.key} className="card p-5 fade-up" style={{ animationDelay: `${i * 60}ms` }}>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em]" style={{ color: "var(--fg-mute)" }}>
            {k.label}
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-display text-[30px] font-bold tabular leading-none">{k.value}</p>
            <span className="text-[12px] font-semibold tabular px-1.5 py-0.5 rounded"
              style={{
                background: k.deltaPos ? c.soft : "oklch(0.68 0.22 22 / 0.14)",
                color: k.deltaPos ? c.fg : "oklch(0.78 0.18 22)",
              }}>
              {k.delta}
            </span>
          </div>
          <p className="mt-2 text-[11.5px]" style={{ color: "var(--fg-mute)" }}>{k.sub}</p>
          <div className="mt-3 -mx-1">
            <Sparkline data={k.spark} color={accent} height={32} />
          </div>
        </div>
      ))}
    </section>
  );
}

/* ---------- Decision card ---------- */
function DecisionCard({ d, accent, idx }) {
  const c = accentMap[accent];
  const prCol = d.priority === "P0" ? "oklch(0.78 0.18 22)" : d.priority === "P1" ? "oklch(0.78 0.16 75)" : "var(--fg-dim)";
  const prBg  = d.priority === "P0" ? "oklch(0.78 0.18 22 / 0.14)" : d.priority === "P1" ? "oklch(0.78 0.16 75 / 0.14)" : "oklch(1 0 0 / 0.05)";
  return (
    <div className="card-soft p-4 hover:translate-y-[-1px] transition-all cursor-pointer fade-up group"
      style={{ animationDelay: `${idx * 50}ms` }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = c.line}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = ""}>
      <div className="flex items-start gap-3">
        <div className="flex flex-col items-center gap-2 pt-0.5">
          <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded"
            style={{ background: prBg, color: prCol }}>{d.priority}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>
            <span>{d.channel}</span>
            <span>·</span>
            <span>{d.eta}</span>
            <span className="ml-auto flex items-center gap-1" style={{ color: c.fg }}>
              <span className="dot" style={{ background: c.fg }}></span>
              {d.confidence}%
            </span>
          </div>
          <h4 className="font-display text-[15.5px] font-semibold mt-1.5 leading-snug">{d.title}</h4>
          <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "var(--fg-dim)" }}>{d.why}</p>
          <div className="mt-3 flex items-center gap-2">
            <button className="text-[11.5px] font-semibold px-3 py-1.5 rounded-md transition-all"
              style={{ background: c.fg, color: "oklch(0.14 0.018 260)" }}>
              Approuver
            </button>
            <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
              style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
              Modifier
            </button>
            <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md ml-auto"
              style={{ color: "var(--fg-mute)" }}>
              Rejeter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DecisionsBrief({ accent }) {
  const c = accentMap[accent];
  return (
    <section className="card p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>
            <span className="dot pulse-dot" style={{ background: c.fg }}></span>
            Décisions IA · à valider
          </div>
          <h2 className="font-display text-[24px] font-semibold mt-1.5">Le brief du jour</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            Filtrer
          </button>
          <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            Historique
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {DECISIONS.map((d, i) => <DecisionCard key={d.id} d={d} accent={accent} idx={i} />)}
      </div>
    </section>
  );
}

/* ---------- Performance Chart (line) ---------- */
function PerformanceChart({ accent }) {
  const c = accentMap[accent];
  // 30 days revenue + spend
  const revenue = Array.from({ length: 30 }, (_, i) => 2400 + Math.sin(i / 3) * 800 + i * 95 + Math.random() * 400);
  const spend   = Array.from({ length: 30 }, (_, i) => 1200 + Math.sin(i / 4 + 1) * 300 + i * 28 + Math.random() * 200);

  const w = 600, h = 200, pad = 8;
  const max = Math.max(...revenue, ...spend);
  const toPath = (data) => data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - (v / max) * (h - pad * 2);
    return [x, y];
  });
  const rev = toPath(revenue), sp = toPath(spend);
  const dRev = rev.map((p, i) => i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`).join(" ");
  const dSp = sp.map((p, i) => i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`).join(" ");
  const fillRev = `${dRev} L${rev[rev.length-1][0]},${h-pad} L${rev[0][0]},${h-pad} Z`;

  return (
    <section className="card p-6">
      <div className="flex items-center justify-between mb-1">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Performance · 30j</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">Revenu vs. dépense</h3>
        </div>
        <div className="flex items-center gap-1.5 text-[11px]">
          {["7j","30j","90j"].map((p, i) => (
            <button key={p} className="px-2.5 py-1 rounded-md font-medium"
              style={i === 1
                ? { background: c.soft, color: c.fg, border: `1px solid ${c.line}` }
                : { color: "var(--fg-mute)" }}>{p}</button>
          ))}
        </div>
      </div>

      <div className="flex items-baseline gap-6 mt-4 mb-2">
        <div>
          <p className="text-[11px]" style={{ color: "var(--fg-mute)" }}>Revenu</p>
          <p className="font-display text-[26px] font-bold tabular" style={{ color: c.fg }}>€184 320</p>
        </div>
        <div>
          <p className="text-[11px]" style={{ color: "var(--fg-mute)" }}>Dépense</p>
          <p className="font-display text-[26px] font-bold tabular" style={{ color: "var(--fg-dim)" }}>€38 412</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-[11px]" style={{ color: "var(--fg-mute)" }}>Profit net</p>
          <p className="font-display text-[26px] font-bold tabular">€145 908</p>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full mt-2" preserveAspectRatio="none" style={{ height: 200 }}>
        <defs>
          <linearGradient id="grad-rev" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={c.fg} stopOpacity="0.35" />
            <stop offset="100%" stopColor={c.fg} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* gridlines */}
        {[0.25, 0.5, 0.75].map((p) => (
          <line key={p} x1={pad} x2={w-pad} y1={pad + (h-pad*2)*p} y2={pad + (h-pad*2)*p}
            stroke="oklch(0.98 0.01 260 / 0.06)" strokeDasharray="2,4" />
        ))}
        <path d={fillRev} fill="url(#grad-rev)" />
        <path d={dRev} stroke={c.fg} strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={dSp} stroke="oklch(0.98 0.01 260 / 0.35)" strokeWidth="1.5" fill="none" strokeDasharray="3,3" strokeLinejoin="round" />
        {/* End points */}
        <circle cx={rev[rev.length-1][0]} cy={rev[rev.length-1][1]} r="4" fill={c.fg} />
        <circle cx={rev[rev.length-1][0]} cy={rev[rev.length-1][1]} r="9" fill={c.fg} opacity="0.2" />
      </svg>

      <div className="flex items-center gap-5 mt-2 text-[11.5px]">
        <span className="flex items-center gap-2" style={{ color: "var(--fg-dim)" }}>
          <span style={{ width: 12, height: 2, background: c.fg, borderRadius: 1 }}></span>
          Revenu attribué
        </span>
        <span className="flex items-center gap-2" style={{ color: "var(--fg-dim)" }}>
          <span style={{ width: 12, height: 2, background: "oklch(0.98 0.01 260 / 0.35)", borderRadius: 1 }}></span>
          Dépense ads
        </span>
      </div>
    </section>
  );
}

/* ---------- Channel attribution ---------- */
function ChannelMix({ accent }) {
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Attribution</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">Mix canaux</h3>
        </div>
        <span className="text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>Modèle data-driven</span>
      </div>
      <div className="space-y-3">
        {CHANNELS.map((ch, i) => {
          const col = accentMap[ch.color]?.fg || accentMap.emerald.fg;
          return (
            <div key={ch.name} className="fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-[13px] font-medium">{ch.name}</span>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px]" style={{ color: "var(--fg-mute)" }}>{ch.value}%</span>
                  <span className="font-display tabular text-[14px] font-semibold">{ch.revenue}</span>
                </div>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(1 0 0 / 0.05)" }}>
                <div className="h-full rounded-full grow-up" style={{
                  width: `${ch.value * 2}%`, transformOrigin: "left",
                  background: `linear-gradient(90deg, ${col}, ${col.replace(')', ' / 0.5)')})`,
                  animation: "growUp 0.8s cubic-bezier(0.16,1,0.3,1) both",
                  animationDelay: `${i * 80}ms`,
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Agent grid ---------- */
function AgentGrid({ accent }) {
  const c = accentMap[accent];
  const statusMeta = {
    thinking: { label: "Pense", color: c.fg, anim: true },
    active: { label: "Actif", color: c.fg, anim: false },
    idle: { label: "En veille", color: "var(--fg-mute)", anim: false },
  };
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Squad IA</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">6 agents en service</h3>
        </div>
        <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
          style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
          Configurer
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {AGENTS.map((a, i) => {
          const ac = accentMap[a.color] || accentMap.emerald;
          const meta = statusMeta[a.status];
          return (
            <div key={a.name} className="card-soft p-3.5 relative overflow-hidden fade-up"
              style={{ animationDelay: `${i * 50}ms` }}>
              {a.status === "thinking" && <div className="scan absolute inset-0"></div>}
              <div className="relative flex items-center gap-3">
                <div className="h-9 w-9 shrink-0 rounded-lg flex items-center justify-center text-[16px]"
                  style={{ background: ac.soft, border: `1px solid ${ac.line}`, color: ac.fg }}>
                  {a.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold truncate">{a.name}</p>
                    <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{
                        background: a.status === "idle" ? "oklch(1 0 0 / 0.04)" : ac.soft,
                        color: a.status === "idle" ? "var(--fg-mute)" : ac.fg,
                      }}>
                      {a.status === "thinking" && <span className="dot pulse-dot mr-1" style={{ background: ac.fg, width: 4, height: 4 }}></span>}
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-[11.5px] mt-0.5 truncate" style={{ color: "var(--fg-mute)" }}>{a.task}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Signal feed ---------- */
function SignalFeed({ accent }) {
  const c = accentMap[accent];
  const sevMeta = {
    high: { col: "oklch(0.78 0.18 22)", bg: "oklch(0.78 0.18 22 / 0.14)", icon: "▲" },
    warn: { col: "oklch(0.78 0.16 75)", bg: "oklch(0.78 0.16 75 / 0.14)", icon: "⚠" },
    info: { col: c.fg, bg: c.soft, icon: "ⓘ" },
    good: { col: c.fg, bg: c.soft, icon: "✓" },
  };
  return (
    <section className="card p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Signal feed</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">Veille temps réel</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono" style={{ color: c.fg }}>
          <span className="dot pulse-dot" style={{ background: c.fg }}></span>
          live · 14 sources
        </span>
      </div>
      <ul className="space-y-3">
        {SIGNALS.map((s, i) => {
          const m = sevMeta[s.sev];
          return (
            <li key={i} className="flex items-start gap-3 fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="h-7 w-7 shrink-0 rounded-md flex items-center justify-center text-[12px] font-mono"
                style={{ background: m.bg, color: m.col }}>{m.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] leading-snug" dangerouslySetInnerHTML={{ __html: s.text }}></p>
                <p className="text-[10.5px] font-mono mt-0.5" style={{ color: "var(--fg-mute)" }}>il y a {s.time}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Quick actions ---------- */
function QuickActions({ accent }) {
  const c = accentMap[accent];
  const actions = [
    { title: "Content Factory", desc: "30 posts en un clic", icon: "✶", count: "12 templates" },
    { title: "Audit SEO", desc: "Analyser un domaine", icon: "▤", count: "0.4 crédits" },
    { title: "Spy concurrents", desc: "Toutes leurs ads en live", icon: "⌕", count: "Live" },
    { title: "Lancer campagne", desc: "Email + LinkedIn + DM", icon: "⚡", count: "Multi-canal" },
  ];
  return (
    <section>
      <div className="flex items-center gap-3 mb-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Actions rapides</p>
        <div className="h-px flex-1" style={{ background: "var(--line)" }}></div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {actions.map((a, i) => (
          <a key={a.title} className="card-soft p-4 group cursor-pointer relative overflow-hidden transition-all hover:translate-y-[-2px] fade-up"
            style={{ animationDelay: `${i * 60}ms` }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = c.line}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = ""}>
            <div className="flex items-start justify-between mb-3">
              <div className="h-9 w-9 rounded-lg flex items-center justify-center text-[15px]"
                style={{ background: c.soft, border: `1px solid ${c.line}`, color: c.fg }}>{a.icon}</div>
              <span className="text-[9.5px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>{a.count}</span>
            </div>
            <h4 className="font-display text-[14.5px] font-semibold">{a.title}</h4>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--fg-mute)" }}>{a.desc}</p>
            <span className="absolute bottom-3 right-3 font-mono text-[14px] opacity-30 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" style={{ color: c.fg }}>→</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------- Tweaks Panel ---------- */
function CMOTweaks() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  return (
    <TweaksPanel>
      <TweakSection title="Identité visuelle">
        <TweakRadio
          label="Accent IA"
          value={tweaks.accent}
          onChange={(v) => setTweak('accent', v)}
          options={[
            { value: "emerald", label: "Emerald" },
            { value: "violet", label: "Violet" },
            { value: "amber", label: "Amber" },
          ]}
        />
        <TweakToggle
          label="Halo ambient"
          checked={tweaks.showAmbient}
          onChange={(v) => setTweak('showAmbient', v)}
        />
      </TweakSection>
      <TweakSection title="Layout">
        <TweakRadio
          label="Densité"
          value={tweaks.density}
          onChange={(v) => setTweak('density', v)}
          options={[
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Confort" },
          ]}
        />
        <TweakRadio
          label="Hero"
          value={tweaks.heroVariant}
          onChange={(v) => setTweak('heroVariant', v)}
          options={[
            { value: "live", label: "Radar live" },
            { value: "minimal", label: "Minimal" },
          ]}
        />
      </TweakSection>
    </TweaksPanel>
  );
}

/* ---------- App ---------- */
function App() {
  const [tweaks] = useTweaks(TWEAK_DEFAULTS);
  const accent = tweaks.accent || "emerald";
  const dense = tweaks.density === "compact";

  React.useEffect(() => {
    const ambient = document.querySelector('.ambient');
    if (ambient) ambient.style.display = tweaks.showAmbient ? '' : 'none';
  }, [tweaks.showAmbient]);

  const padX = dense ? "px-6" : "px-8";
  const gap = dense ? "gap-4" : "gap-5";

  return (
    <>
      <CMOTweaks />
      <div className="flex min-h-screen">
        <Sidebar accent={accent} />
        <main className="flex-1 min-w-0">
          <TopBar accent={accent} heroVariant={tweaks.heroVariant} />
          <div className={`${padX} py-7 space-y-${dense ? '4' : '6'} max-w-[1400px] mx-auto`} data-screen-label="01 Dashboard">
            <Hero accent={accent} />
            <KpiStrip accent={accent} />

            <div className={`grid grid-cols-1 xl:grid-cols-3 ${gap}`}>
              <div className="xl:col-span-2 space-y-5">
                <DecisionsBrief accent={accent} />
                <PerformanceChart accent={accent} />
              </div>
              <div className="space-y-5">
                <AgentGrid accent={accent} />
                <SignalFeed accent={accent} />
                <ChannelMix accent={accent} />
              </div>
            </div>

            <QuickActions accent={accent} />

            <footer className="pt-8 pb-4 flex items-center justify-between text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>
              <span>SKALLE · CMO Command Center · v2.4</span>
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="dot pulse-dot" style={{ background: accentMap[accent].fg, width: 4, height: 4 }}></span>
                  All systems operational
                </span>
                <span>uptime 99.98%</span>
              </span>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}

window.App = App;
