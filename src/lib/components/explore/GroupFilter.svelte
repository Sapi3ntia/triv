<script>
	// Toggleable legend for the colour/group field (continents). Clicking a chip
	// toggles that group on the map + list/gallery. "Select all" shows every group
	// and (on map categories) labels every feature; "None" clears the selection.
	import { colorFor } from '$lib/config/tokens.js';

	/** @type {{ descriptor: any, values: string[], active: Set<string>,
	 *           labelsOn?: boolean, hasMap?: boolean,
	 *           ontoggle?: (v:string)=>void, onall?: ()=>void, onnone?: ()=>void }} */
	let { descriptor, values, active, labelsOn = false, hasMap = false, ontoggle, onall, onnone } = $props();

	const palette = $derived(descriptor.color?.palette);
	const allOn = $derived(active.size === values.length);
	const noneOn = $derived(active.size === 0);
	// On map categories the button is a label-everything toggle; elsewhere it just
	// selects every group.
	const selectActive = $derived(hasMap ? labelsOn : allOn);
	const selectTitle = $derived(
		hasMap
			? labelsOn
				? 'Labels shown on the map — click to hide'
				: 'Show every group and label them all on the map'
			: 'Show every group'
	);
</script>

<div class="legend">
	<div class="actions">
		<button class="chip set" class:active={selectActive} title={selectTitle} onclick={() => onall?.()}>
			{hasMap && labelsOn ? 'Labels on ✓' : 'Select all'}
		</button>
		<button class="chip set" class:active={noneOn} onclick={() => onnone?.()}>None</button>
	</div>
	<div class="chips">
		{#each values as v (v)}
			<button
				class="chip"
				class:dim={!active.has(v)}
				style="--c:{palette ? colorFor(palette, v) : '#888'}"
				onclick={() => ontoggle?.(v)}
			>
				<span class="dot"></span>{v}
			</button>
		{/each}
	</div>
</div>

<style>
	.legend { padding: 10px 14px 4px; }
	.actions { display: flex; gap: 6px; margin-bottom: 8px; }
	.chips {
		display: flex; flex-wrap: wrap; gap: 6px;
		max-height: 132px; overflow-y: auto;
	}
	.chip {
		display: inline-flex; align-items: center; gap: 6px;
		padding: 5px 10px; font-size: 13px; border-radius: 99px; cursor: pointer;
		border: 1px solid #2b3340; background: #1a212c; color: #d4dae2;
	}
	.chip:hover { background: #232c39; }
	.chip.dim { opacity: 0.4; }
	.chip.set { font-weight: 600; }
	.chip.set.active { border-color: #4aa3ff; color: #eaf1f9; background: #1f2a38; }
	.dot { width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
</style>
