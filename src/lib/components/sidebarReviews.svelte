
<script lang="ts">
  const { reviews, onSelectedReview } = $props()

  function sendReview(review) {
    onSelectedReview(review)
  }
</script>





<section id="sidebar" class='section'>
  <div class='container'>
    {#if reviews.length == 0}
    <div class="box is-primary">
      <ul id="reviewList">No current reviews...</ul>
    </div>
    {:else}
    <ul>
      {#each reviews as review }
      <button class="box has-text-centered" style="background-color: #7f5539; color: white;" onclick={() => sendReview(review)}>
        {#if review.name.length < 30}
          <ul id="reviewList">{review.name}</ul>
        {:else}
          <ul id="reviewList">{review.name.slice(1,30)}....</ul>
        {/if}
      </button>
      {/each}
    </ul>
    {/if}
  </div>
</section>
