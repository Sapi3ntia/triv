// Generic MapLibre wrapper — category-agnostic.
// Given a descriptor + its GeoJSON it builds the right layers (line / point /
// polygon), colours them from the descriptor's palette, and exposes a tiny
// imperative API (highlight / focus) plus hover/click callbacks. No category
// knows anything map-specific; this file is the only place layers live.

import maplibregl from 'maplibre-gl';
import { PALETTES } from '$lib/config/tokens.js';

const SRC = 'features';
const LABELS = 'feat-labels'; // optional symbol layer drawn on top (the "label all" toggle)
// Base-map styles by theme. Both are free, key-less MapLibre vector styles from
// CARTO, so day/night look consistent. Swapped at runtime via setTheme().
const STYLES = {
	dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
	light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'
};
const FALLBACK_COLOR = '#5aa9e6';

/** Build a MapLibre `match` colour expression from a descriptor's palette. */
function colorExpr(descriptor) {
	if (!descriptor.color) return FALLBACK_COLOR;
	const pal = PALETTES[descriptor.color.palette];
	if (!pal) return FALLBACK_COLOR;
	const expr = ['match', ['get', descriptor.color.by]];
	for (const [k, v] of Object.entries(pal)) expr.push(k, v);
	expr.push('#8a94a3'); // fallback colour
	return expr;
}

const ACTIVE = ['boolean', ['feature-state', 'active'], false];

function computeBbox(geometry) {
	let minX = 180, minY = 90, maxX = -180, maxY = -90;
	const visit = (coords, depth) => {
		if (depth === 0) {
			const [x, y] = coords;
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
		} else {
			for (const c of coords) visit(c, depth - 1);
		}
	};
	const depthByType = { Point: 0, LineString: 1, MultiLineString: 2, Polygon: 2, MultiPolygon: 3 };
	visit(geometry.coordinates, depthByType[geometry.type] ?? 1);
	return [[minX, minY], [maxX, maxY]];
}

export class MapController {
	/**
	 * @param {HTMLElement} container
	 * @param {{ onHover?: (id:string|null, point?:{x:number,y:number}, props?:object) => void,
	 *           onClick?: (id:string) => void }} [cb]
	 */
	constructor(container, { onHover, onClick, theme = 'dark' } = {}) {
		this.onHover = onHover;
		this.onClick = onClick;
		this.theme = theme;
		this.bbox = new Map();
		this.activeId = null;
		this.hitLayer = null;
		this.layers = [];
		// Kept so the layer stack can be rebuilt after a base-style swap, which
		// wipes all custom sources/layers.
		this.descriptor = null;
		this.geojson = null;
		this.filterField = null;
		this.filterValues = null;
		this.labelsOn = false; // "label all" toggle; re-applied after style/category swaps
		this._handlers = null;

		this.map = new maplibregl.Map({
			container,
			style: STYLES[theme] ?? STYLES.dark,
			center: [12, 24],
			zoom: 1.3,
			attributionControl: { compact: true }
		});
		this.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
		this.ready = new Promise((res) => this.map.on('load', res));
	}

	/** Render a category. Safe to call again to switch categories. */
	async setCategory(descriptor, geojson) {
		await this.ready;
		this.descriptor = descriptor;
		this.geojson = geojson;
		this.bbox.clear();
		for (const f of geojson.features) this.bbox.set(f.properties.id, computeBbox(f.geometry));
		this._install(true);
	}

	/**
	 * Switch the base-map between 'dark' and 'light'. setStyle() drops every
	 * custom source/layer, so we rebuild the current category (preserving view,
	 * filter and highlight) once the new style has loaded.
	 * @param {'dark'|'light'} theme
	 */
	async setTheme(theme) {
		if (theme === this.theme || !STYLES[theme]) return;
		this.theme = theme;
		await this.ready;
		await new Promise((resolve) => {
			this.map.once('style.load', () => {
				if (this.descriptor) this._install(false); // keep current view
				resolve();
			});
			this.map.setStyle(STYLES[theme]);
		});
	}

