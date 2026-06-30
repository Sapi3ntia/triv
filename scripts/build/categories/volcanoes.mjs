// Volcanoes content pack — POINT geometry, ranked by summit elevation.
// [id, name, continent, elevationM, country, lon, lat]
const ROWS = [
	['cotopaxi', 'Cotopaxi', 'South America', 5897, 'Ecuador', -78.44, -0.68],
	['ojos', 'Ojos del Salado', 'South America', 6893, 'Chile / Argentina', -68.54, -27.11],
	['kilimanjaro', 'Kilimanjaro', 'Africa', 5895, 'Tanzania', 37.355, -3.066],
	['elbrus', 'Mount Elbrus', 'Europe', 5642, 'Russia', 42.44, 43.35],
	['orizaba', 'Pico de Orizaba', 'North America', 5636, 'Mexico', -97.27, 19.03],
	['popocatepetl', 'Popocatépetl', 'North America', 5393, 'Mexico', -98.62, 19.02],
	['rainier', 'Mount Rainier', 'North America', 4392, 'United States', -121.76, 46.85],
	['maunaloa', 'Mauna Loa', 'Oceania', 4169, 'United States', -155.6, 19.47],
	['erebus', 'Mount Erebus', 'Antarctica', 3794, '—', 167.17, -77.53],
	['fuji', 'Mount Fuji', 'Asia', 3776, 'Japan', 138.73, 35.36],
	['etna', 'Mount Etna', 'Europe', 3357, 'Italy', 14.99, 37.75],
	['tambora', 'Mount Tambora', 'Asia', 2850, 'Indonesia', 118.0, -8.25],
	['sthelens', 'Mount St. Helens', 'North America', 2549, 'United States', -122.18, 46.19],
	['vesuvius', 'Mount Vesuvius', 'Europe', 1281, 'Italy', 14.43, 40.82],
	['krakatoa', 'Krakatoa', 'Asia', 813, 'Indonesia', 105.42, -6.1]
];

export async function buildVolcanoes() {
	const features = ROWS.map(([id, name, continent, elevationM, country, lon, lat]) => ({
		type: 'Feature',
		properties: { id, name, continent, elevationM, country },
		geometry: { type: 'Point', coordinates: [lon, lat] }
	}));
	console.log(`  ✓ ${ROWS.length} volcanoes`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'Notable Volcanoes', generated: new Date().toISOString() },
		features
	};
}

export const volcanoesPack = { id: 'volcanoes', build: buildVolcanoes };
