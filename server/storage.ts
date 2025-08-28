import {
  users,
  cruiseRecommendations,
  type User,
  type UpsertUser,
  type CruiseRecommendation,
  type InsertCruiseRecommendation,
} from "../shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Cruise recommendation operations
  saveCruiseRecommendation(data: InsertCruiseRecommendation): Promise<CruiseRecommendation>;
  getUserRecommendations(userId: string): Promise<CruiseRecommendation[]>;
  getGuestRecommendations(sessionId: string): Promise<CruiseRecommendation[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Cruise recommendation operations
  async saveCruiseRecommendation(data: InsertCruiseRecommendation): Promise<CruiseRecommendation> {
    const [recommendation] = await db
      .insert(cruiseRecommendations)
      .values(data)
      .returning();
    return recommendation;
  }

  async getUserRecommendations(userId: string): Promise<CruiseRecommendation[]> {
    return await db
      .select()
      .from(cruiseRecommendations)
      .where(eq(cruiseRecommendations.userId, userId))
      .orderBy(desc(cruiseRecommendations.createdAt));
  }

  async getGuestRecommendations(sessionId: string): Promise<CruiseRecommendation[]> {
    return await db
      .select()
      .from(cruiseRecommendations)
      .where(eq(cruiseRecommendations.sessionId, sessionId))
      .orderBy(desc(cruiseRecommendations.createdAt));
  }
}

export const storage = new DatabaseStorage();