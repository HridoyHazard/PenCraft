import createHttpError from "./httpError.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LOCAL_IMAGE_PATTERN =
  /^\/(?:api\/uploads|images)\/[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const REMOTE_IMAGE_PATTERN = /^https:\/\/[^\s]+$/i;
const SINGLE_LINE_CONTROL_PATTERN = /[\u0000-\u001f\u007f]/;
const MULTILINE_CONTROL_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const badRequest = (message) => createHttpError(400, message);

const readString = (
  value,
  label,
  { required = true, min = 0, max = Infinity, multiline = false } = {}
) => {
  if (value === undefined || value === null) {
    if (required) throw badRequest(`${label} is required`);
    return undefined;
  }

  if (typeof value !== "string") {
    throw badRequest(`${label} must be text`);
  }

  const trimmed = value.trim();

  if (!trimmed.length) {
    if (required) throw badRequest(`${label} is required`);
    return "";
  }

  if (trimmed.length < min) {
    throw badRequest(`${label} must be at least ${min} characters`);
  }

  if (trimmed.length > max) {
    throw badRequest(`${label} must be ${max} characters or fewer`);
  }

  const controlPattern = multiline
    ? MULTILINE_CONTROL_PATTERN
    : SINGLE_LINE_CONTROL_PATTERN;
  if (controlPattern.test(trimmed)) {
    throw badRequest(`${label} contains invalid characters`);
  }

  return trimmed;
};

const readEmail = (value) => {
  const email = readString(value, "Email", { max: 254 }).toLowerCase();

  if (!EMAIL_PATTERN.test(email)) {
    throw badRequest("Please enter a valid email address");
  }

  return email;
};

export const validatePassword = (value) => {
  if (typeof value !== "string" || !value.length) {
    throw badRequest("Password is required");
  }

  if (value.length < 8) {
    throw badRequest("Password must be at least 8 characters");
  }

  if (Buffer.byteLength(value, "utf8") > 72) {
    throw badRequest("Password must be 72 bytes or fewer");
  }

  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    throw badRequest("Password must include at least one letter and one number");
  }

  return value;
};

const readImagePath = (value, label, { required = false } = {}) => {
  if (value === undefined || value === null) {
    if (required) throw badRequest(`${label} is required`);
    return undefined;
  }

  if (typeof value !== "string") {
    throw badRequest(`${label} must be a URL or path`);
  }

  const image = value.trim();

  if (!image.length) return "";
  if (image.length > 500) {
    throw badRequest(`${label} must be 500 characters or fewer`);
  }

  if (
    !LOCAL_IMAGE_PATTERN.test(image) &&
    !REMOTE_IMAGE_PATTERN.test(image)
  ) {
    throw badRequest(`${label} must be an uploaded image or a valid URL`);
  }

  return image;
};

export const validateRegistration = (body) => {
  if (!isPlainObject(body)) throw badRequest("Invalid request body");

  return {
    name: readString(body.name, "Name", { min: 2, max: 60 }),
    email: readEmail(body.email),
    password: validatePassword(body.password),
  };
};

export const validateLogin = (body) => {
  if (!isPlainObject(body)) throw badRequest("Invalid request body");

  const email = readEmail(body.email);

  if (typeof body.password !== "string" || !body.password.length) {
    throw badRequest("Password is required");
  }

  if (Buffer.byteLength(body.password, "utf8") > 72) {
    throw badRequest("Password must be 72 bytes or fewer");
  }

  return { email, password: body.password };
};

export const validateProfileUpdate = (body) => {
  if (!isPlainObject(body)) throw badRequest("Invalid request body");

  const update = {};

  if (Object.prototype.hasOwnProperty.call(body, "name")) {
    update.name = readString(body.name, "Name", { min: 2, max: 60 });
  }

  if (Object.prototype.hasOwnProperty.call(body, "email")) {
    update.email = readEmail(body.email);
  }

  if (Object.prototype.hasOwnProperty.call(body, "bio")) {
    if (typeof body.bio !== "string") {
      throw badRequest("Bio must be text");
    }
    update.bio = readString(body.bio, "Bio", {
      required: false,
      max: 300,
      multiline: true,
    });
  }

  if (Object.prototype.hasOwnProperty.call(body, "avatar")) {
    update.avatar = readImagePath(body.avatar, "Avatar");
  }

  if (
    Object.prototype.hasOwnProperty.call(body, "password") &&
    body.password !== "" &&
    body.password !== null &&
    body.password !== undefined
  ) {
    update.password = validatePassword(body.password);
  }

  if (!Object.keys(update).length) {
    throw badRequest("No valid profile fields were provided");
  }

  return update;
};

export const validateArticleInput = (body, { partial = false } = {}) => {
  if (!isPlainObject(body)) throw badRequest("Invalid request body");

  const article = {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  if (!partial || has("title")) {
    article.title = readString(body.title, "Title", { min: 3, max: 160 });
  }

  if (!partial || has("summary")) {
    article.summary = readString(body.summary, "Summary", {
      min: 10,
      max: 500,
    });
  }

  if (!partial || has("content")) {
    article.content = readString(body.content, "Content", {
      min: 20,
      max: 50000,
      multiline: true,
    });
  }

  if (has("image")) {
    article.image = readImagePath(body.image, "Cover image");
  }

  if (partial && !Object.keys(article).length) {
    throw badRequest("No valid article fields were provided");
  }

  return article;
};

export const validateContactMessage = (body) => {
  if (!isPlainObject(body)) throw badRequest("Invalid request body");

  return {
    name: readString(body.name, "Name", { min: 2, max: 80 }),
    email: readEmail(body.email),
    subject: readString(body.subject, "Subject", { min: 3, max: 120 }),
    message: readString(body.message, "Message", {
      min: 10,
      max: 3000,
      multiline: true,
    }),
  };
};

export const escapeRegExp = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const parsePagination = (
  query = {},
  { defaultLimit = 9, maxLimit = 50 } = {}
) => {
  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);

  const page =
    Number.isFinite(parsedPage) && parsedPage > 0
      ? Math.min(parsedPage, 10000)
      : 1;
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, maxLimit)
      : defaultLimit;

  return { page, limit, skip: (page - 1) * limit };
};

export const parseSearch = (value) => {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 80);
};
