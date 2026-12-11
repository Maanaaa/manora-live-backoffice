# ADR 0006 — Suivi des erreurs avec GlitchTip

- Statut : accepté
- Date : 2026-12-11

## Contexte

Une erreur JavaScript chez un administrateur passait inaperçue. Théo héberge GlitchTip sur `https://monitor.theo-manya.fr`, compatible avec les SDK Sentry.

## Décision

- SDK `@sentry/react` initialisé dans `src/sentry.ts`, importé en premier par `src/main.tsx`. Un `ErrorBoundary` entoure l'application : un plantage du rendu affiche un écran « Recharger » et part dans GlitchTip.
- DSN public inscrit dans `src/lib/monitoring.js`, remplaçable au build par `VITE_SENTRY_DSN`.
- Environnement déduit du nom d'hôte (`environmentFromHost`) : `prep-…` → `prep`, `demo-…` → `demo`, poste local ou adresse privée → `development` (aucun envoi), sinon `production`.
- Données collectées au minimum (`dataCollection`) : ni IP ni utilisateur, ni cookies, ni corps de requête, ni paramètres d'URL (le jeton du WebSocket passe en `?token=`), ni variables locales ; seuls les en-têtes `host`, `x-forwarded-host` et `user-agent` sont gardés.
- Transactions classiques (`traceLifecycle: 'static'`), échantillonnées à 10 %. Ni Replay, ni profilage, ni feedback.
- Aucun envoi de sourcemaps, aucun jeton au build.

## Conséquences

- Les erreurs de production arrivent dans le projet GlitchTip du back-office, sans donnée personnelle.
- Si une CSP est ajoutée un jour (nginx du conteneur ou du VPS), elle doit autoriser `https://monitor.theo-manya.fr` dans `connect-src`.
