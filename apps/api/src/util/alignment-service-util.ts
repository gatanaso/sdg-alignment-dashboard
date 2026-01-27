import type {
  RevenueMixItem,
  AlignmentLevel,
  ProductSdgAlignment,
  CompanySdgAlignment,
} from '@sdg-alignment/shared-types';

// Resolve product alignment
export function resolveProductAlignment(
  productId: string,
  productMap: Map<
    string,
    { parentId: string | null; alignment: ProductSdgAlignment[] }
  >,
  productAlignmentMap: Map<string, ProductSdgAlignment[]>,
): void {
  const visited: string[] = [];
  let currentId: string | null = productId;

  while (currentId) {
    // check cache first
    if (productAlignmentMap.has(currentId)) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const alignment = productAlignmentMap.get(currentId)!;
      visited.forEach((id) => productAlignmentMap.set(id, alignment));
      return;
    }

    const product = productMap.get(currentId);
    if (!product) break;

    // mark as visited
    visited.push(currentId);

    if (product.alignment && product.alignment.length > 0) {
      // found alignment, cache for all visited
      visited.forEach((id) => productAlignmentMap.set(id, product.alignment));
      return;
    }

    currentId = product.parentId;
  }

  // No alignment found
  visited.forEach((id) => productAlignmentMap.set(id, []));
  return;
}

// Calculate SDG alignments for a company based on revenue mix and product alignments
export function calculateCompanySdgAlignments(
  productAlignmentMap: Map<string, ProductSdgAlignment[]>,
  revenueMixList: RevenueMixItem[],
): CompanySdgAlignment[] {
  const sdgAlignments = new Map<string, CompanySdgAlignment>();

  revenueMixList.forEach((revenueMixItem: RevenueMixItem) => {
    const productAlignment = productAlignmentMap.get(revenueMixItem.productId);
    if (!productAlignment) return;

    productAlignment.forEach((alignmentItem) => {
      const { sdgId, alignment } = alignmentItem;

      let sdgAlignment = sdgAlignments.get(sdgId);
      if (!sdgAlignment) {
        sdgAlignment = {
          sdgId,
          positiveExposure: 0,
          negativeExposure: 0,
          score: 0,
        };

        sdgAlignments.set(sdgId, sdgAlignment);
      }

      const weight = getAlignmentWeight(alignment);
      if (weight > 0) {
        sdgAlignment.positiveExposure += revenueMixItem.revenueShare;
      } else {
        sdgAlignment.negativeExposure += revenueMixItem.revenueShare;
      }
      sdgAlignment.score += revenueMixItem.revenueShare * weight;
    });
  });

  return Array.from(sdgAlignments.values());
}

export function getAlignmentWeight(alignment: AlignmentLevel): number {
  switch (alignment) {
    case 'strongly aligned':
      return 1.0;
    case 'aligned':
      return 0.5;
    case 'misaligned':
      return -0.5;
    case 'strongly misaligned':
      return -1.0;
    default:
      return 0;
  }
}

export function getAssessment(score: number): string {
  if (score > 0.5) {
    return 'Strongly Contributing';
  } else if (score > 0) {
    return 'Contributing';
  } else if (score > -0.5) {
    return 'Harming';
  } else {
    return 'Strongly Harming';
  }
}

export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}
