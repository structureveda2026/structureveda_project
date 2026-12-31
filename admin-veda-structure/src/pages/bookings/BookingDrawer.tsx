import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MessageCircle, Phone, X } from "lucide-react";

import NavIcon from "@/components/sidebar/NavIcon";
import bookingAdminService from "@/services/bookingAdminService";
import unifiedBookingAdminService, { type UnifiedBooking } from "@/services/unifiedBookingAdminService";
import { formatDateTime, getBookingDetailRoute } from "@/utils/bookingUtils";
import { money } from "../dashboard/format";
import {
  CHANGE_LABEL,
  allowedChanges,
  callLink,
  dayLabel,
  paymentLabel,
  serviceOf,
  statusLabel,
  type Change,
} from "./bookingRules";
import { whatsappNumber } from "./bookingMessage";

type Row = [label: string, value: ReactNode];
interface Section {
  title: string;
  rows: Row[];
}
interface Details {
  sections: Section[];
  notes: string | null;
}

const text = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "";
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join(", ");
  if (typeof value === "object") return Object.values(value).map(text).filter(Boolean).join(", ");
  return String(value);
};
const words = (value: string) => value.replace(/_/g, " ").replace(/^\w/, (letter) => letter.toUpperCase());
const person = (item: Record<string, unknown>) =>
  [item.fullName ?? item.name, item.relation, item.gotra && `Gotra: ${text(item.gotra)}`].map(text).filter(Boolean).join(", ");

/** Everything the admin needs to perform the service, whichever of the three tables the booking is in. */
const loadDetails = async (booking: UnifiedBooking): Promise<Details> => {
  if (booking.sourceType === "CONSULTATION") {
    const { data } = await bookingAdminService.getBookingById(booking.recordId);
    return {
      notes: data.notes ?? null,
      sections: [
        {
          title: "Consultation",
          rows: [
            ["Astrologer", data.astrologerName],
            ["Package", text([data.packageName, data.duration])],
            ["Mode", words(text(data.consultationMode))],
            ["Topics", text(data.selectedTopics)],
            ["Report language", data.reportLanguage],
          ],
        },
        {
          title: "Birth details",
          rows: [
            ["Date of birth", data.dateOfBirth],
            ["Time of birth", data.timeOfBirth],
            ["Place of birth", data.placeOfBirth],
            ["Gender", data.gender],
          ],
        },
        { title: "Payment", rows: [["Method", data.paymentMethod], ["Transaction ID", data.transactionId]] },
      ],
    };
  }

  if (booking.sourceType === "COMMUNITY_PUJA") {
    const { data } = await unifiedBookingAdminService.getCommunityPujaBookingById(booking.recordId);
    return {
      notes: null,
      sections: [
        {
          title: "Puja",
          rows: [
            ["Temple", text([data.puja.temple, data.puja.location])],
            ["Deity", data.puja.deity],
            ["Package", data.package.name],
            ["Sankalp", data.sankalpPurpose],
          ],
        },
        {
          title: "Devotees",
          rows: (data.devotees ?? []).map((devotee, index): Row => [`Devotee ${index + 1}`, person(devotee)]),
        },
        {
          title: "Prasad",
          rows: [
            ["Status", data.prasadStatus],
            ["Tracking number", data.prasadTrackingNumber],
            ["Address", text(data.shippingAddress)],
          ],
        },
      ],
    };
  }

  const { data } = await unifiedBookingAdminService.getRitualBookingById(booking.recordId);
  const { customer, sankalpDetails: sankalp = {}, pricing } = data;
  return {
    notes: data.notes ?? null,
    sections: [
      {
        title: "Ritual",
        rows: [
          ["Duration", data.durationSelected],
          ["Pandits", text(data.panditCount)],
          ["Place", words(text(data.locationType))],
          ["Venue", text(data.venueDetails)],
          ["Add-ons", text(data.addons?.map((addon) => addon.name))],
        ],
      },
      {
        title: "Sankalp",
        rows: [
          ["Purpose", text([sankalp.purpose, sankalp.description])],
          ["Gotra", text(customer.gotra ?? sankalp.gotra)],
          ["Rashi", text(customer.rashi ?? sankalp.rashi)],
          ["Nakshatra", text(customer.nakshatra ?? sankalp.nakshatra)],
          ["Family", text(data.familyMembers?.map((member) => person(member)))],
          ["Address", text([customer.address, customer.city, customer.state, customer.pincode])],
        ],
      },
      {
        title: "Payment",
        rows: [
          ["Base price", money(pricing.basePrice)],
          ["Extra pandits", pricing.panditAddonPrice ? money(pricing.panditAddonPrice) : ""],
          ["Add-ons", pricing.addonsTotal ? money(pricing.addonsTotal) : ""],
          ["Transaction ID", data.transactionId],
        ],
      },
    ],
  };
};

