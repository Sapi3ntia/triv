// MapLibre needs the browser (window/document), so render this app client-side only.
// When the project grows multiple quiz routes, this still applies — the map is
// always a browser-only concern.
export const ssr = false;
// SPA fallback handles all routes (incl. dynamic ones); no per-page prerender.
export const prerender = false;
