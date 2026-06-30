import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Client-side SPA: MapLibre is browser-only (ssr=false in +layout.js), and
			// routes are dynamic (/explore/[category], /quiz/[category]/[mode]), so we
			// emit a single index.html fallback and let the client router handle paths.
			// Deployable as static files anywhere.
			adapter: adapter({ fallback: 'index.html' }),

			// Served from a sub-path on GitHub Pages (e.g. /world-atlas). BASE_PATH is
			// set by the deploy workflow; empty in dev so everything stays at the root.
			paths: { base: process.env.BASE_PATH || '' }
		})
	]
});
