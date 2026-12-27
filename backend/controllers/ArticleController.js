import asyncHandler from "express-async-handler";
import Article from "../models/Article.js";
import User, { DEFAULT_AVATAR } from "../models/userModel.js";
import createHttpError from "../utils/httpError.js";
import {
  escapeRegExp,
  parsePagination,
  parseSearch,
  validateArticleInput,
} from "../utils/validation.js";

const LIST_FIELDS = "title summary image author authorName timestamp";

const enrichArticles = async (articles) => {
  const authorIds = [
    ...new Set(
      articles
        .map((article) => article.author && String(article.author))
        .filter(Boolean)
    ),
  ];

  const authors = authorIds.length
    ? await User.find({ _id: { $in: authorIds } })
        .select("name avatar")
        .lean()
    : [];

  const authorsById = new Map(
    authors.map((author) => [String(author._id), author])
  );

  return articles.map((article) => {
    const author = authorsById.get(String(article.author));
    return {
      ...article,
      author: article.author ? String(article.author) : null,
      authorName: author?.name || article.authorName || "Unknown author",
      authorAvatar: author?.avatar || DEFAULT_AVATAR,
    };
  });
};

const findArticleOrThrow = async (id) => {
  const article = await Article.findById(id);
  if (!article) throw createHttpError(404, "Article not found");
  return article;
};

const assertOwner = (article, user) => {
  if (String(article.author) !== String(user._id)) {
    throw createHttpError(403, "You can only change your own articles");
  }
};

// @desc    Create an article owned by the signed-in user
// @route   POST /api/articles
// @access  Private
const createArticle = asyncHandler(async (req, res) => {
  const input = validateArticleInput(req.body);
  const article = await Article.create({
    ...input,
    image: input.image || "",
    author: req.user._id,
    authorName: req.user.name,
  });

  const [payload] = await enrichArticles([article.toObject()]);
  res.status(201).json(payload);
});

// @desc    List articles with pagination and search (content omitted)
// @route   GET /api/articles
// @access  Public
const getArticles = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const search = parseSearch(req.query.search);

  const filter = search
    ? {
        $or: [
          { title: { $regex: escapeRegExp(search), $options: "i" } },
          { summary: { $regex: escapeRegExp(search), $options: "i" } },
        ],
      }
    : {};

  const [articles, total] = await Promise.all([
    Article.find(filter)
      .select(LIST_FIELDS)
      .sort({ timestamp: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Article.countDocuments(filter),
  ]);

  // Let the browser revalidate with ETag on every request. A max-age here
  // caused lists to serve stale data for seconds after create/update/delete.
  res.set("Cache-Control", "no-cache");
  res.json({
    articles: await enrichArticles(articles),
    page,
    pages: Math.ceil(total / limit),
    total,
    limit,
  });
});

// @desc    Get real dashboard totals and the latest stories
// @route   GET /api/articles/stats/overview
// @access  Private
const getArticleStats = asyncHandler(async (req, res) => {
  const [totalArticles, totalAuthors, myArticles, recent] = await Promise.all([
    Article.countDocuments(),
    User.countDocuments(),
    Article.countDocuments({ author: req.user._id }),
    Article.find()
      .select("title author authorName timestamp")
      .sort({ timestamp: -1, _id: -1 })
      .limit(5)
      .lean(),
  ]);

  res.set("Cache-Control", "no-store");
  res.json({
    totalArticles,
    totalAuthors,
    myArticles,
    recentArticles: await enrichArticles(recent),
  });
});

// @desc    List one author's articles
// @route   GET /api/articles/author/:id
// @access  Public
const articleGetByAuthorId = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, {
    defaultLimit: 6,
  });
  const author = await User.findById(req.params.id).select("_id").lean();

  if (!author) {
    throw createHttpError(404, "Author not found");
  }

  const [articles, total] = await Promise.all([
    Article.find({ author: author._id })
      .select(LIST_FIELDS)
      .sort({ timestamp: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Article.countDocuments({ author: author._id }),
  ]);

  res.set("Cache-Control", "no-cache");
  res.json({
    articles: await enrichArticles(articles),
    page,
    pages: Math.ceil(total / limit),
    total,
    limit,
  });
});

// @desc    Get one full article
// @route   GET /api/articles/:id
// @access  Public
const articleGetById = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id).lean();

  if (!article) {
    throw createHttpError(404, "Article not found");
  }

  const [payload] = await enrichArticles([article]);
  res.set("Cache-Control", "no-cache");
  res.json(payload);
});

// @desc    Update an article owned by the signed-in user
// @route   PUT /api/articles/:id
// @access  Private
const updateArticle = asyncHandler(async (req, res) => {
  const input = validateArticleInput(req.body, { partial: true });
  const article = await findArticleOrThrow(req.params.id);
  assertOwner(article, req.user);

  Object.entries(input).forEach(([field, value]) => {
    article[field] = value;
  });

  const updated = await article.save();
  const [payload] = await enrichArticles([updated.toObject()]);
  res.json(payload);
});

// @desc    Delete an article owned by the signed-in user
// @route   DELETE /api/articles/:id
// @access  Private
const deleteArticle = asyncHandler(async (req, res) => {
  const article = await findArticleOrThrow(req.params.id);
  assertOwner(article, req.user);
  await article.deleteOne();
  res.json({ message: "Article removed", id: req.params.id });
});

export {
  createArticle,
  getArticles,
  getArticleStats,
  deleteArticle,
  updateArticle,
  articleGetById,
  articleGetByAuthorId,
};
