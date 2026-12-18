export type TirthStatus = "draft" | "published" | "archived";

export interface TirthImage {
  url: string;
  publicId?: string;
  altText?: string;
}

export interface TirthAartiSlot {
  name: string;
  time: string;
}

export interface TirthHowToReach {
  air?: string;
  rail?: string;
  road?: string;
}

export interface TirthDestination {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  tagline: string;
  description: string;
  mantra: string;
  mainDeity: string;
  templeName: string;
  location: string;
  state: string;
  river: string;
  jyotirlingaInfo: string;
  archakaTrust: string;
  heroImage: TirthImage | null;
  galleryImages: TirthImage[];
  colorTheme: string;
  iconName: string;
  templesCount: number;
  pilgrimCountYearly: string;
  darshanTimings: string;
  aartiSchedule: TirthAartiSlot[];
  howToReach: TirthHowToReach;
  prasadHighlights: string[];
  pujaHref: string;
  chadhavaHref: string;
  status: TirthStatus;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  pageMetadata?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
  archivedAt?: string | null;
}

export interface TirthDestinationInput {
  id?: string;
  slug: string;
  name: string;
  hindiName?: string;
  tagline?: string;
  description?: string;
  mantra?: string;
  mainDeity?: string;
  templeName?: string;
  location?: string;
  state?: string;
  river?: string;
  jyotirlingaInfo?: string;
  archakaTrust?: string;
  heroImage?: TirthImage | null;
  galleryImages?: TirthImage[];
  colorTheme?: string;
  iconName?: string;
  templesCount?: number;
  pilgrimCountYearly?: string;
  darshanTimings?: string;
  aartiSchedule?: TirthAartiSlot[];
  howToReach?: TirthHowToReach;
  prasadHighlights?: string[];
  pujaHref?: string;
  chadhavaHref?: string;
  status: TirthStatus;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  pageMetadata?: Record<string, unknown>;
}

export interface TirthListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TirthStatus | "";
  includeArchived?: boolean;
}

export interface TirthListResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: TirthDestination[];
}

export interface TirthBulkResponse {
  success: boolean;
  createdCount: number;
  updatedCount: number;
  errorCount: number;
  results: Array<{ index: number; action: "created" | "updated"; data: TirthDestination }>;
  errors: Array<{
    index: number;
    slug?: string | null;
    message: string;
    errors?: Array<{ field: string; message: string }>;
  }>;
}
