// Capitals content pack — POINT geometry. One descriptor exercises FOUR modes:
// Explore + Locate (geometry), Rank (population), Match (capital ↔ country).
// Populations are approximate urban-area figures; coordinates are city centres.

// [id, capital, country, continent, populationApprox, lon, lat]
const ROWS = [
	['tokyo', 'Tokyo', 'Japan', 'Asia', 13960000, 139.6917, 35.6895],
	['beijing', 'Beijing', 'China', 'Asia', 21540000, 116.4074, 39.9042],
	['newdelhi', 'New Delhi', 'India', 'Asia', 32900000, 77.209, 28.6139],
	['bangkok', 'Bangkok', 'Thailand', 'Asia', 10540000, 100.5018, 13.7563],
	['seoul', 'Seoul', 'South Korea', 'Asia', 9776000, 126.978, 37.5665],
	['riyadh', 'Riyadh', 'Saudi Arabia', 'Asia', 7600000, 46.6753, 24.7136],
	['cairo', 'Cairo', 'Egypt', 'Africa', 21320000, 31.2357, 30.0444],
	['nairobi', 'Nairobi', 'Kenya', 'Africa', 4922000, 36.8219, -1.2921],
	['abuja', 'Abuja', 'Nigeria', 'Africa', 3464000, 7.4951, 9.0579],
	['pretoria', 'Pretoria', 'South Africa', 'Africa', 2473000, 28.1881, -25.7479],
	['paris', 'Paris', 'France', 'Europe', 11020000, 2.3522, 48.8566],
	['berlin', 'Berlin', 'Germany', 'Europe', 3645000, 13.405, 52.52],
	['rome', 'Rome', 'Italy', 'Europe', 4342000, 12.4964, 41.9028],
	['london', 'London', 'United Kingdom', 'Europe', 9541000, -0.1276, 51.5072],
	['madrid', 'Madrid', 'Spain', 'Europe', 6642000, -3.7038, 40.4168],
	['stockholm', 'Stockholm', 'Sweden', 'Europe', 1633000, 18.0686, 59.3293],
	['athens', 'Athens', 'Greece', 'Europe', 3154000, 23.7275, 37.9838],
	['moscow', 'Moscow', 'Russia', 'Europe', 12640000, 37.6173, 55.7558],
	['washington', 'Washington, D.C.', 'United States', 'North America', 6385000, -77.0369, 38.9072],
	['ottawa', 'Ottawa', 'Canada', 'North America', 1423000, -75.6972, 45.4215],
	['mexicocity', 'Mexico City', 'Mexico', 'North America', 21800000, -99.1332, 19.4326],
	['brasilia', 'Brasília', 'Brazil', 'South America', 4645000, -47.8825, -15.7942],
	['buenosaires', 'Buenos Aires', 'Argentina', 'South America', 15370000, -58.3816, -34.6037],
	['lima', 'Lima', 'Peru', 'South America', 10720000, -77.0428, -12.0464],
	['canberra', 'Canberra', 'Australia', 'Oceania', 453000, 149.13, -35.2809],
	['wellington', 'Wellington', 'New Zealand', 'Oceania', 418500, 174.7762, -41.2865]
];

export async function buildCapitals() {
	const features = ROWS.map(([id, name, country, continent, population, lon, lat]) => ({
		type: 'Feature',
		properties: { id, name, country, continent, population },
		geometry: { type: 'Point', coordinates: [lon, lat] }
	}));
	console.log(`  ✓ ${ROWS.length} capitals`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'World Capitals', generated: new Date().toISOString(), note: 'Populations approximate (urban area).' },
		features
	};
}

export const capitalsPack = { id: 'capitals', build: buildCapitals };
