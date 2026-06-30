// Category registry — the UI's source of truth for what exists.
// Adding a category = import its descriptor and list it here.
import { rivers } from './rivers.js';
import { mountains } from './mountains.js';
import { flags } from './flags.js';
import { capitals } from './capitals.js';
import { deserts } from './deserts.js';
import { waterfalls } from './waterfalls.js';
import { lakes } from './lakes.js';
import { volcanoes } from './volcanoes.js';

/** @type {import('../schema.js').Descriptor[]} */
export const CATEGORIES = [
	rivers,
	mountains,
	flags,
	capitals,
	deserts,
	waterfalls,
	lakes,
	volcanoes
];

/** @param {string} id */
export function getCategory(id) {
	return CATEGORIES.find((c) => c.id === id) ?? null;
}
