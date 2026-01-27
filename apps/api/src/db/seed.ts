import { config } from 'dotenv';
config({ path: 'apps/api/.env' });

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  db,
  sdgs,
  products,
  productAlignments,
  companies,
  revenueMix,
} from './index';
import { calculateAllCompanyAlignments } from '../services/alignment-service';

// Load seed data from JSON files
const dataDir = join(__dirname, '../../data');

const sdgsData = JSON.parse(readFileSync(join(dataDir, 'sdgs.json'), 'utf-8'));
const productsData = JSON.parse(
  readFileSync(join(dataDir, 'products.json'), 'utf-8'),
);
const companiesData = JSON.parse(
  readFileSync(join(dataDir, 'companies.json'), 'utf-8'),
);

async function seed() {
  console.log('Seeding database...');

  // Clear existing data
  console.log('Clearing existing data...');
  await db.delete(productAlignments);
  await db.delete(revenueMix);
  await db.delete(products);
  await db.delete(companies);
  await db.delete(sdgs);

  // Insert SDGs
  console.log('Inserting SDGs...');
  for (const sdg of sdgsData) {
    await db.insert(sdgs).values({
      id: sdg.id,
      name: sdg.name,
      description: sdg.description,
    });
  }

  // Insert Products
  console.log('Inserting Products...');
  for (const product of productsData) {
    await db.insert(products).values({
      id: product.id,
      name: product.name,
      parentId: product.parentId || null,
    });

    // Insert Product Alignments
    if (!product.alignment) continue;

    for (const alignment of product.alignment) {
      await db.insert(productAlignments).values({
        productId: product.id,
        sdgId: alignment.sdgId,
        alignment: alignment.alignment as
          | 'strongly aligned'
          | 'aligned'
          | 'misaligned'
          | 'strongly misaligned',
        rationale: alignment.rationale,
      });
    }
  }

  // Insert Companies
  console.log('Inserting Companies...');
  for (const company of companiesData) {
    await db.insert(companies).values({
      id: company.id,
      name: company.name,
      description: company.description,
    });

    // Insert Revenue Mix
    if (!company.revenueMix) continue;

    for (const revenue of company.revenueMix) {
      await db.insert(revenueMix).values({
        companyId: company.id,
        productId: revenue.productId,
        revenueShare: String(revenue.revenueShare),
      });
    }
  }

  // Pre-calculate all alignments
  console.log('Calculating SDG alignments...');
  await calculateAllCompanyAlignments();

  console.log('Seeding done!');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Error seeding database:', error);
  process.exit(1);
});
