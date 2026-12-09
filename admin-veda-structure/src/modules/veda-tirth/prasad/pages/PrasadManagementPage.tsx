import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/context/ToastContext";
import { resolveMediaUrl } from "@/services/mediaUploadService";
import PrasadProductEditor from "../components/PrasadProductEditor";
import { prasadAdminService, toPrasadInput } from "../services/prasadAdmin.service";
import type {
  PrasadListParams,
  PrasadProduct,
  PrasadProductInput,
} from "../types/prasad.types";
import {
  BULK_CSV_COLUMNS,
  parsePrasadCsv,
  parsePrasadJson,
  productsToPrasadCsv,
} from "../utils/prasadBulkFile";

type StatusFilter = "all" | "draft" | "published" | "archived";
type ActiveFilter = "all" | "active" | "inactive";

const PAGE_SIZE = 20;
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const normalizeDestination = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, "-");
const DESTINATIONS: Record<string, { label: string; value: string }> = {
  kashi: { label: "Kashi", value: "kashi" },
  ayodhya: { label: "Ayodhya", value: "ayodhya" },
  vrindavan: { label: "Vrindavan", value: "vrindavan" },
  haridwar: { label: "Haridwar", value: "haridwar" },
  "shani-shingnapur": { label: "Shani Shingnapur", value: "shani-shingnapur" },
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;
  return "The Prasad request could not be completed.";
};

const downloadFile = (name: string, content: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
};

const statusClass: Record<PrasadProduct["status"], string> = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-green-50 text-green-700",
  archived: "bg-red-50 text-red-700",
};

