// @ts-check
// Suivi d'erreurs GlitchTip (compatible avec les SDK Sentry) : réglages purs, testés dans tests/.

// Le DSN est public : il peut figurer dans le code. VITE_SENTRY_DSN le remplace au build.
export const DEFAULT_SENTRY_DSN = 'https://c07c9e347b314e1fae1070c24cbb3391@monitor.theo-manya.fr/18';

// Données collectées. Le SDK 11 a remplacé `sendDefaultPii` par `dataCollection`, dont les valeurs
// par défaut envoient cookies, en-têtes, corps de requête, paramètres d'URL et variables locales.
// On ne garde que l'hôte et le navigateur : ni adresse IP, ni utilisateur, ni jeton (le WebSocket
// passe le jeton dans l'URL, `?token=`).
export const SENTRY_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: ['host', 'x-forwarded-host', 'user-agent'] }, response: false },
  httpBodies: [],
  urlQueryParams: false,
  stackFrameVariables: false,
};

// Plages IPv4 privées, de bouclage, lien-local et « toutes interfaces ».
const PRIVATE_IPV4 = [/^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^169\.254\./, /^0\.0\.0\.0$/];

/**
 * Retire le port et les crochets IPv6 d'un nom d'hôte.
 * @param {string} value
 */
function normalizeHostname(value) {
  let host = value.trim().toLowerCase();
  if (host.startsWith('[')) {
    const end = host.indexOf(']');
    return end > 0 ? host.slice(1, end) : host.slice(1);
  }
  // Une seule occurrence de « : » : nom d'hôte ou IPv4 suivi d'un port.
  if (host.split(':').length === 2) host = host.split(':')[0];
  return host.replace(/\.$/, '');
}

/** @param {string} host */
function isLocalHostname(host) {
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
  if (PRIVATE_IPV4.some((range) => range.test(host))) return true;
  if (host.includes(':')) {
    // IPv6 : bouclage, adresses uniques locales (fc00::/7) et lien-local (fe80::/10).
    return host === '::1' || host === '::' || /^f[cd][0-9a-f]{2}:/.test(host) || /^fe[89ab][0-9a-f]:/.test(host);
  }
  return false;
}

/**
 * Environnement Sentry déduit du nom d'hôte, sans configuration de déploiement :
 * prep-… → prep, demo-… → demo, poste local ou réseau privé → development, sinon production.
 * @param {string | null | undefined} hostname
 * @returns {'prep' | 'demo' | 'development' | 'production'}
 */
export function environmentFromHost(hostname) {
  const host = normalizeHostname(hostname ?? '');
  if (host.startsWith('prep-')) return 'prep';
  if (host.startsWith('demo-')) return 'demo';
  if (isLocalHostname(host)) return 'development';
  return 'production';
}
