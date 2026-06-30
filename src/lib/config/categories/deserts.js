/** @import { Descriptor } from '../schema.js' */

/** Deserts — POLYGON geometry (the third map stage type). @type {Descriptor} */
export const deserts = {
	id: 'deserts',
	label: 'Deserts',
	icon: '🏜️',
	blurb: 'Trace the great deserts; rank them by area.',
	geometry: 'polygon',
	data: '/data/deserts.geojson',
	name: 'name',
	noun: 'desert',
	color: { by: 'continent', palette: 'continents' },
	attributes: [
		{ key: 'name', label: 'Name', type: 'text', roles: ['name'] },
		{ key: 'areaKm2', label: 'Area', unit: 'km²', type: 'number', roles: ['rank', 'difficulty'] },
		{ key: 'continent', label: 'Continent', type: 'enum', roles: ['group', 'color'] },
		{ key: 'type', label: 'Type', type: 'text' }
	]
};
