import api from "@/services/api";
import React from "react";
import {
  Flame,
  Sparkles,
  Coins,
  ShieldCheck,
  Sun,
  Compass,
  Heart,
  Scroll,
  BookOpen,
  Layers,
} from "lucide-react";

export const SUPPORTED_CATEGORY_ICONS = [
  { name: "Flame", label: "Flame (Sacred Agni & Homa Fire)" },
  { name: "Sparkles", label: "Sparkles (Divine Blessings & Auspiciousness)" },
  { name: "Coins", label: "Coins (Wealth, Lakshmi & Kubera)" },
  { name: "ShieldCheck", label: "ShieldCheck (Protection, Durga & Raksha)" },
  { name: "Sun", label: "Sun (Surya, Navagraha & Vitality)" },
  { name: "Compass", label: "Compass (Vastu, Direction & Harmonization)" },
  { name: "Heart", label: "Heart (Ayushya, Health & Wellbeing)" },
  { name: "Scroll", label: "Scroll (Vedic Mantras & Srauta Tradition)" },
  { name: "BookOpen", label: "BookOpen (Sacred Vidya & Shastras)" },
  { name: "Layers", label: "Layers (Multiple Ahutis & Rituals)" },
];

export const ICON_MAP: Record<string, React.ElementType> = {
  Flame,
  Sparkles,
  Coins,
  ShieldCheck,
  Sun,
  Compass,
  Heart,
  Scroll,
  BookOpen,
  Layers,
};

export interface AdminHomaCategory {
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

export interface HomaCategoryPayload {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  iconName?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface HomaCategoryFilters {
  search?: string;
  isActive?: string | boolean;
  status?: string;
  trash?: boolean;
}

export interface HomaCategoryListResponse {
  success: boolean;
  count: number;
  trashCount?: number;
  data: AdminHomaCategory[];
}

export const getCategoriesWithMeta = async (
  filters: HomaCategoryFilters = {}
): Promise<HomaCategoryListResponse> => {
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
    `/admin/homa-categories${queryString}`
  )) as HomaCategoryListResponse;

  return response;
};

/**
 * Fetch all Homa categories for admin view (both active & inactive).
 */
export const getCategories = async (
  filters: HomaCategoryFilters = {}
): Promise<AdminHomaCategory[]> => {
  const response = await getCategoriesWithMeta(filters);
  return response.data || [];
};

/**
 * Fetch a single Homa category by ID for admin detail or edit form.
 */
export const getCategoryById = async (
  id: string
): Promise<AdminHomaCategory> => {
  const response = (await api.get(`/admin/homa-categories/${id}`)) as {
    success: boolean;
    data: AdminHomaCategory;
  };
  return response.data;
};

/**
 * Create a new Homa category.
 */
export const createCategory = async (
  payload: HomaCategoryPayload
): Promise<AdminHomaCategory> => {
  const response = (await api.post("/admin/homa-categories", payload)) as {
    success: boolean;
    message: string;
    data: AdminHomaCategory;
  };
  return response.data;
};

/**
 * Update an existing Homa category.
 */
export const updateCategory = async (
  id: string,
  payload: Partial<HomaCategoryPayload>
): Promise<AdminHomaCategory> => {
  const response = (await api.put(
    `/admin/homa-categories/${id}`,
    payload
  )) as {
    success: boolean;
    message: string;
    data: AdminHomaCategory;
  };
  return response.data;
};

/**
 * Bulk reorder Homa categories (updates displayOrder 1..N in backend transaction).
 */
export const reorderCategories = async (
  orderedIds: string[]
): Promise<AdminHomaCategory[]> => {
  const response = (await api.put("/admin/homa-categories/reorder", {
    orderedIds,
  })) as {
    success: boolean;
    message: string;
    count: number;
    data: AdminHomaCategory[];
  };
  return response.data || [];
};

/**
 * Soft delete (move to Trash) a Homa category if no child Homa services depend on it.
 */
export const deleteCategory = async (
  id: string
): Promise<{
  success: boolean;
  message: string;
  data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
}> => {
  const response = (await api.delete(`/admin/homa-categories/${id}`)) as {
    success: boolean;
    message: string;
    data?: { id: string; slug: string; name: string; isActive: boolean; deletedAt?: string | null };
  };
  return response;
};

export const restoreCategory = async (
  id: string
): Promise<{ success: boolean; message: string; data: AdminHomaCategory }> => {
  const response = (await api.post(`/admin/homa-categories/${id}/restore`, {})) as {
    success: boolean;
    message: string;
    data: AdminHomaCategory;
  };
  return response;
};

export const permanentDeleteCategory = async (
  id: string
): Promise<{ success: boolean; message: string; dependencies?: Record<string, unknown> }> => {
  const response = (await api.delete(`/admin/homa-categories/${id}/permanent`)) as {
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
