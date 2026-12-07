/* Skalle simplified — shared primitives */

/* ---------- Tokens ---------- */
const tokens = {
  emerald: { fg: "oklch(0.74 0.17 158)", soft: "oklch(0.74 0.17 158 / 0.14)", line: "oklch(0.74 0.17 158 / 0.35)" },
  violet:  { fg: "oklch(0.70 0.18 295)", soft: "oklch(0.70 0.18 295 / 0.14)", line: "oklch(0.70 0.18 295 / 0.35)" },
  amber:   { fg: "oklch(0.78 0.16 75)",  soft: "oklch(0.78 0.16 75 / 0.14)",  line: "oklch(0.78 0.16 75 / 0.35)"  },
  danger:  { fg: "oklch(0.78 0.18 22)",  soft: "oklch(0.78 0.18 22 / 0.14)",  line: "oklch(0.78 0.18 22 / 0.35)"  },
  rose:    { fg: "oklch(0.74 0.17 350)", soft: "oklch(0.74 0.17 350 / 0.14)", line: "oklch(0.74 0.17 350 / 0.35)" },
};

/* ---------- Simplified Sidebar — only 4-5 verbs ---------- */
function SimpleSidebar({ os = "cmo", active }) {
  const isCmo = os === "cmo";
  const accent = isCmo ? tokens.emerald : tokens.violet;
  const otherAccent = isCmo ? tokens.violet : tokens.emerald;
  const otherLabel = isCmo ? "Sales OS" : "Marketing OS";
  const osLabel = isCmo ? "CMO" : "CSO";

  const cmoNav = [
    { name: "Dashboard", icon: "▣", id: "dashboard" },
    { name: "Studio", icon: "✶", id: "studio", desc: "Tout créer" },
    { name: "Spy", icon: "⌕", id: "spy", desc: "Veille concurrence" },
    { name: "Ads", icon: "⚡", id: "ads" },
    { name: "Insights", icon: "↗", id: "insights" },
  ];

  const csoNav = [
    { name: "Dashboard", icon: "▣", id: "dashboard" },
    { name: "Leads", icon: "◎", id: "leads", desc: "Mon pipeline" },
    { name: "Hunt", icon: "⌖", id: "hunt", desc: "Trouver de nouveaux leads" },
    { name: "Outreach", icon: "✉", id: "outreach", desc: "Messages & relances" },
    { name: "Insights", icon: "↗", id: "insights" },
  ];

  const nav = isCmo ? cmoNav : csoNav;

  return (
    <aside className="w-[220px] shrink-0 h-full flex flex-col"
      style={{ background: "oklch(0.11 0.018 260)", borderRight: "1px solid var(--line)" }}>
      {/* Logo */}
      <div className="h-14 px-4 flex items-center gap-2.5 border-b" style={{ borderColor: "var(--line)" }}>
        <div className="h-7 w-7 rounded-lg flex items-center justify-center font-display font-bold text-[14px]"
          style={{ background: accent.soft, border: `1px solid ${accent.line}`, color: accent.fg }}>S</div>
        <span className="font-display font-bold text-[15px]">Skalle</span>
        <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded font-mono"
          style={{ background: accent.soft, color: accent.fg, border: `1px solid ${accent.line}` }}>{osLabel}</span>
      </div>

      {/* Main nav — big, breathing room */}
      <nav className="flex-1 px-3 py-4 space-y-1.5">
        {nav.map((it) => {
          const isActive = active === it.id;
          return (
            <a key={it.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all"
              style={isActive
                ? { background: accent.soft, color: "white", border: `1px solid ${accent.line}` }
                : { color: "var(--fg-dim)", border: "1px solid transparent" }}>
              <span className="font-mono text-[15px] w-4 text-center" style={{ color: isActive ? accent.fg : "var(--fg-mute)" }}>{it.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-semibold">{it.name}</p>
                {it.desc && <p className="text-[10.5px] mt-0.5 leading-tight" style={{ color: "var(--fg-mute)" }}>{it.desc}</p>}
              </div>
            </a>
          );
        })}
      </nav>

      {/* Settings — discreet */}
      <div className="px-3 pb-2 space-y-1">
        <a className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[12.5px]" style={{ color: "var(--fg-mute)" }}>
          <span className="font-mono w-4 text-center">⛭</span>
          <span>Réglages</span>
        </a>
        <a className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[12.5px]" style={{ color: "var(--fg-mute)" }}>
          <span className="font-mono w-4 text-center">?</span>
          <span>Aide</span>
        </a>
      </div>

      {/* OS switch — single button */}
      <div className="p-3 border-t" style={{ borderColor: "var(--line)" }}>
        <a className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium cursor-pointer"
          style={{ background: otherAccent.soft, border: `1px solid ${otherAccent.line}`, color: otherAccent.fg }}>
          <span className="font-mono">⇄</span>
          <span className="flex-1">Passer en {otherLabel}</span>
        </a>
        <div className="flex items-center gap-2.5 mt-3 px-1">
          <div className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{ background: accent.soft, color: accent.fg, border: `1px solid ${accent.line}` }}>AE</div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold truncate">Arafat E.</p>
            <p className="text-[10px] truncate font-mono" style={{ color: "var(--fg-mute)" }}>Scale · 18.4k crédits</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ---------- Simplified Top Bar — 1 search, 1 CTA ---------- */
function SimpleTopBar({ title, subtitle, cta, accent = tokens.emerald, breadcrumb }) {
  return (
    <header className="h-14 shrink-0 px-7 flex items-center gap-4 border-b sticky top-0 z-30"
      style={{ background: "oklch(0.14 0.018 260 / 0.9)", borderColor: "var(--line)", backdropFilter: "blur(20px)" }}>
      <div className="flex-1 min-w-0">
        {breadcrumb && (
          <p className="text-[10.5px] font-mono uppercase tracking-[0.15em]" style={{ color: "var(--fg-mute)" }}>{breadcrumb}</p>
        )}
        <h1 className="font-display text-[18px] font-semibold leading-tight">{title}</h1>
      </div>
      {subtitle && (
        <p className="text-[12px] hidden md:block" style={{ color: "var(--fg-dim)" }}>{subtitle}</p>
      )}
      {cta && (
        <button className="px-4 py-2 rounded-lg font-semibold text-[12.5px] flex items-center gap-2 transition-all hover:brightness-110"
          style={{ background: accent.fg, color: "oklch(0.14 0.018 260)" }}>
          <span className="font-mono">+</span>
          {cta}
        </button>
      )}
    </header>
  );
}

/* ---------- Primitives ---------- */
function Tab({ active, children, count, accent = tokens.emerald, onClick }) {
  return (
    <button onClick={onClick} className="px-3.5 py-2 rounded-lg text-[13px] font-medium flex items-center gap-2 transition-all"
      style={active
        ? { background: accent.soft, color: "white", border: `1px solid ${accent.line}` }
        : { color: "var(--fg-dim)", border: "1px solid transparent" }}>
      {children}
      {count !== undefined && (
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded"
          style={{ background: active ? accent.fg : "oklch(1 0 0 / 0.06)", color: active ? "oklch(0.14 0.018 260)" : "var(--fg-mute)" }}>
          {count}
        </span>
      )}
    </button>
  );
}

function Chip({ children, accent, active, onClick, icon }) {
  const c = accent || tokens.emerald;
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-all"
      style={active
        ? { background: c.soft, color: c.fg, border: `1px solid ${c.line}` }
        : { background: "oklch(1 0 0 / 0.04)", border: "1px solid var(--line)", color: "var(--fg-dim)" }}>
      {icon && <span className="font-mono">{icon}</span>}
      {children}
    </button>
  );
}

function Avatar({ initials, accent = tokens.emerald, size = 32 }) {
  return (
    <div className="rounded-full flex items-center justify-center font-bold shrink-0"
      style={{
        width: size, height: size, fontSize: size * 0.36,
        background: accent.soft, color: accent.fg, border: `1px solid ${accent.line}`,
      }}>
      {initials}
    </div>
  );
}

/* expose */
Object.assign(window, { tokens, SimpleSidebar, SimpleTopBar, Tab, Chip, Avatar });
