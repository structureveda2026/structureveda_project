import api from "./api";
import type { UnifiedBooking } from "./unifiedBookingAdminService";

/** True when the server can send WhatsApp messages by itself. False also covers a server without this feature. */
export const canSendDirectly = async (): Promise<boolean> => {
  try {
    return Boolean((await api.get("/admin/booking-whatsapp")).data?.ready);
  } catch {
    return false;
  }
};

export const sendBookingWhatsapp = (booking: UnifiedBooking, picture: File, variables: string[]) => {
  const form = new FormData();
  form.append("sourceType", booking.sourceType);
  form.append("recordId", booking.recordId);
  form.append("variables", JSON.stringify(variables));
  form.append("picture", picture);
  return api.upload("/admin/booking-whatsapp", form);
};