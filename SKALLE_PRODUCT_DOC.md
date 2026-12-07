# Skalle — Documentation Produit Complète

> Dernière mise à jour : mai 2026

---

## Qu'est-ce que Skalle ?

Skalle est un **OS commercial et marketing AI-first** conçu pour les équipes qui veulent accélérer leur croissance sans multiplier les outils. La plateforme fusionne un outil CMO (Chief Marketing Officer) et un outil CSO (Chief Sales Officer) dans une seule interface, alimentée par des agents IA autonomes.

L'idée centrale : l'IA observe, décide et agit — l'utilisateur approuve, affine ou délègue entièrement.

---

## Architecture générale

```
Skalle
├── Marketing OS (CMO)       → SEO, content, social, ads, analytics
└── Sales OS (CSO)           → prospection, CRM, séquences, radars, signals
         ↕
    Agent Brain              → cerveau central, boucle d'apprentissage quotidienne
         ↕
    Agents IA spécialisés    → SEO · Discovery · Social · Prospection
         ↕
    Intégrations             → Meta, Google Search Console, LinkedIn, Stripe, Webhooks
```

**Stack technique** : Next.js 16 (App Router) · TypeScript · PostgreSQL/Supabase · Prisma · NextAuth v5 · LangGraph · Claude (Anthropic) · GPT-4o (OpenAI) · Inngest (jobs asynchrones) · Upstash Redis

---

## Système de crédits & plans

Toutes les opérations IA consomment des **crédits**. Le solde s'affiche en temps réel dans chaque workspace.

| Plan | Prix | Crédits/mois | Workspaces | Prospects | Agent Brain | Autopilot | API |
|------|------|-------------|-----------|-----------|-------------|-----------|-----|
| Free | 0 € | 100 | 1 | 50 | ✗ | ✗ | ✗ |
| Business | 39 €/mois | 600 | 1 | 200 | ✗ | ✗ | ✗ |
| Agency | 89 €/mois | 2 000 | 3 | 1 000 | ✓ | ✓ | ✗ |
| Scale | 249 €/mois | 6 000 | 10 | 5 000 | ✓ | ✓ | ✓ |

**Top-up** : 500 crédits pour 19 € à la demande, sans changer de plan.

Exemples de coûts :
- Article SEO court : 5 crédits
- Article SEO long : 12 crédits
- Cycle Agent Brain complet : 20 crédits
- Campagne Superscale Ads (end-to-end) : 50 crédits
- Analyse prospect + stratégie CSO : 10 crédits

---

## Module 1 — Marketing OS (CMO)

### 1.1 Command Center (Dashboard CMO)

**Ce que c'est** : la vue de contrôle principale du CMO. Elle affiche en temps réel :
- Les décisions de l'Agent Brain pour aujourd'hui (avec leur statut : en attente, approuvé, exécuté, rejeté)
- Les KPIs des 30 derniers jours : total de décisions, taux d'exécution, posts créés par l'IA
- Le graphique de production de contenu jour par jour
- L'état de l'autopilot (actif/inactif)
- Les alertes si le taux d'échec des décisions dépasse 50 %

**Use cases** :
- Démarrer la journée avec une vue claire de ce que l'IA propose de faire
- Approuver ou rejeter les décisions de l'agent en un clic
- Monitorer la cadence de production de contenu sur le mois

---

### 1.2 SEO Factory

**Ce que c'est** : un atelier de production d'articles SEO, de l'audit à la génération en masse.

**Fonctionnalités** :
- **Audit SEO** (basique ou avancé) : analyse technique + on-page + IA sur n'importe quel domaine (2–4 crédits)
- **Génération d'article unique** : saisie d'un mot-clé → l'IA génère un article long format optimisé, avec plan et preview avant validation (8 crédits)
- **Génération en masse (bulk)** : importer une liste de mots-clés via CSV → lancement en série avec suivi de progression
- **Bibliothèque d'articles** : liste filtrée par statut (brouillon, publié, programmé), recherche plein texte, pagination
- **Statistiques** : nombre d'articles produits, taux de publication, répartition par longueur

