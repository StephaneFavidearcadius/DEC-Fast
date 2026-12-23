# DEC Fast

**MVP de démonstration** d'une plateforme de demande et de suivi de diplômes et attestations scolaires, inspirée du cahier des charges `DEC_Fast_brief.md`.

> **Avertissement** : DEC Fast est un projet indépendant de démonstration. Il n'est pas un service officiel de la DEC, de l'ANIP ou de l'État béninois. Toutes les données (identités, NPI, demandes, pièces, documents) sont fictives. Aucun SMS réel n'est envoyé, aucun paiement n'est effectué et aucun document officiel n'est délivré. Les PDF produits portent la mention `DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE`.

## Fonctionnalités

- **Site public** : accueil, catalogue des types de documents (CEP, BEPC, Attestation de réussite, Relevé de notes), fiche détaillée par document (conditions, informations demandées, pièces requises), page de vérification publique.
- **Authentification citoyen de démonstration** : NPI fictif à 13 chiffres puis code OTP de test communiqué à l'écran. Réponses neutres, limitation des tentatives et des demandes de code.
- **Espace citoyen** : tableau de bord, création de demande en 4 étapes (type de document, formulaire adapté au type, mode de récupération et pièces fictives, récapitulatif), brouillon local, liste et détail des demandes, ajout de pièces en cas de complément, historique, observations, notifications, téléchargement du PDF de démonstration, profil.
- **Back-office** : tableau de bord d'indicateurs calculés sur les données, file des demandes avec recherche, filtres (statut, type, période), tri et pagination, détail de dossier (informations, pièces à vérifier ou non conformes, commentaires internes ou visibles du citoyen, historique, actions de workflow, émission ou révocation du document de démonstration), gestion des types de documents, gestion des comptes agents avec rôles et permissions, journal d'audit, paramètres fonctionnels et réinitialisation de la démonstration.
- **Workflow administratif** : statuts `submitted`, `under_review`, `additional_info_required`, `processing`, `document_preparation`, `available`, `completed`, `rejected`. Les transitions sont contrôlées par une fonction métier dédiée, chaque changement crée une entrée d'historique et un événement d'audit.
- **Document de démonstration** : PDF généré dans le navigateur (jsPDF + QR code), référence unique `DEC-DOC-...`, jeton de vérification opaque, page publique limitée qui n'affiche aucune donnée personnelle sensible (ni nom, ni NPI, ni date de naissance, ni coordonnées).
- **Interface** : thème clair unique (aucun mode sombre), page d'accueil blanche, barre latérale repliable, tiroir mobile, contrôles plats et natifs dans `src/components/controls` (aucun canvas, aucun `backdrop-filter`, aucun effet de verre), accent bleu `#2563EB`, police Urbanist, logo et favicon DEC Fast. Les accès de test sont rappelés dans un panneau discret « Accès test » du pied de page public.

## Stack réellement utilisée

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- React Hook Form et Zod pour les formulaires et la validation
- Contrôles plats et natifs dans `src/components/controls` (remplacement du kit `liquid-glass`, supprimé)
- `jspdf` et `qrcode` pour le PDF de démonstration
- Vitest, Testing Library et jsdom pour les tests
- oxlint pour le lint

## Prérequis

- Node.js 22 ou plus récent
- npm

## Installation et démarrage

```bash
npm install
npm run dev
```

L'application est disponible sur `http://localhost:3000`.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Next.js |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production après build |
| `npm run lint` | Lint avec oxlint |
| `npm run typecheck` | Vérification TypeScript (`tsc --noEmit`) |
| `npm run test` | Tests Vitest (unitaires et composants) |
| `npm run test:watch` | Tests en mode surveillance |

## Comptes et instructions de test

Toutes les valeurs ci-dessous sont fictives et réservées à la démonstration.

### Citoyens

| NPI fictif | Titulaire | Particularités |
|---|---|---|
| `9900000000001` | Awa KOFFI | 4 demandes préchargées : BEPC disponible avec PDF de démonstration, CEP à vérifier, Attestation en complément requis, Relevé rejetée |
| `9900000000002` | Kossi ADJOVI | 4 demandes préchargées : Relevé soumise, BEPC en traitement, CEP en préparation, Attestation terminée avec document de démonstration disponible |

