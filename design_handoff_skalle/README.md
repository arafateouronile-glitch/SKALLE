# Handoff Skalle — Refonte UI complète

> Package de handoff pour développeur (Claude Code ou équivalent).
> Refonte du dashboard CMO + CSO + simplification radicale de la navigation (30 → 8 sections).
> Mai 2026.

---

## 1. Ce que contient ce bundle

Les fichiers HTML inclus sont des **références de design** créées en HTML/JSX/Tailwind — ce sont des prototypes qui montrent l'**apparence et le comportement souhaités**, **pas du code de production à copier tel quel**.

La tâche du développeur : **recréer ces maquettes dans le codebase Next.js + TypeScript + Prisma + shadcn/ui existant**, en respectant les patterns établis (`components/ui/*`, `globals.css`, `cn()`, `next-auth`, etc.).

### Codebase cible
- **Framework** : Next.js 16 (App Router)
- **Langage** : TypeScript strict
- **UI** : shadcn/ui (Radix + Tailwind v4) — `src/components/ui/*` déjà disponibles
- **Style** : Tailwind v4, design tokens dans `src/app/globals.css`
- **Icônes** : `lucide-react`
- **Fonts** : `Geist Sans`, `Space Grotesk`, `Instrument Serif` (déjà importées dans `layout.tsx`)
- **DB** : Prisma + PostgreSQL/Supabase
- **Auth** : NextAuth v5 (JWT)
- **State** : Server Components + Server Actions pour la donnée ; Client Components avec `useState` pour les interactions locales

---

## 2. Fidélité

**Hi-fi (haute fidélité)** — Couleurs finales, typographie finale, espacements et states définitifs. Mockups pixel-perfect avec données mock réalistes. Le développeur doit recréer chaque écran en suivant les valeurs ci-dessous au pixel près, en utilisant les composants shadcn/ui existants quand possible et en créant les composants manquants au besoin.

Les **interactions** mockées (boutons, hover states, tabs) sont fonctionnelles dans les prototypes mais le développeur doit câbler la vraie logique (server actions, API calls, etc.).

---

## 3. Vue d'ensemble — 3 livrables distincts

| # | Fichier | Description | Statut |
|---|---|---|---|
| 1 | `01_CMO_Dashboard_dark.html` / `02_CMO_Dashboard_light.html` | Dashboard CMO (Marketing OS) — Morning Brief IA, KPIs, décisions à valider, performance chart, channel mix, signal feed, agent squad | Hi-fi |
| 2 | `03_CSO_Dashboard_dark.html` / `04_CSO_Dashboard_light.html` | Dashboard CSO (Sales OS) — Tableau de chasse, hot leads avec Magic DM, funnel pipeline, inbox réponses, sales squad | Hi-fi |
| 3 | `05_Simplified_Pages_*.html` | Refonte de la navigation : **30 modules → 8 sections**. Affiche 8 maquettes côte à côte sur un design canvas | Hi-fi |

**Deux thèmes** : `dark` (original) et `light` (recommandé par le client). Tous les écrans existent dans les deux thèmes.

---

## 4. La simplification (livrable #3)

C'est le changement le plus structurel à implémenter. **30 pages deviennent 8 sections** — réduction de 73 % de la complexité de navigation.

### Marketing OS (CMO) — nouvelle structure

| Section | Route suggérée | Fusionne (anciens modules) |
|---|---|---|
| Dashboard | `/marketing-os` | (inchangé) |
| **Studio** | `/marketing-os/studio` | SEO Factory · Content Factory · Calendrier · Images IA · Repurposing · Carrousels |
| **Spy** | `/marketing-os/spy` | Discovery · Ad Intelligence · YouTube Niche Radar · Keywords · Brand Watch · Social Veille |
| **Ads** | `/marketing-os/ads` | Superscale Ads · Campagnes |
| **Insights** | `/marketing-os/insights` | Analytics · Attribution |

### Sales OS (CSO) — nouvelle structure

| Section | Route suggérée | Fusionne |
|---|---|---|
| Dashboard | `/sales-os` | Lead Scoring Dashboard |
| **Leads** | `/sales-os/leads` | CRM Kanban · Prospection · CSO Agent |
| **Hunt** | `/sales-os/hunt` | Signals Radar · Local Radar · Newborn Radar · Social Prospector · Partnership Hub |
| **Outreach** | `/sales-os/outreach` | Séquences · Reply Assistant |
| **Insights** | `/sales-os/insights` | Analytics A/B |

