import mongoose from "mongoose";
import { validateEnv } from "./config/env.js";
import connectDB from "./config/db.js";
import users from "./data/users.js";
import articles from "./data/articles.js";
import User from "./models/userModel.js";
import Article from "./models/Article.js";
import ContactMessage from "./models/ContactMessage.js";
import { validatePassword } from "./utils/validation.js";

const args = new Set(process.argv.slice(2));
const destroyRequested = args.has("-d") || args.has("--destroy");

const importData = async () => {
  if (!process.env.SEED_PASSWORD) {
    throw new Error(
      "SEED_PASSWORD is required. Set a strong password (at least 8 characters, with a letter and a number) before importing demo data."
    );
  }

  const seedPassword = validatePassword(process.env.SEED_PASSWORD);
  const usersByEmail = new Map();
  let createdUsers = 0;
  let createdArticles = 0;

  for (const demoUser of users) {
    let user = await User.findOne({ email: demoUser.email }).select("+password");

    if (!user) {
      user = await User.create({ ...demoUser, password: seedPassword });
      createdUsers += 1;
    } else {
      user.name = demoUser.name;
      user.bio = demoUser.bio;
      user.avatar = demoUser.avatar;
      user.password = seedPassword;
      await user.save();
    }

    usersByEmail.set(demoUser.email, user);
  }

  for (const demoArticle of articles) {
    const author = usersByEmail.get(demoArticle.authorEmail);
    const { authorEmail: _authorEmail, ...articleData } = demoArticle;
    const exists = await Article.exists({
      title: articleData.title,
      author: author._id,
    });

    if (!exists) {
      await Article.create({
        ...articleData,
        author: author._id,
        authorName: author.name,
      });
      createdArticles += 1;
    }
  }

  console.log(
    `Seed complete: ${createdUsers} users and ${createdArticles} articles created. Existing demo users were updated.`
  );
};

const destroyData = async () => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to destroy data while NODE_ENV=production");
  }

  await Promise.all([
    Article.deleteMany({}),
    User.deleteMany({}),
    ContactMessage.deleteMany({}),
  ]);
  console.log("Articles, users, and contact messages removed.");
};

const run = async () => {
  try {
    validateEnv();
    await connectDB();
    if (destroyRequested) {
      await destroyData();
    } else {
      await importData();
    }
  } catch (error) {
    console.error(`Seeder failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
