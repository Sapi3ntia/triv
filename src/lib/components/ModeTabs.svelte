<script>
	import { base } from '$app/paths';
	import { modesFor } from '$lib/engine/questionRegistry.js';

	/** @type {{ descriptor: any, current: string }} */
	let { descriptor, current } = $props();
	const modes = $derived(modesFor(descriptor));
</script>

<a class="tab" class:active={current === 'explore'} href="{base}/explore/{descriptor.id}">🗺 Explore</a>
{#each modes as m (m.id)}
	<a class="tab" class:active={current === m.id} href="{base}/quiz/{descriptor.id}/{m.id}">{m.icon} {m.label}</a>
{/each}

<style>
	.tab {
		padding: 5px 11px;
		border-radius: 7px;
		font-size: 13px;
		color: #aeb8c4;
		text-decoration: none;
		border: 1px solid transparent;
	}
	.tab:hover { background: #1c2530; }
	.tab.active { background: #1f2a38; color: #eaf1f9; border-color: #2f3e50; }
</style>
