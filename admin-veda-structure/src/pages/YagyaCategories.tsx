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
import YagyaCategoryIcon from "@/components/YagyaCategoryIcon";
import SortableTableRow from "@/components/SortableTableRow";
import {
  CategoryReorderStatusBar,
  CategoryReorderErrorBanner,
} from "@/components/CategoryReorderNotice";
import { useCategoryReorder } from "@/hooks/useCategoryReorder";
import TrashTableView, { TrashTableItem } from "@/components/TrashTableView";
import { useToast } from "@/context/ToastContext";
import yagyaCategoryAdminService, {
  AdminYagyaCategory,
} from "@/services/yagyaCategoryAdminService";

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "Active Only", value: "true" },
  { label: "Inactive Only", value: "false" },
];

export default function YagyaCategories() {
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState<AdminYagyaCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAuthError, setIsAuthError] = useState(false);
  const [isForbiddenError, setIsForbiddenError] = useState(false);

  // Filters state
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // Delete & Trash state
  const [deleteTarget, setDeleteTarget] =
    useState<AdminYagyaCategory | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteBlockError, setDeleteBlockError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"active" | "trash">("active");
  const [trashItems, setTrashItems] = useState<TrashTableItem[]>([]);
  const [trashCount, setTrashCount] = useState(0);
  const [trashLoading, setTrashLoading] = useState(false);
  const [trashError, setTrashError] = useState<string | null>(null);

  const mapCategoryToTrashItem = (cat: AdminYagyaCategory): TrashTableItem => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    typeLabel: "Yagya Category",
    infoText: `Order #${cat.displayOrder}${cat.description ? ` • ${cat.description.slice(0, 60)}` : ""}`,
    isActive: cat.isActive,
    deletedAt: cat.deletedAt,
  });

  const loadTrash = useCallback(async () => {
    setTrashLoading(true);
    try {
      const res = await yagyaCategoryAdminService.getCategoriesWithMeta({
        trash: true,
      });
      setTrashItems((res.data || []).map(mapCategoryToTrashItem));
      setTrashCount(res.trashCount ?? (res.data || []).length);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || "Failed to load Yagya category trash.");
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
      const res = await yagyaCategoryAdminService.getCategoriesWithMeta({
        search,
        isActive: status,
      });
      setCategories(res.data || []);
      setTrashCount(res.trashCount ?? 0);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = errorObj?.status;
      const msg = errorObj?.message || "Failed to load Yagya categories.";

      if (status === 401) {
        setIsAuthError(true);
        setError("Your session has expired. Please sign in again.");
      } else if (status === 403) {
        setIsForbiddenError(true);
        setError("You do not have permission to manage Yagya categories.");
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
      await yagyaCategoryAdminService.deleteCategory(deleteTarget.id);
      toast.success(`Category "${deleteTarget.name}" moved to Trash.`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Failed to move Yagya category to Trash.";
      setDeleteBlockError(msg);
      toast.error(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestoreFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await yagyaCategoryAdminService.restoreCategory(item.id);
      toast.success(res.message || `Category "${item.name}" restored successfully.`);
      await Promise.all([loadTrash(), loadCategories()]);
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Failed to restore Yagya category.";
      setTrashError(msg);
      toast.error(msg);
    }
  };

  const handlePermanentDeleteFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await yagyaCategoryAdminService.permanentDeleteCategory(item.id);
      toast.success(res.message || `Category "${item.name}" permanently deleted.`);
      await Promise.all([loadTrash(), loadCategories()]);
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Unable to permanently delete Yagya category.";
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
    reorderFn: yagyaCategoryAdminService.reorderCategories,
    reorderEndpointPath: "/admin/yagya-categories/reorder",
    moduleLabel: "Yagya",
    toast,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yagya Categories"
        subtitle="Organize, order, and control visibility of Vedic Yagya traditions and categories."
        actions={
          <div className="flex items-center gap-3">
            <button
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
            <button
              onClick={() => (viewMode === "trash" ? loadTrash() : loadCategories())}
              className="btn-secondary flex items-center gap-1.5"
              title="Refresh list"
              disabled={loading || trashLoading}
            >
              <RefreshCw
                className={`w-4 h-4 ${loading || trashLoading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/admin/yagya/categories/new"
              className="btn-primary flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Category</span>
            </Link>
          </div>
        }
      />

      {viewMode === "trash" ? (
        <TrashTableView
          items={trashItems}
          loading={trashLoading}
          entityPluralLabel="Yagya Categories"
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

      {/* Filters Bar */}
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-8 md:col-span-9">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search categories by name, slug, or description..."
            />
          </div>
          <div className="sm:col-span-4 md:col-span-3">
            <FilterDropdown
              value={status}
              onChange={setStatus}
              options={STATUS_FILTER_OPTIONS}
              label="All Statuses"
            />
          </div>
        </div>

        <CategoryReorderStatusBar
          visible={!loading && categories.length > 0}
          hasActiveFilters={hasActiveFilters}
          reorderSaving={reorderSaving}
          moduleLabel="Yagya"
          onClearFilters={handleClearFilters}
        />
      </div>

      <CategoryReorderErrorBanner
        error={reorderError}
        onDismiss={dismissReorderError}
      />

      {/* Error Banner */}
      {error && !loading && (
        <div className="card p-6 border-red-200 bg-red-50 text-red-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900">
                {isForbiddenError
                  ? "Access Denied"
                  : isAuthError
                  ? "Authentication Required"
                  : "Error Loading Categories"}
              </h3>
              <p className="text-sm mt-1 text-red-700">{error}</p>
              {isAuthError && (
                <button
                  onClick={() => navigate("/admin/login")}
                  className="btn-primary mt-3 inline-flex items-center gap-2 text-xs py-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" /> Go to Login
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Table Content */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="divide-y divide-cream-100">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-cream-200 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-cream-200 rounded w-1/3" />
                  <div className="h-3 bg-cream-200 rounded w-1/2" />
                </div>
                <div className="w-16 h-6 bg-cream-200 rounded-full" />
                <div className="w-20 h-6 bg-cream-200 rounded-full" />
                <div className="w-24 h-8 bg-cream-200 rounded" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8">
            {hasActiveFilters ? (
              <EmptyState
                icon={FolderTree}
                title="No Categories Match Your Search"
                message="No Yagya categories matched your search or status filter. Try clearing filters to view all categories."
                action={{
                  label: "Clear Filters",
                  onClick: handleClearFilters,
                }}
              />
            ) : (
              <EmptyState
                icon={FolderTree}
                title="No Yagya Categories Found"
                message="No Yagya categories have been configured yet. Create your first category to organize Vedic Yagya services."
                action={{
                  label: "Create Category",
                  onClick: () => navigate("/admin/yagya/categories/new"),
                }}
              />
            )}
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-cream-50/70 border-b border-cream-200 text-xs uppercase font-semibold text-charcoal-500 tracking-wider">
                  <tr>
                    <th scope="col" className="pl-4 pr-2 py-3.5 w-10">
                      <span className="sr-only">Reorder</span>
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Category
                    </th>
                    <th scope="col" className="px-5 py-3.5 hidden md:table-cell">
                      Description
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-center">
                      Order
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-center">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Actions
                    </th>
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
                      >
                        {/* Category column */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                              {cat.image ? (
                                <img
                                  src={cat.image}
                                  alt={cat.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <YagyaCategoryIcon
                                  iconName={cat.iconName}
                                  className="w-5 h-5 text-saffron-600"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/admin/yagya/categories/${cat.id}`}
                                className="font-semibold text-charcoal-900 hover:text-saffron-600 transition block truncate"
                              >
                                {cat.name}
                              </Link>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-xs text-charcoal-500 bg-cream-100 px-1.5 py-0.5 rounded">
                                  {cat.slug}
                                </span>
                                {cat.iconName && (
                                  <span className="text-xs text-charcoal-400 hidden sm:inline">
                                    • {cat.iconName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Description column */}
                        <td className="px-5 py-4 hidden md:table-cell max-w-xs text-charcoal-600">
                          <p className="line-clamp-2 text-xs leading-relaxed">
                            {cat.description || (
                              <span className="text-charcoal-300 italic">
                                No description provided
                              </span>
                            )}
                          </p>
                        </td>

                        {/* Order column */}
                        <td className="px-5 py-4 text-center">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 text-xs font-semibold rounded-full bg-cream-100 text-charcoal-700">
                            #{cat.displayOrder}
                          </span>
                        </td>

                        {/* Status column */}
                        <td className="px-5 py-4 text-center">
                          <StatusBadge
                            status={cat.isActive ? "Active" : "Inactive"}
                          />
                        </td>

                        {/* Actions column */}
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/admin/yagya/categories/${cat.id}`}
                              className="p-1.5 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-charcoal-700 transition"
                              title="View Category Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              to={`/admin/yagya/categories/${cat.id}/edit`}
                              className="p-1.5 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-saffron-600 transition"
                              title="Edit Category"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(cat)}
                              className="p-1.5 rounded-lg text-charcoal-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title="Delete Category (Move to Trash)"
                              disabled={actionLoading}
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

      {/* Confirm Delete (Move to Trash) Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={`Move "${deleteTarget?.name || ""}" to Trash?`}
        message={`Are you sure you want to delete category "${deleteTarget?.name || ""}"? It will be moved to Trash and hidden from the public website. Deletion will be blocked if any Yagya services still reference this category.`}
        confirmText="Move to Trash"
        danger={true}
        loading={actionLoading}
      />
    </div>
  );
}