export default function PrasadManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { success, error: showError } = useToast();
  const destinationSlug = searchParams.get("destination") || "";
  const selectedPlace = Object.prototype.hasOwnProperty.call(DESTINATIONS, destinationSlug)
    ? destinationSlug
    : "";
  const destination = selectedPlace ? DESTINATIONS[selectedPlace].value : "";
  const destinationTitle = selectedPlace ? DESTINATIONS[selectedPlace].label : "";
  const [products, setProducts] = useState<PrasadProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState<PrasadProduct | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState<PrasadProduct | null>(null);
  const [confirmBulkArchive, setConfirmBulkArchive] = useState(false);
  const [archiveBusy, setArchiveBusy] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [orderEdits, setOrderEdits] = useState<Record<string, number>>({});
  const [orderBusy, setOrderBusy] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  const importInput = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchText.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
  }, [selectedPlace, status, activeFilter, search]);

  const loadProducts = useCallback(async () => {
    const currentRequest = ++requestId.current;
    if (!selectedPlace) {
      setProducts([]);
      setTotal(0);
      setTotalPages(0);
      setErrorMessage("");
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMessage("");
    const params: PrasadListParams = {
      page,
      limit: PAGE_SIZE,
      search: search || undefined,
      status: status === "all" ? undefined : status,
      destination: destination || undefined,
      isActive:
        activeFilter === "all" ? undefined : activeFilter === "active",
    };
    try {
      const response = await prasadAdminService.list(params);
      if (currentRequest !== requestId.current) return;
      setProducts(response.data);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (loadError) {
      if (currentRequest !== requestId.current) return;
      setProducts([]);
      setTotal(0);
      setTotalPages(0);
      setErrorMessage(getErrorMessage(loadError));
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [activeFilter, destination, page, search, selectedPlace, status]);

  useEffect(() => {
    void loadProducts();
    return () => {
      requestId.current += 1;
    };
  }, [loadProducts]);

  const selectedProducts = useMemo(
    () => products.filter((product) => selectedIds.has(product.id)),
    [products, selectedIds],
  );
  const allVisibleSelected =
    products.length > 0 && products.every((product) => selectedIds.has(product.id));
  const hasArchivedSelection = selectedProducts.some(
    (product) => product.status === "archived",
  );

  const toggleProductSelection = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleVisibleSelection = () => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) products.forEach((product) => next.delete(product.id));
      else products.forEach((product) => next.add(product.id));
      return next;
    });
  };

  const saveProduct = async (
    payload: PrasadProductInput,
    publishAfterSave: boolean,
  ) => {
    let saved: PrasadProduct;
    if (editingProduct) {
      saved = await prasadAdminService.update(editingProduct.id, payload);
    } else {
      saved = await prasadAdminService.create({
        ...payload,
        status: "draft",
      });
    }
    if (publishAfterSave && saved.status !== "published") {
      saved = await prasadAdminService.publish(saved.id);
    }
    setEditorOpen(false);
    setEditingProduct(null);
    success(publishAfterSave ? "Prasad product published." : "Prasad product saved.");
    await loadProducts();
  };

  const archiveProduct = async () => {
    if (!confirmArchive) return;
    setArchiveBusy(true);
    try {
      await prasadAdminService.archive(confirmArchive.id);
      success("Product archived. It is no longer visible in public listings.");
      setConfirmArchive(null);
      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(confirmArchive.id);
        return next;
      });
      await loadProducts();
    } catch (archiveError) {
      showError(getErrorMessage(archiveError));
    } finally {
      setArchiveBusy(false);
    }
  };

  const updateProduct = async (
    product: PrasadProduct,
    action: "publish" | "unpublish" | "feature",
  ) => {
    try {
      if (action === "publish") await prasadAdminService.publish(product.id);
      else if (action === "unpublish") await prasadAdminService.unpublish(product.id);
      else await prasadAdminService.setFeatured(product.id, !product.isFeatured);
      success(
        action === "publish"
          ? "Product published."
          : action === "unpublish"
            ? "Product unpublished."
            : product.isFeatured
              ? "Product removed from featured."
              : "Product marked as featured.",
      );
      await loadProducts();
    } catch (updateError) {
      showError(getErrorMessage(updateError));
    }
  };

  const applyBulkStatus = async (nextStatus: "published" | "draft") => {
    if (!selectedProducts.length || hasArchivedSelection) return;
    setBulkBusy(true);
    try {
      const items = selectedProducts.map((product) =>
        toPrasadInput(product, {
          status: nextStatus,
          ...(nextStatus === "published" ? { isActive: true } : {}),
        }),
      );
      await prasadAdminService.bulkUpsert(items);
      success(
        nextStatus === "published"
          ? `${items.length} product(s) published.`
          : `${items.length} product(s) moved to drafts.`,
      );
      setSelectedIds(new Set());
      await loadProducts();
    } catch (bulkError) {
      showError(getErrorMessage(bulkError));
    } finally {
      setBulkBusy(false);
    }
  };

  const archiveSelected = async () => {
    if (!selectedProducts.length || hasArchivedSelection) return;
    setArchiveBusy(true);
    const failures: string[] = [];
    try {
      for (const product of selectedProducts) {
        try {
          await prasadAdminService.archive(product.id);
        } catch (archiveError) {
          failures.push(`${product.name}: ${getErrorMessage(archiveError)}`);
        }
      }
      setSelectedIds(new Set());
      setConfirmBulkArchive(false);
      if (failures.length) {
        showError(`Could not archive: ${failures.join(", ")}.`);
      } else {
        success(`${selectedProducts.length} product(s) archived.`);
      }
      await loadProducts();
    } finally {
      setArchiveBusy(false);
    }
  };

  const changeOrder = (productId: string, value: string) => {
    if (!value.trim()) {
      setOrderEdits((current) => {
        const next = { ...current };
        delete next[productId];
        return next;
      });
      return;
    }
    const order = Number(value);
    if (!Number.isInteger(order) || order < 0) return;
    setOrderEdits((current) => ({ ...current, [productId]: order }));
  };

  const saveVisibleOrder = async () => {
    const items = Object.entries(orderEdits).map(([id, displayOrder]) => ({
      id,
      displayOrder,
    }));
    if (!items.length) return;
    setOrderBusy(true);
    try {
      await prasadAdminService.reorder(items);
      setOrderEdits({});
      success("Listing order updated.");
      await loadProducts();
    } catch (orderError) {
      showError(getErrorMessage(orderError));
    } finally {
      setOrderBusy(false);
    }
  };

  const exportCsv = async () => {
    setFileBusy(true);
    try {
      const allProducts = await prasadAdminService.all({ destination });
      downloadFile(
        `prasad-${selectedPlace}-products.csv`,
        productsToPrasadCsv(allProducts),
        "text/csv;charset=utf-8",
      );
      success(`${allProducts.length} product(s) exported for ${destinationTitle}.`);
    } catch (exportError) {
      showError(getErrorMessage(exportError));
    } finally {
      setFileBusy(false);
    }
  };

  const importFile = async (file: File) => {
    if (file.size > MAX_IMPORT_BYTES) {
      showError("Import files must be 5 MB or smaller.");
      return;
    }
    setFileBusy(true);
    try {
      const text = await file.text();
      const items = file.name.toLowerCase().endsWith(".csv")
        ? parsePrasadCsv(text)
        : parsePrasadJson(text);
      const currentProducts = await prasadAdminService.all();
      const productsById = new Map(currentProducts.map((product) => [product.id, product]));
      const productsBySlug = new Map(currentProducts.map((product) => [product.slug, product]));
      const placeItems = items.map((item) => {
        const existing = item.id
          ? productsById.get(item.id)
          : item.slug
            ? productsBySlug.get(item.slug)
            : undefined;
        const rowDestination = item.destination ? normalizeDestination(item.destination) : "";
        const existingDestination = existing?.destination
          ? normalizeDestination(existing.destination)
          : "";
        if (existing && existingDestination !== destination) {
          throw new Error(
            `${item.name || item.slug || "An imported row"} belongs to a different place than ${destinationTitle}.`,
          );
        }
        if (rowDestination && rowDestination !== destination) {
          throw new Error(
            `${item.name || item.slug || "An imported row"} belongs to a different place than ${destinationTitle}.`,
          );
        }
        return { ...item, destination };
      });
      const response = await prasadAdminService.bulkUpsert(placeItems);
      setSelectedIds(new Set());
      success(
        `Import complete: ${response.created} created, ${response.updated} updated.`,
      );
      await loadProducts();
    } catch (importError) {
      showError(getErrorMessage(importError));
    } finally {
      setFileBusy(false);
    }
  };

  const downloadTemplate = () => {
    downloadFile(
      "prasad-products-template.csv",
      `${BULK_CSV_COLUMNS.join(",")}\r\n`,
      "text/csv;charset=utf-8",
    );
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-charcoal-500">
            <span>Veda-Tirth</span>
            <span>/</span>
            <span>Prasad</span>
            {destination && (
              <>
                <span>/</span>
                <span className="font-medium text-saffron-700">{destinationTitle}</span>
              </>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-charcoal-900">Prasad management</h1>
          <p className="mt-1 max-w-3xl text-sm text-charcoal-500">
            Manage product content, destination details, pricing, images and publishing from one workspace.
          </p>
        </div>
        {selectedPlace && (
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setEditorOpen(true);
            }}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Add Prasad
          </button>
        )}
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-saffron-200 bg-saffron-50/50 p-5">
        <div>
          <h2 className="text-base font-semibold text-charcoal-800">Step 1: Select a place</h2>
          <p className="mt-1 text-sm text-charcoal-500">
            Choose the Tirth first. Its Prasad list and new-product form will open below.
          </p>
        </div>
        <label className="w-full max-w-sm">
          <span className="text-sm font-medium text-charcoal-700">Place / Tirth</span>
          <select
            value={selectedPlace}
            onChange={(event) => {
              const next = new URLSearchParams(searchParams);
              if (event.target.value) next.set("destination", event.target.value);
              else next.delete("destination");
              setSearchParams(next);
            }}
            className="mt-1.5 w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-charcoal-800 outline-none focus:border-saffron-400 focus:ring-2 focus:ring-saffron-100"
          >
            <option value="">Choose a place...</option>
            {Object.entries(DESTINATIONS).map(([value, place]) => (
              <option key={value} value={value}>{place.label}</option>
            ))}
          </select>
        </label>
      </section>

      {selectedPlace ? (
        <>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-cream-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400">Matching products</p>
          <p className="mt-1 text-2xl font-bold text-charcoal-800">{total}</p>
        </div>
        <div className="rounded-xl border border-cream-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400">Published on this page</p>
          <p className="mt-1 text-2xl font-bold text-green-700">
            {products.filter((product) => product.status === "published").length}
          </p>
        </div>
        <div className="rounded-xl border border-cream-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400">Drafts on this page</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {products.filter((product) => product.status === "draft").length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => importInput.current?.click()}
              disabled={fileBusy}
              className="btn-secondary inline-flex items-center gap-2"
            >
              {fileBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
              Import CSV / JSON
            </button>
            <input
              ref={importInput}
              type="file"
              accept=".csv,.json,text/csv,application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importFile(file);
                event.currentTarget.value = "";
              }}
            />
            <button type="button" onClick={downloadTemplate} className="btn-secondary inline-flex items-center gap-2">
              <Download className="h-4 w-4" /> CSV template
            </button>
            <button
              type="button"
              onClick={() => void exportCsv()}
              disabled={fileBusy}
              className="btn-secondary inline-flex items-center gap-2"
            >
              <Download className="h-4 w-4" /> Export all
            </button>
          </div>
          <button
            type="button"
            onClick={() => void loadProducts()}
            disabled={loading}
            className="rounded-lg p-2 text-charcoal-500 hover:bg-cream-100 disabled:opacity-50"
            title="Refresh products"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-cream-200 bg-cream-50/50 p-4">
          <label className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search name, slug or temple..."
              className="w-full rounded-lg border border-cream-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-saffron-400 focus:ring-2 focus:ring-saffron-100"
            />
          </label>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className="rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-charcoal-700 outline-none"
            aria-label="Filter by publishing status"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value as ActiveFilter)}
            className="rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-charcoal-700 outline-none"
            aria-label="Filter by availability"
          >
            <option value="all">All availability</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {Object.keys(orderEdits).length > 0 && (
            <button
              type="button"
              onClick={() => void saveVisibleOrder()}
              disabled={orderBusy}
              className="btn-primary inline-flex items-center gap-2"
            >
              {orderBusy && <LoaderCircle className="h-4 w-4 animate-spin" />}
              Save page order ({Object.keys(orderEdits).length})
            </button>
          )}
        </div>

        {selectedProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-cream-200 bg-saffron-50/60 px-4 py-3">
            <span className="mr-2 text-sm font-medium text-charcoal-700">
              {selectedProducts.length} selected
            </span>
            <button
              type="button"
              onClick={() => void applyBulkStatus("published")}
              disabled={bulkBusy || hasArchivedSelection}
              className="rounded-lg border border-green-200 bg-white px-3 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
            >
              Publish selected
            </button>
            <button
              type="button"
              onClick={() => void applyBulkStatus("draft")}
              disabled={bulkBusy || hasArchivedSelection}
              className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
            >
              Move to drafts
            </button>
            <button
              type="button"
              onClick={() => setConfirmBulkArchive(true)}
              disabled={bulkBusy || hasArchivedSelection}
              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              Archive selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="ml-auto px-2 py-1 text-xs text-charcoal-500 hover:text-charcoal-800"
            >
              Clear selection
            </button>
          </div>
        )}

        {errorMessage ? (
          <div className="p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-charcoal-300" />
            <h2 className="mt-3 text-base font-semibold text-charcoal-800">Could not load Prasad products</h2>
            <p role="alert" className="mx-auto mt-1 max-w-xl text-sm text-red-600">{errorMessage}</p>
            <button type="button" onClick={() => void loadProducts()} className="btn-primary mt-4 inline-flex items-center gap-2">
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        ) : loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-charcoal-500">
            <LoaderCircle className="h-5 w-5 animate-spin text-saffron-500" />
            Loading Prasad products...
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-charcoal-300" />
            <h2 className="mt-3 text-base font-semibold text-charcoal-800">No Prasad products found</h2>
            <p className="mt-1 text-sm text-charcoal-500">
              {search || status !== "all" || destination
                ? "Try a different search or filter."
                : "Create a product or import your catalogue to get started."}
            </p>
            {!search && status === "all" && !destination && (
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setEditorOpen(true);
                }}
                className="btn-primary mt-4 inline-flex items-center gap-2"
              >
                <Plus className="h-4 w-4" /> Create first product
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1020px] text-left">
                <thead className="bg-cream-50 text-xs font-semibold uppercase tracking-wide text-charcoal-500">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleVisibleSelection}
                        aria-label="Select all visible products"
                      />
                    </th>
                    <th className="px-3 py-3">Product</th>
                    <th className="px-3 py-3">Tirth / temple</th>
                    <th className="px-3 py-3">Price</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Order</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {products.map((product) => {
                    const thumbnail = resolveMediaUrl(product.mainImage?.url);
                    return (
                      <tr key={product.id} className="hover:bg-cream-50/60">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(product.id)}
                            onChange={() => toggleProductSelection(product.id)}
                            aria-label={`Select ${product.name}`}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex min-w-[250px] items-center gap-3">
                            {thumbnail ? (
                              <img src={thumbnail} alt="" className="h-12 w-12 rounded-lg object-cover" />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-cream-100 text-charcoal-300">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-charcoal-800">{product.name}</p>
                              {product.hindiName && <p className="truncate text-xs text-charcoal-500">{product.hindiName}</p>}
                              <p className="truncate text-[11px] text-charcoal-400">/{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-sm text-charcoal-700">{product.destination || "—"}</p>
                          <p className="text-xs text-charcoal-500">{product.templeName || "No temple set"}</p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-sm font-semibold text-charcoal-800">
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                              maximumFractionDigits: 2,
                            }).format(product.price)}
                          </p>
                          <p className="text-xs text-charcoal-500">
                            Stock: {product.stock} · {product.isActive ? "Active" : "Inactive"}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[product.status]}`}>
                            {product.status}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <input
                            aria-label={`Listing order for ${product.name}`}
                            type="number"
                            min={0}
                            step={1}
                            value={orderEdits[product.id] ?? product.displayOrder}
                            onChange={(event) => changeOrder(product.id, event.target.value)}
                            className="w-20 rounded-md border border-cream-300 px-2 py-1.5 text-sm outline-none focus:border-saffron-400"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            {product.status !== "archived" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void updateProduct(product, "feature")}
                                  className={`rounded-lg p-2 hover:bg-cream-100 ${product.isFeatured ? "text-amber-500" : "text-charcoal-400"}`}
                                  title={product.isFeatured ? "Remove featured status" : "Feature product"}
                                  aria-label={product.isFeatured ? "Unfeature product" : "Feature product"}
                                >
                                  <Star className="h-4 w-4" fill={product.isFeatured ? "currentColor" : "none"} />
                                </button>
                                {product.status === "published" ? (
                                  <button
                                    type="button"
                                    onClick={() => void updateProduct(product, "unpublish")}
                                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50"
                                  >
                                    Unpublish
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => void updateProduct(product, "publish")}
                                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
                                  >
                                    Publish
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setEditorOpen(true);
                                  }}
                                  className="rounded-lg p-2 text-charcoal-500 hover:bg-cream-100"
                                  title="Edit product"
                                  aria-label={`Edit ${product.name}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmArchive(product)}
                                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                  title="Archive product"
                                  aria-label={`Archive ${product.name}`}
                                >
                                  <Archive className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 px-4 py-3">
              <p className="text-sm text-charcoal-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-cream-300 p-2 text-charcoal-600 hover:bg-cream-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-20 text-center text-sm text-charcoal-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={page >= totalPages}
                  className="rounded-lg border border-cream-300 p-2 text-charcoal-600 hover:bg-cream-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-cream-300 bg-white px-6 py-14 text-center">
          <Package className="mx-auto h-10 w-10 text-charcoal-300" />
          <h2 className="mt-3 text-lg font-semibold text-charcoal-800">Choose a place to continue</h2>
          <p className="mx-auto mt-1 max-w-lg text-sm text-charcoal-500">
            The product list, bulk tools and Prasad form appear after you select a Tirth above.
          </p>
        </div>
      )}

      {editorOpen && (
        <PrasadProductEditor
          key={editingProduct?.id || "new"}
          product={editingProduct}
          initialDestination={destination}
          onClose={() => {
            setEditorOpen(false);
            setEditingProduct(null);
          }}
          onSave={saveProduct}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmArchive)}
        onClose={() => setConfirmArchive(null)}
        onConfirm={archiveProduct}
        title="Archive Prasad product"
        message={`Archive ${confirmArchive?.name || "this product"}? It will be removed from public listings but retained in the admin archive.`}
        confirmText="Archive"
        danger
        loading={archiveBusy}
      />
      <ConfirmDialog
        isOpen={confirmBulkArchive}
        onClose={() => setConfirmBulkArchive(false)}
        onConfirm={archiveSelected}
        title="Archive selected products"
        message={`Archive ${selectedProducts.length} selected product(s)? They will be retained in the admin archive.`}
        confirmText="Archive selected"
        danger
        loading={archiveBusy}
      />
    </div>
  );
}
