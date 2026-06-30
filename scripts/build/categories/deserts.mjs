// Deserts content pack — POLYGON geometry (exercises the third map stage type).
// Outlines are coarse approximations (a handful of vertices each), enough to
// recognise extent on the map. Ranked by area; coloured by continent.

// [id, name, continent, areaKm2, type, ring(lon/lat vertices)]
const ROWS = [
	['sahara', 'Sahara', 'Africa', 9200000, 'Hot', [[-13, 21], [-8, 28], [10, 31], [25, 31], [33, 24], [30, 16], [12, 15], [-12, 16]]],
	['arabian', 'Arabian', 'Asia', 2330000, 'Hot', [[35, 30], [42, 30], [55, 25], [58, 18], [52, 15], [44, 16], [38, 22]]],
	['gobi', 'Gobi', 'Asia', 1295000, 'Cold', [[88, 42], [100, 45], [112, 44], [116, 42], [110, 40], [98, 39], [90, 40]]],
	['kalahari', 'Kalahari', 'Africa', 900000, 'Semi-arid', [[20, -20], [24, -20], [26, -24], [25, -28], [21, -28], [19, -24]]],
	['patagonian', 'Patagonian', 'South America', 670000, 'Cold', [[-71, -40], [-66, -40], [-65, -46], [-68, -50], [-72, -49], [-72, -44]]],
	['syrian', 'Syrian', 'Asia', 500000, 'Hot', [[36, 36], [42, 36], [44, 32], [40, 30], [36, 31], [35, 34]]],
	['greatvictoria', 'Great Victoria', 'Oceania', 350000, 'Hot', [[122, -27], [130, -27], [132, -30], [129, -32], [123, -31], [121, -29]]],
	['chihuahuan', 'Chihuahuan', 'North America', 362000, 'Hot', [[-107, 32], [-103, 31], [-104, 26], [-105, 24], [-108, 27], [-108, 30]]],
	['sonoran', 'Sonoran', 'North America', 260000, 'Hot', [[-116, 33], [-112, 33], [-110, 30], [-112, 28], [-115, 29]]],
	['thar', 'Thar', 'Asia', 200000, 'Hot', [[69, 28], [74, 29], [75, 26], [73, 24], [70, 25]]],
	['mojave', 'Mojave', 'North America', 124000, 'Hot', [[-118, 35.5], [-115, 35.5], [-114, 34.5], [-115.5, 33.5], [-117.5, 34]]],
	['atacama', 'Atacama', 'South America', 105000, 'Cold (driest)', [[-70.5, -19], [-69.4, -19], [-69, -24], [-70, -27], [-71, -25], [-71, -21]]],
	['namib', 'Namib', 'Africa', 81000, 'Coastal', [[12, -19], [15, -20], [16, -25], [15, -27], [13, -26], [12, -22]]]
];

function closeRing(ring) {
	const r = ring.slice();
	const [a, b] = r[0];
	const [x, y] = r[r.length - 1];
	if (a !== x || b !== y) r.push([a, b]);
	return r;
}

export async function buildDeserts() {
	const features = ROWS.map(([id, name, continent, areaKm2, type, ring]) => ({
		type: 'Feature',
		properties: { id, name, continent, areaKm2, type },
		geometry: { type: 'Polygon', coordinates: [closeRing(ring)] }
	}));
	console.log(`  ✓ ${ROWS.length} deserts`);
	return {
		type: 'FeatureCollection',
		metadata: { title: 'Major Deserts', generated: new Date().toISOString(), note: 'Outlines are coarse approximations; areas commonly cited.' },
		features
	};
}

export const desertsPack = { id: 'deserts', build: buildDeserts };
