// Locate question generator — "find X on the map". Works for any category with
// geometry. The LocatePlayer renders the map; the player checks the clicked id.
function pick(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * @param {any[]} entities
 * @param {any} descriptor
 */
export function locateGenerator(entities, descriptor) {
	const nameKey = descriptor.name;
	const target = pick(entities);
	const namesById = Object.fromEntries(entities.map((e) => [e.id, e[nameKey]]));
	return {
		mode: 'locate',
		name: target[nameKey],
		targetId: target.id,
		namesById // so the player can name whatever the user clicked
	};
}
