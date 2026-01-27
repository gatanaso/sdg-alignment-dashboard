import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
const connectionString = process.env.DATABASE_URL!;

const client = postgres(connectionString);

// db instance
export const db = drizzle(client, { schema });

// re-export all schema definitions for convenience
export * from './schema';
