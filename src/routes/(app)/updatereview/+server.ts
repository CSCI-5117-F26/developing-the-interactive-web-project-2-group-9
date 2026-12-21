import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from "#lib/server/auth.ts";
import {db} from '#lib/mongo.server.ts'
import { ObjectId } from 'mongodb';


export const PATCH: RequestHandler = async ({ params, request }) => {
  
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, name, location, description, rating, lat, lng } = await request.json();

    if (!ObjectId.isValid(id)) {
      return json({ error: 'Invalid review ID' }, { status: 400 });
    }
  
    const result = await db.collection('reviews').updateOne(
      { _id: new ObjectId(id), user_id: session.user.id },
      {
        $set: {
          name,
          location,
          description,
          rating,
          lat,
          lng
        }
      }
    );

    if (result.matchedCount === 0) {
      return json({ error: 'Review not found' }, { status: 404 });
    }

    return json({ message: 'Review updated successfully' });
  } catch (error) {
    console.error(error);
    return json({ error: 'Failed to update review' }, { status: 500 });
  }
};