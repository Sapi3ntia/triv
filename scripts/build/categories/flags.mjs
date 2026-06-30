// Flags content pack — the first NON-GEO category (geometry: 'none').
// Proves the engine doesn't assume a map: no geometry, an `image` attribute.
// Flag images come from flagcdn.com (free, no key) keyed by ISO 3166-1 alpha-2.

const C = [
	['eg', 'Egypt', 'Cairo', 'Africa'],
	['za', 'South Africa', 'Pretoria', 'Africa'],
	['ng', 'Nigeria', 'Abuja', 'Africa'],
	['ke', 'Kenya', 'Nairobi', 'Africa'],
	['jp', 'Japan', 'Tokyo', 'Asia'],
	['cn', 'China', 'Beijing', 'Asia'],
	['in', 'India', 'New Delhi', 'Asia'],
	['kr', 'South Korea', 'Seoul', 'Asia'],
	['th', 'Thailand', 'Bangkok', 'Asia'],
	['sa', 'Saudi Arabia', 'Riyadh', 'Asia'],
	['fr', 'France', 'Paris', 'Europe'],
	['de', 'Germany', 'Berlin', 'Europe'],
	['it', 'Italy', 'Rome', 'Europe'],
	['gb', 'United Kingdom', 'London', 'Europe'],
	['es', 'Spain', 'Madrid', 'Europe'],
	['se', 'Sweden', 'Stockholm', 'Europe'],
	['gr', 'Greece', 'Athens', 'Europe'],
	['us', 'United States', 'Washington, D.C.', 'North America'],
	['ca', 'Canada', 'Ottawa', 'North America'],
	['mx', 'Mexico', 'Mexico City', 'North America'],
	['br', 'Brazil', 'Brasília', 'South America'],
	['ar', 'Argentina', 'Buenos Aires', 'South America'],
	['pe', 'Peru', 'Lima', 'South America'],
	['au', 'Australia', 'Canberra', 'Oceania'],
	['nz', 'New Zealand', 'Wellington', 'Oceania']
];

export async function buildFlags() {
	const features = C.map(([code, name, capital, continent]) => ({
		type: 'Feature',
		properties: {
			id: code,
			name,
			capital,
			continent,
			flag: `https://flagcdn.com/w320/${code}.png`
		},
		geometry: null
	}));
	console.log(`  ✓ ${C.length} flags`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'Country Flags', generated: new Date().toISOString(), imageSource: 'flagcdn.com' },
		features
	};
}

export const flagsPack = { id: 'flags', build: buildFlags };
