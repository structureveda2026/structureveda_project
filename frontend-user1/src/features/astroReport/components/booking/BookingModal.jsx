import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import BirthDetailsForm from "./BirthDetailsForm";
import SectionHeading from "../ui/SectionHeading";
import { FORM_CONTENT } from "../../data/astroReportBooking";
import { SECTION_IDS } from "../../data/astroReportContent";
import { submitAstroReportBooking } from "../../services/astroReportBookingService";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The birth-details form as a popup.
 *
 * - Stays out of the page (not even in the DOM) until the first time it's opened.
 * - After that it is only hidden when closed, so what the customer typed is kept
 *   if they close it by accident and reopen it (kept in memory only, never stored).
 * - Closes with Esc, the X button or a click on the dark backdrop — but not while
 *   a submission is in progress, so a payment can't be abandoned half-started.
 * - Locks page scroll, keeps keyboard focus inside, and moves focus to the first field.
 *
 * Rendered inside the page's `.ar-page` root (not a portal) so the page's fonts and
 * button styles apply; it is a direct child of that root, so `position: fixed` works.
 */
const BookingModal = ({ isOpen, onClose }) => {
  const dialogRef = useRef(null);
  const pressStartedOnBackdrop = useRef(false);
  const [busy, setBusy] = useState(false);

  const requestClose = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  // Lock page scroll and focus the first field while open.
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => {
      dialogRef.current?.querySelector("#ar-field-fullName")?.focus();
    }, 60);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Esc closes.
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, requestClose]);

  // Keep Tab / Shift+Tab inside the popup.
  const trapTab = (event) => {
    if (event.key !== "Tab" || !dialogRef.current) return;

    const nodes = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter(
      (node) => node.offsetParent !== null,
    );
    if (nodes.length === 0) return;

    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Close on a click that both starts and ends on the dark backdrop (so dragging a
  // text selection out of an input never closes it by accident).
  const handleBackdropMouseDown = (event) => {
    pressStartedOnBackdrop.current = event.target === event.currentTarget;
  };
  const handleBackdropClick = (event) => {
    if (pressStartedOnBackdrop.current && event.target === event.currentTarget) {
      requestClose();
    }
    pressStartedOnBackdrop.current = false;
  };

  return (
    <div
      ref={dialogRef}
      id={SECTION_IDS.birthDetails}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ar-form-heading"
      hidden={!isOpen}
      onKeyDown={trapTab}
      className="ar-booking-modal fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[#060b1c]/90 backdrop-blur-md"
    >
      <div
        className="flex min-h-full items-start justify-center px-3 py-5 sm:px-6 sm:py-10"
        onMouseDown={handleBackdropMouseDown}
        onClick={handleBackdropClick}
      >
        <div className="ar-booking-panel w-full max-w-[860px]">
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              onClick={requestClose}
              disabled={busy}
              aria-label="Close birth details form"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#c5a15d]/60 text-[#e6cc93] transition hover:border-[#e6cc93] hover:bg-[#c5a15d]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6cc93] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <SectionHeading
            id="ar-form-heading"
            eyebrow={FORM_CONTENT.eyebrow}
            title={FORM_CONTENT.heading}
            tone="dark"
          />
          <p className="mx-auto mt-5 max-w-[38rem] text-center text-[15px] leading-[1.75] text-[#f7f3e9]/75">
            {FORM_CONTENT.description}
          </p>

          <div className="mt-8 pb-6">
            <BirthDetailsForm onSubmit={submitAstroReportBooking} onBusyChange={setBusy} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;