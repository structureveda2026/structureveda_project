import { isDeepStrictEqual } from "node:util";
import express from "express";
import { Op, UniqueConstraintError } from "sequelize";
import sequelize from "../../../config/database.js";
import User from "../../../models/userModel.js";
import { authenticate, authorizeAdmin } from "../../../middleware/auth.middleware.js";
import { createRateLimiter } from "../../../middleware/rateLimiter.middleware.js";
import { PujaBooking, PujaOffering } from "./puja.models.js";
import {
  PujaError, bookingTransitions, catalogueStatuses, describeEnquiry, destinations, quoteBooking,
  uuidPattern, validateBooking, validateEnquiry, validateOffering,
} from "./puja.validation.js";
import catalogue from "./puja.catalogue.json" with { type: "json" };

const { addons } = catalogue;

const send = (res, data, status = 200) => res.status(status).json({ success: true, data });
const notFound = (type) => new PujaError(404, `${type} not found.`);

function pageOptions(query) {
  const { page = "1", limit = "20" } = query;
  if (typeof page !== "string" || typeof limit !== "string" ||
      !/^[1-9]\d{0,4}$/.test(page) || !/^[1-9]\d?$|^100$/.test(limit)) {
    throw new PujaError(400, "Use a positive page number and a limit from 1 to 100.");
  }
  return { limit: Number(limit), offset: (Number(page) - 1) * Number(limit) };
}

function filter(value, allowed, field) {
  if (value === undefined) return undefined;
  if (!allowed.includes(value)) throw new PujaError(400, `Invalid ${field}.`, field);
  return value;
}

function searchTerm(value, maxLength) {
  if (value === undefined) return "";
  if (typeof value !== "string" || value.length > maxLength || value.includes("\0")) {
    throw new PujaError(400, "Invalid search term.", "search");
  }
  return value.trim();
}

function requireId(value) {
  if (!uuidPattern.test(value)) throw new PujaError(400, "A valid UUID is required.");
  return value.toLowerCase();
}

function wrap(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (error instanceof PujaError) {
        return res.status(error.status).json({ success: false, message: error.message, field: error.field });
      }
      if (error instanceof UniqueConstraintError) {
        return res.status(409).json({ success: false, message: "That puja slug already exists." });
      }
      // Booking errors may include queries containing private details. Log the error type only.
      console.error("[Veda Tirth Puja]", error?.name);
      return res.status(503).json({ success: false, message: "Puja service is temporarily unavailable. Please retry." });
    }
  };
}

const publicOffering = (row) => row.content;
const adminOffering = (row) => ({
  ...row.content, recordId: row.id, status: row.status, updatedAt: row.updatedAt,
});
const receipt = (row) => ({
  bookingId: row.id, status: row.status, amount: row.quote.total,
  currency: "INR", paymentStatus: "pending",
});

const bookingListItem = (row) => {
  const isEnquiry = row.request.kind === "enquiry";
  return {
    ...(isEnquiry ? { bookingId: row.id, status: row.status, amount: null } : receipt(row)),
    title: row.quote.title, temple: row.quote.temple, kind: isEnquiry ? "enquiry" : "booking",
    mode: row.request.mode ?? null, pujaDate: row.quote.pujaDate, slot: row.request.slot ?? null,
    createdAt: row.createdAt,
  };
};

function checkReplay(row, request) {
  if (!isDeepStrictEqual(row.request, request)) {
    throw new PujaError(409, "This booking request key was already used for different details.");
  }
}

