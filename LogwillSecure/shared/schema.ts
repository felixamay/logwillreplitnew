import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  boolean,
  integer,
  decimal,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  username: varchar("username").unique().notNull(),
  email: varchar("email").unique(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phone: varchar("phone"),
  country: varchar("country").default("US"), // US, GH, GB, CA, EU
  dateOfBirth: varchar("date_of_birth"),
  address: text("address"),
  twoFactorSecret: varchar("two_factor_secret"),
  twoFactorSecretTemp: varchar("two_factor_secret_temp"),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  is2FAEnabled: boolean("is_2fa_enabled").default(false),
  twoFASetAt: timestamp("two_fa_set_at"),

  faceRecognitionEnabled: boolean("face_recognition_enabled").default(false),
  faceRecognitionData: text("face_recognition_data"),
  voicePrintEnabled: boolean("voice_print_enabled").default(false),
  voicePrintData: text("voice_print_data"),
  fingerprintEnabled: boolean("fingerprint_enabled").default(false),
  fingerprintData: text("fingerprint_data"),
  webauthnEnabled: boolean("webauthn_enabled").default(false),
  currentChallenge: text("current_challenge"), // Temporary challenge for WebAuthn
  subscriptionPlan: varchar("subscription_plan"), // basic, professional, premium - null until user subscribes
  subscriptionStatus: varchar("subscription_status"), // active, inactive, past_due, cancelled, trialing
  paymentProcessor: varchar("payment_processor"), // stripe, paypal, paystack
  stripeCustomerId: varchar("stripe_customer_id"),
  paypalCustomerId: varchar("paypal_customer_id"),
  paystackCustomerId: varchar("paystack_customer_id"),
  currentPeriodEnd: timestamp("current_period_end"),
  userRole: varchar("user_role").default("client"), // client, lawyer, admin
  approved: boolean("approved").default(false), // Admin approval required after payment
  approvedBy: varchar("approved_by"), // Admin user ID who approved
  approvedAt: timestamp("approved_at"), // Timestamp of approval
  resetToken: varchar("reset_token"),
  resetTokenExpiry: timestamp("reset_token_expiry"),
  passwordResetTokenHash: varchar("password_reset_token_hash"),
  passwordResetTokenExpiresAt: timestamp("password_reset_token_expires_at"),
  referredBy: varchar("referred_by"), // Username of the person who referred this user
  referralCode: varchar("referral_code").unique(), // Unique referral code for this user (generated from username)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const beneficiaries = pgTable("beneficiaries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  relationship: varchar("relationship").notNull(),
  email: varchar("email"),
  phone: varchar("phone"),
  address: text("address"),
  percentage: integer("percentage").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  address: text("address").notNull(),
  propertyType: varchar("property_type").notNull(), // house, apartment, land, commercial, etc.
  estimatedValue: integer("estimated_value"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const emergencyContacts = pgTable("emergency_contacts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  relationship: varchar("relationship").notNull(),
  phone: varchar("phone").notNull(),
  email: varchar("email"),
  isPrimary: boolean("is_primary").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: varchar("file_name").notNull(),
  originalName: varchar("original_name").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  category: varchar("category").notNull(), // will, insurance, property, financial, legal, etc.
  description: text("description"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const willInstructions = pgTable("will_instructions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  lastUpdated: timestamp("last_updated").defaultNow(),
  isSigned: boolean("is_signed").default(false),
  signatureData: text("signature_data"), // Base64 encoded signature
  signedAt: timestamp("signed_at"),
});

export const powerOfAttorney = pgTable("power_of_attorney", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  // Principal (person granting power)
  principalName: varchar("principal_name").notNull(),
  principalAddress: text("principal_address").notNull(),
  // Agent (person receiving power)
  agentName: varchar("agent_name").notNull(),
  agentAddress: text("agent_address").notNull(),
  agentRelationship: varchar("agent_relationship"),
  // Powers granted
  powersGranted: text("powers_granted").notNull(),
  effectiveDate: timestamp("effective_date").notNull(),
  expirationDate: timestamp("expiration_date"),
  // Signatures
  principalSignature: text("principal_signature"), // Base64 encoded signature
  principalSignedAt: timestamp("principal_signed_at"),
  witness1Name: varchar("witness1_name"),
  witness1Address: text("witness1_address"),
  witness1Signature: text("witness1_signature"), // Base64 encoded signature
  witness1SignedAt: timestamp("witness1_signed_at"),
  witness2Name: varchar("witness2_name"),
  witness2Address: text("witness2_address"),
  witness2Signature: text("witness2_signature"), // Base64 encoded signature
  witness2SignedAt: timestamp("witness2_signed_at"),
  witness3Name: varchar("witness3_name"),
  witness3Address: text("witness3_address"),
  witness3Signature: text("witness3_signature"), // Base64 encoded signature
  witness3SignedAt: timestamp("witness3_signed_at"),
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  type: varchar("type").notNull(), // reminder, alert, info, warning
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const digitalAccounts = pgTable("digital_accounts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  platform: varchar("platform").notNull(), // Google, Apple, Facebook, banking, etc.
  accountType: varchar("account_type").notNull(), // email, social, financial, streaming, etc.
  username: varchar("username"),
  email: varchar("email"),
  accountUrl: varchar("account_url"),
  recoveryMethod: varchar("recovery_method"), // backup email, phone, recovery codes
  recoveryContact: varchar("recovery_contact"),
  hasPasswordManager: boolean("has_password_manager").default(false),
  passwordManagerName: varchar("password_manager_name"),
  notes: text("notes"),
  priority: varchar("priority").default("medium"), // high, medium, low
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lastKnownLocation = pgTable("last_known_location", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  locationName: varchar("location_name").notNull(),
  address: text("address").notNull(),
  locationType: varchar("location_type").notNull(), // home, work, frequent, emergency
  contactPerson: varchar("contact_person"),
  contactPhone: varchar("contact_phone"),
  accessInstructions: text("access_instructions"),
  emergencyInfo: text("emergency_info"),
  lastVisited: timestamp("last_visited"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adminMessages = pgTable("admin_messages", {
  id: serial("id").primaryKey(),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Admin user ID
  recipientId: varchar("recipient_id").notNull().references(() => users.id, { onDelete: "cascade" }), // User receiving the message
  subject: varchar("subject").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Security Questions tables
export const securityQuestions = pgTable("security_questions", {
  id: serial("id").primaryKey(),
  question: text("question").notNull().unique(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userSecurityAnswers = pgTable("user_security_answers", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  questionId: integer("question_id").notNull().references(() => securityQuestions.id, { onDelete: "cascade" }),
  answerHash: varchar("answer_hash").notNull(), // Hashed answer for security
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  beneficiaries: many(beneficiaries),
  properties: many(properties),
  emergencyContacts: many(emergencyContacts),
  documents: many(documents),
  willInstructions: one(willInstructions),
  notifications: many(notifications),
  digitalAccounts: many(digitalAccounts),
  lastKnownLocation: many(lastKnownLocation),
  sentMessages: many(adminMessages, { relationName: "sender" }),
  receivedMessages: many(adminMessages, { relationName: "recipient" }),
}));

export const beneficiariesRelations = relations(beneficiaries, ({ one }) => ({
  user: one(users, { fields: [beneficiaries.userId], references: [users.id] }),
}));

export const propertiesRelations = relations(properties, ({ one }) => ({
  user: one(users, { fields: [properties.userId], references: [users.id] }),
}));

export const emergencyContactsRelations = relations(emergencyContacts, ({ one }) => ({
  user: one(users, { fields: [emergencyContacts.userId], references: [users.id] }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  user: one(users, { fields: [documents.userId], references: [users.id] }),
}));

export const willInstructionsRelations = relations(willInstructions, ({ one }) => ({
  user: one(users, { fields: [willInstructions.userId], references: [users.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const digitalAccountsRelations = relations(digitalAccounts, ({ one }) => ({
  user: one(users, { fields: [digitalAccounts.userId], references: [users.id] }),
}));

export const lastKnownLocationRelations = relations(lastKnownLocation, ({ one }) => ({
  user: one(users, { fields: [lastKnownLocation.userId], references: [users.id] }),
}));

export const adminMessagesRelations = relations(adminMessages, ({ one }) => ({
  sender: one(users, { fields: [adminMessages.senderId], references: [users.id], relationName: "sender" }),
  recipient: one(users, { fields: [adminMessages.recipientId], references: [users.id], relationName: "recipient" }),
}));

// Insert schemas
export const insertBeneficiarySchema = createInsertSchema(beneficiaries).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmergencyContactSchema = createInsertSchema(emergencyContacts).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  userId: true,
  uploadedAt: true,
});

export const insertWillInstructionsSchema = createInsertSchema(willInstructions).omit({
  id: true,
  userId: true,
  lastUpdated: true,
  isSigned: true,
  signatureData: true,
  signedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertDigitalAccountSchema = createInsertSchema(digitalAccounts).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLastKnownLocationSchema = createInsertSchema(lastKnownLocation).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdminMessageSchema = createInsertSchema(adminMessages).omit({
  id: true,
  senderId: true,
  isRead: true,
  readAt: true,
  createdAt: true,
});

export const updateUserProfileSchema = createInsertSchema(users).pick({
  firstName: true,
  lastName: true,
  phone: true,
  dateOfBirth: true,
  address: true,
}).extend({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Authentication schemas
export const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;

// Authentication and Security Tables
export const authSessions = pgTable("auth_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sessionToken: varchar("session_token").notNull().unique(),
  deviceInfo: varchar("device_info"),
  ipAddress: varchar("ip_address"),
  userAgent: varchar("user_agent"),
  isActive: boolean("is_active").default(true),
  lastActivity: timestamp("last_activity").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mfaSettings = pgTable("mfa_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  isTwoFactorEnabled: boolean("is_two_factor_enabled").default(false),
  totpSecret: varchar("totp_secret"),
  backupCodes: varchar("backup_codes").array(),
  smsPhoneNumber: varchar("sms_phone_number"),
  isSmsEnabled: boolean("is_sms_enabled").default(false),

  isFaceRecognitionEnabled: boolean("is_face_recognition_enabled").default(false),
  faceRecognitionData: text("face_recognition_data"),
  isFingerprintEnabled: boolean("is_fingerprint_enabled").default(false),
  fingerprintData: text("fingerprint_data"),
  trustedDevices: varchar("trusted_devices").array().default([]),
  lastMfaUpdate: timestamp("last_mfa_update").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const loginAttempts = pgTable("login_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }),
  email: varchar("email"),
  ipAddress: varchar("ip_address").notNull(),
  userAgent: varchar("user_agent"),
  attemptType: varchar("attempt_type").notNull(), // 'login', 'mfa', 'password_reset'
  success: boolean("success").notNull(),
  failureReason: varchar("failure_reason"),
  deviceFingerprint: varchar("device_fingerprint"),
  location: varchar("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const securityAlerts = pgTable("security_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  alertType: varchar("alert_type").notNull(), // 'suspicious_login', 'new_device', 'mfa_disabled', 'password_change'
  severity: varchar("severity").notNull().default("medium"), // 'low', 'medium', 'high', 'critical'
  title: varchar("title").notNull(),
  description: text("description"),
  metadata: jsonb("metadata"),
  isRead: boolean("is_read").default(false),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const deviceTrust = pgTable("device_trust", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  deviceFingerprint: varchar("device_fingerprint").notNull(),
  deviceName: varchar("device_name"),
  deviceType: varchar("device_type"), // 'desktop', 'mobile', 'tablet'
  browser: varchar("browser"),
  os: varchar("os"),
  isTrusted: boolean("is_trusted").default(false),
  trustLevel: varchar("trust_level").default("none"), // 'none', 'partial', 'full'
  lastSeen: timestamp("last_seen").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const authSessionsRelations = relations(authSessions, ({ one }) => ({
  user: one(users, {
    fields: [authSessions.userId],
    references: [users.id],
  }),
}));

export const mfaSettingsRelations = relations(mfaSettings, ({ one }) => ({
  user: one(users, {
    fields: [mfaSettings.userId],
    references: [users.id],
  }),
}));

export const loginAttemptsRelations = relations(loginAttempts, ({ one }) => ({
  user: one(users, {
    fields: [loginAttempts.userId],
    references: [users.id],
  }),
}));

export const securityAlertsRelations = relations(securityAlerts, ({ one }) => ({
  user: one(users, {
    fields: [securityAlerts.userId],
    references: [users.id],
  }),
}));

export const deviceTrustRelations = relations(deviceTrust, ({ one }) => ({
  user: one(users, {
    fields: [deviceTrust.userId],
    references: [users.id],
  }),
}));

// Types
export type AuthSession = typeof authSessions.$inferSelect;
export type InsertAuthSession = typeof authSessions.$inferInsert;

export type MfaSettings = typeof mfaSettings.$inferSelect;
export type InsertMfaSettings = typeof mfaSettings.$inferInsert;

export type LoginAttempt = typeof loginAttempts.$inferSelect;
export type InsertLoginAttempt = typeof loginAttempts.$inferInsert;

export type SecurityAlert = typeof securityAlerts.$inferSelect;
export type InsertSecurityAlert = typeof securityAlerts.$inferInsert;

export type DeviceTrust = typeof deviceTrust.$inferSelect;
export type InsertDeviceTrust = typeof deviceTrust.$inferInsert;

// Lawyer Portal tables
export const lawyers = pgTable("lawyers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  profileImageUrl: varchar("profile_image_url"),
  barNumber: varchar("bar_number").unique(),
  state: varchar("state").notNull(),
  firm: varchar("firm"),
  specializations: text("specializations").array(),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clientLawyerAssignments = pgTable("client_lawyer_assignments", {
  id: serial("id").primaryKey(),
  clientId: varchar("client_id").notNull().references(() => users.id),
  lawyerId: varchar("lawyer_id").notNull().references(() => lawyers.id),
  status: varchar("status").notNull().default("pending"), // pending, accepted, declined, terminated
  assignedAt: timestamp("assigned_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
  notes: text("notes"),
});

export const documentReviews = pgTable("document_reviews", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => documents.id),
  lawyerId: varchar("lawyer_id").notNull().references(() => lawyers.id),
  status: varchar("status").notNull().default("pending"), // pending, reviewed, approved, needs_revision
  comments: text("comments"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lawyerClientMessages = pgTable("lawyer_client_messages", {
  id: serial("id").primaryKey(),
  senderId: varchar("sender_id").notNull(),
  receiverId: varchar("receiver_id").notNull(),
  senderType: varchar("sender_type").notNull(), // client, lawyer
  subject: varchar("subject").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  sentAt: timestamp("sent_at").defaultNow(),
});

// Financial Integration Tables

// Bank Accounts table
export const bankAccounts = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  institutionName: varchar("institution_name").notNull(),
  accountType: varchar("account_type").notNull(), // 'checking', 'savings', 'credit', 'investment'
  accountNumber: varchar("account_number"), // masked for security
  routingNumber: varchar("routing_number"),
  balance: decimal("balance", { precision: 15, scale: 2 }),
  currency: varchar("currency").default("USD"),
  isActive: boolean("is_active").default(true),
  lastSynced: timestamp("last_synced"),
  plaidAccountId: varchar("plaid_account_id"), // for Plaid integration
  institutionId: varchar("institution_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cryptocurrency Wallets table
export const cryptoWallets = pgTable("crypto_wallets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  walletName: varchar("wallet_name").notNull(),
  walletType: varchar("wallet_type").notNull(), // 'hot', 'cold', 'exchange'
  walletAddress: varchar("wallet_address"),
  blockchain: varchar("blockchain").notNull(), // 'bitcoin', 'ethereum', 'polygon', etc.
  balance: decimal("balance", { precision: 30, scale: 18 }),
  balanceUsd: decimal("balance_usd", { precision: 15, scale: 2 }),
  isActive: boolean("is_active").default(true),
  lastSynced: timestamp("last_synced"),
  privateKeyEncrypted: text("private_key_encrypted"), // encrypted storage
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ETH Purchases (Blockchain Wallet) table
export const ethPurchases = pgTable("eth_purchases", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  amountUsd: decimal("amount_usd", { precision: 15, scale: 2 }).notNull(),
  amountEth: decimal("amount_eth", { precision: 30, scale: 18 }).notNull(),
  ethPriceUsd: decimal("eth_price_usd", { precision: 15, scale: 2 }).notNull(),
  walletAddress: varchar("wallet_address"),
  note: text("note"),
  willAssigned: boolean("will_assigned").default(false),
  status: varchar("status").default("completed"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Investment Holdings table
export const investmentHoldings = pgTable("investment_holdings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  accountId: integer("account_id").references(() => bankAccounts.id),
  symbol: varchar("symbol").notNull(), // stock ticker or security symbol
  securityName: varchar("security_name").notNull(),
  securityType: varchar("security_type").notNull(), // 'stock', 'bond', 'etf', 'mutual_fund', 'option'
  quantity: decimal("quantity", { precision: 15, scale: 6 }),
  currentPrice: decimal("current_price", { precision: 15, scale: 4 }),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }),
  costBasis: decimal("cost_basis", { precision: 15, scale: 2 }),
  gainLoss: decimal("gain_loss", { precision: 15, scale: 2 }),
  gainLossPercent: decimal("gain_loss_percent", { precision: 5, scale: 2 }),
  currency: varchar("currency").default("USD"),
  lastPriceUpdate: timestamp("last_price_update"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tax Planning Scenarios table
export const taxPlanningScenarios = pgTable("tax_planning_scenarios", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  scenarioName: varchar("scenario_name").notNull(),
  estateValue: decimal("estate_value", { precision: 15, scale: 2 }),
  federalExemption: decimal("federal_exemption", { precision: 15, scale: 2 }),
  stateExemption: decimal("state_exemption", { precision: 15, scale: 2 }),
  federalTaxRate: decimal("federal_tax_rate", { precision: 5, scale: 4 }),
  stateTaxRate: decimal("state_tax_rate", { precision: 5, scale: 4 }),
  estimatedFederalTax: decimal("estimated_federal_tax", { precision: 15, scale: 2 }),
  estimatedStateTax: decimal("estimated_state_tax", { precision: 15, scale: 2 }),
  totalEstimatedTax: decimal("total_estimated_tax", { precision: 15, scale: 2 }),
  taxYear: integer("tax_year").notNull(),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Asset Valuations table for tracking historical values
export const assetValuations = pgTable("asset_valuations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  assetType: varchar("asset_type").notNull(), // 'bank_account', 'crypto_wallet', 'investment', 'property'
  assetId: integer("asset_id").notNull(), // references the specific asset table
  value: decimal("value", { precision: 15, scale: 2 }),
  currency: varchar("currency").default("USD"),
  valuationDate: timestamp("valuation_date").defaultNow(),
  source: varchar("source"), // 'api', 'manual', 'appraisal'
  notes: text("notes"),
});

// Voice authentication table
// WebAuthn Credentials table for FIDO2/Passkey authentication
export const webauthnCredentials = pgTable("webauthn_credentials", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  credentialId: text("credential_id").notNull().unique(),
  credentialPublicKey: text("credential_public_key").notNull(),
  counter: integer("counter").notNull().default(0),
  deviceType: varchar("device_type"), // "platform" or "cross-platform"
  backupEligible: boolean("backup_eligible").default(false),
  backupState: boolean("backup_state").default(false),
  transports: text("transports"), // JSON array of supported transports
  aaguid: text("aaguid"),
  credentialName: varchar("credential_name"), // User-friendly name
  createdAt: timestamp("created_at").defaultNow(),
  lastUsed: timestamp("last_used"),
});

// Face recognition authentication table
export const faceAuthentications = pgTable("face_authentications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  attempt: integer("attempt").notNull(),
  faceData: text("face_data"),
  confidence: varchar("confidence"),
  isSuccessful: boolean("is_successful").default(false),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  attemptedAt: timestamp("attempted_at").defaultNow(),
});

export const fingerprintAuthentications = pgTable("fingerprint_authentications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  attempt: integer("attempt").notNull(),
  fingerprintData: text("fingerprint_data"),
  confidence: varchar("confidence"),
  isSuccessful: boolean("is_successful").default(false),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  attemptedAt: timestamp("attempted_at").defaultNow(),
});

export type FaceAuthentication = typeof faceAuthentications.$inferSelect;
export type FingerprintAuthentication = typeof fingerprintAuthentications.$inferSelect;

// WebAuthn Authentication Attempts
export const webauthnAttempts = pgTable("webauthn_attempts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  credentialId: text("credential_id"),
  attemptType: varchar("attempt_type").notNull(), // 'registration' or 'authentication'
  isSuccessful: boolean("is_successful").default(false),
  failureReason: varchar("failure_reason"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  attemptedAt: timestamp("attempted_at").defaultNow(),
});

// Fingerprint authentication table


// Secure Document Sharing table
export const documentShares = pgTable("document_shares", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  shareWithEmail: varchar("share_with_email").notNull(),
  shareWithName: varchar("share_with_name"),
  accessLevel: varchar("access_level").notNull().default("read"), // 'read', 'comment', 'edit'
  shareType: varchar("share_type").notNull(), // 'lawyer', 'family', 'executor', 'other'
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  accessKey: varchar("access_key").notNull(), // Unique access token
  lastAccessed: timestamp("last_accessed"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Video Will Recording table
export const videoWills = pgTable("video_wills", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  videoUrl: varchar("video_url").notNull(), // Path to stored video file
  thumbnailUrl: varchar("thumbnail_url"),
  duration: integer("duration"), // Duration in seconds
  isTestimonial: boolean("is_testimonial").default(false),
  isExplanatory: boolean("is_explanatory").default(false),
  isActive: boolean("is_active").default(true),
  recordedAt: timestamp("recorded_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Conditional Bequests (If-Then scenarios)
export const conditionalBequests = pgTable("conditional_bequests", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  beneficiaryId: integer("beneficiary_id").references(() => beneficiaries.id, { onDelete: "cascade" }),
  assetDescription: text("asset_description").notNull(),
  condition: text("condition").notNull(), // The "if" condition
  primaryAction: text("primary_action").notNull(), // The "then" action
  fallbackAction: text("fallback_action"), // The "else" action
  priority: integer("priority").default(1),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Trust Management table
export const trusts = pgTable("trusts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  trustName: varchar("trust_name").notNull(),
  trustType: varchar("trust_type").notNull(), // 'revocable', 'irrevocable', 'living', 'testamentary', 'charitable'
  purpose: text("purpose"),
  grantor: varchar("grantor"),
  trustee: varchar("trustee"),
  beneficiaries: text("beneficiaries").array(), // Array of beneficiary names
  assets: text("assets"), // Description of trust assets
  terms: text("terms"), // Trust terms and conditions
  establishedDate: timestamp("established_date"),
  terminationDate: timestamp("termination_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Legacy Messages (Time-delayed messages)
export const legacyMessages = pgTable("legacy_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientName: varchar("recipient_name").notNull(),
  recipientEmail: varchar("recipient_email").notNull(),
  subject: varchar("subject").notNull(),
  message: text("message").notNull(),
  deliveryTrigger: varchar("delivery_trigger").notNull(), // 'death', 'birthday', 'anniversary', 'specific_date'
  triggerDate: timestamp("trigger_date"),
  isDelivered: boolean("is_delivered").default(false),
  deliveredAt: timestamp("delivered_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Organ Donation Registry
export const organDonation = pgTable("organ_donation", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  isOrganDonor: boolean("is_organ_donor").default(false),
  donorRegistryId: varchar("donor_registry_id"),
  organsTodonate: text("organs_to_donate").array(), // Array of organ types
  medicalConditions: text("medical_conditions"),
  emergencyContact: varchar("emergency_contact"),
  hospitalPreference: varchar("hospital_preference"),
  additionalWishes: text("additional_wishes"),
  registeredAt: timestamp("registered_at"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Funeral Planning table
export const funeralPlanning = pgTable("funeral_planning", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  preferredFuneralHome: varchar("preferred_funeral_home"),
  serviceType: varchar("service_type"), // 'burial', 'cremation', 'green_burial', 'donation'
  serviceLocation: varchar("service_location"),
  ceremonyType: varchar("ceremony_type"), // 'religious', 'secular', 'memorial_service', 'celebration_of_life'
  burialLocation: varchar("burial_location"),
  specialRequests: text("special_requests"),
  music: text("music"),
  readings: text("readings"),
  flowers: text("flowers"),
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  prepaidPlan: boolean("prepaid_plan").default(false),
  prepaidAmount: decimal("prepaid_amount", { precision: 10, scale: 2 }),
  insurancePolicy: varchar("insurance_policy"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Medical Information Vault
export const medicalInformation = pgTable("medical_information", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bloodType: varchar("blood_type"),
  allergies: text("allergies").array(),
  currentMedications: text("current_medications").array(),
  chronicConditions: text("chronic_conditions").array(),
  previousSurgeries: text("previous_surgeries").array(),
  familyMedicalHistory: text("family_medical_history"),
  primaryPhysician: varchar("primary_physician"),
  pharmacyInfo: varchar("pharmacy_info"),
  insuranceProvider: varchar("insurance_provider"),
  policyNumber: varchar("policy_number"),
  emergencyMedicalContacts: text("emergency_medical_contacts").array(),
  medicalDirectives: text("medical_directives"),
  dnrStatus: boolean("dnr_status").default(false),
  organDonorStatus: boolean("organ_donor_status").default(false),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Digital Notarization records
export const digitalNotarizations = pgTable("digital_notarizations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  documentId: integer("document_id").references(() => documents.id),
  notaryService: varchar("notary_service"), // 'docusign', 'notarize', 'notaryCam', etc.
  notaryId: varchar("notary_id"),
  notaryName: varchar("notary_name"),
  notaryLicense: varchar("notary_license"),
  notaryState: varchar("notary_state"),
  witnessNames: text("witness_names").array(),
  sessionId: varchar("session_id"),
  certificateUrl: varchar("certificate_url"),
  notarizedAt: timestamp("notarized_at"),
  expiresAt: timestamp("expires_at"),
  status: varchar("status").default("pending"), // 'pending', 'completed', 'failed', 'expired'
  createdAt: timestamp("created_at").defaultNow(),
});

// Subscription Management Tables
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  planName: varchar("plan_name").notNull(), // basic, professional, premium
  planPrice: decimal("plan_price", { precision: 10, scale: 2 }).notNull(),
  paymentProcessor: varchar("payment_processor").notNull(), // stripe, paypal, paystack
  subscriptionId: varchar("subscription_id").notNull(), // External subscription ID
  customerId: varchar("customer_id").notNull(), // External customer ID
  status: varchar("status").notNull(), // active, cancelled, past_due, trialing
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  cancelledAt: timestamp("cancelled_at"),
  trialStart: timestamp("trial_start"),
  trialEnd: timestamp("trial_end"),
  metadata: jsonb("metadata"), // Store additional processor-specific data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usageTracking = pgTable("usage_tracking", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  month: varchar("month").notNull(), // YYYY-MM format
  willsCreated: integer("wills_created").default(0),
  beneficiariesAdded: integer("beneficiaries_added").default(0),
  propertiesAdded: integer("properties_added").default(0),
  editsCount: integer("edits_count").default(0),
  documentsUploaded: integer("documents_uploaded").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const paymentMethods = pgTable("payment_methods", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  paymentProcessor: varchar("payment_processor").notNull(), // stripe, paypal, paystack
  paymentMethodId: varchar("payment_method_id").notNull(), // External payment method ID
  type: varchar("type").notNull(), // card, paypal, bank_account
  last4: varchar("last4"), // Last 4 digits of card
  brand: varchar("brand"), // visa, mastercard, etc
  expiryMonth: integer("expiry_month"),
  expiryYear: integer("expiry_year"),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const subscriptionLimits = pgTable("subscription_limits", {
  id: serial("id").primaryKey(),
  planName: varchar("plan_name").notNull().unique(), // basic, professional, premium
  planPrice: decimal("plan_price", { precision: 10, scale: 2 }).notNull(),
  maxWills: integer("max_wills"),
  maxBeneficiaries: integer("max_beneficiaries"),
  maxProperties: integer("max_properties"),
  maxEditsPerMonth: integer("max_edits_per_month"),
  maxDocuments: integer("max_documents"),
  features: text("features").array(), // Array of feature names
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Referral System tables
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: varchar("referrer_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Person who referred
  referredId: varchar("referred_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Person who was referred
  referralCode: varchar("referral_code").notNull(), // The code/username used for referral
  status: varchar("status").notNull().default("active"), // active, inactive, completed
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"), // Total commission earned from this referral
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const commissions = pgTable("commissions", {
  id: serial("id").primaryKey(),
  referralId: integer("referral_id").notNull().references(() => referrals.id, { onDelete: "cascade" }),
  referrerId: varchar("referrer_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Person earning commission
  referredId: varchar("referred_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Person who made payment
  subscriptionId: varchar("subscription_id").notNull(), // Stripe subscription ID
  paymentAmount: decimal("payment_amount", { precision: 10, scale: 2 }).notNull(), // Full subscription payment amount
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).notNull(), // 3% of payment
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).notNull().default("3.00"), // 3%
  status: varchar("status").notNull().default("pending"), // pending, paid, failed
  paymentDate: timestamp("payment_date").notNull(), // When the subscriber paid
  paidAt: timestamp("paid_at"), // When commission was paid to referrer
  createdAt: timestamp("created_at").defaultNow(),
});

export const payouts = pgTable("payouts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), // User requesting payout
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // Amount to be paid out
  status: varchar("status").notNull().default("pending"), // pending, processing, completed, failed, rejected
  paymentMethod: varchar("payment_method").notNull(), // bank_transfer, paypal
  
  // Bank account details (for bank_transfer)
  bankAccountHolderName: varchar("bank_account_holder_name"),
  bankAccountNumber: varchar("bank_account_number"),
  bankRoutingNumber: varchar("bank_routing_number"), // For US banks (ABA routing number)
  bankName: varchar("bank_name"),
  
  // PayPal details
  paypalEmail: varchar("paypal_email"),
  
  // Admin processing
  processedBy: varchar("processed_by"), // Admin who processed the payout
  processedAt: timestamp("processed_at"),
  failureReason: text("failure_reason"),
  transactionId: varchar("transaction_id"), // External transaction ID from payment processor
  adminNotes: text("admin_notes"), // Admin notes about the payout
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Financial schemas
export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCryptoWalletSchema = createInsertSchema(cryptoWallets).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInvestmentHoldingSchema = createInsertSchema(investmentHoldings).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTaxPlanningScenarioSchema = createInsertSchema(taxPlanningScenarios).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAssetValuationSchema = createInsertSchema(assetValuations).omit({
  id: true,
  userId: true,
});



export const insertWebauthnCredentialSchema = createInsertSchema(webauthnCredentials).omit({
  id: true,
  userId: true,
  createdAt: true,
  lastUsed: true,
});

export const insertWebauthnAttemptSchema = createInsertSchema(webauthnAttempts).omit({
  id: true,
  userId: true,
  attemptedAt: true,
});

// Advanced Features schemas
export const insertDocumentShareSchema = createInsertSchema(documentShares).omit({
  id: true,
  userId: true,
  createdAt: true,
  lastAccessed: true,
});

export const insertVideoWillSchema = createInsertSchema(videoWills).omit({
  id: true,
  userId: true,
  recordedAt: true,
  createdAt: true,
});

export const insertConditionalBequestSchema = createInsertSchema(conditionalBequests).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTrustSchema = createInsertSchema(trusts).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLegacyMessageSchema = createInsertSchema(legacyMessages).omit({
  id: true,
  userId: true,
  createdAt: true,
  isDelivered: true,
  deliveredAt: true,
});

export const insertOrganDonationSchema = createInsertSchema(organDonation).omit({
  id: true,
  userId: true,
  lastUpdated: true,
});

export const insertFuneralPlanningSchema = createInsertSchema(funeralPlanning).omit({
  id: true,
  userId: true,
  lastUpdated: true,
});

export const insertMedicalInformationSchema = createInsertSchema(medicalInformation).omit({
  id: true,
  userId: true,
  lastUpdated: true,
});

export const insertDigitalNotarizationSchema = createInsertSchema(digitalNotarizations).omit({
  id: true,
  userId: true,
  createdAt: true,
});

// Financial Relations
export const bankAccountsRelations = relations(bankAccounts, ({ one, many }) => ({
  user: one(users, {
    fields: [bankAccounts.userId],
    references: [users.id],
  }),
  investments: many(investmentHoldings),
  valuations: many(assetValuations),
}));

export const cryptoWalletsRelations = relations(cryptoWallets, ({ one, many }) => ({
  user: one(users, {
    fields: [cryptoWallets.userId],
    references: [users.id],
  }),
  valuations: many(assetValuations),
}));

export const investmentHoldingsRelations = relations(investmentHoldings, ({ one }) => ({
  user: one(users, {
    fields: [investmentHoldings.userId],
    references: [users.id],
  }),
  account: one(bankAccounts, {
    fields: [investmentHoldings.accountId],
    references: [bankAccounts.id],
  }),
}));

export const taxPlanningScenariosRelations = relations(taxPlanningScenarios, ({ one }) => ({
  user: one(users, {
    fields: [taxPlanningScenarios.userId],
    references: [users.id],
  }),
}));

export const assetValuationsRelations = relations(assetValuations, ({ one }) => ({
  user: one(users, {
    fields: [assetValuations.userId],
    references: [users.id],
  }),
}));



// Relations
export const lawyersRelations = relations(lawyers, ({ many }) => ({
  assignments: many(clientLawyerAssignments),
  reviews: many(documentReviews),
  sentMessages: many(lawyerClientMessages, { 
    relationName: "SentMessages" 
  }),
  receivedMessages: many(lawyerClientMessages, { 
    relationName: "ReceivedMessages" 
  }),
}));

export const clientLawyerAssignmentsRelations = relations(clientLawyerAssignments, ({ one }) => ({
  client: one(users, {
    fields: [clientLawyerAssignments.clientId],
    references: [users.id],
  }),
  lawyer: one(lawyers, {
    fields: [clientLawyerAssignments.lawyerId],
    references: [lawyers.id],
  }),
}));

export const documentReviewsRelations = relations(documentReviews, ({ one }) => ({
  document: one(documents, {
    fields: [documentReviews.documentId],
    references: [documents.id],
  }),
  lawyer: one(lawyers, {
    fields: [documentReviews.lawyerId],
    references: [lawyers.id],
  }),
}));

// Types
export type Lawyer = typeof lawyers.$inferSelect;
export type InsertLawyer = typeof lawyers.$inferInsert;
export type ClientLawyerAssignment = typeof clientLawyerAssignments.$inferSelect;
export type InsertClientLawyerAssignment = typeof clientLawyerAssignments.$inferInsert;

// Extended assignment type with client data for lawyer portal
export type ClientLawyerAssignmentWithClient = ClientLawyerAssignment & {
  client: {
    id: string;
    username: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
};
export type DocumentReview = typeof documentReviews.$inferSelect;
export type InsertDocumentReview = typeof documentReviews.$inferInsert;
export type LawyerClientMessage = typeof lawyerClientMessages.$inferSelect;
export type InsertLawyerClientMessage = typeof lawyerClientMessages.$inferInsert;
export type Beneficiary = typeof beneficiaries.$inferSelect;
export type InsertBeneficiary = z.infer<typeof insertBeneficiarySchema>;
export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertEmergencyContact = z.infer<typeof insertEmergencyContactSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type WillInstructions = typeof willInstructions.$inferSelect;
export type InsertWillInstructions = z.infer<typeof insertWillInstructionsSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;
export type DigitalAccount = typeof digitalAccounts.$inferSelect;
export type InsertDigitalAccount = z.infer<typeof insertDigitalAccountSchema>;
export type LastKnownLocation = typeof lastKnownLocation.$inferSelect;
export type InsertLastKnownLocation = z.infer<typeof insertLastKnownLocationSchema>;
export type AdminMessage = typeof adminMessages.$inferSelect;
export type InsertAdminMessage = z.infer<typeof insertAdminMessageSchema>;

// Financial types
export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;
export type CryptoWallet = typeof cryptoWallets.$inferSelect;
export type InsertCryptoWallet = z.infer<typeof insertCryptoWalletSchema>;
export type InvestmentHolding = typeof investmentHoldings.$inferSelect;
export type InsertInvestmentHolding = z.infer<typeof insertInvestmentHoldingSchema>;
export type TaxPlanningScenario = typeof taxPlanningScenarios.$inferSelect;
export type InsertTaxPlanningScenario = z.infer<typeof insertTaxPlanningScenarioSchema>;
export type AssetValuation = typeof assetValuations.$inferSelect;
export type InsertAssetValuation = z.infer<typeof insertAssetValuationSchema>;
export type WebauthnCredential = typeof webauthnCredentials.$inferSelect;
export type InsertWebauthnCredential = typeof webauthnCredentials.$inferInsert;
export type WebauthnAttempt = typeof webauthnAttempts.$inferSelect;
export type InsertWebauthnAttempt = typeof webauthnAttempts.$inferInsert;

// Advanced Features types
export type DocumentShare = typeof documentShares.$inferSelect;
export type InsertDocumentShare = z.infer<typeof insertDocumentShareSchema>;
export type VideoWill = typeof videoWills.$inferSelect;
export type InsertVideoWill = z.infer<typeof insertVideoWillSchema>;
export type ConditionalBequest = typeof conditionalBequests.$inferSelect;
export type InsertConditionalBequest = z.infer<typeof insertConditionalBequestSchema>;
export type Trust = typeof trusts.$inferSelect;
export type InsertTrust = z.infer<typeof insertTrustSchema>;
export type LegacyMessage = typeof legacyMessages.$inferSelect;
export type InsertLegacyMessage = z.infer<typeof insertLegacyMessageSchema>;
export type OrganDonation = typeof organDonation.$inferSelect;
export type InsertOrganDonation = z.infer<typeof insertOrganDonationSchema>;
export type FuneralPlanning = typeof funeralPlanning.$inferSelect;
export type InsertFuneralPlanning = z.infer<typeof insertFuneralPlanningSchema>;
export type MedicalInformation = typeof medicalInformation.$inferSelect;
export type InsertMedicalInformation = z.infer<typeof insertMedicalInformationSchema>;
export type DigitalNotarization = typeof digitalNotarizations.$inferSelect;
export type InsertDigitalNotarization = z.infer<typeof insertDigitalNotarizationSchema>;

// Subscription types and schemas
export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUsageTrackingSchema = createInsertSchema(usageTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentMethodSchema = createInsertSchema(paymentMethods).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubscriptionLimitSchema = createInsertSchema(subscriptionLimits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type UsageTracking = typeof usageTracking.$inferSelect;
export type InsertUsageTracking = z.infer<typeof insertUsageTrackingSchema>;
export type PaymentMethod = typeof paymentMethods.$inferSelect;
export type InsertPaymentMethod = z.infer<typeof insertPaymentMethodSchema>;
export type SubscriptionLimit = typeof subscriptionLimits.$inferSelect;
export type InsertSubscriptionLimit = z.infer<typeof insertSubscriptionLimitSchema>;

// Referral system schemas
export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommissionSchema = createInsertSchema(commissions).omit({
  id: true,
  createdAt: true,
});

export const insertPayoutSchema = createInsertSchema(payouts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  amount: z.string().refine((val) => parseFloat(val) >= 25, {
    message: "Minimum payout amount is $25",
  }),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Commission = typeof commissions.$inferSelect;
export type InsertCommission = z.infer<typeof insertCommissionSchema>;
export type Payout = typeof payouts.$inferSelect;
export type InsertPayout = z.infer<typeof insertPayoutSchema>;

// Security Questions schemas
export const insertSecurityQuestionSchema = createInsertSchema(securityQuestions).omit({
  id: true,
  createdAt: true,
});

export const insertUserSecurityAnswerSchema = createInsertSchema(userSecurityAnswers).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type SecurityQuestion = typeof securityQuestions.$inferSelect;
export type InsertSecurityQuestion = z.infer<typeof insertSecurityQuestionSchema>;
export type UserSecurityAnswer = typeof userSecurityAnswers.$inferSelect;
export type InsertUserSecurityAnswer = z.infer<typeof insertUserSecurityAnswerSchema>;

// Power of Attorney schemas
export const insertPowerOfAttorneySchema = createInsertSchema(powerOfAttorney).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  isCompleted: true,
  principalSignedAt: true,
  witness1SignedAt: true,
  witness2SignedAt: true,
  witness3SignedAt: true,
});

export type PowerOfAttorney = typeof powerOfAttorney.$inferSelect;
export type InsertPowerOfAttorney = z.infer<typeof insertPowerOfAttorneySchema>;

// ETH Purchase schemas
export const insertEthPurchaseSchema = createInsertSchema(ethPurchases).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});
export type EthPurchase = typeof ethPurchases.$inferSelect;
export type InsertEthPurchase = z.infer<typeof insertEthPurchaseSchema>;
