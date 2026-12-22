<script>
import { onDestroy } from 'svelte';

  // @ts-ignore
  let {binary_data} = $props();
  // @ts-ignore
  let photo_url = $derived.by((binary_data) => {
    console.log("Attempting to make url from binary data:")
    console.log(binary_data)
    const blob = new Blob([binary_data], { type: 'image/jpeg' });
    return URL.createObjectURL(blob);
  })

  onDestroy(() => {
    if (photo_url) {
        URL.revokeObjectURL(photo_url);
    } 
  });
</script>

{#if photo_url}
  <img src={photo_url} alt="Converted binary preview" />
{/if}
