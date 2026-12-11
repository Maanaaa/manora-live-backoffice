// Suivi d'erreurs GlitchTip : environnement déduit du nom d'hôte, données collectées au minimum.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const load = () => import('../src/lib/monitoring.js');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test("l'environnement est déduit du nom d'hôte", async () => {
  const { environmentFromHost } = await load();
  assert.equal(environmentFromHost('admin.live.manora-photo.fr'), 'production');
  assert.equal(environmentFromHost('prep-admin.live.manora-photo.fr'), 'prep');
  assert.equal(environmentFromHost('demo-admin.live.manora-photo.fr'), 'demo');
});

test('un poste local ou une adresse privée est en développement (aucun envoi)', async () => {
  const { environmentFromHost } = await load();
  for (const host of ['localhost', 'localhost:5173', '127.0.0.1', '192.168.1.20:4173', '10.0.0.4', '172.20.1.1', 'borne.local', '[::1]:5173', '']) {
    assert.equal(environmentFromHost(host), 'development', host);
  }
  assert.equal(environmentFromHost('172.32.0.1'), 'production');
});

test("ni IP, ni utilisateur, ni cookies, ni corps, ni paramètres d'URL ne sont collectés", async () => {
  const { SENTRY_DATA_COLLECTION, DEFAULT_SENTRY_DSN } = await load();
  assert.equal(SENTRY_DATA_COLLECTION.userInfo, false);
  assert.equal(SENTRY_DATA_COLLECTION.cookies, false);
  assert.deepEqual(SENTRY_DATA_COLLECTION.httpBodies, []);
  assert.equal(SENTRY_DATA_COLLECTION.urlQueryParams, false);
  assert.equal(SENTRY_DATA_COLLECTION.stackFrameVariables, false);
  assert.deepEqual(SENTRY_DATA_COLLECTION.httpHeaders, {
    request: { allow: ['host', 'x-forwarded-host', 'user-agent'] },
    response: false,
  });
  assert.match(DEFAULT_SENTRY_DSN, /^https:\/\/[0-9a-f]{32}@monitor\.theo-manya\.fr\/18$/);
});

test("l'initialisation est chargée en premier et l'envoi coupé en développement", () => {
  const main = read('src/main.tsx');
  assert.match(main.split('\n')[0], /^import '\.\/sentry';$/);
  const init = read('src/sentry.ts');
  assert.match(init, /enabled: environment !== 'development'/);
  assert.match(init, /VITE_SENTRY_DSN/);
  assert.match(init, /traceLifecycle: 'static'/);
  assert.doesNotMatch(init, /replay|profil|feedback/i);
});
