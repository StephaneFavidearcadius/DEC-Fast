# DEC Fast

**Mémoire de reprise et documentation du projet** pour une plateforme de démonstration de demande et de suivi de diplômes et attestations scolaires, inspirée du cahier des charges `DEC_Fast_brief.md`.

> **À lire en premier par tout agent IA ou développeur qui reprend ce projet.** Ce fichier est le point d'entrée unique. Il doit être mis à jour à la fin de chaque tâche ou session pour permettre une reprise immédiate sans perdre le contexte.

> **Avertissement** : DEC Fast est un projet indépendant de démonstration. Il n'est pas un service officiel de la DEC, de l'ANIP ou de l'État béninois. Toutes les données (identités, NPI, demandes, pièces, documents) sont fictives. Aucun SMS réel n'est envoyé, aucun paiement n'est effectué et aucun document officiel n'est délivré. Les PDF produits portent la mention `DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE`.

---

## 0. Reprise express

### État actuel

- **Dernière mise à jour du README** : 29 décembre 2026.
- **Dernier commit** : `12451b6` - `Ajout d'arrondis modérés, refonte du footer public façon Altura avec grand mot-symbole et suppression du trait vertical de l'aperçu de suivi`.
- **État du dépôt** : modifications non commitées de la passe du 28 décembre 2026 (formulaires en étapes, icônes Lucide, animation GSAP au défilement, FAQ avant le CTA du footer, suppression des tirets cadratins) et de la refonte du cadre des pages de connexion du 29 décembre 2026 (panneau latéral au dégradé du héros, cadre bordé et arrondi), ainsi que la mise à jour de ce README.
- **État fonctionnel** : MVP local-first complet et opérationnel en desktop, tablette et mobile. Aucun backend externe n'est branché.
- **État visuel** : refonte en thème clair unique terminée, alignée sur le standard produit v2.1 puis affinée (footer façon Altura avec grand mot-symbole en bas, arrondis modérés, aperçu du suivi redessiné avec barre de progression à 6 segments, FAQ sur la landing, formulaires longs en étapes, pages de connexion dans un cadre arrondi bordé avec panneau latéral au dégradé du héros). Toutes les vues publiques, d'authentification, citoyen et back-office utilisent les jetons CSS et classes `.dec-*` centralisés dans `src/app/globals.css`, les constantes de `src/components/layout/ui.tsx` et les composants de `src/components/controls/` fondés sur `@ui-sdk/react` beta.26. Arrondis modérés mais jamais trop aigus (`--panel-radius` 18px, `--card-radius` 14px, `--control-radius` 10px, `--hero-radius` 32px), landing à héros bleu plein arrondi en bas avec navbar bleue transparente en haut de page puis blanche au scroll, footer à grand mot-symbole « DEC Fast » décoratif et colonnes de liens, aperçu de suivi du héros sans trait vertical, cibles tactiles principales à 44px minimum. Toutes les icônes sont de vraies icônes `lucide-react`, les titres et blocs `data-reveal` apparaissent en douceur au défilement via GSAP (`RevealMotion`). Plus aucun élément HTML natif (bouton, textarea, select, input, radio, fichier, details/summary) n'est écrit directement dans les vues.
- **Validations de référence** : `npx tsc --noEmit` OK, `npm run test` OK (7 fichiers, 72 tests), `npm run lint` OK (0 erreur, avertissements préexistants seulement), `npm run build` OK (Next.js 16.5.3, 20 pages).

### Démarrage en 30 secondes

```bash
npm install
npm run dev
```

Application sur `http://localhost:3000`. Vérifier d'abord si un serveur tourne déjà sur le port 3000 avant d'en lancer un second.

### Accès de test

| Rôle | Identifiant | Code ou mot de passe |
|---|---|---|
| Citoyen | NPI `9900000000001` (Awa KOFFI) | OTP affiché à l'écran, par défaut `135790` |
| Citoyen | NPI `9900000000002` (Kossi ADJOVI) | OTP affiché à l'écran, par défaut `135790` |
| Agent administratif | `agent@decfast.demo` | `DecFast2026!` |
| Administrateur | `admin@decfast.demo` | `DecFast2026!` |

Pages utiles : `/` (accueil), `/documents` (catalogue), `/connexion` (citoyen), `/connexion/agent` (agent), `/citoyen` (espace citoyen), `/admin` (back-office), `/verification-document` (vérification publique).

Pour réinitialiser les données : supprimer `decfast-state-v2` du `localStorage`, ou utiliser « Réinitialiser les données » dans `/admin/parametres`.

### Reprendre une tâche interrompue

1. Lire les sections 0 (règles ci-dessous), 6 (design system), 10 (journal de reprise) et 11 (fichiers clés).
2. Lancer `git status` et `git log -3 --oneline` pour repérer d'éventuelles modifications non commitées.
3. Consulter la dernière entrée du **Journal de reprise** : elle indique ce qui a été fait, ce qui reste et les points de vigilance.
4. Lancer `npm run dev` puis vérifier la ou les routes concernées.
5. Après la tâche : mettre à jour ce README (section 10 et toute section impactée), relancer les validations et fournir un message de commit français d'une ligne. Ne jamais commiter ni pousser sans demande explicite du propriétaire.

### Règles impératives pour tout agent

1. **Lire `README.md` et `DEC_Fast_brief.md`** avant toute modification. En cas de doute entre le brief et le code actuel, le brief fixe le cap fonctionnel et ce README décrit l'état réel.
2. **Ne pas modifier la logique métier, les routes, les permissions ou les données sans demande explicite.** Toute évolution fonctionnelle doit rester dans `src/lib/decfast/` et être couverte par les tests existants ou de nouveaux tests.
3. **Source unique de vérité métier** : `src/lib/decfast/` (`service.ts`, `workflow.ts`, `permissions.ts`, `validation.ts`, `seed.ts`). Les vues ne doivent pas dupliquer les règles.
4. **MVP local-first** : persistance dans le `localStorage` sous la clé `decfast-state-v2`. Aucune écriture Supabase ni appel réseau métier n'existe aujourd'hui. Ne pas laisser croire qu'un backend est branché.
5. **Design system centralisé** : utiliser les jetons CSS et classes `.dec-*` de `src/app/globals.css`, et les constantes de classes de `src/components/layout/ui.tsx`. Interdits dans les vues : `bg-white`, `bg-black`, palettes Tailwind brutes (`text-red-700`, `bg-slate-400`, `bg-amber-500`, etc.), ombres inline (`shadow-[0_...]`), `ring-offset-white`. Les seules exceptions acceptées sont les surfaces de marque (`bg-[var(--brand)] text-white`) et les couleurs du PDF.
6. **Thème clair unique** : pas de mode sombre, pas de `backdrop-filter`, pas de liquid glass, pas de canvas décoratif, pas de dégradés criards. Police Urbanist, accent bleu `#2563EB`. **Arrondis modérés, jamais trop aigus** : utiliser les jetons (`--panel-radius` 18px, `--card-radius` 14px, `--control-radius` 10px, `--hero-radius` 32px) ou `rounded-[var(--control-radius)]` / `rounded-[var(--card-radius)]` ; pas de `rounded-none` ni de rayons arbitraires excessifs (cercles complets réservés aux points, radios, interrupteurs et spinners ; cases à `6px`). **Cibles tactiles** : 44px minimum pour les boutons, champs, onglets, éléments de menu et liens d'action. **Landing** : héros bleu plein (dégradé de marque et lueur radiale, coins bas arrondis `--hero-radius`), navbar bleue sans bordure en haut de page puis blanche avec ombre basse au scroll ; le menu mobile ouvert repasse la navbar en blanc. **Footer public** : façon Altura, colonne marque avec accès citoyen encadré, colonnes de liens, ligne basse copyright et « Accès test », grand mot-symbole « DEC Fast » décoratif tronqué en bas (`aria-hidden`). **Aperçu de suivi du héros** : pas de trait vertical entre les étapes. **FAQ** : section `/#faq` avant le CTA du footer, accordéon ouvrable au survol (sur appareil à survol fin) et au clic, transition CSS Grid `0fr` à `1fr` avec `cubic-bezier(0.16, 1, 0.3, 1)`. **Formulaires en étapes** : deux champs maximum par étape par défaut sans créer d'étapes artificielles, objectif par étape, nombre d'étapes et progression, étapes terminées/courante/à venir, retour/continuer, données conservées, focus sur le titre à chaque étape. **Animation** : `RevealMotion` révèle `main h1, h2, h3, p` et `[data-reveal]` via GSAP coordonné à `IntersectionObserver` (`translateY` 16px vers 0, opacité douce), désactivé si `prefers-reduced-motion`. **Icônes** : uniquement `lucide-react`, jamais d'icônes dessinées à la main ni de SVG inline.
7. **Composants réutilisables** : privilégier `Panel`, `PageLead`, `StatCard`, `EmptyState`, `InfoNote`, `StatusPill` et les contrôles de `src/components/controls/` avant d'écrire un style ad hoc.
8. **Réactivité obligatoire** : toute modification visuelle doit être vérifiée au moins en desktop (1440x900), tablette (768x1024) et mobile (390x844), sans débordement horizontal. Les grilles à colonnes personnalisées doivent avoir une base `grid-cols-1` et les éléments de grille `min-w-0` si nécessaire.
9. **Validations obligatoires avant de conclure**, à lancer séparément : `npx tsc --noEmit`, `npm run test`, `npm run lint`, `npm run build`. Signaler tout avertissement nouveau. Ne pas masquer un échec.
10. **Mise à jour obligatoire du README** à chaque fin de tâche : ajouter une entrée datée dans le **Journal de reprise** (section 10), mettre à jour les sections concernées (architecture, design system, limites, état) et y consigner les décisions, fichiers modifiés, commandes testées et prochaine étape.
11. **Git** : ne jamais exécuter `git commit`, `git push` ni équivalent sans demande explicite. À chaque tâche terminée, fournir un message de commit prêt à copier-coller, sur une ligne, en français (par exemple `Ajout de ...`, `Correction de ...`, `Mise à jour de ...`).
12. **Style de communication** : pas d'emojis dans le code, les fichiers ou les réponses. Ne jamais utiliser le tiret cadratin (U+2014) : utiliser un tiret simple ou deux points. Le dépôt ne doit contenir aucune occurrence de tiret cadratin (U+2014, `\u2014`) (si `next dev` régénère `AGENTS.md` avec ce caractère dans son bloc d'en-tête, le remplacer à nouveau par `-` avant de conclure). Commencer chaque réponse par `The big Stéphane`.
13. **Secrets** : ne jamais écrire de mot de passe, clé ou jeton réel dans le code, les logs ou le dépôt. Utiliser des variables d'environnement pour toute future intégration.

