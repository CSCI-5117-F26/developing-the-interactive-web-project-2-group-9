import { auth } from "#lib/server/auth.ts"
import { fail, redirect, type Actions } from "@sveltejs/kit"
import type { PageServerLoad } from "../../$types"
import {db, EJSON} from '#lib/mongo.server.ts'
import { ObjectId } from "mongodb"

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

    const wants = await db.collection("want_to_try")
        .find({ user_id: user_Id })
        .sort({ _id: -1 })
        .toArray()

    const originals = await db.collection('reviews')
        .find({_id: { $in: wants.map((w)=> w.review_id) }})
        .toArray()

    const senderIds = wants
    .filter((w) => ObjectId.isValid(w.recommended_by))
    .map((w) => new ObjectId(w.recommended_by))
    
    const senders = await db.collection('user')
        .find({ _id: { $in: senderIds } })
        .toArray()

    const wantToTry = wants.map((w) => {
        const original = originals.find((r) => r._id.equals(w.review_id))
        const sender = senders.find((s) => s._id.toString() === String(w.recommended_by))
        return {
            _id: { $oid: w._id.toString() },
            want: true,
            name: w.name,
            location: w.location,
            lat: w.lat,
            lng: w.lng,
            photo: w.photo ? `data:image/png;base64,${w.photo.toString('base64')}` : null,
            description: original?.description ?? '',
            rating: Number(original?.rating ?? 0),
            from: sender?.name?.split(' ')[0] || 'a friend',
        }
    })

    return {
        reviews:EJSON.serialize(await reviews.toArray()),
        wantToTry,
        user: { name: session.user.name, email: session.user.email }
    }
}

export const actions: Actions = {
    tried: async ({ request }) => {
        const session = await auth.api.getSession({ headers: request.headers })
        if (!session) redirect(303, '/signin')

        const form = await request.formData()
        const id = String(form.get('id'))
        const rating = Number(form.get('rating'))
        if (!ObjectId.isValid(id) || ![1, 2, 3, 4, 5].includes(rating)) return fail(400)

        const mine = { _id: new ObjectId(id), user_id: session.user.id }
        const want = await db.collection('want_to_try').findOne(mine)
        if (!want) return fail(404)

        const review = {
            user_id: session.user.id,
            name: want.name,
            location: want.location,
            lat: want.lat,
            lng: want.lng,
            description: String(form.get('description') ?? ''),
            rating,
            image: null,
            shareToken: crypto.randomUUID()
        }
        await db.collection('reviews').insertOne(review)
        await db.collection('want_to_try').deleteOne(mine)
        return { review: EJSON.serialize(review) }
    },
    remove: async ({ request }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) redirect(303, '/signin');

		const id = String((await request.formData()).get('id'))
		if (!ObjectId.isValid(id)) return fail(400)

		await db.collection('want_to_try').deleteOne({
			_id: new ObjectId(id),
			user_id: session.user.id
		})
	}
}