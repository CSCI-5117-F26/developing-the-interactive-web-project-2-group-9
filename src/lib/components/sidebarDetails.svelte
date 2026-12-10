<script lang="ts">
  import { goto } from "$app/navigation";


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

  <div class="review-item-container">
    <div class="review-row">
      <span class="emoji">📝</span>
      {#if editing}
        <input class="input" type="text" bind:value={name} />
      {:else}
      <div class="box has-text-centered">
        <h1>{name}</h1>
      </div>
      {/if}
    </div>

    <div class="review-row">
      <span class="emoji">📍</span>
      {#if editing}
        <input class="input" type="text" bind:value={location} />
      {:else}
      <div class="box has-text-centered">
        <h1>{location}</h1>
      </div>
      {/if}
    </div>

    <div class="review-row">
      <span class="emoji">💭</span>
      {#if editing}
        <textarea class="textarea" bind:value={description}></textarea>
      {:else}
      <div class="box has-text-centered">
        <h1>{description}</h1>
      </div>
      {/if}
    </div>

    <div class="review-row">
      {#if review.rating != 5}
        <span class="emoji">⭐</span>
      {:else}
        <span class="emoji">🌟</span>
      {/if}
      {#if editing}
        <input class="input" type="text" bind:value={rating} />
      {:else}
      <div class="box has-text-centered">
        <h1>{rating}</h1>
      </div>
      {/if}
    </div>

  </div>

  {#if !editing}
    <button id="editButton" class="button is-small" onclick={() => editing = true}>Edit</button>
  {:else}
    <!-- <button id="editButton" class="button is-small" onclick={() => editing = false}>Editing</button> -->
    <button id="confirmButton" class="button is-medium is-warning" onclick={editReview}>Confirm Changes</button>
    <button id="deleteButton" class="button is-medium is-danger" onclick={deleteReview}>Delete Review</button>
  {/if}
</div>


