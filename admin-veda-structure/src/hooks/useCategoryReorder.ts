import { useState } from "react";
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

interface ToastLike {
  success: (msg: string) => void;
  error: (msg: string) => void;
}

interface UseCategoryReorderOptions<T extends { id: string; displayOrder: number }> {
  categories: T[];
  setCategories: React.Dispatch<React.SetStateAction<T[]>>;
  hasActiveFilters: boolean;
  isLoading: boolean;
  viewMode: "active" | "trash";
  reorderFn: (orderedIds: string[]) => Promise<T[]>;
  reorderEndpointPath: string;
  moduleLabel: string;
  toast: ToastLike;
}

/**
 * Reusable drag-and-drop category sorting hook using @dnd-kit sensors,
 * filter-active guard, optimistic sequential numbering (1..N), and API error rollback.
 */
export function useCategoryReorder<T extends { id: string; displayOrder: number }>({
  categories,
  setCategories,
  hasActiveFilters,
  isLoading,
  viewMode,
  reorderFn,
  reorderEndpointPath,
  moduleLabel,
  toast,
}: UseCategoryReorderOptions<T>) {
  const [reorderSaving, setReorderSaving] = useState(false);
  const [reorderError, setReorderError] = useState<string | null>(null);

  const canReorder =
    viewMode === "active" &&
    !hasActiveFilters &&
    !reorderSaving &&
    !isLoading &&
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
      const updated = await reorderFn(orderedIds);
      if (Array.isArray(updated) && updated.length > 0) {
        setCategories(updated);
      }
      toast.success(`${moduleLabel} category order updated.`);
    } catch (err: unknown) {
      setCategories(previousCategories);
      const rawMsg =
        (err as Error)?.message ||
        "Failed to save category order. Previous order restored.";
      const msg =
        rawMsg === "Invalid category ID format. Must be a valid UUID."
          ? `Reorder endpoint (${reorderEndpointPath}) is not active on the connected API server yet. Please point VITE_API_URL to your updated backend or deploy the latest backend.`
          : rawMsg;
      setReorderError(msg);
      toast.error(msg);
    } finally {
      setReorderSaving(false);
    }
  };

  return {
    sensors,
    canReorder,
    reorderDisabledReason,
    reorderSaving,
    reorderError,
    dismissReorderError: () => setReorderError(null),
    handleDragEnd,
  };
}
