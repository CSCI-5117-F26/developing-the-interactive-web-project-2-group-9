<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";
  import CreateReviewModal from '#lib/components/createReview.svelte';
  import SidebarReviews from "#lib/components/sidebarReviews.svelte";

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
<div id='signout'>
  {#if $session.isPending}
      <p>Loading...</p>
  {:else if $session.data}
      <h1>Hello {$session.data.user.name} </h1>

      <p></p>

      <button class="button is-medium"onclick={handleLogout} type="submit" > Sign out</button>
  {/if}
</div>


<div class="columns">
  <div class="columns is-one-quarter">
    <SidebarReviews reviews={reviews}/>
  </div>
</div>


<button id="addReviewButton"class="button is-large" onclick={() => showModal = true}>+</button>

{#if showModal}
    <CreateReviewModal onReviewCreated={handleNewReview} onClose={() => showModal = false} />
{/if}