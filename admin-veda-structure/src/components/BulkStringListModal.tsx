import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  ListPlus,
  Trash2,
  Plus,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Pencil,
  FileText,
  Save,
} from "lucide-react";
import Modal from "@/components/Modal";

export interface ParsedStringItem {
  id: string;
  text: string;
}

export interface BulkStringListModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  itemLabel?: string;
  placeholder?: string;
  sampleItems?: string[];
  isNumbered?: boolean;
  existingCount?: number;
  existingItems?: string[];
  editorMode?: "add" | "edit";
  initialItems?: string[];
  onApply: (items: string[], mode: "append" | "replace") => void;
}

export function cleanBulletPrefix(line: string): string {
  let cleaned = line.trim();

  // Strip common numbering / step prefixes: "1. ", "1) ", "1: ", "[1] ", "Phase 1: ", "Step 1 - ", "Step 1:"
  // Note: ensure colon/hyphen after digits is not followed by another digit to avoid stripping time hours (e.g. 09:00 AM)
  cleaned = cleaned.replace(/^(?:Phase\s*\d+\s*[:\-.]?\s*|Step\s*\d+\s*[:\-.]?\s*|\d+[\.\)]\s*|\d+\s*[:\-]\s*(?!\d)|\[\d+\]\s*)/i, "");

  // Strip common bullet characters: •, -, *, ◦, ▪, ▫, ✓, ✔, –, —, >
  cleaned = cleaned.replace(/^[•\-\*\u2022\u25E6\u25AA\u25AB\u2713\u2714\u2013\u2014>]\s*/, "");

  // Repeat once more in case of combined prefix like "1. • Item" or "• 1. Item"
  cleaned = cleaned.replace(/^(?:Phase\s*\d+\s*[:\-.]?\s*|Step\s*\d+\s*[:\-.]?\s*|\d+[\.\)]\s*|\d+\s*[:\-]\s*(?!\d)|\[\d+\]\s*)/i, "");
  cleaned = cleaned.replace(/^[•\-\*\u2022\u25E6\u25AA\u25AB\u2713\u2714\u2013\u2014>]\s*/, "");

  return cleaned.trim();
}

export function parseStringList(text: string): ParsedStringItem[] {
  if (!text.trim()) return [];

  const rawLines = text.split(/\r?\n/);
  const items: ParsedStringItem[] = [];

  for (const rawLine of rawLines) {
    const cleaned = cleanBulletPrefix(rawLine);
    if (cleaned.length > 0) {
      items.push({
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: cleaned,
      });
    }
  }

  return items;
}

