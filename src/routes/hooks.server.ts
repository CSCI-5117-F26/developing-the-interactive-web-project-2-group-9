import { auth } from "#lib/server/auth.ts";
import { building } from "$app/env";
import { svelteKitHandler } from "better-auth/svelte-kit";
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
  return svelteKitHandler({ event, resolve, auth, building });
};