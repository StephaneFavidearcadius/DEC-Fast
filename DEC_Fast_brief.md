# DEC Fast - Cahier des charges et brief technique pour agent IA

**Version :** 1.0  
**Type :** MVP indépendant de démonstration  
**Contexte :** projet de démonstration dans le cadre d'une candidature de développeur web junior front-end à l'ANIP (Bénin).

---

## 1. Présentation du projet

### 1.1 Nom

**DEC Fast**

### 1.2 Objectif

DEC Fast est une plateforme numérique destinée à simplifier le parcours de demande et de suivi des diplômes et attestations scolaires.

La plateforme doit permettre à un citoyen de :

- consulter les types de documents proposés ;
- s'identifier à l'aide d'un NPI fictif et d'un OTP de démonstration ;
- créer une demande de document ;
- renseigner les informations nécessaires ;
- transmettre des pièces justificatives fictives ;
- soumettre sa demande ;
- suivre l'évolution de son dossier ;
- consulter les observations éventuelles de l'administration ;
- récupérer un document PDF de démonstration lorsqu'il est déclaré disponible.

Un espace d'administration doit permettre aux agents de consulter, vérifier et traiter les demandes.

### 1.3 Positionnement et limites institutionnelles

DEC Fast est un **projet indépendant de démonstration**. Il ne s'agit pas d'un service officiel de la DEC, de l'ANIP ou de l'État béninois.

Le MVP :

- ne se connecte à aucun système gouvernemental ;
- n'interroge aucune base de données officielle ;
- ne vérifie pas réellement l'identité d'un citoyen ;
- ne délivre aucun diplôme ou document administratif officiel ;
- n'utilise pas de données personnelles réelles ;
- ne doit pas utiliser de logo, identité ou marque institutionnelle sans autorisation.

Toutes les données, identités, demandes, pièces et documents doivent être fictifs. L'interface et la documentation doivent clairement identifier les fonctions simulées.

### 1.4 Objectif de démonstration

Le MVP doit démontrer un parcours métier complet et fonctionnel, et non une simple maquette statique :

1. authentification de démonstration ;
2. création d'une demande ;
3. transmission de justificatifs fictifs ;
4. suivi du dossier ;
5. traitement par un agent ;
6. décision administrative simulée ;
7. génération et consultation d'un document PDF de démonstration ;
8. traçabilité des actions importantes.

---

## 2. Utilisateurs et rôles

### 2.1 Citoyen

Un citoyen peut :

- s'authentifier avec un NPI de démonstration ;
- consulter les types de documents disponibles ;
- créer une demande ;
- consulter uniquement ses propres demandes ;
- ajouter les pièces justificatives demandées ;
- consulter le statut et l'historique de ses demandes ;
- lire les observations de l'administration ;
- télécharger le document de démonstration lorsqu'il est disponible ;
- consulter ses notifications ;
- terminer sa session.

### 2.2 Agent administratif

Un agent peut, selon ses permissions :

- consulter les demandes accessibles à son service ;
- rechercher et filtrer les demandes ;
- ouvrir le détail d'une demande ;
- consulter les informations et justificatifs transmis ;
- demander des pièces complémentaires ;
- accepter ou rejeter une demande avec un motif ;
- faire progresser une demande dans son workflow ;
- déclarer un document de démonstration disponible ;
- consulter l'historique et les actions effectuées sur un dossier.

### 2.3 Administrateur

L'administrateur peut :

- gérer les comptes agents ;
- attribuer les rôles et permissions ;
- gérer les types de documents ;
- configurer les pièces requises ;
- gérer les paramètres fonctionnels du MVP ;
- consulter les journaux d'audit.

Les permissions doivent être contrôlées côté serveur. Masquer un bouton dans l'interface ne constitue pas un contrôle d'accès suffisant.

---

## 3. Périmètre fonctionnel du MVP

### 3.1 Inclus

- Site public de présentation du service.
- Catalogue des types de documents configurés.
- Authentification citoyen de démonstration : NPI fictif + OTP de test.
- Authentification des agents.
- Espace citoyen.
- Création et soumission d'une demande.
- Formulaire adapté au type de document.
- Téléversement de fichiers fictifs.
- Liste et détail des demandes.
- Workflow de traitement administratif.
- Commentaires et demandes de pièces complémentaires.
- Historique des statuts.
- Notifications internes à l'application.
- Back-office administratif.
- Génération d'un PDF clairement marqué comme document de démonstration.
- Référence de démonstration et page de vérification limitée.
- Contrôle d'accès, RLS, audit et tests essentiels.

### 3.2 Hors périmètre

Ne pas développer ni simuler comme s'ils étaient opérationnels :

