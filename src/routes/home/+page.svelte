<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";
  import CreateReviewModal from '#lib/components/createReview.svelte';
  import SidebarReviews from "#lib/components/sidebarReviews.svelte";
  import SidebarDetails from "#lib/components/sidebarDetails.svelte";

  const session = authClient.useSession()

  const { data } = $props();
  let reviews = $state(data.reviews);
  let specificReview = $state("")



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
  function viewReview(review) {
    specificReview = review
  }
  function exitDetails() {
    specificReview = ""
  }
  function deleteReview(review) {
    specificReview = ""
    reviews = reviews.filter(r => r._id !== review._id);
  }

  let showModal = $state(false);
  
</script>
<div id='signout'>
  {#if $session.isPending}
      <p>Loading...</p>
  {:else if $session.data}
      <h1>Hello {$session.data.user.name} </h1>

      <p></p>

      <button class="button is-medium"onclick={handleLogout} type="submit"> Sign out</button>
  {/if}
</div>


<div class="columns">
  <div class="columns is-one-quarter">
    {#if specificReview == ""}
      <SidebarReviews reviews={reviews} onSelectedReview={viewReview}/>
    {:else}
      <SidebarDetails review={specificReview} onExitDetails={exitDetails} onDelete={deleteReview}/>
    {/if}
  </div>
</div>


<button id="addReviewButton"class="button is-large" onclick={() => showModal = true}>+</button>

{#if showModal}
    <CreateReviewModal 
      onReviewCreated={handleNewReview} 
      onClose={() => showModal = false} />
{/if}