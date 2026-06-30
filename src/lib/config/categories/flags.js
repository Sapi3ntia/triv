/** @import { Descriptor } from '../schema.js' */

/**
 * Flags — NO geometry (not mappable). Has an `image` attribute, so the engine
 * offers the Identify quiz and an image gallery instead of a map.
 *
 * NOTE: `capital` is intentionally a plain (role-less) attribute. It used to
 * carry the `match` role, which made Flags derive a country↔capital Match quiz —
 * but that is the SAME quiz the Capitals category already owns, and it's off-theme
 * here (Flags is about recognising flags, not capitals). Match lives on Capitals.
 * @type {Descriptor}
 */
export const flags = {
	id: 'flags',
	label: 'Country Flags',
	icon: '🚩',
	blurb: 'Identify the country from its flag.',
	geometry: 'none',
	data: '/data/flags.geojson',
	name: 'name',
	noun: 'country',
	color: { by: 'continent', palette: 'continents' },
	identifyPrompt: 'Which country does this flag belong to?',
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'flag', label: 'Flag', type: 'image', roles: ['image'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'capital', label: 'Capital', type: 'text' }
	]
};