---

## 1. Fonctionnalités

- **Site public** : accueil (héros bleu, aperçu du suivi, parcours, catalogue, vérification publique, FAQ `/#faq` avant le CTA du footer), catalogue des types de documents (CEP, BEPC, Attestation de réussite, Relevé de notes), fiche détaillée par document (conditions, informations demandées, pièces requises), page de vérification publique.
- **Authentification citoyen de démonstration** : NPI fictif à 13 chiffres puis code OTP de test communiqué à l'écran. Réponses neutres, limitation des tentatives et des demandes de code.
- **Espace citoyen** : tableau de bord, création de demande en 4 étapes (type de document, formulaire adapté au type, mode de récupération et pièces fictives, récapitulatif), brouillon local, liste et détail des demandes, ajout de pièces en cas de complément, historique, observations, notifications, téléchargement du PDF de démonstration, profil.
- **Back-office** : tableau de bord d'indicateurs calculés sur les données, file des demandes avec recherche, filtres (statut, type, tri), détail de dossier (informations, pièces à vérifier ou non conformes, commentaires internes ou visibles du citoyen, historique, actions de workflow, émission ou révocation du document de démonstration), gestion des types de documents (champs dynamiques, pièces requises, conditions, activation), gestion des comptes agents avec rôles et permissions, journal d'audit, paramètres fonctionnels et réinitialisation de la démonstration.
- **Workflow administratif** : statuts `submitted`, `under_review`, `additional_info_required`, `processing`, `document_preparation`, `available`, `completed`, `rejected`. Les transitions sont contrôlées par une fonction métier dédiée ; chaque changement crée une entrée d'historique et un événement d'audit.
- **Document de démonstration** : PDF généré dans le navigateur (jsPDF + QR code), référence unique `DEC-DOC-...`, jeton de vérification opaque, page publique limitée qui n'affiche aucune donnée personnelle sensible (ni nom, ni NPI, ni date de naissance, ni coordonnées).
- **Interface** : thème clair unique, barre latérale repliable, tiroir de navigation mobile, contrôles accessibles fondés sur `@ui-sdk/react` et habillés par les classes `.dec-*` dans `src/components/controls`, accent bleu, police Urbanist, logo et favicon DEC Fast, icônes Lucide réelles, révélation douce des titres et blocs au défilement (GSAP), formulaires longs en étapes (nouvelle demande, paramètres admin, création de compte, configuration d'un type de document, connexion citoyen). Les accès de test sont rappelés dans un panneau discret « Accès test » du pied de page public.

## 2. Stack réellement utilisée

- Next.js 16.5.3 (App Router), React 19, TypeScript, Tailwind CSS v4
- React Hook Form et Zod pour les formulaires et la validation
- `@ui-sdk/react` et `@ui-sdk/core` beta.26 pour les primitives accessibles sans style (boutons, champs, textarea, select, radio, fichier, collapsible, dialog, popover, menus, onglets, cases, interrupteurs, toasts), importées par entrée (`@ui-sdk/react/button`, etc.) et habillées dans `src/components/controls` ; `@import "@ui-sdk/core/layer.css";` est placé avant `@import "tailwindcss";` dans `src/app/globals.css`, `web.css` n'est pas importé.
- Aucun kit de verre, aucun `backdrop-filter` : les popups ui-sdk sont rendus par `renderPopup` dans le top layer et reçoivent les classes DEC Fast.
- `lucide-react` 1.96.0 pour toutes les icônes de l'interface (les paquets `@hugeicons/*` ont été désinstallés)
- `gsap` 3.15.1 pour les animations de révélation au défilement (`src/components/motion/RevealMotion.tsx`)
- `jspdf` et `qrcode` pour le PDF de démonstration
- Vitest, Testing Library et jsdom pour les tests
- oxlint pour le lint
- Aucun client Supabase n'est installé ni utilisé dans le code actuel.

## 3. Prérequis, installation et scripts

Prérequis : Node.js 22 ou plus récent (testé avec Node 24) et npm.

```bash
npm install
npm run dev
```

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Next.js sur `http://localhost:3000` |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production après build |
| `npm run lint` | Lint avec oxlint |
| `npm run typecheck` | Vérification TypeScript (`tsc --noEmit`, équivalent à `npx tsc --noEmit`) |
| `npm run test` | Tests Vitest (unitaires et composants) |
| `npm run test:watch` | Tests en mode surveillance |

## 4. Comptes, données et instructions de test

Toutes les valeurs ci-dessous sont fictives et réservées à la démonstration. Elles proviennent de `src/lib/decfast/seed.ts`.

### Citoyens

| NPI fictif | Titulaire | Particularités |
|---|---|---|
| `9900000000001` | Awa KOFFI | 4 demandes préchargées : BEPC disponible avec PDF de démonstration, CEP à vérifier, Attestation en complément requis, Relevé rejetée |
| `9900000000002` | Kossi ADJOVI | 4 demandes préchargées : Relevé soumise, BEPC en traitement, CEP en préparation, Attestation terminée avec document de démonstration disponible |

Parcours : `/connexion`, saisir un NPI fictif, cliquer sur « Recevoir le code OTP », lire le code affiché à l'écran (par défaut `135790`), le saisir puis cliquer sur « Se connecter ».

### Agents et administrateur

| Rôle | Adresse e-mail | Mot de passe | Périmètre |
|---|---|---|---|
| Agent administratif | `agent@decfast.demo` | `DecFast2026!` | Lecture, prise en charge, vérification des pièces, transitions, commentaires, émission de document. Pas de révocation, ni gestion des types, comptes, audit ou paramètres |
| Administrateur | `admin@decfast.demo` | `DecFast2026!` | Toutes les permissions, y compris révocation, types de documents, comptes agents, audit et paramètres |

Après 5 échecs, la connexion agent est temporairement verrouillée. Côté citoyen, les demandes de code sont limitées (5 par fenêtre de 10 minutes, 30 secondes entre deux demandes) et un code est invalidé après 5 tentatives.

### Documents de démonstration à vérifier

- Référence : `DEC-DOC-2026-8K3M2P` (Awa KOFFI), jeton : `Vf9xK2mQ7pL4tR8sN3wZ6yB1`
- Référence : `DEC-DOC-2026-5R7T1W` (Kossi ADJOVI), jeton : `Kp3Lm8Rt2Xv6Qn9Zs4Hc7Jd1`
- Page publique : `/verification-document` (saisie libre) ou `/verification-document/Vf9xK2mQ7pL4tR8sN3wZ6yB1`

La vérification n'affiche que le type générique, la référence du document, la référence de la demande, la date d'émission et l'état de validité.

### Données locales des demandes préchargées

| ID | Référence | Statut | Citoyen | Type |
|---|---|---|---|---|
| `req-001` | `DEC-2026-8K3M2P` | `available` | `cit-001` | BEPC |
| `req-002` | `DEC-2026-Q7M4T1` | `under_review` | `cit-001` | CEP |
| `req-003` | `DEC-2026-X2V9C5` | `additional_info_required` | `cit-001` | Attestation |
| `req-004` | `DEC-2026-H5B8N3` | `rejected` | `cit-001` | Relevé |
| `req-005` | `DEC-2026-K4P8R2` | `submitted` | `cit-002` | Relevé |
| `req-006` | `DEC-2026-D9N3H6` | `processing` | `cit-002` | BEPC |
| `req-007` | `DEC-2026-W1J5B7` | `document_preparation` | `cit-002` | CEP |
| `req-008` | `DEC-2026-A6S2E8` | `completed` | `cit-002` | Attestation |

Documents émis préchargés : `iss-001` (demande `req-001`, jeton `Vf9xK2mQ7pL4tR8sN3wZ6yB1`) et `iss-002` (demande `req-008`, jeton `Kp3Lm8Rt2Xv6Qn9Zs4Hc7Jd1`).

### Réinitialiser la démonstration

Les données sont stockées dans le `localStorage` du navigateur sous la clé `decfast-state-v2`. Un administrateur connecté peut tout réinitialiser depuis `/admin/parametres` (« Réinitialiser les données »). Effacer les données du site dans le navigateur produit le même effet. Autres clés locales : `decfast-sidebar` (état de la barre latérale) et `decfast-request-draft-v1` (brouillon de nouvelle demande).

## 5. Architecture

```text
src/
├── app/                         Routes Next.js (App Router)
│   ├── (public)/                Accueil, catalogue, fiches document, vérification
│   ├── (auth)/                  Connexion citoyen, connexion agent
│   ├── (citoyen)/citoyen/       Espace citoyen (tableau de bord, demandes, nouvelle, notifications, profil)
│   ├── (admin)/admin/           Back-office (tableau de bord, demandes, types, agents, audit, paramètres)
│   ├── layout.tsx               Métadonnées, thème clair unique, AppProvider
│   ├── globals.css              Jetons de design, thème clair, classes .dec-*
│   └── not-found.tsx            Page 404
├── components/
│   ├── providers/AppProvider.tsx  État applicatif, persistance localStorage, actions asynchrones
│   ├── controls/                Contrôles réutilisables fondés sur @ui-sdk/react (15 composants + index.ts)
│   ├── layout/                  Coquilles publique, citoyen et admin, navigation, primitives UI et constantes de classes
│   ├── public/                  Vues publiques (LandingView, CatalogView, DocumentTypeView, VerificationView)
│   ├── auth/                    Vues et styles d'authentification (AuthShell, CitizenAuthView, StaffAuthView, PasswordInput, styles.ts)
│   ├── citizen/                 Vues de l'espace citoyen
│   ├── admin/                   Vues du back-office et dialogues de configuration
│   ├── motion/                  RevealMotion (révélation GSAP coordonnée à IntersectionObserver)
│   ├── shared/                  Composants partagés (icônes de type, pastilles de statut, PDF, pièces, StepRail)
├── lib/decfast/                 Domaine métier (sans dépendance à React)
│   ├── types.ts                 Types du domaine
│   ├── seed.ts                  Données fictives reproductibles et constantes de démo
│   ├── permissions.ts           Rôles et permissions
│   ├── workflow.ts              Transitions autorisées et libellés de statut
│   ├── validation.ts            Schémas Zod, validation des formulaires et des pièces
│   ├── service.ts               Opérations métier, contrôles d'accès, audit, notifications, vérification
│   ├── pdf.ts                   Modèle, rendu et téléchargement du PDF de démonstration
│   ├── format.ts                Formatage des dates, tailles et libellés
│   ├── navigation.ts            Définition des navigations citoyen et admin
│   └── __tests__/               Tests unitaires du domaine
└── test/setup.ts                Configuration jsdom pour Vitest
```

Principes retenus :

- **Règles métier centralisées** dans `src/lib/decfast/`, indépendantes des composants. Les vues appellent les actions exposées par `useApp()`, qui passent par ce service.
- **Contrôles d'accès** : `requireStaff`, `canViewRequest`, `visibleRequests` et les permissions par rôle sont appliqués dans le service avant chaque opération. Un citoyen ne peut lire ni modifier que ses propres demandes et ne peut pas changer un statut.
- **Traçabilité** : les actions sensibles alimentent le journal d'audit sans jamais contenir de mot de passe, d'OTP ni de contenu de pièce.
- **Validation** : les mêmes schémas Zod valident les formulaires et les opérations du service (type de document, champs dynamiques, mode de récupération, pièces obligatoires, extensions et taille maximale configurables).
- **Pièces justificatives** : seules les métadonnées fictives (nom normalisé, type MIME canonique, taille, statut de vérification) sont conservées. Aucun contenu binaire n'est enregistré ni rendu public.
- **Sécurité de démonstration** : NPI inconnu et code erroné renvoient des messages neutres ; les tentatives OTP et les connexions agents sont limitées dans le temps.
- **Animation** : `RevealMotion` est monté une fois dans `src/app/layout.tsx` (après `{children}`, dans `AppProvider`). Il observe `main h1, main h2, main h3, main p, main [data-reveal]`, ignore les zones exclues (dialogues, menus, alertes, live regions, `[data-reveal-skip]`), surveille les mutations de `main` et se nettoie au démontage ou au changement de route (`usePathname`). Sans JavaScript ou avec `prefers-reduced-motion`, tout reste visible.

## 6. Design system (état de référence)

### Jetons CSS (`src/app/globals.css`, bloc `:root`)

| Famille | Jetons |
|---|---|
| Surfaces et texte | `--canvas`, `--surface`, `--surface-2`, `--sidebar`, `--header`, `--ink`, `--muted`, `--faint` (`#636b79`), `--control-line` (`#7c8492`) |
| Bordures et fonds doux | `--line`, `--line-strong`, `--soft`, `--soft-strong` |
| Marque et sur-marque | `--brand`, `--brand-deep`, `--brand-soft`, `--brand-ink`, `--on-brand` (`#ffffff`), `--on-brand-muted` (`#eff4ff`), `--on-brand-accent` (`#bfdbfe`), `--green-ink` (alias bleu historique) |
| Danger | `--danger`, `--danger-deep`, `--danger-ink`, `--danger-soft`, `--danger-line` |
| Avertissement | `--warning`, `--warning-ink`, `--warning-soft`, `--warning-line` |
| Superpositions et ombres | `--overlay`, `--panel-shadow`, `--control-shadow`, `--knob-shadow`, `--popover-shadow`, `--dialog-shadow` |
| Rayons et focus | `--panel-radius` (18px), `--card-radius` (14px), `--control-radius` (10px), `--hero-radius` (32px), `--focus-ring` (double anneau visible) |

### Classes composants (`@layer components`)

- **Surfaces** : `.dec-panel`, `.dec-card`, `.dec-metric`.
- **Formulaires** : `.dec-label`, `.dec-field`, `.dec-select`, `.dec-help`, `.dec-error`. Les champs texte sont à 16px sur mobile (évite le zoom iOS) et 13.5px à partir de 640px. Les états `:hover`, `:focus-visible`, `[aria-invalid="true"]` et `:disabled` sont centralisés.
- **Boutons** : `.dec-btn` (44px de haut, coins arrondis `--control-radius`, focus et disabled centralisés) avec variantes `.dec-btn-primary`, `.dec-btn-secondary`, `.dec-btn-ghost`, `.dec-btn-ghost-danger`, `.dec-btn-danger`, `.dec-btn-outline-danger`, `.dec-btn-outline-warning`, `.dec-btn-on-brand`, `.dec-btn-on-brand-outline`, tailles `.dec-btn-sm` (44px minimum), `.dec-btn-lg` (48px), icônes `.dec-btn-icon` (44px) et `.dec-btn-icon-sm` (44px minimum). Champs, onglets, éléments de menu, liens d'action et liens du pied de page public respectent aussi 44px minimum.
- **Arrondis** : plus aucun `rounded-none` dans `src/**/*.tsx` ; la plupart des éléments utilisent `rounded-[var(--control-radius)]`, les grands blocs `--card-radius` ou `--panel-radius` (landing : aperçu de suivi 22px, grands blocs 24px), les cases à cocher `rounded-[6px]`, les radios, interrupteurs, points et spinners `rounded-full`.
- **Landing et coquille publique** : `.dec-hero` (dégradé `135deg` de `#0f1f4b` à `#2563eb` avec lueur radiale `rgba(147,197,253,0.3)` à 80% 64%, coins bas arrondis `--hero-radius`), textes blancs ou `--on-brand-*`. `.dec-public-header` est blanc avec ombre basse par défaut et transparent sans ombre via `[data-overlay='true']` en haut de la landing hors menu ouvert ; `PublicShell` calcule `overlay = pathname === '/' && !scrolled && !menuOpen`. `Brand` accepte `tone='on-brand'`. Footer public : grille 1 colonne mobile, marque pleine largeur et 3 colonnes de liens en tablette/desktop, encart d'accès citoyen, colonne Ressources avec lien `/#faq`, ligne basse avec « Accès test » en panneau `Collapsible`, mot-symbole géant « DEC Fast » décoratif et tronqué en bas. Les liens d'évitement « Aller au contenu » sont dimensionnés à 44px au focus. Aperçu du suivi du héros (`TrackingPreview`) : 6 segments de progression dont le premier est coloré jusqu'à l'étape courante (`Étape 5 / 6`), sans trait vertical, encart « Dossier citoyen », statistiques en pied.
- **Authentification** : `AuthShell` présente les pages de connexion dans un cadre blanc arrondi `--hero-radius` bordé par `--line`, posé sur `--canvas` avec une marge responsive (`p-2.5 sm:p-4 lg:p-5`), en grille desktop `1.04fr / 1fr` avec `lg:p-2.5`. Le panneau latéral gauche (masqué sous `lg`) utilise `.dec-auth-panel` : mêmes dégradé et lueur radiale que `.dec-hero`, bordure blanche à 18 %, rayon 24px, `Brand` en `tone="on-brand"`, titres blancs, textes `--on-brand-muted`, tuiles d'icônes bordées translucides. Le côté formulaire est blanc, avec en-tête (marque sur mobile, « Retour à l'accueil » sur desktop), contenu centré sur 440px et pied de page ; les vues `CitizenAuthView` et `StaffAuthView` n'ajoutent pas de `dec-panel` pour éviter une carte imbriquée.
- **FAQ** : `.dec-faq-item`, `.dec-faq-trigger` (44px minimum, `aria-expanded`/`aria-controls`), `.dec-faq-panel` (CSS Grid `0fr` -> `1fr`, `cubic-bezier(0.16, 1, 0.3, 1)`, `aria-hidden`), `.dec-faq-chevron` (rotation 180deg). `FaqSection` dans `LandingView.tsx` : 6 questions, premier item ouvert, ouverture au survol (`onMouseEnter` conditionné à `(hover: hover) and (pointer: fine)`) et au clic pour le tactile.
- **Formulaires en étapes** : `.dec-step-progress` et `.dec-step-progress > span` (barre fine 6px, transition de largeur 420ms), `.dec-step-enter` (entrée douce 300ms), `.dec-pop-in` (apparition d'un écran de succès), tous neutralisés en `prefers-reduced-motion`. `StepRail` (`src/components/shared/step-rail.tsx`) affiche les étapes terminées (coche `Check` Lucide sur `--brand`), courante (numéro entouré `ring-2 --brand`) et à venir (pastille `--soft-strong`), avec libellés accessibles en `sr-only` et `aria-current="step"`.
- **Actions et liens** : `.dec-text-action`, `.dec-ref-pill`, `.dec-file-trigger`.
- **Alertes** : `.dec-alert` avec `.dec-alert-warning`, `.dec-alert-danger`, `.dec-alert-brand`.
- **Tableaux** : `.dec-table` et conteneur défilant `.dec-table-scroll`.

### Constantes partagées (`src/components/layout/ui.tsx`)

`linkClass`, `textActionClass`, `backLinkClass`, `focusRing`, `fieldLabelClass`, `helperTextClass`, `errorTextClass`, `primaryButtonClass`, `secondaryButtonClass`, `ghostButtonClass`, `dangerButtonClass`, `outlineDangerButtonClass`, `iconButtonClass`, `smallButtonClass`. Primitives exportées : `Panel` (avec `min-w-0`), `PageLead`, `StatCard`, `StatusPill`, `EmptyState`, `InfoNote`, `PageLoading`, `PageHeader` (selon usage existant).

### Contrôles (`src/components/controls/`)

Tous les contrôles partagés enveloppent les composants `@ui-sdk/react` par entrée et conservent les classes et constantes DEC Fast :

- `Button` (bouton ui-sdk, `type="button"` par défaut, `pendingAnnouncement` en français, états pending/disabled), `ActionButton` (variantes `primary` et `danger`, tailles `sm`/`md`/`lg`, états idle/pending/success/error délégués à `Button`).
- `TextField` (`size` sm/md/lg, `inputClassName`, `TextFieldError` en `.dec-error`), `Textarea` (ajoute `.dec-field`, `autoResize` et raccourci d'envoi disponibles), `SelectField` (label associé par `Field`, options texte).
- `Radio`, `RadioGroup`, `RadioIndicator` (groupe contrôlé ou non, cartes cliquables via `label`, indicateur toujours monté si besoin), `Checkbox` (zone label 44px, prop `shape` retirée), `Switch` (piste et zone label à 44px minimum).
- `FileInput` et ses sous-composants `FileInputTrigger`, `FileInputList`, `FileInputItem`, `FileInputItemRemove`, avec `inputLabel` pour nommer l'input interne et conservation des rejets ; `Collapsible`, `CollapsibleTrigger`, `CollapsiblePanel`.
- `Dialog` (`DialogContent` avec tailles `sm`, `md`, `lg`, `xl`, fermeture par `DialogClose`, Échap ou appui extérieur), `Popover`, `DropdownMenu`, `Tabs` (onglet actif sur `--surface` et `--control-shadow`), `Toaster`, `PasswordInput`.

### Règles de composition

- Boutons standard : 44px (`dec-btn`), variante compacte 44px minimum (`dec-btn-sm`), grands 48px (`dec-btn-lg`). Les boutons d'icône font 44px minimum (`dec-btn-icon`, `dec-btn-icon-sm`). Les vues utilisent le wrapper `Button` ou `ActionButton`, jamais un `<button>` natif.
- Formulaires : toute saisie passe par `TextField`, `Textarea`, `SelectField`, `RadioGroup`/`Radio`, `FileInput`, `Checkbox` ou `Switch`. Les input fichier internes restent nommés par `inputLabel` et les libellés de test existants sont conservés.
- Dialogues : largeurs `sm` 28rem, `md` 32rem, `lg` 36rem, `xl` 58rem. Ne pas surcharger avec des `!w-[...]`.
- Grilles : base `grid-cols-1` pour toute grille à colonnes personnalisées, `min-w-0` sur les colonnes et panneaux, `grid-cols-[minmax(0,1fr)_...]` pour éviter les débordements par contenu.
- États : toujours prévoir hover, focus-visible, active/disabled quand pertinent, ainsi que les états Loading, Empty, Error et Success déjà portés par les primitives et classes.
- Couleurs sémantiques : bleu marque pour les actions et succès, ambre pour l'avertissement, rouge pour le danger. La répartition par statut du tableau de bord admin utilise uniquement les jetons (`--faint`, `--brand`, `--brand-deep`, `--brand-ink`, `--warning`, `--danger`).
- Formulaires longs : appliquer le standard multi-étapes (section 11 de `PRODUCT_DESIGN_UX_UI_STANDARD_v2_1.md`) : deux champs maximum par étape par défaut, regroupement par sujet sans étape artificielle, objectif de l'étape, nombre d'étapes et progression, retour/continuer, données conservées entre les étapes, focus programmatique sur le titre de l'étape (`tabIndex={-1}` + `focus-visible`), récapitulatif ou récapitulatif d'erreurs avant enregistrement, écran final sobre. Les champs dynamiques des étapes et l'écran de succès portent `data-reveal-skip`. Les formulaires d'un ou deux champs (`StaffAuthView`, vérification publique, commentaires, ajout de pièces) restent directs.
- Icônes : importer uniquement depuis `lucide-react` (taille via `size-*`, `aria-hidden` si décoratives) ; aucun `<svg>` inline ni icône maison.
- Révélation au défilement : ne pas animer à la main les titres ou paragraphes ; poser `data-reveal` sur les blocs à révéler et laisser `RevealMotion` opérer. Ajouter `data-reveal-skip` sur les contenus dynamiques (étapes de formulaire, écrans de succès) pour éviter les clignotements.

## 7. Tests et vérifications

```bash
npx tsc --noEmit
npm run test
npm run lint
npm run build
```

À lancer séparément. Résultats de référence au 28 décembre 2026 :

- TypeScript : aucune erreur.
- Tests : 7 fichiers, 72 tests passés (`src/lib/decfast/__tests__/auth.test.ts`, `requests.test.ts`, `workflow.test.ts`, `validation.test.ts`, `pdf.test.ts`, `src/components/auth/__tests__/auth-views.test.tsx`, `src/components/citizen/__tests__/NewRequestView.test.tsx`).
- Lint : aucune erreur ; avertissements préexistants de type `only-export-components` (fichiers `page.tsx`, `toaster.tsx`, `AppProvider.tsx`, `NotificationsBell.tsx`), `set-state-in-effect` et `exhaustive-deps` dans certains composants.
- Build : Next.js 16.5.3, 20 pages générées, aucune erreur.
- Recherche statique du 28 décembre 2026 : 0 occurrence de tiret cadratin (U+2014) dans le dépôt hors `node_modules`, `.next` et `.git` ; plus aucune occurrence de `hugeicons`, `<svg` ni `data:image/svg` dans `src`.
- Vérification visuelle du 28 décembre 2026 : captures CDP desktop 1440x900, tablette 768x1024 et mobile 390x844 de la landing (héros, aperçu à 6 segments, coins arrondis, footer avec lien `/#faq`, FAQ au survol et au clic, ancres avec `scroll-mt-24`, révélation GSAP après ~1,5 s), connexion citoyen en 2 étapes (progression 50 % puis 100 %, focus sur le `h1` OTP), nouvelle demande (étapes 1 et 2, focus sur le titre de l'étape, `aria-valuetext` « Étape 2 sur 4 »), paramètres admin en 4 étapes (progression `StepRail`, validation par étape avec erreur sur le code OTP, étape 4 sur desktop et mobile), dialogue de création d'agent en 3 étapes (erreurs, focus titres, récapitulatif, mobile), dialogue de type de document en 8 étapes (desktop et mobile, aucun débordement horizontal, `StepRail` sur 308px de large sans troncature). Aucun débordement horizontal détecté (`scrollWidth` = `clientWidth`).
- Vérification visuelle du 27 décembre 2026 (première passe) : audit CDP public et authentifié (citoyen puis admin) en desktop 1440x900, tablette 768x1024 et mobile 390x844, sans débordement horizontal ni erreur console (hors 404 attendu sur `/page-inexistante`), landing vérifiée en haut de page, au scroll et menu mobile ouvert, dialogues, popovers, menus de compte, tiroirs mobiles et écrans citoyens/admin contrôlés.
- Vérification visuelle du 27 décembre 2026 (seconde passe) : arrondis modérés appliqués sur toute la plateforme (`--panel-radius` 18px, `--card-radius` 14px, `--control-radius` 10px, `--hero-radius` 32px), footer public refondu façon Altura avec grand mot-symbole décoratif tronqué, encart d'accès citoyen, trois colonnes de liens et ligne basse « Accès test », trait vertical retiré de l'aperçu de suivi du héros. Contrôles CDP desktop 1440x900, tablette 768x1024 et mobile 390x844 sur la landing et le footer : aucun débordement horizontal (`overflow=0`), rayons calculés conformes (héros 32px, aperçu 22px, mot-symbole 331px desktop / 96px mobile), navigation et connexion admin opérationnelles. Seules exceptions de cibles restantes : liens de référence d'un tableau admin en ligne (14px) et champ de recherche mesuré à 42px dans un conteneur de 44px ; liens inline acceptés.

### Vérification visuelle et responsive

- Viewports de contrôle : desktop 1440x900, tablette 768x1024, mobile 390x844.
- Vérifier les routes publiques (`/`, `/documents`, `/documents/CEP`, `/verification-document`, `/connexion`, `/connexion/agent`), citoyennes (`/citoyen`, `/citoyen/demandes`, `/citoyen/demandes/nouvelle`, détail `req-001`/`req-003`/`req-004`, `/citoyen/profil`, `/citoyen/notifications`) et admin (`/admin`, `/admin/demandes`, détail `req-001`/`req-003`, `/admin/types-documents`, `/admin/agents`, `/admin/audit`, `/admin/parametres`).
- Vérifier aussi les états interactifs : dialogues de type de document, de compte, de complément et de révocation, popover de notifications, tiroir de navigation mobile, erreurs de formulaire, étapes de nouvelle demande.
- Contrôle d'overflow : comparer `document.documentElement.scrollWidth` à la largeur du viewport et inspecter les éléments dont `getBoundingClientRect().right` dépasse la largeur. Des scripts headless Chrome/CDP temporaires ont servi à ces contrôles ; ils ne sont pas versionnés.
- Pièges connus : une capture `fullPage` peut répéter le haut de page avec Chrome headless ; préférer la capture du viewport. `@ui-sdk/react` injecte un noeud `role="alert"` permanent à filtrer lors des assertions. Le contexte navigateur conserve la session dans `localStorage` ; penser à changer de compte ou vider `decfast-state-v2` avant de tester un autre rôle.

## 8. Variables d'environnement et déploiement

Le MVP actuel fonctionne sans aucun backend externe : **aucune variable d'environnement n'est requise** pour `npm run dev`, `npm run build` ou le déploiement.

Le fichier `.env.example` contient les variables prévues pour une future intégration Supabase (Auth, PostgreSQL, Storage), non consommées par le code actuel :

- `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clés publiques côté navigateur.
- `SUPABASE_SERVICE_ROLE_KEY` : strictement serveur, jamais préfixée `NEXT_PUBLIC_`, jamais exposée au navigateur.
- `NEXT_PUBLIC_APP_URL` : URL publique de l'application, utilisée pour construire les liens de vérification.

Ne jamais committer `.env.local` ni de secret réel.

Le projet est un site Next.js sans dépendance serveur, déployable tel quel sur Vercel : importer le dépôt, conserver les réglages Next.js par défaut (`npm run build`) et ne définir aucune variable pour cette version de démonstration. Les données étant dans le navigateur de chaque visiteur, chaque déploiement repart du jeu fictif de `src/lib/decfast/seed.ts`.

## 9. Limites connues du MVP

- **Pas de backend Supabase dans cette version** : authentification, rôles, permissions, workflow, audit et persistance sont simulés côté client et stockés dans `localStorage` (clé `decfast-state-v2`). Les contrôles d'accès du service protègent la logique de démonstration mais ne constituent pas une barrière de sécurité serveur. Migrations SQL, politiques RLS, bucket privé et Supabase Auth restent à implémenter.
- **Aucune route API** (`src/app/api`) : toutes les opérations passent par le service côté client et `AppProvider`.
- **Persistance locale** : aucune synchronisation entre appareils ni navigateurs ; les données disparaissent si le stockage du navigateur est effacé.
- **Pièces justificatives** : seules les métadonnées sont enregistrées ; aucun fichier binaire n'est stocké ni téléchargeable.
- **PDF de démonstration** : généré et téléchargé dans le navigateur, sans signature électronique ni valeur officielle. Le QR code pointe vers la page de vérification de l'application.
- **Sécurité de démonstration** : OTP fixe affiché à l'écran, mots de passe agents constants. Aucun envoi de SMS, e-mail ou notification externe.
- **Hors périmètre** : paiement ou Mobile Money, vérification réelle d'identité ou de diplôme, connexion à l'ANIP, à la DEC ou à une base officielle, livraison ou retrait physiques, signature électronique officielle.
- **Qualité** : pas de Playwright ni Lighthouse installés ni exécutés. Les tests Vitest et les vérifications manuelles/headless Chrome couvrent la logique et les principaux parcours et formats d'écran.
- **Écarts assumés par rapport au brief** : shadcn/ui, TanStack Query, Supabase et Playwright ne sont pas utilisés ; l'interface s'appuie sur les primitives accessibles `@ui-sdk/react` beta.26 habillées par le design system DEC Fast, sur les icônes `lucide-react`, sur `gsap` pour la révélation au défilement et sur l'état local décrit ci-dessus. L'ouverture de la FAQ au survol ne s'applique qu'aux appareils à survol fin ; le clic reste disponible partout.

## 10. Journal de reprise (à compléter à chaque session)

Format d'entrée recommandé : date, objectif, décisions, fichiers modifiés, validations, prochaine étape.

### 2026-12-29 : cadre encadré et panneau dégradé du héros sur les pages de connexion

- **Objectif** : donner aux pages de connexion (`/connexion`, `/connexion/agent`) la même présence que le héros sur la partie sans formulaire, avec un cadre bordé et arrondi dans l'esprit des références Klubizz fournies, sans ajouter de fonctionnalité ni modifier la logique d'authentification.
- **Décisions** :
  - `AuthShell` devient une grande carte encadrée (bordure `--line`, rayon `--hero-radius` 32px, marge canvas responsive `p-2.5 sm:p-4 lg:p-5`) contenant un panneau latéral gauche au dégradé du héros et un panneau droit blanc portant directement le formulaire (plus de carte `dec-panel` imbriquée dans les vues).
  - `.dec-auth-panel` dans `src/app/globals.css` reprend exactement le dégradé et la lueur radiale de `.dec-hero`, avec `border: 1px solid rgba(255,255,255,0.18)` et `border-radius: 24px` ; `.dec-hero` garde ses coins bas à 32px.
  - Panneau gauche (masqué sous `lg`) : `Brand` en `tone="on-brand"`, eyebrow `--on-brand-muted`, puce `--on-brand-accent`, titres blancs, textes `--on-brand-muted`, tuiles d'icônes Lucide sur `rgba(255,255,255,0.12)` bordées à 18 %, pied séparé par une bordure blanche translucide, focus du lien marque en anneau blanc avec offset `--brand-deep`.
  - Desktop `lg` : grille `minmax(0,1.04fr) minmax(0,1fr)` avec `lg:p-2.5` d'inset autour du panneau dégradé, formulaire centré sur 440px. Mobile : carte blanche encadrée avec en-tête marque + retour, formulaire, pied de page.
  - `CitizenAuthView` et `StaffAuthView` : le wrapper `<section>` passe de `dec-panel p-6 sm:p-8` à `w-full` (le shell gère la surface, la largeur et le padding) ; textes, rôles, étapes et logique inchangés.
- **Fichiers modifiés** : `README.md`, `AGENTS.md`, `src/app/globals.css`, `src/components/auth/AuthShell.tsx`, `src/components/auth/CitizenAuthView.tsx`, `src/components/auth/StaffAuthView.tsx`.
- **Validations** : `npx tsc --noEmit` OK ; `npm run test` 72/72 (7 fichiers) OK ; `npm run lint` 0 erreur (avertissements préexistants uniquement) ; `npm run build` OK (20 pages). Captures CDP : `/connexion/agent` desktop 1440x900 et tablette 768x1024, `/connexion` desktop 1440x900, mobile 390x844 (étapes NPI et OTP : focus sur le titre OTP, `scrollWidth === clientWidth` sur tous les formats), aucun débordement horizontal, panneau dégradé et bordure visibles.
- **Prochaine étape** : faire valider visuellement par le propriétaire puis committer l'ensemble (passe du 28 décembre 2026 et refonte login du 29 décembre 2026).
- **Points de vigilance** : ne pas réintroduire de `dec-panel` dans les vues d'authentification (carte imbriquée) ; conserver `.dec-auth-panel` synchronisé avec `.dec-hero` ; `next dev` régénère le bloc Next.js de `AGENTS.md` avec des tirets cadratins (U+2014), à nettoyer avant commit ; ne pas lancer tests et build en parallèle sur cette machine ; ne jamais committer ni pousser sans demande explicite.

### 2026-12-28 : formulaires en étapes, icônes Lucide, animation GSAP, FAQ et suppression des tirets cadratins

- **Objectif** : appliquer la section 11 du standard v2.1 aux formulaires longs (step forms), remplacer les icônes Hugeicons par de vraies icônes Lucide, animer titres et textes avec GSAP au défilement, ajouter une FAQ avant le CTA du footer, moderniser l'aperçu du suivi et supprimer toute occurrence du tiret cadratin, sans toucher à la logique métier, aux routes, permissions ni aux 72 tests existants.
- **Décisions** :
  - Step forms : `NewRequestView` (4 étapes, objectifs, groupes Identité / Examen ou scolarité / Précisions facultatives, focus sur le titre, récapitulatif, écran de succès sobre avec redirection différée de 900 ms), `AdminSettingsView` (4 étapes : Authentification citoyen, Pièces justificatives, Références et mention, Vérification ; validation Zod par étape, retour à l'étape de la première erreur au submit), `AdminAgentsView` (dialogue de création en 3 étapes de 2 champs : Identité, Connexion, Rôle et service ; récapitulatif et routage d'erreur par étape), `DocumentTypeEditorDialog` (8 étapes : Identification, Présentation, Classement, Diffusion, Délais et frais, Mention et conditions, Champs du formulaire, Pièces justificatives ; listes dynamiques conservées, `ActionButton` réservé à la dernière étape), `CitizenAuthView` (barre `.dec-step-progress` + `role="progressbar"` 50 % puis 100 %, focus sur le `h1` au changement d'étape, `autoFocus` OTP retiré pour laisser le focus au titre). Formulaires laissés directs car courts : `StaffAuthView`, `VerificationView`, commentaires et ajout de pièces.
  - Indicateur partagé `StepRail` (`src/components/shared/step-rail.tsx`) pour les trois formulaires admin : coche `Check` Lucide sur les étapes terminées, numéro entouré `ring-2` pour l'étape courante, pastille `--soft-strong` pour les étapes à venir, libellés accessibles `sr-only` et `aria-current="step"`.
  - Icônes : migration complète vers `lucide-react` 1.96.0 dans 30 fichiers ; désinstallation de `@hugeicons/*` (`package.json` et `package-lock.json`, 0 vulnérabilité) ; plus aucun SVG inline ni `data:image/svg` dans `src`.
  - Animation : `RevealMotion` (`src/components/motion/RevealMotion.tsx`) monté dans `src/app/layout.tsx` après `{children}` dans `AppProvider` ; cible `main h1, main h2, main h3, main p, main [data-reveal]`, exclut dialogues, menus, alertes, live regions, annonceur ui-sdk et `[data-reveal-skip]`, `gsap.set` côté client uniquement, `translateY: 16px -> 0` avec `autoAlpha`, `duration: 0.5`, `stagger: 0.035`, `IntersectionObserver` + `MutationObserver`, nettoyage `gsap.killTweensOf` et `clearProps: 'all'` ; ignoré sous `prefers-reduced-motion` ou sans `IntersectionObserver`.
  - Landing : `TrackingPreview` redessiné en carte de suivi (en-tête « Aperçu du suivi » / « Dossier citoyen », statut courant « Étape 5 / 6 », barre de 6 segments dont les 5 premiers en `--brand`, tuiles PDF et QR, statistiques en pied, sans trait vertical) ; section FAQ `/#faq` avec 6 questions, premier item ouvert, ouverture au survol (`onMouseEnter` conditionné à `(hover: hover) et (pointer: fine)`) via transition CSS Grid `0fr -> 1fr` (`cubic-bezier(0.16, 1, 0.3, 1)`), clic conservé pour le tactile ; lien `/#faq` ajouté dans la colonne Ressources du footer ; `scroll-mt-24` sur les ancres de sections.
  - Styles : `.dec-faq-*`, `.dec-step-progress`, `.dec-step-enter`, `.dec-pop-in` dans `src/app/globals.css`, tous neutralisés sous `prefers-reduced-motion`.
  - Suppression stricte du tiret cadratin (U+2014) : 0 occurrence hors `node_modules`, `.next`, `.git` et `package-lock.json` ; `AGENTS.md` nettoyé (son bloc Next.js peut être régénéré avec des tirets cadratins par `next dev`, à remplacer à nouveau avant toute livraison).
- **Réalisé** : step forms dans `NewRequestView`, `AdminSettingsView`, `AdminAgentsView`, `DocumentTypeEditorDialog`, `CitizenAuthView` ; création de `src/components/shared/step-rail.tsx` et `src/components/motion/RevealMotion.tsx` ; migration Lucide dans les 30 fichiers de vues, contrôles et coquilles ; `LandingView` (aperçu du suivi, FAQ, `data-reveal`) ; `PublicShell` (lien `/#faq`) ; `globals.css` (FAQ, étapes, pop-in, reduced motion) ; `layout.tsx` (montage de `RevealMotion`) ; `Panel` accepte `HTMLAttributes` dans `ui.tsx` ; `package.json` / `package-lock.json` (Lucide + GSAP, retrait Hugeicons).
- **Fichiers modifiés** : `README.md`, `AGENTS.md`, `package.json`, `package-lock.json`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/components/motion/RevealMotion.tsx` (nouveau), `src/components/shared/step-rail.tsx` (nouveau), et toutes les vues et composants `src/components/**` listés par `git status` (dont les 5 formulaires en étapes, `LandingView`, `PublicShell`, `document-type-icon`, `request-parts`, contrôles et vues citoyen/admin).
- **Validations** : `npx tsc --noEmit` OK ; `npm run test` 72/72 (7 fichiers) OK ; `npm run lint` 0 erreur (avertissements préexistants `only-export-components`, `set-state-in-effect`, `exhaustive-deps` uniquement) ; `npm run build` OK (20 pages). Contrôles CDP et vérifications visuelles desktop 1440x900, tablette 768x1024 et mobile 390x844 : capture landing, aperçu du suivi (segments conformes : 5 `--brand` + 1 `--line-strong`), FAQ (survol et clic, une seule question ouverte), footer, connexion citoyen (2 étapes), nouvelle demande (étapes 1 et 2, focus H2), paramètres admin (4 étapes, erreur de validation ciblée), dialogue agent (3 étapes), dialogue type de document (8 étapes complètes, mobile sans débordement), `StepRail` sans troncature à 308px de large.
- **Prochaine étape** : faire valider visuellement par le propriétaire puis committer l'ensemble (passe du 28 décembre 2026) ; aucune tâche fonctionnelle engagée au-delà.
- **Points de vigilance** : ne pas réintroduire d'élément HTML natif, de tiret cadratin (U+2014), d'emoji, ni d'icône hors `lucide-react` ; conserver les libellés et rôles attendus par les tests (`Fichier pour ...`, `Nouveau fichier pour ...`, textes des étapes) ; les champs dynamiques des étapes portent `data-reveal-skip` pour éviter le clignotement ; `AGENTS.md` est régénéré par `next dev` avec des tirets cadratins dans son bloc Next.js, à nettoyer avant commit ; ne pas lancer tests et build en parallèle sur cette machine ; ne jamais committer ni pousser sans demande explicite.

### 2026-12-27 (suite) : footer façon Altura, arrondis modérés et aperçu de suivi sans trait vertical

- **Objectif** : adopter le style de la référence Altura (footer avec grand mot-symbole, bordures arrondies mais pas trop aiguës) et retirer le trait vertical qui traversait les étapes de l'aperçu de suivi dans le héros.
- **Décisions** :
  - Retour d'arrondis modérés sur toute la plateforme : `--panel-radius` 18px, `--card-radius` 14px, `--control-radius` 10px, nouveau jeton `--hero-radius` 32px. Les 204 occurrences de `rounded-none` ont été remplacées par `rounded-[var(--control-radius)]`, puis affinées par contexte (grands blocs en `--card-radius` ou 22-24px, cases à cocher 6px, radios, interrupteurs, points et spinners en `rounded-full`, modales en `--panel-radius`, popovers et menus en `--card-radius`).
  - Héros : coins bas arrondis `--hero-radius` (le haut reste plein écran derrière la navbar overlay). Aperçu de suivi : cadre extérieur à 22px, trait vertical entre les étapes supprimé.
  - Footer public façon Altura : colonne marque avec encart « Accéder à votre espace citoyen » et bouton « Commencer », trois colonnes de liens (Découvrir, Espaces, Ressources avec ancres `/#parcours`, `/#catalogue`, `/#verification`), ligne basse avec copyright et « Accès test », grand mot-symbole « DEC Fast » décoratif tronqué en bas (`aria-hidden`, `rgba(11,15,25,0.055)`, `clamp(6rem,23vw,22rem)`).
  - `Brand` inchangé, aucun changement de logique métier, routes, permissions ni libellés.
- **Réalisé** : mise à jour de `src/app/globals.css`, remplacement global des `rounded-none` dans 41 fichiers de `src/`, ajustements ciblés des contrôles (`checkbox`, `radio`, `switch`, `dialog`, `popover`, `dropdown-menu`, `select`, `toaster`, `action-button`, `text-field`), de `LandingView` (suppression du trait vertical, rayons, ancres de sections), de `AdminDashboardView` (coins de lignes) et refonte du footer dans `PublicShell`.
- **Fichiers modifiés** : `README.md`, `src/app/globals.css`, `src/components/layout/PublicShell.tsx`, `src/components/public/LandingView.tsx`, `src/components/controls/*`, `src/components/admin/AdminDashboardView.tsx`, ainsi que l'ensemble des vues et composants ayant reçu le remplacement d'arrondis.
- **Validations** : `npx tsc --noEmit` OK, `npm run test` 72/72 (7 fichiers) OK, `npm run lint` 0 erreur (avertissements préexistants uniquement), `npm run build` OK (20 pages). Nota : un premier lancement de `npm run test` en parallèle du build a échoué par timeouts de charge (jsdom ralenti), passé intégralement en exécution isolée. Contrôles CDP desktop 1440x900, tablette 768x1024 et mobile 390x844 : `overflow=0` sur la landing et le footer, rayons calculés conformes.
- **Prochaine étape** : faire valider visuellement par le propriétaire puis commiter l'ensemble (refonte v2.1 et ajustements Altura).
- **Points de vigilance** : ne pas réintroduire de `rounded-none` ; privilégier les jetons de rayon ; le grand mot-symbole du footer est décoratif et doit rester `aria-hidden`/`pointer-events-none` pour ne pas gêner la lecture ni les clics ; ne pas relancer test et build en parallèle sur cette machine (timeouts Vitest sous charge) ; ne jamais committer ni pousser sans demande explicite.

### 2026-12-27 : refonte conforme au standard produit v2.1 (landing, navbar, zéro arrondi, cibles 44px)

- **Objectif** : faire un tour complet du produit selon `PRODUCT_DESIGN_UX_UI_STANDARD_v2_1.md`, refondre la landing (héros bleu plein avec dégradé et lueur de marque, navbar bleue transparente en haut de page puis blanche au scroll, aperçu de suivi premium), supprimer tous les arrondis de la plateforme et porter les cibles tactiles à 44px minimum, sans toucher à la logique métier, aux routes, permissions ni fonctionnalités.
- **Décisions** :
  - Thème clair unique conservé, palette bleu `#2563EB` ; jetons ajoutés : `--faint #636b79`, `--control-line #7c8492`, `--on-brand #ffffff`, `--on-brand-muted #eff4ff`, `--on-brand-accent #bfdbfe`, anneau de focus double ; `--panel-radius`, `--card-radius`, `--control-radius` fixés à `0px`.
  - Landing : `.dec-hero` avec `linear-gradient(135deg, #0f1f4b 0%, #1e3a8a 42%, #1d4ed8 80%, #2563eb 100%)` et lueur radiale `rgba(147,197,253,0.3)` à 80% 64% ; boutons `.dec-btn-on-brand` et `.dec-btn-on-brand-outline`.
  - Navbar : `.dec-public-header` blanche avec ombre basse par défaut, `[data-overlay='true']` transparente sans ombre ; `PublicShell` calcule `overlay = pathname === '/' && !scrolled && !menuOpen` (seuil scrollY > 8) pour garder la navbar lisible quand le menu mobile est ouvert ; `Brand` accepte `tone='on-brand'`.
  - Cibles tactiles : 44px minimum appliqués dans `globals.css` et les contrôles (`Button`, `ActionButton`, `TextField`, `PasswordInput`, `InputClear`, `Tabs`, `DropdownMenuItem`, `SelectItem`, `ToastClose`, `Checkbox`, `Switch`, liens d'action, liens du pied de page, logo de l'espace, liens d'évitement au focus, actions de tableau).
  - Aucun changement dans `src/lib/decfast/`, les routes, permissions, libellés ou rôles attendus par les tests.
- **Réalisé** :
  - Refonte de `src/components/public/LandingView.tsx`, `src/components/layout/PublicShell.tsx`, `src/components/dashboard/DashboardShell.tsx`, `src/components/auth/AuthShell.tsx`, `src/app/globals.css` et `src/components/controls/*`.
  - Suppression de tous les arrondis et harmonisation des vues publiques, d'authentification, citoyennes et admin (42 fichiers modifiés au total, dont `CitizenHomeView`, `CitizenProfileView`, `AdminDashboardView`, `AdminRequestsView`, `AdminDocumentTypesView`, `AdminAgentsView`, `AdminAuditView`, `AdminSettingsView`, `AdminRequestDetailView`, `DocumentTypeEditorDialog`, `NewRequestView`, `CitizenRequestDetailView`, `CitizenNotificationsView`, `CatalogView`, `DocumentTypeView`, `VerificationView`, `not-found.tsx`, `theme-options.tsx`, `document-type-icon.tsx`, `request-parts.tsx`, `NotificationsBell`).
  - Suppression de la prop inutilisée `shape` de `Checkbox`.
- **Fichiers modifiés** : `README.md`, `src/app/globals.css`, `src/app/not-found.tsx`, `src/components/admin/*`, `src/components/auth/*`, `src/components/citizen/*`, `src/components/controls/*`, `src/components/dashboard/*`, `src/components/layout/*`, `src/components/public/*`, `src/components/shared/*`.
- **Validations** : `npx tsc --noEmit` OK, `npm run test` 72/72 (7 fichiers) OK, `npm run lint` 0 erreur (avertissements préexistants uniquement), `npm run build` OK (20 pages générées). Audit CDP public (8 routes en desktop 1440x900, tablette 768x1024, mobile 390x844) et authentifié (routes citoyennes et admin, dialogues, popovers, menus de compte, tiroirs mobiles) : `rounded=0` partout, aucun débordement horizontal, aucune erreur console hors 404 attendu sur `/page-inexistante`. Recherche statique : plus aucun `bg-white`, `bg-black`, `ring-offset-white`, `backdrop-filter`, `shadow-[0_`, ni élément HTML natif dans `src/**/*.tsx` ; seul `doc.roundedRect` du PDF subsiste.
- **Prochaine étape** : faire valider visuellement par le propriétaire puis commiter la refonte. Piste : surveiller les liens de référence du tableau admin (cible en ligne de 14px) et le champ de recherche (input interne 42px dans un conteneur cliquable de 44px) si une passe d'accessibilité plus stricte est demandée.
- **Points de vigilance** : ne pas réintroduire d'arrondis ni de classes de rayons non nulles ; conserver `overlay` désactivé quand le menu mobile est ouvert ; les contrôles ui-sdk mesurent parfois l'input interne à 42px dans un conteneur de 44px (c'est le conteneur cliquable qui compte) ; `Brand` a besoin de `tone='on-brand'` sur fond bleu ; ne jamais committer ni pousser sans demande explicite du propriétaire.

### 2026-12-26 : remplacement des éléments HTML natifs par les composants `@ui-sdk/react`

- **Objectif** : éliminer tous les éléments HTML natifs restants dans les vues (boutons, textarea, radios, file inputs, selects, inputs, details/summary) au profit des composants `@ui-sdk/react` existants ou de nouveaux wrappers partagés, sans refaire l'interface ni modifier la logique métier.
- **Décisions** :
  - `@ui-sdk/core/layer.css` importé avant Tailwind dans `src/app/globals.css`, `web.css` non importé ; popups ui-sdk rendus dans le top layer et stylés par les classes `.dec-*`.
  - Nouveaux wrappers partagés : `button.tsx` (`Button` avec `type="button"` par défaut, `pendingAnnouncement="Chargement"`), `textarea.tsx` (`Textarea` préfixant `.dec-field`), `radio.tsx` (`RadioGroup`, `Radio`, `RadioIndicator` avec indicateur sur `--surface`), `file-input.tsx` (`FileInput` exposant `inputLabel`, mutation DOM de l'input interne pour `aria-label` et `pointer-events:auto`, ré-export des sous-composants), `collapsible.tsx`.
  - Wrappers existants refondus sur ui-sdk en conservant leurs APIs et libellés : `TextField` (`InputGroup`/`Input`), `SelectField` (prop `id` ajoutée), `Checkbox`, `Switch`, `Tabs`, `Dialog`, `Popover`, `DropdownMenu`, `Toaster`, `ActionButton` (délègue le rendu à `Button` en conservant idle/pending/success/error).
  - Aucun changement dans `src/lib/decfast/`, les routes, permissions, textes de test ou comportements ; `FileInput` conserve la validation métier via `onValueChange`/`onReject`, les libellés `Fichier pour ...` / `Nouveau fichier pour ...` et les messages d'erreur existants.
- **Réalisé** :
  - Création de `button.tsx`, `textarea.tsx`, `radio.tsx`, `file-input.tsx`, `collapsible.tsx` et mise à jour de `src/components/controls/index.ts`.
  - Migration des contrôles existants dans `src/components/controls/` et des vues : `NewRequestView`, `CitizenRequestDetailView`, `CitizenNotificationsView`, `CitizenRequestsView`, `DocumentTypeEditorDialog`, `AdminSettingsView`, `AdminRequestDetailView`, `AdminDocumentTypesView`, `AdminRequestsView`, `AdminAuditView`, `AdminAgentsView`, `CatalogView`, `DocumentTypeView`, `PublicShell`, `DashboardShell`, `NotificationsBell`, `CitizenAuthView`, `PasswordInput`, `request-parts`.
  - Vérification par recherche : plus aucun `<button`, `<textarea`, `<select`, `<input`, `<details` ni `<summary>` dans `src/**/*.tsx`, plus de `bg-white`/`bg-black`/`shadow-[0_`/`ring-offset-white`/`backdrop-filter` dans `src`.
- **Fichiers modifiés** : `src/app/globals.css`, `src/components/controls/*` (15 composants + `index.ts`), les vues listées ci-dessus et `README.md`. Fichiers ajoutés : `button.tsx`, `collapsible.tsx`, `file-input.tsx`, `radio.tsx`, `textarea.tsx`.
- **Validations** : `npx tsc --noEmit` OK, `npm run test` 72/72 (7 fichiers) OK, `npm run lint` 0 erreur (avertissements préexistants uniquement, aucun nouveau), `npm run build` OK (20 pages). Contrôles CDP desktop 1440x900, tablette 768x1024 et mobile 390x844 sans débordement ni erreur console ; vérifications interactives des dialogues, du `Collapsible` « Accès test », de l'étape 3 de nouvelle demande (`Radio`, `FileInput`, input lié par `aria-label`) et de l'input fichier (`pointer-events: auto`).
- **Prochaine étape** : commiter la migration après validation du propriétaire, puis éventuellement étendre les tests d'intégration aux nouveaux contrôles.
- **Points de vigilance** : conserver les libellés et rôles attendus par les tests (`Fichier pour ...`, `Nouveau fichier pour ...`, boutons) ; ne pas réintroduire d'éléments HTML natifs dans les vues ; le wrapper `FileInput` s'appuie sur une ref et un `useLayoutEffect` pour exposer l'input interne, à conserver tant que ui-sdk ne fournit pas d'attribut d'accessibilité dédié ; le bouton de suppression `FileInputItemRemove` a pour nom accessible par défaut `Remove ${file.name}`.

### 2026-12-24 : harmonisation complète du design system et vérification responsive

- **Objectif** : auditer toute l'application et harmoniser l'interface (formulaires, boutons, dialogues, tableaux, alertes, navigation, états) dans un design system cohérent et minimaliste.
- **Réalisé** :
  - Refonte des jetons CSS et classes `.dec-*` dans `src/app/globals.css` (ajout de `--warning`, `--control-shadow`, `--knob-shadow`, `.dec-btn-on-brand`, `.dec-alert-*`, `.dec-ref-pill`, `.dec-file-trigger`, `.dec-table*`).
  - Mise à jour des primitives et constantes dans `src/components/layout/ui.tsx`.
  - Harmonisation des contrôles `src/components/controls/` : `action-button.tsx`, `text-field.tsx`, `select.tsx`, `dialog.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `checkbox.tsx`, `switch.tsx`, `tabs.tsx`, `toaster.tsx`.
  - Harmonisation des vues publiques, d'authentification, citoyen, admin et de `DashboardShell` / `AdminRequestDetailView` / `DocumentTypeEditorDialog`, avec suppression des palettes brutes, ombres inline et `bg-white`.
  - Corrections responsive : `grid-cols-1` et `min-w-0` sur les grilles personnalisées (accueil citoyen, profil, nouvelle demande, détail, paramètres admin, dashboard), boutons de paramètres admin qui passent à la ligne, barres de statut du dashboard admin passées sur les jetons.
  - Vérification headless Chrome desktop 1440x900, tablette 768x1024 et mobile 390x844 : aucun débordement horizontal détecté après corrections.
- **Validations** : `npx tsc --noEmit` OK, `npm run test` 72/72 OK, `npm run lint` 0 erreur, `npm run build` OK.
- **Commit réalisé par le propriétaire** : `84a376d` - `Harmonisation complète de l'interface DEC Fast avec le design system centralisé et correction des débordements mobiles`.
- **Prochaine étape** : aucune tâche fonctionnelle engagée. Pistes non commencées : intégration Supabase (Auth, Postgres, Storage), routes API serveur, tests E2E Playwright éventuels, audit accessibilité complémentaire.
- **Points de vigilance** : conserver les règles du design system ; ne pas réintroduire de classes de couleurs brutes ; vérifier systématiquement les trois viewports après toute modification visuelle.

### 2026-12-24 : mise en place de la mémoire de reprise

- **Objectif** : garantir la continuité du travail entre sessions et entre agents IA.
- **Réalisé** : réécriture de `README.md` comme document unique de reprise (règles impératives, état, comptes, architecture, design system, tests, limites, journal). Ajout des règles de mise à jour obligatoire du README dans les instructions globales et dans `AGENTS.md`.
- **Validations** : relecture cohérence uniquement, aucun changement de code applicatif.
- **Prochaine étape** : reprendre la première tâche demandée par le propriétaire en consultant ce journal et en ajoutant une nouvelle entrée à la fin.

## 11. Fichiers clés à connaître

- `src/app/globals.css` : source du design system (jetons + classes).
- `src/components/layout/ui.tsx` : primitives partagées et constantes de classes.
- `src/components/layout/PublicShell.tsx`, `src/components/dashboard/DashboardShell.tsx` : coquilles et navigations (navbar overlay sur la landing, footer public à grand mot-symbole, liens d'évitement 44px au focus).
- `src/components/public/LandingView.tsx` : landing refondue (héros bleu plein, aperçu de suivi à 6 segments, section FAQ `/#faq`).
- `src/components/motion/RevealMotion.tsx` : révélation GSAP coordonnée à `IntersectionObserver` pour titres, paragraphes et blocs `data-reveal`.
- `src/components/shared/step-rail.tsx` : indicateur d'étapes partagé (terminée, courante, à venir).
- `src/components/controls/` : bibliothèque de contrôles fondés sur `@ui-sdk/react` (wrapper `FileInput` avec `inputLabel`, `Radio`, `Button`, etc.).
- `src/lib/decfast/service.ts`, `workflow.ts`, `permissions.ts`, `validation.ts`, `seed.ts`, `types.ts` : domaine métier.
- `src/components/providers/AppProvider.tsx` : état global, persistance `localStorage`, actions.
- `src/components/admin/`, `src/components/citizen/`, `src/components/public/`, `src/components/auth/` : vues par espace.
- `src/lib/decfast/__tests__/` et `src/components/**/__tests__/` : tests existants.
- `DEC_Fast_brief.md` : cadrage fonctionnel d'origine.
- `AGENTS.md` : règles Next.js générées automatiquement et rappel des règles projet.

## 12. Dépannage rapide

- **Port 3000 occupé** : vérifier `http://localhost:3000` avant de lancer `npm run dev`. Après un `npm run build` pendant que le serveur dev tourne, vérifier que le serveur répond encore ; sinon relancer `npm run dev`.
- **Données incohérentes ou anciennes** : vider la clé `decfast-state-v2` du `localStorage` ou se reconnecter en admin puis « Réinitialiser les données ».
- **Session figée sur un mauvais rôle** : supprimer `decfast-state-v2` puis se reconnecter avec le compte voulu.
- **Erreur de build Next.js** : relire la sortie, corriger TypeScript d'abord, relancer les validations séparément.
- **`AGENTS.md` modifié par Next.js** : comportement normal de `next dev` ; les blocs gérés par Next.js peuvent être régénérés, le contenu projet en dessous doit être conservé.
- **Encodage sous PowerShell Windows** : lire les fichiers avec un outil UTF-8 ; éviter `Set-Content` sans préciser l'encodage.
