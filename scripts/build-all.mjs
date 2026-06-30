// Build every category content pack into static/data/<id>.geojson.
// Adding a category = add one entry to PACKS.
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { riversPack } from './build/categories/rivers.mjs';
import { mountainsPack } from './build/categories/mountains.mjs';
import { flagsPack } from './build/categories/flags.mjs';
import { capitalsPack } from './build/categories/capitals.mjs';
import { desertsPack } from './build/categories/deserts.mjs';
import { waterfallsPack } from './build/categories/waterfalls.mjs';
import { lakesPack } from './build/categories/lakes.mjs';
import { volcanoesPack } from './build/categories/volcanoes.mjs';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const OUT_DIR = resolve(ROOT, 'static/data');

const PACKS = [
	riversPack, mountainsPack, flagsPack, capitalsPack,
	desertsPack, waterfallsPack, lakesPack, volcanoesPack
];

async function main() {
	await mkdir(OUT_DIR, { recursive: true });
	for (const pack of PACKS) {
		console.log(`\n▶ ${pack.id}`);
		const fc = await pack.build();
		const out = resolve(OUT_DIR, `${pack.id}.geojson`);
		await writeFile(out, JSON.stringify(fc));
		console.log(`  → ${out} (${fc.features.length} features)`);
	}
	console.log('\nDone.');
}

main().catch((e) => {
	console.error('Build failed:', e.message);
	process.exit(1);
});
