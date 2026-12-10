<script lang="ts">
	let { onClose, onReviewCreated } = $props();

	let name = $state('');
	let location = $state('');
	let description = $state('');
	let rating = $state(3);
	let saving = $state(false);

	async function add_review() {
		if (!name.trim()) return;
		saving = true;
		try {
			const result = await fetch('/createreview', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, location, description, rating })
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
	<div class="modal-background" onclick={onClose}></div>

	<div class="modal-card">
		<header class="modal-card-head">
			<p class="modal-card-title">Create Review</p>
			<button class="delete" aria-label="close" type="button" onclick={onClose}></button>
		</header>

		<section class="modal-card-body">
			<form>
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
						></textarea>
					</div>
				</div>

				<div class="field">
					<label for="location" class="label">Location</label>
					<div class="control">
						<input id="location" class="input" type="text" bind:value={location} />
					</div>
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
						class="button is-primary is-fullwidth is-medium"
						onclick={add_review}
						disabled={saving || !name.trim()}
					>
						{saving ? 'Creating…' : 'Create Review'}
					</button>
				</div>
			</form>
		</section>
	</div>
</div>

