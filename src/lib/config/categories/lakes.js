/** @import { Descriptor } from '../schema.js' */

/** Lakes — POINT geometry, ranked by surface area. @type {Descriptor} */
export const lakes = {
	id: 'lakes',
	label: 'Largest Lakes',
	icon: '🏞️',
	blurb: 'Locate the great lakes; rank them by area.',
	geometry: 'point',
	data: '/data/lakes.geojson',
	name: 'name',
	noun: 'lake',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'areaKm2', label: 'Area', unit: 'km²', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'country', label: 'Country', type: 'text' }
	]
};
