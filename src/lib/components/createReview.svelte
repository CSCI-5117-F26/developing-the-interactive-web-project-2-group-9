<script lang="ts">
	import LocationPicker from '#lib/components/LocationPicker.svelte';
	import CameraUI from '#lib/components/cameraUI.svelte';

	let { onClose, onReviewCreated } = $props();

	let name = $state('');
	let description = $state('');
	let rating = $state(3);
	let saving = $state(false);

	// from the LocationPicker
	let lat = $state<number>();
	let lng = $state<number>();
	let address = $state('');

	async function add_review() {
		if (!name.trim()) return;
		saving = true;
		try {
			const result = await fetch('/createreview', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, location: address, description, rating, lat, lng })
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
				<CameraUI></CameraUI>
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