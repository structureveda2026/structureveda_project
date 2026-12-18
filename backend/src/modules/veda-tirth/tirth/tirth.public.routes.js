import express from "express";
import TirthDestination from "./tirthDestination.model.js";
import { createPublicTirthHandlers } from "./tirth.controller.js";

export const createTirthPublicRouter = (TirthModel = TirthDestination) => {
  const router = express.Router();
  const handlers = createPublicTirthHandlers(TirthModel);
  router.get("/", handlers.list);
  router.get("/:slug", handlers.detail);
  return router;
};

export default createTirthPublicRouter();
