<script>
	import { ui, setSidebarWidth } from '$lib/stores/ui.svelte.js';

	/** @type {{ children?: import('svelte').Snippet }} */
	let { children } = $props();

	let dragging = $state(false);

	function start(e) {
		dragging = true;
		e.target.setPointerCapture(e.pointerId);
	}
	function move(e) {
		if (dragging) setSidebarWidth(e.clientX); // sidebar's left edge is viewport x=0
	}
	function end(e) {
		dragging = false;
		try {
			e.target.releasePointerCapture(e.pointerId);
		} catch {
			/* no-op */
		}
	}
</script>

<aside class="sidebar" style="width:{ui.sidebarWidth}px">
	<div class="content">{@render children?.()}</div>
	<div
		class="resizer"
		class:dragging
		onpointerdown={start}
		onpointermove={move}
		onpointerup={end}
		role="separator"
		aria-orientation="vertical"
		aria-label="Resize sidebar"
		tabindex="-1"
	></div>
</aside>

<style>
	.sidebar {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 0;
		background: #151a22;
		border-right: 1px solid #232a35;
		overflow: hidden;
	}
	.content {
		display: flex;
		flex-direction: column;
		min-height: 0;
		flex: 1 1 auto;
		overflow: hidden;
	}
	.resizer {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		width: 6px;
		cursor: col-resize;
		touch-action: none;
	}
	.resizer:hover,
	.resizer.dragging {
		background: linear-gradient(to right, transparent, #4aa3ff66);
	}
</style>
