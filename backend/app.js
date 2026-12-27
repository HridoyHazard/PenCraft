import path from "node:path";
import fs from "node:fs";
import express from "express";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import { FRONTEND_DIST, UPLOADS_DIR, isProduction } from "./config/env.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import userRoutes from "./routes/userRoutes.js";
import articleRoutes from "./routes/articleRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();
const production = isProduction();

if (production) {
  // Required for correct client IPs and secure cookies behind a reverse proxy.
  app.set("trust proxy", 1);
}
app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        fontSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: production ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: false, limit: "256kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ status: "ok", service: "pencraft-api" });
});

// Uploaded files are public images, but responses are sandboxed and never sniffed.
app.use(
  "/api/uploads",
  express.static(UPLOADS_DIR, {
    index: false,
    dotfiles: "deny",
    fallthrough: true,
    immutable: true,
    maxAge: "7d",
    setHeaders(res) {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
      res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    },
  })
);

app.use("/api", apiLimiter);
app.use("/api/users", userRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api", notFound);

const frontendIndex = path.join(FRONTEND_DIST, "index.html");
const hasProductionBuild = production && fs.existsSync(frontendIndex);

if (hasProductionBuild) {
  app.use(
    express.static(FRONTEND_DIST, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else {
          res.setHeader("Cache-Control", "public, max-age=3600");
        }
      },
    })
  );

  app.get("*", (_req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(frontendIndex);
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      name: "PenCraft API",
      status: "ok",
      documentation: "/api/health",
    });
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
