import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from "#lib/server/auth.ts";
import {db, EJSON} from '#lib/mongo.server.ts'
import { redirect } from "@sveltejs/kit";


export const POST: RequestHandler = async ({ request, params }) => {
  const new_review = await request.json();
  console.log(new_review)
  console.log(new_review.name)
  const session = await auth.api.getSession({
    headers: request.headers
  });
  if (!session) {
    redirect(302, "/");
  }
  console.log("in server")
  const review = {
      user_id: session.user.id,
      name: new_review.name,
      location: new_review.location,
      description: new_review.description,
      rating: new_review.rating,
  };

  const result = await db.collection("reviews").insertOne(review)

  return json({
    ...review,
    _id: result.insertedId.toString()
  }, { status: 201 });
}