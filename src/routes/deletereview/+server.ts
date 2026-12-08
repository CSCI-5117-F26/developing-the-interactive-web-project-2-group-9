import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from "#lib/server/auth.ts";
import {db, EJSON} from '#lib/mongo.server.ts'
import { redirect } from "@sveltejs/kit";
import { ObjectId } from 'mongodb';


export const DELETE: RequestHandler = async ({ params, request }) => {
  try {
    const { id } = await request.json();
    
    console.log(id)

    if (!ObjectId.isValid(id)) {
      return json({ error: 'Invalid review ID' }, { status: 400 });
    }
  
    const result = await db.collection('reviews').deleteOne({ _id: new ObjectId(id) })

    if (result.matchedCount === 0) {
      return json({ error: 'Review not found' }, { status: 404 });
    }

    return json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error(error);
    return json({ error: 'Failed to delete review' }, { status: 500 });
  }
};