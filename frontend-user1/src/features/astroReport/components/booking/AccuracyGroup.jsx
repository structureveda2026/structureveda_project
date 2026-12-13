import { AlertCircle } from "lucide-react";

import { fieldId } from "./fieldStyles";
import { TIME_ACCURACY_OPTIONS } from "../../data/astroReportBooking";

/**
 * Birth-time accuracy as an accessible radio group (fieldset + legend).
 * Native radios keep arrow-key navigation; the first radio carries the field
 * id so a failed submit can move focus to the group.
 */
const AccuracyGroup = ({ value, error, onChange, onBlur }) => {
  const baseId = fieldId("timeAccuracy");
  const errorId = `${baseId}-error`;

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      aria-required="true"
      aria-invalid={error ? "true" : undefined}
      className="min-w-0"
    >
      <legend className="mb-2 block text-[13.5px] font-semibold text-[#101a35]">
        Birth Time Accuracy
        <span className="ml-0.5 text-[#b3261e]" aria-hidden="true">
          {" "}*
        </span>
        <span className="sr-only"> (required)</span>
      </legend>

      <div className="grid gap-3 sm:grid-cols-3">
        {TIME_ACCURACY_OPTIONS.map((option, index) => {
          const optionId = index === 0 ? baseId : `${baseId}-${option.value}`;
          return (
            <div key={option.value}>
              <input
                id={optionId}
                type="radio"
                name="timeAccuracy"
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                onBlur={onBlur}
                className="peer sr-only"
              />
              <label
                htmlFor={optionId}
                className={`flex min-h-[64px] cursor-pointer flex-col justify-center rounded-xl border bg-white px-4 py-3 transition-all duration-200 hover:border-[#c5a15d] peer-checked:border-[#c5a15d] peer-checked:bg-[#fbf5e4] peer-checked:shadow-[0_0_0_3px_rgba(197,161,93,0.25)] peer-focus-visible:ring-4 peer-focus-visible:ring-[#c5a15d]/35 ${
                  error ? "border-[#b3261e]" : "border-[#d9c9a1]"
                }`}
              >
                <span className="text-[14.5px] font-semibold text-[#101a35]">{option.label}</span>
                <span className="mt-0.5 text-[12px] leading-snug text-[#101a35]/55">{option.hint}</span>
              </label>
            </div>
          );
        })}
      </div>

      <div aria-live="polite">
        {error && (
          <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium leading-snug text-[#b3261e]">
            <AlertCircle size={15} className="mt-px shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </fieldset>
  );
};

export default AccuracyGroup;