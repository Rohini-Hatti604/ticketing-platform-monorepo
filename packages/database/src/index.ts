import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Lazy database connection - only create when needed
let _db: ReturnType<typeof drizzle> | null = null;
let _client: ReturnType<typeof postgres> | null = null;

export function getDb(): ReturnType<typeof drizzle> {
  // If connection exists, try to use it, otherwise recreate
  if (!_db || !_client) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not set. Please configure it in your .env file.');
    }
    
    try {
      // Use the connection string directly - it's already correctly encoded
      // The postgres library will handle URL-encoded passwords automatically
      console.log(`🔌 Connecting to database (masked): ${connectionString.replace(/:[^@]+@/, ':****@')}`);
      
      // Create postgres client directly with the connection string
      // This is the simplest and most reliable approach
      _client = postgres(connectionString, {
        max: 1, // Use single connection to avoid pool issues
        idle_timeout: 0, // Never close idle connections (0 = disabled)
        max_lifetime: 60 * 30, // Maximum connection lifetime: 30 minutes
        connect_timeout: 10, // Connection timeout in seconds
        ssl: false, // Disable SSL for local connections
        onnotice: () => {}, // Suppress notices
        transform: {
          undefined: null, // Transform undefined to null
        },
        // Reconnect automatically on connection errors
        connection: {
          application_name: 'ticketing-platform-api',
        },
      });
      
      _db = drizzle(_client, { schema });
      
      console.log('✅ Database connection established successfully');
    } catch (error: any) {
      // Reset connection state on error so it can be retried
      _client = null;
      _db = null;
      console.error('❌ Database connection failed:', error.message);
      console.error('   Hint: Check that DATABASE_URL password matches PostgreSQL credentials');
      console.error('   Connection format: postgresql://user:password@host:port/database');
      throw error;
    }
  }
  
  return _db;
}

// For backward compatibility, export db but make it lazy
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    return getDb()[prop as keyof ReturnType<typeof drizzle>];
  }
});

// Export schema for use in other packages
export * from './schema';
export * from './pricing';