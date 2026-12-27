import path from "node:path";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import express from "express";
import multer from "multer";
import { protect } from "../middleware/authMiddleware.js";
import { UPLOADS_DIR } from "../config/env.js";
import createHttpError from "../utils/httpError.js";
import {
  detectImageType,
  normalizeImageExtension,
} from "../utils/imageType.js";

const router = express.Router();
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MIME_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

fs.mkdir(UPLOADS_DIR, { recursive: true }).catch((error) => {
  console.error("Unable to create uploads directory", error);
});

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename(_req, file, cb) {
    const extension = MIME_EXTENSIONS[file.mimetype] || "jpg";
    cb(null, `image-${Date.now()}-${randomUUID()}.${extension}`);
  },
});

function fileFilter(_req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();

  if (
    ALLOWED_MIME_TYPES.has(file.mimetype) &&
    ALLOWED_EXTENSIONS.has(extension)
  ) {
    cb(null, true);
  } else {
    cb(createHttpError(400, "Only JPG, PNG, and WebP images are allowed"));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 5 },
});
const uploadSingleImage = upload.single("image");

router.post("/", protect, (req, res, next) => {
  uploadSingleImage(req, res, async (uploadError) => {
    if (uploadError) {
      if (uploadError.name === "MulterError") {
        const message =
          uploadError.code === "LIMIT_FILE_SIZE"
            ? "Image must be 5 MB or smaller"
            : "Image upload failed";
        return next(createHttpError(400, message));
      }
      return next(uploadError);
    }

    if (!req.file) {
      return next(createHttpError(400, "Please choose an image to upload"));
    }

    try {
      const header = Buffer.alloc(12);
      const handle = await fs.open(req.file.path, "r");
      try {
        await handle.read(header, 0, header.length, 0);
      } finally {
        await handle.close();
      }

      const actualType = detectImageType(header);
      const expectedType = normalizeImageExtension(
        path.extname(req.file.filename)
      );

      if (!actualType || actualType !== expectedType) {
        await fs.unlink(req.file.path).catch(() => {});
        return next(
          createHttpError(400, "The uploaded file is not a valid image")
        );
      }

      return res.status(201).json({
        message: "Image uploaded successfully",
        image: `/api/uploads/${req.file.filename}`,
      });
    } catch (error) {
      await fs.unlink(req.file.path).catch(() => {});
      return next(error);
    }
  });
});

export default router;
