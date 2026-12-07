/* Skalle simplified — page mockups */

/* ============================================================
 * PAGE 0 — Architecture: Avant / Après
 * Shows the radical IA collapse
 * ============================================================ */
function PageArchitecture() {
  const beforeCmo = [
    "Dashboard", "Autopilot", "Keywords", "Concurrents", "Brand Watch",
    "Superscale Ads", "SEO Factory", "Content Factory", "Calendrier",
    "Images IA", "Repurposing", "Carrousels", "Social Veille", "Social Hub",
    "Prospection Mkt", "Campagnes", "Analytics", "Attribution", "Agents Playground",
    "Intégrations", "Webhooks", "API Docs", "Paramètres",
  ];
  const beforeCso = [
    "Dashboard", "Lead Scoring", "CRM Kanban", "Prospection",
    "Signals Radar", "Local Radar", "Newborn Radar", "Social Prospector",
    "Partnership Hub", "Séquences", "Reply Assistant",
    "Analytics A/B", "CSO Agent", "Paramètres",
  ];

  const afterCmo = [
    { name: "Dashboard", icon: "▣", fuses: [] },
    { name: "Studio", icon: "✶", fuses: ["SEO Factory", "Content Factory", "Calendrier", "Images IA", "Repurposing", "Carrousels"] },
    { name: "Spy", icon: "⌕", fuses: ["Concurrents", "Keywords", "Brand Watch", "Social Veille"] },
    { name: "Ads", icon: "⚡", fuses: ["Superscale Ads", "Campagnes"] },
    { name: "Insights", icon: "↗", fuses: ["Analytics", "Attribution"] },
  ];

  const afterCso = [
    { name: "Dashboard", icon: "▣", fuses: ["Lead Scoring"] },
    { name: "Leads", icon: "◎", fuses: ["CRM Kanban", "Prospection", "CSO Agent"] },
    { name: "Hunt", icon: "⌖", fuses: ["Signals Radar", "Local Radar", "Newborn Radar", "Social Prospector", "Partnership Hub"] },
    { name: "Outreach", icon: "✉", fuses: ["Séquences", "Reply Assistant"] },
    { name: "Insights", icon: "↗", fuses: ["Analytics A/B"] },
  ];

  return (
    <div className="artboard-surface ambient-emerald">
      <div className="relative z-10 h-full p-10 overflow-hidden">
        {/* Header */}
        <div className="mb-8">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] mb-2" style={{ color: "var(--fg-mute)" }}>
            Refonte IA · Skalle v3
          </p>
          <h1 className="font-display text-[40px] font-semibold leading-tight">
            De <span style={{ color: tokens.danger.fg }}>30 modules</span> à <span style={{ color: tokens.emerald.fg }}>8 sections</span>.
          </h1>
          <p className="mt-2 text-[14px] max-w-2xl" style={{ color: "var(--fg-dim)" }}>
            Un utilisateur ne devrait jamais avoir à se demander <em>"où je clique pour faire X"</em>.
            On regroupe par <strong style={{ color: "var(--fg)" }}>verbe</strong> (créer, espionner, trouver, envoyer),
            pas par fonctionnalité technique.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 h-[calc(100%-180px)]">
          {/* AVANT */}
          <div className="card p-6 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>Avant</p>
                <h2 className="font-display text-[20px] font-semibold mt-0.5" style={{ color: tokens.danger.fg }}>30 pages</h2>
              </div>
              <span className="text-[11px] px-2 py-1 rounded-md font-mono"
                style={{ background: tokens.danger.soft, color: tokens.danger.fg, border: `1px solid ${tokens.danger.line}` }}>
                trop dense
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1 overflow-hidden">
              <div>
                <p className="text-[11px] font-mono mb-2" style={{ color: "var(--fg-mute)" }}>CMO · {beforeCmo.length} items</p>
                <ul className="space-y-1">
                  {beforeCmo.map((it) => (
                    <li key={it} className="text-[11.5px] px-2 py-1 rounded" style={{ color: "var(--fg-dim)", background: "oklch(1 0 0 / 0.02)" }}>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-mono mb-2" style={{ color: "var(--fg-mute)" }}>CSO · {beforeCso.length} items</p>
                <ul className="space-y-1">
                  {beforeCso.map((it) => (
                    <li key={it} className="text-[11.5px] px-2 py-1 rounded" style={{ color: "var(--fg-dim)", background: "oklch(1 0 0 / 0.02)" }}>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* APRÈS */}
          <div className="card p-6 overflow-hidden flex flex-col"
            style={{ borderColor: tokens.emerald.line }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-mute)" }}>Après</p>
                <h2 className="font-display text-[20px] font-semibold mt-0.5" style={{ color: tokens.emerald.fg }}>2 × 4 sections</h2>
              </div>
              <span className="text-[11px] px-2 py-1 rounded-md font-mono"
                style={{ background: tokens.emerald.soft, color: tokens.emerald.fg, border: `1px solid ${tokens.emerald.line}` }}>
                −73% complexité
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 flex-1 overflow-y-auto">
              {/* CMO after */}
              <div>
                <p className="text-[11px] font-mono mb-2 flex items-center gap-1.5" style={{ color: tokens.emerald.fg }}>
                  <span className="dot" style={{ background: tokens.emerald.fg }}></span>
                  CMO · Marketing OS
                </p>
                <ul className="space-y-2">
                  {afterCmo.map((it) => (
                    <li key={it.name} className="card-soft p-2.5" style={{ borderColor: tokens.emerald.line + "55" }}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px]" style={{ color: tokens.emerald.fg }}>{it.icon}</span>
                        <span className="font-display text-[13.5px] font-semibold">{it.name}</span>
                      </div>
                      {it.fuses.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {it.fuses.map((f) => (
                            <span key={f} className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                              style={{ background: "oklch(1 0 0 / 0.04)", color: "var(--fg-mute)", border: "1px solid var(--line)" }}>
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              {/* CSO after */}
              <div>
                <p className="text-[11px] font-mono mb-2 flex items-center gap-1.5" style={{ color: tokens.violet.fg }}>
                  <span className="dot" style={{ background: tokens.violet.fg }}></span>
                  CSO · Sales OS
                </p>
                <ul className="space-y-2">
                  {afterCso.map((it) => (
                    <li key={it.name} className="card-soft p-2.5" style={{ borderColor: tokens.violet.line + "55" }}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px]" style={{ color: tokens.violet.fg }}>{it.icon}</span>
                        <span className="font-display text-[13.5px] font-semibold">{it.name}</span>
                      </div>
                      {it.fuses.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {it.fuses.map((f) => (
                            <span key={f} className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                              style={{ background: "oklch(1 0 0 / 0.04)", color: "var(--fg-mute)", border: "1px solid var(--line)" }}>
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Principles strip */}
        <div className="absolute bottom-6 left-10 right-10">
          <div className="card-soft px-5 py-3 flex items-center gap-6 text-[12px]" style={{ color: "var(--fg-dim)" }}>
            <span><strong style={{ color: tokens.emerald.fg }}>1.</strong> Un verbe par section (créer, espionner, trouver…)</span>
            <span style={{ color: "var(--fg-mute)" }}>·</span>
            <span><strong style={{ color: tokens.emerald.fg }}>2.</strong> Les sous-fonctionnalités deviennent des <em>onglets</em>, pas des pages</span>
            <span style={{ color: "var(--fg-mute)" }}>·</span>
            <span><strong style={{ color: tokens.emerald.fg }}>3.</strong> Tout commence par 1 input ou 1 bouton</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
 * PAGE 1 — STUDIO (CMO unified content creation)
 * Fuses: SEO Factory + Content Factory + Calendrier + Images + Repurposing
 * ============================================================ */
function PageStudio() {
  const [tab, setTab] = React.useState("articles");

  const recent = [
    { type: "article", title: "Comment industrialiser sa prospection B2B en 2026", status: "Publié", date: "il y a 2h", icon: "▤", img: "oklch(0.40 0.10 200)" },
    { type: "post", title: "5 erreurs SEO qui plombent ton trafic", status: "Programmé", date: "demain 9h", icon: "✶", img: "oklch(0.45 0.12 295)" },
    { type: "image", title: "Hero — landing page Q2", status: "Brouillon", date: "hier", icon: "▢", img: "oklch(0.50 0.14 75)" },
    { type: "article", title: "Lead scoring : le guide complet", status: "En cours", date: "il y a 30min", icon: "▤", img: "oklch(0.42 0.10 158)" },
    { type: "post", title: "Carrousel LinkedIn × 8 slides", status: "Publié", date: "hier", icon: "✶", img: "oklch(0.45 0.11 350)" },
    { type: "post", title: "Thread Twitter — sortie produit", status: "Brouillon", date: "il y a 4h", icon: "✶", img: "oklch(0.40 0.10 230)" },
  ];

  const templates = [
    { name: "Article SEO", desc: "1 mot-clé → 1500 mots", cost: 8, icon: "▤", color: tokens.emerald },
    { name: "30 posts sociaux", desc: "Stratégie + déclinaison", cost: 15, icon: "✶", color: tokens.violet },
    { name: "Image pour blog", desc: "16:9 HD optimisée", cost: 5, icon: "▢", color: tokens.amber },
    { name: "Remixer un article", desc: "→ 14 posts LinkedIn", cost: 3, icon: "↺", color: tokens.rose },
  ];

  const tabs = [
    { id: "articles", label: "Articles", count: 47, icon: "▤" },
    { id: "posts", label: "Posts sociaux", count: 128, icon: "✶" },
    { id: "calendar", label: "Calendrier", icon: "▦" },
    { id: "images", label: "Images", count: 92, icon: "▢" },
  ];

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cmo" active="studio" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Marketing OS"
          title="Studio"
          subtitle="Tout ce que vous créez. Un seul endroit."
          cta="Créer"
          accent={tokens.emerald}
        />

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl w-fit"
            style={{ background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
            {tabs.map((t) => (
              <Tab key={t.id} active={tab === t.id} count={t.count} onClick={() => setTab(t.id)} accent={tokens.emerald}>
                <span className="font-mono">{t.icon}</span> {t.label}
              </Tab>
            ))}
          </div>

          {/* Hero "Que voulez-vous créer ?" */}
          <div className="card p-6 relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle, oklch(0.74 0.17 158 / 0.18), transparent 60%)", filter: "blur(30px)" }}></div>
            <div className="relative">
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] mb-2" style={{ color: tokens.emerald.fg }}>
                <span className="dot pulse-dot mr-1.5" style={{ background: tokens.emerald.fg }}></span>
                Création IA
              </p>
              <h2 className="font-display text-[28px] font-semibold leading-tight">Que voulez-vous créer aujourd'hui ?</h2>
              <p className="mt-1 text-[13px]" style={{ color: "var(--fg-dim)" }}>Décrivez en une phrase, ou choisissez un modèle ci-dessous.</p>

              <div className="mt-4 flex items-center gap-2 p-1 rounded-xl"
                style={{ background: "oklch(0.14 0.018 260)", border: "1px solid var(--line-strong)" }}>
                <span className="ml-3 font-mono text-[16px]" style={{ color: tokens.emerald.fg }}>✦</span>
                <input className="flex-1 bg-transparent outline-none py-2.5 text-[14px] placeholder:text-[oklch(0.5_0.02_260)]"
                  placeholder="Ex : un article SEO sur 'CRM IA' + 10 posts LinkedIn pour le promouvoir" defaultValue="" />
                <button className="px-4 py-2 rounded-lg font-semibold text-[13px]"
                  style={{ background: tokens.emerald.fg, color: "oklch(0.14 0.018 260)" }}>
                  Créer →
                </button>
              </div>

              {/* Templates */}
              <div className="mt-5 grid grid-cols-4 gap-3">
                {templates.map((tpl) => (
                  <a key={tpl.name} className="card-soft p-3 cursor-pointer transition-all hover:translate-y-[-2px]">
                    <div className="flex items-center justify-between">
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center text-[14px]"
                        style={{ background: tpl.color.soft, color: tpl.color.fg, border: `1px solid ${tpl.color.line}` }}>
                        {tpl.icon}
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                        style={{ background: "oklch(1 0 0 / 0.04)", color: "var(--fg-mute)" }}>
                        {tpl.cost} cr.
                      </span>
                    </div>
                    <p className="font-display text-[13px] font-semibold mt-2.5">{tpl.name}</p>
                    <p className="text-[11px]" style={{ color: "var(--fg-mute)" }}>{tpl.desc}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Recent + Filters */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-[18px] font-semibold">Vos créations récentes</h3>
                <p className="text-[12px]" style={{ color: "var(--fg-mute)" }}>267 créations · 30 derniers jours</p>
              </div>
              <div className="flex items-center gap-2">
                <Chip accent={tokens.emerald} active>Tous</Chip>
                <Chip>Brouillons</Chip>
                <Chip>Programmés</Chip>
                <Chip>Publiés</Chip>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {recent.map((it, i) => {
                const sCol = it.status === "Publié" ? tokens.emerald : it.status === "Programmé" ? tokens.amber : tokens.violet;
                return (
                  <a key={i} className="card-soft p-3 cursor-pointer transition-all hover:translate-y-[-1px] group">
                    <div className="h-24 rounded-lg mb-3 relative overflow-hidden"
                      style={{ background: `linear-gradient(135deg, ${it.img}, oklch(0.18 0.02 260))` }}>
                      <div className="absolute top-2 left-2 h-7 w-7 rounded-md flex items-center justify-center backdrop-blur"
                        style={{ background: "oklch(0.14 0.018 260 / 0.6)", color: tokens.emerald.fg }}>
                        <span className="font-mono text-[14px]">{it.icon}</span>
                      </div>
                      <span className="absolute top-2 right-2 text-[9.5px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded"
                        style={{ background: sCol.soft, color: sCol.fg, border: `1px solid ${sCol.line}` }}>
                        {it.status}
                      </span>
                    </div>
                    <p className="text-[13px] font-semibold leading-snug line-clamp-2">{it.title}</p>
                    <p className="text-[10.5px] mt-1 font-mono" style={{ color: "var(--fg-mute)" }}>{it.date}</p>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ============================================================
 * PAGE 2 — HUNT (CSO unified lead finder)
 * Fuses: Signals + Local + Newborn + Social Prospector + Partnership
 * ============================================================ */
function PageHunt() {
  const [mode, setMode] = React.useState("signals");

  const modes = [
    { id: "signals", label: "Offres d'emploi", desc: "Entreprises qui recrutent", icon: "📡", count: 15, cost: 15 },
    { id: "local", label: "Locaux (Maps)", desc: "Commerces, restos, artisans", icon: "📍", count: 30, cost: 10 },
    { id: "newborn", label: "Nouvelles entreprises", desc: "Créées les 90 derniers jours", icon: "✦", count: 10, cost: 5 },
    { id: "social", label: "Engagement social", desc: "Likes & commentaires", icon: "♡", count: 50, cost: 8 },
    { id: "partners", label: "Partenaires", desc: "Influenceurs & blogs", icon: "🤝", count: 12, cost: 8 },
  ];

  const results = [
    { name: "Aurora Studio", city: "Paris 11e", signal: "Recrute Growth Hacker · CDI", score: 92, temp: "HOT", size: "12-25 emp.", reason: "Levée Series A annoncée le 14/05" },
    { name: "Lumen Coffee", city: "Lyon 2e", signal: "Pas de site web · Note 4.7 (218 avis)", score: 78, temp: "WARM", size: "1-5 emp.", reason: "Bonne visibilité Google sans web — easy fit" },
    { name: "Vega Capital", city: "Paris 8e", signal: "Recrute Sales Manager × 3", score: 88, temp: "HOT", size: "50-100 emp.", reason: "Expansion équipe commerciale" },
    { name: "Brio Architecte", city: "Bordeaux", signal: "Créée le 22/04/2026 · SAS", score: 64, temp: "WARM", size: "Solo", reason: "Profil dirigeant tech · email validé" },
    { name: "Helix BioTech", city: "Toulouse", signal: "Levée €4.2M · recrute CMO", score: 95, temp: "HOT", size: "8-15 emp.", reason: "Signal max : levée + recrutement leadership" },
    { name: "Mont Blanc Resto", city: "Annecy", signal: "Note 3.2 (47 avis)", score: 54, temp: "WARM", size: "5-10 emp.", reason: "Reputation management opportunity" },
  ];

  const activeMode = modes.find((m) => m.id === mode);

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cso" active="hunt" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Sales OS"
          title="Hunt"
          subtitle="Trouvez de nouveaux leads — 5 manières, 1 page"
          accent={tokens.violet}
        />

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
          {/* Search hero */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: tokens.violet.fg }}>
                Comment chercher ?
              </span>
            </div>
            {/* Mode chips — visually big */}
            <div className="grid grid-cols-5 gap-2 mb-5">
              {modes.map((m) => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  className="p-3 rounded-xl text-left transition-all"
                  style={mode === m.id
                    ? { background: tokens.violet.soft, border: `1px solid ${tokens.violet.line}` }
                    : { background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
                  <div className="text-[20px] mb-1.5">{m.icon}</div>
                  <p className="text-[12.5px] font-semibold leading-tight">{m.label}</p>
                  <p className="text-[10.5px] mt-0.5" style={{ color: "var(--fg-mute)" }}>{m.desc}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[9.5px] font-mono uppercase tracking-wider" style={{ color: mode === m.id ? tokens.violet.fg : "var(--fg-mute)" }}>
                      {m.cost} cr/scan
                    </span>
                    {mode === m.id && <span className="dot" style={{ background: tokens.violet.fg }}></span>}
                  </div>
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="flex items-center gap-2 p-1 rounded-xl"
              style={{ background: "oklch(0.14 0.018 260)", border: "1px solid var(--line-strong)" }}>
              <span className="ml-3 font-mono text-[16px]" style={{ color: tokens.violet.fg }}>⌖</span>
              <input className="flex-1 bg-transparent outline-none py-2.5 text-[14px]"
                placeholder={`Ex : "directeur marketing" à Paris`}
                defaultValue={mode === "signals" ? "growth hacker à Paris" : ""} />
              <button className="px-2.5 py-2 rounded-lg text-[12px] font-mono"
                style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
                + Filtres
              </button>
              <button className="px-4 py-2 rounded-lg font-semibold text-[13px]"
                style={{ background: tokens.violet.fg, color: "oklch(0.14 0.018 260)" }}>
                Lancer le scan →
              </button>
            </div>
          </div>

          {/* Results */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-[18px] font-semibold">
                  {results.length} leads trouvés
                </h3>
                <p className="text-[12px]" style={{ color: "var(--fg-mute)" }}>
                  Triés par score IA · Scan terminé il y a 12s
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Chip accent={tokens.danger} active icon="●">HOT (3)</Chip>
                <Chip accent={tokens.amber} icon="●">WARM (3)</Chip>
                <button className="px-3.5 py-1.5 rounded-md text-[12px] font-semibold"
                  style={{ background: tokens.violet.fg, color: "oklch(0.14 0.018 260)" }}>
                  Importer tout (6)
                </button>
              </div>
            </div>

            <div className="card overflow-hidden">
              {results.map((r, i) => {
                const tc = r.temp === "HOT" ? tokens.danger : tokens.amber;
                return (
                  <div key={i} className="flex items-center gap-4 px-5 py-3.5 transition-all hover:bg-white/[0.02]"
                    style={{ borderTop: i > 0 ? "1px solid var(--line)" : "none" }}>
                    <Avatar initials={r.name.split(" ").map(s=>s[0]).slice(0,2).join("")} accent={tokens.violet} size={36} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-[14px] font-semibold">{r.name}</p>
                        <span className="text-[10.5px] font-mono" style={{ color: "var(--fg-mute)" }}>{r.city} · {r.size}</span>
                      </div>
                      <p className="text-[12px] mt-0.5" style={{ color: "var(--fg-dim)" }}>
                        <span className="font-mono mr-1.5" style={{ color: tokens.violet.fg }}>›</span>
                        {r.signal}
                      </p>
                      <p className="text-[11px] mt-0.5 italic" style={{ color: "var(--fg-mute)" }}>{r.reason}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-display text-[20px] font-bold tabular" style={{ color: tc.fg }}>{r.score}</p>
                      <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded mt-0.5 inline-block"
                        style={{ background: tc.soft, color: tc.fg, border: `1px solid ${tc.line}` }}>
                        {r.temp}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button className="px-2.5 py-1.5 rounded-md text-[11.5px] font-medium"
                        style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
                        Voir
                      </button>
                      <button className="px-2.5 py-1.5 rounded-md text-[11.5px] font-semibold"
                        style={{ background: tokens.violet.soft, color: tokens.violet.fg, border: `1px solid ${tokens.violet.line}` }}>
                        + Importer
                      </button>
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

window.PageArchitecture = PageArchitecture;
window.PageStudio = PageStudio;
window.PageHunt = PageHunt;