export function createPujaRouters({
  Offering = PujaOffering, Booking = PujaBooking, database = sequelize,
  adminGuard = [
    (req, res, next) => process.env.JWT_SECRET
      ? next()
      : res.status(503).json({ success: false, message: "Admin authentication is unavailable." }),
    authenticate,
    (req, res, next) => req.user instanceof User
      ? next()
      : res.status(401).json({ success: false, message: "A verified admin account is required." }),
    authorizeAdmin,
  ],
} = {}) {
  const publicRouter = express.Router();
  const adminRouter = express.Router();
  const bookingLimiter = createRateLimiter({ max: 12 });

  function listOfferings(isAdmin) {
    return wrap(async (req, res) => {
      const destination = filter(req.query.destination, destinations, "destination");
      const status = isAdmin ? filter(req.query.status, catalogueStatuses, "status") : "published";
      const where = { ...(status && { status }), ...(destination && { destination }) };
      const search = isAdmin ? searchTerm(req.query.search, 120) : "";
      if (search) {
        const pattern = "%" + search.replace(/[\\%_]/g, "\\$&") + "%";
        where[Op.or] = ["content.title", "content.temple", "slug"].map((field) => ({
          [field]: { [Op.iLike]: pattern },
        }));
      }
      const result = await Offering.findAndCountAll({
        where, order: [["slug", "ASC"]], ...pageOptions(req.query),
      });
      send(res, { items: result.rows.map(isAdmin ? adminOffering : publicOffering), total: result.count });
    });
  }

  publicRouter.get("/", listOfferings(false));
  publicRouter.get("/addons", wrap(async (req, res) => {
    const destination = filter(req.query.destination, destinations, "destination");
    send(res, addons.filter((addon) => destinations.includes(addon.destination) &&
      (!destination || addon.destination === destination)));
  }));
  publicRouter.get("/:slug", wrap(async (req, res) => {
    const row = await Offering.findOne({ where: { slug: req.params.slug, status: "published" } });
    if (!row) throw notFound("Puja");
    send(res, publicOffering(row));
  }));

  // The shared limiter accepts forwarded IPs. Omit the untrusted header on this route.
  const limitSubmission = (req, res, next) => {
    const forwarded = req.headers["x-forwarded-for"];
    delete req.headers["x-forwarded-for"];
    bookingLimiter(req, res, () => {
      if (forwarded !== undefined) req.headers["x-forwarded-for"] = forwarded;
      next();
    });
  };

  const createRequest = (isEnquiry) => wrap(async (req, res) => {
    const requestId = requireId(req.get("Idempotency-Key") ?? "");
    const request = isEnquiry ? validateEnquiry(req.body) : validateBooking(req.body);
    const [booking, created] = await database.transaction(async (transaction) => {
      const existing = await Booking.findOne({ where: { requestId }, transaction });
      if (existing) {
        checkReplay(existing, request);
        return [existing, false];
      }
      const offering = await Offering.findOne({
        where: { slug: request.pujaSlug }, transaction, lock: true,
      });
      const replay = await Booking.findOne({ where: { requestId }, transaction });
      if (replay) {
        checkReplay(replay, request);
        return [replay, false];
      }
      if (offering?.status !== "published") throw notFound("Puja");
      const quote = isEnquiry ? describeEnquiry(request, offering.content) : quoteBooking(request, offering.content, addons);
      const result = await Booking.findOrCreate({
        where: { requestId }, defaults: { offeringId: offering.id, request, quote }, transaction,
      });
      checkReplay(result[0], request);
      return result;
    });
    res.set("Cache-Control", "no-store");
    const result = isEnquiry ? { enquiryId: booking.id, status: booking.status } : receipt(booking);
    send(res, result, created ? 201 : 200);
  });

  publicRouter.post("/bookings", limitSubmission, createRequest(false));
  publicRouter.post("/enquiries", limitSubmission, createRequest(true));

  adminRouter.use(...adminGuard, (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  adminRouter.get("/bookings", wrap(async (req, res) => {
    const status = filter(req.query.status, Object.keys(bookingTransitions), "booking status");
    const kind = filter(req.query.kind, ["booking", "enquiry"], "request kind");
    const search = searchTerm(req.query.search, 60);
    const where = { ...(status && { status }) };
    const request = { ...(kind === "enquiry" && { kind }) };
    if (kind === "booking") where[Op.not] = { request: { [Op.contains]: { kind: "enquiry" } } };
    if (search && uuidPattern.test(search)) {
      where.id = requireId(search);
    } else if (search) {
      const phone = search.replace(/\D/g, "").replace(/^91(?=[6-9]\d{9}$)/, "");
      if (!/^[+\d\s()-]+$/.test(search) || !/^[6-9]\d{9}$/.test(phone)) {
        throw new PujaError(400, "Enter the full request ID or a 10-digit WhatsApp number.", "search");
      }
      request.devoteePhone = phone;
    }
    if (Object.keys(request).length) where.request = { [Op.contains]: request };
    const { rows, count } = await Booking.findAndCountAll({
      where,
      order: [["createdAt", "DESC"], ["id", "DESC"]],
      ...pageOptions(req.query),
    });
    send(res, { items: rows.map(bookingListItem), total: count });
  }));
  adminRouter.get("/bookings/:id", wrap(async (req, res) => {
    const booking = await Booking.findByPk(requireId(req.params.id));
    if (!booking) throw notFound("Booking");
    send(res, { ...bookingListItem(booking), request: booking.request, quote: booking.quote });
  }));
  adminRouter.patch("/bookings/:id/status", wrap(async (req, res) => {
    const id = requireId(req.params.id);
    const status = filter(req.body?.status, Object.keys(bookingTransitions), "booking status");
    if (!status) throw new PujaError(400, "Booking status is required.");
    const booking = await database.transaction(async (transaction) => {
      const row = await Booking.findByPk(id, { transaction, lock: true });
      if (!row) throw notFound("Booking");
      if (row.status === status) return row;
      if (!bookingTransitions[row.status]?.includes(status)) {
        throw new PujaError(409, "This booking status change is unavailable.");
      }
      return row.update({ status }, { transaction });
    });
    send(res, bookingListItem(booking));
  }));

  adminRouter.get("/", listOfferings(true));
  adminRouter.post("/", wrap(async (req, res) => {
    const content = validateOffering(req.body);
    const row = await Offering.create({ slug: content.slug, destination: content.destination, content });
    send(res, adminOffering(row), 201);
  }));
  adminRouter.put("/:id", wrap(async (req, res) => {
    const id = requireId(req.params.id);
    const offering = await database.transaction(async (transaction) => {
      const row = await Offering.findByPk(id, { transaction, lock: true });
      if (!row) throw notFound("Puja");
      if (req.body?.slug !== undefined && req.body.slug !== row.slug) {
        throw new PujaError(400, "The slug cannot change after creation.", "slug");
      }
      const content = validateOffering(req.body, row.content);
      return row.update({ destination: content.destination, content }, { transaction });
    });
    send(res, adminOffering(offering));
  }));
  adminRouter.patch("/:id/status", wrap(async (req, res) => {
    const id = requireId(req.params.id);
    const status = filter(req.body?.status, catalogueStatuses, "status");
    if (!status) throw new PujaError(400, "Puja status is required.");
    const offering = await database.transaction(async (transaction) => {
      const row = await Offering.findByPk(id, { transaction, lock: true });
      if (!row) throw notFound("Puja");
      if (status === "published") validateOffering(row.content);
      return row.update({ status }, { transaction });
    });
    send(res, adminOffering(offering));
  }));
  adminRouter.delete("/:id", wrap(async (req, res) => {
    const id = requireId(req.params.id);
    await database.transaction(async (transaction) => {
      const row = await Offering.findByPk(id, { transaction, lock: true });
      if (!row) throw notFound("Puja");
      const bookingCount = await Booking.count({ where: { offeringId: id }, transaction });
      if (bookingCount > 0) {
        throw new PujaError(409, "This puja has existing bookings and cannot be deleted. Archive it instead.");
      }
      await row.destroy({ transaction });
    });
    send(res, { deleted: true, id });
  }));
  return { publicRouter, adminRouter };
}

export const { publicRouter: publicPujaRoutes, adminRouter: adminPujaRoutes } = createPujaRouters();
