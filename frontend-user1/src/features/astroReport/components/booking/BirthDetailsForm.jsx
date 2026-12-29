import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

import AccuracyGroup from "./AccuracyGroup";
import FormField from "./FormField";
import { fieldId, inputClass } from "./fieldStyles";
import AstroButton from "../ui/AstroButton";
import useBirthDetailsForm from "../../hooks/useBirthDetailsForm";
import { COUNTRY_OPTIONS } from "../../data/countries";
import {
  FORM_CONTENT,
  FORM_STATUS_MESSAGES,
  TIME_ACCURACY_WARNINGS,
} from "../../data/astroReportBooking";
import {
  minBirthDateValue,
  toDateInputValue,
} from "../../utils/bookingValidation";
import { useReportPrice } from "../../hooks/useReportPrice";

/**
 * Birth-details form (Phase 4: UI + validation only).
 * `onSubmit(payload)` returns a promise — see useBirthDetailsForm for the contract.
 * `onBusyChange(boolean)` (optional) is called when a submission starts/ends.
 */
const BirthDetailsForm = ({ onSubmit, onBusyChange }) => {
  const price = useReportPrice();
  const {
    values,
    errors,
    errorCount,
    status,
    errorMessage,
    isSubmitting,
    setValue,
    markTouched,
    handleSubmit,
  } = useBirthDetailsForm(onSubmit);

  // Lets a parent (the popup) know when a submission is in progress.
  useEffect(() => {
    onBusyChange?.(isSubmitting);
  }, [isSubmitting, onBusyChange]);

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (event) => setValue(name, event.target.value),
    onBlur: () => markTouched(name),
    disabled: isSubmitting,
  });

  const accuracyWarning = TIME_ACCURACY_WARNINGS[values.timeAccuracy];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSubmitting}
      aria-label="Birth details"
      className="rounded-[28px] border border-[#c5a15d]/55 bg-[#fffdf8] p-5 shadow-[0_30px_80px_rgba(4,8,24,0.45)] sm:p-9"
    >
      {errorCount > 0 && (
        <div
          role="alert"
          className="mb-7 flex items-start gap-3 rounded-xl border border-[#b3261e]/35 bg-[#fdecea] px-4 py-3.5 text-[14px] text-[#7a1913]"
        >
          <ShieldAlert size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            <strong className="font-semibold">
              Please check {errorCount === 1 ? "1 field" : `${errorCount} fields`}
            </strong>{" "}
            highlighted below. Everything you've entered has been kept.
          </p>
        </div>
      )}

      <fieldset disabled={isSubmitting} className="min-w-0 border-0 p-0">
        <legend className="sr-only">Your birth details</legend>

        <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
          <FormField
            name="fullName"
            label="Full Name"
            required
            error={errors.fullName}
            className="md:col-span-2"
          >
            {(a11y) => (
              <input
                {...a11y}
                {...bind("fullName")}
                type="text"
                autoComplete="name"
                maxLength={80}
                placeholder="As you would like it on your report"
                className={inputClass(a11y["aria-invalid"])}
              />
            )}
          </FormField>

          <FormField name="birthDate" label="Date of Birth" required error={errors.birthDate}>
            {(a11y) => (
              <input
                {...a11y}
                {...bind("birthDate")}
                type="date"
                autoComplete="bday"
                min={minBirthDateValue}
                max={toDateInputValue()}
                className={inputClass(a11y["aria-invalid"])}
              />
            )}
          </FormField>

          <FormField
            name="birthTime"
            label="Time of Birth"
            required
            error={errors.birthTime}
            hint="Use the local time at your place of birth."
          >
            {(a11y) => (
              <input
                {...a11y}
                {...bind("birthTime")}
                type="time"
                step="60"
                className={inputClass(a11y["aria-invalid"])}
              />
            )}
          </FormField>

          <div className="md:col-span-2">
            <AccuracyGroup
              value={values.timeAccuracy}
              error={errors.timeAccuracy}
              onChange={(value) => {
                setValue("timeAccuracy", value);
                markTouched("timeAccuracy");
              }}
              onBlur={() => markTouched("timeAccuracy")}
            />

            {accuracyWarning && (
              <div
                role="status"
                className="mt-4 flex items-start gap-3 rounded-xl border border-[#c5a15d]/60 bg-[#fbf1d6] px-4 py-3.5 text-[13.5px] leading-relaxed text-[#5b4410]"
              >
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#a8741a]" aria-hidden="true" />
                <p>{accuracyWarning}</p>
              </div>
            )}
          </div>

          <FormField name="birthCity" label="Birth City" required error={errors.birthCity}>
            {(a11y) => (
              <input
                {...a11y}
                {...bind("birthCity")}
                type="text"
                autoComplete="off"
                maxLength={80}
                placeholder="e.g. Varanasi"
                className={inputClass(a11y["aria-invalid"])}
              />
            )}
          </FormField>

          <FormField
            name="country"
            label="Country"
            required
            error={errors.country}
            hint="Country of birth."
          >
            {(a11y) => (
              <select
                {...a11y}
                {...bind("country")}
                autoComplete="country"
                className={`${inputClass(a11y["aria-invalid"])} appearance-auto`}
              >
                <option value="">Select country</option>
                {COUNTRY_OPTIONS.pinned.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
                <option disabled>──────────</option>
                {COUNTRY_OPTIONS.rest.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <FormField
            name="whatsapp"
            label="WhatsApp Number"
            required
            error={errors.whatsapp}
            hint="Include your country code if it isn't an Indian number, e.g. +44 7911 123456."
          >
            {(a11y) => (
              <input
                {...a11y}
                {...bind("whatsapp")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={22}
                placeholder="98765 43210"
                className={inputClass(a11y["aria-invalid"])}
              />
            )}
          </FormField>

          <FormField
            name="email"
            label="Email Address"
            required
            error={errors.email}
            hint="Your report PDF can be sent here."
          >
            {(a11y) => (
              <input
                {...a11y}
                {...bind("email")}
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={254}
                placeholder="name@example.com"
                className={inputClass(a11y["aria-invalid"])}
              />
            )}
          </FormField>
        </div>

        {/* Consent */}
        <div className="mt-8">
          <div className="flex items-start gap-3.5">
            <input
              id={fieldId("consent")}
              type="checkbox"
              name="consent"
              checked={values.consent}
              onChange={(event) => setValue("consent", event.target.checked)}
              onBlur={() => markTouched("consent")}
              aria-required="true"
              aria-invalid={errors.consent ? "true" : undefined}
              aria-describedby={errors.consent ? `${fieldId("consent")}-error` : undefined}
              className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[#101a35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5a15d]"
            />
            <label
              htmlFor={fieldId("consent")}
              className="cursor-pointer text-[14px] leading-relaxed text-[#101a35]/85"
            >
              {FORM_CONTENT.consentLabel}{" "}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#8a6a28] underline underline-offset-2 hover:text-[#101a35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5a15d]"
              >
                {FORM_CONTENT.consentLinkLabel}
              </Link>
              .<span className="sr-only"> (opens in a new tab). Required.</span>
            </label>
          </div>
          <div aria-live="polite">
            {errors.consent && (
              <p
                id={`${fieldId("consent")}-error`}
                className="ml-[38px] mt-1.5 text-[13px] font-medium text-[#b3261e]"
              >
                {errors.consent}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Status notices */}
      <div aria-live="polite">
        {status === "unavailable" && (
          <div
            role="status"
            className="mt-7 flex items-start gap-3 rounded-xl border border-[#101a35]/20 bg-[#eef1f8] px-4 py-3.5 text-[14px] leading-relaxed text-[#1c2a52]"
          >
            <Info size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{FORM_STATUS_MESSAGES.unavailable}</p>
          </div>
        )}
        {status === "error" && (
          <div
            role="alert"
            className="mt-7 flex items-start gap-3 rounded-xl border border-[#b3261e]/35 bg-[#fdecea] px-4 py-3.5 text-[14px] leading-relaxed text-[#7a1913]"
          >
            <ShieldAlert size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{errorMessage || FORM_STATUS_MESSAGES.error}</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col items-stretch gap-4 sm:items-center">
        <AstroButton
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          aria-disabled={isSubmitting}
          className="min-h-[56px] sm:w-full! sm:max-w-[28rem] disabled:cursor-wait disabled:opacity-75 disabled:hover:translate-y-0"
        >
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2.5">
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              {FORM_CONTENT.submittingLabel}
            </span>
          ) : (
            `${FORM_CONTENT.submitLabel} – ${price.display}`
          )}
        </AstroButton>

        <p className="flex items-center gap-2 text-center text-[12.5px] text-[#101a35]/55">
          <CheckCircle2 size={14} className="shrink-0 text-[#a8843f]" aria-hidden="true" />
          Fields marked * are required.
        </p>
      </div>
    </form>
  );
};

export default BirthDetailsForm;