// Build the Rivers content pack: curated attributes ⨝ Natural Earth geometry.
// Emits PURE attribute properties only — colour and rank are derived in the UI
// from the descriptor, so re-theming/re-ranking never needs a data rebuild.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadNE, collectLines } from '../lib/natural-earth.mjs';

const HERE = resolve(fileURLToPath(import.meta.url), '..');
const CACHE = resolve(HERE, '../../cache/ne_50m_rivers.geojson');
const NE_URL =
	'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_rivers_lake_centerlines.geojson';

// Curated top-20 by (commonly cited, approximate) length. `match` = NE segment
// names that make up each system; "=" prefix = exact-name match.
const RIVERS = [
	{ id: 'nile', name: 'Nile', continent: 'Africa', lengthKm: 6650,
	  source: 'Lake Victoria basin / Kagera River, East Africa', mouth: 'Mediterranean Sea',
	  countries: ['Uganda', 'South Sudan', 'Sudan', 'Egypt'], cities: ['Cairo', 'Khartoum', 'Aswan'],
	  blurb: 'Traditionally the longest river on Earth; lifeline of ancient Egypt.',
	  match: ['Nile', 'Victoria Nile', 'Albert Nile', 'White Nile'] },
	{ id: 'amazon', name: 'Amazon', continent: 'South America', lengthKm: 6400,
	  source: 'Andes of Peru (Apurímac / Marañón headwaters)', mouth: 'Atlantic Ocean',
	  countries: ['Peru', 'Colombia', 'Brazil'], cities: ['Iquitos', 'Manaus', 'Belém'],
	  blurb: 'By far the largest river by discharge — roughly a fifth of all river water on Earth.',
	  match: ['Amazonas', 'Ucayali', 'Marañón'] },
	{ id: 'yangtze', name: 'Yangtze', continent: 'Asia', lengthKm: 6300,
	  source: 'Tanggula Mountains, Tibetan Plateau', mouth: 'East China Sea',
	  countries: ['China'], cities: ['Chongqing', 'Wuhan', 'Nanjing', 'Shanghai'],
	  blurb: "Longest river in Asia; site of the Three Gorges Dam, the world's largest power station.",
	  match: ['Yangtze', 'Jinsha', 'Chang Jiang'] },
	{ id: 'mississippi', name: 'Mississippi–Missouri', continent: 'North America', lengthKm: 6275,
	  source: 'Rocky Mountains, Montana (Missouri headwaters)', mouth: 'Gulf of Mexico',
	  countries: ['United States'], cities: ['Memphis', 'St. Louis', 'New Orleans'],
	  blurb: 'Longest river system in North America; drains 31 US states.',
	  match: ['Mississippi', 'Missouri'] },
	{ id: 'yenisey', name: 'Yenisey–Angara', continent: 'Asia', lengthKm: 5539,
	  source: 'Selenge River, Mongolia', mouth: 'Kara Sea (Arctic Ocean)',
	  countries: ['Mongolia', 'Russia'], cities: ['Krasnoyarsk', 'Abakan'],
	  blurb: 'Greatest river flowing to the Arctic Ocean; drains central Siberia.',
	  match: ['Yenisey', 'Angara', 'Selenge'] },
	{ id: 'yellow', name: 'Yellow River (Huang He)', continent: 'Asia', lengthKm: 5464,
	  source: 'Bayan Har Mountains, Tibetan Plateau', mouth: 'Bohai Sea',
	  countries: ['China'], cities: ['Lanzhou', 'Zhengzhou', 'Jinan'],
	  blurb: 'Cradle of Chinese civilisation; named for the loess silt that colours it.',
	  match: ['Yellow'] },
	{ id: 'ob', name: 'Ob–Irtysh', continent: 'Asia', lengthKm: 5410,
	  source: 'Altai Mountains', mouth: 'Gulf of Ob (Arctic Ocean)',
	  countries: ['China', 'Kazakhstan', 'Russia'], cities: ['Novosibirsk', 'Omsk'],
	  blurb: 'Major Siberian river system draining the vast West Siberian Plain.',
	  match: ['=Ob', 'Irtysh'] },
	{ id: 'parana', name: 'Paraná', continent: 'South America', lengthKm: 4880,
	  source: 'Confluence of the Paranaíba and Rio Grande, Brazil', mouth: 'Río de la Plata (Atlantic Ocean)',
	  countries: ['Brazil', 'Paraguay', 'Argentina'], cities: ['Rosario', 'Corrientes'],
	  blurb: 'Second-longest in South America; feeds the Itaipú Dam and the Río de la Plata estuary.',
	  match: ['Paraná'] },
	{ id: 'congo', name: 'Congo', continent: 'Africa', lengthKm: 4700,
	  source: 'East African Rift highlands (Lualaba River)', mouth: 'Atlantic Ocean',
	  countries: ['DR Congo', 'Republic of the Congo'], cities: ['Kinshasa', 'Brazzaville', 'Kisangani'],
	  blurb: 'Deepest river in the world (>220 m) and second by discharge after the Amazon.',
	  match: ['Congo', 'Lualaba'] },
	{ id: 'amur', name: 'Amur–Argun', continent: 'Asia', lengthKm: 4444,
	  source: 'Greater Khingan range, NE Mongolia (Argun River)', mouth: 'Sea of Okhotsk',
	  countries: ['Mongolia', 'China', 'Russia'], cities: ['Khabarovsk', 'Blagoveshchensk'],
	  blurb: 'Forms much of the China–Russia border; one of the great free-flowing rivers.',
	  match: ['Amur', 'Argun'] },
	{ id: 'lena', name: 'Lena', continent: 'Asia', lengthKm: 4400,
	  source: 'Baikal Mountains, near Lake Baikal', mouth: 'Laptev Sea (Arctic Ocean)',
	  countries: ['Russia'], cities: ['Yakutsk', 'Lensk'],
	  blurb: 'Easternmost of the three great Siberian rivers; famous for its frozen Lena Pillars.',
	  match: ['=Lena'] },
	{ id: 'mekong', name: 'Mekong', continent: 'Asia', lengthKm: 4350,
	  source: 'Tibetan Plateau (Lancang River)', mouth: 'South China Sea (Vietnam delta)',
	  countries: ['China', 'Myanmar', 'Laos', 'Thailand', 'Cambodia', 'Vietnam'],
	  cities: ['Vientiane', 'Phnom Penh', 'Can Tho'],
	  blurb: 'Crosses six countries; its delta feeds tens of millions across Southeast Asia.',
	  match: ['Mekong', 'Lancang'] },
	{ id: 'mackenzie', name: 'Mackenzie', continent: 'North America', lengthKm: 4241,
	  source: 'Great Slave Lake / Peace River, Canada', mouth: 'Beaufort Sea (Arctic Ocean)',
	  countries: ['Canada'], cities: ['Inuvik', 'Fort Simpson'],
	  blurb: "Canada's longest river; drains the second-largest basin in North America.",
	  match: ['Mackenzie', 'Slave', 'Peace'] },
	{ id: 'niger', name: 'Niger', continent: 'Africa', lengthKm: 4200,
	  source: 'Guinea Highlands', mouth: 'Gulf of Guinea (Atlantic Ocean)',
	  countries: ['Guinea', 'Mali', 'Niger', 'Nigeria'], cities: ['Bamako', 'Niamey', 'Onitsha'],
	  blurb: 'Runs an unusual boomerang course, looping north into the Sahara before turning south.',
	  match: ['Niger'] },
	{ id: 'brahmaputra', name: 'Brahmaputra', continent: 'Asia', lengthKm: 3848,
	  source: 'Angsi Glacier, Tibet (Yarlung Tsangpo)', mouth: 'Bay of Bengal (Ganges delta)',
	  countries: ['China', 'India', 'Bangladesh'], cities: ['Guwahati', 'Dibrugarh'],
	  blurb: 'Carves the world’s deepest canyon in Tibet, then braids across Assam and Bengal.',
	  match: ['Brahmaputra'] },
	{ id: 'murray', name: 'Murray–Darling', continent: 'Oceania', lengthKm: 3672,
	  source: 'Australian Alps / Eastern Highlands', mouth: 'Southern Ocean, South Australia',
	  countries: ['Australia'], cities: ['Albury', 'Mildura', 'Adelaide'],
	  blurb: "Australia's principal river system and agricultural heartland.",
	  match: ['Murray', 'Darling'] },
	{ id: 'tocantins', name: 'Tocantins–Araguaia', continent: 'South America', lengthKm: 3650,
	  source: 'Central Brazilian highlands (Goiás)', mouth: 'Atlantic Ocean (near the Amazon delta)',
	  countries: ['Brazil'], cities: ['Belém', 'Marabá'],
	  blurb: 'Technically separate from the Amazon; site of the Tucuruí hydroelectric dam.',
	  match: ['Tocantins', 'Araguaia'] },
	{ id: 'volga', name: 'Volga', continent: 'Europe', lengthKm: 3530,
	  source: 'Valdai Hills, NW Russia', mouth: 'Caspian Sea',
	  countries: ['Russia'], cities: ['Nizhny Novgorod', 'Kazan', 'Volgograd', 'Astrakhan'],
	  blurb: "Longest river in Europe and Russia's national river; flows to the closed Caspian basin.",
	  match: ['Volga'] },
	{ id: 'madeira', name: 'Madeira', continent: 'South America', lengthKm: 3250,
	  source: 'Confluence of the Beni and Mamoré, Bolivia', mouth: 'Amazon River',
	  countries: ['Bolivia', 'Brazil'], cities: ['Porto Velho'],
	  blurb: 'Largest tributary of the Amazon, carrying huge sediment loads from the Andes.',
	  match: ['Madeira'] },
	{ id: 'indus', name: 'Indus', continent: 'Asia', lengthKm: 3180,
	  source: 'Tibetan Plateau, near Mount Kailash', mouth: 'Arabian Sea',
	  countries: ['China', 'India', 'Pakistan'], cities: ['Sukkur', 'Hyderabad'],
	  blurb: 'Cradle of the Bronze-Age Indus Valley civilisation; backbone of Pakistan.',
	  match: ['Indus'] }
];

