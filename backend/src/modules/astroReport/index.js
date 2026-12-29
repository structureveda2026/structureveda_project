import { authenticate, authorizeAdmin } from "../../middleware/auth.middleware.js";
import { createRateLimiter } from "../../middleware/rateLimiter.middleware.js";
import { createBookingRepository } from "./bookingRepository.js";
import { createBookingService } from "./bookingService.js";
import { createCashfreeGateway } from "./cashfreeGateway.js";
import { getAstroReportConfig } from "./config.js";
import { getNotifyConfig } from "./notify/config.js";
import { createDeliveryService } from "./notify/deliveryService.js";
import { createMailer } from "./notify/mailer.js";
import { createWhatsappSender } from "./notify/whatsapp.js";
import { createPricingService } from "./pricing/pricingService.js";
import { ensureAstroReportSchema, rows } from "./db.js";
import { createReportRepository } from "./report/reportRepository.js";
import { createReportService } from "./report/reportService.js";
import { createAdminRouter } from "./routes/admin.routes.js";
import { createManageAdminRouter, createPricingRouter } from "./routes/manage.routes.js";
import { createReportAdminRouter } from "./routes/report.admin.routes.js";
import { createReportPublicRouter } from "./routes/report.public.routes.js";
import { createPublicRouter } from "./routes/public.routes.js";
import { AppError } from "./utils/errors.js";

/**
 * Annual Astrology Report 2027 — booking + payment module.
 *
 * Mounts exactly two route groups and nothing else:
 *   /api/astro-report         public booking, status and Cashfree webhook
 *   /api/admin/astro-report   admin list / delivery tracking (project admin auth)
 *
 * It does not modify any existing route, model, table or global middleware.
 * Dependencies can be overridden (`overrides`) so tests can use a fake gateway.
 */
export const mountAstroReportRoutes = (app, overrides = {}) => {
  const config = overrides.config ?? getAstroReportConfig();
  const gateway = overrides.gateway ?? createCashfreeGateway(config.cashfree);
  const repo = overrides.repo ?? createBookingRepository();
  const logger = overrides.logger ?? console;
  const pricing = overrides.pricing ?? createPricingService({ config });
  let delivery = null; // created below; only used after a payment is confirmed
  const service =
    overrides.service ??
    createBookingService({ config, repo, gateway, pricing, logger, onPaid: (b) => delivery?.notifyNewOrder(b) });

  const reportRepo = overrides.reportRepo ?? createReportRepository();
  const reportService =
    overrides.reportService ?? createReportService({ config, bookingRepo: repo, reportRepo });

  const notifyConfig = overrides.notifyConfig ?? getNotifyConfig();
  delivery = createDeliveryService({
    config,
    notifyConfig,
    mailer: overrides.mailer ?? createMailer(notifyConfig),
    whatsapp: overrides.whatsapp ?? createWhatsappSender(notifyConfig),
    bookingRepo: repo,
    reportService,
    logger,
  });

  const limiters = overrides.limiters ?? {
    create: createRateLimiter({
      windowMs: 60_000,
      max: 10,
      message: "Too many booking attempts. Please wait a moment and try again.",
    }),
    status: createRateLimiter({
      windowMs: 60_000,
      max: 60,
      message: "Too many status checks. Please slow down.",
    }),
    report: createRateLimiter({
      windowMs: 60_000,
      max: 60,
      message: "Too many requests. Please slow down.",
    }),
    lookup: createRateLimiter({
      windowMs: 60_000,
      max: 10,
      message: "Too many look-ups. Please wait a moment and try again.",
    }),
  };

  const ensureSchema = overrides.ensureSchema ?? ensureAstroReportSchema;
  const ready = async (req, res, next) => {
    try {
      await ensureSchema();
      next();
    } catch (error) {
      console.error(`[astro-report] database not ready: ${error.message}`);
      next(new AppError(503, "SERVICE_UNAVAILABLE", "This service is temporarily unavailable."));
    }
  };

  const checkDatabase =
    overrides.checkDatabase ??
    (async () => {
      try {
        await rows("SELECT 1");
        return true;
      } catch {
        return false;
      }
    });

  const adminAuth = overrides.adminAuth ?? [authenticate, authorizeAdmin];

  const noLimit = (req, res, next) => next();
  const reportLimiters = {
    report: limiters.report ?? limiters.status ?? noLimit,
    lookup: limiters.lookup ?? limiters.create ?? noLimit,
  };

  app.use("/api/astro-report", createPublicRouter({ service, gateway, limiters, ready, checkDatabase }));
  app.use("/api/astro-report", createReportPublicRouter({ reportService, limiters: reportLimiters, ready }));
  app.use("/api/astro-report", createPricingRouter({ pricing, limiter: reportLimiters.report, ready }));
  app.use(
    "/api/admin/astro-report",
    createAdminRouter({
      repo,
      adminAuth,
      ready,
      reportService,
      reportRouter: createReportAdminRouter({ reportService }),
      manageRouter: createManageAdminRouter({ pricing, delivery }),
    }),
  );

  return { config, gateway, repo, service, reportService, pricing, delivery };
};

export default mountAstroReportRoutes;