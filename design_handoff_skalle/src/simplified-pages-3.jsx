/* Skalle simplified — extra pages: Ads + Insights */

/* ============================================================
 * PAGE 6 — ADS (CMO)
 * Fuses: Superscale Ads (agent) + Campagnes manuelles
 * ============================================================ */
function PageAds() {
  const [tab, setTab] = React.useState("active");

  const campaigns = [
    { name: "Q2 Lead Gen — B2B SaaS", channel: "Meta", status: "Active", spend: "€8 420", roas: "5.2×", cpl: "€18", ctr: "3.4%", delta: 0.6, color: tokens.emerald },
    { name: "Brand Awareness Mai", channel: "Google", status: "Active", spend: "€4 200", roas: "4.1×", cpl: "€24", ctr: "2.8%", delta: 0.2, color: tokens.emerald },
    { name: "Retargeting visiteurs blog", channel: "Meta", status: "Active", spend: "€1 850", roas: "8.4×", cpl: "€9", ctr: "5.1%", delta: 1.1, color: tokens.emerald },
    { name: "Test LinkedIn — Directeurs Mkt", channel: "LinkedIn", status: "Test", spend: "€620", roas: "2.1×", cpl: "€84", ctr: "1.2%", delta: -0.4, color: tokens.amber },
    { name: "Promo lancement — Webinar", channel: "Meta", status: "En pause", spend: "€2 100", roas: "3.8×", cpl: "€32", ctr: "2.4%", delta: 0, color: tokens.violet },
  ];

  const angles = [
    { name: "Avant / Après", desc: "Comparaison directe", icon: "↔", count: 3 },
    { name: "Frustration → Solution", desc: "Framework PAS", icon: "▽", count: 2 },
    { name: "Social Proof", desc: "Témoignages clients", icon: "★", count: 4 },
    { name: "Urgence + Scarcité", desc: "Offre limitée", icon: "⏱", count: 1 },
  ];

  const spyAds = [
    { brand: "Hubspot", hook: "\"Your CRM is leaking deals. Here's why.\"", duration: "21j", frequency: 3.2, format: "Vidéo 15s", trend: "up" },
    { brand: "Pipedrive", hook: "\"From 10 leads to 100 calls in 30 days\"", duration: "14j", frequency: 2.8, format: "Carrousel 5", trend: "up" },
    { brand: "Close.io", hook: "\"What if you never wrote a sales email again?\"", duration: "9j", frequency: 4.1, format: "Vidéo 30s", trend: "flat" },
  ];

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cmo" active="ads" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Marketing OS"
          title="Ads"
          subtitle="Vos campagnes, créées par l'IA en un clic"
          cta="Nouvelle campagne"
          accent={tokens.emerald}
        />

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
          {/* Hero — superscale agent */}
          <div className="card p-6 relative overflow-hidden">
            <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full" style={{ background: "radial-gradient(circle, oklch(0.74 0.17 158 / 0.18), transparent 60%)", filter: "blur(40px)" }}></div>
            <div className="relative grid grid-cols-12 gap-6 items-center">
              <div className="col-span-7">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] flex items-center gap-2 mb-2" style={{ color: tokens.emerald.fg }}>
                  <span className="dot pulse-dot" style={{ background: tokens.emerald.fg }}></span>
                  Superscale Agent
                </p>
                <h2 className="font-display text-[26px] font-semibold leading-tight">
                  Lancez une campagne complète <span style={{ color: tokens.emerald.fg }}>en 5 minutes</span>.
                </h2>
                <p className="mt-2 text-[13px]" style={{ color: "var(--fg-dim)" }}>
                  L'agent espionne vos concurrents, génère 3 angles créatifs, écrit les textes, produit les visuels en 3 formats, et exporte vers Meta Ads.
                </p>

                <div className="mt-4 flex items-center gap-2 p-1 rounded-xl"
                  style={{ background: "oklch(0.14 0.018 260)", border: "1px solid var(--line-strong)" }}>
                  <span className="ml-3 font-mono text-[16px]" style={{ color: tokens.emerald.fg }}>⚡</span>
                  <input className="flex-1 bg-transparent outline-none py-2.5 text-[14px]"
                    placeholder="Décrivez votre produit + votre cible..."
                    defaultValue="CRM IA pour équipes commerciales B2B SaaS · cible : directeurs commerciaux 20-200 emp." />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded mr-1" style={{ background: "oklch(1 0 0 / 0.04)", color: "var(--fg-mute)" }}>50 cr.</span>
                  <button className="px-4 py-2 rounded-lg font-semibold text-[13px]"
                    style={{ background: tokens.emerald.fg, color: "oklch(0.14 0.018 260)" }}>
                    Lancer →
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-4 text-[11.5px]" style={{ color: "var(--fg-dim)" }}>
                  <span className="flex items-center gap-1.5"><span style={{ color: tokens.emerald.fg }}>✓</span> 3 angles testés</span>
                  <span className="flex items-center gap-1.5"><span style={{ color: tokens.emerald.fg }}>✓</span> Visuels 1:1 · 9:16 · 16:9</span>
                  <span className="flex items-center gap-1.5"><span style={{ color: tokens.emerald.fg }}>✓</span> Export Meta direct</span>
                </div>
              </div>

              {/* Mini visual mocks */}
              <div className="col-span-5">
                <div className="relative h-[180px] flex items-center justify-center">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="absolute card-soft p-2 transition-all"
                      style={{
                        width: 110, height: 150,
                        transform: `translateX(${(i - 1) * 80}px) rotate(${(i - 1) * 6}deg)`,
                        background: `linear-gradient(180deg, oklch(${0.40 + i * 0.05} 0.12 ${158 + i * 30}), oklch(0.18 0.02 260))`,
                        zIndex: 3 - Math.abs(i - 1),
                      }}>
                      <div className="h-full flex flex-col justify-end">
                        <div className="h-1 w-1/2 rounded mb-1.5" style={{ background: "oklch(1 0 0 / 0.4)" }}></div>
                        <div className="h-1 w-3/4 rounded mb-1" style={{ background: "oklch(1 0 0 / 0.25)" }}></div>
                        <div className="h-1 w-2/3 rounded" style={{ background: "oklch(1 0 0 / 0.2)" }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Angles preview */}
            <div className="relative mt-6 pt-5 border-t" style={{ borderColor: "var(--line)" }}>
              <p className="text-[11px] font-mono uppercase tracking-wider mb-3" style={{ color: "var(--fg-mute)" }}>
                Frameworks créatifs disponibles
              </p>
              <div className="grid grid-cols-4 gap-2">
                {angles.map((a) => (
                  <div key={a.name} className="card-soft p-3 cursor-pointer transition-all hover:translate-y-[-1px]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[16px]" style={{ color: tokens.emerald.fg }}>{a.icon}</span>
                      <span className="text-[10px] font-mono" style={{ color: "var(--fg-mute)" }}>{a.count} variantes</span>
                    </div>
                    <p className="font-display text-[12.5px] font-semibold mt-2">{a.name}</p>
                    <p className="text-[10.5px]" style={{ color: "var(--fg-mute)" }}>{a.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Active campaigns */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-[18px] font-semibold">Vos campagnes</h3>
                <p className="text-[12px]" style={{ color: "var(--fg-mute)" }}>
                  Dépense €17 190 · ROAS moyen 4.8× · 7 derniers jours
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl"
                style={{ background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
                <Tab active={tab === "active"} onClick={() => setTab("active")} count={3} accent={tokens.emerald}>Actives</Tab>
                <Tab active={tab === "test"} onClick={() => setTab("test")} count={1} accent={tokens.emerald}>Tests</Tab>
                <Tab active={tab === "paused"} onClick={() => setTab("paused")} count={1} accent={tokens.emerald}>En pause</Tab>
              </div>
            </div>

            <div className="card overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-12 gap-3 px-5 py-2.5 text-[10px] font-mono uppercase tracking-wider"
                style={{ background: "oklch(1 0 0 / 0.02)", color: "var(--fg-mute)", borderBottom: "1px solid var(--line)" }}>
                <div className="col-span-5">Campagne</div>
                <div className="col-span-1 text-right">Dépense</div>
                <div className="col-span-1 text-right">ROAS</div>
                <div className="col-span-1 text-right">CPL</div>
                <div className="col-span-1 text-right">CTR</div>
                <div className="col-span-3 text-right">Performance 7j</div>
              </div>
              {campaigns.map((c, i) => (
                <div key={i} className="grid grid-cols-12 gap-3 px-5 py-3 items-center text-[12.5px] transition-all hover:bg-white/[0.02]"
                  style={{ borderTop: i > 0 ? "1px solid var(--line)" : "none" }}>
                  <div className="col-span-5 flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-md flex items-center justify-center shrink-0 font-mono text-[11px] font-bold"
                      style={{ background: c.color.soft, color: c.color.fg, border: `1px solid ${c.color.line}` }}>
                      {c.channel[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{c.name}</p>
                      <p className="text-[10.5px] mt-0.5 font-mono" style={{ color: "var(--fg-mute)" }}>
                        {c.channel} · <span style={{ color: c.color.fg }}>● {c.status}</span>
                      </p>
                    </div>
                  </div>
                  <div className="col-span-1 text-right font-display tabular font-semibold">{c.spend}</div>
                  <div className="col-span-1 text-right font-display tabular font-bold" style={{ color: c.color.fg }}>{c.roas}</div>
                  <div className="col-span-1 text-right font-mono tabular" style={{ color: "var(--fg-dim)" }}>{c.cpl}</div>
                  <div className="col-span-1 text-right font-mono tabular" style={{ color: "var(--fg-dim)" }}>{c.ctr}</div>
                  <div className="col-span-3 flex items-center justify-end gap-3">
                    <MiniSpark color={c.color.fg} positive={c.delta > 0} />
                    <span className="text-[11px] font-mono tabular w-10 text-right"
                      style={{ color: c.delta > 0 ? tokens.emerald.fg : c.delta < 0 ? tokens.danger.fg : "var(--fg-mute)" }}>
                      {c.delta > 0 ? "+" : ""}{c.delta}×
                    </span>
                    <button className="font-mono text-[14px] px-1" style={{ color: "var(--fg-mute)" }}>⋯</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Spy concurrents inline */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-[16px] font-semibold flex items-center gap-2">
                  <span className="font-mono text-[14px]" style={{ color: tokens.violet.fg }}>👁</span>
                  Pubs concurrentes — détectées cette semaine
                </h3>
                <p className="text-[11.5px]" style={{ color: "var(--fg-mute)" }}>
                  L'agent surveille en continu. Cliquez sur "Remixer" pour générer votre version.
                </p>
              </div>
              <a className="text-[11.5px] font-mono cursor-pointer" style={{ color: tokens.violet.fg }}>
                Voir tout dans Spy →
              </a>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {spyAds.map((a, i) => (
                <div key={i} className="card-soft p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-semibold" style={{ color: tokens.violet.fg }}>{a.brand}</span>
                    <span className="text-[10px] font-mono" style={{ color: "var(--fg-mute)" }}>{a.format}</span>
                  </div>
                  <p className="text-[12.5px] italic leading-snug" style={{ color: "var(--fg)" }}>{a.hook}</p>
                  <div className="mt-3 pt-2.5 flex items-center justify-between text-[10.5px] font-mono"
                    style={{ borderTop: "1px solid var(--line)", color: "var(--fg-mute)" }}>
                    <span>Active {a.duration}</span>
                    <span>Freq {a.frequency}</span>
                  </div>
                  <button className="mt-3 w-full py-1.5 rounded-md text-[11.5px] font-semibold"
                    style={{ background: tokens.violet.soft, color: tokens.violet.fg, border: `1px solid ${tokens.violet.line}` }}>
                    ↻ Remixer
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function MiniSpark({ color, positive }) {
  const data = positive
    ? [10, 12, 11, 14, 13, 17, 16, 20, 19, 24]
    : [22, 24, 21, 19, 20, 18, 16, 17, 14, 13];
  const w = 80, h = 24;
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / Math.max(1, max - min)) * h;
    return `${x},${y}`;
  }).join(" L");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: w, height: h }}>
      <path d={`M${pts}`} stroke={color} strokeWidth="1.5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/* ============================================================
 * PAGE 7 — INSIGHTS (CMO)
 * Fuses: Analytics + Attribution
 * ============================================================ */
function PageInsights() {
  const [period, setPeriod] = React.useState("30j");

  const headlineKpis = [
    { label: "Revenu attribué", value: "€184 320", delta: "+23.4%", up: true, sub: "vs. 30j précédents" },
    { label: "Pipeline généré", value: "€612k", delta: "+41 leads", up: true, sub: "qualifiés" },
    { label: "Coût par lead", value: "€42", delta: "−18%", up: true, sub: "moyenne tous canaux" },
    { label: "Économies IA", value: "€8 420", delta: "+€2.1k", up: true, sub: "réallocations auto" },
  ];

  const channels = [
    { name: "Organic Search", revenue: 77400, leads: 142, share: 42, color: tokens.emerald },
    { name: "Paid Ads", revenue: 51600, leads: 89, share: 28, color: tokens.violet },
    { name: "Email", revenue: 25800, leads: 64, share: 14, color: tokens.amber },
    { name: "Social", revenue: 16600, leads: 38, share: 9, color: tokens.rose },
    { name: "Direct / Referral", revenue: 12920, leads: 21, share: 7, color: tokens.emerald },
  ];

  const topContent = [
    { title: "Comment industrialiser sa prospection B2B", views: "12.4k", leads: 84, revenue: "€18 420", trend: "↗" },
    { title: "Le guide complet du Lead Scoring IA", views: "8.2k", leads: 52, revenue: "€11 200", trend: "↗" },
    { title: "5 erreurs SEO qui plombent ton trafic", views: "6.8k", leads: 31, revenue: "€6 400", trend: "↗" },
    { title: "AI Agents : la révolution est là", views: "4.4k", leads: 22, revenue: "€4 100", trend: "→" },
    { title: "CRM IA vs Hubspot — comparatif", views: "3.1k", leads: 18, revenue: "€3 240", trend: "↘" },
  ];

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cmo" active="insights" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Marketing OS"
          title="Insights"
          subtitle="Ce qui marche. Ce qui marche pas. Pourquoi."
          accent={tokens.emerald}
        />

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
          {/* Period selector */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 p-1 rounded-xl w-fit"
              style={{ background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
              {["7j", "30j", "90j", "12 mois"].map((p) => (
                <Tab key={p} active={period === p} onClick={() => setPeriod(p)} accent={tokens.emerald}>{p}</Tab>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11.5px]" style={{ color: "var(--fg-dim)" }}>
              <span className="font-mono" style={{ color: tokens.emerald.fg }}>● Live</span>
              <span style={{ color: "var(--fg-mute)" }}>·</span>
              <span>Modèle d'attribution data-driven</span>
              <button className="px-2.5 py-1 rounded-md text-[11.5px] font-medium ml-2"
                style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
                Exporter
              </button>
            </div>
          </div>

          {/* Headline KPIs */}
          <div className="grid grid-cols-4 gap-4">
            {headlineKpis.map((k, i) => (
              <div key={k.label} className="card p-5">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.16em]" style={{ color: "var(--fg-mute)" }}>{k.label}</p>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <p className="font-display text-[28px] font-bold tabular leading-none">{k.value}</p>
                  <span className="text-[11px] font-semibold tabular px-1.5 py-0.5 rounded"
                    style={{ background: tokens.emerald.soft, color: tokens.emerald.fg }}>
                    {k.delta}
                  </span>
                </div>
                <p className="mt-2 text-[11px]" style={{ color: "var(--fg-mute)" }}>{k.sub}</p>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-12 gap-4">
            {/* Channel attribution */}
            <div className="col-span-7 card p-5">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <p className="text-[10.5px] font-mono uppercase tracking-[0.16em]" style={{ color: "var(--fg-mute)" }}>Attribution</p>
                  <h3 className="font-display text-[17px] font-semibold mt-0.5">D'où vient l'argent</h3>
                </div>
                <span className="text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>€184 320 total</span>
              </div>

              {/* Stacked bar */}
              <div className="mt-4 mb-4 h-3 rounded-full overflow-hidden flex">
                {channels.map((ch) => (
                  <div key={ch.name} style={{ width: `${ch.share * 2}%`, background: ch.color.fg }} title={ch.name} />
                ))}
              </div>

              <div className="space-y-2.5">
                {channels.map((ch, i) => (
                  <div key={ch.name} className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-4 flex items-center gap-2 min-w-0">
                      <span className="dot" style={{ background: ch.color.fg, width: 8, height: 8 }}></span>
                      <span className="text-[12.5px] font-medium truncate">{ch.name}</span>
                    </div>
                    <div className="col-span-1 text-right font-mono text-[11px]" style={{ color: "var(--fg-mute)" }}>{ch.share}%</div>
                    <div className="col-span-2 text-right font-mono text-[11px] tabular" style={{ color: "var(--fg-dim)" }}>{ch.leads} leads</div>
                    <div className="col-span-3 text-right font-display tabular text-[14px] font-semibold">€{ch.revenue.toLocaleString("fr-FR")}</div>
                    <div className="col-span-2">
                      <div className="h-1 rounded-full overflow-hidden" style={{ background: "oklch(1 0 0 / 0.05)" }}>
                        <div className="h-full" style={{ width: `${ch.share * 2}%`, background: ch.color.fg }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent ROI */}
            <div className="col-span-5 card p-5 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, oklch(0.74 0.17 158 / 0.15), transparent 60%)", filter: "blur(30px)" }}></div>
              <div className="relative">
                <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] flex items-center gap-1.5" style={{ color: tokens.emerald.fg }}>
                  <span className="dot pulse-dot" style={{ background: tokens.emerald.fg }}></span>
                  Performance de l'agent IA
                </p>
                <h3 className="font-display text-[17px] font-semibold mt-1">Ce que l'agent a fait pour vous</h3>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10.5px] font-mono uppercase" style={{ color: "var(--fg-mute)" }}>Décisions exécutées</p>
                    <p className="font-display text-[28px] font-bold tabular mt-1">128</p>
                    <p className="text-[10.5px] font-mono mt-0.5" style={{ color: tokens.emerald.fg }}>↗ 73% taux d'exécution</p>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-mono uppercase" style={{ color: "var(--fg-mute)" }}>Contenus créés</p>
                    <p className="font-display text-[28px] font-bold tabular mt-1">94</p>
                    <p className="text-[10.5px] font-mono mt-0.5" style={{ color: "var(--fg-mute)" }}>articles + posts + images</p>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-mono uppercase" style={{ color: "var(--fg-mute)" }}>Budget économisé</p>
                    <p className="font-display text-[28px] font-bold tabular mt-1" style={{ color: tokens.emerald.fg }}>€8.4k</p>
                    <p className="text-[10.5px] font-mono mt-0.5" style={{ color: "var(--fg-mute)" }}>réallocations Meta → Search</p>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-mono uppercase" style={{ color: "var(--fg-mute)" }}>Temps gagné</p>
                    <p className="font-display text-[28px] font-bold tabular mt-1">187h</p>
                    <p className="text-[10.5px] font-mono mt-0.5" style={{ color: "var(--fg-mute)" }}>équivalent ≈ 1 ETP</p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
                  <p className="text-[10.5px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>Crédits consommés</p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <p className="font-display text-[14px] font-semibold">6 580 / 25 000</p>
                    <p className="text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>ROI = €22 pour €1</p>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full overflow-hidden" style={{ background: "oklch(1 0 0 / 0.05)" }}>
                    <div className="h-full rounded-full" style={{ width: "26%", background: tokens.emerald.fg }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top performing content */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10.5px] font-mono uppercase tracking-[0.16em]" style={{ color: "var(--fg-mute)" }}>Top contenus</p>
                <h3 className="font-display text-[17px] font-semibold mt-0.5">Ce qui convertit le mieux</h3>
              </div>
              <a className="text-[11.5px] font-mono cursor-pointer" style={{ color: tokens.emerald.fg }}>
                Voir tous les contenus →
              </a>
            </div>

            <div className="grid grid-cols-12 gap-3 px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider"
              style={{ color: "var(--fg-mute)" }}>
              <div className="col-span-6">Contenu</div>
              <div className="col-span-1 text-right">Vues</div>
              <div className="col-span-1 text-right">Leads</div>
              <div className="col-span-2 text-right">Revenu attribué</div>
              <div className="col-span-1 text-right">Conv.</div>
              <div className="col-span-1 text-right">Tendance</div>
            </div>
            <div className="space-y-1">
              {topContent.map((c, i) => {
                const convRate = ((c.leads / parseFloat(c.views.replace("k", "")) / 10) * 100).toFixed(1);
                return (
                  <div key={i} className="grid grid-cols-12 gap-3 px-3 py-2.5 rounded-lg items-center text-[12.5px] transition-all hover:bg-white/[0.02]">
                    <div className="col-span-6 flex items-center gap-3">
                      <span className="text-[10px] font-mono font-bold w-6 text-center" style={{ color: "var(--fg-mute)" }}>#{i + 1}</span>
                      <p className="font-medium truncate">{c.title}</p>
                    </div>
                    <div className="col-span-1 text-right font-mono tabular" style={{ color: "var(--fg-dim)" }}>{c.views}</div>
                    <div className="col-span-1 text-right font-mono tabular font-semibold">{c.leads}</div>
                    <div className="col-span-2 text-right font-display tabular font-bold" style={{ color: tokens.emerald.fg }}>{c.revenue}</div>
                    <div className="col-span-1 text-right font-mono text-[11px]" style={{ color: "var(--fg-mute)" }}>{convRate}%</div>
                    <div className="col-span-1 text-right font-mono text-[14px]"
                      style={{ color: c.trend === "↗" ? tokens.emerald.fg : c.trend === "↘" ? tokens.danger.fg : "var(--fg-mute)" }}>
                      {c.trend}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

window.PageAds = PageAds;
window.PageInsights = PageInsights;
