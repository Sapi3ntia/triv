<script>
	// Lightweight CSS confetti burst — no deps. Mount it to celebrate.
	const COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22'];
	const pieces = Array.from({ length: 70 }, (_, i) => ({
		left: Math.random() * 100,
		delay: Math.random() * 0.5,
		dur: 1.8 + Math.random() * 1.4,
		color: COLORS[i % COLORS.length],
		size: 6 + Math.random() * 6
	}));
</script>

<div class="confetti" aria-hidden="true">
	{#each pieces as p, i (i)}
		<span
			style="left:{p.left}%; background:{p.color}; width:{p.size}px; height:{p.size * 0.4}px;
			       animation-delay:{p.delay}s; animation-duration:{p.dur}s"
		></span>
	{/each}
</div>

<style>
	.confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 5; }
	.confetti span {
		position: absolute; top: -16px; border-radius: 1px; opacity: 0.95;
		animation-name: fall; animation-timing-function: ease-in; animation-fill-mode: forwards;
	}
	@keyframes fall {
		to { transform: translateY(108vh) rotate(720deg); opacity: 0.9; }
	}
</style>
