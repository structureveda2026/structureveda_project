export type PrasadStatus = "draft" | "published" | "archived";

export interface PrasadImage {
  url: string;
  altText: string;
  publicId?: string;
}

export interface PrasadInclusion {
  title: string;
  desc: string;
  icon?: string;
}

export interface PrasadProduct {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  originalPrice: number | null;
  status: PrasadStatus;
  isActive: boolean;
  stock: number;
  category: string;
  destination: string;
  templeName: string;
  hindiTempleName: string;
  deity: string;
  mainImage: PrasadImage | null;
  galleryImages: PrasadImage[];
  packageWeight: string;
  shelfLifeDays: number | null;
  inclusions: PrasadInclusion[];
  spiritualSignificance: string;
  sourcingDetails: string;
  badge: string | null;
  displayOrder: number;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  pageMetadata: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
  archivedAt?: string | null;
  images?: string[];
  inStock?: boolean;
  seo?: {
    title?: string | null;
    description?: string | null;
    metadata?: Record<string, unknown>;
  };
}

export type PrasadProductInput = Partial<Omit<
  PrasadProduct,
  "id" | "createdAt" | "updatedAt" | "archivedAt" | "images" | "inStock" | "seo"
>> & { id?: string };

export interface PrasadListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PrasadStatus;
  destination?: string;
  category?: string;
  isActive?: boolean;
  includeArchived?: boolean;
}

export interface PrasadListResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: PrasadProduct[];
}

export interface PrasadBulkResponse {
  success: boolean;
  created: number;
  updated: number;
  data: PrasadProduct[];
}

export interface PrasadUploadedImage {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}
