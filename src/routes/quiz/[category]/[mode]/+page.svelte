<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { base } from '$app/paths';
	import { getCategory } from '$lib/config/categories/index.js';
	import { attrWithRole, tierPool } from '$lib/config/schema.js';
	import { getMode } from '$lib/engine/questionRegistry.js';
	import { createSession } from '$lib/engine/session.svelte.js';
	import { bestFor, recordRound } from '$lib/stores/scores.svelte.js';
	import AppShell from '$lib/components/AppShell.svelte';
	import ModeTabs from '$lib/components/ModeTabs.svelte';

	const ROUND = 10;
	const TIERS = ['all', 'easy', 'medium', 'hard'];
	const descriptor = getCategory(page.params.category);
	const mode = getMode(page.params.mode);
	const Player = mode?.player;
	const hasDifficulty = descriptor ? !!attrWithRole(descriptor, 'difficulty') : false;

	let entities = $state([]);
	let geo = $state(null); // full GeoJSON (map-based modes need geometry)
	let question = $state(null);
	let answered = $state(false);
	let qNo = $state(1); // current question number in the round (1..ROUND)
	let roundDone = $state(false);
	let newBest = $state(false);
	let difficulty = $state('all');
	const session = createSession();

	function genQuestion() {
		const pool = tierPool(entities, descriptor, difficulty);
		return mode.generate(pool, descriptor);
	}

	onMount(async () => {
		if (!descriptor || !mode) return;
		const data = await fetch(base + descriptor.data).then((r) => r.json());
		geo = data;
		entities = data.features.map((f) => f.properties);
		startRound();
	});

	function startRound() {
		session.reset();
		qNo = 1;
		roundDone = false;
		newBest = false;
		answered = false;
		question = genQuestion();
	}
	function setDifficulty(t) {
		if (t === difficulty) return;
		difficulty = t;
		startRound();
	}
	function advance() {
		if (!answered) return;
		if (qNo >= ROUND) {
			roundDone = true;
			newBest = recordRound(descriptor.id, mode.id, difficulty, session.state.correct, ROUND);
		} else {
			qNo++;
			answered = false;
			question = genQuestion();
		}
	}
	function onanswer(ok) {
		session.record(ok);
		answered = true;
	}

	const best = $derived(descriptor && mode ? bestFor(descriptor.id, mode.id, difficulty) : null);
	const accuracy = $derived(
		session.state.asked ? Math.round((session.state.correct / session.state.asked) * 100) : 0
	);
	const progress = $derived(Math.round((session.state.asked / ROUND) * 100));
</script>

<svelte:head><title>{descriptor?.label} — {mode?.label} quiz</title></svelte:head>

