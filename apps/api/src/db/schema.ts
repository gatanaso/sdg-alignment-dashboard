import {
  pgEnum,
  pgTable,
  serial,
  text,
  varchar,
  decimal,
  index,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// enum for alignment types
export const alignmentEnum = pgEnum('alignment_type', [
  'strongly aligned',
  'aligned',
  'misaligned',
  'strongly misaligned',
]);

// SDGs table
export const sdgs = pgTable('sdgs', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
});

// Products table
export const products = pgTable(
  'products',
  {
    id: varchar('id', { length: 50 }).primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    parentId: varchar('parent_id', { length: 50 }), // self referencing hierarchy
  },
  (table) => [index('idx_products_parent_id').on(table.parentId)],
);

// Product-SDG Alignments table
export const productAlignments = pgTable(
  'product_alignments',
  {
    id: serial('id').primaryKey(),
    productId: varchar('product_id', { length: 50 })
      .references(() => products.id)
      .notNull(),
    sdgId: varchar('sdg_id', { length: 50 })
      .references(() => sdgs.id)
      .notNull(),
    alignment: alignmentEnum('alignment').notNull(),
    rationale: text('rationale'),
  },
  (table) => [
    index('idx_product_alignments_product_id').on(table.productId),
    index('idx_product_alignments_sdg_id').on(table.sdgId),
    uniqueIndex('idx_product_alignments_product_sdg').on(
      table.productId,
      table.sdgId,
    ),
  ],
);

// Companies table
export const companies = pgTable('companies', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
});

// Revenue mix (company - product relationship)
export const revenueMix = pgTable(
  'revenue_mix',
  {
    id: serial('id').primaryKey(),
    companyId: varchar('company_id', { length: 50 })
      .references(() => companies.id)
      .notNull(),
    productId: varchar('product_id', { length: 50 })
      .references(() => products.id)
      .notNull(),
    revenueShare: decimal('revenue_share', {
      precision: 5,
      scale: 2,
    }).notNull(),
  },
  (table) => [
    index('idx_revenue_mix_company_id').on(table.companyId),
    index('idx_revenue_mix_product_id').on(table.productId),
    uniqueIndex('idx_revenue_mix_company_product').on(
      table.companyId,
      table.productId,
    ),
  ],
);

// Pre-calculated Company-SDG Alignments table
export const companySdgAlignments = pgTable(
  'company_sdg_alignments',
  {
    id: serial('id').primaryKey(),
    companyId: varchar('company_id', { length: 50 })
      .references(() => companies.id)
      .notNull(),
    sdgId: varchar('sdg_id', { length: 50 })
      .references(() => sdgs.id)
      .notNull(),
    positiveExposure: decimal('positive_exposure', {
      precision: 5,
      scale: 2,
    }).notNull(),
    negativeExposure: decimal('negative_exposure', {
      precision: 5,
      scale: 2,
    }).notNull(),
    score: decimal('score', {
      precision: 5,
      scale: 2,
    }).notNull(),
    calculatedAt: timestamp('calculated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_company_sdg_alignments_company_id').on(table.companyId),
    index('idx_company_sdg_alignments_sdg_id').on(table.sdgId),
    uniqueIndex('idx_company_sdg_alignments_company_sdg').on(
      table.companyId,
      table.sdgId,
    ),
  ],
);
