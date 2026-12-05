<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";

    let name = $state('')
    let email = $state('')
    let password = $state('')
    let confirmPassword = $state('')
    let errorMsg = $state('')
    let validationErrorMsg = $state('')
    let loading = $state(false)

    async function handleSignup(e: SubmitEvent){
        e.preventDefault()
        if (loading) return;

        validationErrorMsg = ''
        errorMsg = ''

        if(password != confirmPassword){
            validationErrorMsg = 'Passwords do not match'
            return
        }

        loading = true

        try {
            const { error } = await authClient.signUp.email({ name, email, password})

            if(error) {
                errorMsg = error.message ?? 'Sign up failed.'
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
    <form onsubmit={handleSignup}>

        <div>
            <h1>
                Create your account
            </h1>

            <p>
                Fill in the form below to create your account
            </p>
        </div>

        <div>
            <label for="name">Name</label>

            <div>
                <input
                    id="name"
                    type="text"
                    bind:value={name}
                    placeholder="John Doe"
                    autocomplete="name"
                    required
                />
            </div>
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

        <div>
            <label class="label" for="confirmPassword">
                Confirm Password
            </label>

            <div>
                <input
                    id="confirmPassword"
                    type="password"
                    bind:value={confirmPassword}
                    autocomplete="new-password"
                    required
                />
            </div>

            {#if validationErrorMsg}
                <p role="alert">
                    {validationErrorMsg}
                </p>
            {/if}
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
            <a href="/signin">Sign in</a>
        </p>

    </form>
</div>