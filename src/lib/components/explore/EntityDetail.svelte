<script>
	import { attrWithRole } from '$lib/config/schema.js';
	import { colorFor } from '$lib/config/tokens.js';

	/** @type {{ descriptor: any, entity: any|null, rankMax: number }} */
	let { descriptor, entity, rankMax } = $props();

	const rankAttr = $derived(attrWithRole(descriptor, 'rank'));
	const chipAttr = $derived(attrWithRole(descriptor, 'color') ?? attrWithRole(descriptor, 'group'));
	const blurbAttr = $derived(attrWithRole(descriptor, 'blurb'));
	const imageAttr = $derived(attrWithRole(descriptor, 'image'));

	const color = $derived(
		descriptor.color && entity ? colorFor(descriptor.color.palette, entity[descriptor.color.by]) : '#8a94a3'
	);

	// Plain key/value rows = every attribute that isn't the title, the colour
	// chip, the rank bar, the image, or the blurb paragraph.
	const rows = $derived(
		descriptor.attributes.filter((a) => {
			const r = a.roles ?? [];
			return (
				!r.includes('name') &&
				!r.includes('blurb') &&
				!r.includes('rank') &&
				!r.includes('image') &&
				a !== chipAttr
			);
		})
	);

	function fmt(a) {
		const v = entity[a.key];
		return a.type === 'number' && typeof v === 'number'
			? v.toLocaleString() + (a.unit ? ' ' + a.unit : '')
			: v;
	}
</script>

{#if entity}
	<section class="detail">
		{#if imageAttr && entity[imageAttr.key]}
			<img class="hero" src={entity[imageAttr.key]} alt={entity[descriptor.name]} />
		{/if}
		<div class="head">
			{#if chipAttr}<span class="chip" style="background:{color}">{entity[chipAttr.key]}</span>{/if}
			<h2>{entity[descriptor.name]}</h2>
		</div>
		{#if rankAttr}
			<div class="bar"><span style="width:{(entity[rankAttr.key] / rankMax) * 100}%; background:{color}"></span></div>
			<div class="big">≈ {entity[rankAttr.key].toLocaleString()} {rankAttr.unit ?? ''}</div>
		{/if}
		<dl>
			{#each rows as a (a.key)}
				{#if entity[a.key] != null && entity[a.key] !== ''}
					<dt>{a.label}</dt>
					<dd>{fmt(a)}</dd>
				{/if}
			{/each}
		</dl>
		{#if blurbAttr && entity[blurbAttr.key]}<p class="blurb">{entity[blurbAttr.key]}</p>{/if}
	</section>
{:else}
	<section class="detail empty">
		Hover an item — on the map or the list — to see its details. Values are approximate.
	</section>
{/if}

<style>
	.detail {
		padding: 14px 18px;
		border-top: 1px solid #232a35;
		background: #121821;
	}
	.detail.empty {
		color: #6b7686;
		font-size: 12px;
		line-height: 1.5;
	}
	.hero {
		display: block;
		width: 100%;
		max-height: 120px;
		object-fit: contain;
		border-radius: 6px;
		background: #0b0e13;
		margin-bottom: 10px;
		box-shadow: 0 1px 6px #0006;
	}
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}
	.head h2 {
		margin: 0;
		font-size: 16px;
	}
	.chip {
		font-size: 10px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.4px;
		color: #0e1116;
		padding: 2px 7px;
		border-radius: 99px;
	}
	.bar {
		margin: 10px 0 4px;
		height: 6px;
		background: #232a35;
		border-radius: 99px;
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		border-radius: 99px;
	}
	.big {
		font-size: 12px;
		color: #b6c0cd;
		font-variant-numeric: tabular-nums;
		margin-bottom: 8px;
	}
	dl {
		display: grid;
		grid-template-columns: 76px 1fr;
		gap: 3px 10px;
		margin: 8px 0 0;
		font-size: 12px;
	}
	dt {
		color: #6b7686;
	}
	dd {
		margin: 0;
		color: #d4dae2;
	}
	.blurb {
		margin: 12px 0 0;
		font-size: 12.5px;
		line-height: 1.5;
		color: #aeb8c4;
	}
</style>
