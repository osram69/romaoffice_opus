-- ANTEPRIMA (1 di 3): crea lo schema separato "anteprima" nel progetto Supabase Romaofficesharing.
-- Non modifica nulla nelle tabelle del sito vero (schema public): da li' LEGGE soltanto tariffe, servizi
-- opzionali, prezzi di rinnovo e codici sconto. Clienti, ordini, contatti e utenti NON vengono copiati.
-- Tutto o niente: se una riga da' errore, non resta nulla.
BEGIN;
SET LOCAL lock_timeout = '5s';

-- Utente dedicato: per ora senza accesso (la password si imposta al passo 2).
CREATE ROLE anteprima_app NOLOGIN;
CREATE SCHEMA anteprima;

CREATE TYPE anteprima."order_status" AS ENUM('pending', 'paid', 'filled', 'signed', 'cancelled');
CREATE TYPE anteprima."staff_role" AS ENUM('admin', 'operatore', 'commercialista');
CREATE TABLE anteprima."auth_limits" (
	"key" varchar(64) PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);

CREATE TABLE anteprima."chat_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"conversation_id" varchar(64),
	"lang" varchar(2) DEFAULT 'it' NOT NULL,
	"page" varchar(200),
	"question" text NOT NULL,
	"answer" text NOT NULL
);

CREATE TABLE anteprima."contab_access" (
	"id" integer PRIMARY KEY NOT NULL,
	"password_hash" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."contab_downloads" (
	"id" serial PRIMARY KEY NOT NULL,
	"file_id" integer,
	"file_name" text NOT NULL,
	"username" varchar(60) NOT NULL,
	"downloaded_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."contab_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"section_id" integer NOT NULL,
	"original_name" text NOT NULL,
	"mime" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"stored_name" varchar(36) NOT NULL,
	"uploaded_by" varchar(60) NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contab_files_stored_name_unique" UNIQUE("stored_name")
);

CREATE TABLE anteprima."contab_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(100) NOT NULL,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."contab_unlocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"user_id" uuid NOT NULL,
	"session_token_hash" varchar(64) NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "contab_unlocks_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."contacts" (
	"id" serial PRIMARY KEY NOT NULL,
	"lang" varchar(2) DEFAULT 'it' NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"consent" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."customer_audit" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_id" uuid,
	"event" varchar(60) NOT NULL,
	"document_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."customer_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"code_hash" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"sends" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"consumed_at" timestamp with time zone,
	CONSTRAINT "customer_challenges_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."customer_contracts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"title" text NOT NULL,
	"title_en" text NOT NULL,
	"reference" text NOT NULL,
	"storage_key" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."customer_password_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	CONSTRAINT "customer_password_tokens_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."customer_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customer_sessions_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"company_name" text,
	"phone" text NOT NULL,
	"password_hash" text,
	"locale" varchar(2) DEFAULT 'it' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_login_at" timestamp with time zone,
	CONSTRAINT "customers_email_unique" UNIQUE("email")
);

CREATE TABLE anteprima."discount_codes" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" varchar(40) NOT NULL,
	"label" text DEFAULT '' NOT NULL,
	"percent_bps" integer NOT NULL,
	"services" varchar(12) DEFAULT 'all' NOT NULL,
	"valid_from" date,
	"valid_to" date,
	"enabled" boolean DEFAULT true NOT NULL,
	"promo_banner" boolean DEFAULT false NOT NULL,
	"banner_it" text,
	"banner_en" text,
	"months" varchar(40),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."dom_clients" (
	"id" serial PRIMARY KEY NOT NULL,
	"legacy_id" integer,
	"ragione_sociale" text NOT NULL,
	"sede" integer DEFAULT 1,
	"email_posta" text DEFAULT '' NOT NULL,
	"email_pec" text,
	"partita_iva" text,
	"codice_sdi" text,
	"testo_scadenza" text,
	"testo_proforma" text,
	"testo_sospensione" text,
	"testo_ritiro" text,
	"ritiro_inviato_at" timestamp with time zone,
	"contratto_cliente_at" timestamp with time zone,
	"doc_amm_cliente_at" timestamp with time zone,
	"aggiuntiva" boolean DEFAULT false NOT NULL,
	"capofila_id" integer,
	"amministratore" text,
	"telefono_amm" text,
	"persona_rif" text,
	"telefono" text,
	"telefono_urg" text,
	"inizio_dom" date,
	"scadenza_dom" date,
	"scadenza_pagamento" date,
	"contr_firmato" boolean,
	"controfirmato_inviato" boolean,
	"modulo_cont" boolean,
	"doc_amm_pres" boolean,
	"allegato1_pres" boolean,
	"visura_pres" boolean,
	"stato" integer,
	"note" text,
	"ind_sped_posta" text,
	"presenza_file" integer DEFAULT 0 NOT NULL,
	"tipologia" integer DEFAULT 0 NOT NULL,
	"raccoglitore" integer DEFAULT 0 NOT NULL,
	"prezzo_rinnovo" integer,
	"prezzo_primo_periodo_cents" integer,
	"scadenza_inviata" boolean,
	"scadenza_inviata_at" timestamp with time zone,
	"sospensione_inviata_at" timestamp with time zone,
	"primo_rinnovo" boolean DEFAULT true NOT NULL,
	"area_clienti_email" text,
	"area_clienti_password_hash" text,
	"must_change_password" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dom_clients_legacy_id_unique" UNIQUE("legacy_id")
);

