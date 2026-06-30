// Reusable Natural Earth helpers for any geometry-backed category.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Load a Natural Earth GeoJSON, caching the download for offline-reproducible builds.
 * @param {string} cachePath  local cache file
 * @param {string} url        remote source
 */
export async function loadNE(cachePath, url) {
	if (existsSync(cachePath)) return JSON.parse(await readFile(cachePath, 'utf8'));
	console.log('Cache miss — downloading', url);
	const res = await fetch(url);
	if (!res.ok) throw new Error(`download failed: ${res.status}`);
	const text = await res.text();
	await mkdir(dirname(cachePath), { recursive: true });
	await writeFile(cachePath, text);
	return JSON.parse(text);
}

const norm = (s) => (s || '').toLowerCase();

/**
 * Does a NE feature's name(s) match any pattern? A "=" prefix forces exact match
 * (for short names that collide as substrings, e.g. Ob⊂Tobol, Lena⊂Magdalena).
 * @param {Record<string, any>} props
 * @param {string[]} patterns
 */
export function nameMatches(props, patterns) {
	const fields = [props.name, props.name_en, props.name_alt].filter(Boolean).map(norm);
	return patterns.some((p) =>
		p.startsWith('=') ? fields.includes(norm(p.slice(1))) : fields.some((f) => f.includes(norm(p)))
	);
}

/** Flatten LineString / MultiLineString into an array of coordinate lines. */
export function toLines(geom) {
	if (!geom) return [];
	if (geom.type === 'LineString') return [geom.coordinates];
	if (geom.type === 'MultiLineString') return geom.coordinates;
	return [];
}

/** Collect every NE line matching `patterns`, flattened. */
export function collectLines(ne, patterns) {
	const lines = [];
	for (const f of ne.features) {
		if (nameMatches(f.properties, patterns)) lines.push(...toLines(f.geometry));
	}
	return lines;
}
