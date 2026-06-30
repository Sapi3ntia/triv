<script>
	// Stage for non-geo categories: an image/name grid instead of a map.
	// Same hover/select contract as the map, so the sidebar list + detail just work.
	import { attrWithRole } from '$lib/config/schema.js';
	import { colorFor } from '$lib/config/tokens.js';

	/** @type {{ descriptor: any, entities: any[], activeId: string|null,
	 *           onhover?: (id:string)=>void, onselect?: (id:string)=>void }} */
	let { descriptor, entities, activeId, onhover, onselect } = $props();

	const imageAttr = attrWithRole(descriptor, 'image');

	function color(e) {
		return descriptor.color ? colorFor(descriptor.color.palette, e[descriptor.color.by]) : '#888';
	}
</script>

<div class="gallery">
	{#each entities as e (e.id)}
		<button
			class="card"
			class:active={activeId === e.id}
			style="--c:{color(e)}"
			onmouseenter={() => onhover?.(e.id)}
			onclick={() => onselect?.(e.id)}
		>
			{#if imageAttr}<img src={e[imageAttr.key]} alt={e[descriptor.name]} loading="lazy" />{/if}
			<span class="label">{e[descriptor.name]}</span>
		</button>
	{/each}
</div>

<style>
	.gallery {
		position: absolute;
		inset: 0;
		overflow-y: auto;
		padding: 18px;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 14px;
		align-content: start;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px;
		background: #151a22;
		border: 1px solid #232a35;
		border-radius: 11px;
		cursor: pointer;
		color: #e6e8eb;
		text-align: left;
	}
	.card:hover,
	.card.active {
		border-color: var(--c);
		background: #1a212c;
	}
	.card img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 6px;
		background: #0b0e13;
		box-shadow: 0 1px 6px #0006;
	}
	.label {
		font-size: 13px;
		font-weight: 600;
		display: flex;
		align-items: center;
		gap: 7px;
	}
	.label::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--c);
		flex: none;
	}
</style>