**Use cases** :
- Agence SEO qui veut produire 50 articles/mois pour un client
- Fondateur solo qui veut une présence organique sans écrire lui-même
- Régénération automatique d'articles dont la position Google chute (déclenché par l'Agent Brain via `SEO_REGENERATE`)

---

### 1.3 Keyword Analyzer

**Ce que c'est** : un outil type SEMrush intégré, alimenté par Serper.

**Fonctionnalités** :
- Analyse d'un mot-clé : volume estimé, difficulté, CPC, intention de recherche
- Suggestions de mots-clés connexes, long tail, People Also Ask
- Analyse concurrentielle : qui se positionne sur ce mot-clé
- Comparaison de plusieurs mots-clés côte à côte
- Identification d'opportunités (faible difficulté + bon potentiel)

**Use cases** :
- Choisir les bons mots-clés avant de lancer une campagne de contenu
- Identifier des niches peu concurrentielles
- Briefer un rédacteur ou la SEO Factory

---

### 1.4 Stratégie SEO

**Ce que c'est** : une vue stratégique long terme — clusters de mots-clés, siloing, planning éditorial.

**Fonctionnalités** :
- Création de clusters thématiques (pillar page + articles satellites)
- Visualisation de la couverture sémantique
- Planning mensuel des articles à produire

---

### 1.5 Discovery (Veille Concurrentielle)

**Ce que c'est** : un radar de surveillance de la concurrence multi-dimensionnel.

**Onglets** :
1. **Concurrent principal** : entrer un domaine → l'IA analyse les top pages, les mots-clés, les opportunités de contenu-gap (4 crédits)
2. **Ad Intelligence** : analyser les publicités actives d'un concurrent (créatifs, hooks dominants, frameworks copywriting, durée moyenne d'activité) — inclut vision IA sur les visuels (20 crédits analyse)
3. **YouTube Niche Radar** : identifier les créateurs de contenu d'une niche, leurs sujets récurrents, les gaps à exploiter

**Alertes concurrentielles** : si l'Agent Brain détecte un nouveau contenu concurrent sur un sujet stratégique, il crée une décision `COMPETITOR_REACT` — une suggestion de réponse éditoriale.

**Use cases** :
- Reverse-engineer la stratégie SEO d'un concurrent direct
- Identifier les angles publicitaires qui performent dans sa niche
- Rester informé sans faire de veille manuelle

---

### 1.6 Social Factory (Content Factory)

**Ce que c'est** : un atelier de création de contenu social, de la stratégie de marque aux posts publiés.

**Pipeline en 4 étapes** :
1. **Stratégie** : renseigner l'URL du site, la cible, les valeurs de marque → l'IA extrait un persona marketing et une brand voice (5 crédits)
2. **Génération de concepts** : 30 concepts de posts générés selon la stratégie, adaptés aux formats LinkedIn/Instagram/Facebook (15 crédits)
3. **Production par concept** : chaque concept est décliné en texte optimisé par format (2 crédits/post)
4. **Carrousel Editor** : créer des carrousels visuels slide par slide
5. **Calendrier éditorial** : visualiser et organiser tous les posts sur un calendrier mensuel

**Onglets additionnels** :
- **Repurposing** : transformer un article SEO existant en threads, posts LinkedIn, scripts vidéo
- **Campagne sociale** : créer une campagne thématique multi-posts autour d'un événement ou lancement

**Use cases** :
- Gérant d'une PME qui veut maintenir une présence LinkedIn active sans y passer du temps
- Community manager qui veut industrialiser la production de contenu pour plusieurs clients

---

### 1.7 Social Hub (Calendrier + Publication)

**Ce que c'est** : le gestionnaire de posts sociaux — vue calendrier, publication planifiée, analytics.

