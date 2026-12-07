import { useState } from "react";
import { Trash2, RotateCcw, AlertCircle, X, ArrowLeft, Loader2 } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";

export interface TrashTableItem {
  id: string;
  name: string;
  slug: string;
  typeLabel: string;
  infoText?: string;
  isActive: boolean;
  deletedAt?: string | null;
}

interface TrashTableViewProps {
  items: TrashTableItem[];
  loading: boolean;
  entityPluralLabel: string;
  dependencyError: string | null;
  onDismissError: () => void;
  onBackToCatalogue: () => void;
  onRestore: (item: TrashTableItem) => Promise<void>;
  onPermanentDelete: (item: TrashTableItem) => Promise<void>;
}

const formatDeletedDate = (dateValue?: string | null) => {
  if (!dateValue) return "—";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function TrashTableView({
  items,
  loading,
  entityPluralLabel,
  dependencyError,
  onDismissError,
  onBackToCatalogue,
  onRestore,
  onPermanentDelete,
}: TrashTableViewProps) {
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [purgingId, setPurgingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<TrashTableItem | null>(null);

  const handleRestoreClick = async (item: TrashTableItem) => {
    setRestoringId(item.id);
    try {
      await onRestore(item);
    } finally {
      setRestoringId(null);
    }
  };

  const handleConfirmPermanentDelete = async () => {
    if (!confirmTarget) return;
    setPurgingId(confirmTarget.id);
    try {
      await onPermanentDelete(confirmTarget);
    } finally {
      setPurgingId(null);
      setConfirmTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Trash2 className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
          <div className="text-sm text-amber-900">
            <span className="font-semibold">Trash ({entityPluralLabel}):</span> Items listed here are hidden from the public website and checkout, while preserving historical bookings and payments. Restoring returns an item with its previous status intact.
          </div>
        </div>
        <button
          type="button"
          onClick={onBackToCatalogue}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white border border-amber-300 rounded-lg hover:bg-amber-50 shrink-0 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Catalogue
        </button>
      </div>

      {dependencyError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-start justify-between gap-3 text-red-800"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <span>{dependencyError}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="p-1 text-red-500 hover:text-red-700 rounded cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-charcoal-100 p-10 text-center text-sm text-charcoal-500 flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-saffron-500" />
          <span>Loading deleted {entityPluralLabel.toLowerCase()}...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-charcoal-100 p-12 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-charcoal-50 flex items-center justify-center text-charcoal-400">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-charcoal-800">Trash is empty</h3>
          <p className="text-sm text-charcoal-400 mt-1 max-w-md mx-auto">
            No deleted {entityPluralLabel.toLowerCase()} are currently in Trash.
          </p>
          <button
            type="button"
            onClick={onBackToCatalogue}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-charcoal-700 bg-white border border-charcoal-200 rounded-lg hover:bg-charcoal-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalogue
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-charcoal-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-charcoal-100 bg-charcoal-50/60 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Details / Category</th>
                  <th className="py-3.5 px-4">Previous Status</th>
                  <th className="py-3.5 px-4">Deleted Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100 text-sm">
                {items.map((item) => {
                  const isRestoring = restoringId === item.id;
                  const isPurging = purgingId === item.id;
                  const isBusy = isRestoring || isPurging;

                  return (
                    <tr key={item.id} className="hover:bg-charcoal-50/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-charcoal-800">{item.name}</div>
                        <div className="text-xs text-charcoal-400 font-mono">/{item.slug}</div>
                      </td>
                      <td className="py-3.5 px-4 text-charcoal-600">{item.typeLabel}</td>
                      <td className="py-3.5 px-4 text-charcoal-600">{item.infoText || "—"}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={item.isActive ? "Active" : "Inactive"} />
                      </td>
                      <td className="py-3.5 px-4 text-charcoal-500 whitespace-nowrap">
                        {formatDeletedDate(item.deletedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRestoreClick(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            {isRestoring ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <RotateCcw className="w-3.5 h-3.5" />
                            )}
                            Restore
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmTarget(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            {isPurging ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            Permanently Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleConfirmPermanentDelete}
        title={`Permanently Delete "${confirmTarget?.name || ""}"?`}
        message={`Permanent deletion cannot be undone and will remove "${confirmTarget?.name || ""}" from the database permanently. Note: Deletion will be blocked automatically if any bookings, payments, Special Puja dependencies, or dependent services exist.`}
        confirmText="Permanently Delete"
        cancelText="Cancel"
        danger={true}
        loading={Boolean(purgingId)}
      />
    </div>
  );
}
