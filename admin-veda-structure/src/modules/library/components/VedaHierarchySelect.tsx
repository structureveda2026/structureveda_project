import React, { useEffect, useMemo, useState } from "react";
import VedaAdminService from "../services/veda.service";
import type { VedaNode } from "../types/veda.types";

const SELECTABLE_TYPES = new Set([
  "SUKTA", "ADHYAYA", "KANDA", "ANUVAKA", "PRAPATHAKA", "ASHTAKA",
  "ARCHIKA", "POORVARCHIK", "UTTARARCHIK", "VARGA", "PARVA",
]);

function findNodePath(nodes: VedaNode[], targetId: string, path: VedaNode[] = []): VedaNode[] | null {
  for (const node of nodes) {
    const nextPath = [...path, node];
    if (node.id === targetId) return nextPath;
    const found = findNodePath(node.children || [], targetId, nextPath);
    if (found) return found;
  }
  return null;
}

function nodeLabel(node: VedaNode): string {
  return node.enName || node.name;
}

function levelLabel(nodes: VedaNode[], depth: number): string {
  const types = [...new Set(nodes.map((node) => String(node.nodeType || "").toUpperCase()).filter(Boolean))];
  const type = types.length === 1 ? types[0] : "";
  const labels: Record<string, string> = {
    SHAKHA: "Shakha", SAMHITA: "Samhita", BRAHMANA: "Brahmana", ARANYAKA: "Aranyaka",
    UPANISHAD: "Upanishad", SUTRA: "Sutra", MANDALA: "Mandala", KANDA: "Kanda",
    ADHYAYA: "Adhyaya", ANUVAKA: "Anuvaka", PRAPATHAKA: "Prapathaka", ASHTAKA: "Ashtaka",
    ARCHIKA: "Archika", POORVARCHIK: "Poorvarchik", UTTARARCHIK: "Uttararchik",
    SUKTA: "Sukta", VARGA: "Varga", PARVA: "Parva",
  };
  return labels[type] || (depth === 0 ? "Veda division" : `Veda division ${depth + 1}`);
}

function nodeTypeLabel(type?: string): string {
  const labels: Record<string, string> = {
    SHAKHA: "Shakha", SAMHITA: "Samhita", BRAHMANA: "Brahmana", ARANYAKA: "Aranyaka",
    UPANISHAD: "Upanishad", SUTRA: "Sutra", MANDALA: "Mandala", KANDA: "Kanda",
    ADHYAYA: "Adhyaya", ANUVAKA: "Anuvaka", PRAPATHAKA: "Prapathaka", ASHTAKA: "Ashtaka",
    ARCHIKA: "Archika", POORVARCHIK: "Poorvarchik", UTTARARCHIK: "Uttararchik",
    SUKTA: "Sukta", VARGA: "Varga", PARVA: "Parva",
  };
  const normalized = String(type || "").toUpperCase();
  return labels[normalized] || type || "Division";
}

interface Props {
  vedaId: string;
  value: string;
  onChange: (nodeId: string) => void;
  label?: string;
}

/** Cascading selectors based on the Veda's saved tree; the final selected division is used as the mantra's node. */
const VedaHierarchySelect: React.FC<Props> = ({ vedaId, value, onChange, label = "Veda hierarchy" }) => {
  const [tree, setTree] = useState<VedaNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pathIds, setPathIds] = useState<string[]>([]);
  const [hasChildren, setHasChildren] = useState(false);

  useEffect(() => {
    if (!vedaId) {
      setTree([]);
      setPathIds([]);
      return;
    }
    let current = true;
    setLoading(true);
    setError("");
    VedaAdminService.getVedaTree(vedaId)
      .then((veda) => {
        if (!current) return;
        const nextTree = veda.tree || [];
        setTree(nextTree);
        const selectedPath = value ? findNodePath(nextTree, value) : null;
        if (selectedPath) {
          setPathIds(selectedPath.map((node) => node.id));
          setHasChildren(Boolean(selectedPath[selectedPath.length - 1]?.children?.length));
        } else {
          // Keep each saved hierarchy level visible, including single-choice
          // levels, so the admin can confirm the complete Veda path.
          setPathIds([]);
          setHasChildren(false);
        }
      })
      .catch((err: unknown) => {
        if (current) setError(err instanceof Error ? err.message : "Could not load the Veda structure.");
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [vedaId]);

  useEffect(() => {
    if (!value || !tree.length) return;
    const path = findNodePath(tree, value);
    if (path) {
      setPathIds(path.map((node) => node.id));
      setHasChildren(Boolean(path[path.length - 1]?.children?.length));
    }
  }, [value, tree]);

  const levels = useMemo(() => {
    const result: VedaNode[][] = [];
    let nodes = tree;
    for (let depth = 0; nodes.length && depth < 12; depth += 1) {
      result.push(nodes);
      const selected = pathIds[depth];
      const selectedNode = nodes.find((node) => node.id === selected);
      if (!selectedNode) break;
      nodes = selectedNode.children || [];
    }
    return result;
  }, [pathIds, tree]);

  const handleSelect = (depth: number, nodeId: string) => {
    const nextPath = pathIds.slice(0, depth);
    if (nodeId) nextPath.push(nodeId);
    setPathIds(nextPath);
    const node = levels[depth]?.find((item) => item.id === nodeId);
    setHasChildren(Boolean(node?.children?.length));
    onChange(node && !node.children?.length && SELECTABLE_TYPES.has(String(node.nodeType).toUpperCase()) ? node.id : "");
  };

  if (!vedaId) return null;

  return (
    <div className="space-y-2">
      <div className="text-xs font-bold text-charcoal-700">{label}</div>
      {loading ? <div className="text-[11px] text-charcoal-500">Loading Veda structure…</div> : null}
      {error ? <div className="text-[11px] text-red-700">{error}</div> : null}
      {!loading && !error && !tree.length ? <div className="text-[11px] text-charcoal-500">No Veda divisions have been added yet.</div> : null}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {levels.map((nodes, depth) => {
          if (depth > 0 && !pathIds[depth - 1]) return null;
          const mixedTypes = new Set(nodes.map((node) => String(node.nodeType || "").toUpperCase())).size > 1;
          const currentLevelLabel = levelLabel(nodes, depth);
          return (
            <label className="block text-[11px] font-semibold text-charcoal-600" key={`${depth}-${pathIds.slice(0, depth).join("/")}`}>
              {currentLevelLabel}
              <select
                value={pathIds[depth] || ""}
                onChange={(event) => handleSelect(depth, event.target.value)}
                className="mt-1 w-full rounded-lg border border-cream-300 bg-white px-3 py-2 text-xs text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                aria-label={`${label} ${currentLevelLabel}`}
              >
                <option value="">Select {currentLevelLabel}</option>
                {nodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {nodeLabel(node)}{mixedTypes ? ` (${nodeTypeLabel(node.nodeType)})` : ""}{SELECTABLE_TYPES.has(String(node.nodeType).toUpperCase()) && !node.children?.length ? " (content section)" : ""}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>
      {value && !pathIds.length ? <div className="text-[11px] text-amber-700">The selected division is not present in this Veda tree. Choose a division again.</div> : null}
      {pathIds.length && !value && hasChildren ? <div className="text-[11px] text-charcoal-500">Choose the next division to continue.</div> : null}
    </div>
  );
};

export default VedaHierarchySelect;