- envoi de SMS réels ;
- fournisseur SMS payant ;
- connexion réelle à l'ANIP ;
- connexion à une base officielle d'examens ou de diplômes ;
- vérification réelle du NPI ;
- paiement réel ou Mobile Money ;
- signature électronique officielle ;
- délivrance d'un diplôme ou d'une attestation officielle ;
- livraison physique réelle ;
- intégration à des systèmes administratifs existants.

Le paiement, les frais et les quittances peuvent être représentés dans le modèle de données pour une évolution ultérieure, mais aucune transaction réelle n'est à effectuer dans le MVP.

---

## 4. Parcours utilisateur

### 4.1 Parcours public

1. Le visiteur arrive sur la page d'accueil.
2. Il comprend la fonction de DEC Fast et les limites de la démonstration.
3. Il consulte les types de documents disponibles.
4. Il consulte les conditions et pièces nécessaires pour un type de document.
5. Il choisit de commencer une demande.
6. Il est dirigé vers l'authentification citoyen.

### 4.2 Authentification citoyen : NPI + OTP de démonstration

Le parcours cible à long terme est inspiré du principe suivant : le citoyen saisit son NPI, puis un code est envoyé au numéro de téléphone déjà enregistré auprès de l'autorité compétente.

**Dans le MVP, ce parcours est uniquement simulé avec les fonctions de test de Supabase Auth. Aucun SMS réel ne doit être envoyé.**

Flux demandé :

1. Le citoyen saisit un NPI fictif.
2. Une route serveur valide le format et recherche la correspondance dans les données de démonstration.
3. Le serveur récupère le compte Auth et le numéro de test associé.
4. Le serveur déclenche le mécanisme OTP de test configuré dans Supabase Auth.
5. L'interface indique explicitement qu'il s'agit d'une authentification de démonstration et qu'aucun SMS réel n'est envoyé.
6. Le citoyen saisit le code de test communiqué dans les instructions de démonstration.
7. Supabase Auth valide le code et une session est créée.
8. Le citoyen accède à son espace.

Contraintes de sécurité :

- Ne jamais demander au citoyen de choisir librement un numéro de téléphone de destination.
- Ne jamais exposer le numéro complet associé au compte.
- Ne jamais confirmer si un NPI réel existe.
- Utiliser des réponses neutres pour éviter l'énumération des comptes.
- Limiter les tentatives et les demandes de code.
- Ne pas inventer un système OTP cryptographique personnalisé si Supabase Auth peut gérer le flux de test.
- Le NPI n'est pas un secret et sa connaissance ne prouve pas l'identité.
- Le NPI fictif doit être associé côté serveur à un utilisateur Auth de test.
- Supabase Auth ne gère pas nativement le NPI comme identifiant métier : le mapping doit être implémenté côté serveur.
- Ne jamais placer `SUPABASE_SERVICE_ROLE_KEY` dans le navigateur.

Prévoir un compte citoyen de démonstration documenté dans le README, avec NPI fictif et instructions OTP de test. Ne pas utiliser de vraies coordonnées.

### 4.3 Tableau de bord citoyen

Le tableau de bord doit afficher :

- un résumé du compte ;
- le nombre de demandes en cours ;
- le nombre de demandes terminées ;
- les demandes récentes ;
- leur référence ;
- leur type de document ;
- leur date de création ;
- leur statut ;
- les actions possibles.

Le citoyen ne doit jamais pouvoir consulter les demandes d'un autre compte en modifiant un identifiant dans l'URL ou une requête.

### 4.4 Création d'une demande

Étapes :

1. Choix du type de document.
2. Présentation des conditions et pièces requises.
3. Saisie des informations demandées.
4. Téléversement des justificatifs requis.
5. Affichage d'un récapitulatif.
6. Validation par le citoyen.
7. Soumission côté serveur.
8. Création d'une référence unique de demande.
9. Affichage d'une confirmation.

Les champs du formulaire doivent être définis par type de document et validés côté serveur. Ne pas supposer que tous les documents exigent les mêmes informations.

Exemples de types à prévoir comme données de démonstration : CEP et BEPC. Les types doivent être configurables et non codés en dur dans plusieurs composants.

Les champs possibles, à adapter selon le type :

- nom ;
- prénoms ;
- date de naissance ;
- lieu de naissance ;
- année d'obtention ;
- établissement ou centre d'examen ;
- informations complémentaires pertinentes.

N'utiliser que des valeurs fictives dans les données de seed.

### 4.5 Pièces justificatives

Le système doit permettre de téléverser des fichiers de démonstration.

Exigences :

