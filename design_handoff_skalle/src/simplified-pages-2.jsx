/* Skalle simplified — remaining pages + app */

/* ============================================================
 * PAGE 3 — LEADS (CSO unified pipeline)
 * Fuses: CRM Kanban + Prospection + Lead Scoring + CSO Agent
 * ============================================================ */
function PageLeads() {
  const [view, setView] = React.useState("pipeline");

  const stages = [
    { id: "new", label: "Nouveau", count: 47, color: tokens.violet },
    { id: "researched", label: "Étudié", count: 28, color: tokens.violet },
    { id: "contacted", label: "Contacté", count: 64, color: tokens.amber },
    { id: "responded", label: "A répondu", count: 12, color: tokens.emerald },
    { id: "meeting", label: "Rendez-vous", count: 8, color: tokens.emerald },
    { id: "won", label: "Gagné", count: 5, color: tokens.emerald },
  ];

  const leadsByStage = {
    new: [
      { name: "Sophie Reyer", co: "Aurora Studio", score: 92, src: "Hunt · Signals" },
      { name: "Marc Tessier", co: "Vega Capital", score: 88, src: "Hunt · Signals" },
      { name: "Anaïs Dupont", co: "Helix BioTech", score: 95, src: "Hunt · Signals" },
    ],
    researched: [
      { name: "Pierre Lemoine", co: "Brio Architecte", score: 64, src: "Hunt · Newborn" },
      { name: "Léa Martin", co: "Lumen Coffee", score: 78, src: "Hunt · Local" },
    ],
    contacted: [
      { name: "Thomas Vidal", co: "Stellar SaaS", score: 81, src: "Séquence #2 · jour 3" },
      { name: "Camille Roux", co: "Nova Agency", score: 73, src: "Séquence #1 · jour 5" },
      { name: "Julien Petit", co: "Orbit Labs", score: 69, src: "LinkedIn DM" },
    ],
    responded: [
      { name: "Émilie Blanc", co: "Pixel Forge", score: 86, src: "Reply : intéressée" },
      { name: "Hugo Charpentier", co: "Drift Studio", score: 79, src: "Reply : a posé questions" },
    ],
    meeting: [
      { name: "Sarah Nguyen", co: "Skyward", score: 91, src: "Demain · 14h" },
    ],
    won: [
      { name: "David Cohen", co: "Bright AI", score: 94, src: "MRR €890" },
    ],
  };

  const agentSuggestions = [
    { title: "12 prospects sans interaction depuis 8 jours", action: "Lancer relance auto", impact: "+3 réponses estimées" },
    { title: "Sophie Reyer (HOT 92) — pas encore contactée", action: "Générer Magic DM", impact: "Confiance 94%" },
    { title: "3 prospects sont fatigués (5+ messages)", action: "Marquer en pause", impact: "Préserve la délivrabilité" },
  ];

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cso" active="leads" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Sales OS"
          title="Leads"
          subtitle="Votre pipeline. Drag & drop pour déplacer."
          cta="Ajouter un lead"
          accent={tokens.violet}
        />

        <div className="flex-1 overflow-hidden flex flex-col px-7 py-5">
          {/* Top controls */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-1 p-1 rounded-xl"
              style={{ background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
              <Tab active={view === "pipeline"} onClick={() => setView("pipeline")} accent={tokens.violet}>
                <span className="font-mono">▦</span> Pipeline
              </Tab>
              <Tab active={view === "list"} onClick={() => setView("list")} accent={tokens.violet} count={164}>
                <span className="font-mono">≡</span> Liste
              </Tab>
              <Tab active={view === "agent"} onClick={() => setView("agent")} accent={tokens.violet} count={3}>
                <span className="font-mono">✦</span> Agent IA
              </Tab>
            </div>

            <div className="flex items-center gap-2">
              <Chip accent={tokens.danger} icon="●">HOT (8)</Chip>
              <Chip accent={tokens.amber} icon="●">WARM (32)</Chip>
              <Chip icon="●">COLD (124)</Chip>
              <div className="h-5 w-px mx-1" style={{ background: "var(--line-strong)" }}></div>
              <Chip icon="⌕">Tous canaux</Chip>
            </div>
          </div>

          {/* Pipeline kanban */}
          <div className="flex-1 overflow-x-auto overflow-y-hidden">
            <div className="grid grid-cols-6 gap-3 h-full">
              {stages.map((s) => (
                <div key={s.id} className="flex flex-col h-full min-w-[180px]">
                  <div className="card-soft px-3 py-2.5 mb-2.5 flex items-center justify-between"
                    style={{ borderColor: s.color.line + "55" }}>
                    <div className="flex items-center gap-2">
                      <span className="dot" style={{ background: s.color.fg }}></span>
                      <span className="text-[12px] font-semibold">{s.label}</span>
                    </div>
                    <span className="text-[11px] font-mono font-bold tabular" style={{ color: s.color.fg }}>{s.count}</span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {(leadsByStage[s.id] || []).map((l, i) => (
                      <div key={i} className="card-soft p-3 cursor-grab transition-all hover:translate-y-[-1px]">
                        <div className="flex items-start gap-2.5">
                          <Avatar initials={l.name.split(" ").map(x=>x[0]).join("")} accent={s.color} size={28} />
                          <div className="flex-1 min-w-0">
                            <p className="text-[12.5px] font-semibold leading-tight truncate">{l.name}</p>
                            <p className="text-[10.5px] truncate" style={{ color: "var(--fg-mute)" }}>{l.co}</p>
                          </div>
                          <span className="text-[10px] font-mono font-bold tabular px-1.5 py-0.5 rounded"
                            style={{
                              background: l.score >= 80 ? tokens.danger.soft : l.score >= 60 ? tokens.amber.soft : "oklch(1 0 0 / 0.04)",
                              color: l.score >= 80 ? tokens.danger.fg : l.score >= 60 ? tokens.amber.fg : "var(--fg-mute)",
                            }}>
                            {l.score}
                          </span>
                        </div>
                        <p className="mt-2 text-[10px] font-mono pt-1.5" style={{ color: "var(--fg-mute)", borderTop: "1px dashed var(--line)" }}>
                          {l.src}
                        </p>
                      </div>
                    ))}
                    {/* Add lead placeholder */}
                    <button className="w-full p-2.5 rounded-lg text-[11px] text-center"
                      style={{ border: "1px dashed var(--line)", color: "var(--fg-mute)" }}>
                      + Ajouter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom agent suggestion strip */}
          <div className="mt-5 card p-4 flex items-center gap-4" style={{ borderColor: tokens.emerald.line + "44" }}>
            <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: tokens.emerald.soft, border: `1px solid ${tokens.emerald.line}`, color: tokens.emerald.fg }}>
              <span className="font-mono text-[16px]">✦</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: tokens.emerald.fg }}>
                <span className="dot pulse-dot mr-1" style={{ background: tokens.emerald.fg }}></span>
                Votre agent propose 3 actions
              </p>
              <p className="text-[13px] mt-1 font-semibold leading-snug">{agentSuggestions[0].title} — {agentSuggestions[0].impact}</p>
            </div>
            <button className="px-3 py-2 rounded-md text-[12px] font-semibold"
              style={{ background: tokens.emerald.fg, color: "oklch(0.14 0.018 260)" }}>
              {agentSuggestions[0].action}
            </button>
            <button className="px-3 py-2 rounded-md text-[12px] font-medium"
              style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
              Voir les 3
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ============================================================
 * PAGE 4 — OUTREACH (CSO unified messaging)
 * Fuses: Séquences + Reply Assistant
 * ============================================================ */
function PageOutreach() {
  const [tab, setTab] = React.useState("inbox");

  const conversations = [
    { name: "Émilie Blanc", co: "Pixel Forge", last: "Oui, ça m'intéresse — vous avez 15min cette semaine ?", time: "il y a 12min", unread: true, intent: "INTÉRESSÉE", intentCol: tokens.emerald },
    { name: "Thomas Vidal", co: "Stellar SaaS", last: "Pas pour l'instant, on a déjà un outil. Merci !", time: "il y a 1h", unread: true, intent: "REFUS POLI", intentCol: tokens.amber },
    { name: "Hugo Charpentier", co: "Drift Studio", last: "Comment vous différenciez de Hubspot exactement ?", time: "il y a 2h", unread: true, intent: "OBJECTION", intentCol: tokens.violet },
    { name: "Léa Martin", co: "Lumen Coffee", last: "Recontactez-moi en septembre svp", time: "hier", unread: false, intent: "PAS MAINTENANT", intentCol: tokens.amber },
    { name: "Marc Tessier", co: "Vega Capital", last: "Vos tarifs ?", time: "hier", unread: false, intent: "QUESTION", intentCol: tokens.violet },
  ];

  const selected = conversations[0];

  const sequences = [
    { name: "B2B SaaS Cold Outreach", channels: ["Email", "LinkedIn"], leads: 87, status: "Active", reply: "11.4%", steps: 5 },
    { name: "Local Maps — Restos sans site", channels: ["Email"], leads: 42, status: "Active", reply: "8.2%", steps: 3 },
    { name: "Newborn — Nouvelles SAS", channels: ["Email", "LinkedIn", "SMS"], leads: 28, status: "Pause", reply: "—", steps: 4 },
    { name: "Re-engage anciens leads", channels: ["Email"], leads: 156, status: "Draft", reply: "—", steps: 3 },
  ];

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cso" active="outreach" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Sales OS"
          title="Outreach"
          subtitle="Envoyer des messages. Répondre. C'est tout."
          cta="Nouvelle séquence"
          accent={tokens.violet}
        />

        <div className="flex-1 overflow-hidden flex flex-col px-7 py-5">
          {/* Tabs */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1 p-1 rounded-xl w-fit"
              style={{ background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
              <Tab active={tab === "inbox"} onClick={() => setTab("inbox")} accent={tokens.violet} count={5}>
                <span className="font-mono">✉</span> Boîte de réponses
              </Tab>
              <Tab active={tab === "sequences"} onClick={() => setTab("sequences")} accent={tokens.violet} count={4}>
                <span className="font-mono">↻</span> Mes séquences
              </Tab>
            </div>
            <div className="flex items-center gap-2 text-[12px]" style={{ color: "var(--fg-dim)" }}>
              <span className="font-mono">↑ 12.4% taux de réponse</span>
              <span style={{ color: "var(--fg-mute)" }}>·</span>
              <span className="font-mono">87 messages envoyés / 7j</span>
            </div>
          </div>

          {/* INBOX VIEW */}
          {tab === "inbox" && (
            <div className="flex-1 grid grid-cols-12 gap-4 overflow-hidden">
              {/* List */}
              <div className="col-span-4 card overflow-hidden flex flex-col">
                <div className="px-3.5 py-2.5 flex items-center gap-2 border-b" style={{ borderColor: "var(--line)" }}>
                  <Chip accent={tokens.violet} active icon="●">3 non lus</Chip>
                  <Chip>Tous</Chip>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {conversations.map((c, i) => (
                    <div key={i} className="px-3.5 py-3 cursor-pointer transition-all"
                      style={i === 0
                        ? { background: tokens.violet.soft, borderLeft: `2px solid ${tokens.violet.fg}` }
                        : { borderLeft: "2px solid transparent", borderTop: i > 0 ? "1px solid var(--line)" : "" }}>
                      <div className="flex items-start gap-2.5">
                        <Avatar initials={c.name.split(" ").map(x=>x[0]).join("")} accent={tokens.violet} size={32} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-[12.5px] font-semibold truncate flex items-center gap-1.5">
                              {c.unread && <span className="dot" style={{ background: tokens.violet.fg }}></span>}
                              {c.name}
                            </p>
                            <p className="text-[10px] font-mono shrink-0" style={{ color: "var(--fg-mute)" }}>{c.time}</p>
                          </div>
                          <p className="text-[10.5px]" style={{ color: "var(--fg-mute)" }}>{c.co}</p>
                          <p className="text-[11.5px] mt-1 line-clamp-2" style={{ color: "var(--fg-dim)" }}>{c.last}</p>
                          <span className="mt-1.5 inline-block text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded"
                            style={{ background: c.intentCol.soft, color: c.intentCol.fg, border: `1px solid ${c.intentCol.line}` }}>
                            {c.intent}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Conversation panel */}
              <div className="col-span-8 card overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-5 py-3 flex items-center gap-3 border-b" style={{ borderColor: "var(--line)" }}>
                  <Avatar initials="ÉB" accent={tokens.violet} size={36} />
                  <div className="flex-1">
                    <p className="font-display text-[14.5px] font-semibold">{selected.name}</p>
                    <p className="text-[11px]" style={{ color: "var(--fg-mute)" }}>{selected.co} · Séquence "B2B SaaS" · jour 5</p>
                  </div>
                  <button className="px-2.5 py-1.5 rounded-md text-[11.5px] font-medium"
                    style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
                    Voir le profil →
                  </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                  <div className="flex justify-end">
                    <div className="max-w-md card-soft p-3" style={{ background: tokens.violet.soft, borderColor: tokens.violet.line }}>
                      <p className="text-[12px]" style={{ color: "var(--fg)" }}>
                        Bonjour Émilie, j'ai vu que Pixel Forge venait de lancer son nouveau produit B2B. Bravo. <br /><br />
                        Notre outil aide les studios comme le vôtre à industrialiser la prospection sans embaucher de SDR. Vous seriez ouverte à 15 min d'échange cette semaine ?
                      </p>
                      <p className="text-[9.5px] mt-2 font-mono" style={{ color: tokens.violet.fg, opacity: 0.7 }}>Envoyé · lun. 27 · 9h12</p>
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="max-w-md card-soft p-3">
                      <p className="text-[12px]" style={{ color: "var(--fg)" }}>{selected.last}</p>
                      <p className="text-[9.5px] mt-2 font-mono" style={{ color: "var(--fg-mute)" }}>Reçu · il y a 12min</p>
                    </div>
                  </div>

                  {/* AI suggested replies */}
                  <div className="mt-4 p-3.5 rounded-xl" style={{ background: tokens.emerald.soft, border: `1px solid ${tokens.emerald.line}` }}>
                    <p className="text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5" style={{ color: tokens.emerald.fg }}>
                      <span className="dot pulse-dot" style={{ background: tokens.emerald.fg }}></span>
                      L'IA propose 2 réponses
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-2.5">
                      <button className="card-soft p-2.5 text-left cursor-pointer transition-all hover:translate-y-[-1px]">
                        <p className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: tokens.emerald.fg }}>↗ Closing direct</p>
                        <p className="text-[11.5px] leading-snug">"Super ! Je vous propose mardi 14h ou jeudi 10h. Voici mon Calendly : skalle.io/arafat..."</p>
                      </button>
                      <button className="card-soft p-2.5 text-left cursor-pointer transition-all hover:translate-y-[-1px]">
                        <p className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: tokens.violet.fg }}>◐ Nurturing</p>
                        <p className="text-[11.5px] leading-snug">"Avec plaisir. Petite question avant : c'est plutôt outbound LinkedIn ou cold email votre priorité ?"</p>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Composer */}
                <div className="px-5 py-3 border-t" style={{ borderColor: "var(--line)" }}>
                  <div className="flex items-end gap-2 p-2 rounded-xl"
                    style={{ background: "oklch(0.14 0.018 260)", border: "1px solid var(--line-strong)" }}>
                    <textarea rows={1} className="flex-1 bg-transparent outline-none py-1.5 text-[13px] resize-none"
                      placeholder="Écrivez ou choisissez une suggestion IA..." />
                    <button className="px-3.5 py-1.5 rounded-lg text-[12px] font-semibold"
                      style={{ background: tokens.violet.fg, color: "oklch(0.14 0.018 260)" }}>
                      Envoyer →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SEQUENCES VIEW */}
          {tab === "sequences" && (
            <div className="flex-1 overflow-y-auto space-y-3">
              {sequences.map((seq, i) => {
                const sCol = seq.status === "Active" ? tokens.emerald : seq.status === "Pause" ? tokens.amber : tokens.violet;
                return (
                  <div key={i} className="card p-4 flex items-center gap-5">
                    <div className="h-10 w-10 rounded-lg flex items-center justify-center"
                      style={{ background: tokens.violet.soft, border: `1px solid ${tokens.violet.line}`, color: tokens.violet.fg }}>
                      <span className="font-mono">↻</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-[14.5px] font-semibold">{seq.name}</p>
                        <span className="text-[9.5px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded"
                          style={{ background: sCol.soft, color: sCol.fg, border: `1px solid ${sCol.line}` }}>
                          {seq.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[11px] font-mono" style={{ color: "var(--fg-mute)" }}>
                        <span>{seq.steps} étapes</span>
                        <span>·</span>
                        <span>{seq.channels.join(" + ")}</span>
                      </div>
                    </div>
                    <div className="text-center px-4">
                      <p className="text-[10px] font-mono uppercase" style={{ color: "var(--fg-mute)" }}>Leads</p>
                      <p className="font-display text-[20px] font-bold tabular">{seq.leads}</p>
                    </div>
                    <div className="text-center px-4">
                      <p className="text-[10px] font-mono uppercase" style={{ color: "var(--fg-mute)" }}>Réponses</p>
                      <p className="font-display text-[20px] font-bold tabular" style={{ color: seq.reply !== "—" ? tokens.emerald.fg : "var(--fg-mute)" }}>{seq.reply}</p>
                    </div>
                    <button className="px-3.5 py-1.5 rounded-md text-[12px] font-medium"
                      style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
                      Gérer →
                    </button>
                  </div>
                );
              })}
              <button className="w-full p-5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2"
                style={{ border: "1.5px dashed var(--line-strong)", color: "var(--fg-dim)" }}>
                <span className="font-mono">+</span>
                Créer une nouvelle séquence
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ============================================================
 * PAGE 5 — SPY (CMO unified intelligence)
 * Fuses: Discovery + Ad Intelligence + Keywords + Brand Watch
 * ============================================================ */
function PageSpy() {
  const [mode, setMode] = React.useState("competitor");

  const modes = [
    { id: "competitor", label: "Un concurrent", desc: "Tout savoir d'un domaine", icon: "👁" },
    { id: "keyword", label: "Un mot-clé", desc: "Volume, difficulté, qui se positionne", icon: "◎" },
    { id: "ads", label: "Des pubs", desc: "Toutes les ads d'un concurrent en live", icon: "⚡" },
    { id: "trends", label: "Une tendance", desc: "Hashtags, sujets viraux du moment", icon: "↗" },
  ];

  const findings = [
    { type: "ad", title: "Hubspot · nouvelle campagne Meta", detail: "8 créatifs actifs · frequency 3.2 · framework PAS dominant", time: "il y a 14min", priority: "high" },
    { type: "kw", title: '"crm ia" — opportunité', detail: "Volume 4.4k/mois · difficulté 32 · vous êtes #14, top 3 atteignable", time: "il y a 2h", priority: "medium" },
    { type: "content", title: "Pipedrive a publié un guide complet", detail: "\"AI Sales\" — 4 200 mots · positionné #2 en 6 jours", time: "hier", priority: "high" },
    { type: "trend", title: "#AIAgent monte sur LinkedIn FR", detail: "+340% mentions en 14 jours · vos 3 concurrents l'utilisent", time: "il y a 4h", priority: "medium" },
    { type: "backlink", title: "Salesforce a gagné 12 backlinks DA 70+", detail: "Tous depuis G2/Capterra · stratégie de reviews paid", time: "il y a 8h", priority: "low" },
  ];

  return (
    <div className="artboard-surface flex">
      <SimpleSidebar os="cmo" active="spy" />
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SimpleTopBar
          breadcrumb="Marketing OS"
          title="Spy"
          subtitle="Surveillez la concurrence — domaines, mots-clés, pubs, tendances"
          accent={tokens.emerald}
        />

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
          {/* Search hero */}
          <div className="card p-6 relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle, oklch(0.74 0.17 158 / 0.15), transparent 60%)", filter: "blur(30px)" }}></div>
            <div className="relative">
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] mb-3" style={{ color: tokens.emerald.fg }}>
                Qu'est-ce que vous voulez espionner ?
              </p>

              <div className="grid grid-cols-4 gap-2 mb-4">
                {modes.map((m) => (
                  <button key={m.id} onClick={() => setMode(m.id)}
                    className="p-3 rounded-xl text-left transition-all"
                    style={mode === m.id
                      ? { background: tokens.emerald.soft, border: `1px solid ${tokens.emerald.line}` }
                      : { background: "oklch(1 0 0 / 0.03)", border: "1px solid var(--line)" }}>
                    <div className="text-[20px] mb-1.5">{m.icon}</div>
                    <p className="text-[12.5px] font-semibold">{m.label}</p>
                    <p className="text-[10.5px] mt-0.5" style={{ color: "var(--fg-mute)" }}>{m.desc}</p>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 p-1 rounded-xl"
                style={{ background: "oklch(0.14 0.018 260)", border: "1px solid var(--line-strong)" }}>
                <span className="ml-3 font-mono text-[16px]" style={{ color: tokens.emerald.fg }}>⌕</span>
                <input className="flex-1 bg-transparent outline-none py-2.5 text-[14px]"
                  placeholder="hubspot.com · ou un domaine, mot-clé, hashtag..." defaultValue="hubspot.com" />
                <button className="px-4 py-2 rounded-lg font-semibold text-[13px]"
                  style={{ background: tokens.emerald.fg, color: "oklch(0.14 0.018 260)" }}>
                  Espionner →
                </button>
              </div>
            </div>
          </div>

          {/* Live watch feed */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-[18px] font-semibold flex items-center gap-2">
                  <span className="dot pulse-dot" style={{ background: tokens.emerald.fg }}></span>
                  Watch list — détections live
                </h3>
                <p className="text-[12px]" style={{ color: "var(--fg-mute)" }}>14 concurrents surveillés · 47 mots-clés · alertes 24/7</p>
              </div>
              <button className="px-3 py-1.5 rounded-md text-[11.5px] font-medium"
                style={{ background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
                ⛭ Gérer la watch list
              </button>
            </div>

            <div className="card overflow-hidden">
              {findings.map((f, i) => {
                const pc = f.priority === "high" ? tokens.danger : f.priority === "medium" ? tokens.amber : tokens.emerald;
                const typeIcon = { ad: "⚡", kw: "◎", content: "▤", trend: "↗", backlink: "↬" }[f.type] || "·";
                return (
                  <div key={i} className="flex items-start gap-4 px-5 py-3.5 transition-all hover:bg-white/[0.02]"
                    style={{ borderTop: i > 0 ? "1px solid var(--line)" : "none" }}>
                    <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: pc.soft, border: `1px solid ${pc.line}`, color: pc.fg }}>
                      <span className="font-mono text-[14px]">{typeIcon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-[13.5px] font-semibold leading-tight">{f.title}</p>
                      <p className="text-[12px] mt-0.5" style={{ color: "var(--fg-dim)" }}>{f.detail}</p>
                      <p className="text-[10.5px] mt-1 font-mono" style={{ color: "var(--fg-mute)" }}>{f.time}</p>
                    </div>
                    <button className="px-2.5 py-1.5 rounded-md text-[11.5px] font-semibold"
                      style={{ background: pc.soft, color: pc.fg, border: `1px solid ${pc.line}` }}>
                      Réagir
                    </button>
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

window.PageLeads = PageLeads;
window.PageOutreach = PageOutreach;
window.PageSpy = PageSpy;
