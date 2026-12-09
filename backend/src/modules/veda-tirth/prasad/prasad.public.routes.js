import express from "express";
import PrasadProduct from "./prasadProduct.model.js";
import { createPublicPrasadHandlers } from "./prasad.controller.js";

export const createPrasadPublicRouter = (ProductModel = PrasadProduct) => {
  const router = express.Router();
  const handlers = createPublicPrasadHandlers(ProductModel);
  router.get("/", handlers.list);
  router.get("/:slug", handlers.detail);
  return router;
};

export default createPrasadPublicRouter();
