/* Skalle CSO Command Center — Sales Dashboard */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "violet",
  "density": "comfortable",
  "showAmbient": true
}/*EDITMODE-END*/;

const USER = { name: "Arafat", plan: "Scale", credits: 18420 };

/* ---------- Color tokens ---------- */
const C = {
  violet: { fg: "oklch(0.74 0.17 295)", soft: "oklch(0.70 0.18 295 / 0.14)", line: "oklch(0.70 0.18 295 / 0.35)" },
  hot:    { fg: "oklch(0.78 0.18 22)",  soft: "oklch(0.78 0.18 22 / 0.14)",  line: "oklch(0.78 0.18 22 / 0.35)"  },
  warm:   { fg: "oklch(0.78 0.16 75)",  soft: "oklch(0.78 0.16 75 / 0.14)",  line: "oklch(0.78 0.16 75 / 0.35)"  },
  cold:   { fg: "oklch(0.70 0.10 230)", soft: "oklch(0.70 0.10 230 / 0.14)", line: "oklch(0.70 0.10 230 / 0.30)" },
  emerald:{ fg: "oklch(0.74 0.17 158)", soft: "oklch(0.74 0.17 158 / 0.14)", line: "oklch(0.74 0.17 158 / 0.35)" },
  rose:   { fg: "oklch(0.74 0.17 350)", soft: "oklch(0.74 0.17 350 / 0.14)", line: "oklch(0.74 0.17 350 / 0.35)" },
};

/* ---------- Mock data ---------- */
const KPIS = [
  { key: "hot", label: "Leads HOT à actionner", value: "12", delta: "+5 cette nuit", deltaPos: true, sub: "score > 80, jamais contactés", spark: [4,6,5,8,7,10,9,11,13,15,14,17] },
  { key: "pipeline", label: "Pipeline ouvert", value: "€612k", delta: "+€84k", deltaPos: true, sub: "342 opportunités actives", spark: [180,210,200,240,265,280,310,340,360,380,420,460] },
  { key: "reply", label: "Taux de réponse 7j", value: "12.4%", delta: "+2.1pts", deltaPos: true, sub: "vs. semaine précédente", spark: [9,10,9.5,11,12,11.5,12.4] },
  { key: "won", label: "Deals gagnés (MTD)", value: "8", delta: "€42k MRR", deltaPos: true, sub: "objectif mensuel 12", spark: [1,1,2,2,3,4,5,5,6,7,8] },
];

const HOT_LEADS = [
  {
    id: 1, name: "Sarah Nguyen", role: "Head of Growth", co: "Skyward SaaS",
    score: 95, temp: "HOT", source: "Signals · recrute Sales Mgr × 3",
    insight: "Vient de signer une Series A · scale agressif en cours · cherche outil pour industrialiser l'outbound. Match parfait avec votre ICP.",
    hook: "\"Sarah, j'ai vu que Skyward recrute 3 SDR. Plutôt que d'embaucher, on aide les boîtes en hyper-croissance à faire le travail de 3 SDR avec 1 personne — 15min cette semaine ?\"",
    last: "détectée il y a 38min", initials: "SN", avatarColor: C.rose,
  },
  {
    id: 2, name: "Marc Tessier", role: "VP Sales", co: "Vega Capital",
    score: 92, temp: "HOT", source: "LinkedIn · a liké votre post",
    insight: "VP Sales chez VC tier-1 · audience cible parfaite · 1 200 connexions communes · engagement chaud (3 likes en 7j).",
    hook: "\"Marc, sympa de voir vos likes sur les posts AI Sales. Vous testez quoi en interne pour Vega côté outbound ?\"",
    last: "engagement il y a 1h", initials: "MT", avatarColor: C.violet,
  },
  {
    id: 3, name: "Anaïs Dupont", role: "CMO", co: "Helix BioTech",
    score: 91, temp: "HOT", source: "Signals · levée €4.2M + recrute CMO ext.",
    insight: "Vient de lever Series A · scale-up phase d'expansion commerciale · son profil match exactement notre meilleur cohort de clients.",
    hook: "\"Anaïs, félicitations pour la levée. Question rapide : Helix prévoit-il de muscler son outbound 'side' ?\"",
    last: "détectée il y a 3h", initials: "AD", avatarColor: C.emerald,
  },
  {
    id: 4, name: "Hugo Charpentier", role: "Founder", co: "Drift Studio",
    score: 88, temp: "HOT", source: "Reply · a posé une question",
    insight: "Founder qui scale solo · a répondu \"Comment vous différenciez de Hubspot ?\" — signal d'achat fort, attend une réponse claire.",
    hook: "Réponse IA suggérée disponible — closing direct ou approfondissement de la question.",
    last: "à répondre · 2h", initials: "HC", avatarColor: C.warm, reply: true,
  },
];

