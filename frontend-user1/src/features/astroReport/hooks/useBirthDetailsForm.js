import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  EMPTY_FORM_VALUES,
  FIELD_ORDER,
  validateBookingForm,
} from "../utils/bookingValidation";
import { buildBookingPayload } from "../utils/bookingPayload";
import { fieldId } from "../components/booking/fieldStyles";

/**
 * State and behaviour for the birth-details form.
 *
 * - Values live in component state only. Nothing is written to localStorage,
 *   sessionStorage or cookies (the data is personal).
 * - Values are kept when validation fails, and when submission fails.
 * - Errors show for a field once it has been touched, or for all fields after
 *   the first submit attempt.
 * - `submittingRef` blocks duplicate submits synchronously, before React has
 *   re-rendered the disabled button (e.g. a fast double-click or Enter key).
 *
 * `onSubmit(payload)` must return a promise.
 * - Resolves `{ redirecting: true }`: the browser is leaving for payment, so the
 *   form stays locked (no second order can be started).
 * - Resolves anything else: the form unlocks.
 * - Rejects with `code: "CHECKOUT_NOT_CONNECTED"`: an info notice is shown.
 * - Rejects otherwise: a retryable error is shown (with the server's message
 *   when it provides one).
 *
 * If the browser restores this page from its back/forward cache after the
 * customer returns from payment, the form is unlocked again.
 */
const useBirthDetailsForm = (onSubmit) => {
  const [values, setValues] = useState(EMPTY_FORM_VALUES);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | submitting | unavailable | error
  const [errorMessage, setErrorMessage] = useState("");
  const submittingRef = useRef(false);

  useEffect(() => {
    const unlockOnRestore = (event) => {
      if (!event.persisted) return;
      submittingRef.current = false;
      setStatus("idle");
    };
    window.addEventListener("pageshow", unlockOnRestore);
    return () => window.removeEventListener("pageshow", unlockOnRestore);
  }, []);

  const errors = useMemo(() => validateBookingForm(values), [values]);
  const errorCount = Object.keys(errors).length;

  const visibleErrors = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(errors).filter(([name]) => submitAttempted || touched[name]),
      ),
    [errors, submitAttempted, touched],
  );

  const setValue = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    // A stale notice no longer applies once the user edits something.
    setStatus((current) =>
      current === "unavailable" || current === "error" ? "idle" : current,
    );
  }, []);

  const markTouched = useCallback((name) => {
    setTouched((current) => (current[name] ? current : { ...current, [name]: true }));
  }, []);

  const focusFirstInvalid = useCallback((currentErrors) => {
    const firstInvalid = FIELD_ORDER.find((name) => currentErrors[name]);
    if (!firstInvalid) return;
    document.getElementById(fieldId(firstInvalid))?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      if (submittingRef.current) return;

      setSubmitAttempted(true);
      if (errorCount > 0) {
        focusFirstInvalid(errors);
        return;
      }

      submittingRef.current = true;
      setStatus("submitting");

      try {
        const result = await onSubmit(buildBookingPayload(values));
        if (result?.redirecting) return; // leaving for payment: stay locked
        setStatus("idle");
        submittingRef.current = false;
      } catch (error) {
        const notConnected = error?.code === "CHECKOUT_NOT_CONNECTED";
        setErrorMessage(notConnected ? "" : error?.message || "");
        setStatus(notConnected ? "unavailable" : "error");
        submittingRef.current = false;
      }
    },
    [errorCount, errors, focusFirstInvalid, onSubmit, values],
  );

  return {
    values,
    errors: visibleErrors,
    errorCount: submitAttempted ? errorCount : 0,
    status,
    errorMessage,
    isSubmitting: status === "submitting",
    setValue,
    markTouched,
    handleSubmit,
  };
};

export default useBirthDetailsForm;