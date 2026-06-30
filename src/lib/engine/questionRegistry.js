// Quiz-mode registry. Each mode = a generator (pure, makes a question) + a
// player component (renders it). `supports()` decides whether a category can
// offer the mode, derived from its attribute roles. Add a mode = add an entry.
import { attrWithRole } from '$lib/config/schema.js';
import { rankGenerator } from './generators/rank.js';
import { locateGenerator } from './generators/locate.js';
import { identifyGenerator } from './generators/identify.js';
import { matchGenerator } from './generators/match.js';
import RankPlayer from '$lib/components/quiz/modes/RankPlayer.svelte';
import LocatePlayer from '$lib/components/quiz/modes/LocatePlayer.svelte';
import IdentifyPlayer from '$lib/components/quiz/modes/IdentifyPlayer.svelte';
import MatchPlayer from '$lib/components/quiz/modes/MatchPlayer.svelte';

/**
 * @typedef {Object} Mode
 * @property {string} id
 * @property {string} label
 * @property {string} icon
 * @property {(entities:any[], descriptor:any, opts?:object)=>any} generate
 * @property {any} player
 * @property {(descriptor:any)=>boolean} supports
 */

/** @type {Record<string, Mode>} */
export const MODES = {
	rank: {
		id: 'rank',
		label: 'Rank',
		icon: '📊',
		generate: rankGenerator,
		player: RankPlayer,
		supports: (d) => !!attrWithRole(d, 'rank')
	},
	locate: {
		id: 'locate',
		label: 'Locate',
		icon: '🎯',
		generate: locateGenerator,
		player: LocatePlayer,
		supports: (d) => d.geometry !== 'none'
	},
	identify: {
		id: 'identify',
		label: 'Identify',
		icon: '🔎',
		generate: identifyGenerator,
		player: IdentifyPlayer,
		supports: (d) => !!attrWithRole(d, 'image')
	},
	match: {
		id: 'match',
		label: 'Match',
		icon: '🔗',
		generate: matchGenerator,
		player: MatchPlayer,
		supports: (d) => !!attrWithRole(d, 'match')
	}
	// oddOneOut drops in here later.
};

/** Quiz modes a category can offer (intersection of capability + implementation). */
export function modesFor(descriptor) {
	return Object.values(MODES).filter((m) => m.supports(descriptor));
}

/** @param {string} id */
export function getMode(id) {
	return MODES[id] ?? null;
}