- stockage dans un bucket Supabase Storage privé ;
- contrôle des extensions et types MIME autorisés ;
- limite de taille configurable ;
- noms de fichiers générés côté serveur ou normalisés de manière sûre ;
- interdiction de rendre les fichiers publiquement accessibles ;
- accès via URL signée à durée limitée après vérification des permissions ;
- vérification de l'appartenance du fichier à la demande ;
- possibilité de marquer une pièce comme reçue, à remplacer ou validée ;
- ne jamais utiliser de véritables pièces d'identité ou documents personnels dans le MVP.

### 4.6 Suivi d'une demande

Le détail d'une demande doit afficher :

- référence ;
- type de document ;
- date de soumission ;
- statut actuel ;
- informations communiquées ;
- pièces jointes ;
- historique chronologique des statuts ;
- observations de l'administration ;
- éventuelles pièces complémentaires attendues ;
- mode de récupération lorsqu'il est applicable ;
- document PDF de démonstration lorsqu'il est disponible.

### 4.7 Notifications

Pour le MVP, utiliser uniquement des notifications internes à l'application.

Événements pouvant déclencher une notification :

- demande soumise ;
- dossier pris en charge ;
- pièce complémentaire demandée ;
- demande acceptée ;
- demande rejetée ;
- document de démonstration disponible.

Ne pas intégrer de SMS, WhatsApp ou email transactionnel dans le périmètre initial.

---

## 5. Workflow administratif

### 5.1 Statuts

Utiliser des valeurs techniques stables, par exemple :

| Valeur technique | Libellé fonctionnel | Signification |
|---|---|---|
| `submitted` | Soumise | La demande vient d'être reçue |
| `under_review` | À vérifier | En attente ou en cours de vérification |
| `additional_info_required` | Complément requis | Le citoyen doit fournir des informations ou pièces |
| `processing` | En traitement | La demande est prise en charge |
| `document_preparation` | En préparation | Le document de démonstration est en préparation |
| `available` | Disponible | Le document de démonstration est accessible |
| `completed` | Terminée | Le parcours de délivrance simulé est terminé |
| `rejected` | Rejetée | La demande a été refusée avec un motif |

Les transitions doivent être contrôlées par une fonction métier côté serveur. Ne pas permettre au client de choisir directement n'importe quel statut.

### 5.2 Actions d'un agent

Un agent autorisé peut :

- prendre en charge un dossier ;
- ajouter une observation ;
- demander une pièce complémentaire avec un motif explicite ;
- marquer une pièce comme vérifiée ou non conforme ;
- accepter une demande ;
- rejeter une demande avec un motif obligatoire ;
- faire passer le dossier en préparation ;
- rendre le document de démonstration disponible ;
- clôturer le dossier.

Chaque action doit vérifier :

- l'identité de l'agent ;
- son rôle et ses permissions ;
- le statut actuel ;
- la validité de la transition ;
- les données requises pour cette action.

### 5.3 Historique

Chaque changement de statut doit créer une entrée immuable dans l'historique :

- demande concernée ;
- ancien statut ;
- nouveau statut ;
- auteur de l'action ;
- date et heure ;
- commentaire ou motif éventuel.

Ne pas écraser l'historique précédent.

---

## 6. Modes de récupération

Prévoir trois modes configurables :

1. **Téléchargement numérique** : mode privilégié pour le scénario cible.
2. **Livraison physique** : uniquement si un service autorisé est disponible.
3. **Retrait physique** : lorsque la présence du citoyen est nécessaire.

Dans le MVP, seul le téléchargement d'un **PDF de démonstration** est réellement implémenté.

Ne pas présenter ce PDF comme un document officiel. Il doit comporter une mention visible telle que « DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE ».

### Vérification du PDF de démonstration

Prévoir :

- une référence unique ;
- un identifiant de vérification non prévisible ;
- un QR code pointant vers une page de vérification limitée ;
- une page publique qui ne révèle aucune donnée personnelle sensible ;
- un état de validité de démonstration.

Un QR code ne constitue pas à lui seul une signature électronique ni une preuve de validité juridique. Toute délivrance officielle future dépendra de l'autorité compétente, de ses procédures et des mécanismes juridiques applicables.

---

## 7. Back-office

### 7.1 Tableau de bord

Indicateurs possibles :

- total des demandes ;
- demandes soumises ;
- demandes à vérifier ;
- demandes en traitement ;
- demandes terminées ;
- demandes rejetées.

Les indicateurs doivent provenir de la base de données, pas de valeurs statiques.

### 7.2 Liste des demandes

Fonctionnalités :

- pagination côté serveur ;
- recherche par référence ;
- filtres par type de document ;
- filtres par statut ;
- filtres par période ;
- tri ;
- accès au détail selon les permissions.

