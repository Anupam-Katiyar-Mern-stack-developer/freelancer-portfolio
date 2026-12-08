import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import publicRoutes from "./routes/public.routes.js";
import { razorpayWebhook } from "./controllers/webhook.controller.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { uploadsDirectory } from "./config/uploads.js";

const app = express();
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);
      return callback(null, false);
    },
    credentials: false,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(compression());
app.use(
  "/uploads",
  express.static(uploadsDirectory, {
    dotfiles: "deny",
    maxAge: "1y",
    immutable: true,
    index: false,
  }),
);

if (env.nodeEnv !== "test") {
  morgan.token("url", (req) =>
    req.originalUrl
      .replace(
        /(\/onboarding\/(?:requirements|testimonial)|\/payments|\/conversations)\/[a-f0-9]{64}/g,
        "$1/[private]",
      )
      .replace(/([?&](?:code|state)=)[^&]*/g, "$1[private]"),
  );
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 250,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.get("/api/health", (req, res) => {
  return res.json({
    ok: true,
    service: "anukode-studio-api",
    time: new Date().toISOString(),
  });
});

app.use("/api", apiLimiter);
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
// Razorpay signatures require the original body before JSON parsing.
app.post(
  "/api/webhooks/razorpay",
  express.raw({ type: "application/json", limit: "1mb" }),
  razorpayWebhook,
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