CREATE TABLE anteprima."dom_contract_drafts" (
	"dom_client_id" integer PRIMARY KEY NOT NULL,
	"data_enc" text NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."dom_customer_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dom_client_id" integer NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"code_hash" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"sends" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"consumed_at" timestamp with time zone,
	CONSTRAINT "dom_customer_challenges_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."dom_customer_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dom_client_id" integer NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dom_customer_sessions_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."dom_mail_scans" (
	"id" serial PRIMARY KEY NOT NULL,
	"dom_client_id" integer NOT NULL,
	"scanned_by_username" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."dom_rinnovo_prezzi" (
	"mesi" integer PRIMARY KEY NOT NULL,
	"prezzo_pieno" integer,
	"prezzo_offerta" integer,
	"nota_mensile" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."domiciliation_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"public_id" varchar(64) NOT NULL,
	"token_hash" text NOT NULL,
	"service" text NOT NULL,
	"lang" varchar(2) DEFAULT 'it' NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"form_data" jsonb NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"code_hash" text,
	"sends" integer DEFAULT 0 NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"sent_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"verified_at" timestamp with time zone,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "domiciliation_requests_public_id_unique" UNIQUE("public_id")
);

CREATE TABLE anteprima."orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"public_id" varchar(64) NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"service" text NOT NULL,
	"duration_months" integer NOT NULL,
	"amount_cents" integer NOT NULL,
	"currency" varchar(3) DEFAULT 'eur' NOT NULL,
	"provider" varchar(16),
	"provider_reference" text,
	"payment_method" varchar(20),
	"access_token_hash" text,
	"quote_data" jsonb,
	"terms_version" text,
	"terms_accepted_at" timestamp with time zone,
	"terms_text" text,
	"request_email_sent_at" timestamp with time zone,
	"admin_email_sent_at" timestamp with time zone,
	"checkout_url" text,
	"status" anteprima."order_status" DEFAULT 'pending' NOT NULL,
	"form_data" jsonb,
	"signature_path" text,
	"test_mode" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_public_id_unique" UNIQUE("public_id")
);

CREATE TABLE anteprima."otp_verifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_public_id" varchar(64) NOT NULL,
	"phone" text NOT NULL,
	"code_hash" text NOT NULL,
	"sends" integer DEFAULT 1 NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE anteprima."service_addons" (
	"code" varchar(50) PRIMARY KEY NOT NULL,
	"service" varchar(30) NOT NULL,
	"title_it" text NOT NULL,
	"title_en" text NOT NULL,
	"price_cents" integer NOT NULL,
	"annual_cents" integer DEFAULT 0 NOT NULL,
	"billing" varchar(20) NOT NULL,
	"max_quantity" integer DEFAULT 1 NOT NULL,
	"selectable" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);

CREATE TABLE anteprima."service_catalog" (
	"code" varchar(30) PRIMARY KEY NOT NULL,
	"vat_bps" integer DEFAULT 2200 NOT NULL,
	"additional_discount_bps" integer DEFAULT 1000 NOT NULL,
	"new_activation_discount_bps" integer DEFAULT 0 NOT NULL,
	"additional_discount_enabled" boolean DEFAULT true NOT NULL,
	"new_activation_discount_enabled" boolean DEFAULT true NOT NULL,
	"offer_valid_until" timestamp with time zone,
	"included_openings" integer DEFAULT 5 NOT NULL,
	"terms_revision" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"smart_3x24_active" boolean DEFAULT true NOT NULL,
	"smart_6x24_active" boolean DEFAULT true NOT NULL
);

