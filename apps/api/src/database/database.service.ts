import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { getDb } from '@repo/database';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private db!: ReturnType<typeof getDb>;

  async onModuleInit() {
    // Initialize database connection
    this.db = getDb();
    console.log('✅ Database service initialized');
  }

  async onModuleDestroy() {
    // Cleanup if needed
    console.log('🔄 Database service destroyed');
  }

  getDb() {
    return this.db;
  }
}