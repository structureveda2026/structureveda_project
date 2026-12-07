import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from "../controllers/wishlist.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/", getWishlist);
router.post("/", addWishlistItem);
router.delete("/:id", removeWishlistItem);

export default router;
