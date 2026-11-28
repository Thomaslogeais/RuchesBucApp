import { proxyToApi } from '../_shared/proxy.js';

/** Toutes les requêtes /api/* sont relayées vers l'API Render. */
export const onRequest = proxyToApi;
