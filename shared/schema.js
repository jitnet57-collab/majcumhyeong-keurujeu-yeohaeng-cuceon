const { sql } = require('drizzle-orm');
const {
  index,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} = require("drizzle-orm/pg-core");

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 크루즈 추천 기록 테이블 - 사용자별로 관리
const cruiseRecommendations = pgTable('cruise_recommendations', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id').references(() => users.id), // 로그인한 사용자
  sessionId: text('session_id'), // 게스트 사용자용 (기존 호환성)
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
  sessions,
  users,
  cruiseRecommendations
};