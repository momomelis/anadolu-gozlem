import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const monitoringEventsTable = pgTable("monitoring_events", {
  id: serial("id").primaryKey(),
  externalId: text("external_id").unique(),
  category: text("category").notNull(), // 'earthquake' | 'attack'
  subType: text("sub_type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  provinceCode: integer("province_code").notNull(),
  provinceName: text("province_name").notNull(),
  region: text("region").notNull(),
  district: text("district"),
  neighborhood: text("neighborhood"),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  magnitude: doublePrecision("magnitude"),
  depthKm: doublePrecision("depth_km"),
  severity: text("severity").notNull(), // 'critical' | 'high' | 'moderate' | 'low'
  fatalities: integer("fatalities").notNull().default(0),
  actors: text("actors"),
  source: text("source").notNull(),
  verified: boolean("verified").notNull().default(true),
  faultLineId: text("fault_line_id"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
});

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id"),
  category: text("category").notNull(), // 'earthquake' | 'attack' | 'fault_advisory'
  severity: text("severity").notNull(), // 'critical' | 'high' | 'moderate' | 'low'
  title: text("title").notNull(),
  message: text("message").notNull(),
  provinceCode: integer("province_code").notNull(),
  provinceName: text("province_name").notNull(),
  district: text("district"),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  magnitude: doublePrecision("magnitude"),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  active: boolean("active").notNull().default(true),
});

export const alertSubscriptionsTable = pgTable("alert_subscriptions", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  contact: text("contact").notNull(),
  provinceCode: integer("province_code").notNull(),
  provinceName: text("province_name").notNull(),
  district: text("district"),
  neighborhood: text("neighborhood"),
  minMagnitude: doublePrecision("min_magnitude").notNull().default(3.5),
  includeAttacks: boolean("include_attacks").notNull().default(true),
  includeEarthquakes: boolean("include_earthquakes").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MonitoringEventRow = typeof monitoringEventsTable.$inferSelect;
export type InsertMonitoringEventRow = typeof monitoringEventsTable.$inferInsert;
export type AlertRow = typeof alertsTable.$inferSelect;
export type AlertSubscriptionRow = typeof alertSubscriptionsTable.$inferSelect;
