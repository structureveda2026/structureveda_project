import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface SortableTableRowProps {
  id: string;
  name: string;
  displayOrder: number;
  canReorder: boolean;
  disabledReason: string;
  rowClassName?: string;
  handleCellClassName?: string;
  children: React.ReactNode;
}

/**
 * Reusable accessible sortable <tr> using @dnd-kit/sortable with a dedicated
 * activator GripVertical handle column so row links and action buttons remain unaffected.
 */
export default function SortableTableRow({
  id,
  name,
  displayOrder,
  canReorder,
  disabledReason,
  rowClassName = "hover:bg-cream-50/50 transition-colors",
  handleCellClassName = "pl-4 pr-2 py-4 w-10 align-middle",
  children,
}: SortableTableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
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
          : rowClassName
      }
    >
      <td className={handleCellClassName}>
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...(canReorder ? attributes : {})}
          {...(canReorder ? listeners : {})}
          disabled={!canReorder}
          aria-label={`Reorder ${name}, current position #${displayOrder ?? 0}`}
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
      {children}
    </tr>
  );
}
