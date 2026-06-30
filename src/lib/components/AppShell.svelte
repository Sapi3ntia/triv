<script>
	import { ui, toggleSidebar, toggleMapTheme } from '$lib/stores/ui.svelte.js';
	import Sidebar from './Sidebar.svelte';

	/** @type {{ brand?: import('svelte').Snippet, header?: import('svelte').Snippet,
	 *           sidebar?: import('svelte').Snippet, children?: import('svelte').Snippet }} */
	let { brand, header, sidebar, children } = $props();
</script>

<div class="shell">
	<header class="topbar">
		<button class="collapse" onclick={toggleSidebar} title="Toggle sidebar" aria-label="Toggle sidebar">
			{ui.sidebarCollapsed ? '▸' : '◂'}
		</button>
		<div class="brand">{@render brand?.()}</div>
		<nav class="nav">{@render header?.()}</nav>
		<button
			class="theme"
			onclick={toggleMapTheme}
			title={ui.mapTheme === 'dark' ? 'Map: night — switch to day' : 'Map: day — switch to night'}
			aria-label="Toggle map day/night"
		>
			{ui.mapTheme === 'dark' ? '🌙' : '☀️'}
		</button>
	</header>

	<div class="body" class:collapsed={ui.sidebarCollapsed}>
		{#if !ui.sidebarCollapsed}
			<Sidebar>{@render sidebar?.()}</Sidebar>
		{/if}
		<main class="stage">{@render children?.()}</main>
	</div>
</div>

<style>
	.shell {
		display: grid;
		grid-template-rows: auto 1fr;
		height: 100vh;
		background: #0e1116;
		color: #e6e8eb;
	}
	.topbar {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 12px;
		height: 46px;
		background: #11161d;
		border-bottom: 1px solid #232a35;
	}
	.collapse {
		flex: none;
		width: 28px;
		height: 28px;
		border: 1px solid #2b3340;
		background: #1a212c;
		color: #b6c0cd;
		border-radius: 6px;
		cursor: pointer;
		font-size: 12px;
	}
	.collapse:hover {
		background: #232c39;
	}
	.brand {
		font-weight: 700;
		font-size: 14px;
		white-space: nowrap;
	}
	.nav {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-left: auto;
		min-width: 0;
	}
	.theme {
		flex: none;
		width: 28px;
		height: 28px;
		border: 1px solid #2b3340;
		background: #1a212c;
		color: #b6c0cd;
		border-radius: 6px;
		cursor: pointer;
		font-size: 14px;
		line-height: 1;
	}
	.theme:hover {
		background: #232c39;
	}
	.body {
		display: flex;
		min-height: 0;
	}
	.stage {
		position: relative;
		flex: 1 1 auto;
		min-width: 0;
	}
</style>
