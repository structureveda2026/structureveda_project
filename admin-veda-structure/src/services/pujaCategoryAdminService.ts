import api from "@/services/api";
import React from "react";
import {
  Sparkles,
  Coins,
  ShieldCheck,
  Sun,
  Compass,
  Heart,
  Flame,
  Scroll,
  BookOpen,
} from "lucide-react";

export const SUPPORTED_CATEGORY_ICONS = [
  { name: "Sparkles", label: "Sparkles (Divine & Blessing)" },
  { name: "Coins", label: "Coins (Wealth & Lakshmi)" },
  { name: "ShieldCheck", label: "ShieldCheck (Protection & Safety)" },
  { name: "Sun", label: "Sun (Surya & Vitality)" },
  { name: "Compass", label: "Compass (Guidance & Vastu)" },
  { name: "Heart", label: "Heart (Harmony & Relationships)" },
  { name: "Flame", label: "Flame (Yagya & Agni)" },
  { name: "Scroll", label: "Scroll (Vedic Scripture)" },
  { name: "BookOpen", label: "BookOpen (Wisdom & Saraswati)" },
];

export const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Coins,
  ShieldCheck,
  Sun,
  Compass,
  Heart,
  Flame,
  Scroll,
  BookOpen,
};

export interface AdminPujaCategory {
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

export interface PujaCategoryPayload {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  iconName?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface PujaCategoryFilters {
  search?: string;
  isActive?: string | boolean;
  trash?: boolean;
}

export interface PujaCategoryListResponse {
  success: boolean;
  count: number;
  trashCount?: number;
  data: AdminPujaCategory[];
}

export const getCategoriesWithMeta = async (
  filters: PujaCategoryFilters = {}
): Promise<PujaCategoryListResponse> => {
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
    `/admin/puja-categories${queryString}`
  )) as PujaCategoryListResponse;

  return response;
};

/**
 * Fetch all Puja categories for admin view (both active & inactive).
 */
export const getCategories = async (
  filters: PujaCategoryFilters = {}
): Promise<AdminPujaCategory[]> => {
  const response = await getCategoriesWithMeta(filters);
  return response.data || [];
};

/**
 * Fetch a single category by ID for admin detail or edit form.
 */
export const getCategoryById = async (
  id: string
): Promise<AdminPujaCategory> => {
  const response = (await api.get(`/admin/puja-categories/${id}`)) as {
    success: boolean;
    data: AdminPujaCategory;
  };
  return response.data;
};

/**
 * Create a new Puja category.
 */
export const createCategory = async (
  payload: PujaCategoryPayload
): Promise<AdminPujaCategory> => {
  const response = (await api.post("/admin/puja-categories", payload)) as {
    success: boolean;
    message: string;
    data: AdminPujaCategory;
  };
  return response.data;
};

/**
 * Update an existing Puja category.
 */
export const updateCategory = async (
  id: string,
  payload: Partial<PujaCategoryPayload>
): Promise<AdminPujaCategory> => {
  const response = (await api.put(
    `/admin/puja-categories/${id}`,
    payload
  )) as {
    success: boolean;
    message: string;
    data: AdminPujaCategory;
  };
  return response.data;
};

/**
 * Bulk reorder Puja categories (updates displayOrder 1..N in backend transaction).
 */
export const reorderCategories = async (
  orderedIds: string[]
): Promise<AdminPujaCategory[]> => {
  const response = (await api.put("/admin/puja-categories/reorder", {
    orderedIds,
  })) as {
    success: boolean;
    message: string;
    count: number;
    data: AdminPujaCategory[];
  };
  return response.data || [];
};

/**
 * Soft delete (move to Trash) a Puja category if no child Puja services depend on it.
 */
export const deleteCategory = async (
  id: string
): Promise<{
  success: boolean;
  message: string;
  data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
}> => {
  const response = (await api.delete(`/admin/puja-categories/${id}`)) as {
    success: boolean;
    message: string;
    data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
  };
  return response;
};

export const restoreCategory = async (
  id: string
): Promise<{ success: boolean; message: string; data: AdminPujaCategory }> => {
  const response = (await api.post(`/admin/puja-categories/${id}/restore`, {})) as {
    success: boolean;
    message: string;
    data: AdminPujaCategory;
  };
  return response;
};

export const permanentDeleteCategory = async (
  id: string
): Promise<{ success: boolean; message: string; dependencies?: Record<string, unknown> }> => {
  const response = (await api.delete(`/admin/puja-categories/${id}/permanent`)) as {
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
