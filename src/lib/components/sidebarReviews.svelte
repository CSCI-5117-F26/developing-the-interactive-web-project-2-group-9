<script lang="ts">
  const { title, reviews, onSelectedReview, onExitDetails } = $props()


</script>



<div class="review-panel">
  <button class="button is-small mb-3" type="button" onclick={onExitDetails}>← Back</button>
  <ul class="review-list">
      <h2 class="review-list-heading is-size-5 mb-0">
        {title} <strong>{reviews[0].location.split(',')[0]}</strong> 
      </h2>
      <p class="sidebar-user-email mb-0"> {reviews.length} reviews </p>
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
              <p class="review-card-location">{review.location.split(',')[0]}</p>
             <div class="star-rating is-small">
                {#each [1, 2, 3, 4, 5] as n}
                  <span class:active={n <= review.rating}>★</span>
                {/each}
              </div>
            </div>
          </button>
        </li>
      {/each}
    </ul>
</div>
