/** @import { Descriptor } from '../schema.js' */

/** Waterfalls — POINT geometry, ranked by height. @type {Descriptor} */
export const waterfalls = {
	id: 'waterfalls',
	label: 'Waterfalls',
	icon: '💦',
	blurb: 'Find the great falls; rank them by height.',
	geometry: 'point',
	data: '/data/waterfalls.geojson',
	name: 'name',
	noun: 'waterfall',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'heightM', label: 'Height', unit: 'm', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'river', label: 'River', type: 'text' },
		{ key: 'country', label: 'Country', type: 'text' }
	]
};
