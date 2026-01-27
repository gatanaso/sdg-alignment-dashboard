export interface Sdg {
  id: string;
  name: string;
  description: string;
}

export type AlignmentLevel =
  | 'strongly aligned'
  | 'aligned'
  | 'misaligned'
  | 'strongly misaligned';

export interface ProductEntity {
  id: string;
  name: string;
  parentId: string | null;
}

export interface ProductWithAlignments extends ProductEntity {
  alignments: ProductSdgAlignment[];
}

export interface ProductSdgAlignment {
  sdgId: string;
  alignment: AlignmentLevel;
  rationale: string;
}

export interface CompanyEntity {
  id: string;
  name: string;
  description: string;
}

export interface CompanyWithRevenueMix extends CompanyEntity {
  revenueMix: RevenueMixItem[];
}

export interface RevenueMixItem {
  productId: string;
  revenueShare: number;
}

export interface CompanySdgAlignment {
  sdgId: string;
  positiveExposure: number;
  negativeExposure: number;
  score: number;
}

export interface CompanySdgAlignmentRow {
  companyId: string;
  sdgId: string;
  positiveExposure: string;
  negativeExposure: string;
  score: string;
  calculatedAt?: Date;
}
