import mongoose from "mongoose";

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    minlength: [3, "Title must be at least 3 characters"],
    maxlength: [160, "Title must be 160 characters or fewer"],
  },
  summary: {
    type: String,
    required: [true, "Summary is required"],
    trim: true,
    minlength: [10, "Summary must be at least 10 characters"],
    maxlength: [500, "Summary must be 500 characters or fewer"],
  },
  content: {
    type: String,
    required: [true, "Content is required"],
    trim: true,
    minlength: [20, "Content must be at least 20 characters"],
    maxlength: [50000, "Content must be 50,000 characters or fewer"],
  },
  image: {
    type: String,
    default: "",
    maxlength: [500, "Image URL must be 500 characters or fewer"],
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  authorName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

articleSchema.index({ timestamp: -1 });
articleSchema.index({ author: 1, timestamp: -1 });

const Article = mongoose.model("Article", articleSchema);

export default Article;
