/** @import { Descriptor } from '../schema.js' */

/**
 * Mountains — POINT geometry, ranked by elevation, coloured by continent.
 * Same engine as rivers; only the descriptor differs.
 * @type {Descriptor}
 */
export const mountains = {
	id: 'mountains',
	label: 'Highest Mountains',
	icon: '⛰️',
	blurb: 'Iconic high peaks across the seven continents.',
	geometry: 'point',
	data: '/data/mountains.geojson',
	name: 'name',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'elevationM', label: 'Elevation', unit: 'm', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'range', label: 'Range', type: 'text' },
		{ key: 'country', label: 'Country', type: 'text' },
		{ key: 'firstAscent', label: 'First ascent', type: 'text' },
		{ key: 'blurb', label: 'About', type: 'text', roles: ['blurb'] }
	]
};