### Principes de fusion
1. **Un verbe par section** (créer, espionner, chasser, échanger), pas une fonctionnalité technique
2. Les sous-modules fusionnés deviennent des **onglets** (`Tabs` shadcn) au sein de la page
3. Chaque page commence par **un seul input principal** ("Que voulez-vous créer/espionner/trouver ?") + un sélecteur de mode visuel
4. L'agent IA reste **inline** dans Leads (pas une page dédiée)

---

## 5. Design Tokens

### Light theme (recommandé — "Soft Power")

```css
:root {
  /* Surfaces */
  --bg: oklch(0.965 0.004 260);           /* off-white légèrement chaud, pas clinique */
  --bg-elev: oklch(1 0 0);                /* cartes */
  --bg-card: oklch(1 0 0);
  --bg-sidebar: oklch(0.99 0.003 260);

  /* Lines */
  --line: oklch(0.21 0.03 260 / 0.08);
  --line-strong: oklch(0.21 0.03 260 / 0.14);

  /* Text */
  --fg: oklch(0.21 0.03 260);             /* near-black, chaud */
  --fg-dim: oklch(0.42 0.02 260);
  --fg-mute: oklch(0.55 0.02 260);

  /* Accents (saturés pour contraste sur blanc) */
  --emerald: oklch(0.50 0.17 158);        /* CMO primary */
  --violet:  oklch(0.52 0.20 295);        /* CSO primary */
  --amber:   oklch(0.62 0.18 75);         /* WARM / pause */
  --danger:  oklch(0.58 0.22 22);         /* HOT / erreurs */
  --rose:    oklch(0.55 0.18 350);        /* alt */
  --cold:    oklch(0.55 0.12 230);        /* COLD leads */
}
```

Chaque accent a 3 variants : `fg` (couleur pleine), `soft` (fond très pâle, alpha 0.10), `line` (border, alpha 0.25-0.28).

### Dark theme (équivalents)

```css
--bg: oklch(0.14 0.018 260);
--bg-card: oklch(0.185 0.02 260);
--fg: oklch(0.97 0.005 260);
/* Accents plus clairs/saturés pour fond sombre */
--emerald: oklch(0.74 0.17 158);
--violet:  oklch(0.70 0.18 295);
--amber:   oklch(0.78 0.16 75);
--danger:  oklch(0.78 0.18 22);
```

### Typography

| Usage | Font family | Tailwind |
|---|---|---|
| **Headings (display)** | Space Grotesk 600/700 | `font-display` (custom) |
| **Body / UI** | Inter 400/500/600 | `font-sans` |
| **Mono / data** | JetBrains Mono 500 | `font-mono` |
| **Chiffres** | Inter avec `font-variant-numeric: tabular-nums` | `.tabular` |

Letter-spacing négatif progressif sur les titres : `h1: -0.022em`, `h2: -0.020em`, etc.

### Spacing scale
Tailwind par défaut. Densités notables :
- `gap-3` (12px) pour les grids de cards
- `gap-5` (20px) entre les sections d'une page
- `p-4` (16px) pour les cards-soft, `p-5`-`p-6` (20-24px) pour les cards principales

### Border radius
- Buttons / pills : `rounded-md` (6px) ou `rounded-lg` (8px)
- Cards principales : `rounded-[18px]` (custom)
- Cards-soft : `rounded-[14px]` (custom)
- Avatars / dots : `rounded-full`

### Shadows
```css
/* Card shadow (light theme) */
box-shadow:
  0 1px 2px rgb(0 0 0 / 0.04),
  0 8px 24px -8px rgb(0 0 0 / 0.06);
```

---

## 6. Composants à implémenter (par ordre de priorité)

### Composants partagés

#### `<AppSidebar os="cmo" | "cso">`
- 220px de large, hauteur 100vh, sticky
- Logo Skalle + badge OS (CMO/CSO)
- Liste de 4-5 items max (Dashboard, Studio/Leads, Spy/Hunt, Ads/Outreach, Insights)
- Item actif : background `accent-soft`, border-left 2px `accent-fg`, texte en couleur d'accent
- Bouton "Passer en [autre] OS" en bas (background `other-accent-soft`)
- Avatar + nom utilisateur en pied
- Lien Réglages + Aide discret
- **Source de référence** : `src/simplified-shared-light.jsx`, function `SimpleSidebar`

