import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import BookingModal from "./BookingModal";
import { BookingModalContext } from "../../hooks/useBookingModal";
import { SECTION_IDS } from "../../data/astroReportContent";

const HASH = `#${SECTION_IDS.birthDetails}`;

/**
 * Holds the open/closed state of the birth-details popup and renders it.
 *
 * Besides the buttons on the page, the popup also opens for the link
 * `/astro-report#birth-details` — so any other page of the site (or the
 * payment-status "Try again" button) can send a visitor straight to the form.
 */
const BookingModalProvider = ({ children }) => {
  const location = useLocation();
  const startsOpen = typeof window !== "undefined" && window.location.hash === HASH;

  const [isOpen, setIsOpen] = useState(startsOpen);
  const [hasOpened, setHasOpened] = useState(startsOpen);
  const isOpenRef = useRef(startsOpen);
  const triggerRef = useRef(null);

  const openBooking = useCallback(() => {
    if (isOpenRef.current) return;
    isOpenRef.current = true;
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setHasOpened(true);
    setIsOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    isOpenRef.current = false;
    setIsOpen(false);

    // Drop "#birth-details" from the address so a refresh doesn't pop it open again.
    if (window.location.hash === HASH) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
    triggerRef.current?.focus?.();
  }, []);

  // Navigating to /astro-report#birth-details (e.g. "Try again") opens the popup.
  useEffect(() => {
    if (location.hash !== HASH) return undefined;
    const timer = setTimeout(openBooking, 0);
    return () => clearTimeout(timer);
  }, [location.key, location.hash, openBooking]);

  const value = useMemo(
    () => ({ isOpen, openBooking, closeBooking }),
    [isOpen, openBooking, closeBooking],
  );

  return (
    <BookingModalContext.Provider value={value}>
      {children}
      {hasOpened && <BookingModal isOpen={isOpen} onClose={closeBooking} />}
    </BookingModalContext.Provider>
  );
};

export default BookingModalProvider;