const FUNNEL = [
  { label: "Nouveau", count: 47, value: 0, color: C.violet },
  { label: "Étudié", count: 28, value: 0, color: C.violet },
  { label: "Contacté", count: 64, value: 320, color: C.warm },
  { label: "A répondu", count: 12, value: 180, color: C.emerald },
  { label: "Rendez-vous", count: 8, value: 92, color: C.emerald },
  { label: "Gagné", count: 5, value: 42, color: C.emerald },
];

const REPLIES = [
  { name: "Émilie Blanc", co: "Pixel Forge", intent: "INTÉRESSÉE", intentCol: C.emerald, snippet: "Oui, ça m'intéresse — 15min cette semaine ?", time: "12min" },
  { name: "Thomas Vidal", co: "Stellar SaaS", intent: "REFUS POLI", intentCol: C.warm, snippet: "Pas pour l'instant, déjà un outil. Merci !", time: "1h" },
  { name: "Hugo Charpentier", co: "Drift Studio", intent: "OBJECTION", intentCol: C.violet, snippet: "Comment vous différenciez de Hubspot ?", time: "2h" },
  { name: "Léa Martin", co: "Lumen Coffee", intent: "PAS MAINTENANT", intentCol: C.warm, snippet: "Recontactez-moi en septembre svp", time: "hier" },
];

const AGENTS = [
  { name: "Hunter", task: "Scan Signals — 142/200 entreprises", status: "thinking", icon: "⌖" },
  { name: "Scorer", task: "Re-score 1 248 prospects", status: "active", icon: "◎" },
  { name: "Outreach", task: "Compose 24 messages perso.", status: "thinking", icon: "✉" },
  { name: "Replier", task: "Analyse 5 réponses entrantes", status: "active", icon: "↺" },
  { name: "Closer", task: "Suggère 8 relances", status: "active", icon: "✦" },
  { name: "Cleaner", task: "Pause 3 prospects fatigués", status: "idle", icon: "○" },
];

const SIGNALS = [
  { time: "8 min",  text: "<strong>Helix BioTech</strong> recrute un CMO externe (signal d'achat)", sev: "high", icon: "📡" },
  { time: "32 min", text: "Email \"Q2 Pricing\" envoyé à 84 leads — 64% d'ouverture", sev: "good", icon: "✉" },
  { time: "1 h",    text: "<strong>Skyward</strong> vient de lever en Series A — opportunité", sev: "high", icon: "$" },
  { time: "2 h",    text: "8 nouvelles entreprises créées dans votre secteur cible", sev: "info", icon: "✦" },
  { time: "3 h",    text: "Séquence \"B2B SaaS\" — fatigue détectée sur 3 prospects", sev: "warn", icon: "⚠" },
];

