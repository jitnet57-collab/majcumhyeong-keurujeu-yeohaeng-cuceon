const { pgTable, serial, text, timestamp, jsonb } = require('drizzle-orm/pg-core');

// 크루즈 추천 기록 테이블
const cruiseRecommendations = pgTable('cruise_recommendations', {
  id: serial('id').primaryKey(),
  sessionId: text('session_id').notNull(),
  userIp: text('user_ip'),
  region: text('region').notNull(),
  people: text('people').notNull(),
  gender: text('gender').notNull(),
  age: text('age').notNull(),
  style: text('style').notNull(),
  days: text('days').notNull(),
  budget: text('budget').notNull(),
  additional: text('additional'),
  recommendation: jsonb('recommendation').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

module.exports = {
  cruiseRecommendations
};