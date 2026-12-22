import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from "#lib/server/auth.ts";
import {db} from '#lib/mongo.server.ts'
import { Binary, ObjectId } from 'mongodb';


export const PATCH: RequestHandler = async ({ params, request }) => {
  
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }
    const new_review = await request.formData();
    const review_text = JSON.parse(new_review.get('review_text'));
    const review_photo = new_review.get('photo');

    console.log(review_text)
    //const { id, name, location, description, rating, lat, lng } = await request.json();
    
    if (!ObjectId.isValid(review_text.id)) {
      return json({ error: 'Invalid review ID' }, { status: 400 });
    }
    
    if (review_photo) {
      if (review_photo.size > 15 * 1024 * 1024) {
        json({error: 'New photo is too big'}, {status: 400})
      }
      const arrayBuffer = await review_photo.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const result = await db.collection('reviews').updateOne(
        { _id: new ObjectId(review_text.id), user_id: session.user.id },
        {
          $set: {
            name: review_text.name,
            location: review_text.location,
            description: review_text.description,
            rating: review_text.rating,
            lat: review_text.lat,
            lng: review_text.lng,
            photo: new Binary(buffer)
          }
        }
      );

      if (result.matchedCount === 0) {
        return json({ error: 'Review not found' }, { status: 404 });
      }

      return json({ message: 'Review updated successfully' });
	  } else {
      const result = await db.collection('reviews').updateOne(
        { _id: new ObjectId(review_text.id), user_id: session.user.id },
        {
          $set: {
            name: review_text.name,
            location: review_text.location,
            description: review_text.description,
            rating: review_text.rating,
            lat: review_text.lat,
            lng: review_text.lng
          }
        }
      );

      if (result.matchedCount === 0) {
        return json({ error: 'Review not found' }, { status: 404 });
      }

      return json({ message: 'Review updated successfully' });
    }
  }  catch (error) {
    console.error(error);
    return json({ error: 'Failed to update review' }, { status: 500 });
  }

  
 return json({error: 'not implemented lmao'}, {status: 400});
};