// Initialisation du suivi d'erreurs (GlitchTip, compatible Sentry), importée en premier par main.tsx.
// Rien n'est envoyé depuis un poste de développement : l'environnement vient du nom d'hôte.
import * as Sentry from '@sentry/react';
import { DEFAULT_SENTRY_DSN, SENTRY_DATA_COLLECTION, environmentFromHost } from './lib/monitoring.js';

const environment = environmentFromHost(window.location.hostname);

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN || DEFAULT_SENTRY_DSN,
  environment,
  enabled: environment !== 'development',
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] }),
  ],
  tracesSampleRate: 0.1,
  // Transactions classiques : GlitchTip traite les transactions, pas les spans envoyés en continu (mode « stream » par défaut).
  traceLifecycle: 'static',
  dataCollection: SENTRY_DATA_COLLECTION,
});
