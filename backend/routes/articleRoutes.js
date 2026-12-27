import express from "express";
import {
  createArticle,
  getArticles,
  getArticleStats,
  deleteArticle,
  updateArticle,
  articleGetById,
  articleGetByAuthorId,
} from "../controllers/ArticleController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(getArticles).post(protect, createArticle);

router.get("/stats/overview", protect, getArticleStats);
router.get("/author/:id", articleGetByAuthorId);

router
  .route("/:id")
  .get(articleGetById)
  .put(protect, updateArticle)
  .delete(protect, deleteArticle);

// Backwards-compatible aliases for older clients.
router.put("/:id/update", protect, updateArticle);
router.delete("/:id/delete", protect, deleteArticle);

export default router;
