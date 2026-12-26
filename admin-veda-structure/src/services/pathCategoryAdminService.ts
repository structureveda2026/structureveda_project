import api from "@/services/api";
import React from "react";
import {
  BookOpen,
  Scroll,
  Flame,
  ShieldCheck,
  Sparkles,
  Coins,
  Sun,
  Heart,
  Compass,
  Layers,
} from "lucide-react";

export const SUPPORTED_CATEGORY_ICONS = [
  { name: "BookOpen", label: "BookOpen (Vedic Scripture & Parayan)" },
  { name: "Scroll", label: "Scroll (Gita & Sacred Vedic Texts)" },
  { name: "Flame", label: "Flame (Shiva & Rudri Recitation)" },
  { name: "ShieldCheck", label: "ShieldCheck (Durga, Chandi & Kavach)" },
  { name: "Sparkles", label: "Sparkles (Vishnu, Suktam & Divine Stuti)" },
  { name: "Coins", label: "Coins (Lakshmi, Kanakadhara & Stotra)" },
  { name: "Sun", label: "Sun (Surya & Solar Scriptures)" },
  { name: "Heart", label: "Heart (Ayushya, Health & Healing Path)" },
  { name: "Compass", label: "Compass (Vastu, Direction & Shanti)" },
  { name: "Layers", label: "Layers (Multi-Day Recitations & Granth)" },
];

export const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen,
  Scroll,
  Flame,
  ShieldCheck,
  Sparkles,
  Coins,
  Sun,
  Heart,
  Compass,
  Layers,
};

export interface AdminPathCategory {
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

export interface PathCategoryPayload {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  iconName?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface PathCategoryFilters {
  search?: string;
  isActive?: string | boolean;
  status?: string;
  trash?: boolean;
}

export interface PathCategoryListResponse {
  success: boolean;
  count: number;
  trashCount?: number;
  data: AdminPathCategory[];
}

export const getCategoriesWithMeta = async (
  filters: PathCategoryFilters = {}
): Promise<PathCategoryListResponse> => {
  const query = new URLSearchParams();
  if (filters.search && filters.search.trim()) {
    query.append("search", filters.search.trim());
  }
  if (typeof filters.isActive !== "undefined" && filters.isActive !== "") {
    query.append("isActive", String(filters.isActive));
  }
  if (typeof filters.status !== "undefined" && filters.status !== "") {
    query.append("status", String(filters.status));
  }
  if (filters.trash === true) {
    query.append("trash", "true");
  }

  const queryString = query.toString() ? `?${query.toString()}` : "";
  const response = (await api.get(
    `/admin/path-categories${queryString}`
  )) as PathCategoryListResponse;

  return response;
};

/**
 * Fetch all Path categories for admin view (both active & inactive).
 */
export const getCategories = async (
  filters: PathCategoryFilters = {}
): Promise<AdminPathCategory[]> => {
  const response = await getCategoriesWithMeta(filters);
  return response.data || [];
};

/**
 * Fetch a single Path category by ID for admin detail or edit form.
 */
export const getCategoryById = async (
  id: string
): Promise<AdminPathCategory> => {
  const response = (await api.get(`/admin/path-categories/${id}`)) as {
    success: boolean;
    data: AdminPathCategory;
  };
  return response.data;
};

/**
 * Create a new Path category.
 */
export const createCategory = async (
  payload: PathCategoryPayload
): Promise<AdminPathCategory> => {
  const response = (await api.post("/admin/path-categories", payload)) as {
    success: boolean;
    message: string;
    data: AdminPathCategory;
  };
  return response.data;
};

/**
 * Update an existing Path category.
 */
export const updateCategory = async (
  id: string,
  payload: Partial<PathCategoryPayload>
): Promise<AdminPathCategory> => {
  const response = (await api.put(
    `/admin/path-categories/${id}`,
    payload
  )) as {
    success: boolean;
    message: string;
    data: AdminPathCategory;
  };
  return response.data;
};

/**
 * Bulk reorder Path categories (updates displayOrder 1..N in backend transaction).
 */
export const reorderCategories = async (
  orderedIds: string[]
): Promise<AdminPathCategory[]> => {
  const response = (await api.put("/admin/path-categories/reorder", {
    orderedIds,
  })) as {
    success: boolean;
    message: string;
    count: number;
    data: AdminPathCategory[];
  };
  return response.data || [];
};

/**
 * Soft delete (move to Trash) a Path category if no child Path services depend on it.
 */
export const deleteCategory = async (
  id: string
): Promise<{
  success: boolean;
  message: string;
  data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
}> => {
  const response = (await api.delete(`/admin/path-categories/${id}`)) as {
    success: boolean;
    message: string;
    data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
  };
  return response;
};

export const restoreCategory = async (
  id: string
): Promise<{ success: boolean; message: string; data: AdminPathCategory }> => {
  const response = (await api.post(`/admin/path-categories/${id}/restore`, {})) as {
    success: boolean;
    message: string;
    data: AdminPathCategory;
  };
  return response;
};

export const permanentDeleteCategory = async (
  id: string
): Promise<{ success: boolean; message: string; dependencies?: Record<string, unknown> }> => {
  const response = (await api.delete(`/admin/path-categories/${id}/permanent`)) as {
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
