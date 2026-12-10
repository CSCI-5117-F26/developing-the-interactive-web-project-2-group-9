<script lang="ts">
	import { authClient } from '#lib/auth-client.ts';
	import { goto } from '$app/navigation';
	let { children } = $props();
	const session = authClient.useSession();

	async function handleLogout() {
		const { error } = await authClient.signOut();
		if (error) return;
		void goto('/signin');
	}
</script>

<div class="app">
	<header class="topbar">
		<div class="avatar"></div>
		{#if $session.data}
			<span>{$session.data.user.name}</span>
			<button class="button is-ghost" type="button" onclick={handleLogout}>Sign out</button>
		{/if}
	</header>
	<div class="content">
		{@render children()}
	</div>
</div>

<style>
	.app { display: flex; flex-direction: column; height: 100dvh; }
	.topbar {
		display: flex; align-items: center; justify-content: space-between;
		padding: 1rem 1.5rem; border-bottom: 1px solid #ddb892;
		background: #e6ccb2; flex-shrink: 0;
	}
	.avatar { width: 40px; height: 40px; border-radius: 50%; border: 2px solid #7f5539; }
	.content { flex: 1; display: flex; min-height: 0; }
</style>