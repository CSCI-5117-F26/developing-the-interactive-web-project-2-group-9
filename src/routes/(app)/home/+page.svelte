<script lang="ts">
	import CreateReviewModal from '#lib/components/createReview.svelte';
	import SidebarReviews from '#lib/components/sidebarReviews.svelte';
	import SidebarDetails from '#lib/components/sidebarDetails.svelte';
	import Map from '#lib/components/Map.svelte';

	const { data } = $props();
	let reviews = $state(data.reviews);
	let selected = $state(null);
	let showModal = $state(false);

	function addReview(newReview: (typeof reviews)[number]) {
		reviews = [newReview, ...reviews];
	}
	function selectReview(review: (typeof reviews)[number]) {
		selected = review;
	}
	function exitDetails() {
		selected = null;
	}
	function deleteReview(review: (typeof reviews)[number]) {
		selected = null;
		reviews = reviews.filter((r) => r._id.$oid !== review._id.$oid);
	}
</script>

<aside class="reviews-col">
	{#if selected}
		<SidebarDetails review={selected} onExitDetails={exitDetails} onDelete={deleteReview} />
	{:else}
		<SidebarReviews {reviews} onSelectedReview={selectReview} />
	{/if}
</aside>

<main class="map-col">
	<Map />
	<button id="addReviewButton" class="button is-large" onclick={() => (showModal = true)}>+</button>
</main>

{#if showModal}
	<CreateReviewModal onReviewCreated={addReview} onClose={() => (showModal = false)} />
{/if}


<!-- <script lang="ts">
	import { authClient } from '#lib/auth-client.ts';
	import { goto } from '$app/navigation';
	import CreateReviewModal from '#lib/components/createReview.svelte';
	import SidebarReviews from '#lib/components/sidebarReviews.svelte';
	import SidebarDetails from '#lib/components/sidebarDetails.svelte';
	import Map from '#lib/components/Map.svelte';

	const session = authClient.useSession();

	const { data } = $props();
	let reviews = $state(data.reviews);
	let specificReview = $state<(typeof reviews)[number] | null>(null);
	let showModal = $state(false);

	async function handleLogout() {
		const { error } = await authClient.signOut();
		if (error) return;
		void goto('/signin');
	}

	function handleNewReview(newReview: (typeof reviews)[number]) {
		reviews = [newReview, ...reviews];
	}
	function viewReview(review: (typeof reviews)[number]) {
		specificReview = review;
	}
	function exitDetails() {
		specificReview = null;
	}
	function deleteReview(review: (typeof reviews)[number]) {
		specificReview = null;
		reviews = reviews.filter((r) => r._id !== review._id);
	}
</script>

<div class="app-layout">
	<main class="map-area">
		<div id="signout">
			{#if $session.data}
				<span>Hello {$session.data.user.name}</span>
				<button class="button is-small" onclick={handleLogout} type="button">Sign out</button>
			{/if}
		</div>

		<Map />

		<button id="addReviewButton" class="button is-large" onclick={() => (showModal = true)}>+</button>
	</main>
</div>

{#if showModal}
	<CreateReviewModal onReviewCreated={handleNewReview} onClose={() => (showModal = false)} />
{/if} -->
