import express from "express";
import multer from "multer";

import { authenticate, authorizeAdmin } from "../../middleware/auth.middleware.js";
import Consultation from "../../models/bookingModel.js";
import CommunityPujaBooking from "../../models/pujaBookingModel.js";
import RitualBooking from "../../models/ritualBookingModel.js";
import { VARIABLES, WhatsappError, isConfigured, sendBookingCard } from "./sender.js";

// WhatsApp accepts pictures up to 5 MB
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single("picture");
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The number always comes from the stored booking, never from the request. */
const phoneOf = {
  RITUAL: async (id) => {
    const booking = await RitualBooking.findByPk(id);
    return booking && (booking.yajmanDetails?.phone || booking.yajmanDetails?.mobile || "");
  },
  COMMUNITY_PUJA: async (id) => {
    const booking = await CommunityPujaBooking.findByPk(id);
    return booking && (booking.primaryPhone || "");
  },
  CONSULTATION: async (id) => {
    const booking = await Consultation.findByPk(id);
    return booking && (booking.phone || "");
  },
};

const readVariables = (text) => {
  try {
    const list = JSON.parse(text);
    return Array.isArray(list) && list.length === VARIABLES && list.every((item) => typeof item === "string") ? list : null;
  } catch {
    return null;
  }
};

const router = express.Router();
router.use(authenticate, authorizeAdmin);

// GET /api/admin/booking-whatsapp  ->  can messages be sent straight from the server?
router.get("/", (req, res) => res.json({ success: true, data: { ready: isConfigured() } }));

// POST /api/admin/booking-whatsapp  (multipart: picture, sourceType, recordId, variables)
router.post("/", upload, async (req, res) => {
  const { sourceType, recordId, variables } = req.body ?? {};
  const list = readVariables(variables);
  if (!Object.hasOwn(phoneOf, sourceType ?? "") || !UUID.test(recordId ?? "") || !list) {
    return res.status(400).json({ success: false, message: "The message is incomplete. Refresh the page and try again." });
  }
  if (!req.file?.buffer.subarray(0, 8).equals(PNG)) {
    return res.status(400).json({ success: false, message: "The booking image is missing. Please try again." });
  }
  try {
    const phone = await phoneOf[sourceType](recordId);
    if (phone === null) return res.status(404).json({ success: false, message: "This booking was not found." });
    const data = await sendBookingCard({ phone, picture: req.file.buffer, variables: list });
    return res.json({ success: true, data });
  } catch (error) {
    if (error instanceof WhatsappError) return res.status(error.status).json({ success: false, message: error.message });
    console.error("[booking-whatsapp] could not send:", error.message);
    return res.status(500).json({ success: false, message: "The message could not be sent. Please try again." });
  }
});

// Upload problems, such as a picture that is too large
router.use((error, req, res, next) =>
  error instanceof multer.MulterError ? res.status(400).json({ success: false, message: "The booking image could not be read." }) : next(error),
);

export default router;