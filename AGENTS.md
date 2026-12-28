<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` - verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Reprise et mémoire du projet

- Ce dépôt applique la règle de mémoire de reprise : lire `README.md` avant toute intervention et le mettre à jour obligatoirement à la fin de chaque tâche ou session.
- Chaque mise à jour ajoute une entrée datée dans la section `10. Journal de reprise` (objectif, réalisé, fichiers modifiés, validations, prochaine étape, points de vigilance) et actualise les sections impactées (état, architecture, design system, comptes de test, limites) pour qu'un autre agent ou modèle puisse reprendre immédiatement.
- Respecter les règles listées dans `README.md` (section 0) : domaine centralisé dans `src/lib/decfast/`, design system dans `src/app/globals.css` et `src/components/layout/ui.tsx`, aucune modification de logique métier sans demande explicite, aucun commit ni push sans demande explicite.
- Ne pas supprimer les blocs gérés par Next.js ci-dessus : tout contenu projet doit être ajouté en dessous de ces blocs.
- Style : pas d'emojis, pas de tiret cadratin (U+2014), réponses commençant par `The big Stéphane`, messages de commit en français.
