<script lang="ts">
	import { onMount, tick } from 'svelte';
	import CreateReviewModal from '#lib/components/createReview.svelte';
	import SidebarReviews from '#lib/components/sidebarReviews.svelte';
	import SidebarDetails from '#lib/components/sidebarDetails.svelte';
	import ReviewList from '#lib/components/reviewList.svelte';
	import Mapview from '#lib/components/Map.svelte';
	import { authClient } from '#lib/auth-client.js';
	import { goto } from '$app/navigation';
	import SidebarWant from '#lib/components/sidebarWant.svelte';

	const { data } = $props();

	const titles = {
		all: 'All meals',
		reviews: 'My reviews',
		wants: 'Shared reviews'
	};

	let reviews = $state(data.reviews);
	let selectedId = $state<string | null>(null);
	let selectedPlaceId = $state<string | null>(null);
	let showModal = $state(false);

	let view = $state<'map' | 'list'>('map');
	let search = $state('');
	let minRating = $state(0);
	let sort = $state('recent');
	let wants = $derived(data.wantToTry);
	let show = $state('all');
	let items = $derived([
		...(show === 'wants' ? [] : reviews),
		...(show === 'reviews' ? [] : wants)
	]);

	
	let filtered = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return items.filter(
			(r) =>
				Number(r.rating ?? 0) >= minRating &&
				`${r.name ?? ''} ${r.location ?? ''}`.toLowerCase().includes(q)
		);
	});

	let sorted = $derived(
		sort === 'rating'
			? [...filtered].sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0))
			: filtered
	);

	let places = $derived.by(() => {
		const groups = new Map();
		for (const r of filtered) {
			if (typeof r.lat !== 'number' || typeof r.lng !== 'number') continue;
			const key = `${r.lat.toFixed(5)},${r.lng.toFixed(5)}`;
			if (!groups.has(key)) {
				groups.set(key, { id: key, name: r.location ?? r.name, lat: r.lat, lng: r.lng, reviews: [] });
			}
			groups.get(key).reviews.push(r);
		}
		return [...groups.values()];
	});

	let selected = $derived([...reviews, ...wants].find((r) => r._id.$oid === selectedId))
	let selectedPlace = $derived(places.find((p) => p.id === selectedPlaceId));

	function markTried(want, review) {
		wants = wants.filter((w) => w._id.$oid !== want._id.$oid);
		reviews = [review, ...reviews];
		selectedId = review._id.$oid;
	}

	async function setView(next: 'map' | 'list') {
		view = next;
		localStorage.setItem('view', next)
		if (next === 'map') {
			await tick();
			window.dispatchEvent(new Event('resize'));
		}
	}

	onMount(() => {
		const saved = localStorage.getItem('view');
		if (saved === 'list' || saved === 'map') {
			setView(saved);
		}
	});

	function addReview(newReview) {
		reviews = [newReview, ...reviews];
	}
	function updateReview(updated) {
		reviews = reviews.map((r) => (r._id.$oid === updated._id.$oid ? updated : r));
	}
	function deleteReview(review) {
		selectedId = null;
		reviews = reviews.filter((r) => r._id.$oid !== review._id.$oid);
	}
	function selectPlace(place) {
		const group = places.find((p) => p.id === place.id);
		if (!group) return;
		if (group.reviews.length === 1) {
			selectedId = group.reviews[0]._id.$oid;
			selectedPlaceId = null;
		} else {
			selectedPlaceId = group.id;
			selectedId = null;
		}
	}
	function selectFromList(review) {
		selectedPlaceId = null;
		selectedId = review._id.$oid;
	}

	function removeShared(want) {
		selectedId = null;
		wants.filter((w) => w._id.$oid !== want._id.$oid);
	}

	async function handleLogout() {
		const { error } = await authClient.signOut();
		if (error) return;
		await goto('/signin');
	}
</script>

<aside class="reviews-col">
	{#if selected?.want}
		{#key selectedId}
			<SidebarWant want={selected} onExit={() => (selectedId = null)} onTried={markTried} />
		{/key}
	{:else if selected}
		{#key selectedId}
			<SidebarDetails
				review={selected}
				onExitDetails={() => (selectedId = null)}
				onUpdate={updateReview}
				onDelete={deleteReview}
			/>
		{/key}
	{:else if selectedPlace}
		<SidebarReviews
			title={selectedPlace.reviews.every((r) => r.want)
				? 'You were recommended these meals at'
				: selectedPlace.reviews.some((r) => r.want)
					? 'Your reviews and recommendations at'
					: 'Your reviews at'}
			reviews={selectedPlace.reviews}
			onSelectedReview={(r) => (selectedId = r._id.$oid)}
			onExitDetails={() => (selectedPlaceId = null)}
		/>
	{:else}
		<div class="profile-panel">
			<div class="buttons has-addons">
				<button type="button" class="button" class:is-active-view={view === 'map'}
					aria-pressed={view === 'map'} onclick={() => setView('map')}>Map</button>
				<button type="button" class="button" class:is-active-view={view === 'list'}
					aria-pressed={view === 'list'} onclick={() => setView('list')}>List</button>
			</div>

			<div class="field">
				<label class="label" for="show">Show reviews</label>
				<div class="select is-fullwidth">
					<select id="show" bind:value={show}>
						<option value="all">All</option>
						<option value="reviews">My reviews</option>
						<option value="wants">Shared reviews</option>
					</select>
				</div>
			</div>

			<div class="field">
				<label class="label" for="search">Search</label>
				<input id="search" class="input" type="search" placeholder="Meal or restaurant" bind:value={search} />
			</div>

			<div class="field">
				<label class="label" for="min-rating">Rating</label>
				<div class="select is-fullwidth">
					<select id="min-rating" bind:value={minRating}>
						<option value={0}>Any rating</option>
						<option value={3}>3 stars and up</option>
						<option value={4}>4 stars and up</option>
						<option value={5}>5 stars only</option>
					</select>
				</div>
			</div>
			{#if view === 'list'}
				<div class="field">
					<label class="label" for="sort">Sort by</label>
					<div class="select is-fullwidth">
						<select id="sort" bind:value={sort}>
							<option value="recent">Most recent</option>
							<option value="rating">Highest rated</option>
						</select>
					</div>
				</div>
			{/if}

			<p class="sidebar-user-email mb-0">Showing {filtered.length} of {reviews.length} reviews</p>

			<div class="sidebar-footer">
				<div class="sidebar-user">
					<p class="sidebar-user-name mb-0">{data.user.name}</p>
					<p class="sidebar-user-email mb-0">{data.user.email}</p>
				</div>
				<install class="download-button"></install>
				<button class="button is-ghost" onclick={handleLogout} type="button">Sign out</button>
			</div>
		</div>
	{/if}
</aside>

<main class="map-col">
	<div class="map-wrap" class:is-hidden-view={view !== 'map'}>
		<Mapview {places} onselect={selectPlace} />
	</div>
	{#if view === 'list'}
		<ReviewList title={titles[show]} reviews={sorted} hasReviews={reviews.length > 0} onSelectedReview={selectFromList} />
	{/if}
	<button id="addReviewButton" class="button is-large" onclick={() => (showModal = true)}>+</button>
</main>

{#if showModal}
	<CreateReviewModal onReviewCreated={addReview} onClose={() => (showModal = false)} />
{/if}

<style>
	.map-wrap { height: 100%; }
	.is-hidden-view { display: none; }
	.is-active-view { background: #a67f61; color: white; }
</style>




