import { attachDatabasePool } from "@vercel/functions"
import { BSON, MongoClient } from "mongodb"
import { MONGODB_URI } from '$app/env/private';

export const EJSON = BSON.EJSON

export const mongo_client = new MongoClient(MONGODB_URI)
attachDatabasePool(mongo_client)

export const db = mongo_client.db('project2')
