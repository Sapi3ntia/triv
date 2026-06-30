// Match question generator — pair each entity's name with its `match` attribute
// (country ↔ capital now; later river ↔ mouth, etc.). Needs a (≈unique) attribute.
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
 * @param {{ n?: number }} [opts]
 */
export function matchGenerator(entities, descriptor, { n = 4 } = {}) {
	const matchAttr = attrWithRole(descriptor, 'match');
	const nameKey = descriptor.name;
	const sample = shuffle(entities).slice(0, Math.min(n, entities.length));
	// left/right share entity ids; a pairing is correct when leftId === rightId.
	return {
		mode: 'match',
		prompt: `Match each ${descriptor.noun ?? 'item'} to its ${matchAttr.label.toLowerCase()}`,
		leftLabel: descriptor.attributes.find((a) => a.roles?.includes('name'))?.label ?? 'Name',
		rightLabel: matchAttr.label,
		left: sample.map((e) => ({ id: e.id, label: e[nameKey] })),
		right: shuffle(sample).map((e) => ({ id: e.id, label: e[matchAttr.key] }))
	};
}
