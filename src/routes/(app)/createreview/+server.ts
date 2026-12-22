import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from '#lib/server/auth.ts';
import { db, EJSON } from '#lib/mongo.server.ts';
import { randomUUID } from 'crypto';
import { Binary } from 'mongodb';

export const POST: RequestHandler = async ({ request }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const new_review = await request.formData();
	const review_text = JSON.parse(new_review.get('review_text'));
	const review_photo = new_review.get('photo');

	
	const lat = Number(review_text.lat);
	const lng = Number(review_text.lng);

	if (!review_text.name?.trim()) {
		return json({ error: 'Name is required' }, { status: 400 });
	}
	if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
		return json({ error: 'Invalid location' }, { status: 400 });
	}

	let review = {
		user_id: session.user.id,
		name: review_text.name,
		location: review_text.location,
		description: review_text.description,
		rating: review_text.rating,
		lat,
		lng,
		shareToken: randomUUID()
	};
	if (review_photo) {
		if (review_photo.size > 15 * 1024 * 1024) {
			json({error: 'Photo is too big'}, {status: 400})
		}
		const arrayBuffer = await review_photo.arrayBuffer();
    	const buffer = Buffer.from(arrayBuffer);
		review.photo = new Binary(buffer);
	}

	const result = await db.collection('reviews').insertOne(review);
	const created = await db.collection('reviews').findOne({ _id: result.insertedId });

	return json(EJSON.serialize(created), { status: 201 });
};
