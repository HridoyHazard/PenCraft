import express from "express";
import { createContactMessage } from "../controllers/contactController.js";
import { contactLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/", contactLimiter, createContactMessage);

export default router;
