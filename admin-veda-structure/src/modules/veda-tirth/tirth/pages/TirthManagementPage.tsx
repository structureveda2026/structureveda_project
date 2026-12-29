import { useCallback, useEffect, useRef, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  EyeOff,
  FileSpreadsheet,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Star,
  Upload,
  X,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { tirthAdminService } from "../services/tirthAdmin.service";
import { parseTirthBulkText, SAMPLE_TIRTH_BULK_JSON } from "../utils/tirthBulkFile";
import TirthEditorDrawer from "../components/TirthEditorDrawer";
import type { TirthBulkResponse, TirthDestination, TirthStatus } from "../types/tirth.types";

const STATUS_FILTERS: Array<{ value: "" | TirthStatus; label: string }> = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

export default function TirthManagementPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<TirthDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | TirthStatus>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedUnfiltered, setLoadedUnfiltered] = useState(false);
  const [orderBusy, setOrderBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const requestId = useRef(0);
  const filtered = Boolean(search.trim() || statusFilter);
  const canReorder = !filtered && loadedUnfiltered && !loading && !error && !orderBusy;

  // Drawer Editor state (same page)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TirthDestination | null>(null);

  // Fast Bulk Upload modal state (same page)
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkResult, setBulkResult] = useState<TirthBulkResponse | null>(null);

  const loadTirthas = useCallback(async () => {
    const request = ++requestId.current;
    setLoading(true);
    setLoadedUnfiltered(false);
    setError(null);
    try {
      const response = await tirthAdminService.list({
        page,
        limit: 100,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        includeArchived: statusFilter === "archived",
      });
      if (request !== requestId.current) return;
      const rows = response.data || [];
      const pages = Math.max(1, response.totalPages);
      if (page > pages) {
        setPage(pages);
        return;
      }
      setItems(rows);
      setTotalPages(pages);
      setLoadedUnfiltered(!filtered && response.total === rows.length);
    } catch (err) {
      if (request === requestId.current) {
        setError(err instanceof Error ? err.message : "Unable to load Tirth destinations.");
      }
    } finally {
      if (request === requestId.current) setLoading(false);
    }
  }, [filtered, page, search, statusFilter]);

  useEffect(() => {
    void loadTirthas();
    return () => { requestId.current += 1; };
  }, [loadTirthas, revision]);

  const handleTogglePublish = async (item: TirthDestination) => {
    try {
      if (item.status === "published") {
        await tirthAdminService.unpublish(item.id);
        showToast(`${item.name} moved to draft`, "success");
      } else {
        await tirthAdminService.publish(item.id);
        showToast(`${item.name} published`, "success");
      }
      setRevision((current) => current + 1);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : "Action failed.");
      showToast(msg, "error");
    }
  };

  const handleToggleFeature = async (item: TirthDestination) => {
    try {
      await tirthAdminService.toggleFeature(item.id, !item.isFeatured);
      showToast(
        !item.isFeatured ? `${item.name} marked featured` : `${item.name} unfeatured`,
        "success",
      );
      setRevision((current) => current + 1);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to update feature flag", "error");
    }
  };

  const handleArchive = async (item: TirthDestination) => {
    if (!window.confirm(`Archive ${item.name}?`)) return;
    try {
      await tirthAdminService.archive(item.id);
      showToast(`${item.name} archived`, "success");
      setRevision((current) => current + 1);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to archive", "error");
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    if (!canReorder) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const payload = reordered.map((entry, idx) => ({ id: entry.id, displayOrder: idx + 1 }));
    setOrderBusy(true);
    setItems(reordered.map((entry, idx) => ({ ...entry, displayOrder: idx + 1 })));
    try {
      await tirthAdminService.reorder(payload);
      showToast("Display order saved", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Reorder failed", "error");
      setItems(items);
    } finally {
      setOrderBusy(false);
    }
  };

  const handleBulkFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    setBulkText(text);
    setBulkResult(null);
  };

  const handleBulkUpload = async () => {
    setBulkSubmitting(true);
    setBulkResult(null);
    try {
      const parsed = parseTirthBulkText(bulkText);
      const result = await tirthAdminService.bulkUpsert(parsed);
      setBulkResult(result);
      showToast(
        `Bulk upload: ${result.createdCount} created, ${result.updatedCount} updated`,
        result.errorCount > 0 ? "warning" : "success",
      );
      setRevision((current) => current + 1);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Bulk upload failed", "error");
    } finally {
      setBulkSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-800 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-saffron-500" />
            Holy Tirthas Management
          </h1>
          <p className="text-sm text-charcoal-500 mt-0.5">
            Single-page control center for Tirth Dhams, Darshan &amp; Aarti schedules, and fast bulk uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadTirthas()}
            disabled={orderBusy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-cream-200 bg-white text-sm font-medium text-charcoal-700 hover:bg-cream-50"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setBulkResult(null);
              setBulkOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-saffron-300 bg-saffron-50 text-saffron-700 text-sm font-semibold hover:bg-saffron-100"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Fast Bulk Upload
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-saffron-500 text-white text-sm font-semibold hover:bg-saffron-600"
          >
            <Plus className="w-4 h-4" />
            Add Tirth
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-xl border border-cream-200">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            aria-label="Search Tirth destinations"
            maxLength={200}
            disabled={orderBusy}
            onChange={(e) => { setLoadedUnfiltered(false); setSearch(e.target.value); setPage(1); }}
            placeholder="Search by Dham name, slug, temple, or location..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-cream-200 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              aria-pressed={statusFilter === tab.value}
              disabled={orderBusy}
              onClick={() => {
                if (statusFilter === tab.value) return;
                setLoadedUnfiltered(false);
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === tab.value
                  ? "bg-saffron-500 text-white"
                  : "bg-cream-100 text-charcoal-600 hover:bg-cream-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
          {filtered && <button type="button" className="btn-secondary" onClick={() => {
            setSearch("");
            setStatusFilter("");
            setPage(1);
          }}>Clear filters</button>}
        </div>
      </div>

      {filtered && <p className="text-xs text-charcoal-600">Clear filters to change the display order.</p>}
      {!filtered && totalPages > 1 && <p className="text-xs text-charcoal-600">Reordering is available when all destinations fit on one page.</p>}

      {/* Content */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadTirthas()}
            className="px-3 py-1 rounded bg-red-600 text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-cream-200 overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-charcoal-500 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-saffron-500" />
            Loading Tirth destinations...
          </div>
        ) : error ? null : items.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-charcoal-600 font-medium">{filtered ? "No destinations match these filters." : "No Tirth destinations found."}</p>
            {!filtered && (
              <p className="text-xs text-charcoal-500">Use Add Tirth or Fast Bulk Upload to add destinations.</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Tirth Dham</th>
                  <th className="py-3 px-4">Temple &amp; Location</th>
                  <th className="py-3 px-4">Darshan Timings</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100 text-sm">
                {items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-cream-50/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <span className="w-6 text-xs font-mono text-charcoal-500">
                          {item.displayOrder}
                        </span>
                        <button
                          type="button"
                          aria-label={`Move ${item.name} up`}
                          disabled={!canReorder || idx === 0}
                          onClick={() => void handleMoveOrder(idx, -1)}
                          className="p-1 rounded hover:bg-cream-200 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${item.name} down`}
                          disabled={!canReorder || idx === items.length - 1}
                          onClick={() => void handleMoveOrder(idx, 1)}
                          className="p-1 rounded hover:bg-cream-200 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {item.heroImage?.url ? (
                          <img
                            src={item.heroImage.url}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover border border-cream-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-cream-100 flex items-center justify-center text-charcoal-400 shrink-0">
                            <MapPin className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-charcoal-800">{item.name}</div>
                          <div className="text-xs text-charcoal-500">{item.hindiName || item.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-charcoal-700 font-medium">{item.templeName || "—"}</div>
                      <div className="text-xs text-charcoal-400">{item.location || "—"}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-charcoal-600">
                      {item.darshanTimings || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          item.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.status === "archived"
                              ? "bg-charcoal-100 text-charcoal-600"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleFeature(item)}
                          title="Toggle Featured"
                          className={`p-1.5 rounded-lg border ${
                            item.isFeatured
                              ? "border-amber-300 bg-amber-50 text-amber-600"
                              : "border-cream-200 text-charcoal-400 hover:text-charcoal-700"
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(item)}
                          title={item.status === "published" ? "Unpublish" : "Publish"}
                          className="p-1.5 rounded-lg border border-cream-200 text-charcoal-600 hover:bg-cream-100"
                        >
                          {item.status === "published" ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setDrawerOpen(true);
                          }}
                          title="Edit"
                          className="p-1.5 rounded-lg border border-cream-200 text-charcoal-600 hover:bg-cream-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {item.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => void handleArchive(item)}
                            title="Archive"
                            className="p-1.5 rounded-lg border border-cream-200 text-red-500 hover:bg-red-50"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!error && totalPages > 1 && (
        <nav aria-label="Tirth pagination" className="flex items-center justify-end gap-3 text-sm">
          <button type="button" className="btn-secondary" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {totalPages}</span>
          <button type="button" className="btn-secondary" disabled={loading || page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      )}

      {/* Same-page Slide-Over Editor Drawer */}
      <TirthEditorDrawer
        open={drawerOpen}
        initialTirth={editingItem}
        onClose={() => setDrawerOpen(false)}
        onSaved={() => {
          showToast("Tirth destination saved", "success");
          setRevision((current) => current + 1);
        }}
      />

      {/* Same-page Fast Bulk Upload Modal */}
      {bulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-charcoal-800">Fast Bulk Upload Tirthas</h2>
                <p className="text-xs text-charcoal-500">
                  Upload a JSON/CSV file or paste JSON/CSV below to create or update up to 100 Tirthas in one click.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="p-2 rounded-lg text-charcoal-400 hover:bg-cream-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cream-100 text-charcoal-700 text-xs font-semibold cursor-pointer hover:bg-cream-200">
                <Upload className="w-3.5 h-3.5" />
                <span>Choose JSON / CSV File</span>
                <input
                  type="file"
                  accept=".json,.csv,application/json,text/csv"
                  className="hidden"
                  onChange={(e) => void handleBulkFile(e.target.files?.[0] || null)}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setBulkText(JSON.stringify(SAMPLE_TIRTH_BULK_JSON, null, 2));
                  setBulkResult(null);
                }}
                className="px-3 py-1.5 rounded-lg border border-saffron-300 text-saffron-700 text-xs font-semibold hover:bg-saffron-50"
              >
                Load Sample JSON Template
              </button>
            </div>

            <textarea
              rows={12}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder='Paste JSON array or CSV rows (headers: slug,name,hindiName,location,templeName,darshanTimings,heroImageUrl,status)'
              className="w-full p-3 rounded-xl border border-cream-200 font-mono text-xs"
            />

            {bulkResult && (
              <div className="p-3 rounded-lg bg-cream-50 border border-cream-200 text-xs space-y-1">
                <div className="font-semibold text-charcoal-800">
                  Created: {bulkResult.createdCount} | Updated: {bulkResult.updatedCount} | Errors:{" "}
                  {bulkResult.errorCount}
                </div>
                {bulkResult.errors.map((err) => (
                  <div key={err.index} className="text-red-600">
                    Row {err.index + 1} ({err.slug || "unknown"}): {err.message}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="px-4 py-2 rounded-lg border border-cream-200 text-sm text-charcoal-600"
              >
                Close
              </button>
              <button
                type="button"
                disabled={bulkSubmitting || !bulkText.trim()}
                onClick={() => void handleBulkUpload()}
                className="px-5 py-2 rounded-lg bg-saffron-500 text-white text-sm font-semibold hover:bg-saffron-600 disabled:opacity-50"
              >
                {bulkSubmitting ? "Uploading..." : "Upload & Save All"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
