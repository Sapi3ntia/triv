// Shared design tokens — the SINGLE source of truth for palettes.
// Imported by the UI (Vite) AND the build scripts (plain node ESM), so colours
// never drift between the data pipeline and what's drawn on screen.

/** @type {Record<string, Record<string, string>>} */
export const PALETTES = {
	continents: {
		Africa: '#e67e22',
		Asia: '#e74c3c',
		Europe: '#9b59b6',
		'North America': '#3498db',
		'South America': '#2ecc71',
		Oceania: '#f1c40f',
		Antarctica: '#1abc9c'
	}
};

const FALLBACK = '#8a94a3';

/**
 * Resolve a colour for a value within a named palette.
 * @param {string} palette
 * @param {string} key
 * @returns {string}
 */
export function colorFor(palette, key) {
	return PALETTES[palette]?.[key] ?? FALLBACK;
}
