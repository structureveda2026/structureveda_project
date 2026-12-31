import { useEffect, useRef, useState } from "react";

import type { UnifiedBooking } from "@/services/unifiedBookingAdminService";
import type { Change } from "./bookingRules";

interface Props {
  booking: UnifiedBooking;
  change: Exclude<Change, "Confirmed">;
  busy: boolean;
  error: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

/** Asks before a change that cannot be undone. */
export default function ChangeDialog({ booking, change, busy, error, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState("");
  const cancelling = change === "Cancelled";
  const paid = booking.paymentStatus === "Paid";

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="bk-ask" aria-labelledby="bk-ask-title" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(note.trim());
        }}
      >
        <h2 id="bk-ask-title">{cancelling ? "Cancel this booking?" : "Mark as completed?"}</h2>
        <p>
          {booking.serviceName} for {booking.customerName || booking.bookingReference}. This cannot be undone.
        </p>
        {cancelling && paid && (
          <p className="bk-warn">
            {booking.sourceType === "CONSULTATION"
              ? "The customer has paid. The payment will change to “Refund Pending”; send the refund from the booking's full page."
              : "The customer has paid. Cancelling does not return the money: send the refund from your Cashfree dashboard."}
          </p>
        )}
        <label htmlFor="bk-note">{cancelling ? "Reason (optional)" : "Note (optional)"}</label>
        <textarea id="bk-note" rows={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
        {error && (
          <p className="bk-warn" role="alert">
            {error}
          </p>
        )}
        <div>
          <button type="button" className="bk-button" onClick={() => dialog.current?.close()}>
            Go back
          </button>
          <button type="submit" className={`bk-button ${cancelling ? "is-danger-solid" : "is-main"}`} disabled={busy}>
            {busy ? "Saving" : cancelling ? "Cancel booking" : "Mark completed"}
          </button>
        </div>
      </form>
    </dialog>
  );
}