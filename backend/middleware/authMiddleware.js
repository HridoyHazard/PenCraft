import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import User from "../models/userModel.js";
import createHttpError from "../utils/httpError.js";

const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    throw createHttpError(401, "Not authorized, please sign in");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    throw createHttpError(401, "Your session has expired, please sign in again");
  }

  if (!decoded?.userId) {
    throw createHttpError(401, "Not authorized, please sign in");
  }

  const user = await User.findById(decoded.userId);

  if (!user) {
    throw createHttpError(401, "Your account is no longer available");
  }

  req.user = user;
  next();
});

export { protect };
