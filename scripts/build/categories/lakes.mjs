// Lakes content pack — POINT geometry, ranked by surface area.
// [id, name, continent, areaKm2, country, lon, lat]
const ROWS = [
	['caspian', 'Caspian Sea', 'Asia', 371000, 'Kazakhstan / Russia / Iran', 50.5, 41.5],
	['superior', 'Lake Superior', 'North America', 82100, 'Canada / United States', -87.5, 47.7],
	['victoria', 'Lake Victoria', 'Africa', 59947, 'Uganda / Kenya / Tanzania', 33.0, -1.0],
	['huron', 'Lake Huron', 'North America', 59600, 'Canada / United States', -82.4, 44.8],
	['michigan', 'Lake Michigan', 'North America', 58000, 'United States', -87.0, 44.0],
	['tanganyika', 'Lake Tanganyika', 'Africa', 32900, 'Tanzania / DR Congo', 29.5, -6.0],
	['baikal', 'Lake Baikal', 'Asia', 31500, 'Russia', 108.0, 53.5],
	['greatbear', 'Great Bear Lake', 'North America', 31000, 'Canada', -121.0, 66.0],
	['malawi', 'Lake Malawi', 'Africa', 29500, 'Malawi / Mozambique', 34.5, -12.0],
	['greatslave', 'Great Slave Lake', 'North America', 27000, 'Canada', -114.0, 61.5],
	['erie', 'Lake Erie', 'North America', 25700, 'Canada / United States', -81.2, 42.2],
	['winnipeg', 'Lake Winnipeg', 'North America', 24500, 'Canada', -97.2, 52.1],
	['ontario', 'Lake Ontario', 'North America', 18960, 'Canada / United States', -77.9, 43.7],
	['ladoga', 'Lake Ladoga', 'Europe', 17700, 'Russia', 31.5, 60.8],
	['eyre', 'Lake Eyre', 'Oceania', 9500, 'Australia', 137.3, -28.4],
	['titicaca', 'Lake Titicaca', 'South America', 8372, 'Peru / Bolivia', -69.3, -15.8]
];

export async function buildLakes() {
	const features = ROWS.map(([id, name, continent, areaKm2, country, lon, lat]) => ({
		type: 'Feature',
		properties: { id, name, continent, areaKm2, country },
		geometry: { type: 'Point', coordinates: [lon, lat] }
	}));
	console.log(`  ✓ ${ROWS.length} lakes`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'Largest Lakes', generated: new Date().toISOString() },
		features
	};
}

export const lakesPack = { id: 'lakes', build: buildLakes };
