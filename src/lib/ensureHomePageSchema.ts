import type { Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'

/**
 * Creates the tables behind the admin's "Homepage" global (src/globals/HomePage.ts) if they
 * don't exist yet. Runs once per server start from `onInit` in payload.config.ts.
 *
 * Why not a Payload migration? This project's database has been managed with dev-mode schema
 * push and has no migration history. Payload's production migration runner stops with an
 * interactive "you've run Payload in dev mode" prompt on such databases, which would take the
 * site down. This is idempotent instead: it does nothing once `payload.home_page` exists, takes an
 * advisory lock so parallel cold starts can't race, and never throws (the homepage falls back to
 * its default content if the table is missing).
 *
 * The SQL is exactly what `payload migrate:create` generates for the Homepage global.
 * Once the project adopts migrations, replace this with a regular migration and delete this file.
 */
const CREATE_HOME_PAGE_SCHEMA = `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."home_page"') IS NULL THEN
    IF to_regtype('"payload"."enum_home_page_app_features_icon"') IS NULL THEN
      CREATE TYPE "payload"."enum_home_page_app_features_icon" AS ENUM('service', 'warranty', 'manual', 'dealer');
    END IF;
    CREATE TABLE "payload"."home_page_hero_slides" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "eyebrow" varchar NOT NULL,
      "title" varchar NOT NULL,
      "image_id" integer,
      "alt" varchar
      );
    CREATE TABLE "payload"."home_page_made_in_nigeria_stats" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "value" varchar NOT NULL,
      "label" varchar NOT NULL,
      "short_label" varchar
      );
    CREATE TABLE "payload"."home_page_whats_new_items" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar NOT NULL,
      "short_description" varchar,
      "image_id" integer,
      "href" varchar DEFAULT '/vehicles'
      );
    CREATE TABLE "payload"."home_page_app_features" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "icon" "payload"."enum_home_page_app_features_icon" DEFAULT 'service'
      );
    CREATE TABLE "payload"."home_page" (
      "id" serial PRIMARY KEY NOT NULL,
      "hero_primary_button_label" varchar DEFAULT 'Explore Vehicles',
      "hero_primary_button_href" varchar DEFAULT '/vehicles',
      "hero_secondary_button_label" varchar DEFAULT 'Book a Test Drive',
      "hero_secondary_button_href" varchar DEFAULT '/book-a-test-drive',
      "video_show" boolean DEFAULT true,
      "video_video_url" varchar DEFAULT '/videos/home-showcase.mp4',
      "video_poster_id" integer,
      "offer_show" boolean DEFAULT true,
      "offer_label" varchar DEFAULT 'Special offer',
      "offer_title" varchar DEFAULT 'So it’s time for a new ride.',
      "offer_description" varchar DEFAULT 'Brand-new, made in Nigeria, with Access Bank financing available.',
      "offer_price_label" varchar DEFAULT 'Starting from',
      "offer_price" varchar DEFAULT '₦28,000,000',
      "offer_image_id" integer,
      "offer_primary_button_label" varchar DEFAULT 'Get a Quote',
      "offer_primary_button_href" varchar DEFAULT '/contact',
      "offer_secondary_button_label" varchar DEFAULT 'Discover More',
      "offer_secondary_button_href" varchar DEFAULT '/vehicles',
      "models_heading" varchar DEFAULT 'Explore Our Car Models',
      "models_text" varchar DEFAULT 'Brand-new vehicles built in Nnewi for African roads.',
      "models_button_label" varchar DEFAULT 'See All Models',
      "models_button_href" varchar DEFAULT '/vehicles',
      "made_in_nigeria_show" boolean DEFAULT true,
      "made_in_nigeria_eyebrow" varchar DEFAULT 'Made in Nnewi, Nigeria',
      "made_in_nigeria_heading" varchar DEFAULT 'Built in Nnewi, for Africa.',
      "made_in_nigeria_text" varchar DEFAULT 'Designed and built at our plant in Nnewi, Anambra State - brand-new vehicles engineered for African roads, backed by local parts and service.',
      "made_in_nigeria_image_id" integer,
      "made_in_nigeria_image_alt" varchar DEFAULT 'IVM production line at the Nnewi plant',
      "made_in_nigeria_button_label" varchar DEFAULT 'Our Story',
      "made_in_nigeria_button_href" varchar DEFAULT '/about',
      "whats_new_show" boolean DEFAULT true,
      "whats_new_heading" varchar DEFAULT 'What’s New at IVM',
      "whats_new_button_label" varchar DEFAULT 'Read More',
      "financing_show" boolean DEFAULT true,
      "financing_eyebrow" varchar DEFAULT 'Financing',
      "financing_heading" varchar DEFAULT 'Drive now. Pay in flexible instalments.',
      "financing_text" varchar DEFAULT 'Own a brand-new IVM vehicle with the Access Bank Auto Finance Plan, and spread your repayments over up to 36 months.',
      "financing_image_id" integer,
      "financing_image_alt" varchar DEFAULT 'Handing over the keys to a new IVM',
      "financing_primary_button_label" varchar DEFAULT 'See Payment Plans',
      "financing_primary_button_href" varchar DEFAULT '/financing',
      "financing_secondary_button_label" varchar DEFAULT 'Get a Quote',
      "financing_secondary_button_href" varchar DEFAULT '/contact',
      "app_show" boolean DEFAULT true,
      "app_eyebrow" varchar DEFAULT 'IVM App',
      "app_badge" varchar DEFAULT 'Coming soon',
      "app_heading" varchar DEFAULT 'Your IVM, always within reach.',
      "app_text" varchar DEFAULT 'Soon you’ll be able to manage your vehicle, book a service, check your warranty and find a dealer - all from your phone.',
      "app_store_caption" varchar DEFAULT 'Coming soon to the',
      "app_background_id" integer,
      "app_phones_id" integer,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
      );
    ALTER TABLE "payload"."home_page_hero_slides" ADD CONSTRAINT "home_page_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page_hero_slides" ADD CONSTRAINT "home_page_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload"."home_page_made_in_nigeria_stats" ADD CONSTRAINT "home_page_made_in_nigeria_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload"."home_page_whats_new_items" ADD CONSTRAINT "home_page_whats_new_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page_whats_new_items" ADD CONSTRAINT "home_page_whats_new_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload"."home_page_app_features" ADD CONSTRAINT "home_page_app_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_video_poster_id_media_id_fk" FOREIGN KEY ("video_poster_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_offer_image_id_media_id_fk" FOREIGN KEY ("offer_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_made_in_nigeria_image_id_media_id_fk" FOREIGN KEY ("made_in_nigeria_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_financing_image_id_media_id_fk" FOREIGN KEY ("financing_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_app_background_id_media_id_fk" FOREIGN KEY ("app_background_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_app_phones_id_media_id_fk" FOREIGN KEY ("app_phones_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    CREATE INDEX "home_page_hero_slides_order_idx" ON "payload"."home_page_hero_slides" USING btree ("_order");
    CREATE INDEX "home_page_hero_slides_parent_id_idx" ON "payload"."home_page_hero_slides" USING btree ("_parent_id");
    CREATE INDEX "home_page_hero_slides_image_idx" ON "payload"."home_page_hero_slides" USING btree ("image_id");
    CREATE INDEX "home_page_made_in_nigeria_stats_order_idx" ON "payload"."home_page_made_in_nigeria_stats" USING btree ("_order");
    CREATE INDEX "home_page_made_in_nigeria_stats_parent_id_idx" ON "payload"."home_page_made_in_nigeria_stats" USING btree ("_parent_id");
    CREATE INDEX "home_page_whats_new_items_order_idx" ON "payload"."home_page_whats_new_items" USING btree ("_order");
    CREATE INDEX "home_page_whats_new_items_parent_id_idx" ON "payload"."home_page_whats_new_items" USING btree ("_parent_id");
    CREATE INDEX "home_page_whats_new_items_image_idx" ON "payload"."home_page_whats_new_items" USING btree ("image_id");
    CREATE INDEX "home_page_app_features_order_idx" ON "payload"."home_page_app_features" USING btree ("_order");
    CREATE INDEX "home_page_app_features_parent_id_idx" ON "payload"."home_page_app_features" USING btree ("_parent_id");
    CREATE INDEX "home_page_video_video_poster_idx" ON "payload"."home_page" USING btree ("video_poster_id");
    CREATE INDEX "home_page_offer_offer_image_idx" ON "payload"."home_page" USING btree ("offer_image_id");
    CREATE INDEX "home_page_made_in_nigeria_made_in_nigeria_image_idx" ON "payload"."home_page" USING btree ("made_in_nigeria_image_id");
    CREATE INDEX "home_page_financing_financing_image_idx" ON "payload"."home_page" USING btree ("financing_image_id");
    CREATE INDEX "home_page_app_app_background_idx" ON "payload"."home_page" USING btree ("app_background_id");
    CREATE INDEX "home_page_app_app_phones_idx" ON "payload"."home_page" USING btree ("app_phones_id");
  END IF;
END
$$;
`

/**
 * Later additions to the Homepage global, applied in order. Each block checks for itself first,
 * so it runs once per database and is a no-op afterwards.
 *
 * 2026-12: hero slides get a mobile (portrait) photo and crop-focus settings (homepage), and
 * vehicles get a hero layout choice and a phone hero photo.
 */
const UPGRADES = [
  `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."home_page_hero_slides"') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'payload' AND table_name = 'home_page_hero_slides' AND column_name = 'mobile_image_id'
  ) THEN
    IF to_regtype('"payload"."enum_home_page_hero_slides_focus"') IS NULL THEN
      CREATE TYPE "payload"."enum_home_page_hero_slides_focus" AS ENUM('center', 'top', 'bottom', 'left', 'right');
    END IF;
    IF to_regtype('"payload"."enum_home_page_hero_slides_mobile_focus"') IS NULL THEN
      CREATE TYPE "payload"."enum_home_page_hero_slides_mobile_focus" AS ENUM('center', 'top', 'bottom', 'left', 'right');
    END IF;
    ALTER TABLE "payload"."home_page_hero_slides" ADD COLUMN "mobile_image_id" integer;
    ALTER TABLE "payload"."home_page_hero_slides" ADD COLUMN IF NOT EXISTS "focus" "payload"."enum_home_page_hero_slides_focus" DEFAULT 'center';
    ALTER TABLE "payload"."home_page_hero_slides" ADD COLUMN IF NOT EXISTS "mobile_focus" "payload"."enum_home_page_hero_slides_mobile_focus" DEFAULT 'center';
    ALTER TABLE "payload"."home_page_hero_slides" ADD CONSTRAINT "home_page_hero_slides_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    CREATE INDEX IF NOT EXISTS "home_page_hero_slides_mobile_image_idx" ON "payload"."home_page_hero_slides" USING btree ("mobile_image_id");
  END IF;
END
$$;
`,
  // 2026-12: vehicles get a "Hero layout" choice (photo / studio cut-out) and a phone hero photo.
  `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."models"') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'payload' AND table_name = 'models' AND column_name = 'hero_style'
  ) THEN
    IF to_regtype('"payload"."enum_models_hero_style"') IS NULL THEN
      CREATE TYPE "payload"."enum_models_hero_style" AS ENUM('photo', 'studio');
    END IF;
    IF to_regtype('"payload"."enum__models_v_version_hero_style"') IS NULL THEN
      CREATE TYPE "payload"."enum__models_v_version_hero_style" AS ENUM('photo', 'studio');
    END IF;
    ALTER TABLE "payload"."models" ADD COLUMN "hero_style" "payload"."enum_models_hero_style" DEFAULT 'photo';
    ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "hero_image_mobile_id" integer;
    ALTER TABLE "payload"."models" ADD CONSTRAINT "models_hero_image_mobile_id_media_id_fk" FOREIGN KEY ("hero_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
    CREATE INDEX IF NOT EXISTS "models_hero_image_mobile_idx" ON "payload"."models" USING btree ("hero_image_mobile_id");
    IF to_regclass('"payload"."_models_v"') IS NOT NULL THEN
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_hero_style" "payload"."enum__models_v_version_hero_style" DEFAULT 'photo';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_hero_image_mobile_id" integer;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_hero_image_mobile_id_media_id_fk" FOREIGN KEY ("version_hero_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      CREATE INDEX IF NOT EXISTS "_models_v_version_version_hero_image_mobile_idx" ON "payload"."_models_v" USING btree ("version_hero_image_mobile_id");
    END IF;
  END IF;
END
$$;
`,
  // 2026-12: vehicles get "Vehicle page" content fields (every picture and text on the page).
  `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."models"') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'payload' AND table_name = 'models' AND column_name = 'page_hero_eyebrow'
  ) THEN
    CREATE TYPE "payload"."enum_models_page_exterior_style" AS ENUM('photo', 'studio');
      CREATE TYPE "payload"."enum_models_page_exterior_card_shape" AS ENUM('portrait', 'landscape');
      CREATE TYPE "payload"."enum_models_page_interior_style" AS ENUM('photo', 'studio');
      CREATE TYPE "payload"."enum_models_page_interior_card_shape" AS ENUM('portrait', 'landscape');
      CREATE TYPE "payload"."enum__models_v_version_page_exterior_style" AS ENUM('photo', 'studio');
      CREATE TYPE "payload"."enum__models_v_version_page_exterior_card_shape" AS ENUM('portrait', 'landscape');
      CREATE TYPE "payload"."enum__models_v_version_page_interior_style" AS ENUM('photo', 'studio');
      CREATE TYPE "payload"."enum__models_v_version_page_interior_card_shape" AS ENUM('portrait', 'landscape');
      CREATE TABLE "payload"."models_page_hero_stats" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"value" varchar,
      	"label" varchar
      );
  
      CREATE TABLE "payload"."models_page_design_features" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"title" varchar,
      	"body" varchar
      );
  
      CREATE TABLE "payload"."models_page_stats_bar" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"value" varchar,
      	"label" varchar
      );
  
      CREATE TABLE "payload"."models_page_specs" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"label" varchar,
      	"value" varchar
      );
  
      CREATE TABLE "payload"."models_page_exterior_photos" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"image_id" integer,
      	"caption" varchar
      );
  
      CREATE TABLE "payload"."models_page_interior_photos" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"image_id" integer,
      	"caption" varchar
      );
  
      CREATE TABLE "payload"."models_page_technology_features" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"title" varchar,
      	"body" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_hero_stats" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"value" varchar,
      	"label" varchar,
      	"_uuid" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_design_features" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"title" varchar,
      	"body" varchar,
      	"_uuid" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_stats_bar" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"value" varchar,
      	"label" varchar,
      	"_uuid" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_specs" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"label" varchar,
      	"value" varchar,
      	"_uuid" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_exterior_photos" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"image_id" integer,
      	"caption" varchar,
      	"_uuid" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_interior_photos" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"image_id" integer,
      	"caption" varchar,
      	"_uuid" varchar
      );
  
      CREATE TABLE "payload"."_models_v_version_page_technology_features" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" serial PRIMARY KEY NOT NULL,
      	"title" varchar,
      	"body" varchar,
      	"_uuid" varchar
      );
  
      ALTER TABLE "payload"."models" ADD COLUMN "page_hero_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_hero_description" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_card_image_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_overview_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_overview_body" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_colour_preview_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_exterior_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_exterior_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_exterior_style" "payload"."enum_models_page_exterior_style";
      ALTER TABLE "payload"."models" ADD COLUMN "page_exterior_image_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_exterior_image_mobile_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_exterior_card_shape" "payload"."enum_models_page_exterior_card_shape";
      ALTER TABLE "payload"."models" ADD COLUMN "page_interior_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_interior_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_interior_style" "payload"."enum_models_page_interior_style";
      ALTER TABLE "payload"."models" ADD COLUMN "page_interior_image_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_interior_image_mobile_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_interior_card_shape" "payload"."enum_models_page_interior_card_shape";
      ALTER TABLE "payload"."models" ADD COLUMN "page_video_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_video_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_video_url" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_video_poster_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_technology_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_technology_body" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_technology_image_id" integer;
      ALTER TABLE "payload"."models" ADD COLUMN "page_cta_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN "page_cta_body" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_hero_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_hero_description" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_card_image_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_overview_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_overview_body" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_colour_preview_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_exterior_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_exterior_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_exterior_style" "payload"."enum__models_v_version_page_exterior_style";
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_exterior_image_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_exterior_image_mobile_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_exterior_card_shape" "payload"."enum__models_v_version_page_exterior_card_shape";
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_interior_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_interior_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_interior_style" "payload"."enum__models_v_version_page_interior_style";
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_interior_image_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_interior_image_mobile_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_interior_card_shape" "payload"."enum__models_v_version_page_interior_card_shape";
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_video_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_video_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_video_url" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_video_poster_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_technology_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_technology_body" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_technology_image_id" integer;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_cta_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN "version_page_cta_body" varchar;
      ALTER TABLE "payload"."models_page_hero_stats" ADD CONSTRAINT "models_page_hero_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."models_page_design_features" ADD CONSTRAINT "models_page_design_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."models_page_stats_bar" ADD CONSTRAINT "models_page_stats_bar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."models_page_specs" ADD CONSTRAINT "models_page_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."models_page_exterior_photos" ADD CONSTRAINT "models_page_exterior_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models_page_exterior_photos" ADD CONSTRAINT "models_page_exterior_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."models_page_interior_photos" ADD CONSTRAINT "models_page_interior_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models_page_interior_photos" ADD CONSTRAINT "models_page_interior_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."models_page_technology_features" ADD CONSTRAINT "models_page_technology_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."models"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_hero_stats" ADD CONSTRAINT "_models_v_version_page_hero_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_design_features" ADD CONSTRAINT "_models_v_version_page_design_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_stats_bar" ADD CONSTRAINT "_models_v_version_page_stats_bar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_specs" ADD CONSTRAINT "_models_v_version_page_specs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_exterior_photos" ADD CONSTRAINT "_models_v_version_page_exterior_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_exterior_photos" ADD CONSTRAINT "_models_v_version_page_exterior_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_interior_photos" ADD CONSTRAINT "_models_v_version_page_interior_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_interior_photos" ADD CONSTRAINT "_models_v_version_page_interior_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."_models_v_version_page_technology_features" ADD CONSTRAINT "_models_v_version_page_technology_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
      CREATE INDEX "models_page_hero_stats_order_idx" ON "payload"."models_page_hero_stats" USING btree ("_order");
      CREATE INDEX "models_page_hero_stats_parent_id_idx" ON "payload"."models_page_hero_stats" USING btree ("_parent_id");
      CREATE INDEX "models_page_design_features_order_idx" ON "payload"."models_page_design_features" USING btree ("_order");
      CREATE INDEX "models_page_design_features_parent_id_idx" ON "payload"."models_page_design_features" USING btree ("_parent_id");
      CREATE INDEX "models_page_stats_bar_order_idx" ON "payload"."models_page_stats_bar" USING btree ("_order");
      CREATE INDEX "models_page_stats_bar_parent_id_idx" ON "payload"."models_page_stats_bar" USING btree ("_parent_id");
      CREATE INDEX "models_page_specs_order_idx" ON "payload"."models_page_specs" USING btree ("_order");
      CREATE INDEX "models_page_specs_parent_id_idx" ON "payload"."models_page_specs" USING btree ("_parent_id");
      CREATE INDEX "models_page_exterior_photos_order_idx" ON "payload"."models_page_exterior_photos" USING btree ("_order");
      CREATE INDEX "models_page_exterior_photos_parent_id_idx" ON "payload"."models_page_exterior_photos" USING btree ("_parent_id");
      CREATE INDEX "models_page_exterior_photos_image_idx" ON "payload"."models_page_exterior_photos" USING btree ("image_id");
      CREATE INDEX "models_page_interior_photos_order_idx" ON "payload"."models_page_interior_photos" USING btree ("_order");
      CREATE INDEX "models_page_interior_photos_parent_id_idx" ON "payload"."models_page_interior_photos" USING btree ("_parent_id");
      CREATE INDEX "models_page_interior_photos_image_idx" ON "payload"."models_page_interior_photos" USING btree ("image_id");
      CREATE INDEX "models_page_technology_features_order_idx" ON "payload"."models_page_technology_features" USING btree ("_order");
      CREATE INDEX "models_page_technology_features_parent_id_idx" ON "payload"."models_page_technology_features" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_hero_stats_order_idx" ON "payload"."_models_v_version_page_hero_stats" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_hero_stats_parent_id_idx" ON "payload"."_models_v_version_page_hero_stats" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_design_features_order_idx" ON "payload"."_models_v_version_page_design_features" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_design_features_parent_id_idx" ON "payload"."_models_v_version_page_design_features" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_stats_bar_order_idx" ON "payload"."_models_v_version_page_stats_bar" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_stats_bar_parent_id_idx" ON "payload"."_models_v_version_page_stats_bar" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_specs_order_idx" ON "payload"."_models_v_version_page_specs" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_specs_parent_id_idx" ON "payload"."_models_v_version_page_specs" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_exterior_photos_order_idx" ON "payload"."_models_v_version_page_exterior_photos" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_exterior_photos_parent_id_idx" ON "payload"."_models_v_version_page_exterior_photos" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_exterior_photos_image_idx" ON "payload"."_models_v_version_page_exterior_photos" USING btree ("image_id");
      CREATE INDEX "_models_v_version_page_interior_photos_order_idx" ON "payload"."_models_v_version_page_interior_photos" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_interior_photos_parent_id_idx" ON "payload"."_models_v_version_page_interior_photos" USING btree ("_parent_id");
      CREATE INDEX "_models_v_version_page_interior_photos_image_idx" ON "payload"."_models_v_version_page_interior_photos" USING btree ("image_id");
      CREATE INDEX "_models_v_version_page_technology_features_order_idx" ON "payload"."_models_v_version_page_technology_features" USING btree ("_order");
      CREATE INDEX "_models_v_version_page_technology_features_parent_id_idx" ON "payload"."_models_v_version_page_technology_features" USING btree ("_parent_id");
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_card_image_id_media_id_fk" FOREIGN KEY ("page_card_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_colour_preview_id_media_id_fk" FOREIGN KEY ("page_colour_preview_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_exterior_image_id_media_id_fk" FOREIGN KEY ("page_exterior_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_exterior_image_mobile_id_media_id_fk" FOREIGN KEY ("page_exterior_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_interior_image_id_media_id_fk" FOREIGN KEY ("page_interior_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_interior_image_mobile_id_media_id_fk" FOREIGN KEY ("page_interior_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_video_poster_id_media_id_fk" FOREIGN KEY ("page_video_poster_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."models" ADD CONSTRAINT "models_page_technology_image_id_media_id_fk" FOREIGN KEY ("page_technology_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_card_image_id_media_id_fk" FOREIGN KEY ("version_page_card_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_colour_preview_id_media_id_fk" FOREIGN KEY ("version_page_colour_preview_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_exterior_image_id_media_id_fk" FOREIGN KEY ("version_page_exterior_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_exterior_image_mobile_id_media_id_fk" FOREIGN KEY ("version_page_exterior_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_interior_image_id_media_id_fk" FOREIGN KEY ("version_page_interior_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_interior_image_mobile_id_media_id_fk" FOREIGN KEY ("version_page_interior_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_video_poster_id_media_id_fk" FOREIGN KEY ("version_page_video_poster_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."_models_v" ADD CONSTRAINT "_models_v_version_page_technology_image_id_media_id_fk" FOREIGN KEY ("version_page_technology_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      CREATE INDEX "models_page_page_card_image_idx" ON "payload"."models" USING btree ("page_card_image_id");
      CREATE INDEX "models_page_page_colour_preview_idx" ON "payload"."models" USING btree ("page_colour_preview_id");
      CREATE INDEX "models_page_page_exterior_image_idx" ON "payload"."models" USING btree ("page_exterior_image_id");
      CREATE INDEX "models_page_page_exterior_image_mobile_idx" ON "payload"."models" USING btree ("page_exterior_image_mobile_id");
      CREATE INDEX "models_page_page_interior_image_idx" ON "payload"."models" USING btree ("page_interior_image_id");
      CREATE INDEX "models_page_page_interior_image_mobile_idx" ON "payload"."models" USING btree ("page_interior_image_mobile_id");
      CREATE INDEX "models_page_page_video_poster_idx" ON "payload"."models" USING btree ("page_video_poster_id");
      CREATE INDEX "models_page_page_technology_image_idx" ON "payload"."models" USING btree ("page_technology_image_id");
      CREATE INDEX "_models_v_version_page_version_page_card_image_idx" ON "payload"."_models_v" USING btree ("version_page_card_image_id");
      CREATE INDEX "_models_v_version_page_version_page_colour_preview_idx" ON "payload"."_models_v" USING btree ("version_page_colour_preview_id");
      CREATE INDEX "_models_v_version_page_version_page_exterior_image_idx" ON "payload"."_models_v" USING btree ("version_page_exterior_image_id");
      CREATE INDEX "_models_v_version_page_version_page_exterior_image_mobil_idx" ON "payload"."_models_v" USING btree ("version_page_exterior_image_mobile_id");
      CREATE INDEX "_models_v_version_page_version_page_interior_image_idx" ON "payload"."_models_v" USING btree ("version_page_interior_image_id");
      CREATE INDEX "_models_v_version_page_version_page_interior_image_mobil_idx" ON "payload"."_models_v" USING btree ("version_page_interior_image_mobile_id");
      CREATE INDEX "_models_v_version_page_version_page_video_poster_idx" ON "payload"."_models_v" USING btree ("version_page_video_poster_id");
      CREATE INDEX "_models_v_version_page_version_page_technology_image_idx" ON "payload"."_models_v" USING btree ("version_page_technology_image_id");
  END IF;
END
$$;
`,
  // 2026-12: About and Contact page content fields (every heading, text and photo on both pages).
  `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."about_page"') IS NOT NULL
    AND to_regclass('"payload"."contact_info"') IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'payload' AND table_name = 'about_page' AND column_name = 'content_hero_eyebrow'
    ) THEN
    CREATE TYPE "payload"."enum_about_page_content_pillars_icon" AS ENUM('globe', 'eye', 'shield');
      CREATE TABLE "payload"."about_page_content_stats" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"value" varchar NOT NULL,
      	"label" varchar NOT NULL
      );
  
      CREATE TABLE "payload"."about_page_content_pillars" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"title" varchar NOT NULL,
      	"icon" "payload"."enum_about_page_content_pillars_icon" DEFAULT 'globe',
      	"body" varchar NOT NULL
      );
  
      CREATE TABLE "payload"."about_page_content_milestones" (
      	"_order" integer NOT NULL,
      	"_parent_id" integer NOT NULL,
      	"id" varchar PRIMARY KEY NOT NULL,
      	"year" varchar NOT NULL,
      	"title" varchar NOT NULL,
      	"body" varchar NOT NULL
      );
  
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_hero_eyebrow" varchar DEFAULT 'About IVM';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_hero_headline" varchar DEFAULT 'The Pride of African Roads';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_hero_text" varchar DEFAULT 'Nigeria’s first indigenous automobile manufacturer, building brand-new vehicles in Nnewi since 2007.';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_hero_image_id" integer;
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_hero_image_mobile_id" integer;
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_eyebrow" varchar DEFAULT 'Leadership';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_heading" varchar DEFAULT 'A message from our Chairman';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_text" varchar DEFAULT 'Hear IVM’s journey, key achievements and commitment to building vehicles Africans can be proud of - in his own words.';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_name" varchar DEFAULT 'Chief Dr. Innocent Ifediaso Chukwuma';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_title" varchar DEFAULT 'Founder & Chairman, Innoson Group';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_poster_id" integer;
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_chairman_video_url" varchar DEFAULT '/videos/home-showcase.mp4';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_eyebrow" varchar DEFAULT 'Our story';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_heading" varchar DEFAULT 'Made in Nigeria';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_beginning_heading" varchar DEFAULT 'In the beginning';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_beginning" varchar DEFAULT 'In 1978, Nnewi — a commercial town in eastern Nigeria — was the central hub for motorcycle importation. As it is today for tokunbo (foreign-used) cars, tokunbo motorcycles were the status quo.
  
      By 1987, a brand-new motorcycle sold for ₦150,000, while a tokunbo one sold for ₦90,000–₦100,000. That would have stayed the norm, but for a young Nigerian named Innocent Chukwuma, the founder of Innoson.
  
      Driven by his passion for people and a philosophy of cutting costs and passing the gain to customers, he pioneered the first made-in-Nigeria motorcycle brand, selling for as little as ₦60,000. By 2002, he had driven tokunbo motorcycles out of Nigeria.';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_present_heading" varchar DEFAULT 'The present';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_present" varchar DEFAULT 'Today we build durable, affordable brand-new vehicles for Africans — selling for close to the price of their tokunbo equivalents, and built to the standard of any foreign brand.
  
      The need is real: a 2015 PwC report found that for every new car on Nigerian roads, there were 131 used ones.';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_story_quote" varchar DEFAULT '“We’ve done it before for motorcycles. We are doing it again for automobiles.”';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_why_eyebrow" varchar DEFAULT 'Why we exist';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_why_heading" varchar DEFAULT 'To end Africa’s reliance on tokunbo, by building brand-new vehicles here.';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_why_image_id" integer;
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_why_image_mobile_id" integer;
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_pillars_eyebrow" varchar DEFAULT 'What drives us';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_pillars_heading" varchar DEFAULT 'Built for African roads';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_milestones_eyebrow" varchar DEFAULT 'Milestones';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_milestones_heading" varchar DEFAULT 'Our journey so far';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_cta_heading" varchar DEFAULT 'Drive something made at home';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_cta_text" varchar DEFAULT 'Explore the range, or visit a showroom near you.';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_cta_primary_label" varchar DEFAULT 'Explore Vehicles';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_cta_primary_href" varchar DEFAULT '/vehicles';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_cta_secondary_label" varchar DEFAULT 'Find a Showroom';
      ALTER TABLE "payload"."about_page" ADD COLUMN "content_cta_secondary_href" varchar DEFAULT '/contact#showrooms';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_hero_eyebrow" varchar DEFAULT 'Contact';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_hero_heading" varchar DEFAULT 'We’re here to help';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_hero_text" varchar DEFAULT 'Questions about a vehicle, a quote or a service visit? Talk to the team that builds them.';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_hero_image_id" integer;
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_hero_image_mobile_id" integer;
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_hero_image_alt" varchar DEFAULT 'IVM fleet vehicles in the factory yard';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_get_in_touch_heading" varchar DEFAULT 'Get in touch';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_get_in_touch_text" varchar DEFAULT 'Call, email or send us a message. For showroom visits, see the locations below.';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_phones_label" varchar DEFAULT 'Sales lines';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_email_label" varchar DEFAULT 'Email';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_address_label" varchar DEFAULT 'Factory & head office';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_form_heading" varchar DEFAULT 'Send us a message';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_form_button_label" varchar DEFAULT 'Send message';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_form_note" varchar DEFAULT 'By sending this form you agree to be contacted by IVM about your enquiry.';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_showrooms_eyebrow" varchar DEFAULT 'Showrooms & service centres';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_showrooms_heading" varchar DEFAULT 'Visit us';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_factory_kind" varchar DEFAULT 'Factory & head office';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_factory_city" varchar DEFAULT 'Nnewi';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_factory_state" varchar DEFAULT 'Anambra';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_factory_phone" varchar DEFAULT '0805 445 9560';
      ALTER TABLE "payload"."contact_info" ADD COLUMN "content_follow_heading" varchar DEFAULT 'Follow IVM';
      ALTER TABLE "payload"."about_page_content_stats" ADD CONSTRAINT "about_page_content_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."about_page"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."about_page_content_pillars" ADD CONSTRAINT "about_page_content_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."about_page"("id") ON DELETE cascade ON UPDATE no action;
      ALTER TABLE "payload"."about_page_content_milestones" ADD CONSTRAINT "about_page_content_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."about_page"("id") ON DELETE cascade ON UPDATE no action;
      CREATE INDEX "about_page_content_stats_order_idx" ON "payload"."about_page_content_stats" USING btree ("_order");
      CREATE INDEX "about_page_content_stats_parent_id_idx" ON "payload"."about_page_content_stats" USING btree ("_parent_id");
      CREATE INDEX "about_page_content_pillars_order_idx" ON "payload"."about_page_content_pillars" USING btree ("_order");
      CREATE INDEX "about_page_content_pillars_parent_id_idx" ON "payload"."about_page_content_pillars" USING btree ("_parent_id");
      CREATE INDEX "about_page_content_milestones_order_idx" ON "payload"."about_page_content_milestones" USING btree ("_order");
      CREATE INDEX "about_page_content_milestones_parent_id_idx" ON "payload"."about_page_content_milestones" USING btree ("_parent_id");
      ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_content_hero_image_id_media_id_fk" FOREIGN KEY ("content_hero_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_content_hero_image_mobile_id_media_id_fk" FOREIGN KEY ("content_hero_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_content_chairman_poster_id_media_id_fk" FOREIGN KEY ("content_chairman_poster_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_content_why_image_id_media_id_fk" FOREIGN KEY ("content_why_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_content_why_image_mobile_id_media_id_fk" FOREIGN KEY ("content_why_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."contact_info" ADD CONSTRAINT "contact_info_content_hero_image_id_media_id_fk" FOREIGN KEY ("content_hero_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      ALTER TABLE "payload"."contact_info" ADD CONSTRAINT "contact_info_content_hero_image_mobile_id_media_id_fk" FOREIGN KEY ("content_hero_image_mobile_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
      CREATE INDEX "about_page_content_content_hero_image_idx" ON "payload"."about_page" USING btree ("content_hero_image_id");
      CREATE INDEX "about_page_content_content_hero_image_mobile_idx" ON "payload"."about_page" USING btree ("content_hero_image_mobile_id");
      CREATE INDEX "about_page_content_content_chairman_poster_idx" ON "payload"."about_page" USING btree ("content_chairman_poster_id");
      CREATE INDEX "about_page_content_content_why_image_idx" ON "payload"."about_page" USING btree ("content_why_image_id");
      CREATE INDEX "about_page_content_content_why_image_mobile_idx" ON "payload"."about_page" USING btree ("content_why_image_mobile_id");
      CREATE INDEX "contact_info_content_content_hero_image_idx" ON "payload"."contact_info" USING btree ("content_hero_image_id");
      CREATE INDEX "contact_info_content_content_hero_image_mobile_idx" ON "payload"."contact_info" USING btree ("content_hero_image_mobile_id");
  END IF;
END
$$;
`,
  // Vehicle page "Labels & buttons" tab (section names, headings, button text).
  `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."models"') IS NOT NULL
    AND to_regclass('"payload"."_models_v"') IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'payload' AND table_name = 'models' AND column_name = 'page_label_nav_colours'
    ) THEN
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_nav_colours" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_nav_overview" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_nav_exterior" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_nav_interior" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_nav_video" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_nav_technology" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_colours_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_colours_heading" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_colours_note" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_overview_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_design_title" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_specs_title" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_technology_title" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_technology_eyebrow" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_order_button" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_test_drive_button" varchar;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_label_brochure_button" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_nav_colours" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_nav_overview" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_nav_exterior" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_nav_interior" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_nav_video" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_nav_technology" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_colours_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_colours_heading" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_colours_note" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_overview_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_design_title" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_specs_title" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_technology_title" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_technology_eyebrow" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_order_button" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_test_drive_button" varchar;
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_label_brochure_button" varchar;
  END IF;
END
$$;
`,
  // Vehicle page "Show / hide sections" tab (which screens each block shows on).
  `
DO $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('innoson:home_page_schema'));
  IF to_regclass('"payload"."models"') IS NOT NULL
    AND to_regclass('"payload"."_models_v"') IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'payload' AND table_name = '_models_v' AND column_name = 'version_page_show_order'
    ) THEN
      IF to_regtype('"payload"."enum_models_page_show_colours"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_colours" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_colours"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_colours" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_colours" "payload"."enum_models_page_show_colours" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_colours" "payload"."enum__models_v_version_page_show_colours" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_overview"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_overview" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_overview"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_overview" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_overview" "payload"."enum_models_page_show_overview" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_overview" "payload"."enum__models_v_version_page_show_overview" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_design"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_design" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_design"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_design" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_design" "payload"."enum_models_page_show_design" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_design" "payload"."enum__models_v_version_page_show_design" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_specs"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_specs" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_specs"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_specs" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_specs" "payload"."enum_models_page_show_specs" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_specs" "payload"."enum__models_v_version_page_show_specs" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_technology_tab"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_technology_tab" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_technology_tab"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_technology_tab" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_technology_tab" "payload"."enum_models_page_show_technology_tab" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_technology_tab" "payload"."enum__models_v_version_page_show_technology_tab" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_stats_bar"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_stats_bar" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_stats_bar"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_stats_bar" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_stats_bar" "payload"."enum_models_page_show_stats_bar" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_stats_bar" "payload"."enum__models_v_version_page_show_stats_bar" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_exterior"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_exterior" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_exterior"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_exterior" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_exterior" "payload"."enum_models_page_show_exterior" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_exterior" "payload"."enum__models_v_version_page_show_exterior" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_interior"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_interior" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_interior"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_interior" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_interior" "payload"."enum_models_page_show_interior" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_interior" "payload"."enum__models_v_version_page_show_interior" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_video"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_video" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_video"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_video" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_video" "payload"."enum_models_page_show_video" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_video" "payload"."enum__models_v_version_page_show_video" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_technology"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_technology" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_technology"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_technology" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_technology" "payload"."enum_models_page_show_technology" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_technology" "payload"."enum__models_v_version_page_show_technology" DEFAULT 'all';
      IF to_regtype('"payload"."enum_models_page_show_order"') IS NULL THEN
        CREATE TYPE "payload"."enum_models_page_show_order" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      IF to_regtype('"payload"."enum__models_v_version_page_show_order"') IS NULL THEN
        CREATE TYPE "payload"."enum__models_v_version_page_show_order" AS ENUM('all', 'desktop', 'mobile', 'hidden');
      END IF;
      ALTER TABLE "payload"."models" ADD COLUMN IF NOT EXISTS "page_show_order" "payload"."enum_models_page_show_order" DEFAULT 'all';
      ALTER TABLE "payload"."_models_v" ADD COLUMN IF NOT EXISTS "version_page_show_order" "payload"."enum__models_v_version_page_show_order" DEFAULT 'all';
  END IF;
END
$$;
`,
]

export async function ensureHomePageSchema(payload: Payload): Promise<void> {
  try {
    const db = payload.db as unknown as { drizzle?: { execute: (q: unknown) => Promise<unknown> } }
    if (!db.drizzle) return
    await db.drizzle.execute(sql.raw(CREATE_HOME_PAGE_SCHEMA))
    for (const upgrade of UPGRADES) await db.drizzle.execute(sql.raw(upgrade))
  } catch (err) {
    payload.logger.error({ err, msg: '[home] Could not create the Homepage tables' })
  }
}
