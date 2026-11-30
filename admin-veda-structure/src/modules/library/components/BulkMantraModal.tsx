import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import VedaMantraAdminService from "../services/vedaMantra.service";
import VedaAdminService from "../services/veda.service";
import VedaHierarchySelect from "./VedaHierarchySelect";
import type { VedaMantra, VedaNode } from "../types/veda.types";

interface BulkMantraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: BulkUploadResult) => void;
  defaultVedaId?: string;
  defaultNodeId?: string;
  displayMode?: "modal" | "page";
  editMode?: boolean;
}

interface SectionOption {
  id: string;
  label: string;
  referencePrefix: string;
  shakha?: string;
}

interface ShakhaOption {
  id: string;
  label: string;
}

interface BulkUploadErrorItem {
  item: string;
  error: string;
}

interface BulkUploadResult {
  created?: number;
  updated?: number;
  versesStored?: number;
  deleted?: number;
  errors?: BulkUploadErrorItem[];
}

const IMPORTABLE_NODE_TYPES = new Set([
  "SUKTA",
  "ADHYAYA",
  "KANDA",
  "ANUVAKA",
  "PRAPATHAKA",
  "ASHTAKA",
  "ARCHIKA",
  "POORVARCHIK",
  "UTTARARCHIK",
  "VARGA",
  "PARVA",
]);

const VEDA_NAMES: Record<string, string> = {
  rigveda: "Rigveda",
  yajurveda: "Yajurveda",
  samaveda: "Samaveda",
  atharvaveda: "Atharvaveda",
};

const SUKTA_JSON_EXAMPLE = `{
  "common": { "rishi": "Optional", "devata": "Optional", "chhanda": "Optional" },
  "suktas": [
    {
      "section": "Copy the exact Sukta path shown in the section selector",
      "mantras": [
        { "mantraNumber": "1", "sanskrit": "Complete Sanskrit verse ॥१॥" },
        { "mantraNumber": "2", "sanskrit": "Complete Sanskrit verse ॥२॥" }
      ]
    },
    {
      "section": "Copy another Sukta path from the selector",
      "mantras": [
        { "mantraNumber": "1", "sanskrit": "Complete Sanskrit verse ॥१॥" }
      ]
    }
  ]
}`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function toArabicDigits(value: string): string {
  const devanagariDigits = "०१२३४५६७८९";
  return value.replace(/[०-९]/g, (digit) =>
    String(devanagariDigits.indexOf(digit))
  );
}

function getNodeNumber(node: VedaNode): string {
  const text = `${node.name} ${node.enName || ""}`;
  const numbers = text.match(/[०-९0-9]+/g);
  return numbers ? toArabicDigits(numbers[numbers.length - 1]) : "";
}

function getSectionOptions(
  nodes: VedaNode[],
  ancestors: string[] = [],
  referenceParts: string[] = [],
  inheritedShakha = "",
): SectionOption[] {
  return nodes.flatMap((node) => {
    const name = node.enName || node.name;
    const path = [...ancestors, name];
    const number = getNodeNumber(node);
    const nextReferenceParts = number ? [...referenceParts, number] : referenceParts;
    const nextShakha = String(node.nodeType).toUpperCase() === "SHAKHA" ? name : inheritedShakha;
    const options = !node.children?.length && IMPORTABLE_NODE_TYPES.has(String(node.nodeType).toUpperCase())
      ? [{
          id: node.id,
          label: path.join(" / "),
          referencePrefix: nextReferenceParts.slice(-2).join("."),
          shakha: nextShakha,
        }]
      : [];
    return [
      ...options,
      ...getSectionOptions(node.children || [], path, nextReferenceParts, nextShakha),
    ];
  });
}

function getShakhaOptions(nodes: VedaNode[]): ShakhaOption[] {
  return nodes.flatMap((node) => {
    const option = String(node.nodeType).toUpperCase() === "SHAKHA"
      ? [{ id: node.id, label: node.enName || node.name }]
      : [];
    return [...option, ...getShakhaOptions(node.children || [])];
  });
}

