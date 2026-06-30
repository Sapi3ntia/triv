// Mountains content pack — POINT geometry, curated (no Natural Earth needed).
// This category exists mainly to prove the engine isn't river-coupled: a
// different geometry type + different rank attribute, zero UI changes.

const PEAKS = [
	{ id: 'everest', name: 'Mount Everest', elevationM: 8849, continent: 'Asia', range: 'Himalayas', country: 'Nepal / China', firstAscent: '1953', lon: 86.925, lat: 27.988, blurb: "Earth's highest peak above sea level." },
	{ id: 'k2', name: 'K2', elevationM: 8611, continent: 'Asia', range: 'Karakoram', country: 'Pakistan / China', firstAscent: '1954', lon: 76.513, lat: 35.881, blurb: 'Second-highest and famously the hardest of the 8000ers to climb.' },
	{ id: 'kangchenjunga', name: 'Kangchenjunga', elevationM: 8586, continent: 'Asia', range: 'Himalayas', country: 'Nepal / India', firstAscent: '1955', lon: 88.146, lat: 27.703, blurb: 'Third-highest; its name means "Five Treasures of Snow".' },
	{ id: 'aconcagua', name: 'Aconcagua', elevationM: 6961, continent: 'South America', range: 'Andes', country: 'Argentina', firstAscent: '1897', lon: -70.011, lat: -32.653, blurb: 'Highest peak outside Asia and of the Southern Hemisphere.' },
	{ id: 'denali', name: 'Denali', elevationM: 6190, continent: 'North America', range: 'Alaska Range', country: 'United States', firstAscent: '1913', lon: -151.007, lat: 63.069, blurb: 'Highest in North America; huge base-to-summit rise.' },
	{ id: 'kilimanjaro', name: 'Kilimanjaro', elevationM: 5895, continent: 'Africa', range: 'Volcano (free-standing)', country: 'Tanzania', firstAscent: '1889', lon: 37.355, lat: -3.066, blurb: 'Highest in Africa and the tallest free-standing mountain on Earth.' },
	{ id: 'elbrus', name: 'Mount Elbrus', elevationM: 5642, continent: 'Europe', range: 'Caucasus', country: 'Russia', firstAscent: '1874', lon: 42.439, lat: 43.355, blurb: 'Highest in Europe; a dormant twin-coned volcano.' },
	{ id: 'vinson', name: 'Mount Vinson', elevationM: 4892, continent: 'Antarctica', range: 'Ellsworth Mountains', country: '—', firstAscent: '1966', lon: -85.617, lat: -78.525, blurb: 'Highest in Antarctica; remote and rarely climbed.' },
	{ id: 'puncakjaya', name: 'Puncak Jaya', elevationM: 4884, continent: 'Oceania', range: 'Sudirman Range', country: 'Indonesia', firstAscent: '1962', lon: 137.158, lat: -4.078, blurb: 'Highest island peak and highest in Oceania (Carstensz Pyramid).' },
	{ id: 'montblanc', name: 'Mont Blanc', elevationM: 4808, continent: 'Europe', range: 'Alps', country: 'France / Italy', firstAscent: '1786', lon: 6.865, lat: 45.833, blurb: 'Highest in the Alps; birthplace of modern mountaineering.' },
	{ id: 'matterhorn', name: 'Matterhorn', elevationM: 4478, continent: 'Europe', range: 'Alps', country: 'Switzerland / Italy', firstAscent: '1865', lon: 7.658, lat: 45.976, blurb: 'Iconic pyramidal peak on the Swiss–Italian border.' },
	{ id: 'fuji', name: 'Mount Fuji', elevationM: 3776, continent: 'Asia', range: 'Volcano (free-standing)', country: 'Japan', firstAscent: '663', lon: 138.731, lat: 35.361, blurb: "Japan's highest mountain and a sacred, near-perfect volcanic cone." },
	{ id: 'kosciuszko', name: 'Mount Kosciuszko', elevationM: 2228, continent: 'Oceania', range: 'Great Dividing Range', country: 'Australia', firstAscent: '1840', lon: 148.263, lat: -36.456, blurb: 'Highest peak on the Australian mainland.' }
];

export async function buildMountains() {
	const features = PEAKS.map((p) => ({
		type: 'Feature',
		properties: {
			id: p.id, name: p.name, elevationM: p.elevationM, continent: p.continent,
			range: p.range, country: p.country, firstAscent: p.firstAscent, blurb: p.blurb
		},
		geometry: { type: 'Point', coordinates: [p.lon, p.lat] }
	}));
	for (const p of PEAKS) console.log(`  ✓ ${p.name.padEnd(18)} ${p.elevationM} m`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'Notable High Mountains', generated: new Date().toISOString() },
		features
	};
}

export const mountainsPack = { id: 'mountains', build: buildMountains };
