CREATE TYPE "public"."alignment_type" AS ENUM('strongly aligned', 'aligned', 'misaligned', 'strongly misaligned');--> statement-breakpoint
CREATE TABLE "companies" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "company_sdg_alignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_id" varchar(50) NOT NULL,
	"sdg_id" varchar(50) NOT NULL,
	"positive_exposure" numeric(5, 2) NOT NULL,
	"negative_exposure" numeric(5, 2) NOT NULL,
	"score" numeric(5, 2) NOT NULL,
	"calculated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_alignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" varchar(50) NOT NULL,
	"sdg_id" varchar(50) NOT NULL,
	"alignment" "alignment_type" NOT NULL,
	"rationale" text
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"parent_id" varchar(50)
);
--> statement-breakpoint
CREATE TABLE "revenue_mix" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_id" varchar(50) NOT NULL,
	"product_id" varchar(50) NOT NULL,
	"revenue_share" numeric(5, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sdgs" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text
);
--> statement-breakpoint
ALTER TABLE "company_sdg_alignments" ADD CONSTRAINT "company_sdg_alignments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "company_sdg_alignments" ADD CONSTRAINT "company_sdg_alignments_sdg_id_sdgs_id_fk" FOREIGN KEY ("sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_alignments" ADD CONSTRAINT "product_alignments_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_alignments" ADD CONSTRAINT "product_alignments_sdg_id_sdgs_id_fk" FOREIGN KEY ("sdg_id") REFERENCES "public"."sdgs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "revenue_mix" ADD CONSTRAINT "revenue_mix_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "revenue_mix" ADD CONSTRAINT "revenue_mix_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_company_sdg_alignments_company_id" ON "company_sdg_alignments" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_company_sdg_alignments_sdg_id" ON "company_sdg_alignments" USING btree ("sdg_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_company_sdg_alignments_company_sdg" ON "company_sdg_alignments" USING btree ("company_id","sdg_id");--> statement-breakpoint
CREATE INDEX "idx_product_alignments_product_id" ON "product_alignments" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "idx_product_alignments_sdg_id" ON "product_alignments" USING btree ("sdg_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_product_alignments_product_sdg" ON "product_alignments" USING btree ("product_id","sdg_id");--> statement-breakpoint
CREATE INDEX "idx_products_parent_id" ON "products" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "idx_revenue_mix_company_id" ON "revenue_mix" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "idx_revenue_mix_product_id" ON "revenue_mix" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_revenue_mix_company_product" ON "revenue_mix" USING btree ("company_id","product_id");