<head>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bulma@1.0.4/css/bulma.min.css">
</head>


<script lang='ts'>
  import { authClient } from "#lib/auth-client.ts";
  import { goto } from '$app/navigation';
	import SidebarReviews from "./sidebarReviews.svelte";

  const session = authClient.useSession()
  let { onClose, onReviewCreated } = $props()
  let name = $state("")
  let location = $state("")
  let description = $state("")
  let rating = $state(3);



  async function add_review() {
      console.log("hi")
      const result = await fetch(`/createreview`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name, location, description, rating})
      })
      if (result.ok) {
        console.log(result)
        onClose()
        const newReview = await result.json()
        onReviewCreated(newReview)
      } else {
        alert("crud")
        console.log(result)
        return
      }
  }



</script>




<div class="modal is-active">
  <button
    type="button"
    class="modal-background"
    aria-label="Close modal"
    onclick={onClose}>
  </button>

  <div class="modal-card">
      <header class="modal-card-head" style="background-color: #e6ccb2; border-bottom: 2px solid #ddb892;">
          <p class="modal-card-title" style="color: #7f5539;">Create Review</p>

          <button
              class="delete"
              aria-label="close"
              onclick={onClose}
          ></button>
      </header>

      <section class="modal-card-body" style="background-color: #fce6d0;">
        <div class="box"  style="background-color: #e6ccb2; border: 2px solid #ddb892; border-radius: 5px;">
          <div class="mb-5">
              <h2 class="title is-4" style="color: #7f5539;">Create a Review</h2>
          </div>
        
          <form >
              <div class="field" >
                  <label for="item" class="label" style="color: #7f5539;">Review Item</label>
                  <div class="control">
                      <input
                          id="item"
                          class="input is-medium"
                          type="text"
                          placeholder="Enter name of food item..."
                          bind:value={name}
                          required
                          style="border: 2px solid #ddb892; background-color: #ede0d4; color: #7f5539;"
                      />
                  </div>
              </div>
        
              <div class="field">
                  <label for="review" class="label" style="color: #7f5539;">Personal Review</label>
                  <div class="control">
                      <textarea
                          id="review"
                          class="textarea"
                          placeholder="Write your thoughts..."
                          bind:value={description}
                          style="border: 2px solid #ddb892; background-color: #ede0d4; color: #7f5539;"
                      ></textarea>
                  </div>
              </div>
        
              <div class="field">
                  <label for="location" class="label" style="color: #7f5539;">Location</label>
                  <div class="control">
                      <input
                          id="location"
                          class="input"
                          type="text"
                          bind:value={location}
                          style="border: 2px solid #ddb892; background-color: #ede0d4; color: #7f5539;"
                      />
                  </div>
              </div>
        
              <div class="field">
                <label for="rating" class="label" style="color: #7f5539;">Star Rating</label>
            
                <div class="star-rating">
                    {#each [1, 2, 3, 4, 5] as star}
                        <label>
                            <input
                                id="rating"
                                type="radio"
                                name="rating"
                                value={star}
                                bind:group={rating}
                            />
                            <span class:active={star <= rating}>★</span>
                        </label>
                    {/each}
                </div>
              </div>
        
              <div class="field mt-5">
                  <button
                      class="button is-primary is-fullwidth is-medium"
                      onclick={add_review}
                      style="background-color: #7f5539; color: white; border: none; font-weight: bold;"
                  >
                      Create Review
                  </button>
              </div>
        
          </form>
        </div>
      </section>
  </div>
</div>






