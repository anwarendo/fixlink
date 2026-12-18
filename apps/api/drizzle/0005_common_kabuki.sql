DROP TABLE "technician_area_availability" CASCADE;--> statement-breakpoint
ALTER TABLE "technician_markets" ADD COLUMN "is_online" boolean DEFAULT false NOT NULL;--> statement-breakpoint
DROP TYPE "public"."availability_day";