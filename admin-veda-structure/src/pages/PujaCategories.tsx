import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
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
  GripVertical,
  Loader2,
  Info,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchBar from "@/components/SearchBar";
import FilterDropdown from "@/components/FilterDropdown";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import PujaCategoryIcon from "@/components/PujaCategoryIcon";
import TrashTableView, { TrashTableItem } from "@/components/TrashTableView";
import { useToast } from "@/context/ToastContext";
import pujaCategoryAdminService, {
  AdminPujaCategory,
} from "@/services/pujaCategoryAdminService";

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "Active Only", value: "true" },
  { label: "Inactive Only", value: "false" },
];

interface SortableCategoryRowProps {
  cat: AdminPujaCategory;
  canReorder: boolean;
  disabledReason: string;
  actionLoading: boolean;
  onDelete: (cat: AdminPujaCategory) => void;
}

function SortableCategoryRow({
  cat,
  canReorder,
  disabledReason,
  actionLoading,
  onDelete,
}: SortableCategoryRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: cat.id,
    disabled: !canReorder,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isDragging ? { position: "relative", zIndex: 20 } : {}),
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={
        isDragging
          ? "bg-amber-50/95 shadow-[0_8px_24px_rgba(61,44,30,0.12)] ring-1 ring-saffron-300"
          : "hover:bg-cream-50/50 transition-colors"
      }
    >
      {/* Drag Handle column */}
      <td className="pl-4 pr-2 py-4 w-10 align-middle">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...(canReorder ? attributes : {})}
          {...(canReorder ? listeners : {})}
          disabled={!canReorder}
          aria-label={`Reorder ${cat.name}, current position #${cat.displayOrder}`}
          title={
            canReorder
              ? "Drag row or press Space and arrow keys to reorder"
              : disabledReason
          }
          className={`p-1.5 rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500 ${
            canReorder
              ? "text-charcoal-400 hover:text-saffron-700 hover:bg-saffron-50 cursor-grab active:cursor-grabbing"
              : "text-charcoal-200 cursor-not-allowed"
          }`}
        >
          <GripVertical className="w-4 h-4" />
        </button>
      </td>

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
              <PujaCategoryIcon
                iconName={cat.iconName}
                className="w-5 h-5 text-saffron-600"
              />
            )}
          </div>
          <div className="min-w-0">
            <Link
              to={`/admin/puja/categories/${cat.id}`}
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
        <StatusBadge status={cat.isActive ? "Active" : "Inactive"} />
      </td>

      {/* Actions column */}
      <td className="px-5 py-4 text-right">
        <div className="flex items-center justify-end gap-1.5">
          <Link
            to={`/admin/puja/categories/${cat.id}`}
            className="p-1.5 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-charcoal-700 transition"
            title="View Category Details"
          >
            <Eye className="w-4 h-4" />
          </Link>
          <Link
            to={`/admin/puja/categories/${cat.id}/edit`}
            className="p-1.5 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-saffron-600 transition"
            title="Edit Category"
          >
            <Edit className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(cat)}
            className="p-1.5 rounded-lg text-charcoal-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
            title="Delete Category (Move to Trash)"
            disabled={actionLoading}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function PujaCategories() {
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState<AdminPujaCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAuthError, setIsAuthError] = useState(false);
  const [isForbiddenError, setIsForbiddenError] = useState(false);

  // Filters state
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // Delete & Trash state
  const [deleteTarget, setDeleteTarget] =
    useState<AdminPujaCategory | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteBlockError, setDeleteBlockError] = useState<string | null>(null);
  const [reorderSaving, setReorderSaving] = useState(false);
  const [reorderError, setReorderError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"active" | "trash">("active");
  const [trashItems, setTrashItems] = useState<TrashTableItem[]>([]);
  const [trashCount, setTrashCount] = useState(0);
  const [trashLoading, setTrashLoading] = useState(false);
  const [trashError, setTrashError] = useState<string | null>(null);

  const mapCategoryToTrashItem = (cat: AdminPujaCategory): TrashTableItem => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    typeLabel: "Puja Category",
    infoText: `Order #${cat.displayOrder}${cat.description ? ` • ${cat.description.slice(0, 60)}` : ""}`,
    isActive: cat.isActive,
    deletedAt: cat.deletedAt,
  });

  const loadTrash = useCallback(async () => {
    setTrashLoading(true);
    try {
      const res = await pujaCategoryAdminService.getCategoriesWithMeta({
        trash: true,
      });
      setTrashItems((res.data || []).map(mapCategoryToTrashItem));
      setTrashCount(res.trashCount ?? (res.data || []).length);
    } catch (err: unknown) {
      toast.error((err as Error)?.message || "Failed to load Puja category trash.");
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
      const res = await pujaCategoryAdminService.getCategoriesWithMeta({
        search,
        isActive: status,
      });
      setCategories(res.data || []);
      setTrashCount(res.trashCount ?? 0);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = errorObj?.status;
      const msg = errorObj?.message || "Failed to load Puja categories.";

      if (status === 401) {
        setIsAuthError(true);
        setError("Your session has expired. Please sign in again.");
      } else if (status === 403) {
        setIsForbiddenError(true);
        setError("You do not have permission to manage Puja categories.");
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
      await pujaCategoryAdminService.deleteCategory(deleteTarget.id);
      toast.success(`Category "${deleteTarget.name}" moved to Trash.`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Failed to move Puja category to Trash.";
      setDeleteBlockError(msg);
      toast.error(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestoreFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await pujaCategoryAdminService.restoreCategory(item.id);
      toast.success(res.message || `Category "${item.name}" restored successfully.`);
      await Promise.all([loadTrash(), loadCategories()]);
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Failed to restore Puja category.";
      setTrashError(msg);
      toast.error(msg);
    }
  };

  const handlePermanentDeleteFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await pujaCategoryAdminService.permanentDeleteCategory(item.id);
      toast.success(res.message || `Category "${item.name}" permanently deleted.`);
      await Promise.all([loadTrash(), loadCategories()]);
    } catch (err: unknown) {
      const msg = (err as Error)?.message || "Unable to permanently delete Puja category.";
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
  const canReorder =
    viewMode === "active" &&
    !hasActiveFilters &&
    !reorderSaving &&
    !loading &&
    categories.length > 1;

  const reorderDisabledReason = reorderSaving
    ? "Saving category order..."
    : hasActiveFilters
    ? "Clear search and status filters to reorder categories"
    : "At least two categories are required to reorder";

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!canReorder || !over || active.id === over.id) return;

    const oldIndex = categories.findIndex((c) => c.id === active.id);
    const newIndex = categories.findIndex((c) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const previousCategories = categories;
    const reordered = arrayMove(categories, oldIndex, newIndex).map(
      (cat, idx) => ({
        ...cat,
        displayOrder: idx + 1,
      })
    );

    setCategories(reordered);
    setReorderError(null);
    setReorderSaving(true);

    try {
      const orderedIds = reordered.map((c) => String(c.id || "").trim());
      const updated = await pujaCategoryAdminService.reorderCategories(orderedIds);
      if (Array.isArray(updated) && updated.length > 0) {
        setCategories(updated);
      }
      toast.success("Puja category order updated.");
    } catch (err: unknown) {
      setCategories(previousCategories);
      const rawMsg =
        (err as Error)?.message ||
        "Failed to save category order. Previous order restored.";
      const msg =
        rawMsg === "Invalid category ID format. Must be a valid UUID."
          ? "Reorder endpoint (/admin/puja-categories/reorder) is not active on the connected API server yet. Please point VITE_API_URL to your updated backend or deploy the latest backend."
          : rawMsg;
      setReorderError(msg);
      toast.error(msg);
    } finally {
      setReorderSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Puja Categories"
        subtitle="Organize, order, and control visibility of Puja traditions and categories."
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
              to="/admin/puja/categories/new"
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
          entityPluralLabel="Puja Categories"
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

        {!loading && categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cream-100 text-xs">
            {hasActiveFilters ? (
              <div className="flex items-center gap-2 text-amber-800">
                <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  Drag-and-drop sorting is paused while search or status filters are active.
                </span>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="font-semibold underline hover:text-amber-950 cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-charcoal-500">
                <GripVertical className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
                <span>
                  Drag rows (or focus a handle and use Space + Arrow keys) to set the public display sequence.
                </span>
              </div>
            )}

            {reorderSaving && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-saffron-700 bg-saffron-50 border border-saffron-200 px-2.5 py-1 rounded-full">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving order...
              </span>
            )}
          </div>
        )}
      </div>

      {/* Reorder Error Banner */}
      {reorderError && (
        <div
          role="alert"
          className="card p-4 border-red-200 bg-red-50 text-red-800 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <span>{reorderError}</span>
          </div>
          <button
            type="button"
            onClick={() => setReorderError(null)}
            className="p-1 text-red-500 hover:text-red-700 rounded cursor-pointer"
            aria-label="Dismiss reorder error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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
                message="No Puja categories matched your search or status filter. Try clearing filters to view all categories."
                action={{
                  label: "Clear Filters",
                  onClick: handleClearFilters,
                }}
              />
            ) : (
              <EmptyState
                icon={FolderTree}
                title="No Puja Categories Found"
                message="No Puja categories have been configured yet. Create your first category to organize Puja services."
                action={{
                  label: "Create Category",
                  onClick: () => navigate("/admin/puja/categories/new"),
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
                      <SortableCategoryRow
                        key={cat.id}
                        cat={cat}
                        canReorder={canReorder}
                        disabledReason={reorderDisabledReason}
                        actionLoading={actionLoading}
                        onDelete={setDeleteTarget}
                      />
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
        message={`Are you sure you want to delete category "${deleteTarget?.name || ""}"? It will be moved to Trash and hidden from the public website. Deletion will be blocked if any Puja services still reference this category.`}
        confirmText="Move to Trash"
        danger={true}
        loading={actionLoading}
      />
    </div>
  );
}
