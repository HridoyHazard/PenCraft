import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const configDir = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(configDir, "../..");
export const UPLOADS_DIR = path.join(ROOT_DIR, "uploads");
export const FRONTEND_DIST = path.join(ROOT_DIR, "frontend", "dist");

// Load the project-level environment file regardless of the current working directory.
dotenv.config({ path: path.join(ROOT_DIR, ".env") });

export const isProduction = () => process.env.NODE_ENV === "production";

export function validateEnv() {
  const problems = [];

  if (!process.env.MONGO_URI) problems.push("MONGO_URI");
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    problems.push("JWT_SECRET (minimum 32 characters)");
  }

  if (problems.length) {
    throw new Error(
      `Missing or invalid environment configuration: ${problems.join(", ")}`
    );
  }
}
