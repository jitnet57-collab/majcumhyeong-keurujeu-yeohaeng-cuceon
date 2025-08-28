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

  async getUserByPhone(phone) {
    try {
      const [user] = await db.select().from(users).where(eq(users.phone, phone));
      return user;
    } catch (error) {
      console.error("Error getting user by phone:", error);
      return undefined;
    }
  }

  async createUser(userData) {
    try {
      const [user] = await db
        .insert(users)
        .values(userData)
        .returning();
      return user;
    } catch (error) {
      console.error("Error creating user:", error);
      throw error;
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

  async updateCruiseLink(recommendationId, cruiseLink) {
    try {
      const [updatedRecommendation] = await db
        .update(cruiseRecommendations)
        .set({ cruiseLink: cruiseLink })
        .where(eq(cruiseRecommendations.id, recommendationId))
        .returning();
      return updatedRecommendation;
    } catch (error) {
      console.error("Error updating cruise link:", error);
      throw error;
    }
  }
}

const storage = new DatabaseStorage();

module.exports = {
  storage,
  DatabaseStorage
};