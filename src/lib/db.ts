import mongoose from 'mongoose';
import logger from './logger';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/airlock';

if (!MONGODB_URI) {
    logger.error('MONGODB_URI environment variable is not defined', 'Database');
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = (global as any).mongoose;

if (!cached) {
    cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    if (cached.conn) {
        logger.debug('Using cached database connection', 'Database');
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        logger.info(`Connecting to MongoDB: ${MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`, 'Database');

        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            logger.info('MongoDB connected successfully', 'Database');
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e: any) {
        cached.promise = null;
        logger.error(`MongoDB connection failed: ${e.message}`, 'Database', {
            code: e.code,
            stack: e.stack
        });
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
