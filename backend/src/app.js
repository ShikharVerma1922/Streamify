import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";

// import routes
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.route.js";

function initApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(cookieParser());

  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/user", userRoutes);

  app.get("/", (req, res) => {
    res.send("Hello world");
  });

  app.use(errorHandler);

  return app;
}

export { initApp };
