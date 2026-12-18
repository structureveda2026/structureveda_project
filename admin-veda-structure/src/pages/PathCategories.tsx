import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  FolderTree,
  AlertCircle,
  LogIn,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchBar from "@/components/SearchBar";
import FilterDropdown from "@/components/FilterDropdown";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import PathCategoryIcon from "@/components/PathCategoryIcon";
import SortableTableRow from "@/components/SortableTableRow";
import {
  CategoryReorderStatusBar,
  CategoryReorderErrorBanner,
} from "@/components/CategoryReorderNotice";
import { useCategoryReorder } from "@/hooks/useCategoryReorder";
import TrashTableView, { TrashTableItem } from "@/components/TrashTableView";
import { useToast } from "@/context/ToastContext";
import pathCategoryAdminService, {
  AdminPathCategory,
} from "@/services/pathCategoryAdminService";

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "Active Only", value: "true" },
  { label: "Inactive Only", value: "false" },
];

export default function PathCategories() {
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState<AdminPathCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAuthError, setIsAuthError] = useState(false);
  const [isForbiddenError, setIsForbiddenError] = useState(false);

  // Filters state
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // Delete & Trash state
  const [deleteTarget, setDeleteTarget] =
    useState<AdminPathCategory | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteBlockError, setDeleteBlockError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"active" | "trash">("active");
  const [trashItems, setTrashItems] = useState<TrashTableItem[]>([]);
  const [trashCount, setTrashCount] = useState(0);
  const [trashLoading, setTrashLoading] = useState(false);
  const [trashError, setTrashError] = useState<string | null>(null);

  const mapCategoryToTrashItem = (cat: AdminPathCategory): TrashTableItem => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    typeLabel: "Path Category",
    infoText: `Order #${cat.displayOrder}${cat.description ? ` • ${cat.description.slice(0, 60)}` : ""}`,
    isActive: cat.isActive,
    deletedAt: cat.deletedAt,
  });

  const loadTrash = useCallback(async () => {
    setTrashLoading(true);
    try {
      const res = await pathCategoryAdminService.getCategoriesWithMeta({
        trash: true,
      });
      setTrashItems((res.data || []).map(mapCategoryToTrashItem));
      setTrashCount(res.trashCount ?? (res.data || []).length);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || "Failed to load Path category trash.");
    } finally {
      setTrashLoading(false);
    }
  }, [toast]);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    setIsAuthError(false);
    setIsForbiddenError(false);

    try {
      const res = await pathCategoryAdminService.getCategoriesWithMeta({
        search,
        isActive: status,
      });
      setCategories(res.data || []);
      setTrashCount(res.trashCount ?? 0);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = errorObj?.status;
      const msg = errorObj?.message || "Failed to load Path categories.";

      if (status === 401) {
        setIsAuthError(true);
        setError("Your session has expired. Please sign in again.");
      } else if (status === 403) {
        setIsForbiddenError(true);
        setError("You do not have permission to manage Path categories.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCategories();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadCategories]);

  // Handle Delete Confirm (move to Trash if no child services reference it)
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    setDeleteBlockError(null);
    try {
      await pathCategoryAdminService.deleteCategory(deleteTarget.id);
      toast.success(`Category "${deleteTarget.name}" moved to Trash.`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err: unknown) {
      const msg =
        (err as Error)?.message ||
        `Failed to move "${deleteTarget.name}" to Trash.`;
      setDeleteBlockError(msg);
      toast.error(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestoreFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await pathCategoryAdminService.restoreCategory(item.id);
      toast.success(res.message || `Category "${item.name}" restored successfully.`);
      await Promise.all([loadTrash(), loadCategories()]);
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Failed to restore Path category.";
      setTrashError(msg);
      toast.error(msg);
    }
  };

  const handlePermanentDeleteFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await pathCategoryAdminService.permanentDeleteCategory(item.id);
      toast.success(res.message || `Category "${item.name}" permanently deleted.`);
      await Promise.all([loadTrash(), loadCategories()]);
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Unable to permanently delete Path category.";
      setTrashError(msg);
      toast.error(msg);
    }
  };

  const handleToggleTrashView = () => {
    setTrashError(null);
    setDeleteBlockError(null);
    if (viewMode === "active") {
      setViewMode("trash");
      loadTrash();
    } else {
      setViewMode("active");
      loadCategories();
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatus("");
  };

  const hasActiveFilters = Boolean(search.trim() || status);

  const {
    sensors,
    canReorder,
    reorderDisabledReason,
    reorderSaving,
    reorderError,
    dismissReorderError,
    handleDragEnd,
  } = useCategoryReorder({
    categories,
    setCategories,
    hasActiveFilters,
    isLoading: loading,
    viewMode,
    reorderFn: pathCategoryAdminService.reorderCategories,
    reorderEndpointPath: "/admin/path-categories/reorder",
    moduleLabel: "Path",
    toast,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Path Categories"
        subtitle="Manage Liturgical Categories for Vedic Scripture & Parayan Recitations, deity classifications, display order, and public visibility."
        actions={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleTrashView}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition cursor-pointer ${
                viewMode === "trash"
                  ? "bg-amber-50 text-amber-900 border-amber-300"
                  : "bg-white text-charcoal-700 border-charcoal-200 hover:bg-cream-50"
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>{viewMode === "trash" ? "Back to Catalogue" : "View Trash"}</span>
              {trashCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                  {trashCount}
                </span>
              )}
            </button>
            <Link
              to="/admin/path/categories/new"
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </Link>
          </div>
        }
      />

      {viewMode === "trash" ? (
        <TrashTableView
          items={trashItems}
          loading={trashLoading}
          entityPluralLabel="Path Categories"
          dependencyError={trashError}
          onDismissError={() => setTrashError(null)}
          onBackToCatalogue={() => {
            setViewMode("active");
            loadCategories();
          }}
          onRestore={handleRestoreFromTrash}
          onPermanentDelete={handlePermanentDeleteFromTrash}
        />
      ) : (
        <>
          {deleteBlockError && (
            <div
              role="alert"
              className="card p-4 border-red-200 bg-red-50 text-red-800 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-sm">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <span>{deleteBlockError}</span>
              </div>
              <button
                type="button"
                onClick={() => setDeleteBlockError(null)}
                className="p-1 text-red-500 hover:text-red-700 rounded cursor-pointer"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

      {/* Filter and Search Controls */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex-1 max-w-md">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by category name or slug..."
            />
          </div>
          <div className="flex items-center gap-3">
            <FilterDropdown
              value={status}
              onChange={setStatus}
              options={STATUS_FILTER_OPTIONS}
              label="Filter Status"
              hasAllOption={false}
            />
            <button
              onClick={loadCategories}
              className="p-2.5 rounded-lg border border-cream-200 text-charcoal-500 hover:bg-cream-100 transition cursor-pointer"
              title="Refresh Categories"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        <CategoryReorderStatusBar
          visible={!loading && categories.length > 0}
          hasActiveFilters={hasActiveFilters}
          reorderSaving={reorderSaving}
          moduleLabel="Path"
          onClearFilters={handleClearFilters}
        />
      </div>

      <CategoryReorderErrorBanner
        error={reorderError}
        onDismiss={dismissReorderError}
      />

      {/* Categories Table View */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-saffron-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium text-charcoal-500">
              Loading Path categories...
            </p>
          </div>
        ) : isAuthError ? (
          <EmptyState
            icon={<AlertCircle className="w-10 h-10 text-red-500" />}
            title="Session Expired"
            message={error}
            action={
              <button
                onClick={() => navigate("/admin/login")}
                className="btn-primary flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" /> Sign In
              </button>
            }
          />
        ) : isForbiddenError ? (
          <EmptyState
            icon={<AlertCircle className="w-10 h-10 text-amber-500" />}
            title="Access Restricted"
            message={error}
          />
        ) : error ? (
          <EmptyState
            icon={<AlertCircle className="w-10 h-10 text-red-400" />}
            title="Unable to Load Categories"
            message={error}
            action={
              <button
                onClick={loadCategories}
                className="btn-secondary flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Try Again
              </button>
            }
          />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={<FolderTree className="w-10 h-10 text-saffron-300" />}
            title="No Categories Found"
            message={
              search || status
                ? "No Path categories match your current search and filter settings."
                : "No Path categories have been created yet."
            }
            action={
              <Link
                to="/admin/path/categories/new"
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Create Category
              </Link>
            }
          />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-cream-200 bg-cream-50/50 text-xs font-semibold text-charcoal-400 uppercase tracking-wider">
                    <th className="pl-4 pr-2 py-3 w-10">
                      <span className="sr-only">Reorder</span>
                    </th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3 text-center">Display Order</th>
                    <th className="px-5 py-3 text-center">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <SortableContext
                  items={categories.map((cat) => cat.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <tbody className="divide-y divide-cream-100">
                    {categories.map((cat) => (
                      <SortableTableRow
                        key={cat.id}
                        id={cat.id}
                        name={cat.name}
                        displayOrder={cat.displayOrder ?? 0}
                        canReorder={canReorder}
                        disabledReason={reorderDisabledReason}
                        rowClassName="hover:bg-cream-50/40 transition group"
                        handleCellClassName="pl-4 pr-2 py-3.5 w-10 align-middle"
                      >
                        {/* Category Name & Slug */}
                        <td className="px-5 py-3.5 max-w-xs">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-saffron-50 border border-saffron-100 flex items-center justify-center text-saffron-600 flex-shrink-0">
                              <PathCategoryIcon
                                iconName={cat.iconName}
                                className="w-4 h-4 text-saffron-600"
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/admin/path/categories/${cat.id}`}
                                className="font-semibold text-charcoal-800 hover:text-saffron-600 transition block truncate"
                                title={cat.name}
                              >
                                {cat.name}
                              </Link>
                              <span className="text-[11px] font-mono text-charcoal-400 block truncate">
                                /{cat.slug}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Description */}
                        <td className="px-5 py-3.5 max-w-sm">
                          <p className="text-xs text-charcoal-500 line-clamp-2">
                            {cat.description || (
                              <span className="italic text-charcoal-300">
                                No description provided
                              </span>
                            )}
                          </p>
                        </td>

                        {/* Display Order */}
                        <td className="px-5 py-3.5 text-center">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-medium bg-cream-100 text-charcoal-600 font-mono">
                            #{cat.displayOrder ?? 0}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <StatusBadge
                            status={cat.isActive ? "active" : "inactive"}
                          />
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/admin/path/categories/${cat.id}`}
                              className="p-1.5 rounded-md text-charcoal-400 hover:text-charcoal-600 hover:bg-cream-100 transition"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              to={`/admin/path/categories/${cat.id}/edit`}
                              className="p-1.5 rounded-md text-charcoal-400 hover:text-saffron-600 hover:bg-cream-100 transition"
                              title="Edit Category"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(cat)}
                              disabled={actionLoading}
                              className="p-1.5 rounded-md text-charcoal-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="Delete Category (Move to Trash)"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </SortableTableRow>
                    ))}
                  </tbody>
                </SortableContext>
              </table>
            </div>
          </DndContext>
        )}
      </div>
        </>
      )}

      {/* Confirmation Dialog for Move to Trash */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Move "${deleteTarget?.name || ""}" to Trash?`}
        message={`Are you sure you want to delete "${deleteTarget?.name || ""}"? It will be moved to Trash and hidden from the public website. Deletion will be blocked if any Path services still reference this category.`}
        confirmLabel="Move to Trash"
        cancelLabel="Cancel"
        variant="danger"
        loading={actionLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
