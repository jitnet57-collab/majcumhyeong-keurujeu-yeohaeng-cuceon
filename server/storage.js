const { db } = require("./db");
const { users, cruiseRecommendations } = require("../shared/schema");
const { eq, desc } = require("drizzle-orm");

class DatabaseStorage {
  // User operations
  async getUser(id) {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error) {
      console.error("Error getting user:", error);
      return undefined;
    }
  }

  async upsertUser(userData) {
    try {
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
    } catch (error) {
      console.error("Error upserting user:", error);
      throw error;
    }
  }

  // Cruise recommendation operations
  async saveCruiseRecommendation(data) {
    try {
      const [recommendation] = await db
        .insert(cruiseRecommendations)
        .values(data)
        .returning();
      return recommendation;
    } catch (error) {
      console.error("Error saving cruise recommendation:", error);
      throw error;
    }
  }

  async getUserRecommendations(userId) {
    try {
      return await db
        .select()
        .from(cruiseRecommendations)
        .where(eq(cruiseRecommendations.userId, userId))
        .orderBy(desc(cruiseRecommendations.createdAt));
    } catch (error) {
      console.error("Error getting user recommendations:", error);
      return [];
    }
  }

  async getGuestRecommendations(sessionId) {
    try {
      return await db
        .select()
        .from(cruiseRecommendations)
        .where(eq(cruiseRecommendations.sessionId, sessionId))
        .orderBy(desc(cruiseRecommendations.createdAt));
    } catch (error) {
      console.error("Error getting guest recommendations:", error);
      return [];
    }
  }
}

const storage = new DatabaseStorage();

module.exports = {
  storage,
  DatabaseStorage
};