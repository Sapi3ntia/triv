<script>
	// Show an image, choose the right name. Self-resets on new question.
	/** @type {{ question: any, descriptor?: any, data?: any, onanswer?: (ok:boolean)=>void }} */
	let { question, onanswer } = $props();

	let answered = $state(false);
	let picked = $state(null);

	$effect(() => {
		question; // track
		answered = false;
		picked = null;
	});

	function choose(id) {
		if (answered) return;
		picked = id;
		answered = true;
		onanswer?.(id === question.answerId);
	}
	function cls(id) {
		if (!answered) return '';
		if (id === question.answerId) return 'ok';
		if (id === picked) return 'bad';
		return 'dim';
	}
</script>

<div class="identify">
	<h2 class="prompt">{question.prompt}</h2>
	<div class="image"><img src={question.imageUrl} alt="Identify this" /></div>
	<div class="choices">
		{#each question.choices as c (c.id)}
			<button class={cls(c.id)} onclick={() => choose(c.id)} disabled={answered}>{c.label}</button>
		{/each}
	</div>
</div>

<style>
	.identify { max-width: 460px; margin: 0 auto; padding: 28px 20px; }
	.prompt { font-size: 18px; margin: 0 0 18px; line-height: 1.35; text-align: center; }
	.image {
		display: grid; place-items: center; padding: 14px; background: #1a212c;
		border: 1px solid #2b3340; border-radius: 12px; margin-bottom: 18px;
	}
	.image img { max-width: 280px; width: 100%; height: auto; border-radius: 4px; box-shadow: 0 2px 10px #0006; }
	.choices { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
	.choices button {
		padding: 13px 12px; font-size: 14px; font-weight: 600; border-radius: 9px; cursor: pointer;
		border: 1px solid #2b3340; background: #1a212c; color: #e6e8eb;
	}
	.choices button:not(:disabled):hover { background: #232c39; }
	.choices button.ok { border-color: #2ecc71; background: #15251c; color: #8ff0b6; }
	.choices button.bad { border-color: #e74c3c; background: #271719; color: #f0a59d; }
	.choices button.dim { opacity: 0.45; }
</style>
