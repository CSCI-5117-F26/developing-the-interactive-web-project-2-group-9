<script lang="ts">
	import { onMount } from 'svelte';
	import { PUBLIC_GEOAPIFY_API_KEY } from '$app/env/public';
	import type { GeocoderAutocomplete } from '@geoapify/geocoder-autocomplete';

    let {
        lat = $bindable(),
        lng = $bindable(),
        address = $bindable('')
    }: {
        lat?: number;
        lng?: number;
        address?: string;
    } = $props();

	type GeoProps = { lat: number; lon: number; formatted: string };
	type GeoFeature = { properties?: GeoProps };
	type GeoResponse = { features?: GeoFeature[] };

	let locating = $state(false);
	let error = $state('');
	let searchEl: HTMLDivElement;
	let autocomplete: GeocoderAutocomplete;

	onMount(async () => {
		const mod = await import('@geoapify/geocoder-autocomplete');
		await import('@geoapify/geocoder-autocomplete/styles/minimal.css');

		autocomplete = new mod.GeocoderAutocomplete(searchEl, PUBLIC_GEOAPIFY_API_KEY, {
			skipIcons: true
		});

		if (address) autocomplete.setValue(address);

		autocomplete.on('select', (result) => {
			const p = (result as GeoFeature)?.properties;
			if (!p) return;
			lat = p.lat;
			lng = p.lon;
			address = p.formatted;
			error = '';
		});
	});

    function useCurrentLocation() {
		error = '';
		if (!navigator.geolocation) {
			error = 'Your browser does not support location.';
			return;
		}
		locating = true;
		navigator.geolocation.getCurrentPosition(
			(pos) => {
				void (async () => {
					try {
						lat = pos.coords.latitude;
						lng = pos.coords.longitude;
						address = await reverseGeocode(lat, lng);
						autocomplete.setValue(address);
					} catch {
						error = 'Could not determine your address.';
					} finally {
						locating = false;
					}
				})();
			},
			() => {
				error = 'Could not get your location.';
				locating = false;
			},
			{ enableHighAccuracy: true, timeout: 10000 }
		);
	}


	async function reverseGeocode(la: number, ln: number): Promise<string> {
		const fallback = `${la.toFixed(5)}, ${ln.toFixed(5)}`;
		try {
			const res = await fetch(
				`https://api.geoapify.com/v1/geocode/reverse?lat=${la}&lon=${ln}&type=amenity&apiKey=${PUBLIC_GEOAPIFY_API_KEY}`
			);
			const data = (await res.json()) as GeoResponse;
			return data.features?.[0]?.properties?.formatted ?? fallback;
		} catch {
			return fallback;
		}
	}
</script>

<div class="location-picker">
	<div bind:this={searchEl}></div>

	<button type="button" onclick={useCurrentLocation} disabled={locating}>
		{locating ? 'Locating…' : 'Use my current location'}
	</button>


	{#if error}
		<p class="error">{error}</p>
	{/if}

	<input type="hidden" name="lat" value={lat ?? ''} />
	<input type="hidden" name="lng" value={lng ?? ''} />
	<input type="hidden" name="address" value={address ?? ''} required/>
</div>

<style>
	.location-picker { display: flex; flex-direction: column; gap: 8px; }

	.error { color: red; }

	.location-picker :global(.geoapify-autocomplete-input) {
		border: 2px solid #ddb892;
		background-color: #ede0d4;
		color: #7f5539;
		border-radius: 4px;
		padding: 0.5em 0.75em;
		width: 100%;
	}
	.location-picker :global(.geoapify-autocomplete-input::placeholder) {
		color: #a9896b;
		opacity: 1;
	}
	.location-picker button {
		background-color: #7f5539;
		color: white;
		border: none;
		border-radius: 4px;
		padding: 0.4em 0.8em;
		cursor: pointer;
		align-self: flex-start;
	}
	.location-picker button:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.location-picker :global(.geoapify-autocomplete-items) {
		border: 2px solid #ddb892;
		background-color: #ede0d4;
	}

	.location-picker :global(.geoapify-autocomplete-item) {
		color: #7f5539;
	}
	.location-picker :global(.geoapify-autocomplete-item .main-part) {
		color: #7f5539;
	}
	.location-picker :global(.geoapify-autocomplete-item .main-part strong) {
		color: #5a3d28;
		font-weight: 700;
	}
	.location-picker :global(.geoapify-autocomplete-item .secondary-part) {
		color: #9c6644;
	}
	.location-picker :global(.geoapify-autocomplete-item:hover),
	.location-picker :global(.geoapify-autocomplete-item.active) {
		background-color: #ddb892;
	}
</style>