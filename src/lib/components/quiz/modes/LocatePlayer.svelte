<script>
	// Map-as-quiz-stage: the player owns a MapController and answers on click.
	// The map persists across questions; $effect resets per-question state.
	import { onMount, onDestroy } from 'svelte';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { MapController } from '$lib/engine/MapController.js';

	/** @type {{ question: any, descriptor: any, data: any, onanswer?: (ok:boolean)=>void }} */
	let { question, descriptor, data, onanswer } = $props();

	let mapEl;
	let controller;
	let ready = $state(false);
	let answered = $state(false);
	let result = $state(null); // { correct, pickedId }

	onMount(async () => {
		controller = new MapController(mapEl, { theme: ui.mapTheme, onClick: handleClick });
		await controller.setCategory(descriptor, data);
		ready = true;
	});
	onDestroy(() => controller?.destroy());

	// Follow the global day/night toggle.
	$effect(() => {
		ui.mapTheme; // track
		controller?.setTheme(ui.mapTheme);
	});

	// New question → clear state and zoom back out (map instance persists).
	$effect(() => {
		question; // track
		answered = false;
		result = null;
		if (controller) {
			controller.clearHighlight();
			controller.resetView();
		}
	});

	function handleClick(id) {
		if (answered) return;
		answered = true;
		result = { correct: id === question.targetId, pickedId: id };
		controller.highlight(question.targetId);
		controller.focus(question.targetId);
		onanswer?.(result.correct);
	}

	const pickedName = $derived(result ? question.namesById[result.pickedId] : '');
</script>

<div class="locate">
	<div class="bar">
		<span class="q">Find <b>{question.name}</b> on the map</span>
		{#if answered}
			<span class="res" class:ok={result.correct} class:bad={!result.correct}>
				{#if result.correct}
					✓ Correct!
				{:else}
					✗ You picked {pickedName} — {question.name} is highlighted
				{/if}
			</span>
		{:else}
			<span class="hint">Click a feature on the map</span>
		{/if}
	</div>
	<div class="map" bind:this={mapEl}></div>
	{#if !ready}<div class="loading">Loading map…</div>{/if}
</div>

<style>
	.locate { position: absolute; inset: 0; display: flex; flex-direction: column; }
	.bar {
		display: flex; align-items: center; justify-content: space-between; gap: 12px;
		padding: 12px 16px; background: #11161d; border-bottom: 1px solid #232a35;
		font-size: 14px; flex: none; z-index: 2;
	}
	.q b { color: #eaf1f9; }
	.hint { color: #6b7686; font-size: 12px; }
	.res { font-weight: 700; font-size: 13px; }
	.res.ok { color: #2ecc71; }
	.res.bad { color: #e87a72; }
	.map { position: relative; flex: 1 1 auto; min-height: 0; }
	.loading { position: absolute; inset: 0; display: grid; place-items: center; color: #6b7686; pointer-events: none; }
</style>
