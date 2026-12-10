<script lang="ts">
	import CreateReviewModal from '#lib/components/createReview.svelte';
	import SidebarReviews from '#lib/components/sidebarReviews.svelte';
	import SidebarDetails from '#lib/components/sidebarDetails.svelte';
	import Mapview from '#lib/components/Map.svelte';
	import { authClient } from '#lib/auth-client.js';
	import { goto } from '$app/navigation';

	const { data } = $props();
	let reviews = $state(data.reviews);
	let selected = $state(null);
	let selectedList = $state(null);
	let showModal = $state(false);

	let places = $derived.by(() => {
		const groups = new Map();
		for (const r of reviews) {
			if (typeof r.lat !== 'number' || typeof r.lng !== 'number') continue;
			const key = `${r.lat.toFixed(5)},${r.lng.toFixed(5)}`;
			if (!groups.has(key)) {
				groups.set(key, { id: key, name: r.location ?? r.name, lat: r.lat, lng: r.lng, reviews: [] });
			}
			groups.get(key).reviews.push(r);
		}
		return [...groups.values()];
	});

	function addReview(newReview) { reviews = [newReview, ...reviews]; }
	function exitDetails() { selected = null; }
	function deleteReview(review) {
		selected = null;
		reviews = reviews.filter((r) => r._id.$oid !== review._id.$oid);
	}
	function selectPlace(place) {
		const group = places.find((p) => p.id === place.id);
		if (!group) return;
		if (group.reviews.length === 1) {
			selected = group.reviews[0];
			selectedList = null;
		} else {
			selectedList = group.reviews;
			selected = null;
		}
	}
	

	async function handleLogout() {
		const { error } = await authClient.signOut();
		if (error) return;
		await goto('/signin');
	}

</script>


<aside class="reviews-col">
	{#if selected}
		{#key selected._id.$oid}
			<SidebarDetails review={selected} onExitDetails={exitDetails} onDelete={deleteReview} />
		{/key}
	{:else if selectedList}
		<button type="button" class="button is-small" onclick={() => (selectedList = null)}>← Back</button>
		<SidebarReviews
			reviews={selectedList}
			onSelectedReview={(r) => { selected = r; }}
		/>
	{:else}
		<div class="profile-panel">
			<div class="profile-header">
				<div class="avatar"></div>
				<p class="profile-name">{data.user.name}</p>
				<p class="profile-email">{data.user.email}</p>
			</div>
			<nav class="profile-menu">
				<button type="button">Edit profile</button>
				<button type="button">Friends</button>
			</nav>
			<div class="sidebar-footer">
				<button class="button is-ghost" onclick={handleLogout} type="button">Sign out</button>
			</div>
		</div>
	{/if}
</aside>

<main class="map-col">
	<Mapview {places} onselect={selectPlace} />
	<button id="addReviewButton" class="button is-large" onclick={() => (showModal = true)}>+</button>
</main>

{#if showModal}
	<CreateReviewModal onReviewCreated={addReview} onClose={() => (showModal = false)} />
{/if}
