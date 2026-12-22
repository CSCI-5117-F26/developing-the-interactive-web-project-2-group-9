import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '#lib/mongo.server.ts';
import { auth } from '#lib/server/auth.ts';
import { ObjectId } from 'mongodb';

export const load: PageServerLoad = async ({ params, request }) => {
	const review = await db.collection('reviews').findOne({ shareToken: params.token });
	if (!review) error(404, 'Review not found');

	const session = await auth.api.getSession({ headers: request.headers });
	const userId = session?.user.id;

	const saved = userId
		? await db.collection('want_to_try').findOne({ user_id: userId, review_id: review._id })
		: null;

	const sender = ObjectId.isValid(review.user_id)
		? await db.collection('user').findOne({ _id: new ObjectId(review.user_id) })
		: null;

	return {
		signedIn: !!userId,
		senderName: sender?.name?.split(' ')[0] || 'A friend',
		isOwner: userId === review.user_id,
		saved: !!saved,
		review: {
			name: review.name,
			location: review.location,
			description: review.description,
			rating: Number(review.rating ?? 0),
			photo: `data:image/png;base64,${review.photo.toString('base64')}`
		},
	};
};

export const actions: Actions = {
	save: async ({ params, request }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) redirect(303, '/signin');

		const review = await db.collection('reviews').findOne({ shareToken: params.token });
		if (!review) error(404, 'Review not found');

		if (review.user_id === session.user.id) return;

		await db.collection('want_to_try').updateOne(
			{ user_id: session.user.id, review_id: review._id },
			{
				$setOnInsert: {
					name: review.name,
					location: review.location,
					lat: review.lat,
					lng: review.lng,
					recommended_by: review.user_id,
					created_at: new Date(),
					photo: `data:image/png;base64,${review.photo.toString('base64')}`
				}
			},
			{ upsert: true }
		);
	}
};