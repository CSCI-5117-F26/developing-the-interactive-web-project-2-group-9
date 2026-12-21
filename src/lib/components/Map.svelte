<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import type { Map as LeafletMap, Marker, Layer } from 'leaflet';
	import { PUBLIC_CARTO_API_KEY } from '$app/env/public';

	type Place = { id: string; name: string; lat: number; lng: number; reviews: {want?: boolean}[] };
	let { places = [], onselect }: { places?: Place[]; onselect?: (p: Place) => void } = $props();

	const DEFAULT_CENTER: [number, number] = [44.9727, -93.2354];
	const DEFAULT_ZOOM = 14;

	let mapContainer: HTMLDivElement;
	let map: LeafletMap | undefined = $state();
	let L: typeof import('leaflet');
	let placeMarkers: Layer[] = [];
	let userMarker: Marker | undefined;
	

	onMount(async () => {
		L = await import('leaflet');
		await import('leaflet/dist/leaflet.css');

		const markerIcon2x = (await import('leaflet/dist/images/marker-icon-2x.png')).default;
		const markerIcon = (await import('leaflet/dist/images/marker-icon.png')).default;
		const markerShadow = (await import('leaflet/dist/images/marker-shadow.png')).default;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
		delete (L.Icon.Default.prototype as any)._getIconUrl;
		L.Icon.Default.mergeOptions({ iconRetinaUrl: markerIcon2x, iconUrl: markerIcon, shadowUrl: markerShadow });

		map = L.map(mapContainer, { maxZoom: 18 }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
		L.tileLayer(
			`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${PUBLIC_CARTO_API_KEY}`,
			{ attribution: '© OpenStreetMap, © CARTO', subdomains: 'abcd', maxZoom: 18 }
		).addTo(map);

		map.on('locationfound', (e) => {
			map!.setView(e.latlng, DEFAULT_ZOOM);
			userMarker?.remove();
			userMarker = L!.circleMarker(e.latlng, {
				radius: 8, color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.9, weight: 3
			}).addTo(map!).bindPopup('You are here');
		});

		map.on('locationerror', (e) => {
			console.warn('Location unavailable:', e.message);
		});

		map = map;
		setTimeout(()=> map?.invalidateSize(), 0)
		findMyLocation();
	});

	$effect(() => {
		if (!map || !L) return;

		for (const m of placeMarkers) m.remove();
		placeMarkers = [];

		for (const place of places) {
			const marker = L.marker([place.lat, place.lng])
				.addTo(map)
				.bindPopup(place.name)
				.on('click', () => onselect?.(place));
				
			if (place.reviews.every((r) => r.want)) {
				marker.getElement()?.classList.add('want-pin');
			}
			placeMarkers.push(marker);
		}
	});

	function findMyLocation() {
		map?.locate({ enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
	}

	onDestroy(() => map?.remove());

</script>

<div bind:this={mapContainer} class="map">
	<button type="button" class="locate-btn" onclick={findMyLocation} aria-label="Find my location">
		📍
	</button>
</div>

<style>
	.map {
		height: 100%;
		width: 100%;
		min-height: 500px;
	}
	:global(.want-pin){
		filter: hue-rotate(120deg);
	}
	.locate-btn {
		position: absolute;
		top: 80px;
		left: 10px;
		z-index: 1000;
		width: 34px;
		height: 34px;
		border: 2px solid rgba(0,0,0,0.2);
		border-radius: 4px;
		background: white;
		cursor: pointer;
		font-size: 1rem;
		box-shadow: 0 1px 4px rgba(0,0,0,0.3);
	}
	.locate-btn:hover { background: #f4f4f4; }
</style>