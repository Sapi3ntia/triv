<script>
	// Reorder the items with ▲▼, then Check. Self-resets when a new question
	// arrives (descriptor/data are part of the shared player contract, unused here).
	/** @type {{ question: any, descriptor?: any, data?: any, onanswer?: (ok:boolean)=>void }} */
	let { question, onanswer } = $props();

	let order = $state([]);
	let checked = $state(false);
	let correct = $state(false);

	// New question → fresh shuffled order, clear result.
	$effect(() => {
		order = [...question.items];
		checked = false;
		correct = false;
	});

	const correctItems = $derived(question.answer.map((id) => question.items.find((it) => it.id === id)));

	function moveUp(i) {
		if (checked || i === 0) return;
		[order[i - 1], order[i]] = [order[i], order[i - 1]];
	}
	function moveDown(i) {
		if (checked || i === order.length - 1) return;
		[order[i + 1], order[i]] = [order[i], order[i + 1]];
	}
	function check() {
		if (checked) return;
		checked = true;
		correct = order.every((it, i) => it.id === question.answer[i]);
		onanswer?.(correct);
	}
	function slot(it, i) {
		if (!checked) return '';
		return it.id === question.answer[i] ? 'ok' : 'bad';
	}
</script>

<div class="player">
	<h2 class="prompt">{question.prompt}</h2>

	<ol class="items">
		{#each order as it, i (it.id)}
			<li class={slot(it, i)}>
				<span class="pos">{i + 1}</span>
				<span class="label">{it.label}</span>
				{#if checked}<span class="value">{it.value.toLocaleString()} {question.unit}</span>{/if}
				{#if !checked}
					<span class="moves">
						<button onclick={() => moveUp(i)} disabled={i === 0} aria-label="Move up">▲</button>
						<button onclick={() => moveDown(i)} disabled={i === order.length - 1} aria-label="Move down">▼</button>
					</span>
				{/if}
			</li>
		{/each}
	</ol>

	{#if !checked}
		<button class="check" onclick={check}>Check answer</button>
	{:else}
		<div class="result" class:correct class:wrong={!correct}>
			{correct ? '✓ Correct!' : '✗ Not quite — correct order:'}
		</div>
		{#if !correct}
			<ol class="reveal">
				{#each correctItems as it (it.id)}
					<li><span class="label">{it.label}</span><span class="value">{it.value.toLocaleString()} {question.unit}</span></li>
				{/each}
			</ol>
		{/if}
	{/if}
</div>

<style>
	.player { max-width: 520px; margin: 0 auto; padding: 28px 20px; }
	.prompt { font-size: 18px; margin: 0 0 18px; line-height: 1.35; }
	.items, .reveal { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
	.items li, .reveal li {
		display: grid; grid-template-columns: 26px 1fr auto auto; align-items: center; gap: 10px;
		padding: 11px 12px; background: #1a212c; border: 1px solid #2b3340; border-radius: 9px; font-size: 14px;
	}
	.items li.ok { border-color: #2ecc71aa; background: #15251c; }
	.items li.bad { border-color: #e74c3caa; background: #271719; }
	.pos { color: #6b7686; font-variant-numeric: tabular-nums; text-align: center; }
	.label { font-weight: 600; }
	.value { color: #9aa6b4; font-size: 12px; font-variant-numeric: tabular-nums; }
	.moves { display: flex; gap: 4px; }
	.moves button {
		width: 26px; height: 26px; border: 1px solid #313b49; background: #232c39; color: #c7d0db;
		border-radius: 6px; cursor: pointer; font-size: 11px;
	}
	.moves button:disabled { opacity: 0.3; cursor: default; }
	.moves button:not(:disabled):hover { background: #2c3744; }
	.check {
		margin-top: 18px; width: 100%; padding: 12px; font-size: 14px; font-weight: 600;
		border: none; border-radius: 9px; background: #4aa3ff; color: #06121f; cursor: pointer;
	}
	.check:hover { background: #66b2ff; }
	.result { margin: 18px 0 10px; font-size: 15px; font-weight: 700; }
	.result.correct { color: #2ecc71; }
	.result.wrong { color: #e87a72; }
	.reveal { margin-top: 8px; }
	.reveal li { grid-template-columns: 1fr auto; background: #15251c; border-color: #2ecc7155; }
</style>