#### `<AppTopBar title subtitle cta accent breadcrumb>`
- 56px de haut, sticky top, blur backdrop
- Breadcrumb mono uppercase en très petit (`marketing-os / studio`)
- Titre en `Space Grotesk 18px font-semibold`
- CTA principal à droite (bouton plein avec icône `+`)
- **Source** : `SimpleTopBar` dans `simplified-shared-light.jsx`

#### `<KpiCard label value delta sub spark accent>`
- Padding 20px, font-display 28-30px pour la valeur (tabular)
- Delta en pill `accent-soft` / `accent-fg`
- Sparkline SVG en bas (12 points typiquement)
- **Source** : `KpiStrip` dans `dashboard.jsx`

#### `<Tab>` / `<Chip>` / `<Avatar>`
- Petits primitives dans `simplified-shared-light.jsx` lines 124-167
- Active state : `accent-soft` bg + `accent-line` border + `accent-fg` text

#### `<Sparkline data color height>`
- SVG inline 120×32 par défaut
- Gradient fill (45% à 0%) + path stroke 1.5px + endpoint dot
- **Source** : `dashboard.jsx` lines 87-115

---

### Pages CMO

#### `/marketing-os` (Dashboard) — `01_CMO_Dashboard_*.html`
**Sections (top à bottom) :**
1. **Hero "Morning Brief"** — Greeting personnalisé + métrique du jour ("Votre agent a travaillé 7h21 cette nuit") + 2 CTAs (Examiner les décisions / Tout auto-valider) + sidepanel "Live agent activity" avec mini radar visuel animé
2. **4 KPIs strip** — Revenu attribué, Pipeline généré, CAC blended, ROAS Superscale + sparklines
3. **Brief des décisions IA** (2/3 largeur) — Liste de 5 décisions avec priorité (P0/P1/P2), reasoning, confiance %, boutons Approuver/Modifier/Rejeter
4. **Performance chart** — Line chart Revenu vs Dépense 30j (gradient fill)
5. **Right column** : Agent grid 2×3 avec status (thinking/active/idle) + scan-line animation · Signal feed live · Channel mix attribution
6. **Quick actions** — 4 cards
7. **Footer** mono — version + uptime + agents en ligne

#### `/marketing-os/studio` — `05_Simplified_Pages_*.html` (artboard "Studio")
**Sections :**
1. **Tabs** : Articles (47) · Posts sociaux (128) · Calendrier · Images (92)
2. **Hero "Que voulez-vous créer ?"** — 1 input avec icône ✦ + bouton "Créer →"
3. **4 templates rapides** — Article SEO (8 cr) / 30 posts (15 cr) / Image blog (5 cr) / Remixer (3 cr)
4. **"Vos créations récentes"** — Grid 3 cols de cards avec thumbnail gradient + status pill (Publié/Programmé/Brouillon) + chips de filtre

#### `/marketing-os/spy` — `05_Simplified_Pages_*.html` (artboard "Spy")
1. **Hero** — 4 modes en cards : Un concurrent / Un mot-clé / Des pubs / Une tendance + input principal
2. **Watch list — détections live** — Liste avec icônes mono (⚡ ◎ ▤ ↗ ↬) + chips priorité (high/medium/low) + bouton "Réagir"

#### `/marketing-os/ads` — `05_Simplified_Pages_*.html` (artboard "Ads")
1. **Hero "Superscale Agent"** — Promesse "campagne complète en 5 minutes" + input + 50 cr badge + mini visual mocks de créa empilés
2. **4 frameworks créatifs** — Avant/Après · PAS · Social Proof · Urgence
3. **Table campagnes** — Colonnes : Campagne | Dépense | ROAS | CPL | CTR | Performance 7j (sparkline)
4. **"Pubs concurrentes détectées"** — 3 cards avec hook citation + freq + durée + bouton "↻ Remixer"

#### `/marketing-os/insights` — `05_Simplified_Pages_*.html` (artboard "Insights")
1. **Period selector** — 7j / 30j / 90j / 12 mois (segmented control)
2. **4 KPIs headline** — Revenu attribué, Pipeline, CPL, Économies IA
3. **2-col grid** :
   - Attribution canaux (stacked bar + table 5 lignes)
   - Performance agent IA (Décisions, Contenus, Budget économisé, Temps gagné + ROI)
4. **Top contenus** — Table 5 lignes triée par revenu attribué

---

### Pages CSO

