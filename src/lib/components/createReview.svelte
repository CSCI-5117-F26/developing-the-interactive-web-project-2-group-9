<script lang="ts">
	import LocationPicker from '#lib/components/LocationPicker.svelte';
	import Camera from '#lib/components/camera.svelte';

	let { onClose, onReviewCreated } = $props();

	let name = $state('');
	let description = $state('');
	let rating = $state(3);
	let saving = $state(false);
	let want_photo = $state(false);
	let camera_ref:any = $state()

	// from the LocationPicker
	let lat = $state<number>();
	let lng = $state<number>();
	let address = $state('');

	async function add_review() {
		if (!name.trim()) return;
		saving = true;
		try {
			let form_data = new FormData();
			form_data.append('review_text', JSON.stringify({ name, location: address, description, rating, lat, lng }))
			if (want_photo && camera_ref) {
				const photo = await camera_ref.get_photo();
				if (photo) {
					form_data.append('photo', photo);
				}
			}

			const result = await fetch('/createreview', {
					method: 'POST',
					body: form_data,
			});

			if (!result.ok) {
				alert('Something went wrong creating the review.');
				return;
			}

			const created = await result.json();
			onReviewCreated(created);
			onClose();
		} finally {
			saving = false;
		}
	}

	function want_photo_button() {
		if (want_photo == true) {
			want_photo = false;
		} else {
			want_photo = true;
		}
	}
</script>

<div class="modal is-active">
	<button type="button" class="modal-background" aria-label="Close modal" onclick={onClose}></button>

	<div class="modal-card review-modal">
		<header class="modal-card-head">
			<p class="modal-card-title">Create a Review</p>
			<button class="delete" aria-label="close" type="button" onclick={onClose}></button>
		</header>

		<section class="modal-card-body">
			<form>
				{#if want_photo}
					<Camera bind:this={camera_ref}></Camera>
				{:else}
					<figure class="review-image">
						<span>No image included</span>
					</figure>
				{/if}
				<button type="button" id="includePhotoButton" onclick={want_photo_button}>{want_photo ? 'Cancel Photo' : 'Include Photo'}</button>
				<div class="field">
					<label for="item" class="label">Review Item</label>
					<div class="control">
						<input
							id="item"
							class="input is-medium"
							type="text"
							placeholder="Enter name of food item..."
							bind:value={name}
							required
						/>
					</div>
				</div>

				<div class="field">
					<label for="review" class="label">Personal Review</label>
					<div class="control">
						<textarea
							id="review"
							class="textarea"
							placeholder="Write your thoughts..."
							bind:value={description}
                            required
						></textarea>
					</div>
				</div>

				<div class="field">
					<label class="label">Location</label>
					<LocationPicker bind:lat bind:lng bind:address />
				</div>

				<div class="field">
					<span class="label">Star Rating</span>
					<div class="star-rating">
						{#each [1, 2, 3, 4, 5] as star}
							<label>
								<input type="radio" name="rating" value={star} bind:group={rating} />
								<span class:active={star <= rating}>★</span>
							</label>
						{/each}
					</div>
				</div>

				<div class="field mt-5">
					<button
						type="button"
						class="button is-fullwidth is-medium submit-btn"
						onclick={add_review}
						disabled={saving || !name.trim() || lat === undefined || lng === undefined}
					>
						{saving ? 'Creating…' : 'Create Review'}
					</button>
				</div>
			</form>
		</section>
	</div>
</div>