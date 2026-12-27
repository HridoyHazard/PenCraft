import asyncHandler from "express-async-handler";
import User, { DEFAULT_AVATAR } from "../models/userModel.js";
import Article from "../models/Article.js";
import generateToken, { clearAuthCookie } from "../utils/generateToken.js";
import createHttpError from "../utils/httpError.js";
import {
  validateLogin,
  validateProfileUpdate,
  validateRegistration,
} from "../utils/validation.js";

// @desc    Authenticate a user and set an HTTP-only session cookie
// @route   POST /api/users/auth
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = validateLogin(req.body);
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.matchPassword(password))) {
    throw createHttpError(401, "Invalid email or password");
  }

  generateToken(res, user._id);
  res.json(user.toPrivateJSON());
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = validateRegistration(req.body);

  if (await User.exists({ email })) {
    throw createHttpError(409, "An account with this email already exists");
  }

  const user = await User.create({ name, email, password });
  generateToken(res, user._id);
  res.status(201).json(user.toPrivateJSON());
});

// @desc    Clear the session cookie
// @route   POST /api/users/logout
// @access  Public
const logoutUser = (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ message: "Logged out successfully" });
};

// @desc    List public author profiles (never includes email or password)
// @route   GET /api/users
// @access  Public
const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({})
    .select("name bio avatar")
    .sort({ name: 1 })
    .lean();

  res.set("Cache-Control", "no-cache");
  res.json(
    users.map((user) => ({
      ...user,
      avatar: user.avatar || DEFAULT_AVATAR,
    }))
  );
});

// @desc    Get a public author profile
// @route   GET /api/users/:id
// @access  Public
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select("name bio avatar")
    .lean();

  if (!user) {
    throw createHttpError(404, "Author not found");
  }

  res.set("Cache-Control", "no-cache");
  res.json({ ...user, avatar: user.avatar || DEFAULT_AVATAR });
});

// @desc    Get the signed-in user's profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(req.user.toPrivateJSON());
});

// @desc    Update the signed-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const updates = validateProfileUpdate(req.body);
  const user = await User.findById(req.user._id);

  if (!user) {
    throw createHttpError(404, "User not found");
  }

  if (
    updates.email &&
    updates.email !== user.email &&
    (await User.exists({ email: updates.email, _id: { $ne: user._id } }))
  ) {
    throw createHttpError(409, "An account with this email already exists");
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.email !== undefined) user.email = updates.email;
  if (updates.bio !== undefined) user.bio = updates.bio;
  if (updates.avatar !== undefined) {
    user.avatar = updates.avatar || DEFAULT_AVATAR;
  }
  if (updates.password !== undefined) user.password = updates.password;

  const updatedUser = await user.save();

  if (updates.name !== undefined) {
    // Keep denormalized fallback names in sync with the author's current name.
    await Article.updateMany(
      { author: updatedUser._id },
      { $set: { authorName: updatedUser.name } }
    );
  }

  res.set("Cache-Control", "no-store");
  res.json(updatedUser.toPrivateJSON());
});

export {
  authUser,
  registerUser,
  logoutUser,
  getUsers,
  getUserById,
  getUserProfile,
  updateUserProfile,
};