1. Aller sur `/connexion` (ou cliquer sur « Commencer une demande »).
2. Saisir un NPI fictif ci-dessus.
3. Cliquer sur « Recevoir le code OTP de test ». Aucun SMS n'est envoyé : le code de test s'affiche à l'écran (par défaut `135790`).
4. Saisir le code puis cliquer sur « Se connecter ».

### Agents et administrateur

| Rôle | Adresse e-mail | Mot de passe | Périmètre |
|---|---|---|---|
| Agent administratif | `agent@decfast.demo` | `DecFast2026!` | Lecture, prise en charge, vérification des pièces, transitions, commentaires, émission de document. Pas de révocation, ni gestion des types, comptes, audit ou paramètres |
| Administrateur | `admin@decfast.demo` | `DecFast2026!` | Toutes les permissions, y compris révocation, types de documents, comptes agents, audit et paramètres |

Les identifiants de test sont rappelés dans le panneau discret « Accès test » du pied de page public. Après 5 échecs, le compte est temporairement verrouillé (throttling de démonstration). Côté citoyen, les demandes de code sont limitées (5 par fenêtre de 10 minutes, 30 secondes entre deux demandes) et un code est invalidé après 5 tentatives.

### Document de démonstration à vérifier

- Référence : `DEC-DOC-2026-8K3M2P` (Awa KOFFI) - jeton : `Vf9xK2mQ7pL4tR8sN3wZ6yB1`
- Référence : `DEC-DOC-2026-5R7T1W` (Kossi ADJOVI) - jeton : `Kp3Lm8Rt2Xv6Qn9Zs4Hc7Jd1`
- Page publique : `/verification-document` (saisie libre) ou `/verification-document/Vf9xK2mQ7pL4tR8sN3wZ6yB1`

La vérification n'affiche que le type générique, la référence du document, la référence de la demande, la date d'émission et l'état de validité.

### Réinitialiser la démonstration

Les données sont stockées dans le `localStorage` du navigateur sous la clé `decfast-state-v2`. Un administrateur connecté peut tout réinitialiser depuis `/admin/parametres` (« Réinitialiser les données »). Effacer les données du site dans le navigateur produit le même effet.

## Architecture

```text
src/
├── app/                         Routes Next.js (App Router)
│   ├── (public)/                Accueil, catalogue, fiches document, vérification
│   ├── (auth)/                  Connexion citoyen, connexion agent
│   ├── (citoyen)/citoyen/       Espace citoyen (tableau de bord, demandes, notifications, profil)
│   ├── (admin)/admin/           Back-office (tableau de bord, demandes, types, agents, audit, paramètres)
│   ├── layout.tsx               Métadonnées, thème clair unique, AppProvider
│   ├── globals.css              Jetons de design, thème clair, styles plats
│   └── not-found.tsx            Page 404
├── components/
│   ├── providers/AppProvider.tsx  État applicatif, persistance localStorage, actions asynchrones
│   ├── controls/                Contrôles plats natifs (boutons, champs, dialogues, onglets, toasts)
│   ├── layout/                  Coquilles publique, citoyen et admin, navigation, primitives UI
│   ├── public/                  Vues publiques
│   ├── auth/                    Vues d'authentification
│   ├── citizen/                 Vues de l'espace citoyen
│   └── admin/                   Vues du back-office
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

## Tests

```bash
npm run test
```

Les tests couvrent :

- `src/lib/decfast/__tests__/auth.test.ts` : parcours NPI + OTP, neutralité des erreurs, limitation des tentatives, connexion agent, verrouillage, gestion des comptes.
- `src/lib/decfast/__tests__/requests.test.ts` : création de demande, isolation entre citoyens, validation serveur, pièces, commentaires, notifications, droits.
- `src/lib/decfast/__tests__/workflow.test.ts` : transitions valides et invalides, motifs obligatoires, émission et révocation, audit, paramètres.
- `src/lib/decfast/__tests__/validation.test.ts` : schémas de formulaire et validation des fichiers.
- `src/lib/decfast/__tests__/pdf.test.ts` : modèle PDF, mention de démonstration, nom de fichier, refus des documents révoqués, page de vérification.
- `src/components/auth/__tests__/auth-views.test.tsx` : vues de connexion citoyen (NPI, OTP correct ou erroné) et agent.
- `src/components/citizen/__tests__/NewRequestView.test.tsx` : assistant de dépôt en 4 étapes, validations par étape, pièces obligatoires, format refusé, soumission et création de la référence.

## Variables d'environnement

Le MVP actuel fonctionne sans aucun backend externe : **aucune variable d'environnement n'est requise** pour `npm run dev`, `npm run build` ou le déploiement.

Le fichier `.env.example` contient les variables prévues pour une future intégration Supabase (Auth, PostgreSQL, Storage). Elles ne sont pas consommées par le code actuel :

- `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clés publiques côté navigateur.
- `SUPABASE_SERVICE_ROLE_KEY` : strictement serveur, jamais préfixée `NEXT_PUBLIC_`, jamais exposée au navigateur.
- `NEXT_PUBLIC_APP_URL` : URL publique de l'application, utilisée pour construire les liens de vérification.

