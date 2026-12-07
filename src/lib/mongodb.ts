import mongoose from "mongoose";

export class DbConfigError extends Error {
  constructor() {
    super("Database is not configured. Set MONGODB_URI in the environment.");
    this.name = "DbConfigError";
  }
}

export const hasDb = () => Boolean(process.env.MONGODB_URI);

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = (g._mongoose ??= { conn: null, promise: null });

export async function connectDb() {
  if (!process.env.MONGODB_URI) throw new DbConfigError();
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false, serverSelectionTimeoutMS: 8000 });
  try {
    cache.conn = await cache.promise;
  } catch (e) {
    cache.promise = null;
    throw e;
  }
  return cache.conn;
}
