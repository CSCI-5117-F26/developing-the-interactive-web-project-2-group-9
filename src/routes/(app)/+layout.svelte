<script lang="ts">
	import type { Snippet } from 'svelte';
	let { children }:{ children: Snippet} = $props();
	
</script>

<div class="app">
	<div class="content">
		{@render children()}
	</div>
</div>

<style>
	.app { height: 100dvh; }
	.content { flex: 1; display: flex; min-height: 0; }
</style>