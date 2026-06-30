<script>
	import { base } from '$app/paths';
	import { CATEGORIES } from '$lib/config/categories/index.js';
	import { modesFor } from '$lib/engine/questionRegistry.js';
	import { bestFor } from '$lib/stores/scores.svelte.js';
</script>

<svelte:head><title>World Atlas</title></svelte:head>

<div class="home">
	<header>
		<h1>🌍 World Atlas</h1>
		<p>Explore world geography on the map, then quiz yourself. Pick a category to begin.</p>
	</header>

	<div class="grid">
		{#each CATEGORIES as c (c.id)}
			<article class="card">
				<div class="icon">{c.icon ?? '📍'}</div>
				<h2>{c.label}</h2>
				<p>{c.blurb ?? ''}</p>
				<div class="actions">
					<a class="primary" href="{base}/explore/{c.id}">Explore →</a>
					{#each modesFor(c) as m (m.id)}
						{@const b = bestFor(c.id, m.id)}
						<a class="ghost" href="{base}/quiz/{c.id}/{m.id}">
							{m.icon} {m.label}{#if b}<span class="badge">★ {b.correct}/{b.total}</span>{/if}
						</a>
					{/each}
				</div>
			</article>
		{/each}

		<article class="card soon">
			<div class="icon">🗺️</div>
			<h2>More coming</h2>
			<p>Landmarks, seas &amp; oceans, mountain ranges — each is just one more descriptor + data pack.</p>
		</article>
	</div>
</div>

<style>
	:global(html, body) { margin: 0; height: 100%; }
	:global(body) {
		font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
		background: #0e1116; color: #e6e8eb;
	}
	.home { max-width: 880px; margin: 0 auto; padding: 56px 24px; }
	header h1 { margin: 0; font-size: 30px; }
	header p { color: #8a94a3; margin: 8px 0 0; font-size: 15px; }
	.grid {
		margin-top: 32px; display: grid; gap: 16px;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
	}
	.card {
		background: #151a22; border: 1px solid #232a35; border-radius: 14px; padding: 20px;
		display: flex; flex-direction: column;
	}
	.card .icon { font-size: 30px; }
	.card h2 { margin: 10px 0 4px; font-size: 18px; }
	.card p { margin: 0; color: #8a94a3; font-size: 13px; line-height: 1.5; flex: 1 1 auto; }
	.actions { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px; }
	.actions a { font-size: 13px; padding: 7px 12px; border-radius: 8px; text-decoration: none; }
	.primary { background: #4aa3ff; color: #06121f; font-weight: 600; }
	.primary:hover { background: #66b2ff; }
	.ghost { border: 1px solid #2f3e50; color: #c7d0db; display: inline-flex; align-items: center; gap: 6px; }
	.ghost:hover { background: #1c2530; }
	.badge { font-size: 11px; color: #f1c40f; }
	.card.soon { opacity: 0.55; }
</style>
