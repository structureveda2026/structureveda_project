import api from "@/services/api";
import { validateImageFile } from "@/services/mediaUploadService";
import type {
  TirthBulkResponse,
  TirthDestination,
  TirthDestinationInput,
  TirthImage,
  TirthListParams,
  TirthListResponse,
} from "../types/tirth.types";

const BASE_PATH = "/admin/veda-tirth/tirthas";

const ensureSuccess = <T extends { success?: boolean; message?: string }>(
  response: T,
): T => {
  if (!response?.success) {
    throw new Error(response?.message || "The Tirth API returned an unsuccessful response.");
  }
  return response;
};

const queryString = (params: TirthListParams) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== "undefined" && value !== "") search.set(key, String(value));
  }
  return search.toString();
};

export const toTirthInput = (
  tirth: TirthDestination,
  overrides: Partial<TirthDestinationInput> = {},
): TirthDestinationInput => ({
  id: tirth.id,
  slug: tirth.slug,
  name: tirth.name,
  hindiName: tirth.hindiName,
  tagline: tirth.tagline,
  description: tirth.description,
  mantra: tirth.mantra,
  mainDeity: tirth.mainDeity,
  templeName: tirth.templeName,
  location: tirth.location,
  state: tirth.state,
  river: tirth.river,
  jyotirlingaInfo: tirth.jyotirlingaInfo,
  archakaTrust: tirth.archakaTrust,
  heroImage: tirth.heroImage,
  galleryImages: tirth.galleryImages || [],
  colorTheme: tirth.colorTheme,
  iconName: tirth.iconName,
  templesCount: tirth.templesCount,
  pilgrimCountYearly: tirth.pilgrimCountYearly,
  darshanTimings: tirth.darshanTimings,
  aartiSchedule: tirth.aartiSchedule || [],
  howToReach: tirth.howToReach || {},
  prasadHighlights: tirth.prasadHighlights || [],
  pujaHref: tirth.pujaHref,
  chadhavaHref: tirth.chadhavaHref,
  status: tirth.status,
  isActive: tirth.isActive,
  isFeatured: tirth.isFeatured,
  displayOrder: tirth.displayOrder,
  seoTitle: tirth.seoTitle ?? null,
  seoDescription: tirth.seoDescription ?? null,
  pageMetadata: tirth.pageMetadata ?? {},
  ...overrides,
});

export const tirthAdminService = {
  async list(params: TirthListParams = {}): Promise<TirthListResponse> {
    const query = queryString(params);
    const response = await api.get(`${BASE_PATH}${query ? `?${query}` : ""}`);
    return ensureSuccess(response as TirthListResponse);
  },

  async create(payload: Omit<TirthDestinationInput, "id">): Promise<TirthDestination> {
    const response = await api.post(BASE_PATH, payload);
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination },
    );
    if (!result.data) throw new Error("The Tirth API did not return the created destination.");
    return result.data;
  },

  async update(id: string, payload: Partial<TirthDestinationInput>): Promise<TirthDestination> {
    const response = await api.put(`${BASE_PATH}/${encodeURIComponent(id)}`, payload);
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination },
    );
    if (!result.data) throw new Error("The Tirth API did not return the updated destination.");
    return result.data;
  },

  async publish(id: string): Promise<TirthDestination> {
    const response = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/publish`);
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination },
    );
    if (!result.data) throw new Error("The Tirth API did not return the published destination.");
    return result.data;
  },

  async unpublish(id: string): Promise<TirthDestination> {
    const response = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/unpublish`);
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination },
    );
    if (!result.data) throw new Error("The Tirth API did not return the draft destination.");
    return result.data;
  },

  async toggleFeature(id: string, isFeatured: boolean): Promise<TirthDestination> {
    const response = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/feature`, {
      isFeatured,
    });
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination },
    );
    if (!result.data) throw new Error("The Tirth API did not return the updated destination.");
    return result.data;
  },

  async archive(id: string): Promise<TirthDestination> {
    const response = await api.delete(`${BASE_PATH}/${encodeURIComponent(id)}`);
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination },
    );
    if (!result.data) throw new Error("The Tirth API did not return the archived destination.");
    return result.data;
  },

  async reorder(items: Array<{ id: string; displayOrder: number }>): Promise<TirthDestination[]> {
    const response = await api.put(`${BASE_PATH}/reorder`, { items });
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: TirthDestination[] },
    );
    return result.data || [];
  },

  async bulkUpsert(items: TirthDestinationInput[]): Promise<TirthBulkResponse> {
    const response = await api.put(`${BASE_PATH}/bulk`, { items });
    return response as TirthBulkResponse;
  },

  async uploadImage(file: File): Promise<TirthImage> {
    const validation = validateImageFile(file);
    if (!validation.valid) {
      throw new Error(validation.error || "Unsupported image file.");
    }
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post(`${BASE_PATH}/images`, formData);
    const result = ensureSuccess(
      response as { success?: boolean; message?: string; data?: { url: string; publicId?: string } },
    );
    if (!result.data?.url) throw new Error("Image upload succeeded without returning a URL.");
    return { url: result.data.url, publicId: result.data.publicId };
  },
};