function parseSuktaLines(text: string): {
  mantras: Array<{ mantraNumber: string; sanskrit: string }>;
  errors: string[];
} {
  const mantras: Array<{ mantraNumber: string; sanskrit: string }> = [];
  const errors: string[] = [];
  const marker = new RegExp(`(?:\\u0965|\\|\\|)\\s*([\\d\\u0966-\\u096f]+(?:\\.[\\d\\u0966-\\u096f]+){0,2})(?:\\s*(?:\\u0965|\\|\\|))?`, "g");
  let match: RegExpExecArray | null;
  let lastIndex = 0;
  for (const line of text.match(/[^\n]*\n|[^\n]+$/g) || []) {
    if (!/^[\d\u0966-\u096f]+\s/.test(line.trim())) break;
    lastIndex += line.length;
  }
  while ((match = marker.exec(text)) !== null) {
    const sanskrit = text.slice(lastIndex, marker.lastIndex).trim();
    const verseNumber = match[1].replace(/[\u0966-\u096f]/g, (digit) => String(digit.charCodeAt(0) - 0x0966));
    if (!sanskrit) errors.push(`Verse ${verseNumber} has no Sanskrit text.`);
    else mantras.push({ mantraNumber: verseNumber, sanskrit });
    lastIndex = marker.lastIndex;
  }
  const trailing = text.slice(lastIndex).trim();
  const danda = String.fromCharCode(0x0965);
  const trailingText = trailing.replace(new RegExp(`^${danda}+`), "").trim();
  if (!mantras.length) errors.push("No numbered verse markers found. End each mantra with the double-danda verse number marker, such as ॥1॥.");
  else if (trailingText && !trailingText.startsWith(String.fromCodePoint(0x0907, 0x0924, 0x093f))) errors.push("Text after the last verse needs its own numbered verse marker.");
  return { mantras, errors };
}
export const BulkMantraModal: React.FC<BulkMantraModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultVedaId = "rigveda",
  defaultNodeId,
  displayMode = "modal",
  editMode = false,
}) => {
  const [jsonText, setJsonText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BulkUploadResult | null>(null);
  const [sectionOptions, setSectionOptions] = useState<SectionOption[]>([]);
  const [shakhaOptions, setShakhaOptions] = useState<ShakhaOption[]>([]);
  const [sectionsLoading, setSectionsLoading] = useState(false);
  const [sectionsError, setSectionsError] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState(defaultNodeId || "");
  const [shakha, setShakha] = useState("");
  const [textName, setTextName] = useState(`${VEDA_NAMES[defaultVedaId] || "Vedic"} Samhita`);
  const [sectionRef, setSectionRef] = useState("");
  const [referencePrefix, setReferencePrefix] = useState("");
  const [rishi, setRishi] = useState("");
  const [devata, setDevata] = useState("");
  const [chhanda, setChhanda] = useState("");
  const [svara, setSvara] = useState("");
  const prefilledSectionRef = useRef("");
  const activeSectionIdRef = useRef(defaultNodeId || "");
  const editorTextRef = useRef("");

  useEffect(() => {
    if (!isOpen) return;

    let isCurrent = true;
    setSectionsLoading(true);
    setSectionsError(null);
    setSectionOptions([]);
    setShakhaOptions([]);
    setJsonText("");
    editorTextRef.current = "";
    setError(null);
    setResult(null);
    setShakha("");
    setRishi("");
    setDevata("");
    setChhanda("");
    setSvara("");
    setSectionRef("");
    setReferencePrefix("");
    setSelectedNodeId(defaultNodeId || "");
    activeSectionIdRef.current = defaultNodeId || "";
    prefilledSectionRef.current = "";
    setTextName(`${VEDA_NAMES[defaultVedaId] || "Vedic"} Samhita`);

    VedaAdminService.getVedaTree(defaultVedaId)
      .then((veda) => {
        if (isCurrent) {
          const tree = veda.tree || [];
          setSectionOptions(getSectionOptions(tree));
          setShakhaOptions(getShakhaOptions(tree));
        }
      })
      .catch((err: unknown) => {
        if (isCurrent) {
          const message = err instanceof Error ? err.message : "Could not load Veda sections.";
          setSectionsError(message || "Could not load Veda sections.");
        }
      })
      .finally(() => {
        if (isCurrent) setSectionsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [defaultNodeId, defaultVedaId, isOpen]);

  useEffect(() => {
    const key = `${defaultVedaId}:${selectedNodeId}`;
    if (!isOpen || !selectedNodeId || !sectionOptions.length || prefilledSectionRef.current === key) return;
    prefilledSectionRef.current = key;
    VedaMantraAdminService.getMantras({ vedaId: defaultVedaId, nodeId: selectedNodeId, status: "ALL", limit: 100 })
      .then((response) => {
        const grouped = response.mantras?.find((item) => Array.isArray(item.verses) && item.verses.length);
        if (!grouped?.verses?.length || activeSectionIdRef.current !== selectedNodeId || editorTextRef.current.trim()) return;
        const verseDanda = String.fromCharCode(0x0965);
        const preparedVerses = grouped.verses.map((verse) => verse.sanskrit.replace(new RegExp(`${verseDanda}\\s*[\\d\\u0966-\\u096f]+\\s*${verseDanda}?$`), "").trim() + String.fromCharCode(10) + `${verseDanda}${verse.verseNumber}${verseDanda}`);
        const text = preparedVerses.join(String.fromCharCode(10));
        editorTextRef.current = text;
        setJsonText(text);
        setShakha(grouped.shakha || "");
        setRishi(grouped.rishi || "");
        setDevata(grouped.devata || "");
        setChhanda(grouped.chhanda || "");
        setSvara(grouped.svara || "");
      })
      .catch(() => undefined);
  }, [defaultVedaId, isOpen, sectionOptions, selectedNodeId]);

  useEffect(() => {
    if (sectionRef || !selectedNodeId) return;
    const option = sectionOptions.find((item) => item.id === selectedNodeId);
    if (option) {
      setSectionRef(option.label);
      setReferencePrefix(option.referencePrefix);
      if (option.shakha) setShakha(option.shakha);
    }
  }, [sectionOptions, selectedNodeId, sectionRef]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        editorTextRef.current = text;
        setJsonText(text);
        setError(null);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setError("Error reading file: " + msg);
      }
    };
    reader.readAsText(file);
  };

  const isJsonInput = /^[\[{]/.test(jsonText.trimStart());
  const parsedText = useMemo(
    () => jsonText.trim() && !isJsonInput
      ? parseSuktaLines(jsonText)
      : null,
    [isJsonInput, jsonText]
  );

  const parsedMantras = useMemo<unknown[] | null>(() => {
    if (!jsonText.trim()) return null;
    if (!isJsonInput) {
      return parsedText?.mantras || null;
    }
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed)) return parsed;
      if (isRecord(parsed) && Array.isArray(parsed.mantras)) return parsed.mantras;
      if (isRecord(parsed) && Array.isArray(parsed.suktas)) {
        return parsed.suktas.flatMap((sukta) =>
          isRecord(sukta) && Array.isArray(sukta.mantras)
            ? sukta.mantras.map((mantra) => ({ ...((isRecord(mantra) ? mantra : {}) as Record<string, unknown>), section: sukta.section || sukta.nodeId }))
            : [],
        );
      }
      return null;
    } catch {
      return null;
    }
  }, [isJsonInput, jsonText, parsedText]);

  const selectedSection = sectionOptions.find((option) => option.id === selectedNodeId);
  const isMultiSuktaJson = useMemo(() => {
    if (!isJsonInput) return false;
    try {
      const parsed = JSON.parse(jsonText);
      return isRecord(parsed) && Array.isArray(parsed.suktas);
    } catch {
      return false;
    }
  }, [isJsonInput, jsonText]);
  const sharedMetadataFields = [
    { label: "Rishi", value: rishi, onChange: setRishi },
    { label: "Devata", value: devata, onChange: setDevata },
    { label: "Chhanda", value: chhanda, onChange: setChhanda },
    { label: "Svara / recitation", value: svara, onChange: setSvara },
  ];

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);

      if (!jsonText.trim()) {
        throw new Error("Please paste numbered verses or JSON data, or upload a file.");
      }

      let parsedObject: Record<string, unknown> | null = null;
      let list: unknown[] = [];
      if (!isJsonInput) {
        const parsedLines = parseSuktaLines(jsonText);
        if (parsedLines.errors.length) {
          throw new Error(parsedLines.errors.join(" "));
        }
        list = parsedLines.mantras;
      } else {
        let parsed: unknown;
        try {
          parsed = JSON.parse(jsonText);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Syntax error";
          throw new Error("Invalid JSON format: " + msg);
        }
        parsedObject = isRecord(parsed) ? parsed : null;
        list = Array.isArray(parsed)
          ? parsed
          : parsedObject && Array.isArray(parsedObject.mantras)
            ? parsedObject.mantras
            : [];
      }
      if (list.length === 0) {
        if (!Array.isArray(parsedObject?.suktas) || parsedObject.suktas.length === 0) {
          throw new Error("No mantras found. Paste numbered verses or provide a JSON file with suktas.");
        }
      }

      const rows = list.map((item, index) => {
        if (!isRecord(item)) throw new Error(`Mantra ${index + 1} must be a JSON object.`);
        return item;
      });
      let uploadList: Partial<VedaMantra>[] = rows as Partial<VedaMantra>[];
      if (parsedObject && Array.isArray(parsedObject.suktas)) {
        const common = isRecord(parsedObject.common) ? parsedObject.common : isRecord(parsedObject.defaults) ? parsedObject.defaults : {};
        const usedSections = new Set<string>();
        uploadList = parsedObject.suktas.map((rawSukta, suktaIndex) => {
          if (!isRecord(rawSukta) || !Array.isArray(rawSukta.mantras) || rawSukta.mantras.length === 0) {
            throw new Error(`Sukta ${suktaIndex + 1} must include a non-empty mantras array.`);
          }
          const sectionValue = String(rawSukta.section || rawSukta.nodeId || rawSukta.sectionId || "").trim();
          const option = sectionOptions.find((item) => item.id === sectionValue || item.label === sectionValue);
          if (!option) throw new Error(`Sukta ${suktaIndex + 1}: section must exactly match a path in the section selector.`);
          if (usedSections.has(option.id)) throw new Error(`Section "${option.label}" appears more than once. Keep one Sukta per section.`);
          usedSections.add(option.id);

          const defaults = { ...common, ...(isRecord(rawSukta.common) ? rawSukta.common : {}) };
          const verses = rawSukta.mantras.map((rawVerse, verseIndex) => {
            if (!isRecord(rawVerse)) throw new Error(`${option.label}: verse ${verseIndex + 1} must be an object.`);
            const rawNumber = String(rawVerse.mantraNumber ?? rawVerse.number ?? "").trim();
            const mantraNumber = /^\d+(?:\.\d+){1,2}$/.test(rawNumber)
              ? rawNumber
              : [option.referencePrefix, rawNumber].filter(Boolean).join(".");
            const sanskrit = String(rawVerse.sanskrit || "").trim();
            if (!mantraNumber || !sanskrit) throw new Error(`${option.label}: every verse needs a number and Sanskrit text.`);
            return {
              ...defaults,
              ...rawVerse,
              mantraNumber,
              verseNumber: Number(mantraNumber.split(".").pop()),
              sanskrit,
              orderIndex: verseIndex + 1,
            };
          });
          for (let index = 1; index < verses.length; index += 1) {
            const previous = Number(String(verses[index - 1].mantraNumber).split(".").pop());
            const current = Number(String(verses[index].mantraNumber).split(".").pop());
            if (current !== previous + 1) throw new Error(`${option.label}: verse numbers must be continuous and ascending.`);
          }
          const id = `${defaultVedaId}-${option.id}-sukta`.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
          return {
            ...defaults,
            ...(isRecord(rawSukta.common) ? rawSukta.common : {}),
            id,
            slug: id,
            vedaId: defaultVedaId,
            nodeId: option.id,
            vedaName: VEDA_NAMES[defaultVedaId] || defaultVedaId,
            textName: String(rawSukta.textName || textName.trim() || `${VEDA_NAMES[defaultVedaId]} Samhita`),
            sectionRef: option.label,
            shakha: String(rawSukta.shakha || shakha),
            rishi: String(rawSukta.rishi || defaults.rishi || rishi),
            devata: String(rawSukta.devata || defaults.devata || devata),
            chhanda: String(rawSukta.chhanda || defaults.chhanda || chhanda),
            svara: String(rawSukta.svara || defaults.svara || svara),
            mantraNumber: verses[0].mantraNumber,
            sanskrit: verses.map((verse) => verse.sanskrit).join("\n"),
            verses,
            status: String(rawSukta.status || "ACTIVE"),
          } as Partial<VedaMantra>;
        });
      } else {
        if (!selectedSection) {
          throw new Error("Select the Sukta or section these mantras belong to.");
        }
        const resolvedTextName =
          textName.trim() || `${VEDA_NAMES[defaultVedaId] || "Vedic"} Samhita`;
        const resolvedSectionRef = sectionRef.trim() || selectedSection.label;

        const sharedDefaults =
          parsedObject
            ? parsedObject.common || parsedObject.defaults || {}
            : {};
        const defaults = isRecord(sharedDefaults) ? sharedDefaults : {};

        const seenNumbers = new Set<string>();
        const normalizedRows = rows.map((row, index) => {
          const lineNumber = String(row.mantraNumber ?? row.number ?? "").trim();
          const mantraNumber = /^\d+(?:\.\d+){1,2}$/.test(lineNumber)
            ? lineNumber
            : [referencePrefix.trim(), lineNumber].filter(Boolean).join(".");
          const sanskrit = String(row.sanskrit ?? "").trim();
          if (!mantraNumber) throw new Error(`Mantra ${index + 1} is missing mantraNumber.`);
          if (!sanskrit) throw new Error(`Mantra ${mantraNumber} is missing Sanskrit text.`);
          if (seenNumbers.has(mantraNumber)) {
            throw new Error(`Duplicate mantra number: ${mantraNumber}.`);
          }
          seenNumbers.add(mantraNumber);

          const merged = { ...defaults, ...row };
          return { row, merged, mantraNumber, sanskrit };
        });

        if (!isJsonInput) {
          const references = normalizedRows.map((item) =>
            toArabicDigits(item.mantraNumber).match(/\d+/g) || [],
          );
          const sectionPrefix = references[0].slice(0, -1).join(".");
          if (
            references.some(
              (parts) => parts.slice(0, -1).join(".") !== sectionPrefix,
            )
          ) {
            throw new Error("All verses in one Sukta upload must belong to the same section.");
          }
          for (let index = 1; index < references.length; index += 1) {
            const previousParts = references[index - 1];
            const currentParts = references[index];
            const previousVerse = Number(previousParts[previousParts.length - 1]);
            const currentVerse = Number(currentParts[currentParts.length - 1]);
            if (currentVerse !== previousVerse + 1) {
              throw new Error("Verse numbers must be in ascending, continuous order.");
            }
          }
        }

        const id = `${defaultVedaId}-${selectedNodeId}-sukta`.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
        uploadList = [{
          ...defaults,
          id,
          slug: id,
          vedaId: defaultVedaId,
          nodeId: selectedNodeId,
          vedaName: VEDA_NAMES[defaultVedaId] || defaultVedaId,
          shakha,
          textName: resolvedTextName,
          sectionRef: resolvedSectionRef,
          rishi,
          devata,
          chhanda,
          svara,
          mantraNumber: normalizedRows[0].mantraNumber,
          sanskrit: normalizedRows.map((verse) => verse.sanskrit).join("\n"),
          verses: normalizedRows.map(({ row, merged, mantraNumber, sanskrit }, index) => ({
            ...merged,
            ...row,
            mantraNumber,
            verseNumber: Number(mantraNumber.split(".").pop()),
            sanskrit,
            orderIndex: index + 1,
          })),
          hindiTranslation: String(defaults.hindiTranslation ?? ""),
          englishTranslation: String(defaults.englishTranslation ?? ""),
          hinglishTranslation: String(defaults.hinglishTranslation ?? ""),
          orderIndex: 1,
          status: String(defaults.status || "ACTIVE"),
        } as Partial<VedaMantra>];
      }

      const res = (await VedaMantraAdminService.bulkUpload(uploadList)) as BulkUploadResult;
      setResult(res);
      onSuccess(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bulk upload failed.";
      setError(msg || "Bulk upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const form = (
      <div className={`space-y-4 pr-1 ${displayMode === "page" ? "" : "max-h-[78vh] overflow-y-auto"}`}>
        <section className="space-y-3 rounded-xl border border-cream-200 bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-charcoal-900">Sukta details</h3>
                <p className="text-[11px] text-charcoal-500 mt-0.5">
                  {VEDA_NAMES[defaultVedaId] || defaultVedaId}
                </p>
              </div>
              {selectedSection && (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800 border border-amber-200">
                  Section selected
                </span>
              )}
            </div>

            {sectionsError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                Could not load the Veda structure: {sectionsError}
              </div>
            )}

            <div>
              <VedaHierarchySelect
                vedaId={defaultVedaId}
                value={selectedNodeId}
                label="Choose Veda divisions in order *"
                onChange={(nextNodeId) => {
                  if (nextNodeId !== selectedNodeId) {
                    activeSectionIdRef.current = nextNodeId;
                    editorTextRef.current = "";
                    prefilledSectionRef.current = "";
                    setJsonText("");
                    setError(null);
                    setResult(null);
                    setSectionRef("");
                    setReferencePrefix("");
                  }
                  setSelectedNodeId(nextNodeId);
                  const option = sectionOptions.find((item) => item.id === nextNodeId);
                  if (option) {
                    setSectionRef(option.label);
                    setReferencePrefix(option.referencePrefix);
                    if (option.shakha) setShakha(option.shakha);
                  }
                }}
              />
              {!sectionsLoading && !sectionsError && sectionOptions.length === 0 && (
                <p className="mt-1 text-[11px] text-charcoal-500">
                  No uploadable sections found. Add the required Veda structure first.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 mb-1">
                Shakha
              </label>
              {shakhaOptions.length ? (
                <select
                  value={shakha}
                  onChange={(event) => setShakha(event.target.value)}
                  className="w-full rounded-lg border border-cream-300 bg-white px-3 py-2 text-xs text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                >
                  <option value="">Select Shakha (optional)</option>
                  {shakha && !shakhaOptions.some((option) => option.label === shakha) && (
                    <option value={shakha}>{shakha} (saved on this Sukta)</option>
                  )}
                  {shakhaOptions.map((option) => (
                    <option key={option.id} value={option.label}>{option.label}</option>
                  ))}
                </select>
              ) : (
                <input
                  value={shakha}
                  onChange={(event) => setShakha(event.target.value)}
                  placeholder="No Shakha nodes found; enter a value if needed"
                  className="w-full rounded-lg border border-cream-300 px-3 py-2 text-xs focus:border-saffron-500 focus:outline-none"
                />
              )}
              <p className="mt-1 text-[10px] text-charcoal-500">Options load from this Veda’s saved structure.</p>
            </div>

            <details className="rounded-lg border border-cream-200 bg-cream-50/60">
              <summary className="cursor-pointer px-3 py-2 text-xs font-bold text-charcoal-700">
                Shared chanting metadata (optional)
              </summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-cream-200 p-3">
                {sharedMetadataFields.map((field) => (
                  <div key={field.label}>
                    <label className="block text-xs font-bold text-charcoal-700 mb-1">
                      {field.label}
                    </label>
                    <input
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      className="w-full rounded-lg border border-cream-300 px-3 py-2 text-xs focus:border-saffron-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </details>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-cream-50 rounded-xl border border-cream-200 text-xs">
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-cream-300 text-charcoal-700 font-bold hover:bg-cream-100 cursor-pointer shadow-2xs transition-colors">
              <Upload className="w-3.5 h-3.5 text-saffron-600" />
              <span>Choose a Sukta text file (.txt or .json)</span>
              <input
                type="file"
                accept=".txt,.json,text/plain,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {parsedMantras && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                {parsedMantras.length} {parsedMantras.length === 1 ? "mantra" : "mantras"} detected
              </span>
            )}
            {parsedText?.errors.length ? (
              <span className="text-[11px] font-semibold text-amber-700">
                {parsedText.errors.length} line(s) need a final number
              </span>
            ) : null}
          </div>
        </div>

        <details className="rounded-xl border border-cream-200 bg-white">
          <summary className="cursor-pointer px-3.5 py-3 text-sm font-semibold text-charcoal-700">
            Need a JSON example? View format
          </summary>
          <div className="space-y-2 border-t border-cream-200 p-3.5">
              <p className="text-xs leading-relaxed text-charcoal-600">
              Add one or many Suktas inside <code>suktas</code>. Copy each exact section path from the selector, then include all numbered verses in its <code>mantras</code> list. Shared metadata goes under <code>common</code>.
            </p>
            <pre className="max-h-64 overflow-auto rounded-lg bg-charcoal-950 p-3 text-[11px] leading-relaxed text-emerald-300">{SUKTA_JSON_EXAMPLE}</pre>
          </div>
        </details>

{!editMode && parsedMantras && parsedMantras.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-cream-200 bg-white">
            <div className="flex items-center justify-between border-b border-cream-100 px-3 py-2">
              <span className="text-xs font-bold text-charcoal-800">Import preview</span>
              <span className="text-[11px] text-charcoal-500">
                {isMultiSuktaJson
                  ? `${JSON.parse(jsonText).suktas.length} Suktas • ${parsedMantras.length} verses`
                  : !isJsonInput
                    ? `${parsedMantras.length} verses → 1 Sukta record`
                    : `Showing ${Math.min(parsedMantras.length, 4)} of ${parsedMantras.length} verses`}
              </span>
            </div>
            <div className="divide-y divide-cream-100">
              {parsedMantras.slice(0, 4).map((item, index) => (
                <div key={index} className="grid grid-cols-[auto_1fr] gap-3 px-3 py-2 text-xs">
                  {(() => {
                    const row = isRecord(item) ? item : {};
                    const lineNumber =
                      typeof row.mantraNumber === "string" || typeof row.mantraNumber === "number"
                        ? String(row.mantraNumber)
                        : "";
                    const fullNumber = /^\d+(?:\.\d+){1,2}$/.test(lineNumber)
                      ? lineNumber
                      : [referencePrefix.trim(), lineNumber].filter(Boolean).join(".");
                    return (
                      <>
                  <span className="font-bold text-saffron-700">
                    {fullNumber || `Mantra ${index + 1}`}
                  </span>
                  <span className="truncate font-devanagari text-charcoal-800">
                    {typeof row.sanskrit === "string" ? row.sanskrit : "Sanskrit text missing"}
                  </span>
                      </>
                    );
                  })()}
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-charcoal-800">
              Complete Sukta text
            </label>
            {jsonText.trim() && (
              <button
                type="button"
                onClick={() => {
                  editorTextRef.current = "";
                  setJsonText("");
                }}
                className="text-[11px] text-charcoal-500 hover:text-red-600 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            rows={10}
            value={jsonText}
            onChange={(e) => {
              editorTextRef.current = e.target.value;
              setJsonText(e.target.value);
              setError(null);
            }}
            placeholder={"Paste verse 1 and end it with double danda + 1 + double danda.\nPaste verse 2 and end it with double danda + 2 + double danda."}
            className={`w-full p-3.5 rounded-xl text-sm ${
              !isJsonInput
                ? "font-devanagari bg-white text-charcoal-900 border-cream-300"
                : "font-mono bg-charcoal-950 text-emerald-400 border-charcoal-800"
            } border focus:outline-none focus:border-saffron-500 leading-relaxed shadow-inner`}
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {result && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              {result.errors?.length ? (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              )}
              <span>
                {result.errors?.length
                  ? "Import finished with errors"
                  : !isJsonInput
                    ? "Mantras uploaded successfully"
                    : "Mantras uploaded successfully"}
              </span>
            </div>
            <p className="text-emerald-800">
              Added: <strong>{result.created || 0}</strong> • Updated:{" "}
              <strong>{result.updated || 0}</strong>
              {result.deleted ? <> • Duplicate single-mantra records deleted: <strong>{result.deleted}</strong></> : null}
            </p>
            {result.errors && result.errors.length > 0 && (
              <p className="text-amber-800">
                Errors ({result.errors.length}):{" "}
                {result.errors.map((e) => `${e.item}: ${e.error}`).join(", ")}
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-cream-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-charcoal-600 hover:bg-cream-100 transition-colors"
          >
            {displayMode === "page" ? "Back" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={
              loading ||
              !jsonText.trim() ||
              (!selectedSection && !isMultiSuktaJson) ||
              Boolean(parsedText?.errors.length)
            }
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-saffron-600 hover:bg-saffron-700 text-white shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span>Uploading...</span>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>{isMultiSuktaJson ? `Import ${JSON.parse(jsonText).suktas.length} Suktas` : `${editMode ? "Save Sukta changes" : "Import Sukta"} (${parsedMantras?.length || 0} verses)`}</span>
              </>
            )}
          </button>
        </div>
      </div>
  );

  if (displayMode === "page") {
    return (
      <div className="space-y-4 pb-8">
        <PageHeader
          title={editMode ? "Edit Complete Sukta" : "Upload a Complete Sukta"}
          subtitle={editMode ? "Edit all verses together in the selected Veda section." : "Add all verses together under the correct Veda section."}
          actions={(
            <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-sm font-semibold text-charcoal-700 hover:bg-cream-50">
              <ArrowLeft className="h-4 w-4" />
              Back to Mantras
            </button>
          )}
        />
        <div className="mx-auto w-full max-w-4xl rounded-2xl border border-cream-200 bg-white p-4 shadow-sm sm:p-6">
          {form}
        </div>
      </div>
    );
  }

  return <Modal isOpen={isOpen} onClose={onClose} title={editMode ? "Edit Complete Sukta" : "Upload a Complete Sukta"} size="lg">{form}</Modal>;
};

export default BulkMantraModal;
