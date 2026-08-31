CREATE TABLE "asset_valuations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"asset_type" varchar NOT NULL,
	"asset_id" integer NOT NULL,
	"value" numeric(15, 2),
	"currency" varchar DEFAULT 'USD',
	"valuation_date" timestamp DEFAULT now(),
	"source" varchar,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "auth_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"session_token" varchar NOT NULL,
	"device_info" varchar,
	"ip_address" varchar,
	"user_agent" varchar,
	"is_active" boolean DEFAULT true,
	"last_activity" timestamp DEFAULT now(),
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "auth_sessions_session_token_unique" UNIQUE("session_token")
);
--> statement-breakpoint
CREATE TABLE "bank_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"institution_name" varchar NOT NULL,
	"account_type" varchar NOT NULL,
	"account_number" varchar,
	"routing_number" varchar,
	"balance" numeric(15, 2),
	"currency" varchar DEFAULT 'USD',
	"is_active" boolean DEFAULT true,
	"last_synced" timestamp,
	"plaid_account_id" varchar,
	"institution_id" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "beneficiaries" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"relationship" varchar NOT NULL,
	"email" varchar,
	"phone" varchar,
	"address" text,
	"percentage" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "client_lawyer_assignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" varchar NOT NULL,
	"lawyer_id" varchar NOT NULL,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"assigned_at" timestamp DEFAULT now(),
	"accepted_at" timestamp,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "conditional_bequests" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"beneficiary_id" integer,
	"asset_description" text NOT NULL,
	"condition" text NOT NULL,
	"primary_action" text NOT NULL,
	"fallback_action" text,
	"priority" integer DEFAULT 1,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "crypto_wallets" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"wallet_name" varchar NOT NULL,
	"wallet_type" varchar NOT NULL,
	"wallet_address" varchar,
	"blockchain" varchar NOT NULL,
	"balance" numeric(30, 18),
	"balance_usd" numeric(15, 2),
	"is_active" boolean DEFAULT true,
	"last_synced" timestamp,
	"private_key_encrypted" text,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "device_trust" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"device_fingerprint" varchar NOT NULL,
	"device_name" varchar,
	"device_type" varchar,
	"browser" varchar,
	"os" varchar,
	"is_trusted" boolean DEFAULT false,
	"trust_level" varchar DEFAULT 'none',
	"last_seen" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "digital_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"platform" varchar NOT NULL,
	"account_type" varchar NOT NULL,
	"username" varchar,
	"email" varchar,
	"account_url" varchar,
	"recovery_method" varchar,
	"recovery_contact" varchar,
	"has_password_manager" boolean DEFAULT false,
	"password_manager_name" varchar,
	"notes" text,
	"priority" varchar DEFAULT 'medium',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "digital_notarizations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"document_id" integer,
	"notary_service" varchar,
	"notary_id" varchar,
	"notary_name" varchar,
	"notary_license" varchar,
	"notary_state" varchar,
	"witness_names" text[],
	"session_id" varchar,
	"certificate_url" varchar,
	"notarized_at" timestamp,
	"expires_at" timestamp,
	"status" varchar DEFAULT 'pending',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "document_reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" integer NOT NULL,
	"lawyer_id" varchar NOT NULL,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"comments" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "document_shares" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" integer NOT NULL,
	"user_id" varchar NOT NULL,
	"share_with_email" varchar NOT NULL,
	"share_with_name" varchar,
	"access_level" varchar DEFAULT 'read' NOT NULL,
	"share_type" varchar NOT NULL,
	"expires_at" timestamp,
	"is_active" boolean DEFAULT true,
	"access_key" varchar NOT NULL,
	"last_accessed" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"file_name" varchar NOT NULL,
	"original_name" varchar NOT NULL,
	"file_type" varchar NOT NULL,
	"file_size" integer NOT NULL,
	"category" varchar NOT NULL,
	"description" text,
	"uploaded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "emergency_contacts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"relationship" varchar NOT NULL,
	"phone" varchar NOT NULL,
	"email" varchar,
	"is_primary" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "funeral_planning" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"preferred_funeral_home" varchar,
	"service_type" varchar,
	"service_location" varchar,
	"ceremony_type" varchar,
	"burial_location" varchar,
	"special_requests" text,
	"music" text,
	"readings" text,
	"flowers" text,
	"estimated_cost" numeric(10, 2),
	"prepaid_plan" boolean DEFAULT false,
	"prepaid_amount" numeric(10, 2),
	"insurance_policy" varchar,
	"last_updated" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "investment_holdings" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"account_id" integer,
	"symbol" varchar NOT NULL,
	"security_name" varchar NOT NULL,
	"security_type" varchar NOT NULL,
	"quantity" numeric(15, 6),
	"current_price" numeric(15, 4),
	"total_value" numeric(15, 2),
	"cost_basis" numeric(15, 2),
	"gain_loss" numeric(15, 2),
	"gain_loss_percent" numeric(5, 2),
	"currency" varchar DEFAULT 'USD',
	"last_price_update" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "last_known_location" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"location_name" varchar NOT NULL,
	"address" text NOT NULL,
	"location_type" varchar NOT NULL,
	"contact_person" varchar,
	"contact_phone" varchar,
	"access_instructions" text,
	"emergency_info" text,
	"last_visited" timestamp,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lawyer_client_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"sender_id" varchar NOT NULL,
	"receiver_id" varchar NOT NULL,
	"sender_type" varchar NOT NULL,
	"subject" varchar NOT NULL,
	"message" text NOT NULL,
	"is_read" boolean DEFAULT false,
	"sent_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lawyers" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar NOT NULL,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"profile_image_url" varchar,
	"bar_number" varchar NOT NULL,
	"state" varchar NOT NULL,
	"firm" varchar,
	"specializations" text[],
	"is_verified" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "lawyers_email_unique" UNIQUE("email"),
	CONSTRAINT "lawyers_bar_number_unique" UNIQUE("bar_number")
);
--> statement-breakpoint
CREATE TABLE "legacy_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"recipient_name" varchar NOT NULL,
	"recipient_email" varchar NOT NULL,
	"subject" varchar NOT NULL,
	"message" text NOT NULL,
	"delivery_trigger" varchar NOT NULL,
	"trigger_date" timestamp,
	"is_delivered" boolean DEFAULT false,
	"delivered_at" timestamp,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "login_attempts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"email" varchar,
	"ip_address" varchar NOT NULL,
	"user_agent" varchar,
	"attempt_type" varchar NOT NULL,
	"success" boolean NOT NULL,
	"failure_reason" varchar,
	"device_fingerprint" varchar,
	"location" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "medical_information" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"blood_type" varchar,
	"allergies" text[],
	"current_medications" text[],
	"chronic_conditions" text[],
	"previous_surgeries" text[],
	"family_medical_history" text,
	"primary_physician" varchar,
	"pharmacy_info" varchar,
	"insurance_provider" varchar,
	"policy_number" varchar,
	"emergency_medical_contacts" text[],
	"medical_directives" text,
	"dnr_status" boolean DEFAULT false,
	"organ_donor_status" boolean DEFAULT false,
	"last_updated" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "mfa_settings" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"is_two_factor_enabled" boolean DEFAULT false,
	"totp_secret" varchar,
	"backup_codes" varchar[],
	"sms_phone_number" varchar,
	"is_sms_enabled" boolean DEFAULT false,
	"is_face_recognition_enabled" boolean DEFAULT false,
	"face_recognition_data" text,
	"is_fingerprint_enabled" boolean DEFAULT false,
	"fingerprint_data" text,
	"trusted_devices" varchar[] DEFAULT '{}',
	"last_mfa_update" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "mfa_settings_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"message" text NOT NULL,
	"type" varchar NOT NULL,
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "organ_donation" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"is_organ_donor" boolean DEFAULT false,
	"donor_registry_id" varchar,
	"organs_to_donate" text[],
	"medical_conditions" text,
	"emergency_contact" varchar,
	"hospital_preference" varchar,
	"additional_wishes" text,
	"registered_at" timestamp,
	"last_updated" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "properties" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"name" varchar NOT NULL,
	"address" text NOT NULL,
	"property_type" varchar NOT NULL,
	"estimated_value" integer,
	"description" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "security_alerts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"alert_type" varchar NOT NULL,
	"severity" varchar DEFAULT 'medium' NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"metadata" jsonb,
	"is_read" boolean DEFAULT false,
	"is_resolved" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tax_planning_scenarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"scenario_name" varchar NOT NULL,
	"estate_value" numeric(15, 2),
	"federal_exemption" numeric(15, 2),
	"state_exemption" numeric(15, 2),
	"federal_tax_rate" numeric(5, 4),
	"state_tax_rate" numeric(5, 4),
	"estimated_federal_tax" numeric(15, 2),
	"estimated_state_tax" numeric(15, 2),
	"total_estimated_tax" numeric(15, 2),
	"tax_year" integer NOT NULL,
	"notes" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "trusts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"trust_name" varchar NOT NULL,
	"trust_type" varchar NOT NULL,
	"purpose" text,
	"grantor" varchar,
	"trustee" varchar,
	"beneficiaries" text[],
	"assets" text,
	"terms" text,
	"established_date" timestamp,
	"termination_date" timestamp,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY NOT NULL,
	"username" varchar NOT NULL,
	"email" varchar,
	"password" varchar NOT NULL,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"phone" varchar,
	"date_of_birth" varchar,
	"address" text,
	"two_factor_secret" varchar,
	"two_factor_secret_temp" varchar,
	"two_factor_enabled" boolean DEFAULT false,
	"is_2fa_enabled" boolean DEFAULT false,
	"two_fa_set_at" timestamp,
	"face_recognition_enabled" boolean DEFAULT false,
	"face_recognition_data" text,
	"webauthn_enabled" boolean DEFAULT false,
	"current_challenge" text,
	"subscription_plan" varchar DEFAULT 'free',
	"reset_token" varchar,
	"reset_token_expiry" timestamp,
	"password_reset_token_hash" varchar,
	"password_reset_token_expires_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "video_wills" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"video_url" varchar NOT NULL,
	"thumbnail_url" varchar,
	"duration" integer,
	"is_testimonial" boolean DEFAULT false,
	"is_explanatory" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"recorded_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "webauthn_attempts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"credential_id" text,
	"attempt_type" varchar NOT NULL,
	"is_successful" boolean DEFAULT false,
	"failure_reason" varchar,
	"ip_address" varchar,
	"user_agent" text,
	"attempted_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "webauthn_credentials" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"credential_id" text NOT NULL,
	"credential_public_key" text NOT NULL,
	"counter" integer DEFAULT 0 NOT NULL,
	"device_type" varchar,
	"backup_eligible" boolean DEFAULT false,
	"backup_state" boolean DEFAULT false,
	"transports" text,
	"aaguid" text,
	"credential_name" varchar,
	"created_at" timestamp DEFAULT now(),
	"last_used" timestamp,
	CONSTRAINT "webauthn_credentials_credential_id_unique" UNIQUE("credential_id")
);
--> statement-breakpoint
CREATE TABLE "will_instructions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"content" text NOT NULL,
	"last_updated" timestamp DEFAULT now(),
	"is_signed" boolean DEFAULT false,
	"signature_data" text,
	"signed_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "asset_valuations" ADD CONSTRAINT "asset_valuations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beneficiaries" ADD CONSTRAINT "beneficiaries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_lawyer_assignments" ADD CONSTRAINT "client_lawyer_assignments_client_id_users_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "client_lawyer_assignments" ADD CONSTRAINT "client_lawyer_assignments_lawyer_id_lawyers_id_fk" FOREIGN KEY ("lawyer_id") REFERENCES "public"."lawyers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conditional_bequests" ADD CONSTRAINT "conditional_bequests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conditional_bequests" ADD CONSTRAINT "conditional_bequests_beneficiary_id_beneficiaries_id_fk" FOREIGN KEY ("beneficiary_id") REFERENCES "public"."beneficiaries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crypto_wallets" ADD CONSTRAINT "crypto_wallets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "device_trust" ADD CONSTRAINT "device_trust_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "digital_accounts" ADD CONSTRAINT "digital_accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "digital_notarizations" ADD CONSTRAINT "digital_notarizations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "digital_notarizations" ADD CONSTRAINT "digital_notarizations_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_reviews" ADD CONSTRAINT "document_reviews_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_reviews" ADD CONSTRAINT "document_reviews_lawyer_id_lawyers_id_fk" FOREIGN KEY ("lawyer_id") REFERENCES "public"."lawyers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_shares" ADD CONSTRAINT "document_shares_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_shares" ADD CONSTRAINT "document_shares_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emergency_contacts" ADD CONSTRAINT "emergency_contacts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "funeral_planning" ADD CONSTRAINT "funeral_planning_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "investment_holdings" ADD CONSTRAINT "investment_holdings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "investment_holdings" ADD CONSTRAINT "investment_holdings_account_id_bank_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."bank_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "last_known_location" ADD CONSTRAINT "last_known_location_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legacy_messages" ADD CONSTRAINT "legacy_messages_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "login_attempts" ADD CONSTRAINT "login_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "medical_information" ADD CONSTRAINT "medical_information_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mfa_settings" ADD CONSTRAINT "mfa_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organ_donation" ADD CONSTRAINT "organ_donation_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "security_alerts" ADD CONSTRAINT "security_alerts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_planning_scenarios" ADD CONSTRAINT "tax_planning_scenarios_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trusts" ADD CONSTRAINT "trusts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_wills" ADD CONSTRAINT "video_wills_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webauthn_attempts" ADD CONSTRAINT "webauthn_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webauthn_credentials" ADD CONSTRAINT "webauthn_credentials_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "will_instructions" ADD CONSTRAINT "will_instructions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");