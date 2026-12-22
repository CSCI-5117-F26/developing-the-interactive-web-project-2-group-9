<script lang="ts">
  import 'bulma/css/versions/bulma-no-dark-mode.min.css';
  import ReviewPhoto from '#lib/components/reviewPhoto.svelte';


  const { review, onExitDetails, onDelete } = $props()
  let editing = $state(false)
  let name = $state(review.name);
  let location = $state(review.location);
  let description = $state(review.description);
  let rating = $state(review.rating);

  


  const id = review._id.$oid


  async function editReview() {
    const result = await fetch(`/updatereview`, {
      method: "PATCH",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({id, name, location, description, rating})
    })
    if (result.ok) {
      console.log(result)
      editing = false
    } else {
      alert("crud")
      console.log(result)
      return
    }
  }


  async function deleteReview() {
    const result = await fetch(`/deletereview`, {
      method: "DELETE",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({id})
    })
    if (result.ok) {
      console.log(result)
      editing = false
      onDelete(review)
    } else {
      alert("crud")
      console.log(result)
      return
    }
  }


</script>

<div class="review-panel">
  <button class="button is-small mb-3" type="button" onclick={onExitDetails}>← Back</button>

  <figure class="review-image">
    {#if review.photo}
    <img src="data:image/png;base64, {review.photo.$binary.base64}" alt="Red dot" />
    {:else}
      <span>No image yet</span>
    {/if}
  </figure>

  <div class="field">
    <label class="label">Review Item</label>
    {#if editing}
      <input class="input" type="text" bind:value={name} />
    {:else}
      <p class="review-value is-title">{name}</p>
    {/if}
  </div>

  <div class="field">
    <label class="label">Location</label>
    {#if editing}
      <input class="input" type="text" bind:value={location} />
    {:else}
      <p class="review-value">{location}</p>
    {/if}
  </div>

  <div class="field">
    <label class="label">Personal Review</label>
    {#if editing}
      <textarea class="textarea" bind:value={description}></textarea>
    {:else}
      <p class="review-value">{description}</p>
    {/if}
  </div>

<div class="field">
  <label class="label">Star Rating</label>
  {#if editing}
    <div class="star-rating is-editable">
      {#each [1, 2, 3, 4, 5] as n}
        <label>
          <input type="radio" name="edit-rating" value={n} bind:group={rating} />
          <span class:active={n <= rating}>★</span>
        </label>
      {/each}
    </div>
  {:else}
    <div class="star-rating">
      {#each [1, 2, 3, 4, 5] as n}
        <span class:active={n <= rating}>★</span>
      {/each}
    </div>
  {/if}
</div>

  <div class="buttons mt-4">
    {#if !editing}
      <button id="editButton" class="button" onclick={() => editing = true}>Edit</button>
    {:else}
      <button id="confirmButton" class="button" onclick={editReview}>Confirm Changes</button>
      <button id="deleteButton" class="button" onclick={deleteReview}>Delete Review</button>
    {/if}
  </div>
</div>