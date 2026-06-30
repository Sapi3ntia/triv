/** @import { Descriptor } from '../schema.js' */

/** Volcanoes — POINT geometry, ranked by summit elevation. @type {Descriptor} */
export const volcanoes = {
	id: 'volcanoes',
	label: 'Volcanoes',
	icon: '🌋',
	blurb: 'Locate famous volcanoes; rank them by elevation.',
	geometry: 'point',
	data: '/data/volcanoes.geojson',
	name: 'name',
	noun: 'volcano',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'elevationM', label: 'Elevation', unit: 'm', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'country', label: 'Country', type: 'text' }
	]
};
