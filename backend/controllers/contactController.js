import asyncHandler from "express-async-handler";
import ContactMessage from "../models/ContactMessage.js";
import { validateContactMessage } from "../utils/validation.js";

// @desc    Store a contact message for the PenCraft team
// @route   POST /api/contact
// @access  Public (rate limited)
const createContactMessage = asyncHandler(async (req, res) => {
  // Honeypot field: real users never see or fill this input.
  if (
    typeof req.body?.website === "string" &&
    req.body.website.trim().length > 0
  ) {
    return res.status(201).json({
      message: "Thanks for reaching out. We'll be in touch.",
    });
  }

  const input = validateContactMessage(req.body);
  await ContactMessage.create(input);

  return res.status(201).json({
    message: "Thanks for reaching out. Your message has been received.",
  });
});

export { createContactMessage };
