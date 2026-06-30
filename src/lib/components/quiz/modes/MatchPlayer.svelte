<script>
	// Click a left item, then a right item, to connect them. Numbered badges show
	// the pairing. Check compares each left's chosen right (correct when ids match).
	/** @type {{ question: any, descriptor?: any, data?: any, onanswer?: (ok:boolean)=>void }} */
	let { question, onanswer } = $props();

	let selectedLeft = $state(null);
	let pairs = $state({}); // leftId -> rightId
	let checked = $state(false);

	$effect(() => {
		question; // track → reset on new question
		selectedLeft = null;
		pairs = {};
		checked = false;
	});

	const rightUsedBy = $derived.by(() => {
		const m = {};
		for (const [l, r] of Object.entries(pairs)) m[r] = l;
		return m;
	});
	const rightLabelById = $derived.by(() =>
		Object.fromEntries(question.right.map((r) => [r.id, r.label]))
	);
	const allPaired = $derived(Object.keys(pairs).length === question.left.length);
	const correct = $derived(question.left.every((l) => pairs[l.id] === l.id));

	function badgeNum(leftId) {
		return question.left.findIndex((x) => x.id === leftId) + 1;
	}
	function clickLeft(id) {
		if (checked) return;
		selectedLeft = selectedLeft === id ? null : id;
	}
	function clickRight(rid) {
		if (checked || !selectedLeft) return;
		const np = { ...pairs };
		for (const l of Object.keys(np)) if (np[l] === rid) delete np[l]; // right is single-use
		np[selectedLeft] = rid;
		pairs = np;
		selectedLeft = null;
	}
	function check() {
		if (!allPaired) return;
		checked = true;
		onanswer?.(correct);
	}

	function leftClass(id) {
		if (checked) return pairs[id] === id ? 'ok' : 'bad';
		if (selectedLeft === id) return 'sel';
		return pairs[id] ? 'paired' : '';
	}
	function rightClass(rid) {
		if (checked) return rightUsedBy[rid] === rid ? 'ok' : 'bad';
		return rightUsedBy[rid] ? 'paired' : '';
	}
</script>

<div class="match">
	<h2 class="prompt">{question.prompt}</h2>

	<div class="cols">
		<ul class="col">
			<li class="hdr">{question.leftLabel}</li>
			{#each question.left as l (l.id)}
				<li>
					<button class="cell {leftClass(l.id)}" onclick={() => clickLeft(l.id)} disabled={checked}>
						<span class="badge">{pairs[l.id] ? badgeNum(l.id) : ''}</span>
						<span class="lbl">{l.label}</span>
					</button>
					{#if checked && pairs[l.id] !== l.id}<span class="fix">✓ {rightLabelById[l.id]}</span>{/if}
				</li>
			{/each}
		</ul>

		<ul class="col">
			<li class="hdr">{question.rightLabel}</li>
			{#each question.right as r (r.id)}
				<li>
					<button class="cell {rightClass(r.id)}" onclick={() => clickRight(r.id)} disabled={checked}>
						<span class="lbl">{r.label}</span>
						<span class="badge">{rightUsedBy[r.id] ? badgeNum(rightUsedBy[r.id]) : ''}</span>
					</button>
				</li>
			{/each}
		</ul>
	</div>

	{#if !checked}
		<button class="check" onclick={check} disabled={!allPaired}>
			{allPaired ? 'Check answer' : 'Pair them all to check'}
		</button>
	{:else}
		<div class="result" class:correct class:wrong={!correct}>
			{correct ? '✓ All matched!' : '✗ Some are off — correct answers shown'}
		</div>
	{/if}
</div>

<style>
	.match { max-width: 540px; margin: 0 auto; padding: 28px 20px; }
	.prompt { font-size: 18px; margin: 0 0 18px; line-height: 1.35; text-align: center; }
	.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
	.col { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
	.hdr { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7686; padding-left: 4px; }
	.cell {
		display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
		padding: 11px 12px; background: #1a212c; border: 1px solid #2b3340; border-radius: 9px;
		color: #e6e8eb; font-size: 13.5px; cursor: pointer;
	}
	.col:last-child .cell { justify-content: space-between; }
	.cell:not(:disabled):hover { background: #232c39; }
	.cell.sel { border-color: #4aa3ff; box-shadow: 0 0 0 2px #4aa3ff44; }
	.cell.paired { border-color: #3b4a5e; background: #1d2632; }
	.cell.ok { border-color: #2ecc71; background: #15251c; }
	.cell.bad { border-color: #e74c3c; background: #271719; }
	.lbl { flex: 1 1 auto; }
	.badge {
		flex: none; width: 20px; height: 20px; border-radius: 50%; font-size: 11px; font-weight: 700;
		display: grid; place-items: center; color: #06121f;
		background: var(--b, transparent);
	}
	.cell.paired .badge, .cell.sel .badge, .cell.ok .badge, .cell.bad .badge { background: #4aa3ff; }
	.cell.ok .badge { background: #2ecc71; }
	.cell.bad .badge { background: #e74c3c; color: #fff; }
	.fix { display: block; font-size: 11px; color: #8ff0b6; padding: 3px 0 0 6px; }
	.check {
		margin-top: 18px; width: 100%; padding: 12px; font-size: 14px; font-weight: 600;
		border: none; border-radius: 9px; background: #4aa3ff; color: #06121f; cursor: pointer;
	}
	.check:disabled { opacity: 0.4; cursor: default; }
	.check:not(:disabled):hover { background: #66b2ff; }
	.result { margin-top: 16px; text-align: center; font-size: 15px; font-weight: 700; }
	.result.correct { color: #2ecc71; }
	.result.wrong { color: #e87a72; }
</style>
