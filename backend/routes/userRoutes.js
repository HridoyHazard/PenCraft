import express from "express";
import {
  authUser,
  registerUser,
  logoutUser,
  getUsers,
  getUserById,
  getUserProfile,
  updateUserProfile,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

// Static routes must be declared before "/:id" so "profile" is not parsed as an id.
router
  .route("/profile")
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.get("/", getUsers);
router.post("/", authLimiter, registerUser);
router.post("/auth", authLimiter, authUser);
router.post("/logout", logoutUser);
router.get("/:id", getUserById);

export default router;