#### `/sales-os` (Dashboard) — `03_CSO_Dashboard_*.html`
**LE killer feature** : le tableau de chasse de hot leads avec **Magic DM proposé en preview**.

1. **Hero "Sales Brief"** — "Votre chasseur a trouvé 12 leads HOT cette nuit" + CTA orange "Actionner les 12 HOT →" + funnel pipeline visualisé en pyramide (6 stages)
2. **4 KPIs** — Leads HOT (rouge), Pipeline ouvert, Taux de réponse 7j, Deals gagnés MTD
3. **Hot Leads board** (2/3) — 4 cards lead avec : avatar, score 0-100, AI insight, **Magic DM citation dans une dashed box** + bouton "✦ Envoyer le DM"
4. **Right col** : Inbox réponses (5 messages avec intent : INTÉRESSÉE/OBJECTION/REFUS POLI/PAS MAINTENANT) · Sales squad (Hunter, Scorer, Outreach, Replier, Closer, Cleaner) · Signal feed (recrutements, levées, fatigue séquence)
5. **Quick actions** — Hunt / Séquence / Magic DM / Analyser

#### `/sales-os/leads` (Pipeline) — artboard "Leads"
- Tabs : Pipeline / Liste (164) / Agent IA (3)
- Chips : HOT (8) · WARM (32) · COLD (124) · Tous canaux
- **Kanban 6 colonnes** : Nouveau / Étudié / Contacté / A répondu / Rendez-vous / Gagné — chaque card avec avatar, nom, co, score color-coded, source en pied
- **Bottom strip "Agent IA propose 3 actions"** — bouton "Lancer relance auto" + "Voir les 3"

#### `/sales-os/hunt` (Find leads) — artboard "Hunt"
1. **5 modes en cards** : 📡 Offres d'emploi (15 cr) · 📍 Locaux Maps (10 cr) · ✦ Nouvelles entreprises (5 cr) · ♡ Engagement social (8 cr) · 🤝 Partenaires (8 cr)
2. **Input principal** + bouton "Lancer le scan →"
3. **Liste de résultats** — 6 leads avec : avatar / nom + city + size / signal détecté / reason AI / score + temp pill (HOT/WARM) / boutons Voir + Importer
4. CTA top-right : "Importer tout (6)"

#### `/sales-os/outreach` (Messages) — artboard "Outreach"
- Tabs : **Boîte de réponses** (5 unread) · **Mes séquences** (4)
- **Inbox view** : 2-col layout — list à gauche / conversation à droite
  - Liste : 5 conversations avec intent pill (color-coded)
  - Détail : timeline messages + **2 réponses IA suggérées** (Closing direct / Nurturing) en card emerald + composer
- **Séquences view** : Liste de séquences avec channels (Email + LinkedIn + SMS), leads count, taux de réponse, status pill (Active/Pause/Draft)

---

## 7. Comportements & interactions

### Sidebar
- L'item actif est synchronisé avec `usePathname()` de Next.js
- Le bouton "Passer en [autre] OS" navigue vers l'autre OS
- Le badge sur "Hunt" / "Outreach" est dynamique (count des nouveaux hot leads / réponses non lues)

### Tabs
- État local avec `useState` (pas de URL params nécessaires pour le MVP)
- Animation smooth sur changement (déjà géré par shadcn `<Tabs>`)

### Hot Lead cards (CSO Dashboard)
- Le bouton "✦ Envoyer le DM" déclenche une server action qui :
  1. Génère le message via Claude Sonnet (déjà en place dans `src/actions/cso-sales.ts`)
  2. Ouvre le messenger LinkedIn dans un nouvel onglet
  3. Update le statut du prospect en base
- Le bouton "↺ Répondre maintenant" (pour les leads avec `reply: true`) navigue vers `/sales-os/outreach` avec le prospect pré-sélectionné

### Sparklines
- Données mock dans les prototypes — à brancher sur les vrais KPIs (Server Components avec query Prisma)
- Garder le rendu SVG inline pour la perf (pas de lib chart)

### Magic DM
- Le hook proposé est généré côté serveur via `getMagicDmForProspect(prospectId)` (à créer dans `src/actions/cso-sales.ts`)
- Cache 1h avec `unstable_cache` Next.js

### Decision cards (CMO Dashboard)
- Approuver / Modifier / Rejeter sont des server actions
- "Approuver" exécute immédiatement l'action via Inngest queue
- "Modifier" ouvre un drawer (sheet) shadcn avec le payload de l'action en JSON éditable