	/**
	 * (Re)build the source + layers for the current descriptor and reapply any
	 * filter/highlight. Used on first render and after a base-style swap.
	 * @param {boolean} fit  whether to zoom to fit all features
	 */
	_install(fit) {
		const d = this.descriptor;
		if (!d) return;
		this._removeLayers();
		if (this.map.getSource(SRC)) this.map.getSource(SRC).setData(this.geojson);
		else this.map.addSource(SRC, { type: 'geojson', data: this.geojson, promoteId: 'id' });

		const color = colorExpr(d);
		if (d.geometry === 'point') this._addPointLayers(color);
		else if (d.geometry === 'polygon') this._addPolygonLayers(color);
		else this._addLineLayers(color); // default
		this._wireEvents();

		if (this.labelsOn) this._addLabelLayer(); // re-add before filter so it gets filtered too
		if (this.filterField !== null) this.setFilter(this.filterField, this.filterValues);
		if (this.activeId) this.map.setFeatureState({ source: SRC, id: this.activeId }, { active: true });
		if (fit) this._fitAll();
	}

	// ---- layer builders (one branch per geometry type) ----------------------

	_addLineLayers(color) {
		this._add({
			id: 'feat-glow', type: 'line',
			layout: { 'line-cap': 'round', 'line-join': 'round' },
			paint: { 'line-color': color, 'line-blur': 4, 'line-opacity': 0.55,
				'line-width': ['case', ACTIVE, 11, 0] }
		});
		this._add({
			id: 'feat-base', type: 'line',
			layout: { 'line-cap': 'round', 'line-join': 'round' },
			paint: {
				'line-color': color,
				'line-opacity': ['case', ACTIVE, 1, 0.78],
				'line-width': ['interpolate', ['linear'], ['zoom'],
					1, ['case', ACTIVE, 3, 1.2], 6, ['case', ACTIVE, 6, 2.5]]
			}
		});
		this._add({ id: 'feat-hit', type: 'line',
			paint: { 'line-color': '#000', 'line-width': 14, 'line-opacity': 0 } });
		this.hitLayer = 'feat-hit';
	}

	_addPointLayers(color) {
		this._add({
			id: 'feat-glow', type: 'circle',
			paint: { 'circle-color': color, 'circle-blur': 1, 'circle-opacity': 0.5,
				'circle-radius': ['case', ACTIVE, 16, 0] }
		});
		this._add({
			id: 'feat-base', type: 'circle',
			paint: {
				'circle-color': color, 'circle-opacity': 0.9,
				'circle-stroke-color': '#fff', 'circle-stroke-width': ['case', ACTIVE, 2, 0.5],
				'circle-radius': ['interpolate', ['linear'], ['zoom'],
					1, ['case', ACTIVE, 6, 3], 6, ['case', ACTIVE, 10, 5]]
			}
		});
		this.hitLayer = 'feat-base';
	}

	_addPolygonLayers(color) {
		this._add({ id: 'feat-fill', type: 'fill',
			paint: { 'fill-color': color, 'fill-opacity': ['case', ACTIVE, 0.5, 0.18] } });
		this._add({ id: 'feat-line', type: 'line',
			paint: { 'line-color': color, 'line-width': ['case', ACTIVE, 2.5, 1] } });
		this.hitLayer = 'feat-fill';
	}

	_add(layer) {
		this.map.addLayer({ source: SRC, ...layer });
		this.layers.push(layer.id);
	}

	_removeLayers() {
		if (this.map.getLayer(LABELS)) this.map.removeLayer(LABELS);
		for (const id of this.layers) if (this.map.getLayer(id)) this.map.removeLayer(id);
		this.layers = [];
		this.hitLayer = null;
	}

	// ---- labels (the "label all" toggle) -------------------------------------

	/**
	 * Show/hide a name label on every feature at once. Honors the active filter
	 * and survives theme/category swaps (re-added by _install when labelsOn).
	 * @param {boolean} on
	 */
	setLabels(on) {
		this.labelsOn = on;
		if (on) this._addLabelLayer();
		else if (this.map.getLayer(LABELS)) this.map.removeLayer(LABELS);
	}

