import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from "#lib/server/auth.ts";
import {db, EJSON} from '#lib/mongo.server.ts'
import { redirect } from "@sveltejs/kit";
import { ObjectId } from 'mongodb';


export const PATCH: RequestHandler = async ({ params, request }) => {
  try {
    const { id, name, location, description, rating } = await request.json();
    
    console.log(id)

    if (!ObjectId.isValid(id)) {
      console.log("asbjdsduhzfojkvbvckjshjlf")
      return json({ error: 'Invalid review ID' }, { status: 400 });
    }
  
    const result = await db.collection('reviews').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name,
          location,
          description,
          rating,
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