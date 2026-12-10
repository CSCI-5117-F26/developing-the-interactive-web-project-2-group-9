import { auth } from "#lib/server/auth.ts"
import { redirect } from "@sveltejs/kit"
import type { PageServerLoad } from "../../$types"
import {db, EJSON} from '#lib/mongo.server.ts'

export const load: PageServerLoad = async ({ request }) => {
    const session = await auth.api.getSession({
        headers: request.headers
    })
    if(!session) {
        redirect(302, '/signin')
    } 
    const user_Id = session?.user.id
    const reviews = db.collection("reviews")
        .find({ user_id: user_Id })
        .sort({ _id: -1 })
    return {
        reviews:EJSON.serialize(await reviews.toArray()),
        user: { name: session.user.name, email: session.user.email }
    }
}