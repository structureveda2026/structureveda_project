import { AlertCircle } from "lucide-react";

import { fieldId } from "./fieldStyles";

/**
 * Label + hint + error wrapper. `children` is a render function receiving the
 * accessibility props to spread on the control:
 *   <FormField ...>{(a11y) => <input {...a11y} />}</FormField>
 */
const FormField = ({ name, label, required = false, hint, error, className = "", children }) => {
  const id = fieldId(name);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[13.5px] font-semibold text-[#101a35]">
        {label}
        {required && (
          <span className="ml-0.5 text-[#b3261e]" aria-hidden="true">
            {" "}*
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>

      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? "true" : undefined,
        "aria-required": required ? "true" : undefined,
      })}

      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-[12.5px] leading-snug text-[#101a35]/55">
          {hint}
        </p>
      )}

      <div aria-live="polite">
        {error && (
          <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium leading-snug text-[#b3261e]">
            <AlertCircle size={15} className="mt-px shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default FormField;