Ne jamais committer `.env.local` ni de secret réel.

## Déploiement

Le projet est un site Next.js sans dépendance serveur : il peut être déployé tel quel sur Vercel.

```bash
npm run build
npm run start
```

Sur Vercel, importer le dépôt GitHub, conserver les réglages Next.js par défaut (`npm run build`) et ne définir aucune variable d'environnement pour cette version de démonstration. Les données étant stockées dans le navigateur de chaque visiteur, chaque déploiement démarre avec le jeu de données fictif de `src/lib/decfast/seed.ts`.

## Limites connues du MVP

- **Pas de backend Supabase dans cette version** : l'authentification, les rôles, les permissions, le workflow, l'audit et la persistance sont simulés côté application et stockés dans le `localStorage` du navigateur (clé `decfast-state-v2`). Les contrôles d'accès du service protègent la logique de démonstration, mais ne constituent pas une barrière de sécurité serveur. Les migrations SQL, politiques RLS, bucket privé et Supabase Auth restent à implémenter pour une version connectée.
- **Aucune route API** (`src/app/api`) n'est implémentée : toutes les opérations passent par le service côté client et `AppProvider`.
- **Persistance locale** : les données ne sont pas partagées entre appareils ni entre navigateurs et disparaissent si le stockage du navigateur est effacé. Le bouton de réinitialisation du back-office restaure le jeu de données fictif.
- **Pièces justificatives** : seules les métadonnées sont enregistrées ; aucun fichier n'est stocké ni téléchargeable. Les pièces préchargées et téléversées portent la mention fictive.
- **PDF de démonstration** : généré et téléchargé dans le navigateur, sans signature électronique ni valeur officielle. Le QR code pointe vers la page de vérification de l'application.
- **Sécurité de démonstration** : l'OTP de test est fixe et affiché à l'écran ; les mots de passe des comptes agents sont des constantes de démonstration. Aucun envoi de SMS, e-mail ou notification externe n'est effectué.
- **Hors périmètre** : paiement ou Mobile Money, vérification réelle d'identité ou de diplôme, connexion à l'ANIP, à la DEC ou à une base officielle, livraison ou retrait physiques (modes configurables mais non opérationnels), signature électronique officielle.
- **Qualité** : les tests Vitest et Testing Library sont fournis ; Playwright et Lighthouse ne sont pas installés ni exécutés dans cette version. La vérification visuelle a été réalisée manuellement en thème clair, sur les principaux parcours (connexion citoyen et agent, création de demande, traitement d'un dossier, vérification publique, page 404), l'absence d'erreurs console et l'absence de débordement horizontal en vue bureau. Le rendu mobile repose sur les classes responsive et le tiroir de navigation, sans test sur appareil réel.
- **Écarts assumés par rapport au brief** : shadcn/ui, Lucide, TanStack Query, Supabase et Playwright ne sont pas utilisés ; l'interface s'appuie sur les contrôles plats de `src/components/controls` (icônes Hugeicons) et sur l'état local décrit ci-dessus.