---

## 8. État (state management)

### Côté serveur (Server Components + Server Actions)
- `getDashboardData(userId)` — fetch KPIs, décisions du jour, autopilot status (déjà partiellement dans `src/app/(app)/(cmo-workspace)/marketing-os/page.tsx`)
- `getCsoDashboardData(userId)` — fetch hot leads (score >80, non contactés), pipeline funnel counts, replies inbox (déjà partiellement dans `src/actions/cso-sales.ts → getScoredProspectsForDashboard`)
- `getStudioStats()`, `getHuntResults(mode, query)`, etc.

### Côté client (Client Components avec `useState`)
- `selectedTab` pour les pages avec onglets
- `selectedLead` pour le panel de détail dans Leads
- `selectedConversation` pour Outreach inbox
- `selectedMode` pour Hunt / Spy mode pickers

### Realtime (signal feed)
- WebSocket ou Server-Sent Events pour les signaux live (concurrents, mentions, etc.)
- Fallback : polling 30s

---

## 9. Données mock à remplacer

Toutes les données dans les prototypes sont **mockées en haut de chaque fichier JSX** (constantes `KPIS`, `DECISIONS`, `HOT_LEADS`, `AGENTS`, `SIGNALS`, `REPLIES`, `CHANNELS`, `FUNNEL`, etc.). Ces structures sont des **suggestions de shape** — à câbler avec les vraies queries Prisma de votre codebase.

Modèles Prisma déjà présents qui correspondent :
- `KPIS` → `AgentDecision`, `Post`, `Prospect` (count + sum)
- `DECISIONS` → `AgentDecision` (where status=PENDING)
- `HOT_LEADS` → `Prospect` (where score >= 80, status=NEW)
- `REPLIES` → `Conversation` / `Message` (where intent != null)
- `AGENTS` → état des jobs Inngest actifs
- `SIGNALS` → `Notification` ou nouvelle table `MarketSignal`
- `FUNNEL` → `Prospect` groupBy(status)

---

## 10. Assets / icônes

**Aucun asset externe** — toutes les "icônes" sont des caractères unicode mono (✶ ⌖ ◎ ⚡ ↻ ✉ etc.) rendues dans `font-mono`. Si vous préférez de vraies icônes : utilisez `lucide-react` (déjà installé). Voici les équivalences suggérées :

| Unicode | Lucide |
|---|---|
| ✶ ✦ | `Sparkles` |
| ⌖ | `Target` |
| ⌕ | `Search` |
| ◎ | `CircleDot` |
| ⚡ | `Zap` |
| ↻ | `RotateCw` |
| ✉ | `Mail` |
| ↗ | `TrendingUp` |
| ↬ | `Link2` |
| ▤ | `FileText` |
| ▢ | `Image` |
| ▦ | `Calendar` |
| ◐ | `Eye` |
| ⛭ | `Settings` |

---

## 11. Fichiers source

```
design_handoff_skalle/
├── README.md                              ← ce fichier
├── 01_CMO_Dashboard_dark.html             ← dashboard CMO thème sombre
├── 02_CMO_Dashboard_light.html            ← dashboard CMO thème clair (RECOMMANDÉ)
├── 03_CSO_Dashboard_dark.html             ← dashboard CSO thème sombre
├── 04_CSO_Dashboard_light.html            ← dashboard CSO thème clair (RECOMMANDÉ)
├── 05_Simplified_Pages_dark.html          ← canvas avec les 8 pages simplifiées (sombre)
├── 06_Simplified_Pages_light.html         ← canvas avec les 8 pages simplifiées (clair) (RECOMMANDÉ)
└── src/                                   ← code source des composants React/JSX
    ├── dashboard.jsx                      ← composants CMO Dashboard (dark)
    ├── dashboard-light.jsx                ← composants CMO Dashboard (light)
    ├── cso-dashboard.jsx                  ← composants CSO Dashboard (dark)
    ├── cso-dashboard-light.jsx            ← composants CSO Dashboard (light)
    ├── simplified-shared.jsx              ← Sidebar / TopBar / primitives partagées (dark)
    ├── simplified-shared-light.jsx        ← idem (light)
    ├── simplified-pages.jsx               ← Architecture + Studio + Hunt (dark)
    ├── simplified-pages-light.jsx         ← idem (light)
    ├── simplified-pages-2.jsx             ← Leads + Outreach + Spy (dark)
    ├── simplified-pages-2-light.jsx       ← idem (light)
    ├── simplified-pages-3.jsx             ← Ads + Insights (dark)
    ├── simplified-pages-3-light.jsx       ← idem (light)
    ├── simplified-app.jsx                 ← entry point canvas (dark)
    └── simplified-app-light.jsx           ← idem (light)
```