export function normalizeItemKey(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function analyzeDuplicates(
  items: ParsedStringItem[],
  existingItems: string[],
  checkAgainstExisting: boolean
): {
  internalDuplicateIds: Set<string>;
  existingDuplicateIds: Set<string>;
} {
  const seen = new Set<string>();
  const existingSet = new Set(
    existingItems.map(normalizeItemKey).filter(Boolean)
  );
  const internalDuplicateIds = new Set<string>();
  const existingDuplicateIds = new Set<string>();

  for (const item of items) {
    const key = normalizeItemKey(item.text);
    if (!key) continue;

    if (seen.has(key)) {
      internalDuplicateIds.add(item.id);
    } else {
      seen.add(key);
    }

    if (checkAgainstExisting && existingSet.has(key)) {
      existingDuplicateIds.add(item.id);
    }
  }

  return { internalDuplicateIds, existingDuplicateIds };
}

export function removeDuplicateItems(
  items: ParsedStringItem[],
  existingItems: string[],
  checkAgainstExisting: boolean
): ParsedStringItem[] {
  const seen = new Set<string>();
  const existingSet = new Set(
    existingItems.map(normalizeItemKey).filter(Boolean)
  );
  const result: ParsedStringItem[] = [];

  for (const item of items) {
    const key = normalizeItemKey(item.text);
    if (!key) continue;
    if (seen.has(key)) continue;
    if (checkAgainstExisting && existingSet.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}

export default function BulkStringListModal({
  isOpen,
  onClose,
  title,
  itemLabel = "Item",
  placeholder = "Paste your list here (one item per line)...",
  sampleItems,
  isNumbered = false,
  existingCount = 0,
  existingItems = [],
  editorMode = "add",
  initialItems = [],
  onApply,
}: BulkStringListModalProps) {
  const isEditMode = editorMode === "edit";

  const [rawText, setRawText] = useState("");
  const [items, setItems] = useState<ParsedStringItem[]>([]);
  const [mode, setMode] = useState<"append" | "replace">("append");
  const [hasInput, setHasInput] = useState(false);
  const [editViewMode, setEditViewMode] = useState<"rows" | "text">("rows");
  const initialItemsRef = useRef(initialItems);
  initialItemsRef.current = initialItems;

  // Reset state whenever the modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (isEditMode) {
      const seeded = (initialItemsRef.current || [])
        .map((entry) => String(entry ?? "").trim())
        .filter((entry) => entry.length > 0)
        .map((entry, index) => ({
          id: `edit-${index}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          text: entry,
        }));
      setItems(seeded);
      setRawText(seeded.map((item) => item.text).join("\n"));
      setHasInput(seeded.length > 0);
      setMode("replace");
      setEditViewMode("rows");
    } else {
      setRawText("");
      setItems([]);
      setHasInput(false);
      setMode("append");
      setEditViewMode("rows");
    }
  }, [isOpen, isEditMode]);

  // Synchronize raw textarea -> structured list when typing in add mode or bulk-text edit mode
  const handleRawTextChange = (nextText: string) => {
    setRawText(nextText);
    if (nextText.trim()) {
      const parsed = parseStringList(nextText);
      setItems(parsed);
      setHasInput(true);
    } else {
      setItems([]);
      setHasInput(false);
    }
  };

  const handleToggleEditView = (nextView: "rows" | "text") => {
    if (nextView === editViewMode) return;
    if (nextView === "text") {
      setRawText(
        items
          .map((item) => item.text.trim())
          .filter(Boolean)
          .join("\n")
      );
    }
    setEditViewMode(nextView);
  };

  const handleLoadSample = () => {
    const sample =
      sampleItems && sampleItems.length > 0
        ? sampleItems.join("\n")
        : `Pure Desi Cow Ghee & Puja Samagri\nAcharya Dakshina Included\nPersonalized Gotra & Family Sankalp\nPrasad Delivery to Registered Address`;
    handleRawTextChange(sample);
  };

  const handleClear = () => {
    setRawText("");
    setItems([]);
    setHasInput(false);
  };

  const handleUpdateItemText = (id: string, text: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text } : item))
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: "",
      },
    ]);
  };

  const checkAgainstExisting = !isEditMode && mode === "append";

  const { internalDuplicateIds, existingDuplicateIds } = useMemo(
    () => analyzeDuplicates(items, existingItems, checkAgainstExisting),
    [items, existingItems, checkAgainstExisting]
  );

  const duplicateIdCount = useMemo(() => {
    const all = new Set([...internalDuplicateIds, ...existingDuplicateIds]);
    return all.size;
  }, [internalDuplicateIds, existingDuplicateIds]);

  const handleDeduplicate = () => {
    const deduped = removeDuplicateItems(items, existingItems, checkAgainstExisting);
    setItems(deduped);
    if (isEditMode && editViewMode === "text") {
      setRawText(deduped.map((i) => i.text).join("\n"));
    }
  };

  const validItems = items.filter((i) => i.text.trim().length > 0);
  const blankRowsCount = items.length - validItems.length;

  const canApply = isEditMode ? true : validItems.length > 0;

  const handleApply = () => {
    if (!canApply) return;
    const finalStrings = validItems.map((i) => i.text.trim());
    onApply(finalStrings, isEditMode ? "replace" : mode);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <div className="space-y-3.5">
        {/* Compact helper info bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-cream-50 rounded-lg border border-cream-200">
          <div className="flex items-center gap-1.5 text-xs text-charcoal-600">
            {isEditMode ? (
              <Pencil className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
            )}
            <span>
              {isEditMode
                ? "Modify, add, or remove all existing entries together in one editor."
                : "Paste lines from a document. Bullet points & numbers are automatically stripped."}
            </span>
          </div>

          {isEditMode ? (
            <div className="inline-flex rounded-lg border border-cream-200 bg-white p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => handleToggleEditView("rows")}
                className={`px-2.5 py-1 rounded-md transition ${
                  editViewMode === "rows"
                    ? "bg-saffron-50 text-saffron-700"
                    : "text-charcoal-600 hover:text-charcoal-900"
                }`}
              >
                Row Editor ({items.length})
              </button>
              <button
                type="button"
                onClick={() => handleToggleEditView("text")}
                className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 ${
                  editViewMode === "text"
                    ? "bg-saffron-50 text-saffron-700"
                    : "text-charcoal-600 hover:text-charcoal-900"
                }`}
              >
                <FileText className="w-3 h-3" />
                Multiline Text
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-xs font-semibold text-saffron-600 hover:text-saffron-700 underline"
              >
                Load Example
              </button>
              {rawText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs text-charcoal-400 hover:text-red-500"
                  title="Clear input"
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>

        {/* Multiline Textarea (shown always in Add mode, and in Multiline Text view of Edit mode) */}
        {(!isEditMode || editViewMode === "text") && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-charcoal-700 uppercase tracking-wider mb-0">
                {isEditMode
                  ? `Edit All ${itemLabel}s (One Per Line)`
                  : `Paste Multiple ${itemLabel}s`}
              </label>
              {items.length > 0 && (
                <span className="text-[11px] font-semibold text-saffron-700 bg-saffron-50 px-2 py-0.5 rounded-full border border-saffron-200">
                  {validItems.length} valid{" "}
                  {validItems.length === 1
                    ? itemLabel.toLowerCase()
                    : `${itemLabel.toLowerCase()}s`}
                </span>
              )}
            </div>
            <textarea
              rows={isEditMode ? 8 : 4}
              className="input-field text-xs font-mono leading-relaxed resize-y py-2"
              placeholder={placeholder}
              value={rawText}
              onChange={(e) => handleRawTextChange(e.target.value)}
            />
          </div>
        )}

        {/* Warning if input provided in Add mode but zero valid items extracted */}
        {!isEditMode && hasInput && items.length === 0 && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              No valid entries found. Please ensure each item is on its own line.
            </span>
          </div>
        )}

        {/* Duplicate Warning Banner */}
        {duplicateIdCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {duplicateIdCount} duplicate{" "}
                {duplicateIdCount === 1 ? "entry" : "entries"} detected
                {existingDuplicateIds.size > 0 && internalDuplicateIds.size > 0
                  ? ` (${internalDuplicateIds.size} repeated, ${existingDuplicateIds.size} already in list)`
                  : existingDuplicateIds.size > 0
                  ? " (already in existing list)"
                  : " (repeated within editor)"}
                .
              </span>
            </div>
            <button
              type="button"
              onClick={handleDeduplicate}
              className="px-2.5 py-1 rounded-md bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 font-semibold text-[11px] transition"
            >
              Remove Duplicates
            </button>
          </div>
        )}

        {/* Blank entry notice in Edit mode */}
        {isEditMode && blankRowsCount > 0 && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-cream-50 border border-cream-200 text-charcoal-600 text-xs">
            <AlertCircle className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
            <span>
              {blankRowsCount} blank {blankRowsCount === 1 ? "row" : "rows"} will be
              removed when changes are saved.
            </span>
          </div>
        )}

        {/* Editable Row List (shown when items exist in Add mode, or always in Row Editor of Edit mode) */}
        {(items.length > 0 || (isEditMode && editViewMode === "rows")) && (
          <div
            className={`space-y-2 ${
              !isEditMode || editViewMode === "text"
                ? "pt-2 border-t border-cream-200"
                : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-charcoal-800 flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                {isEditMode
                  ? `All ${itemLabel} Entries (${validItems.length})`
                  : `Parsed Preview & Edit (${items.length})`}
              </h4>
              <div className="flex items-center gap-3">
                {isEditMode && items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-xs font-medium text-charcoal-400 hover:text-red-500 transition"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="text-xs font-semibold text-saffron-600 hover:text-saffron-700 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add {itemLabel}
                </button>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl border border-dashed border-cream-300 bg-cream-50/40 text-xs text-charcoal-500">
                No entries in this group yet. Click{" "}
                <strong
                  className="text-saffron-600 cursor-pointer hover:underline"
                  onClick={handleAddItem}
                >
                  + Add {itemLabel}
                </strong>{" "}
                or switch to{" "}
                <strong
                  className="text-charcoal-700 cursor-pointer hover:underline"
                  onClick={() => handleToggleEditView("text")}
                >
                  Multiline Text
                </strong>{" "}
                to enter items.
              </div>
            ) : (
              <div
                className={`${
                  isEditMode && editViewMode === "rows"
                    ? "max-h-[340px]"
                    : "max-h-[190px]"
                } overflow-y-auto space-y-1.5 pr-1`}
              >
                {items.map((item, idx) => {
                  const isDup =
                    internalDuplicateIds.has(item.id) ||
                    existingDuplicateIds.has(item.id);
                  return (
                    <div key={item.id} className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-charcoal-400 w-6 text-center shrink-0">
                        {isNumbered ? `${idx + 1}.` : `•`}
                      </span>
                      <input
                        type="text"
                        className={`input-field py-1.5 text-xs px-2.5 rounded-lg flex-1 ${
                          isDup
                            ? "border-amber-300 bg-amber-50/40"
                            : "border-cream-200"
                        }`}
                        placeholder={`${itemLabel} text...`}
                        value={item.text}
                        onChange={(e) =>
                          handleUpdateItemText(item.id, e.target.value)
                        }
                      />
                      {isDup && (
                        <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                          Duplicate
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1 text-charcoal-300 hover:text-red-500 rounded shrink-0 transition"
                        title={`Remove this ${itemLabel}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Append vs Replace Option (Add mode only when list already has entries) */}
        {!isEditMode && existingCount > 0 && (
          <div className="p-2.5 rounded-lg bg-cream-50 border border-cream-200">
            <span className="text-xs font-semibold text-charcoal-700 block mb-1">
              Apply mode:
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs text-charcoal-700">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name={`bulk-mode-${itemLabel.toLowerCase()}`}
                  checked={mode === "append"}
                  onChange={() => setMode("append")}
                  className="text-saffron-600 focus:ring-saffron-400"
                />
                <span>
                  Append to existing list ({existingCount} existing)
                </span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-red-600">
                <input
                  type="radio"
                  name={`bulk-mode-${itemLabel.toLowerCase()}`}
                  checked={mode === "replace"}
                  onChange={() => setMode("replace")}
                  className="text-red-600 focus:ring-red-400"
                />
                <span>Replace all existing items</span>
              </label>
            </div>
          </div>
        )}

        {/* Notice if user removed all entries in Edit mode */}
        {isEditMode && validItems.length === 0 && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              All entries removed. Saving changes will leave this section empty.
            </span>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-cream-200">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!canApply}
            className="btn-primary text-xs py-1.5 px-4 flex items-center gap-1.5"
          >
            {isEditMode ? (
              <>
                <Save className="w-3.5 h-3.5" />
                Save Changes ({validItems.length})
              </>
            ) : (
              <>
                <ListPlus className="w-3.5 h-3.5" />
                Add {validItems.length > 0 ? `${validItems.length} ` : ""}to Form
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