CREATE TABLE anteprima."service_prices" (
	"id" serial PRIMARY KEY NOT NULL,
	"service" varchar(30) NOT NULL,
	"months" integer NOT NULL,
	"list_cents" integer NOT NULL,
	"offer_cents" integer,
	"new_activation" boolean DEFAULT false NOT NULL,
	"additional_domiciliation" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);

CREATE TABLE anteprima."site_config" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"card_processor" varchar(10) DEFAULT 'stripe' NOT NULL,
	"paypal_enabled" boolean DEFAULT true NOT NULL,
	"bank_transfer_enabled" boolean DEFAULT true NOT NULL,
	"online_discount_enabled" boolean DEFAULT false NOT NULL,
	"online_discount_bps" integer DEFAULT 1000 NOT NULL,
	"card_processor_test_mode" boolean DEFAULT false NOT NULL,
	"paypal_test_mode" boolean DEFAULT false NOT NULL,
	"sms_bypass_enabled" boolean DEFAULT true NOT NULL,
	"rooms_monthly_enabled" boolean DEFAULT false NOT NULL,
	"scanner_host" text,
	"scanner_port" integer,
	"scanner_https" boolean DEFAULT false NOT NULL,
	"scanner_color_default" varchar(10) DEFAULT 'gray' NOT NULL,
	"scanner_source_default" varchar(20) DEFAULT 'platen' NOT NULL,
	"scanner_resolution_default" integer DEFAULT 200 NOT NULL,
	"ritiro_testo_template" text,
	"ritiro_oggetto_template" text,
	"firma_domiciliatario_png" text
);

CREATE TABLE anteprima."staff_login_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"code_hash" text NOT NULL,
	"next_path" text DEFAULT '' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"sends" integer DEFAULT 1 NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "staff_login_challenges_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."staff_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "staff_sessions_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE anteprima."staff_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(60) NOT NULL,
	"password_hash" text NOT NULL,
	"role" anteprima."staff_role" DEFAULT 'operatore' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"must_change_password" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_login_at" timestamp with time zone,
	"email" text,
	CONSTRAINT "staff_users_username_unique" UNIQUE("username")
);

