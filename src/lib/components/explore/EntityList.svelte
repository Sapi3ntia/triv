<script>
	import { attrWithRole } from '$lib/config/schema.js';
	import { colorFor } from '$lib/config/tokens.js';

	/** @type {{ descriptor: any, entities: any[], activeId: string|null,
	 *           onhover?: (id:string)=>void, onselect?: (id:string)=>void }} */
	let { descriptor, entities, activeId, onhover, onselect } = $props();

	const rankAttr = $derived(attrWithRole(descriptor, 'rank'));
	const sorted = $derived(
		rankAttr ? [...entities].sort((a, b) => b[rankAttr.key] - a[rankAttr.key]) : entities
	);

	function color(e) {
		return descriptor.color ? colorFor(descriptor.color.palette, e[descriptor.color.by]) : '#8a94a3';
	}
</script>

<ol class="list">
	{#each sorted as e, i (e.id)}
		<li
			class:active={activeId === e.id}
			onmouseenter={() => onhover?.(e.id)}
			onclick={() => onselect?.(e.id)}
		>
			<span class="rank">{i + 1}</span>
			<span class="dot" style="background:{color(e)}"></span>
			<span class="name">{e[descriptor.name]}</span>
			{#if rankAttr}
				<span class="val">{e[rankAttr.key].toLocaleString()} {rankAttr.unit ?? ''}</span>
			{/if}
		</li>
	{:else}
		<li class="empty">Nothing selected — use “Select all” above.</li>
	{/each}
</ol>

<style>
	.list {
		list-style: none;
		margin: 0;
		padding: 6px;
		overflow-y: auto;
		flex: 1 1 auto;
		min-height: 80px;
	}
	li {
		display: grid;
		grid-template-columns: 24px 10px 1fr auto;
		align-items: center;
		gap: 8px;
		padding: 8px 8px;
		border-radius: 7px;
		cursor: pointer;
		font-size: 14.5px;
	}
	li:hover,
	li.active {
		background: #1f2733;
	}
	li.active {
		box-shadow: inset 2px 0 0 #4aa3ff;
	}
	li.empty {
		display: block;
		cursor: default;
		color: #6b7686;
		font-size: 12.5px;
		text-align: center;
		padding: 18px 8px;
	}
	li.empty:hover {
		background: none;
	}
	.rank {
		color: #6b7686;
		font-variant-numeric: tabular-nums;
		text-align: right;
		font-size: 12px;
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}
	.name {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.val {
		color: #8a94a3;
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
</style>
