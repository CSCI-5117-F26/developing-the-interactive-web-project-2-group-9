import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from '#lib/server/auth.ts';
import { db, EJSON } from '#lib/mongo.server.ts';
import { randomUUID } from 'crypto';

export const POST: RequestHandler = async ({ request }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const new_review = await request.json();

	const lat = Number(new_review.lat);
	const lng = Number(new_review.lng);

	if (!new_review.name?.trim()) {
		return json({ error: 'Name is required' }, { status: 400 });
	}
	if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
		return json({ error: 'Invalid location' }, { status: 400 });
	}

	const review = {
		user_id: session.user.id,
		name: new_review.name,
		location: new_review.location,
		description: new_review.description,
		rating: new_review.rating,
		lat,
		lng,
		shareToken: randomUUID()
	};

	const result = await db.collection('reviews').insertOne(review);
	const created = await db.collection('reviews').findOne({ _id: result.insertedId });

	return json(EJSON.serialize(created), { status: 201 });
};
