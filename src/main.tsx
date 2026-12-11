import './sentry';
import { ErrorBoundary } from '@sentry/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { AuthProvider } from './auth/AuthContext';
import './styles.css';

/** Écran affiché si le rendu plante : l'erreur part dans GlitchTip. */
function CrashScreen() {
  return (
    <div className="centered">
      <div className="card state state-error" role="alert">
        <p className="state-title">Une erreur inattendue est survenue</p>
        <p className="muted">Elle a été signalée. Rechargez la page pour continuer.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Recharger
        </button>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallback={<CrashScreen />}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