**Fonctionnalités** :
- Calendrier mensuel drag & drop
- Publication directe sur Facebook/Instagram via l'API Meta
- Statuts : brouillon → programmé → publié
- Analytics 30 jours (reach, engagement, meilleurs jours/heures)

---

### 1.8 Social Veille

**Ce que c'est** : un outil de monitoring des tendances sur les réseaux sociaux — hashtags, sujets viraux, contenus concurrents.

---

### 1.9 Social Prospector (CMO)

**Ce que c'est** : importer les membres d'un groupe Facebook ou les abonnés d'un compte Instagram via l'extension Chrome → enrichir leur profil → générer des DMs personnalisés.

**Use cases** :
- Extraire les membres d'un groupe Facebook pertinent pour sa niche
- Initier une conversation personnalisée à l'échelle

---

### 1.10 Superscale Ads Agent

**Ce que c'est** : un agent end-to-end qui crée une campagne publicitaire complète.

**Pipeline** :
1. Renseigner une niche/produit et une URL de marque
2. L'agent analyse les publicités concurrentes actives (Ad Intelligence)
3. Génère 3 variantes d'annonces avec des angles différents (frameworks : AIDA, PAS, avant/après…)
4. Pour chaque variante : headline, primary text, image prompt
5. Génère les visuels en 3 formats : carré (1:1), story (9:16), paysage (16:9)
6. Export direct vers Meta Ads Manager

**Coût** : 50 crédits pour le pipeline complet.

**Use cases** :
- Lancer une campagne Meta en moins d'une heure sans designer ni copywriter
- Tester plusieurs angles créatifs simultanément

---

### 1.11 Générateur d'Images

**Ce que c'est** : un studio de création d'images IA intégré.

**Fonctionnalités** :
- Génération libre sur prompt (3 crédits)
- Mode SEO : image HD 16:9 optimisée pour illustrer un article de blog (5 crédits)
- Historique des images générées

---

### 1.12 Prospection Marketing (CMO)

**Ce que c'est** : le module d'outreach marketing — générer des listes de prospects et des messages pour des campagnes inbound.

---

### 1.13 Campagne (CMS)

**Ce que c'est** : gestionnaire de campagnes multi-canal avec wizard de création guidé.

---

### 1.14 Autopilot

**Ce que c'est** : le tableau de bord de configuration et de monitoring de l'Agent Brain en mode entièrement automatique (Agency/Scale uniquement).

**Fonctionnalités** :
- **Activer/désactiver** l'autopilot d'un interrupteur
- **Configuration** : définir les types d'actions autorisées (SEO, social, prospection, ads), la fréquence, les limites de dépense journalière
- **Logs en temps réel** : historique de chaque cycle, décision prise, résultat
- **Feedback loop** : noter chaque décision exécutée (👍/👎) — le cerveau apprend et s'adapte
- **Métriques** : taux d'approbation par type d'action sur 30 jours

**Use cases** :
- CMO qui veut déléguer entièrement la production de contenu SEO quotidienne
- Agence qui gère 3 workspaces clients sans intervention humaine quotidienne

---

### 1.15 Agents IA (Playground)

**Ce que c'est** : l'interface pour lancer les 4 agents IA spécialisés manuellement, en mode streaming (réponse token par token).

**Les 4 agents** :

| Agent | Modèle | Spécialité |
|-------|--------|-----------|
| SEO Agent | GPT-4o-mini | Génération d'articles optimisés, stratégie de contenu |
| Discovery Agent | GPT-4o-mini | Analyse de concurrents, veille, keyword gap |
| Social Agent | Claude Haiku 4.5 | Posts sociaux, engagement, brand voice |
| Prospection Agent | Claude Sonnet 4.6 | Messages de prospection, enrichissement |

Chaque agent est basé sur LangGraph (ReAct loop) — il raisonne, sélectionne ses outils (web_search, scrape, seo_analyzer, linkedin_profile, image_gen…) et itère jusqu'au résultat.

