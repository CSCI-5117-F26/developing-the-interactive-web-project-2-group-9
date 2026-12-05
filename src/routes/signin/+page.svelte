<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";

    let email = $state('')
    let password = $state('')
    let errorMsg = $state('')
    let loading = $state(false)

    async function handleSignin(e: SubmitEvent){
        e.preventDefault()
        if (loading) return;

        errorMsg = ''

        loading = true

        try {
            const { error } = await authClient.signIn.email({ email, password})

            if(error) {
                errorMsg = error.message ?? 'Sign in failed.'
                return
            }
            goto('/')
        } catch {
            errorMsg = 'Sorry something went wrong. Try again.'
        } finally {
            loading = false
        }
    }

</script>

<div>
    <form onsubmit={handleSignin}>

        <div>
            <h1>
                Sign in to your account
            </h1>

            <p>
                Enter your email below to login to your account
            </p>
        </div>

        <div>
            <label for="email">Email</label>

            <div>
                <input
                    id="email"
                    type="email"
                    bind:value={email}
                    placeholder="my@example.com"
                    autocomplete="email"
                    required
                />
            </div>
        </div>

        <div>
            <label class="label" for="password">Password</label>

            <div>
                <input
                    class="input"
                    id="password"
                    type="password"
                    bind:value={password}
                    autocomplete="new-password"
                    required
                />
            </div>
        </div>

        {#if errorMsg}
            <p>
                {errorMsg}
            </p>
        {/if}

        <button
            type="submit"
            disabled={loading}
            class:is-loading={loading}
        >
            Sign up
        </button>

        <p>
            Already have an account?
            <a href="/signup">Sign up</a>
        </p>

    </form>
</div>