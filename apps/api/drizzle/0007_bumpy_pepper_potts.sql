CREATE TYPE "public"."booking_status" AS ENUM('ACCEPTED', 'IN_PROGRESS', 'AWAITING_PARTS', 'COMPLETED', 'CONFIRMED', 'CANCELLED', 'DISPUTED');--> statement-breakpoint
CREATE TYPE "public"."parts_arrangement" AS ENUM('CUSTOMER_PURCHASES', 'TECHNICIAN_SUPPLIES');--> statement-breakpoint
CREATE TYPE "public"."repair_quote_status" AS ENUM('SUBMITTED', 'ACCEPTED', 'NOT_SELECTED', 'WITHDRAWN');--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"quote_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"technician_id" uuid NOT NULL,
	"status" "booking_status" DEFAULT 'ACCEPTED' NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "repair_quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"technician_id" uuid NOT NULL,
	"price_minor" integer NOT NULL,
	"currency_code" varchar(3) NOT NULL,
	"scope" text NOT NULL,
	"estimated_completion_hours" integer NOT NULL,
	"service_mode" "service_mode" NOT NULL,
	"diagnostic_required" boolean DEFAULT false NOT NULL,
	"diagnostic_fee_minor" integer DEFAULT 0 NOT NULL,
	"diagnostic_fee_credited" boolean DEFAULT false NOT NULL,
	"parts_arrangement" "parts_arrangement" NOT NULL,
	"terms" text NOT NULL,
	"warranty" text,
	"status" "repair_quote_status" DEFAULT 'SUBMITTED' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "repair_quotes_price_nonnegative" CHECK ("repair_quotes"."price_minor" >= 0),
	CONSTRAINT "repair_quotes_diagnostic_fee_nonnegative" CHECK ("repair_quotes"."diagnostic_fee_minor" >= 0),
	CONSTRAINT "repair_quotes_estimated_hours_positive" CHECK ("repair_quotes"."estimated_completion_hours" > 0),
	CONSTRAINT "repair_quotes_diagnostic_fee_consistency" CHECK ("repair_quotes"."diagnostic_required" OR "repair_quotes"."diagnostic_fee_minor" = 0),
	CONSTRAINT "repair_quotes_diagnostic_credit_consistency" CHECK (NOT "repair_quotes"."diagnostic_fee_credited" OR "repair_quotes"."diagnostic_required")
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_request_id_repair_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."repair_requests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_quote_id_repair_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."repair_quotes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repair_quotes" ADD CONSTRAINT "repair_quotes_request_id_repair_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."repair_requests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repair_quotes" ADD CONSTRAINT "repair_quotes_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_request_unique" ON "bookings" USING btree ("request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_quote_unique" ON "bookings" USING btree ("quote_id");--> statement-breakpoint
CREATE INDEX "bookings_customer_status_idx" ON "bookings" USING btree ("customer_id","status");--> statement-breakpoint
CREATE INDEX "bookings_technician_status_idx" ON "bookings" USING btree ("technician_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "repair_quotes_request_technician_unique" ON "repair_quotes" USING btree ("request_id","technician_id");--> statement-breakpoint
CREATE INDEX "repair_quotes_request_status_idx" ON "repair_quotes" USING btree ("request_id","status");--> statement-breakpoint
CREATE INDEX "repair_quotes_technician_created_idx" ON "repair_quotes" USING btree ("technician_id","created_at");