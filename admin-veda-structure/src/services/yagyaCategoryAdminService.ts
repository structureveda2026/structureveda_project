import api from "@/services/api";
import React from "react";
import {
  Sparkles,
  Flame,
  Coins,
  ShieldCheck,
  Sun,
  Compass,
  Heart,
  Scroll,
  BookOpen,
} from "lucide-react";

export const SUPPORTED_CATEGORY_ICONS = [
  { name: "Sparkles", label: "Sparkles (Divine & Blessing)" },
  { name: "Flame", label: "Flame (Sacred Agni & Yagya)" },
  { name: "Coins", label: "Coins (Wealth & Lakshmi)" },
  { name: "ShieldCheck", label: "ShieldCheck (Protection & Safety)" },
  { name: "Sun", label: "Sun (Surya & Vitality)" },
  { name: "Compass", label: "Compass (Guidance & Vastu)" },
  { name: "Heart", label: "Heart (Harmony & Relationships)" },
  { name: "Scroll", label: "Scroll (Vedic Scripture)" },
  { name: "BookOpen", label: "BookOpen (Wisdom & Saraswati)" },
];

export const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Flame,
  Coins,
  ShieldCheck,
  Sun,
  Compass,
  Heart,
  Scroll,
  BookOpen,
};

export interface AdminYagyaCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  iconName: string | null;
  displayOrder: number;
  isActive: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface YagyaCategoryPayload {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  iconName?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface YagyaCategoryFilters {
  search?: string;
  isActive?: string | boolean;
  trash?: boolean;
}

export interface YagyaCategoryListResponse {
  success: boolean;
  count: number;
  trashCount?: number;
  data: AdminYagyaCategory[];
}

export const getCategoriesWithMeta = async (
  filters: YagyaCategoryFilters = {}
): Promise<YagyaCategoryListResponse> => {
  const query = new URLSearchParams();
  if (filters.search && filters.search.trim()) {
    query.append("search", filters.search.trim());
  }
  if (typeof filters.isActive !== "undefined" && filters.isActive !== "") {
    query.append("isActive", String(filters.isActive));
  }
  if (filters.trash === true) {
    query.append("trash", "true");
  }

  const queryString = query.toString() ? `?${query.toString()}` : "";
  const response = (await api.get(
    `/admin/yagya-categories${queryString}`
  )) as YagyaCategoryListResponse;

  return response;
};

/**
 * Fetch all Yagya categories for admin view (both active & inactive).
 */
export const getCategories = async (
  filters: YagyaCategoryFilters = {}
): Promise<AdminYagyaCategory[]> => {
  const response = await getCategoriesWithMeta(filters);
  return response.data || [];
};

/**
 * Fetch a single category by ID for admin detail or edit form.
 */
export const getCategoryById = async (
  id: string
): Promise<AdminYagyaCategory> => {
  const response = (await api.get(`/admin/yagya-categories/${id}`)) as {
    success: boolean;
    data: AdminYagyaCategory;
  };
  return response.data;
};

/**
 * Create a new Yagya category.
 */
export const createCategory = async (
  payload: YagyaCategoryPayload
): Promise<AdminYagyaCategory> => {
  const response = (await api.post("/admin/yagya-categories", payload)) as {
    success: boolean;
    message: string;
    data: AdminYagyaCategory;
  };
  return response.data;
};

/**
 * Update an existing Yagya category.
 */
export const updateCategory = async (
  id: string,
  payload: Partial<YagyaCategoryPayload>
): Promise<AdminYagyaCategory> => {
  const response = (await api.put(
    `/admin/yagya-categories/${id}`,
    payload
  )) as {
    success: boolean;
    message: string;
    data: AdminYagyaCategory;
  };
  return response.data;
};

/**
 * Bulk reorder Yagya categories (updates displayOrder 1..N in backend transaction).
 */
export const reorderCategories = async (
  orderedIds: string[]
): Promise<AdminYagyaCategory[]> => {
  const response = (await api.put("/admin/yagya-categories/reorder", {
    orderedIds,
  })) as {
    success: boolean;
    message: string;
    count: number;
    data: AdminYagyaCategory[];
  };
  return response.data || [];
};

/**
 * Soft delete (move to Trash) a Yagya category if no child Yagya services depend on it.
 */
export const deleteCategory = async (
  id: string
): Promise<{
  success: boolean;
  message: string;
  data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
}> => {
  const response = (await api.delete(`/admin/yagya-categories/${id}`)) as {
    success: boolean;
    message: string;
    data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
  };
  return response;
};

export const restoreCategory = async (
  id: string
): Promise<{ success: boolean; message: string; data: AdminYagyaCategory }> => {
  const response = (await api.post(`/admin/yagya-categories/${id}/restore`, {})) as {
    success: boolean;
    message: string;
    data: AdminYagyaCategory;
  };
  return response;
};

export const permanentDeleteCategory = async (
  id: string
): Promise<{ success: boolean; message: string; dependencies?: Record<string, unknown> }> => {
  const response = (await api.delete(`/admin/yagya-categories/${id}/permanent`)) as {
    success: boolean;
    message: string;
    dependencies?: Record<string, unknown>;
  };
  return response;
};

export default {
  getCategories,
  getCategoriesWithMeta,
  getCategoryById,
  createCategory,
  updateCategory,
  reorderCategories,
  deleteCategory,
  restoreCategory,
  permanentDeleteCategory,
};