	_addLabelLayer() {
		const d = this.descriptor;
		if (!d || this.map.getLayer(LABELS)) return;
		const isLine = d.geometry === 'line';
		const isPoint = d.geometry === 'point';
		const dark = this.theme === 'dark';
		this.map.addLayer({
			id: LABELS,
			source: SRC,
			type: 'symbol',
			layout: {
				'text-field': ['get', d.name],
				'text-font': ['Open Sans Regular'], // present in both CARTO glyph sets
				'text-size': isLine ? 11 : 12,
				'symbol-placement': isLine ? 'line' : 'point',
				'text-anchor': isPoint ? 'top' : 'center',
				'text-offset': isPoint ? [0, 0.7] : [0, 0],
				'text-max-width': 8,
				'text-allow-overlap': false,
				'text-ignore-placement': false
			},
			paint: {
				'text-color': dark ? '#eef3f8' : '#1b2533',
				'text-halo-color': dark ? '#0b0e13' : '#ffffff',
				'text-halo-width': 1.4
			}
		});
		// Match whatever filter the feature layers are currently using.
		const expr = this.filterValues
			? ['in', ['get', this.filterField], ['literal', this.filterValues]]
			: null;
		this.map.setFilter(LABELS, expr);
	}

	// ---- events --------------------------------------------------------------

	_wireEvents() {
		// Detach any previous binding first — _install() re-runs on every style
		// swap, and stale layer-scoped listeners would otherwise double up.
		if (this._handlers) {
			const h = this._handlers;
			this.map.off('mousemove', h.layer, h.move);
			this.map.off('mouseleave', h.layer, h.leave);
			this.map.off('click', h.layer, h.click);
		}
		const layer = this.hitLayer;
		const move = (e) => {
			const f = e.features?.[0];
			if (!f) return;
			this.map.getCanvas().style.cursor = 'pointer';
			this.highlight(f.id);
			this.onHover?.(f.id, e.point, f.properties);
		};
		const leave = () => {
			this.map.getCanvas().style.cursor = '';
			this.onHover?.(null);
		};
		const click = (e) => {
			const f = e.features?.[0];
			if (f) this.onClick?.(f.id);
		};
		this.map.on('mousemove', layer, move);
		this.map.on('mouseleave', layer, leave);
		this.map.on('click', layer, click);
		this._handlers = { layer, move, leave, click };
	}

	// ---- imperative API ------------------------------------------------------

	highlight(id) {
		if (this.activeId === id) return;
		if (this.activeId) this.map.setFeatureState({ source: SRC, id: this.activeId }, { active: false });
		if (id) this.map.setFeatureState({ source: SRC, id }, { active: true });
		this.activeId = id;
	}

	clearHighlight() {
		this.highlight(null);
	}

	focus(id) {
		const bb = this.bbox.get(id);
		if (bb) this.map.fitBounds(bb, { padding: 70, duration: 900, maxZoom: 6 });
	}

	/** Zoom back out to show all features (e.g. between quiz questions). */
	resetView() {
		this._fitAll(true);
	}

	/**
	 * Show only features whose `field` is in `values` (null = show all).
	 * Used by the Explore continent filter.
	 */
	setFilter(field, values) {
		this.filterField = field;
		this.filterValues = values;
		const expr = values ? ['in', ['get', field], ['literal', values]] : null;
		for (const id of this.layers) if (this.map.getLayer(id)) this.map.setFilter(id, expr);
		if (this.map.getLayer(LABELS)) this.map.setFilter(LABELS, expr);
	}

	_fitAll(animate = false) {
		let bb = null;
		for (const b of this.bbox.values()) {
			if (!bb) bb = [[b[0][0], b[0][1]], [b[1][0], b[1][1]]];
			else {
				bb[0][0] = Math.min(bb[0][0], b[0][0]);
				bb[0][1] = Math.min(bb[0][1], b[0][1]);
				bb[1][0] = Math.max(bb[1][0], b[1][0]);
				bb[1][1] = Math.max(bb[1][1], b[1][1]);
			}
		}
		if (bb) this.map.fitBounds(bb, { padding: 40, maxZoom: 3, duration: animate ? 700 : 0 });
	}

	destroy() {
		this.map?.remove();
	}
}
