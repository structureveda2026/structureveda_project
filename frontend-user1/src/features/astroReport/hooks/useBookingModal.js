import { createContext, useContext } from "react";

/**
 * Lets any button on the astro report page open the birth-details popup:
 *
 *   const { openBooking } = useBookingModal();
 *   <button onClick={openBooking}>GET YOUR REPORT</button>
 *
 * The provider lives in components/booking/BookingModalProvider.jsx.
 * Outside the provider the functions do nothing, so a stray button never crashes.
 */
export const BookingModalContext = createContext({
  isOpen: false,
  openBooking: () => {},
  closeBooking: () => {},
});

export const useBookingModal = () => useContext(BookingModalContext);