### 7.3 Détail d'une demande

Afficher les informations utiles à la vérification, les justificatifs, l'historique, les commentaires et les actions autorisées.

Les données sensibles ne doivent être visibles qu'aux agents autorisés.

### 7.4 Gestion des types de documents

Un administrateur doit pouvoir configurer :

- nom du document ;
- description ;
- disponibilité ;
- champs du formulaire ;
- pièces requises ;
- frais indicatifs si le scénario les utilise ;
- modes de récupération autorisés.

Ne pas afficher de frais comme s'ils étaient officiels. Pour le MVP, les frais peuvent être omis ou explicitement présentés comme données fictives.

### 7.5 Gestion des agents

Prévoir des rôles et permissions explicites. Éviter un simple booléen `is_admin` comme unique mécanisme d'autorisation si plusieurs niveaux d'accès sont nécessaires.

---

## 8. Stack technique retenue

Utiliser les technologies suivantes, sans ajouter de dépendances majeures sans justification.

### Frontend

- **Next.js App Router**
- **React**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **Lucide** pour les icônes

### Formulaires et validation

- **React Hook Form**
- **Zod**

### Données et état

- **TanStack Query** pour les données serveur, le cache, les mutations et les états de chargement.
- État React local pour les états locaux simples.
- Ne pas ajouter Zustand ou Redux Toolkit sans besoin concret démontré.

### Backend et infrastructure

- **Next.js Route Handlers** pour les endpoints serveur.
- **Supabase Auth** pour l'authentification.
- **Supabase PostgreSQL** pour la base de données.
- **Supabase Storage** pour les fichiers privés.
- **Vercel** pour l'hébergement et le déploiement.
- **GitHub** pour le versionnement.

### Tests et qualité

- **Vitest** pour les tests unitaires.
- **React Testing Library** pour les tests de composants.
- **Playwright** pour les tests de parcours de bout en bout.
- **Lighthouse** pour les audits de performance et d'accessibilité.

### À ne pas ajouter par défaut

- Redux Toolkit ;
- Zustand ;
- Express ;
- NestJS ;
- backend Python séparé ;
- Prisma ou Drizzle en plus des outils Supabase sans raison architecturale ;
- fournisseur SMS ;
- service de paiement ;
- service de notification externe.

Éviter les doublons et les abstractions prématurées.

---

## 9. Architecture applicative

### 9.1 Principes

- Next.js gère l'interface et les opérations serveur du MVP.
- Les opérations sensibles sont exécutées côté serveur.
- Les règles métier ne doivent pas être uniquement implémentées dans les composants React.
- Supabase Auth gère les sessions.
- PostgreSQL stocke les données métier.
- RLS constitue une couche de protection supplémentaire.
- Storage reste privé.
- Les permissions sont vérifiées côté serveur et dans la base lorsque c'est pertinent.

### 9.2 Organisation de code proposée

```text
dec-fast/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── citoyen/
│   │   ├── admin/
│   │   ├── verification-document/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── authentication/
│   │   ├── citizens/
│   │   ├── document-types/
│   │   ├── requests/
│   │   ├── request-documents/
│   │   ├── administration/
│   │   ├── notifications/
│   │   └── issued-documents/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── validations/
│   │   ├── permissions/
│   │   └── utils/
│   ├── server/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── actions/
│   └── types/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── tests/
├── .env.example
├── README.md
└── package.json
```

Cette structure est indicative. L'agent peut l'ajuster si une organisation plus simple et cohérente est préférable. Ne pas créer des dossiers ou couches vides uniquement pour suivre l'arborescence.

### 9.3 Séparation des responsabilités

- `app/` : routes, layouts et pages.
- `components/` : composants partagés.
- `features/` : composants et logique propres aux domaines métier.
- `lib/` : utilitaires et configuration partagés.
- `server/` : logique métier exécutée exclusivement côté serveur.
- `supabase/migrations/` : migrations SQL versionnées.
- `tests/` : tests automatisés.

---

## 10. Modèle de données initial

Concevoir un schéma relationnel normalisé. Les noms ci-dessous sont indicatifs mais les relations et contraintes doivent être définies explicitement.

### 10.1 `profiles`

Profil applicatif associé à un utilisateur Supabase Auth.

Champs possibles :

- `id` : UUID, clé primaire et référence à `auth.users.id` ;
- `first_name` ;
- `last_name` ;
- `role` ou référence à une table de rôles ;
- `created_at` ;
- `updated_at`.

Ne pas stocker inutilement des informations personnelles.

### 10.2 `citizen_identities`

Correspondance de démonstration entre un NPI fictif et un compte Auth.

