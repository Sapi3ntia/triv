// Cross-route UI state: sidebar width + collapse, persisted to localStorage.
// (App runs client-side only, so localStorage is always available on mount.)

const KEY = 'geo.ui';
export const MIN_W = 260;
export const MAX_W = 560;

function load() {
	if (typeof localStorage === 'undefined') return {};
	try {
		return JSON.parse(localStorage.getItem(KEY) || '{}');
	} catch {
		return {};
	}
}

const saved = load();

export const ui = $state({
	sidebarWidth: saved.sidebarWidth ?? 340,
	sidebarCollapsed: saved.sidebarCollapsed ?? false,
	// Base-map theme. The app chrome is always dark; this controls the map tiles.
	// Defaults to 'dark' so the map matches the surrounding UI out of the box.
	mapTheme: saved.mapTheme === 'light' ? 'light' : 'dark'
});

function persist() {
	if (typeof localStorage === 'undefined') return;
	try {
		localStorage.setItem(
			KEY,
			JSON.stringify({
				sidebarWidth: ui.sidebarWidth,
				sidebarCollapsed: ui.sidebarCollapsed,
				mapTheme: ui.mapTheme
			})
		);
	} catch {
		/* ignore quota / private-mode errors */
	}
}

/** @param {number} w pixel width (clamped) */
export function setSidebarWidth(w) {
	ui.sidebarWidth = Math.round(Math.max(MIN_W, Math.min(MAX_W, w)));
	persist();
}

export function toggleSidebar() {
	ui.sidebarCollapsed = !ui.sidebarCollapsed;
	persist();
}

/** Flip the base-map between the dark ("night") and light ("day") styles. */
export function toggleMapTheme() {
	ui.mapTheme = ui.mapTheme === 'dark' ? 'light' : 'dark';
	persist();
}
