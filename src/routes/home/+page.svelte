<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";
    import CreateReviewModal from '#lib/components/createReview.svelte';
    import SidebarReviews from "#lib/components/sidebarReviews.svelte";
    import Map from '#lib/components/Map.svelte';

  const session = authClient.useSession()

  const { data } = $props();
  let reviews = $state(data.reviews);


  async function handleLogout() {
      await authClient.signOut({
          fetchOptions: {
              onSuccess: () => {
                  void goto('/signin')
              },
          },
      });
  }
  
  function handleNewReview(newReview) {
    reviews.unshift(newReview)
  }

  let showModal = $state(false);

</script>


<div id="signout">
  {#if $session.isPending}
    <p>Loading...</p>
  {:else if $session.data}
    <h1>Hello {$session.data.user.name}</h1>
    <button class="button is-medium" onclick={handleLogout} type="button">Sign out</button>
  {/if}
</div>

<SidebarReviews {reviews} />

<div class="map-col">
  <Map />
</div>

<button id="addReviewButton" class="button is-large" onclick={() => showModal = true}>+</button>

{#if showModal}
  <CreateReviewModal onReviewCreated={handleNewReview} onClose={() => showModal = false} />
{/if}

<style>
  .map-col {
    position: fixed;
    top: 0;
    left: 400px;      /* clears the 365px sidebar + its margins */
    right: 0;
    bottom: 0;
  }
</style>
