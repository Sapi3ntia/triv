// Persistent best scores per (category, mode), saved to localStorage.
const KEY = 'geo.scores';

function load() {
	if (typeof localStorage === 'undefined') return {};
	try {
		return JSON.parse(localStorage.getItem(KEY) || '{}');
	} catch {
		return {};
	}
}

/** @type {Record<string, { correct:number, total:number, accuracy:number }>} */
export const scores = $state(load());

function persist() {
	if (typeof localStorage === 'undefined') return;
	try {
		localStorage.setItem(KEY, JSON.stringify(scores));
	} catch {
		/* ignore */
	}
}

const key = (catId, modeId, tier = 'all') => `${catId}:${modeId}:${tier}`;

/** Best result for a category+mode+tier, or null. */
export function bestFor(catId, modeId, tier = 'all') {
	return scores[key(catId, modeId, tier)] ?? null;
}

/**
 * Record a finished round; keep it only if it beats the stored best
 * (by accuracy, then by raw correct count). Returns true if it's a new best.
 */
export function recordRound(catId, modeId, tier, correct, total) {
	const k = key(catId, modeId, tier);
	const acc = total ? correct / total : 0;
	const prev = scores[k];
	if (!prev || acc > prev.accuracy || (acc === prev.accuracy && correct > prev.correct)) {
		scores[k] = { correct, total, accuracy: acc };
		persist();
		return true;
	}
	return false;
}
