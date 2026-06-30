// Identify question generator — show an image, pick the right name from N choices.
// Works for any category with an `image` attribute (flags now; landmarks later).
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
 * @param {{ choices?: number }} [opts]
 */
export function identifyGenerator(entities, descriptor, { choices = 4 } = {}) {
	const imageAttr = attrWithRole(descriptor, 'image');
	const nameKey = descriptor.name;
	const target = entities[Math.floor(Math.random() * entities.length)];
	const distractors = shuffle(entities.filter((e) => e.id !== target.id)).slice(0, choices - 1);
	const options = shuffle([target, ...distractors]).map((e) => ({ id: e.id, label: e[nameKey] }));
	return {
		mode: 'identify',
		prompt: descriptor.identifyPrompt ?? 'Which one is this?',
		imageUrl: target[imageAttr.key],
		choices: options,
		answerId: target.id
	};
}
