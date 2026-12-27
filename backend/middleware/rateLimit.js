import { rateLimit } from "express-rate-limit";

const skipInTests = () => process.env.NODE_ENV === "test";

const jsonLimitHandler = (message) => (req, res) => {
  res.status(429).json({ message });
};

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: skipInTests,
  handler: jsonLimitHandler(
    "Too many requests were sent. Please wait a moment and try again."
  ),
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  skip: skipInTests,
  handler: jsonLimitHandler(
    "Too many sign-in attempts. Please wait 15 minutes and try again."
  ),
});

export const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: skipInTests,
  handler: jsonLimitHandler(
    "Too many messages were sent. Please wait 15 minutes and try again."
  ),
});