---

### 1.16 Intégrations (CMO)

- **Meta (Facebook/Instagram)** : connexion OAuth → publication automatique, réception webhooks
- **Google Search Console** : sync des positions, pages top et pages en déclin (utilisé par l'Agent Brain)
- **Webhooks entrants** : recevoir des leads depuis Typeform, Zapier, Make
- **API Keys** : générer des clés pour l'API publique (plan Scale)

---

### 1.17 Analytics (CMO)

Vue consolidée des performances sur 30 jours : posts publiés, articles SEO générés, décisions d'agent, crédits consommés.

---

## Module 2 — Sales OS (CSO)

### 2.1 Dashboard Lead Scoring

**Ce que c'est** : la vue centrale du CSO — le "tableau de chasse". Affiche tous les prospects triés par score IA.

**Fonctionnalités** :
- **Score de 0 à 100** par prospect, calculé par l'IA sur la base des interactions, du profil et des signaux
- **Température** : HOT (score >80) · WARM (score 40–80) · COLD (score <40)
- **Filtres** : High Score ≥40, plateforme (LinkedIn/Instagram/Facebook)
- **AI Insight** : résumé IA du prospect + accroche suggérée
- **Magic DM** : générer en un clic un message d'approche ultra-personnalisé + lien direct vers la messagerie de la plateforme

**Use cases** :
- Commercial qui démarre sa journée en priorisant ses contacts
- Identifier les leads qui viennent de montrer un signal d'intérêt

---

### 2.2 CRM Pipeline (Kanban)

**Ce que c'est** : un kanban complet de gestion des prospects, avec drag & drop.

**Colonnes (pipeline)** :
```
NEW → RESEARCHED → MESSAGES_GENERATED → CONTACTED → RESPONDED → MEETING_BOOKED → CONVERTED
```
+ colonnes latérales : REJECTED · UNSUBSCRIBED

**Fonctionnalités** :
- Glisser une carte d'une colonne à l'autre pour mettre à jour le statut
- **Panneau de détail** : voir le profil complet, les interactions passées, les notes, l'historique des messages
- **Filtres par source** : LinkedIn, Instagram, Facebook, Signals Radar, Local Radar, Newborn Radar
- **Relance intelligente** : liste des prospects à relancer (pas d'interaction depuis X jours)

**Use cases** :
- Gérer un pipeline de 200 prospects sans outil externe (HubSpot / Pipedrive)
- Visualiser où se bloquent les conversions dans le funnel

---

### 2.3 Prospection (Import & Enrichissement)

**Ce que c'est** : le module d'import et d'enrichissement de prospects.

**Sources d'import** :
- Manuel (formulaire)
- CSV (import en masse)
- Via extension Chrome (groupes Facebook)
- Via les Radars (Signals, Local, Newborn)
- Via l'API publique entrante (Typeform, Zapier…)

**Enrichissement** :
- Analyse du profil LinkedIn (scraping 2 stratégies + fallback Serper)
- Résumé IA du prospect (pain points probables, industrie, rôle)
- Score initial calculé à l'import

---

### 2.4 Séquences Multi-canal

**Ce que c'est** : un constructeur de séquences d'outreach automatisées.

**Canaux supportés** : Email · LinkedIn · Téléphone · SMS

**Fonctionnalités** :
- **Sequence Builder** : créer une séquence avec N étapes, chaque étape ayant un canal, un délai (en jours), un objet et un message
- **Statut par étape** : PENDING → SENT → DELIVERED → OPENED → CLICKED → REPLIED
- **Lancement en masse** : depuis n'importe quel Radar ou liste, lancer un wizard qui associe les leads à une séquence
- **Suivi** : voir où en est chaque prospect dans sa séquence

**Use cases** :
- Relancer automatiquement par email 3 jours après un premier LinkedIn message sans réponse
- Lancer une séquence de 5 touches sur les leads du Signals Radar en un clic

---

### 2.5 Signals Radar (Intent Search)

**Ce que c'est** : un radar d'intention d'achat basé sur les offres d'emploi des entreprises.

**Logique** : une entreprise qui recrute un profil spécifique (ex : "Growth Hacker", "Directeur Commercial") signale un besoin business précis — c'est un signal d'intérêt fort.

**Fonctionnement** :
1. Saisir un mot-clé (ex : "directeur marketing") + une localisation
2. Le scanner interroge les job boards (Indeed, etc.) + une analyse IA
3. Retourne les entreprises qui recrutent ce profil, avec : nom, taille estimée, localisation, analyse IA du signal et accroche suggérée
4. Import direct en CRM ou en séquence (bulk ou individuel)

**20 types de signaux d'intention** : recrutement, expansion, levée de fonds, appel d'offres, lancement produit, nouveau bureau, fusion-acquisition, etc.

**Coût** : 15 crédits par scan.

**Use cases** :
- Commercial B2B qui veut cibler les boîtes en phase de croissance
- Identifier les entreprises qui ont besoin d'un service précis avant qu'elles cherchent activement un prestataire

---

### 2.6 Local Radar (Chalutier Maps)

**Ce que c'est** : un scraper de leads locaux basé sur Google Maps — jusqu'à 100 leads par scan.

**Fonctionnement** :
1. Saisir une catégorie d'entreprise + une ville
2. Le radar scrape Google Maps
3. Chaque lead est qualifié par un **Filtre à Douleur** :
   - `NO_WEBSITE` : pas de site web → cible facile pour une agence web
   - `BAD_REPUTATION` : note Google < 4 → besoin de reputation management
   - `LOW_VISIBILITY` : peu d'avis → besoin de SEO local
4. Accroche IA générée par profil de douleur
5. Import CRM ou lancement séquence

**Coût** : 10 crédits par scan.

**Use cases** :
- Agence web locale qui prospecte les restaurants/commerces sans site
- Consultant en réputation qui cherche les entreprises avec de mauvaises notes Google

---

### 2.7 Newborn Radar (Entreprises Naissantes)

**Ce que c'est** : un moteur d'acquisition qui scanne le registre INSEE pour trouver les entreprises récemment créées.

**Fonctionnement** :
1. Sélectionner un secteur d'activité + une région
2. Le radar interroge les données INSEE
3. Filtrage : exclusion des SCI, sociétés civiles, associations
4. Analyse des dirigeants (nom, rôle probable)
5. Enrichissement Dropcontact : email professionnel + statut de délivrabilité
6. Accroche IA personnalisée par profil

**Statuts email** : ✅ Validé · ❓ Risqué · ✗ Invalide

**Coût** : 5 crédits scan + 2 crédits par enrichissement email.

**Use cases** :
- Expert-comptable ou avocat qui veut contacter les nouvelles entreprises dans sa zone
- Fournisseur B2B qui cible les boîtes en phase de démarrage (avant qu'elles aient des contrats)

---

### 2.8 Social Prospector (CSO)

**Ce que c'est** : le radar d'engagement social — importer les personnes qui ont interagi avec un contenu (likes, commentaires) et les transformer en prospects.

**Fonctionnement** :
1. Configurer les comptes à surveiller (Instagram, LinkedIn, Facebook)
2. Le système importe les interactions récentes
3. Chaque personne devient un prospect avec un score initial
4. Magic DM disponible depuis le Lead Scoring Dashboard

---

### 2.9 Reply Assistant

**Ce que c'est** : un assistant de réponse IA pour les messages entrants — email et LinkedIn.

**Fonctionnalités** :
- Vue unifiée des réponses (email inbox + LinkedIn DMs)
- Pour chaque réponse : contexte du prospect, message envoyé précédemment visible
- Génération IA de la réponse de suivi, avec analyse d'intention (intéressé, objection, pas maintenant…)
- Options A/B : 2 variantes de réponse proposées — closing agressif vs nurturing doux
- Lien direct vers la messagerie LinkedIn pour envoyer en un clic

**Use cases** :
- Commercial qui reçoit 20 réponses/jour et veut répondre en 2 minutes chacune
- Ne jamais laisser une réponse sans suivi adapté

---

### 2.10 Partnership Hub

**Ce que c'est** : un radar de partenariats commerciaux — trouver des influenceurs et des blogs pour des collaborations.

**Deux modes** :

**Mode Social Radar** :
- Chercher des influenceurs par niche sur Instagram, TikTok, YouTube, LinkedIn
- Données : followers, taux d'engagement, bio, URL
- Génération automatique d'un DM de partenariat personnalisé par profil

**Mode SEO Radar** :
- Chercher des blogs/médias qui se positionnent sur des sujets liés à sa niche (via SERP Google)
- Données : DA estimé, sujets couverts, contact
- Génération automatique d'un email de partenariat/guest post

**Coûts** : 8 crédits (social) · 6 crédits (SEO).

---

### 2.11 Analytics CSO (A/B Tests)

**Ce que c'est** : analytics des performances de prospection — taux de réponse par message, par canal, par segment.

**Onglet A/B Tests** : comparaison de variantes de messages sur les mêmes profils de prospects.

---

### 2.12 CSO Agent (Pipeline Manager)

**Ce que c'est** : l'agent IA du CSO — il observe le pipeline, propose des actions de suivi, et peut les exécuter en mode semi-auto.

**Mode semi-auto** :
- Observe → propose → l'utilisateur approuve → exécute
- Actions : envoyer une relance, qualifier un prospect, archiver les inactifs

---

### 2.13 Paramètres CSO

Configuration du workspace commercial : nom de l'entreprise, secteur, ICP (Ideal Customer Profile), ton des messages par canal.

---

## Module 3 — Agent Brain (Cerveau Central)

Le composant le plus différenciant de Skalle — un cerveau autonome qui tourne chaque jour.

### Comment ça fonctionne

**Boucle quotidienne (déclenchée à 7h via Inngest)** :

```
Observation → Analyse → Planification → Stockage → Exécution (si autopilot) → Apprentissage
```

**1. Observation**
L'agent collecte :
- Les données Google Search Console (top pages, pages en déclin)
- Les dernières décisions et leur résultat
- Les tendances du marché (Serper)
- Le feedback de l'utilisateur (👍/👎 des 14 derniers jours)
- La brand voice du workspace

**2. Analyse**
Le LLM (Claude Sonnet 4.6) analyse l'ensemble de ces données et produit un diagnostic : quels axes marketing sont sous-performants, quelles opportunités ne sont pas exploitées.

**3. Planification (1 à 5 décisions)**
L'agent génère des décisions structurées avec :
- `actionType` : SEO_ARTICLE · SOCIAL_POST · AD_REMIX · PROSPECT_DM · DISCOVERY_SCAN · SEO_REGENERATE · COMPETITOR_REACT
- `reasoning` : pourquoi cette action
- `priority` (1–5)
- `impact` estimé
- `actionData` : paramètres de l'action (mot-clé, sujet, prospect ID…)

**4. Déduplication**
Avant de stocker, le cerveau vérifie si une action similaire existe déjà en attente :
- Articles SEO sur le même mot-clé (30 jours)
- Posts sociaux identiques (7 jours)
- DMs vers le même prospect (7 jours)

**5. Stockage**
Les décisions sont persistées en base avec statut `PENDING` — visibles dans le Command Center.

**6. Exécution**
- **Mode manuel** : l'utilisateur approuve/rejette depuis le dashboard
- **Autopilot activé** : exécution automatique selon les types autorisés dans la config

**7. Apprentissage adaptatif**
Si ≥5 décisions ont été exécutées depuis le dernier cycle d'apprentissage, `learnFromPerformance()` est déclenchée en arrière-plan :
- Analyse les patterns de succès/échec
- Ajuste les futurs prompts de planification
- Met à jour les métriques dans le workspace

### Budget Guard
Avant tout appel LLM, le cerveau vérifie les limites quotidiennes via Upstash Redis :
- FREE : 0,50 $/jour · BUSINESS : 2 $/jour · AGENCY : 5 $/jour · SCALE : 20 $/jour

---

## Onboarding

**Flow d'entrée** :
1. Inscription (email/password, Google, GitHub, Facebook)
2. Questionnaire d'onboarding : secteur, taille de l'entreprise, objectif principal (SEO, social, prospection)
3. Création du workspace + extraction de brand voice depuis l'URL du site
4. Redirection vers le Command Center CMO ou le Dashboard CSO selon le profil

---

## Extension Chrome

- Installable depuis `chrome-extension/`
- Permet d'importer les membres d'un groupe Facebook directement vers le workspace
- Utilise un Bearer token (`ExtensionToken` table) pour l'authentification sécurisée

---

## API Publique (Plan Scale)

**Base URL** : `/api/v1/`

**Endpoints** :
- `POST /api/v1/leads` — créer un lead depuis n'importe quelle source externe (Typeform, Zapier, Make) — 1 crédit
- `POST /api/v1/seo/generate` — déclencher la génération d'un article SEO de façon headless/asynchrone — 20 crédits

**Authentification** : API Key dans le header `Authorization: Bearer <key>`

**CORS** : les routes `/api/v1/*` exposent `Access-Control-Allow-Origin: *` pour faciliter l'intégration.

---

## God Mode (Admin)

Interface d'administration réservée aux super-admins (`/god-mode`) :
- Vue sur tous les utilisateurs et workspaces
- Gestion manuelle des crédits
- Monitoring global des agents

---

## Sécurité & Infrastructure

- **Rate limiting** : Upstash Redis avec fallback in-memory (protection des routes API)
- **XSS** : DOMPurify sur tout contenu dynamique
- **Webhooks Meta** : signature HMAC-SHA256 obligatoire + comparaison time-safe
- **Sessions** : JWT strategy (pas de sessions base de données)
- **Logger** : JSON structuré en production, human-readable en dev (Edge-compatible)

---

## Récapitulatif des use cases par profil

### Fondateur/Solo

> "Je veux du contenu SEO et social sans y passer 10h/semaine."

1. Activer l'Agent Brain en mode autopilot limité (SEO + social)
2. Le cerveau génère des articles et des posts chaque jour
3. Réviser et approuver en 15 minutes le matin depuis le Command Center

### Agence marketing (3 clients)

> "Je gère 3 clients avec les mêmes outils, sans copier-coller."

1. Créer 3 workspaces (plan Agency)
2. Configurer la brand voice de chaque client
3. Utiliser la Social Factory pour produire 30 concepts/mois par client
4. Monitorer les performances SEO de chaque client via Discovery

### Commercial B2B

> "Je veux un pipeline de 50 leads qualifiés et des messages personnalisés pour chacun."

1. Signals Radar : scanner les offres d'emploi dans sa niche → 15 leads qualifiés
2. Local Radar : chaluter Google Maps → 30 leads locaux avec pain points
3. Newborn Radar : nouvelles entreprises du secteur → 10 leads "frais"
4. CRM Kanban : tous importés, pipeline visible
5. Séquences : lancer une séquence email + LinkedIn à tous
6. Reply Assistant : répondre aux retours en 2 minutes avec l'IA

### Directeur Commercial

> "Je veux voir la qualité de mon pipeline et optimiser le taux de conversion."

1. Lead Scoring Dashboard : identifier les HOT leads prioritaires
2. Magic DM : générer une accroche personnalisée pour chacun
3. Analytics A/B : comparer les messages qui convertissent le mieux
4. CSO Agent : laisser l'IA proposer des relances sur les prospects inactifs

---

*Document généré depuis le code source de Skalle — mai 2026.*
