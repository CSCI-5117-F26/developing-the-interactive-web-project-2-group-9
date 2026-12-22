<script lang="ts">
	import { enhance } from '$app/forms';

	const { want, onExit, onTried } = $props();
	let rating = $state(0);
	let errorMsg = $state('');
	console.log(want)
</script>

<div class="review-panel">
	<button class="button is-small mb-3" type="button" onclick={onExit}>← Back</button>

	{#if want.photo}
		<div class="review-image">
			<img src={want.photo} alt={want.name} />
		</div>
	{/if}
	<p class="review-value is-title mb-3">{want.name}</p>
	<p class="review-value mb-3">{want.location}</p>

	<p class="label">From {want.from}</p>
	<div class="star-rating is-small mb-3">
		{#each [1, 2, 3, 4, 5] as n}
			<span class:active={n <= want.rating}>★</span>
		{/each}
	</div>
	{#if want.description}<p class="review-value mb-3">{want.description}</p>{/if}

	<form
		method="POST"
		action="?/tried"
		use:enhance={() => async ({ result }) => {
			if (result.type === 'success') onTried(want, result.data?.review);
			else errorMsg = 'Could not save. Try again.';
		}}
	>
		<input type="hidden" name="id" value={want._id.$oid} />
		<p class="label">Tried it? Add your rating</p>
		<div class="star-rating is-editable mb-3">
			{#each [1, 2, 3, 4, 5] as n}
				<label>
					<input type="radio" name="rating" value={n} bind:group={rating} />
					<span class:active={n <= rating}>★</span>
				</label>
			{/each}
		</div>
		<textarea class="textarea mb-3" name="description" placeholder="What did you think?"></textarea>
		<button id="confirmButton" class="button is-fullwidth" disabled={!rating}>I tried it</button>
		<!-- {#if errorMsg}<p>{errorMsg}</p>{/if} -->
	</form>
    <form
		method="POST"
		action="?/remove"
		use:enhance
	>
        <input type="hidden" name="id" value={want._id.$oid} />
        <button id="deleteButton" class="button is-fullwidth mt-3">Remove</button>
        {#if errorMsg}<p class="mt-3">{errorMsg}</p>{/if}
    </form>
</div>