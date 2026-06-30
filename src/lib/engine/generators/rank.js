// Rank question generator — works for ANY category with a `rank` attribute
// (rivers by length, mountains by height, countries by population …).
import { attrWithRole } from '$lib/config/schema.js';

function shuffle(arr) {
	const a = [...arr];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

/**
 * @param {any[]} entities
 * @param {any} descriptor
 * @param {{ n?: number, order?: 'desc'|'asc' }} [opts]
 */
export function rankGenerator(entities, descriptor, { n = 4, order = 'desc' } = {}) {
	const attr = attrWithRole(descriptor, 'rank');
	const nameKey = descriptor.name;
	const sample = shuffle(entities).slice(0, Math.min(n, entities.length));
	const correct = [...sample].sort((a, b) =>
		order === 'desc' ? b[attr.key] - a[attr.key] : a[attr.key] - b[attr.key]
	);
	return {
		mode: 'rank',
		prompt: `Put these in order by ${attr.label.toLowerCase()} — ${order === 'desc' ? 'largest first' : 'smallest first'}`,
		unit: attr.unit ?? '',
		items: shuffle(sample).map((e) => ({ id: e.id, label: e[nameKey], value: e[attr.key] })),
		answer: correct.map((e) => e.id)
	};
}
