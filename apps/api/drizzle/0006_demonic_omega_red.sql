CREATE TYPE "public"."repair_request_status" AS ENUM('OPEN', 'QUOTED', 'ACCEPTED', 'CANCELLED', 'EXPIRED');--> statement-breakpoint
CREATE TYPE "public"."request_service_preference" AS ENUM('SHOP', 'CUSTOMER_LOCATION', 'EITHER');--> statement-breakpoint
CREATE TABLE "repair_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"market_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"service_area_id" uuid NOT NULL,
	"service_preference" "request_service_preference" NOT NULL,
	"device_brand" varchar(100),
	"device_model" varchar(120),
	"description" text NOT NULL,
	"customer_address" text,
	"customer_latitude" double precision,
	"customer_longitude" double precision,
	"status" "repair_request_status" DEFAULT 'OPEN' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "repair_requests_latitude_range_check" CHECK ("repair_requests"."customer_latitude" IS NULL OR ("repair_requests"."customer_latitude" >= -90 AND "repair_requests"."customer_latitude" <= 90)),
	CONSTRAINT "repair_requests_longitude_range_check" CHECK ("repair_requests"."customer_longitude" IS NULL OR ("repair_requests"."customer_longitude" >= -180 AND "repair_requests"."customer_longitude" <= 180)),
	CONSTRAINT "repair_requests_coordinates_pair_check" CHECK (("repair_requests"."customer_latitude" IS NULL) = ("repair_requests"."customer_longitude" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "repair_requests" ADD CONSTRAINT "repair_requests_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repair_requests" ADD CONSTRAINT "repair_requests_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repair_requests" ADD CONSTRAINT "repair_requests_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repair_requests" ADD CONSTRAINT "repair_requests_service_area_id_service_areas_id_fk" FOREIGN KEY ("service_area_id") REFERENCES "public"."service_areas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "repair_requests_customer_status_idx" ON "repair_requests" USING btree ("customer_id","status");--> statement-breakpoint
CREATE INDEX "repair_requests_market_category_status_idx" ON "repair_requests" USING btree ("market_id","category_id","status");--> statement-breakpoint
CREATE INDEX "repair_requests_area_status_idx" ON "repair_requests" USING btree ("service_area_id","status");