/* ---------- Sparkline ---------- */
function Sparkline({ data, color = "violet", height = 32 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const w = 120, h = height;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / Math.max(1, max - min)) * h;
    return [x, y];
  });
  const d = pts.map((p, i) => i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`).join(" ");
  const fill = `${d} L${w},${h} L0,${h} Z`;
  const c = C[color]?.fg || C.violet.fg;
  const id = "sg-" + color + "-" + Math.random().toString(36).slice(2,7);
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
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="2.5" fill={c} />
    </svg>
  );
}

/* ---------- Sidebar ---------- */
function Sidebar() {
  const nav = [
    { name: "Dashboard", icon: "▣", id: "dashboard", active: true },
    { name: "Leads", icon: "◎", desc: "Mon pipeline" },
    { name: "Hunt", icon: "⌖", desc: "Trouver des leads", badge: "+12" },
    { name: "Outreach", icon: "✉", desc: "Messages & relances", badge: "5" },
    { name: "Insights", icon: "↗" },
  ];

  return (
    <aside className="w-[220px] shrink-0 h-screen sticky top-0 flex flex-col"
      style={{ background: "oklch(0.12 0.018 275 / 0.85)", borderRight: "1px solid var(--line)", backdropFilter: "blur(20px)" }}>
      <div className="h-14 px-4 flex items-center gap-2.5 border-b" style={{ borderColor: "var(--line)" }}>
        <div className="h-7 w-7 rounded-lg flex items-center justify-center font-display font-bold text-[14px]"
          style={{ background: C.violet.soft, border: `1px solid ${C.violet.line}`, color: C.violet.fg }}>S</div>
        <span className="font-display font-bold text-[15px]">Skalle</span>
        <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded font-mono"
          style={{ background: C.violet.soft, color: C.violet.fg, border: `1px solid ${C.violet.line}` }}>CSO</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1.5">
        {nav.map((it) => (
          <a key={it.name} className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all"
            style={it.active
              ? { background: C.violet.soft, color: "white", border: `1px solid ${C.violet.line}` }
              : { color: "var(--fg-dim)", border: "1px solid transparent" }}>
            <span className="font-mono text-[15px] w-4 text-center" style={{ color: it.active ? C.violet.fg : "var(--fg-mute)" }}>{it.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[13.5px] font-semibold flex items-center gap-2">
                {it.name}
                {it.badge && (
                  <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded"
                    style={{ background: C.hot.soft, color: C.hot.fg, border: `1px solid ${C.hot.line}` }}>
                    {it.badge}
                  </span>
                )}
              </p>
              {it.desc && <p className="text-[10.5px] mt-0.5 leading-tight" style={{ color: "var(--fg-mute)" }}>{it.desc}</p>}
            </div>
          </a>
        ))}
      </nav>

      <div className="px-3 pb-2 space-y-1">
        <a className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[12.5px]" style={{ color: "var(--fg-mute)" }}>
          <span className="font-mono w-4 text-center">⛭</span><span>Réglages</span>
        </a>
        <a className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[12.5px]" style={{ color: "var(--fg-mute)" }}>
          <span className="font-mono w-4 text-center">?</span><span>Aide</span>
        </a>
      </div>

      <div className="p-3 border-t" style={{ borderColor: "var(--line)" }}>
        <a className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium cursor-pointer"
          style={{ background: C.emerald.soft, border: `1px solid ${C.emerald.line}`, color: C.emerald.fg }}>
          <span className="font-mono">⇄</span>
          <span className="flex-1">Passer en Marketing OS</span>
        </a>
        <div className="flex items-center gap-2.5 mt-3 px-1">
          <div className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{ background: C.violet.soft, color: C.violet.fg, border: `1px solid ${C.violet.line}` }}>AE</div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold truncate">{USER.name} Etoure</p>
            <p className="text-[10px] truncate font-mono" style={{ color: "var(--fg-mute)" }}>Scale · {USER.credits.toLocaleString("fr-FR")} cr.</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ---------- TopBar ---------- */
function TopBar() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl"
      style={{ background: "oklch(0.14 0.018 275 / 0.78)", borderBottom: "1px solid var(--line)" }}>
      <div className="px-8 h-14 flex items-center gap-4">
        <div className="flex items-center gap-2 text-[12px] font-mono" style={{ color: "var(--fg-mute)" }}>
          <span>sales-os</span>
          <span>/</span>
          <span style={{ color: "var(--fg)" }}>command-center</span>
        </div>
        <div className="flex-1 max-w-md mx-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px]"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            <span className="font-mono">⌕</span>
            <span className="flex-1">Demander à l'agent... <span style={{ color: "var(--fg-mute)" }}>"trouve-moi 20 leads SaaS"</span></span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: "oklch(1 0 0 / 0.05)", border: "1px solid var(--line)", color: "var(--fg-mute)" }}>⌘K</kbd>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium"
            style={{ background: C.violet.soft, color: C.violet.fg, border: `1px solid ${C.violet.line}` }}>
            <span className="dot pulse-dot" style={{ background: C.violet.fg }}></span>
            Autopilot ON
          </span>
          <button className="h-8 w-8 rounded-md text-[14px] flex items-center justify-center"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            <span className="font-mono">◔</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */
function Hero() {
  return (
    <section className="card relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-[0.4] pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${C.violet.soft}, transparent 60%)`, filter: "blur(40px)" }}></div>
      <div className="absolute -top-20 right-40 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${C.hot.soft}, transparent 60%)`, filter: "blur(40px)" }}></div>

      <div className="relative p-8 grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] mb-3" style={{ color: "var(--fg-mute)" }}>
              <span className="dot pulse-dot" style={{ background: C.violet.fg }}></span>
              Sales Brief · Lundi 27 avril
            </div>
            <h1 className="font-display text-[44px] leading-[1.05] font-semibold">
              Bonjour <span className="text-grad-violet">{USER.name}</span>.<br />
              <span style={{ color: "var(--fg-dim)" }}>Votre chasseur a trouvé </span>
              <span className="tabular" style={{ color: C.hot.fg }}>12 leads HOT</span>
              <span style={{ color: "var(--fg-dim)" }}> cette nuit.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed max-w-xl" style={{ color: "var(--fg-dim)" }}>
              <strong style={{ color: C.hot.fg }}>4 prioritaires</strong> attendent une action.
              <strong style={{ color: "var(--fg)" }}> 5 réponses</strong> entrantes à traiter, dont une avec intention d'achat.
              Potentiel pipeline : <strong style={{ color: "var(--fg)" }}>+€84k</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 rounded-lg font-semibold text-[13px] transition-all hover:brightness-110 flex items-center gap-2"
              style={{ background: C.hot.fg, color: "oklch(0.14 0.018 275)" }}>
              <span className="font-mono">⚡</span>
              Actionner les 12 HOT →
            </button>
            <button className="px-5 py-2.5 rounded-lg font-medium text-[13px]"
              style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line-strong)", color: "var(--fg)" }}>
              Répondre aux 5 messages
            </button>
            <span className="text-[11px] ml-2 font-mono" style={{ color: "var(--fg-mute)" }}>
              ROI moyen : 7 réponses pour 12 DM
            </span>
          </div>
        </div>

        {/* Right — Pipeline funnel viz */}
        <div className="col-span-12 lg:col-span-5">
          <div className="card-soft p-5 h-full">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Pipeline funnel</p>
                <p className="font-display text-[18px] font-semibold mt-1">164 prospects</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>Conversion</p>
                <p className="font-display text-[22px] font-bold tabular" style={{ color: C.violet.fg }}>11%</p>
              </div>
            </div>

            <div className="space-y-1.5 mt-2">
              {FUNNEL.map((s, i) => {
                const width = 100 - i * 14;
                return (
                  <div key={s.label} className="flex items-center gap-2.5">
                    <span className="text-[10.5px] w-20 shrink-0" style={{ color: "var(--fg-dim)" }}>{s.label}</span>
                    <div className="flex-1 h-7 rounded-md flex items-center px-2.5 fade-up"
                      style={{
                        width: `${width}%`,
                        background: `linear-gradient(90deg, ${s.color.fg}, ${s.color.fg.replace(")", " / 0.3)")} )`,
                        animationDelay: `${i * 60}ms`,
                      }}>
                      <span className="text-[11.5px] font-mono font-bold tabular" style={{ color: "oklch(0.14 0.018 275)" }}>
                        {s.count}
                      </span>
                      {s.value > 0 && (
                        <span className="text-[10px] font-mono ml-auto" style={{ color: "oklch(0.14 0.018 275)" }}>
                          €{s.value}k
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- KPI strip ---------- */
function KpiStrip() {
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {KPIS.map((k, i) => {
        const color = k.key === "hot" ? "hot" : "violet";
        const cTok = C[color];
        return (
          <div key={k.key} className="card p-5 fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em]" style={{ color: "var(--fg-mute)" }}>
              {k.label}
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <p className="font-display text-[30px] font-bold tabular leading-none" style={{ color: k.key === "hot" ? C.hot.fg : "var(--fg)" }}>
                {k.value}
              </p>
              <span className="text-[12px] font-semibold tabular px-1.5 py-0.5 rounded"
                style={{ background: cTok.soft, color: cTok.fg }}>
                {k.delta}
              </span>
            </div>
            <p className="mt-2 text-[11.5px]" style={{ color: "var(--fg-mute)" }}>{k.sub}</p>
            <div className="mt-3 -mx-1">
              <Sparkline data={k.spark} color={color} height={32} />
            </div>
          </div>
        );
      })}
    </section>
  );
}

/* ---------- Hot Leads board ---------- */
function HotLeadsBoard() {
  return (
    <section className="card p-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(800px circle at 0% 0%, oklch(0.78 0.18 22 / 0.06), transparent 60%)" }}></div>

      <div className="relative flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: C.hot.fg }}>
            <span className="dot pulse-hot" style={{ background: C.hot.fg }}></span>
            Hot leads · à actionner aujourd'hui
          </div>
          <h2 className="font-display text-[24px] font-semibold mt-1.5">Votre tableau de chasse</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
            style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
            Filtrer
          </button>
          <button className="text-[11.5px] font-semibold px-3 py-1.5 rounded-md"
            style={{ background: C.violet.fg, color: "oklch(0.14 0.018 275)" }}>
            Magic DM × 12 →
          </button>
        </div>
      </div>

      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-3">
        {HOT_LEADS.map((l, i) => (
          <LeadCard key={l.id} l={l} idx={i} />
        ))}
      </div>

      <div className="relative mt-4 pt-4 border-t flex items-center justify-between text-[11.5px]" style={{ borderColor: "var(--line)", color: "var(--fg-mute)" }}>
        <span>Affichage 4 / 12 leads HOT</span>
        <a className="font-mono cursor-pointer" style={{ color: C.violet.fg }}>Voir tous les leads →</a>
      </div>
    </section>
  );
}

function LeadCard({ l, idx }) {
  const tc = C.hot;
  return (
    <div className="card-soft p-4 transition-all cursor-pointer fade-up relative overflow-hidden"
      style={{ animationDelay: `${idx * 60}ms`, borderColor: tc.line + "55" }}>
      <div className="flex items-start gap-3">
        <div className="relative">
          <div className="h-10 w-10 rounded-full flex items-center justify-center font-bold text-[12px]"
            style={{ background: l.avatarColor.soft, color: l.avatarColor.fg, border: `1px solid ${l.avatarColor.line}` }}>
            {l.initials}
          </div>
          {!l.reply && <span className="absolute -bottom-1 -right-1 dot pulse-hot" style={{ background: tc.fg, width: 9, height: 9, border: "2px solid oklch(0.18 0.02 275)" }}></span>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-[14.5px] font-semibold truncate">{l.name}</p>
              <p className="text-[11px] truncate" style={{ color: "var(--fg-mute)" }}>{l.role} · {l.co}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-display text-[20px] font-bold tabular leading-none" style={{ color: tc.fg }}>{l.score}</p>
              <span className="text-[9px] font-mono uppercase tracking-wider mt-1 inline-block">
                {l.reply ? (
                  <span className="px-1.5 py-0.5 rounded" style={{ background: C.warm.soft, color: C.warm.fg, border: `1px solid ${C.warm.line}` }}>RÉPONSE</span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded" style={{ background: tc.soft, color: tc.fg, border: `1px solid ${tc.line}` }}>{l.temp}</span>
                )}
              </span>
            </div>
          </div>

          <p className="text-[10.5px] font-mono mt-2 flex items-center gap-1.5" style={{ color: "var(--fg-mute)" }}>
            <span style={{ color: C.violet.fg }}>›</span>{l.source}
          </p>

          <p className="text-[12px] mt-2 leading-relaxed" style={{ color: "var(--fg-dim)" }}>
            <span className="font-mono mr-1" style={{ color: C.violet.fg }}>AI:</span>
            {l.insight}
          </p>

          {!l.reply && (
            <div className="mt-3 p-2.5 rounded-lg" style={{ background: "oklch(0.14 0.018 275 / 0.7)", border: `1px dashed ${C.violet.line}` }}>
              <p className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: C.violet.fg }}>Magic DM proposé</p>
              <p className="text-[11.5px] italic leading-snug" style={{ color: "var(--fg)" }}>{l.hook}</p>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            {l.reply ? (
              <button className="text-[11.5px] font-semibold px-3 py-1.5 rounded-md flex items-center gap-1.5"
                style={{ background: C.warm.fg, color: "oklch(0.14 0.018 275)" }}>
                <span className="font-mono">↺</span> Répondre maintenant
              </button>
            ) : (
              <button className="text-[11.5px] font-semibold px-3 py-1.5 rounded-md flex items-center gap-1.5"
                style={{ background: C.violet.fg, color: "oklch(0.14 0.018 275)" }}>
                <span className="font-mono">✦</span> Envoyer le DM
              </button>
            )}
            <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
              style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
              Voir profil
            </button>
            <button className="text-[11.5px] font-medium px-2.5 py-1.5 rounded-md ml-auto font-mono"
              style={{ color: "var(--fg-mute)" }}>⋯</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Replies inbox preview ---------- */
function RepliesInbox() {
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Réponses entrantes</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">5 messages à traiter</h3>
        </div>
        <a className="text-[11.5px] font-mono cursor-pointer" style={{ color: C.violet.fg }}>Inbox →</a>
      </div>

      <ul className="space-y-2.5">
        {REPLIES.map((r, i) => (
          <li key={i} className="card-soft p-3 cursor-pointer transition-all hover:translate-y-[-1px] fade-up"
            style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                style={{ background: C.violet.soft, color: C.violet.fg, border: `1px solid ${C.violet.line}` }}>
                {r.name.split(" ").map(x=>x[0]).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[12.5px] font-semibold truncate">{r.name}</p>
                  <p className="text-[10px] font-mono shrink-0" style={{ color: "var(--fg-mute)" }}>{r.time}</p>
                </div>
                <p className="text-[10.5px]" style={{ color: "var(--fg-mute)" }}>{r.co}</p>
                <p className="text-[11.5px] mt-1.5 line-clamp-2" style={{ color: "var(--fg-dim)" }}>{r.snippet}</p>
                <span className="mt-1.5 inline-block text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded"
                  style={{ background: r.intentCol.soft, color: r.intentCol.fg, border: `1px solid ${r.intentCol.line}` }}>
                  {r.intent}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Agent squad ---------- */
function AgentGrid() {
  const statusMeta = {
    thinking: { label: "Pense", color: C.violet.fg },
    active: { label: "Actif", color: C.violet.fg },
    idle: { label: "En veille", color: "var(--fg-mute)" },
  };
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Sales squad</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">6 agents en service</h3>
        </div>
        <button className="text-[11.5px] font-medium px-3 py-1.5 rounded-md"
          style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
          Configurer
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {AGENTS.map((a, i) => {
          const meta = statusMeta[a.status];
          return (
            <div key={a.name} className="card-soft p-3.5 relative overflow-hidden fade-up"
              style={{ animationDelay: `${i * 50}ms` }}>
              {a.status === "thinking" && <div className="scan absolute inset-0"></div>}
              <div className="relative flex items-center gap-3">
                <div className="h-9 w-9 shrink-0 rounded-lg flex items-center justify-center text-[16px]"
                  style={{ background: C.violet.soft, border: `1px solid ${C.violet.line}`, color: C.violet.fg }}>
                  {a.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold truncate">{a.name}</p>
                    <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{
                        background: a.status === "idle" ? "oklch(1 0 0 / 0.04)" : C.violet.soft,
                        color: a.status === "idle" ? "var(--fg-mute)" : C.violet.fg,
                      }}>
                      {a.status === "thinking" && <span className="dot pulse-dot mr-1" style={{ background: C.violet.fg, width: 4, height: 4 }}></span>}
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

/* ---------- Signals feed ---------- */
function SignalFeed() {
  const sevMeta = {
    high: { col: C.hot.fg, bg: C.hot.soft, line: C.hot.line },
    warn: { col: C.warm.fg, bg: C.warm.soft, line: C.warm.line },
    info: { col: C.violet.fg, bg: C.violet.soft, line: C.violet.line },
    good: { col: C.emerald.fg, bg: C.emerald.soft, line: C.emerald.line },
  };
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: "var(--fg-mute)" }}>Signal feed</p>
          <h3 className="font-display text-[20px] font-semibold mt-1">Veille temps réel</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono" style={{ color: C.violet.fg }}>
          <span className="dot pulse-dot" style={{ background: C.violet.fg }}></span>
          live
        </span>
      </div>
      <ul className="space-y-3">
        {SIGNALS.map((s, i) => {
          const m = sevMeta[s.sev];
          return (
            <li key={i} className="flex items-start gap-3 fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="h-7 w-7 shrink-0 rounded-md flex items-center justify-center text-[12px] font-mono"
                style={{ background: m.bg, color: m.col, border: `1px solid ${m.line}` }}>{s.icon}</div>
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
function QuickActions() {
  const actions = [
    { title: "Trouver de nouveaux leads", desc: "Hunt → 5 modes", icon: "⌖", count: "depuis 10 cr." },
    { title: "Lancer une séquence", desc: "Email + LinkedIn + DM", icon: "↻", count: "Multi-canal" },
    { title: "Magic DM", desc: "Message personnalisé IA", icon: "✦", count: "2 cr." },
    { title: "Analyser un prospect", desc: "Score + insights", icon: "◎", count: "1 cr." },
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
            style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-start justify-between mb-3">
              <div className="h-9 w-9 rounded-lg flex items-center justify-center text-[15px]"
                style={{ background: C.violet.soft, border: `1px solid ${C.violet.line}`, color: C.violet.fg }}>{a.icon}</div>
              <span className="text-[9.5px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>{a.count}</span>
            </div>
            <h4 className="font-display text-[14.5px] font-semibold">{a.title}</h4>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--fg-mute)" }}>{a.desc}</p>
            <span className="absolute bottom-3 right-3 font-mono text-[14px] opacity-30 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" style={{ color: C.violet.fg }}>→</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------- Tweaks ---------- */
function CSOTweaks() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  return (
    <TweaksPanel>
      <TweakSection title="Layout">
        <TweakRadio
          label="Densité"
          value={tweaks.density}
          onChange={(v) => setTweak('density', v)}
          options={[{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Confort" }]}
        />
        <TweakToggle
          label="Halo ambient"
          checked={tweaks.showAmbient}
          onChange={(v) => setTweak('showAmbient', v)}
        />
      </TweakSection>
    </TweaksPanel>
  );
}

/* ---------- App ---------- */
function App() {
  const [tweaks] = useTweaks(TWEAK_DEFAULTS);
  React.useEffect(() => {
    const ambient = document.querySelector('.ambient');
    if (ambient) ambient.style.display = tweaks.showAmbient ? '' : 'none';
  }, [tweaks.showAmbient]);

  const dense = tweaks.density === "compact";

  return (
    <>
      <CSOTweaks />
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 min-w-0">
          <TopBar />
          <div className={`${dense ? "px-6" : "px-8"} py-7 space-y-${dense ? '4' : '6'} max-w-[1400px] mx-auto`} data-screen-label="01 CSO Dashboard">
            <Hero />
            <KpiStrip />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2 space-y-5">
                <HotLeadsBoard />
              </div>
              <div className="space-y-5">
                <RepliesInbox />
                <AgentGrid />
                <SignalFeed />
              </div>
            </div>

            <QuickActions />

            <footer className="pt-8 pb-4 flex items-center justify-between text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>
              <span>SKALLE · CSO Command Center · v2.4</span>
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="dot pulse-dot" style={{ background: C.violet.fg, width: 4, height: 4 }}></span>
                  Hunter actif · 6 agents en ligne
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
