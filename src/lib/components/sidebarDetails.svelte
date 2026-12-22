<script lang="ts">
  import 'bulma/css/versions/bulma-no-dark-mode.min.css';
	import LocationPicker from '#lib/components/LocationPicker.svelte';
	import Camera from './camera.svelte';


  const { review, onExitDetails, onUpdate, onDelete } = $props()
  let editing = $state(false)
  let name = $state(review.name);
  let location = $state(review.location);
  let description = $state(review.description);
  let rating = $state(review.rating);
  let shareStatus = $state('');
  let wants_new_photo = $state(false);
  let camera_ref:any = $state();


  const id = review._id.$oid

  let lat = $state(review.lat);
  let lng = $state(review.lng);


  async function editReview() {
    let form_data = new FormData();
    form_data.append('review_text', JSON.stringify({ id, name, location, description, rating, lat, lng }));
    if (wants_new_photo && camera_ref) {
				const photo = await camera_ref.get_photo();
				if (photo) {
					form_data.append('photo', photo);
				}
			}
    const result = await fetch('/updatereview', {
					method: 'PATCH',
					body: form_data,
			});
    if (result.ok) {
      editing = false
      onUpdate({...review, name, location, description, rating, lat, lng })
    } else {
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

  async function shareReview() {
    const [place, ...rest] = (location ?? '').split(',');
    const address = rest.join(',').trim();
    const stars = '★'.repeat(Number(rating)) + '☆'.repeat(5 - Number(rating));
    const url = `${window.location.origin}/share/${review.shareToken}`;

    const message = [
      "Check out my latest meal review! ",
      place ? `${name} at ${place}` : name,
      stars,
      description ? `"${description}"` : '',
      address
    ].filter(Boolean).join('\n');

    if (navigator.share) {
      try {
        await navigator.share({ text: `${message}\n${url}` });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') shareStatus = 'Could not share';
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(`${message}\n${url}`);
      shareStatus = 'Review copied!';
    } catch {
      shareStatus = 'Could not copy review';
    }
    setTimeout(() => (shareStatus = ''), 2000);
  }

  function new_photo_button() {
    if (wants_new_photo == true) {
      wants_new_photo = false;
    } else {
      wants_new_photo = true;
    }
  }
</script>

<div class="review-panel">
  <button class="button is-small mb-3" type="button" onclick={onExitDetails}>← Back</button>

  
    {#if editing}
      {#if wants_new_photo}
        <Camera bind:this={camera_ref}></Camera>
      {:else}
        <figure class="review-image">
        {#if review.photo}
          <img src="data:image/png;base64, {review.photo.$binary.base64}" alt={review.name} />
        {:else}
          <span>Review didn't include image, add new photo?</span>
        {/if}
        </figure>
      {/if}
      <button type="button" id="includePhotoButton" onclick={new_photo_button}>{wants_new_photo ? 'Keep Photo' : 'New Photo'}</button>
    {:else}
      <figure class="review-image">
      {#if review.photo}
        <img src="data:image/png;base64, {review.photo.$binary.base64}" alt={review.name} />
      {:else}
        <span>Review didn't include image</span>
      {/if}
      </figure>
    {/if}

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
      <LocationPicker bind:lat bind:lng bind:address={location} />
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
      <button class="button" type="button" onclick={shareReview}>Share</button>
    {:else}
      <button id="confirmButton" class="button" onclick={editReview}>Confirm Changes</button>
      <button id="deleteButton" class="button" onclick={deleteReview}>Delete Review</button>
    {/if}
  </div>
</div>

<p aria-live="polite">{shareStatus}</p>