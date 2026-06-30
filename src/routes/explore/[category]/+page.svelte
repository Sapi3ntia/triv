<script>
	import { onMount, onDestroy } from 'svelte';
	import { page } from '$app/state';
	import { base } from '$app/paths';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { getCategory } from '$lib/config/categories/index.js';
	import { attrWithRole } from '$lib/config/schema.js';
	import { MapController } from '$lib/engine/MapController.js';
	import AppShell from '$lib/components/AppShell.svelte';
	import ModeTabs from '$lib/components/ModeTabs.svelte';
	import EntityList from '$lib/components/explore/EntityList.svelte';
	import EntityDetail from '$lib/components/explore/EntityDetail.svelte';
	import GalleryStage from '$lib/components/explore/GalleryStage.svelte';
	import GroupFilter from '$lib/components/explore/GroupFilter.svelte';

	const descriptor = getCategory(page.params.category);
	const hasMap = descriptor ? descriptor.geometry !== 'none' : false;
	const groupField = descriptor?.color?.by ?? null;

	let entities = $state([]);
	let activeId = $state(null);
	let tip = $state(null); // { label, sub, x, y }
	let active = $state(new Set()); // active group (continent) values
	let labelsOn = $state(false); // "Select all" → name every feature on the map

	const activeEntity = $derived(entities.find((e) => e.id === activeId) ?? null);
	const rankAttr = descriptor ? attrWithRole(descriptor, 'rank') : null;
	const rankMax = $derived(
		rankAttr ? Math.max(1, ...entities.map((e) => e[rankAttr.key] || 0)) : 1
	);

	// distinct group values (continents), and the filtered set shown in list/gallery
	const groupValues = $derived(
		groupField ? [...new Set(entities.map((e) => e[groupField]))].sort() : []
	);
	// `active` is the set of currently-visible groups. Map + list show exactly it;
	// an empty set is a valid "show nothing" state (reachable via the None button).
	const filtered = $derived(
		groupField && active.size < groupValues.length
			? entities.filter((e) => active.has(e[groupField]))
			: entities
	);

	function applyMapFilter() {
		if (!controller || !groupField) return;
		const all = active.size === groupValues.length;
		controller.setFilter(groupField, all ? null : [...active]);
	}
	function toggleGroup(v) {
		const next = new Set(active);
		next.has(v) ? next.delete(v) : next.add(v);
		active = next;
		applyMapFilter();
	}
	// "Select all": show every group AND label every feature on the map. It's a
	// toggle — a second click turns the labels back off (selection stays on).
	function selectAll() {
		if (labelsOn) {
			labelsOn = false;
			controller?.setLabels(false);
			return;
		}
		active = new Set(groupValues);
		applyMapFilter();
		labelsOn = true;
		controller?.setLabels(true);
	}
	function noGroups() {
		active = new Set();
		applyMapFilter();
		labelsOn = false;
		controller?.setLabels(false);
	}

	let mapEl;
	let controller;

	onMount(async () => {
		if (!descriptor) return;
		const data = await fetch(base + descriptor.data).then((r) => r.json());
		entities = data.features.map((f) => f.properties);
		if (groupField) active = new Set(entities.map((e) => e[groupField]));

		if (!hasMap) return; // non-geo categories use the gallery stage

		controller = new MapController(mapEl, {
			theme: ui.mapTheme,
			onHover: (id, point, props) => {
				if (id) {
					activeId = id;
					tip = point
						? {
								label: props[descriptor.name],
								sub: rankAttr ? `≈ ${(+props[rankAttr.key]).toLocaleString()} ${rankAttr.unit ?? ''}` : '',
								x: point.x,
								y: point.y
							}
						: null;
				} else {
					tip = null;
				}
			},
			onClick: (id) => controller.focus(id)
		});
		await controller.setCategory(descriptor, data);
	});

	onDestroy(() => controller?.destroy());

	// Follow the global day/night toggle (controller swaps the base style).
	$effect(() => {
		ui.mapTheme; // track
		controller?.setTheme(ui.mapTheme);
	});

	function hoverList(id) {
		activeId = id;
		controller?.highlight(id);
	}
	function selectList(id) {
		activeId = id;
		controller?.highlight(id);
		controller?.focus(id);
	}
</script>

<svelte:head><title>{descriptor ? descriptor.label : 'Unknown'} — Explore</title></svelte:head>

{#if !descriptor}
	<div class="missing"><a href="{base}/">← Home</a><p>Unknown category “{page.params.category}”.</p></div>
{:else}
	<AppShell>
		{#snippet brand()}<a href="{base}/" class="home-link">🌍 World Atlas</a> <span class="sep">·</span> {descriptor.label}{/snippet}
		{#snippet header()}<ModeTabs {descriptor} current="explore" />{/snippet}

		{#snippet sidebar()}
			<div class="panel-head">
				<p class="sub">
					{hasMap
						? 'Hover an item — on the map or here — to highlight it. Click to zoom.'
						: 'Hover a card or list item to see details.'}
				</p>
			</div>
			{#if groupField && groupValues.length > 1}
				<GroupFilter {descriptor} values={groupValues} {active} {labelsOn} {hasMap} ontoggle={toggleGroup} onall={selectAll} onnone={noGroups} />
			{/if}
			<EntityList {descriptor} entities={filtered} {activeId} onhover={hoverList} onselect={selectList} />
			<EntityDetail {descriptor} entity={activeEntity} {rankMax} />
		{/snippet}

		{#if hasMap}
			<div class="map" bind:this={mapEl}></div>
			{#if tip}
				<div class="tip" style="left:{tip.x}px; top:{tip.y}px">
					<strong>{tip.label}</strong>{#if tip.sub}<br /><span>{tip.sub}</span>{/if}
				</div>
			{/if}
		{:else}
			<GalleryStage {descriptor} entities={filtered} {activeId} onhover={hoverList} onselect={selectList} />
		{/if}
	</AppShell>
{/if}

<style>
	:global(html, body) { margin: 0; height: 100%; }
	:global(body) { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0e1116; color: #e6e8eb; }

	.home-link { color: inherit; text-decoration: none; }
	.home-link:hover { text-decoration: underline; }
	.sep { color: #46505f; }

	.panel-head { padding: 12px 18px 4px; }
	.sub { margin: 0; font-size: 12px; color: #8a94a3; line-height: 1.4; }
	.credit { padding: 8px 18px; font-size: 10px; color: #545d6b; border-top: 1px solid #232a35; }

	.map { position: absolute; inset: 0; }
	.tip {
		position: absolute; transform: translate(12px, -50%);
		background: #0b0e13ee; border: 1px solid #2b3340; border-radius: 6px;
		padding: 5px 9px; font-size: 12px; pointer-events: none; white-space: nowrap; box-shadow: 0 4px 14px #0008;
	}
	.tip span { color: #9aa6b4; }

	.missing { padding: 60px; text-align: center; }
	.missing a { color: #4aa3ff; }
</style>
