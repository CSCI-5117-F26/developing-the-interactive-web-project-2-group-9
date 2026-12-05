<script lang="ts">
	import { authClient } from "#lib/auth-client.ts";
	import { goto } from "$app/navigation";

    const session = authClient.useSession()

    async function handleLogout() {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    void goto('/signin')
                },
            },
        });
    }

</script>

{#if $session.isPending}
    <p>Loading...</p>
{:else if $session.data}
    <h1>Hello {$session.data.user.name} </h1>

    <p></p>

    <button onclick={handleLogout} type="submit"> Sign out</button>
{/if}