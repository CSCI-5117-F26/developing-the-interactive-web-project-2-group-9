// src/routes/(app)/+layout.server.ts
import { auth } from '#lib/server/auth.ts';
import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { db, EJSON } from '#lib/mongo.server.ts';

export const load: LayoutServerLoad = async ({ request }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session) {
		redirect(302, '/signin');
	}

	const reviews = await db
		.collection('reviews')
		.find({ user_id: session.user.id })
		.sort({ _id: -1 })
		.toArray();

	return { reviews: EJSON.serialize(reviews) };
};