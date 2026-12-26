import { AlertCircle, GripVertical, Info, Loader2, X } from "lucide-react";

interface CategoryReorderStatusBarProps {
  visible: boolean;
  hasActiveFilters: boolean;
  reorderSaving: boolean;
  moduleLabel: string;
  onClearFilters: () => void;
}

/**
 * Inline status & filter-guard strip for category reordering.
 */
export function CategoryReorderStatusBar({
  visible,
  hasActiveFilters,
  reorderSaving,
  moduleLabel,
  onClearFilters,
}: CategoryReorderStatusBarProps) {
  if (!visible) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cream-100 text-xs">
      {hasActiveFilters ? (
        <div className="flex items-center gap-2 text-amber-800">
          <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>
            Drag-and-drop sorting is paused while search or status filters are
            active.
          </span>
          <button
            type="button"
            onClick={onClearFilters}
            className="font-semibold underline hover:text-amber-950 cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-charcoal-500">
          <GripVertical className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
          <span>
            Drag rows (or focus a handle and use Space + Arrow keys) to set the
            public {moduleLabel} display sequence.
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
  );
}

interface CategoryReorderErrorBannerProps {
  error: string | null;
  onDismiss: () => void;
}

export function CategoryReorderErrorBanner({
  error,
  onDismiss,
}: CategoryReorderErrorBannerProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="card p-4 border-red-200 bg-red-50 text-red-800 flex items-start justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 text-sm">
        <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
        <span>{error}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="p-1 text-red-500 hover:text-red-700 rounded cursor-pointer"
        aria-label="Dismiss reorder error"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