CREATE TABLE anteprima."standard_offer_requests" (
	"id" uuid PRIMARY KEY NOT NULL,
	"service" varchar(30) NOT NULL,
	"title" varchar(4) NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"lang" varchar(2) NOT NULL,
	"status" varchar(20) DEFAULT 'sending' NOT NULL,
	"payload_hash" text NOT NULL,
	"attachment_hash" text,
	"catalog_snapshot" jsonb,
	"message_id" text,
	"error_code" text,
	"consent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE anteprima."contab_downloads" ADD CONSTRAINT "contab_downloads_file_id_contab_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "anteprima"."contab_files"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE anteprima."contab_files" ADD CONSTRAINT "contab_files_section_id_contab_sections_id_fk" FOREIGN KEY ("section_id") REFERENCES "anteprima"."contab_sections"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE anteprima."contab_unlocks" ADD CONSTRAINT "contab_unlocks_user_id_staff_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "anteprima"."staff_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."customer_audit" ADD CONSTRAINT "customer_audit_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "anteprima"."customers"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE anteprima."customer_challenges" ADD CONSTRAINT "customer_challenges_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "anteprima"."customers"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."customer_contracts" ADD CONSTRAINT "customer_contracts_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "anteprima"."customers"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."customer_password_tokens" ADD CONSTRAINT "customer_password_tokens_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "anteprima"."customers"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."customer_sessions" ADD CONSTRAINT "customer_sessions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "anteprima"."customers"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."dom_clients" ADD CONSTRAINT "dom_clients_capofila_id_dom_clients_id_fk" FOREIGN KEY ("capofila_id") REFERENCES "anteprima"."dom_clients"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE anteprima."dom_contract_drafts" ADD CONSTRAINT "dom_contract_drafts_dom_client_id_dom_clients_id_fk" FOREIGN KEY ("dom_client_id") REFERENCES "anteprima"."dom_clients"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."dom_customer_challenges" ADD CONSTRAINT "dom_customer_challenges_dom_client_id_dom_clients_id_fk" FOREIGN KEY ("dom_client_id") REFERENCES "anteprima"."dom_clients"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."dom_customer_sessions" ADD CONSTRAINT "dom_customer_sessions_dom_client_id_dom_clients_id_fk" FOREIGN KEY ("dom_client_id") REFERENCES "anteprima"."dom_clients"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."dom_mail_scans" ADD CONSTRAINT "dom_mail_scans_dom_client_id_dom_clients_id_fk" FOREIGN KEY ("dom_client_id") REFERENCES "anteprima"."dom_clients"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."service_addons" ADD CONSTRAINT "service_addons_service_service_catalog_code_fk" FOREIGN KEY ("service") REFERENCES "anteprima"."service_catalog"("code") ON DELETE no action ON UPDATE no action;
ALTER TABLE anteprima."service_prices" ADD CONSTRAINT "service_prices_service_service_catalog_code_fk" FOREIGN KEY ("service") REFERENCES "anteprima"."service_catalog"("code") ON DELETE no action ON UPDATE no action;
ALTER TABLE anteprima."staff_login_challenges" ADD CONSTRAINT "staff_login_challenges_user_id_staff_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "anteprima"."staff_users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE anteprima."staff_sessions" ADD CONSTRAINT "staff_sessions_user_id_staff_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "anteprima"."staff_users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "chat_requests_created_idx" ON anteprima."chat_requests" USING btree ("created_at");
CREATE INDEX "chat_requests_conversation_idx" ON anteprima."chat_requests" USING btree ("conversation_id");
CREATE UNIQUE INDEX "discount_codes_code_uq" ON anteprima."discount_codes" USING btree ("code");
CREATE INDEX "dom_clients_area_clienti_email_idx" ON anteprima."dom_clients" USING btree ("area_clienti_email") WHERE "dom_clients"."area_clienti_email" is not null;
CREATE UNIQUE INDEX "service_duration_unique" ON anteprima."service_prices" USING btree ("service","months");

-- Listino e impostazioni copiati dal sito vero.
INSERT INTO anteprima.service_catalog (code, vat_bps, additional_discount_bps, new_activation_discount_bps, additional_discount_enabled, new_activation_discount_enabled, offer_valid_until, included_openings, terms_revision, active, smart_3x24_active, smart_6x24_active)
  SELECT code, vat_bps, additional_discount_bps, new_activation_discount_bps, additional_discount_enabled, new_activation_discount_enabled, offer_valid_until, included_openings, terms_revision, active, smart_3x24_active, smart_6x24_active FROM public.service_catalog;
INSERT INTO anteprima.service_prices (service, months, list_cents, offer_cents, new_activation, additional_domiciliation, active)
  SELECT service, months, list_cents, offer_cents, new_activation, additional_domiciliation, active FROM public.service_prices;
INSERT INTO anteprima.service_addons (code, service, title_it, title_en, price_cents, annual_cents, billing, max_quantity, selectable, sort_order)
  SELECT code, service, title_it, title_en, price_cents, annual_cents, billing, max_quantity, selectable, sort_order FROM public.service_addons;
INSERT INTO anteprima.dom_rinnovo_prezzi (mesi, prezzo_pieno, prezzo_offerta, nota_mensile, updated_at)
  SELECT mesi, prezzo_pieno, prezzo_offerta, nota_mensile, updated_at FROM public.dom_rinnovo_prezzi;
INSERT INTO anteprima.discount_codes (code, label, percent_bps, services, valid_from, valid_to, enabled, promo_banner, banner_it, banner_en, months, created_at)
  SELECT code, label, percent_bps, services, valid_from, valid_to, enabled, promo_banner, banner_it, banner_en, months, created_at FROM public.discount_codes;

-- Impostazioni del sito: pagamenti in modalita' TEST. Scanner e firma del domiciliatario non vengono copiati.
INSERT INTO anteprima.site_config (id, card_processor, paypal_enabled, bank_transfer_enabled, online_discount_enabled,
    online_discount_bps, rooms_monthly_enabled, card_processor_test_mode, paypal_test_mode)
  SELECT id, card_processor, paypal_enabled, bank_transfer_enabled, online_discount_enabled,
    online_discount_bps, rooms_monthly_enabled, true, true FROM public.site_config;

-- L'utente dell'anteprima usa solo questo schema e non ha permessi sulle tabelle vere.
GRANT USAGE ON SCHEMA anteprima TO anteprima_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA anteprima TO anteprima_app;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA anteprima TO anteprima_app;
ALTER ROLE anteprima_app SET search_path = anteprima;
COMMIT;
