import { proxyToApi } from '../_shared/proxy.js';

/** Images publiées (/media/*), servies par l'API et mises en cache par Cloudflare. */
export const onRequest = proxyToApi;