Champs possibles :

- `id` ;
- `profile_id` ;
- `npi_demo` : valeur fictive, unique ;
- `auth_user_id` ;
- `created_at`.

Ne jamais utiliser de NPI réel dans les seeds.

### 10.3 `roles` et `permissions`

Modèle de rôles et permissions pour les agents et administrateurs. Les citoyens doivent disposer d'un accès limité à leurs propres ressources.

### 10.4 `document_types`

- `id` ;
- `code` ;
- `name` ;
- `description` ;
- `is_active` ;
- `form_schema` ou configuration structurée validée ;
- `required_documents` ou relation dédiée ;
- `allowed_retrieval_methods` ;
- `created_at` ;
- `updated_at`.

Éviter de faire confiance à un schéma JSON arbitraire envoyé par le navigateur. La configuration doit être validée.

### 10.5 `requests`

- `id` ;
- `reference` : référence publique unique non séquentielle ou difficile à deviner ;
- `citizen_id` ;
- `document_type_id` ;
- `status` ;
- `submitted_data` : données métier validées ;
- `retrieval_method` ;
- `submitted_at` ;
- `created_at` ;
- `updated_at`.

La référence publique ne doit pas être un UUID utilisé comme unique mécanisme d'autorisation. Toute consultation doit aussi vérifier les droits.

### 10.6 `request_documents`

- `id` ;
- `request_id` ;
- `document_requirement_code` ;
- `storage_path` ;
- `original_filename` nettoyé ;
- `mime_type` ;
- `file_size` ;
- `status` ;
- `uploaded_by` ;
- `created_at`.

Ne pas stocker de lien public permanent vers les pièces.

### 10.7 `request_status_history`

- `id` ;
- `request_id` ;
- `from_status` ;
- `to_status` ;
- `changed_by` ;
- `comment` ;
- `created_at`.

### 10.8 `request_comments`

- `id` ;
- `request_id` ;
- `author_id` ;
- `body` ;
- `visibility` ;
- `created_at`.

Séparer si nécessaire les notes internes des observations visibles par le citoyen.

### 10.9 `issued_documents`

- `id` ;
- `request_id` ;
- `document_reference` ;
- `verification_token_hash` ou identifiant de vérification opaque ;
- `storage_path` ;
- `is_demo_document` ;
- `issued_at` ;
- `revoked_at`.

Le PDF du MVP doit être clairement marqué comme document de démonstration.

### 10.10 `notifications`

- `id` ;
- `user_id` ;
- `type` ;
- `title` ;
- `body` ;
- `read_at` ;
- `created_at`.

### 10.11 `audit_logs`

- `id` ;
- `actor_id` ;
- `action` ;
- `resource_type` ;
- `resource_id` ;
- `metadata` filtrée des secrets et données sensibles ;
- `created_at`.

Les journaux doivent être protégés contre les modifications ordinaires par les utilisateurs applicatifs.

### 10.12 Paiements futurs

Une table `payments` pourra être ajoutée ultérieurement si le périmètre évolue. Aucun paiement réel ne doit être développé dans cette version.

---

## 11. Sécurité

La sécurité doit être intégrée dès le début, pas ajoutée à la fin.

### 11.1 Authentification et sessions

- Utiliser Supabase Auth.
- Configurer correctement les cookies et le renouvellement de session selon les recommandations Supabase/Next.js en vigueur.
- Protéger les routes privées côté serveur.
- Vérifier la session dans les opérations serveur.
- Ne pas se fier uniquement à un état client ou à un middleware pour autoriser une opération sensible.
- Ne pas placer de secret dans le code client ou dans une variable `NEXT_PUBLIC_`.

### 11.2 Autorisation

- Appliquer le principe du moindre privilège.
- Vérifier le rôle et les permissions côté serveur.
- Mettre en place des politiques RLS pour les tables exposées via Supabase.
- Un citoyen ne peut lire ou modifier que ses propres ressources.
- Un citoyen ne peut pas modifier le statut d'une demande.
- Un agent ne peut effectuer que les actions autorisées par son rôle.
- Les contrôles d'accès doivent être testés avec plusieurs comptes.

### 11.3 Protection des fichiers

- Bucket privé.
- Types de fichiers autorisés définis explicitement.
- Taille maximale configurée.
- Contrôle du MIME type et de l'extension.
- Accès contrôlé par le serveur.
- URL signées de courte durée.
- Vérification de l'autorisation avant toute lecture ou suppression.
- Ne jamais servir un fichier utilisateur comme contenu HTML exécutable.

### 11.4 Protection des endpoints

