/** @import { Descriptor } from '../schema.js' */

/**
 * Rivers — line geometry, ranked by length, grouped/coloured by continent.
 * @type {Descriptor}
 */
export const rivers = {
	id: 'rivers',
	label: 'Longest Rivers',
	icon: '🌊',
	blurb: 'The 20 longest river systems on Earth.',
	geometry: 'line',
	data: '/data/rivers.geojson',
	name: 'name',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'lengthKm', label: 'Length', unit: 'km', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'source', label: 'Source', type: 'text' },
		{ key: 'mouth', label: 'Mouth', type: 'text' },
		{ key: 'countries', label: 'Countries', type: 'text' },
		{ key: 'cities', label: 'Cities', type: 'text' },
		{ key: 'blurb', label: 'About', type: 'text', roles: ['blurb'] }
	]
};
