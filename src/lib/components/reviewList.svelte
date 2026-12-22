<script lang="ts">
	const { title, reviews, hasReviews, onSelectedReview } = $props();
	console.log('reviews')
	console.log(reviews)
</script>

<div class="list-view">
	{#if reviews.length === 0}
		<h2 class="review-list-heading is-size-5 mb-0">{hasReviews ? 'No reviews match your filters.' : 'Tap + to review your first meal.'}</h2>
	{:else}
		<h2 class="review-list-heading"><strong>{title}</strong></h2>
		<ul class="list-grid">
			{#each reviews as review (review._id.$oid)}
				<li>
					<button type="button" class="review-card" onclick={() => onSelectedReview(review)}>
						<div class="review-thumb">
							{#if review.photo}
								{#if review.want}
									<img src={review.photo} alt={review.name} />
								{:else}
									<img src="data:image/png;base64, {review.photo.$binary.base64}" alt={review.name} />
								{/if}
							{/if}
						</div>
						<div class="review-card-body">
							<p class="review-card-name">{review.name}</p>
							<p class="review-card-location">{review.location?.split(',')[0]}</p>
							{#if review.want}
								<p class="review-card-location">Recommedation · from {review.from}</p>
							{:else}
								<div class="star-rating is-small">
									{#each [1, 2, 3, 4, 5] as n}
										<span class:active={n <= review.rating}>★</span>
									{/each}
								</div>
							{/if}
						</div>
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.list-view { height: 100%; overflow-y: auto; padding: 1.5rem 1.5rem 7rem; }
	.list-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.list-grid li {
		margin: 0;
	}
</style>