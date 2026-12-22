<script lang="ts">
	import { page } from '$app/state';

	const { data } = $props();
	const review = $derived(data.review);
</script>

<main class="shared">
	<div class="shared-card review-panel">
		{#if !data.isOwner}
			<p class="review-card-name">{data.senderName} thinks you'd love this!</p>
			<p class="mb-4">Save it to your Want to try list so you don't forget.</p>
		{/if}
		
		{#if review.photo}
			<div class="review-image">
				<img src={review.photo} alt={review.name}>
			</div>
        {/if}

		<h1 class="review-value is-title mb-3">{review.name}</h1>

		<div class="star-rating mb-3" role="img" aria-label={`${review.rating} out of 5 stars`}>
			{#each [1, 2, 3, 4, 5] as n}
				<span class:active={n <= review.rating}>★</span>
			{/each}
		</div>

		<p class="review-value mb-3">{review.location}</p>
		{#if review.description}
			<p class="review-value mb-3">{review.description}</p>
		{/if}

		{#if data.isOwner}
			<p class="mb-3">This is your review.</p>
			<a class="button is-fullwidth" href="/home">Go to your map</a>
		{:else if data.saved}
			<p class="mb-3">✓ On your Want to try list</p>
			<a class="button is-fullwidth" href="/home">Go to your map</a>
		{:else if data.signedIn}
			<form method="POST" action="?/save">
				<button id="confirmButton" class="button is-fullwidth">Save to Want to try</button>
			</form>
		{:else}
			<a id="confirmButton" class="button is-fullwidth" href={`/signin?redirectTo=${page.url.pathname}`}>Sign in to save this</a>
		{/if}
	</div>
</main>

<style>
	.shared {
		position: fixed;
		inset: 0;
		overflow-y: auto;
		padding: 2rem 1rem;
	}
	.shared-card {
		max-width: 480px;
		margin: 0 auto;
		padding: 1.5rem;
		background: var(--panel);
		border: 2px solid var(--sand);
		border-radius: var(--radius);
		color: var(--brown);
	}
</style>
