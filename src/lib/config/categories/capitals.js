/** @import { Descriptor } from '../schema.js' */

/**
 * Capitals — POINT geometry. The richest descriptor so far: it enables FOUR
 * modes purely from its attribute roles — Explore + Locate (geometry),
 * Rank (population), Match (capital ↔ country).
 * @type {Descriptor}
 */
export const capitals = {
	id: 'capitals',
	label: 'World Capitals',
	icon: '🏛️',
	blurb: 'Locate capitals, rank them by size, match them to countries.',
	geometry: 'point',
	data: '/data/capitals.geojson',
	name: 'name',
	noun: 'capital',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'country', label: 'Country', type: 'text', roles: ['match'] },
		{ key: 'population', label: 'Population', unit: 'people', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] }
	]
};