**Recommandation** : implémenter le **thème clair** en premier. Le client a explicitement validé ce choix.

---

## 12. Ordre d'implémentation suggéré

### Sprint 1 — Foundation (1-2 semaines)
1. Mettre à jour `globals.css` avec les nouveaux design tokens (cf. section 5)
2. Créer la nouvelle `AppSidebar` (CMO + CSO) — remplacer `src/components/modules/sidebar.tsx` et `sales-sidebar.tsx`
3. Créer la `AppTopBar` partagée
4. Implémenter les primitives `KpiCard`, `Sparkline`, `Tab`, `Chip`, `Avatar` dans `src/components/ui/`

### Sprint 2 — Dashboards (2 semaines)
5. Refonte `/marketing-os/page.tsx` avec le nouveau Hero + KPIs + Décisions + Performance Chart + Right column
6. Refonte `/sales-os/page.tsx` avec le Hero Sales Brief + Hot Leads board + Inbox + Sales squad

### Sprint 3 — Pages fusionnées (3-4 semaines)
7. Créer `/marketing-os/studio` (fusion SEO Factory + Content Factory + Calendrier + Images)
8. Créer `/marketing-os/spy` (fusion Discovery + Ad Intelligence + Keywords + Brand Watch)
9. Créer `/sales-os/leads` (fusion CRM Kanban + Prospection + Lead Scoring)
10. Créer `/sales-os/hunt` (fusion des 5 radars)
11. Créer `/sales-os/outreach` (fusion Séquences + Reply Assistant)
12. Créer `/marketing-os/ads` (fusion Superscale Ads + Campagnes)
13. Créer `/marketing-os/insights` et `/sales-os/insights`

### Sprint 4 — Cleanup
14. Supprimer / archiver les anciennes routes (`/marketing-os/seo-factory`, `/sales-os/dashboard` (Lead Scoring), `/sales-os/prospection`, etc.)
15. Mettre en place des redirects (`next.config.ts`) depuis les anciennes routes vers les nouvelles
16. Migration des bookmarks utilisateur (si applicable)

---

## 13. Notes finales

- **Branding** : si vous avez un système de marque déjà établi (logo, illustrations), substituez le placeholder `S` (badge Skalle) par votre vrai logo.
- **Tweaks panel** : les prototypes utilisent un panel `<TweaksPanel>` pour permettre de switcher l'accent color en live (emerald/violet/amber). C'est un outil de design — **ne pas intégrer en production** sauf si vous voulez exposer un theming utilisateur.
- **Performance** : les sparklines et le funnel pipeline sont en SVG inline (pas de lib externe). Pour les charts plus complexes (performance 30j), si vous voulez du tooltip / zoom, utilisez `recharts` (déjà mentionné dans la roadmap).
- **Accessibilité** : tous les contrastes texte/bg respectent WCAG AA en light theme. Vérifiez les states de focus (boutons / inputs) — le prototype mock les hovers mais pas explicitement les focus visibles.
- **Mobile** : les designs sont **desktop-first**. Le client doit confirmer s'il faut une version mobile/responsive en priorité (probable mais à valider).

---

## 14. Questions ouvertes pour le client

À clarifier avant l'implémentation :
1. Faut-il garder une compatibilité ascendante avec les anciennes URLs (`/marketing-os/seo-factory` → `/marketing-os/studio?tab=articles`) via des redirects ?
2. Le panel de Tweaks (changement d'accent color) doit-il être exposé aux utilisateurs ou strictement un outil de design ?
3. Quel niveau de personnalisation utilisateur pour le Hot Leads board (filtres custom, tri par revenu estimé, etc.) ?
4. Le bouton "Magic DM ×12" doit-il vraiment envoyer 12 DMs en batch ou ouvrir une preview/validation à chaque fois ?
5. Les signaux du feed (concurrents, levées, fatigue séquence) — quelles sources doivent-elles être branchées en priorité ?

---

*Bundle créé en mai 2026. Pour toute question sur l'intention design, référez-vous aux prototypes HTML qui sont la source de vérité visuelle.*