- Validation Zod côté serveur.
- Vérification de session et de permissions.
- Limitation de débit sur les endpoints sensibles.
- Protection contre les tentatives répétées d'authentification.
- Réponses d'erreur neutres lorsque nécessaire.
- Protection contre les injections SQL et XSS.
- Vérification des paramètres et identifiants reçus.
- Gestion correcte des erreurs sans fuite de stack trace ou de secrets.

### 11.5 Audit

Journaliser les opérations sensibles :

- connexion ou événements de sécurité pertinents ;
- création d'une demande ;
- ajout ou remplacement de pièce ;
- changement de statut ;
- rejet ;
- demande de complément ;
- mise à disposition d'un document ;
- modification des rôles ou permissions.

Ne jamais inscrire les OTP, tokens de session, mots de passe, clés API ou contenu intégral de pièces dans les logs.

### 11.6 Données de démonstration

- Utiliser exclusivement des données synthétiques.
- Ajouter une mention de démonstration dans les comptes et documents.
- Prévoir des scripts de seed reproductibles.
- Ne pas importer de véritables dossiers administratifs.

---

## 12. API et logique métier

L'agent doit concevoir des endpoints ou fonctions serveur cohérents. Les noms suivants sont des propositions, pas une obligation de les implémenter tous si des Server Actions sont plus adaptées.

Exemples de domaines :

### Authentification

- `POST /api/auth/npi/start` : démarrer l'authentification de démonstration à partir du NPI fictif.
- `POST /api/auth/otp/verify` : vérifier le code de test si le flux retenu nécessite une route dédiée.

Le code OTP ne doit jamais être généré ou validé par une logique fragile côté navigateur. Utiliser le mécanisme de test Supabase Auth.

### Types de documents

- `GET /api/document-types`
- `GET /api/document-types/:id`

### Demandes citoyennes

- `GET /api/requests`
- `POST /api/requests`
- `GET /api/requests/:id`
- `PATCH /api/requests/:id` uniquement pour les modifications citoyennes explicitement autorisées.

### Pièces

- `POST /api/requests/:id/documents`
- `DELETE /api/requests/:id/documents/:documentId` si la règle métier l'autorise.

### Administration

- `GET /api/admin/requests`
- `GET /api/admin/requests/:id`
- `POST /api/admin/requests/:id/transition`
- `POST /api/admin/requests/:id/comments`
- `POST /api/admin/requests/:id/issue-demo-document`

### Vérification du document

- `GET /api/document-verification/:token`

La page publique de vérification ne doit retourner que des informations non sensibles, par exemple : document de démonstration, référence, type générique, état de validité de démonstration. Ne pas révéler le NPI, la date de naissance ou les coordonnées du citoyen.

Pour chaque opération, définir les entrées, sorties, erreurs, permissions et règles de validation.

---

## 13. Tests et critères d'acceptation

### 13.1 Authentification

- Un NPI de démonstration connu permet de démarrer le parcours.
- Un NPI inconnu reçoit une réponse neutre.
- Un code incorrect ne crée pas de session.
- Un code valide de test permet d'ouvrir une session.
- Aucun SMS réel n'est envoyé.
- Un citoyen ne peut pas choisir un numéro de destination arbitraire.

### 13.2 Citoyen

- Un citoyen peut créer une demande valide.
- Les champs requis sont contrôlés côté client et côté serveur.
- Une demande soumise reçoit une référence unique.
- Le citoyen voit ses propres demandes.
- Un citoyen ne peut pas lire les demandes d'un autre compte.
- Un citoyen ne peut pas modifier lui-même le statut.
- Les fichiers sont privés et protégés.

### 13.3 Administration

- Un agent non authentifié ne peut pas accéder au back-office.
- Un citoyen ne peut pas exécuter une action administrative.
- Un agent autorisé peut consulter et traiter un dossier.
- Les transitions invalides sont refusées.
- Un rejet exige un motif.
- Une demande de complément est visible par le citoyen.
- Chaque action sensible crée un événement d'audit.

### 13.4 Document de démonstration

- Le document n'est généré que pour une demande éligible selon les règles du MVP.
- Le PDF porte une mention visible de démonstration.
- Le téléchargement nécessite une autorisation.
- La page de vérification ne révèle pas de données personnelles sensibles.
- Un document révoqué ou invalide est signalé comme tel.

### 13.5 Qualité

- Tests unitaires des règles métier.
- Tests de composants des formulaires et états principaux.
- Tests end-to-end des parcours citoyen et agent.
- Vérification responsive.
- Contrôle des erreurs console.
- Audit Lighthouse.
- Vérification clavier et accessibilité de base.

---

## 14. Accessibilité, performance et qualité front-end