/** Build the rivers FeatureCollection. @returns {Promise<object>} */
export async function buildRivers() {
	const ne = await loadNE(CACHE, NE_URL);
	const features = [];
	for (const r of RIVERS) {
		const lines = collectLines(ne, r.match);
		if (lines.length === 0) {
			console.warn(`  ⚠ no geometry for ${r.name}`);
			continue;
		}
		features.push({
			type: 'Feature',
			properties: {
				id: r.id,
				name: r.name,
				continent: r.continent,
				lengthKm: r.lengthKm,
				source: r.source,
				mouth: r.mouth,
				countries: r.countries.join(', '),
				cities: r.cities.join(', '),
				blurb: r.blurb
			},
			geometry: { type: 'MultiLineString', coordinates: lines }
		});
		console.log(`  ✓ ${r.name.padEnd(22)} ${lines.length} segment(s)`);
	}
	return {
		type: 'FeatureCollection',
		metadata: {
			title: 'Top 20 Longest Rivers',
			generated: new Date().toISOString(),
			geometrySource: 'Natural Earth 50m rivers/lake centerlines (public domain)',
			note: 'Lengths are commonly-cited approximations; rankings vary by measurement method.'
		},
		features
	};
}

/** What build-all needs to know to write this pack. */
export const riversPack = { id: 'rivers', build: buildRivers };
