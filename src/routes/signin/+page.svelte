<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";
    import { page } from '$app/state';

    let email = $state('')
    let password = $state('')
    let errorMsg = $state('')
    let loading = $state(false)

    const next = page.url.searchParams.get('redirectTo') ?? '';
    const destination = /^\/share\/[\w-]+$/.test(next) ? next : '/home';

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
            // await goto(destination)
            if (destination.startsWith('/share/')) {
                const res = await fetch(`${destination}?/save`, {
                    method: 'POST',
                    body: new FormData()
                }).catch(() => null);
                await goto(res?.ok ? '/home' : destination);
            } else {
                await goto(destination);
            }
        } catch {
            errorMsg = 'Sorry something went wrong. Try again.'
        } finally {
            loading = false
        }
    }

</script>

<style>
    :global(body) {
    position: fixed;
    inset: 0;
    min-height: 100vh;
    background-color: #fce6d0;
    display: flex;
    justify-content: center;
    align-items: center;
    }

    form {
        background: #e6ccb2;
        padding: 2.5rem;
        border: 2px solid;
        border-color: #ddb892;
        border-radius: 5px;
    }

    h1 {
        margin-top: 0;
        margin-bottom: 0.5rem;
        color: #7f5539;
        font-size: 2rem;
    }

    p {
        color: #9c6644;
    }

    label {
        display: flex;
        margin-bottom: 0.5rem;
        margin-top: 1rem;
        font-weight: bold;
        color: #7f5539;
    }

    input {
        width: 100%;
        padding: 0.5rem;
        border: 2px solid;
        border-color: #ddb892;
        background: #ede0d4;
        font-size: 1rem;
        border-radius: 5px;
    }

    button {
        width: 100%;  
        margin-top: 1.5rem;
        padding: 1rem;
        border-radius: 5px;
        background: #7f5539;
        color: white;
        font-size: 1rem;
        font-weight: bold;
    }

    a {
        color: #7f5539;
        font-weight: bold;
    }

    p:last-child {
        margin-top: 1.5rem;
        text-align: center;
    }

</style>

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
            Sign in
        </button>

        <p>
            Don't have an account?
            <a href={`/signup${page.url.search}`}>Sign up</a>
        </p>

    </form>
</div>