<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import type { Map as LeafletMap, Marker, Layer } from 'leaflet';
	import { PUBLIC_CARTO_API_KEY } from '$app/env/public';

	type Place = { id: string; name: string; lat: number; lng: number };
	let { places = [], onselect }: { places?: Place[]; onselect?: (p: Place) => void } = $props();

	let mapContainer: HTMLDivElement;
	let map: LeafletMap | undefined = $state();
	let L: typeof import('leaflet');
	let placeMarkers: Layer[] = [];
	let currentMarker: Marker | undefined;
	// let isLocating = $state(false);

	onMount(async () => {
		L = await import('leaflet');
		await import('leaflet/dist/leaflet.css');

		const markerIcon2x = (await import('leaflet/dist/images/marker-icon-2x.png')).default;
		const markerIcon = (await import('leaflet/dist/images/marker-icon.png')).default;
		const markerShadow = (await import('leaflet/dist/images/marker-shadow.png')).default;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
		delete (L.Icon.Default.prototype as any)._getIconUrl;
		L.Icon.Default.mergeOptions({ iconRetinaUrl: markerIcon2x, iconUrl: markerIcon, shadowUrl: markerShadow });

		// map = L.map(mapContainer).setView([39.8283, -98.5795], 4);
        map = L.map(mapContainer, { maxZoom: 18 }).setView([44.9727, -93.2354], 13);;
		L.tileLayer(
			`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${PUBLIC_CARTO_API_KEY}`,
			{ attribution: '© OpenStreetMap, © CARTO', subdomains: 'abcd', maxZoom: 18 }
		).addTo(map);

		map.on('locationfound', (e) => {
			// isLocating = false;
			if (currentMarker) currentMarker.remove();
			currentMarker = L!.marker(e.latlng).addTo(map!).bindPopup('You are here!').openPopup();
		});
		map.on('locationerror', (e) => {
			// isLocating = false;
			alert(`Could not find location: ${e.message}`);
		});
	});

	// re-runs whenever `places` changes (or the map finishes initializing)
	$effect(() => {
		if (!map || !L) return;

		// clear old pins
		for (const m of placeMarkers) m.remove();
		placeMarkers = [];

		// draw current pins
		for (const place of places) {
			const marker = L.marker([place.lat, place.lng])
				.addTo(map)
				.bindPopup(place.name)
				.on('click', () => onselect?.(place));
			placeMarkers.push(marker);
		}

		if (places.length) {
			const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng]));
			map.fitBounds(bounds, { padding: [80, 80], maxZoom: 14 });
		}
	});

	onDestroy(() => map?.remove());

	// function findMyLocation() {
	// 	if (!map) return;
	// 	isLocating = true;
	// 	map.locate({ setView: true, maxZoom: 16 });
	// }
</script>

<div bind:this={mapContainer} class="map"></div>
<!-- <p></p>
<button type="button" onclick={findMyLocation} disabled={isLocating}>
	{isLocating ? 'Locating…' : 'Get current location'}
</button> -->

<style>
	.map {
		height: 100%;
		width: 100%;
		min-height: 400px;
	}
</style>