// Waterfalls content pack — POINT geometry, ranked by total height.
// [id, name, continent, heightM, river, country, lon, lat]
const ROWS = [
	['angel', 'Angel Falls', 'South America', 979, 'Churún River', 'Venezuela', -62.0667, 5.97],
	['tugela', 'Tugela Falls', 'Africa', 948, 'Tugela', 'South Africa', 28.886, -28.752],
	['gocta', 'Gocta Cataracts', 'South America', 771, 'Cocahuayco', 'Peru', -77.886, -6.027],
	['kjelfossen', 'Kjelfossen', 'Europe', 755, 'Kjelelvi', 'Norway', 6.18, 60.66],
	['yosemite', 'Yosemite Falls', 'North America', 739, 'Yosemite Creek', 'United States', -119.5969, 37.7565],
	['sutherland', 'Sutherland Falls', 'Oceania', 580, 'Arthur', 'New Zealand', 167.74, -44.79],
	['kaieteur', 'Kaieteur Falls', 'South America', 226, 'Potaro', 'Guyana', -59.484, 5.175],
	['victoria', 'Victoria Falls', 'Africa', 108, 'Zambezi', 'Zambia / Zimbabwe', 25.858, -17.924],
	['iguazu', 'Iguazú Falls', 'South America', 82, 'Iguazú', 'Argentina / Brazil', -54.4438, -25.6953],
	['huangguoshu', 'Huangguoshu', 'Asia', 78, 'Baishui', 'China', 105.68, 25.92],
	['plitvice', 'Veliki Slap', 'Europe', 78, 'Plitvica', 'Croatia', 15.616, 44.881],
	['niagara', 'Niagara Falls', 'North America', 51, 'Niagara', 'Canada / United States', -79.0747, 43.0828],
	['dettifoss', 'Dettifoss', 'Europe', 44, 'Jökulsá á Fjöllum', 'Iceland', -16.384, 65.814]
];

export async function buildWaterfalls() {
	const features = ROWS.map(([id, name, continent, heightM, river, country, lon, lat]) => ({
		type: 'Feature',
		properties: { id, name, continent, heightM, river, country },
		geometry: { type: 'Point', coordinates: [lon, lat] }
	}));
	console.log(`  ✓ ${ROWS.length} waterfalls`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'Famous Waterfalls', generated: new Date().toISOString() },
		features
	};
}

export const waterfallsPack = { id: 'waterfalls', build: buildWaterfalls };