Même si le MVP est une démonstration, respecter les bonnes pratiques :

- HTML sémantique.
- Labels associés aux champs.
- Navigation clavier.
- Focus visible.
- Messages d'erreur compréhensibles.
- Contrastes suffisants.
- États de chargement, succès, erreur et absence de données.
- Images et fichiers optimisés.
- Pagination côté serveur pour les listes.
- Éviter les requêtes redondantes.
- Utiliser correctement les Server Components et Client Components.
- Ne rendre interactifs côté client que les composants qui en ont besoin.
- Limiter le JavaScript envoyé au navigateur.
- Éviter les composants monolithiques.
- Prévoir les états vides, les erreurs réseau et les sessions expirées.

Les choix de direction artistique et les spécifications visuelles détaillées sont volontairement laissés hors de ce document. Ils seront définis séparément.

---

## 15. Variables d'environnement

Créer un `.env.example` sans aucune vraie valeur secrète.

Variables attendues selon les besoins de l'implémentation :

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
```

Règles :

- `SUPABASE_SERVICE_ROLE_KEY` est strictement serveur.
- Ne jamais la préfixer par `NEXT_PUBLIC_`.
- Ne jamais committer `.env.local`.
- Vérifier la présence des variables au démarrage.
- Documenter les variables et leur usage.
- Utiliser les clés et formats recommandés par la version actuelle de Supabase.

L'agent doit consulter la documentation officielle actuelle de Supabase et Next.js avant d'implémenter l'authentification et la gestion des cookies. Ne pas reproduire un ancien tutoriel sans vérifier qu'il correspond aux versions installées.

---

## 16. Déploiement et configuration

### Environnements

Prévoir au minimum :

- développement local ;
- projet Supabase de démonstration ;
- déploiement de démonstration sur Vercel.

Ne pas connecter le MVP à une infrastructure officielle.

### Déploiement

- dépôt GitHub ;
- variables d'environnement configurées dans Vercel ;
- migrations SQL versionnées ;
- seeds de démonstration reproductibles ;
- vérification du build avant déploiement ;
- aucune donnée réelle dans l'environnement public.

### Documentation

Le README doit expliquer :

- la présentation du projet ;
- les prérequis ;
- l'installation ;
- les commandes de développement ;
- les variables d'environnement ;
- la configuration Supabase ;
- l'exécution des migrations ;
- l'insertion des données de démonstration ;
- les comptes et instructions de test ;
- l'exécution des tests ;
- le déploiement ;
- les limites connues du MVP.

---

## 17. Plan de réalisation

Construire le projet dans cet ordre, avec validation de chaque phase avant de poursuivre.

### Phase 1 - Initialisation

- Créer le projet Next.js avec TypeScript.
- Configurer Tailwind CSS et shadcn/ui.
- Configurer ESLint et les scripts.
- Préparer la structure de dossiers.
- Créer le dépôt Git.
- Vérifier le build initial.

**Livrable :** application initialisée et exécutable.

### Phase 2 - Modèle de données et Supabase

- Créer le projet Supabase.
- Définir le schéma PostgreSQL.
- Écrire les migrations.
- Configurer les rôles.
- Définir les politiques RLS.
- Configurer le bucket privé.
- Créer les seeds fictifs.

**Livrable :** base de données reproductible et protégée.

### Phase 3 - Authentification

- Configurer Supabase Auth.
- Configurer les numéros de test et codes OTP.
- Créer le mapping NPI fictif vers utilisateur Auth.
- Implémenter le démarrage et la vérification du parcours.
- Gérer les sessions et routes protégées.
- Tester les accès non autorisés.

**Livrable :** parcours NPI + OTP de démonstration fonctionnel, sans SMS réel.

### Phase 4 - Espace citoyen

- Catalogue des documents.
- Tableau de bord.
- Formulaire de demande.
- Validation.
- Téléversement des justificatifs.
- Liste et détail des demandes.
- Historique et notifications internes.

**Livrable :** citoyen capable de soumettre et suivre un dossier.

### Phase 5 - Back-office

- Tableau de bord administratif.
- Liste filtrable et paginée.
- Détail d'un dossier.
- Consultation des pièces.
- Commentaires et demandes de complément.
- Actions de traitement.
- Gestion des transitions.
- Gestion des agents selon le périmètre retenu.

**Livrable :** agent capable de traiter un dossier de bout en bout.

### Phase 6 - Documents de démonstration

- Génération PDF.
- Mention de démonstration.
- Référence unique.
- Stockage privé.
- Téléchargement protégé.
- Page de vérification publique limitée.
- Révocation de démonstration si nécessaire.

**Livrable :** cycle de démonstration complet jusqu'au document.

### Phase 7 - Qualité et livraison

- Tests unitaires.
- Tests de composants.
- Tests end-to-end.
- Vérification RLS et permissions.
- Accessibilité.
- Performance.
- Gestion des erreurs.
- Documentation.
- Déploiement Vercel.

**Livrable :** MVP stable, documenté et présentable.

---

## 18. Consignes de travail pour l'agent IA

L'agent doit agir comme un développeur senior responsable de la qualité technique du projet.

### Règles impératives

1. **Lire ce document intégralement avant de coder.**
2. Ne pas transformer le projet en simple maquette : les parcours essentiels doivent fonctionner avec une vraie base de données.
3. Ne pas prétendre que le MVP est connecté à l'ANIP, à la DEC ou à un service public.
4. Ne jamais utiliser de données personnelles réelles.
5. Ne jamais envoyer de SMS réel ni intégrer un fournisseur SMS.
6. Ne jamais placer de secret serveur dans le navigateur.
7. Ne jamais contourner les règles RLS ou les permissions pour simplifier le développement.
8. Ne pas implémenter de paiement réel.
9. Ne pas ajouter de dépendance ou de service externe sans nécessité démontrée.
10. Ne pas créer de logique métier importante uniquement dans les composants d'interface.
11. Ne pas laisser des boutons qui semblent fonctionner mais n'effectuent aucune action. Si une fonction est hors périmètre, l'indiquer clairement.
12. Ne pas inventer de règle administrative officielle. Les règles inconnues doivent être configurables ou signalées comme hypothèses de démonstration.
13. Consulter les documentations officielles actuelles pour Next.js, Supabase et les bibliothèques utilisées.
14. Écrire des migrations SQL versionnées et reproductibles.
15. Tester les permissions avec plusieurs comptes et rôles.
16. Garder une architecture simple, lisible et maintenable.
17. Ne pas commencer toutes les phases en parallèle. Terminer et vérifier une phase avant de passer à la suivante.

### Méthode attendue

Avant chaque phase :

- résumer ce qui sera construit ;
- identifier les dépendances et décisions nécessaires ;
- signaler les hypothèses ;
- proposer les fichiers et migrations concernés.

Après chaque phase :

- exécuter les vérifications et tests adaptés ;
- corriger les erreurs ;
- résumer les fichiers créés ou modifiés ;
- indiquer les variables ou configurations manuelles nécessaires ;
- signaler ce qui reste à faire.

Si une décision métier ou de sécurité est ambiguë, poser une question ciblée plutôt que d'inventer une règle.

### Priorité absolue

La priorité est de livrer un parcours cohérent et sécurisé :

**NPI fictif → OTP de test → espace citoyen → demande → justificatifs → traitement agent → document PDF de démonstration → vérification limitée.**

Le projet doit rester suffisamment propre pour pouvoir évoluer ultérieurement vers une solution institutionnelle, sans prétendre que cette évolution est déjà autorisée ou techniquement intégrée.

---

## 19. Décisions validées et éléments à confirmer

### Décisions retenues

- Nom : **DEC Fast**.
- Produit : plateforme de demande et de suivi de diplômes et attestations.
- Deux espaces : citoyen et administration.
- MVP indépendant, avec données synthétiques.
- Authentification citoyen de démonstration par NPI fictif + OTP de test.
- Aucun SMS réel et aucun fournisseur SMS.
- Stack : Next.js, TypeScript, Tailwind CSS, shadcn/ui, Supabase, PostgreSQL, Supabase Auth, Supabase Storage, TanStack Query, React Hook Form, Zod, Vitest, Testing Library, Playwright, Vercel et GitHub.
- Pas de paiement réel dans le MVP.
- Téléchargement d'un PDF de démonstration comme parcours de récupération réellement implémenté.
- Les autres modes de récupération restent configurables et non opérationnels dans cette version.
- Direction artistique détaillée définie séparément et volontairement exclue de ce document.

### Éléments à confirmer avant toute utilisation réelle

- Intitulés exacts des documents pouvant être demandés.
- Conditions et pièces officielles exigées pour chaque document.
- Autorité compétente pour vérifier et délivrer chaque document.
- Frais et modalités de paiement applicables.
- Possibilité juridique de délivrance numérique.
- Valeur juridique et mécanisme de signature du document numérique.
- Possibilité de livraison ou nécessité de retrait physique.
- Conditions d'accès et d'intégration aux systèmes officiels.
- Règles de protection, conservation et traitement des données personnelles.

**Aucune de ces règles administratives ne doit être présentée comme officielle tant qu'elle n'a pas été confirmée par une source ou une autorité compétente.**