{#if !descriptor || !mode}
	<div class="missing"><a href="{base}/">← Home</a><p>Unknown quiz.</p></div>
{:else}
	<AppShell>
		{#snippet brand()}<a href="{base}/" class="home-link">🌍 World Atlas</a> <span class="sep">·</span> {descriptor.label}{/snippet}
		{#snippet header()}<ModeTabs {descriptor} current={mode.id} />{/snippet}

		{#snippet sidebar()}
			<div class="score">
				<h3>{mode.icon} {mode.label}</h3>

				{#if hasDifficulty}
					<div class="tiers">
						{#each TIERS as t (t)}
							<button class:active={difficulty === t} onclick={() => setDifficulty(t)}>{t}</button>
						{/each}
					</div>
				{/if}

				<div class="progress">
					<div class="ptop"><span>Question {Math.min(qNo, ROUND)} / {ROUND}</span>
						{#if best}<span class="best">★ best {best.correct}/{best.total}</span>{/if}
					</div>
					<div class="bar"><span style="width:{progress}%"></span></div>
				</div>

				<div class="stats">
					<div><b>{session.state.correct}/{session.state.asked}</b><span>score</span></div>
					<div><b>{accuracy}%</b><span>accuracy</span></div>
					<div><b>{session.state.streak}</b><span>streak</span></div>
					<div><b>{session.state.best}</b><span>best streak</span></div>
				</div>

				{#if roundDone}
					<button class="next" onclick={startRound}>↻ Play again</button>
				{:else}
					<button class="next" onclick={advance} disabled={!answered}>
						{qNo >= ROUND ? 'See results →' : 'Next question →'}
					</button>
				{/if}

				<p class="hint">
					{#if roundDone}
						Round complete — play again or switch mode above.
					{:else if answered}
						Hit Next to continue.
					{:else if mode.id === 'rank'}
						Reorder with ▲▼, then check.
					{:else if mode.id === 'locate'}
						Click the answer on the map.
					{:else if mode.id === 'match'}
						Connect each pair, then check.
					{:else}
						Pick the correct answer.
					{/if}
				</p>
			</div>
		{/snippet}

		<div class="stage-inner">
			{#if roundDone}
				<div class="summary">
					{#if newBest}<div class="ribbon">🏆 New best score!</div>{/if}
					<div class="big-score">{session.state.correct}<span>/ {ROUND}</span></div>
					<div class="sub">{accuracy}% accuracy · best streak {session.state.best}</div>
					<div class="sumbar"><span style="width:{accuracy}%"></span></div>
					<button class="again" onclick={startRound}>↻ Play again</button>
				</div>
			{:else if question && Player}
				<Player {question} {descriptor} data={geo} {onanswer} />
			{/if}
		</div>
	</AppShell>
{/if}

<style>
	:global(html, body) { margin: 0; height: 100%; }
	:global(body) { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0e1116; color: #e6e8eb; }

	.home-link { color: inherit; text-decoration: none; }
	.home-link:hover { text-decoration: underline; }
	.sep { color: #46505f; }

	.score { padding: 16px 18px; }
	.score h3 { margin: 0 0 14px; font-size: 15px; }

	.tiers { display: flex; gap: 4px; margin-bottom: 14px; }
	.tiers button {
		flex: 1; padding: 6px 4px; font-size: 11px; text-transform: capitalize;
		border: 1px solid #2b3340; background: #161c25; color: #9aa6b4; border-radius: 7px; cursor: pointer;
	}
	.tiers button:hover { background: #1f2733; }
	.tiers button.active { background: #1f2a38; color: #eaf1f9; border-color: #4aa3ff; }

	.progress { margin-bottom: 14px; }
	.ptop { display: flex; justify-content: space-between; font-size: 11.5px; color: #8a94a3; margin-bottom: 6px; }
	.best { color: #f1c40f; }
	.bar { height: 6px; background: #232a35; border-radius: 99px; overflow: hidden; }
	.bar span { display: block; height: 100%; background: #4aa3ff; border-radius: 99px; transition: width 0.3s; }

	.stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
	.stats div { background: #1a212c; border: 1px solid #2b3340; border-radius: 9px; padding: 10px; text-align: center; }
	.stats b { display: block; font-size: 20px; font-variant-numeric: tabular-nums; }
	.stats span { font-size: 11px; color: #8a94a3; }
	.next {
		margin-top: 14px; width: 100%; padding: 11px; font-size: 14px; font-weight: 600;
		border: none; border-radius: 9px; background: #4aa3ff; color: #06121f; cursor: pointer;
	}
	.next:hover { background: #66b2ff; }
	.next:disabled { opacity: 0.4; cursor: default; }
	.hint { margin: 12px 0 0; font-size: 11.5px; color: #6b7686; line-height: 1.5; }

	.stage-inner { position: absolute; inset: 0; overflow-y: auto; }

	.summary { max-width: 420px; margin: 0 auto; padding: 60px 24px; text-align: center; }
	.ribbon { display: inline-block; background: #1f2a16; color: #c8f08a; border: 1px solid #4a5e2a;
		padding: 6px 14px; border-radius: 99px; font-size: 13px; font-weight: 700; margin-bottom: 20px; }
	.big-score { font-size: 64px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
	.big-score span { font-size: 26px; color: #6b7686; font-weight: 600; }
	.sub { color: #9aa6b4; margin-top: 10px; font-size: 14px; }
	.sumbar { height: 8px; background: #232a35; border-radius: 99px; overflow: hidden; margin: 22px 0; }
	.sumbar span { display: block; height: 100%; background: linear-gradient(90deg, #4aa3ff, #2ecc71); }
	.again { padding: 12px 22px; font-size: 14px; font-weight: 600; border: none; border-radius: 9px;
		background: #4aa3ff; color: #06121f; cursor: pointer; }
	.again:hover { background: #66b2ff; }

	.missing { padding: 60px; text-align: center; }
	.missing a { color: #4aa3ff; }
</style>
