import { desc, eq, sql } from 'drizzle-orm';

import {
  db,
  companies,
  products,
  productAlignments,
  revenueMix,
  companySdgAlignments,
} from '../db';

import {
  calculateCompanySdgAlignments,
  chunk,
  resolveProductAlignment,
} from '../util/alignment-service-util';

import type {
  RevenueMixItem,
  ProductSdgAlignment,
  CompanySdgAlignmentRow,
  CompanySdgAlignment,
} from '@sdg-alignment/shared-types';

const BATCH_SIZE = 5; // number of companies in batch
const CONCURRENT_BATCHES = 2; // number of concurrent batches

// Get company alignments from pre-computed table
export async function getCompanyAlignments(
  companyId: string,
): Promise<Array<CompanySdgAlignment>> {
  const results = await db
    .select()
    .from(companySdgAlignments)
    .where(eq(companySdgAlignments.companyId, companyId))
    .orderBy(desc(companySdgAlignments.score));

  return results.map((result) => ({
    sdgId: result.sdgId,
    positiveExposure: parseFloat(result.positiveExposure),
    negativeExposure: parseFloat(result.negativeExposure),
    score: parseFloat(result.score),
  }));
}

// Build product alignment map
async function buildProductAlignmentMap(): Promise<
  Map<string, ProductSdgAlignment[]>
> {
  const productAlignmentDbData = await db
    .select({
      productId: products.id,
      parentId: products.parentId,
      sdgId: productAlignments.sdgId,
      alignment: productAlignments.alignment,
      rationale: productAlignments.rationale,
    })
    .from(products)
    .leftJoin(productAlignments, eq(products.id, productAlignments.productId));

  // Build the product map
  const productMap = new Map<
    string,
    { parentId: string | null; alignment: ProductSdgAlignment[] }
  >();

  for (const row of productAlignmentDbData) {
    let product = productMap.get(row.productId);

    if (!product) {
      product = {
        parentId: row.parentId,
        alignment: [],
      };

      productMap.set(row.productId, product);
    }

    if (row.sdgId && row.alignment) {
      product.alignment.push({
        sdgId: row.sdgId,
        alignment: row.alignment,
        rationale: row.rationale ?? '',
      });
    }
  }

  // build the product alignment map
  const productAlignmentMap = new Map<string, ProductSdgAlignment[]>();
  for (const productId of productMap.keys()) {
    // mutates the productAlignmentMap
    resolveProductAlignment(productId, productMap, productAlignmentMap);
  }

  return productAlignmentMap;
}

// Build company revenue mix map
async function buildCompanyRevenueMixMap(): Promise<
  Map<string, RevenueMixItem[]>
> {
  const revenueMixDbData = await db.select().from(revenueMix);

  const revenueMixMap = new Map<string, RevenueMixItem[]>();
  for (const row of revenueMixDbData) {
    let items = revenueMixMap.get(row.companyId);

    if (!items) {
      items = [];
      revenueMixMap.set(row.companyId, items);
    }

    items.push({
      productId: row.productId,
      revenueShare: parseFloat(row.revenueShare),
    });
  }

  return revenueMixMap;
}

// Calculate alignments for all companies
export async function calculateAllCompanyAlignments(): Promise<void> {
  // build product alignment map
  const productAlignmentMap = await buildProductAlignmentMap();

  // build company revenue mix map
  const revenueMixMap = await buildCompanyRevenueMixMap();

  // get all company IDs
  const allCompanyIds = await db.select({ id: companies.id }).from(companies);
  const companyIds = allCompanyIds.map((c) => c.id);

  // split and process in batches
  const batches = chunk(companyIds, BATCH_SIZE);

  for (let i = 0; i < batches.length; i += CONCURRENT_BATCHES) {
    const concurrentBatches = batches.slice(i, i + CONCURRENT_BATCHES);

    await Promise.allSettled(
      concurrentBatches.map((batch) =>
        calculateAndStoreCompanyAlignments(
          batch,
          productAlignmentMap,
          revenueMixMap,
        ),
      ),
    );
  }
}

async function calculateAndStoreCompanyAlignments(
  companyIds: string[],
  productAlignmentMap: Map<string, ProductSdgAlignment[]>,
  revenueMixMap: Map<string, RevenueMixItem[]>,
): Promise<void> {
  const companyAlignmentResults: Array<CompanySdgAlignmentRow> = [];

  // calculate alignments for all companies in this batch
  for (const companyId of companyIds) {
    const revenueMixItems = revenueMixMap.get(companyId);
    if (!revenueMixItems || revenueMixItems.length === 0) continue;

    // calculate alignments
    const sdgAlignments = calculateCompanySdgAlignments(
      productAlignmentMap,
      revenueMixItems,
    );

    for (const alignment of sdgAlignments) {
      companyAlignmentResults.push({
        companyId,
        sdgId: alignment.sdgId,
        positiveExposure: alignment.positiveExposure.toString(),
        negativeExposure: alignment.negativeExposure.toString(),
        score: alignment.score.toString(),
      });
    }
  }

  if (companyAlignmentResults.length === 0) return;

  // update alignments in the database
  await db
    .insert(companySdgAlignments)
    .values(companyAlignmentResults)
    .onConflictDoUpdate({
      target: [companySdgAlignments.companyId, companySdgAlignments.sdgId],
      set: {
        positiveExposure: sql`excluded.positive_exposure`,
        negativeExposure: sql`excluded.negative_exposure`,
        score: sql`excluded.score`,
        calculatedAt: sql`now()`,
      },
    });
}