interface Props {
  booking: UnifiedBooking;
  busy: boolean;
  onClose: () => void;
  onWhatsApp: () => void;
  /** `earlierNotes` is undefined until the notes have loaded. */
  onChange: (change: Change, earlierNotes?: string | null) => void;
}

export default function BookingDrawer({ booking, busy, onClose, onWhatsApp, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [details, setDetails] = useState<Details | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const { recordId, sourceType, bookingStatus } = booking;

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
    node?.querySelector("h2")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    let active = true;
    setError("");
    loadDetails(booking)
      .then((result) => active && setDetails(result))
      .catch((reason: Error) => active && setError(reason.message || "The details could not be loaded."));
    return () => {
      active = false;
    };
    // Reload for another booking or after its status changed, not on every new list object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordId, sourceType, bookingStatus, attempt]);

  const service = serviceOf(booking.serviceCategory);
  const status = statusLabel(booking.bookingStatus);
  const payment = paymentLabel(booking.paymentStatus);
  const call = callLink(booking.customerPhone);
  const changes = allowedChanges(booking);
  const sections = (details?.sections ?? [])
    .map((section) => ({ ...section, rows: section.rows.filter(([, value]) => value) }))
    .filter((section) => section.rows.length > 0);

  return (
    <dialog
      ref={dialog}
      className="bk-drawer"
      aria-labelledby="bk-drawer-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current?.close()}
    >
      <div className="bk-drawer-in">
        <header>
          <span className="bk-disc">
            <NavIcon name={service.icon} size={32} />
          </span>
          <div>
            <h2 id="bk-drawer-title" tabIndex={-1}>{booking.serviceName}</h2>
            <p>{booking.bookingReference}</p>
          </div>
          <button type="button" className="bk-icon" onClick={() => dialog.current?.close()} aria-label="Close">
            <X size={21} aria-hidden="true" />
          </button>
        </header>

        <div className="bk-drawer-body">
          <div className="bk-facts">
            <div>
              <span>When</span>
              <strong>{dayLabel(booking.bookingDate)}</strong>
              <small>{booking.bookingTime || "No time given"}</small>
            </div>
            <div>
              <span>Amount</span>
              <strong>{money(booking.amount)}</strong>
              <small className={`bk-text-${payment.tone}`}>{payment.label}</small>
            </div>
            <div>
              <span>Status</span>
              <em className={`bk-chip is-${status.tone}`}>{status.label}</em>
            </div>
          </div>

          <section>
            <h3>Customer</h3>
            <p className="bk-name">{booking.customerName || "No name given"}</p>
            <div className="bk-contact">
              {whatsappNumber(booking.customerPhone) && (
                <button type="button" onClick={onWhatsApp}>
                  <MessageCircle size={17} aria-hidden="true" /> WhatsApp
                </button>
              )}
              {call && (
                <a href={call}>
                  <Phone size={16} aria-hidden="true" /> {booking.customerPhone}
                </a>
              )}
              {booking.customerEmail && (
                <a href={`mailto:${booking.customerEmail}`}>
                  <Mail size={16} aria-hidden="true" /> {booking.customerEmail}
                </a>
              )}
            </div>
          </section>

          {error ? (
            <div className="bk-error" role="alert">
              <p>{error}</p>
              <button type="button" className="bk-button" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
            </div>
          ) : !details ? (
            <p className="bk-wait" role="status">
              Loading details
            </p>
          ) : (
            sections.map(({ title, rows }) => (
              <section key={title}>
                <h3>{title}</h3>
                <dl>
                  {rows.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))
          )}

          {details?.notes && (
            <section>
              <h3>Notes</h3>
              <p className="bk-notes">{details.notes}</p>
            </section>
          )}

          <p className="bk-booked">Booked on {formatDateTime(booking.createdAt)}</p>
        </div>

        <footer>
          {changes
            .filter((change) => change !== "Cancelled")
            .map((change) => (
              <button
                key={change}
                type="button"
                className="bk-button is-main"
                disabled={busy}
                onClick={() => onChange(change, details?.notes)}
              >
                {busy ? "Saving" : CHANGE_LABEL[change]}
              </button>
            ))}
          <Link to={getBookingDetailRoute(booking.sourceType, booking.recordId)} className="bk-button">
            {booking.bookingStatus === "Payment Review Required"
              ? "Reschedule or refund"
              : booking.sourceType === "CONSULTATION"
                ? "Reschedule, refund"
                : "Full page"}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          {changes.includes("Cancelled") && (
            <button
              type="button"
              className="bk-button is-danger"
              disabled={busy}
              onClick={() => onChange("Cancelled", details?.notes)}
            >
              Cancel booking
            </button>
          )}
        </footer>
      </div>
    </dialog>
  );
}