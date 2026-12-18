CREATE TYPE "public"."availability_day" AS ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY');--> statement-breakpoint
CREATE TYPE "public"."market_status" AS ENUM('ACTIVE', 'PAUSED', 'INACTIVE');--> statement-breakpoint
CREATE TYPE "public"."service_area_type" AS ENUM('REGION', 'CITY', 'TOWN', 'VILLAGE', 'DISTRICT', 'NEIGHBORHOOD', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."technician_market_status" AS ENUM('PENDING', 'ACTIVE', 'PAUSED', 'SUSPENDED', 'REJECTED');--> statement-breakpoint
CREATE TABLE "market_service_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"market_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "markets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(2) NOT NULL,
	"name" varchar(120) NOT NULL,
	"currency_code" varchar(3) NOT NULL,
	"default_timezone" varchar(64) NOT NULL,
	"default_locale" varchar(20) DEFAULT 'en' NOT NULL,
	"status" "market_status" DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "markets_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "service_areas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"market_id" uuid NOT NULL,
	"parent_area_id" uuid,
	"name" varchar(150) NOT NULL,
	"slug" varchar(180) NOT NULL,
	"type" "service_area_type" NOT NULL,
	"code" varchar(100),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technician_area_availability" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_area_mode_id" uuid NOT NULL,
	"day_of_week" "availability_day" NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "technician_area_availability_valid_time" CHECK ("technician_area_availability"."start_time" < "technician_area_availability"."end_time")
);
--> statement-breakpoint
CREATE TABLE "technician_markets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technician_id" uuid NOT NULL,
	"market_id" uuid NOT NULL,
	"status" "technician_market_status" DEFAULT 'PENDING' NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"review_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technician_service_area_modes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technician_service_area_id" uuid NOT NULL,
	"mode" "service_mode" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technician_service_areas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technician_market_id" uuid NOT NULL,
	"service_area_id" uuid NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technician_shops" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technician_market_id" uuid NOT NULL,
	"service_area_id" uuid NOT NULL,
	"name" varchar(150) NOT NULL,
	"address" text NOT NULL,
	"latitude" double precision,
	"longitude" double precision,
	"phone" varchar(30),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "technician_shops_latitude_range" CHECK ("technician_shops"."latitude" IS NULL OR ("technician_shops"."latitude" >= -90 AND "technician_shops"."latitude" <= 90)),
	CONSTRAINT "technician_shops_longitude_range" CHECK ("technician_shops"."longitude" IS NULL OR ("technician_shops"."longitude" >= -180 AND "technician_shops"."longitude" <= 180))
);
--> statement-breakpoint
ALTER TABLE "technician_service_modes" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "technician_service_modes" CASCADE;--> statement-breakpoint
ALTER TABLE "technician_service_categories" DROP CONSTRAINT "technician_service_categories_technician_id_technician_profiles_id_fk";
--> statement-breakpoint
DROP INDEX "technician_category_unique";--> statement-breakpoint
ALTER TABLE "technician_service_categories" ADD COLUMN "technician_market_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "market_service_categories" ADD CONSTRAINT "market_service_categories_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "market_service_categories" ADD CONSTRAINT "market_service_categories_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_areas" ADD CONSTRAINT "service_areas_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_areas" ADD CONSTRAINT "service_areas_parent_area_id_service_areas_id_fk" FOREIGN KEY ("parent_area_id") REFERENCES "public"."service_areas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_area_availability" ADD CONSTRAINT "technician_area_availability_service_area_mode_id_technician_service_area_modes_id_fk" FOREIGN KEY ("service_area_mode_id") REFERENCES "public"."technician_service_area_modes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_markets" ADD CONSTRAINT "technician_markets_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_markets" ADD CONSTRAINT "technician_markets_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_markets" ADD CONSTRAINT "technician_markets_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_service_area_modes" ADD CONSTRAINT "technician_service_area_modes_technician_service_area_id_technician_service_areas_id_fk" FOREIGN KEY ("technician_service_area_id") REFERENCES "public"."technician_service_areas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_service_areas" ADD CONSTRAINT "technician_service_areas_technician_market_id_technician_markets_id_fk" FOREIGN KEY ("technician_market_id") REFERENCES "public"."technician_markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_service_areas" ADD CONSTRAINT "technician_service_areas_service_area_id_service_areas_id_fk" FOREIGN KEY ("service_area_id") REFERENCES "public"."service_areas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shops" ADD CONSTRAINT "technician_shops_technician_market_id_technician_markets_id_fk" FOREIGN KEY ("technician_market_id") REFERENCES "public"."technician_markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_shops" ADD CONSTRAINT "technician_shops_service_area_id_service_areas_id_fk" FOREIGN KEY ("service_area_id") REFERENCES "public"."service_areas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "market_service_category_unique" ON "market_service_categories" USING btree ("market_id","category_id");--> statement-breakpoint
CREATE INDEX "market_service_categories_category_idx" ON "market_service_categories" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "markets_status_idx" ON "markets" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "service_areas_market_slug_unique" ON "service_areas" USING btree ("market_id","slug");--> statement-breakpoint
CREATE INDEX "service_areas_market_idx" ON "service_areas" USING btree ("market_id");--> statement-breakpoint
CREATE INDEX "service_areas_parent_idx" ON "service_areas" USING btree ("parent_area_id");--> statement-breakpoint
CREATE INDEX "service_areas_active_idx" ON "service_areas" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "technician_area_availability_lookup_idx" ON "technician_area_availability" USING btree ("service_area_mode_id","day_of_week","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "technician_market_unique" ON "technician_markets" USING btree ("technician_id","market_id");--> statement-breakpoint
CREATE INDEX "technician_markets_market_status_idx" ON "technician_markets" USING btree ("market_id","status");--> statement-breakpoint
CREATE INDEX "technician_markets_technician_idx" ON "technician_markets" USING btree ("technician_id");--> statement-breakpoint
CREATE UNIQUE INDEX "technician_service_area_mode_unique" ON "technician_service_area_modes" USING btree ("technician_service_area_id","mode");--> statement-breakpoint
CREATE INDEX "technician_service_area_modes_active_idx" ON "technician_service_area_modes" USING btree ("mode","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "technician_service_area_unique" ON "technician_service_areas" USING btree ("technician_market_id","service_area_id");--> statement-breakpoint
CREATE INDEX "technician_service_areas_area_idx" ON "technician_service_areas" USING btree ("service_area_id","is_active");--> statement-breakpoint
CREATE INDEX "technician_shops_market_idx" ON "technician_shops" USING btree ("technician_market_id");--> statement-breakpoint
CREATE INDEX "technician_shops_area_idx" ON "technician_shops" USING btree ("service_area_id");--> statement-breakpoint
CREATE INDEX "technician_shops_active_idx" ON "technician_shops" USING btree ("is_active");--> statement-breakpoint
ALTER TABLE "technician_service_categories" ADD CONSTRAINT "technician_service_categories_technician_market_id_technician_markets_id_fk" FOREIGN KEY ("technician_market_id") REFERENCES "public"."technician_markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "technician_market_category_unique" ON "technician_service_categories" USING btree ("technician_market_id","category_id");--> statement-breakpoint
ALTER TABLE "technician_service_categories" DROP COLUMN "technician_id";