import api from "@/services/api";
import { validateImageFile } from "@/services/mediaUploadService";
import type {
  PrasadBulkResponse,
  PrasadImage,
  PrasadListParams,
  PrasadListResponse,
  PrasadProduct,
  PrasadProductInput,
  PrasadUploadedImage,
} from "../types/prasad.types";

const BASE_PATH = "/admin/veda-tirth/prasad";

const ensureSuccess = <T extends { success?: boolean; message?: string }>(
  response: T,
): T => {
  if (!response?.success) {
    throw new Error(response?.message || "The Prasad API returned an unsuccessful response.");
  }
  return response;
};

const queryString = (params: PrasadListParams) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== "undefined" && value !== "") search.set(key, String(value));
  }
  return search.toString();
};

export const toPrasadInput = (
  product: PrasadProduct,
  overrides: Partial<PrasadProductInput> = {},
): PrasadProductInput => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  hindiName: product.hindiName,
  shortDescription: product.shortDescription,
  fullDescription: product.fullDescription,
  price: product.price,
  originalPrice: product.originalPrice,
  status: product.status,
  isActive: product.isActive,
  stock: product.stock,
  category: product.category,
  destination: product.destination,
  templeName: product.templeName,
  hindiTempleName: product.hindiTempleName,
  deity: product.deity,
  mainImage: product.mainImage,
  galleryImages: product.galleryImages || [],
  packageWeight: product.packageWeight,
  shelfLifeDays: product.shelfLifeDays,
  inclusions: product.inclusions || [],
  spiritualSignificance: product.spiritualSignificance,
  sourcingDetails: product.sourcingDetails,
  badge: product.badge,
  displayOrder: product.displayOrder,
  isFeatured: product.isFeatured,
  seoTitle: product.seoTitle ?? product.seo?.title ?? null,
  seoDescription: product.seoDescription ?? product.seo?.description ?? null,
  pageMetadata: product.pageMetadata ?? product.seo?.metadata ?? {},
  ...overrides,
});

export const prasadAdminService = {
  async list(params: PrasadListParams = {}): Promise<PrasadListResponse> {
    const query = queryString(params);
    const response = await api.get(`${BASE_PATH}${query ? `?${query}` : ""}`);
    return ensureSuccess(response as PrasadListResponse);
  },

  async all(params: PrasadListParams = {}): Promise<PrasadProduct[]> {
    const products: PrasadProduct[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const response = await this.list({
        ...params,
        page,
        limit: 100,
        includeArchived: true,
      });
      products.push(...response.data);
      totalPages = response.totalPages;
      page += 1;
    } while (page <= totalPages);
    return products;
  },

  async get(id: string): Promise<PrasadProduct> {
    const response = await api.get(`${BASE_PATH}/${encodeURIComponent(id)}`);
    const result = ensureSuccess(response as { success?: boolean; message?: string; data?: PrasadProduct });
    if (!result.data) throw new Error("The Prasad API returned no product details.");
    return result.data;
  },

  async create(payload: Omit<PrasadProductInput, "id">): Promise<PrasadProduct> {
    const response = await api.post(BASE_PATH, payload);
    const result = ensureSuccess(response as { success?: boolean; message?: string; data?: PrasadProduct });
    if (!result.data) throw new Error("The Prasad API did not return the created product.");
    return result.data;
  },

  async update(id: string, payload: Partial<PrasadProductInput>): Promise<PrasadProduct> {
    const response = await api.put(`${BASE_PATH}/${encodeURIComponent(id)}`, payload);
    const result = ensureSuccess(response as { success?: boolean; message?: string; data?: PrasadProduct });
    if (!result.data) throw new Error("The Prasad API did not return the updated product.");
    return result.data;
  },

  async bulkUpsert(items: PrasadProductInput[]): Promise<PrasadBulkResponse> {
    const response = await api.put(`${BASE_PATH}/bulk`, { items });
    return ensureSuccess(response as PrasadBulkResponse);
  },

  async publish(id: string): Promise<PrasadProduct> {
    const response = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/publish`, {});
    const result = ensureSuccess(response as { success?: boolean; message?: string; data?: PrasadProduct });
    if (!result.data) throw new Error("The Prasad API did not return the published product.");
    return result.data;
  },

  async unpublish(id: string): Promise<PrasadProduct> {
    const response = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/unpublish`, {});
    const result = ensureSuccess(response as { success?: boolean; message?: string; data?: PrasadProduct });
    if (!result.data) throw new Error("The Prasad API did not return the unpublished product.");
    return result.data;
  },

  async setFeatured(id: string, isFeatured: boolean): Promise<PrasadProduct> {
    const response = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/feature`, { isFeatured });
    const result = ensureSuccess(response as { success?: boolean; message?: string; data?: PrasadProduct });
    if (!result.data) throw new Error("The Prasad API did not return the updated feature status.");
    return result.data;
  },

  async archive(id: string): Promise<void> {
    const response = await api.del(`${BASE_PATH}/${encodeURIComponent(id)}`);
    ensureSuccess(response as { success?: boolean; message?: string });
  },

  async reorder(items: Array<{ id: string; displayOrder: number }>): Promise<void> {
    const response = await api.put(`${BASE_PATH}/reorder`, { items });
    ensureSuccess(response as { success?: boolean; message?: string });
  },

  async uploadImage(file: File): Promise<PrasadUploadedImage> {
    validateImageFile(file);
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.upload(`${BASE_PATH}/images`, formData);
    const result = ensureSuccess(response as {
      success?: boolean;
      message?: string;
      data?: PrasadUploadedImage;
    });
    if (!result.data?.url || !result.data.publicId) {
      throw new Error("The image upload response is incomplete.");
    }
    return result.data;
  },

  imageFromUpload(uploaded: PrasadUploadedImage, altText: string): PrasadImage {
    return {
      url: uploaded.url,
      publicId: uploaded.publicId,
      altText,
    };
  },
};

export default prasadAdminService;
