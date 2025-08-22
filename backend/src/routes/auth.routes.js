import express from "express";
import {
  loginUser,
  logoutUser,
  resendVerificationEmail,
  signinUser,
  verifyEmail,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/signin", signinUser);
router.post("/login", loginUser);
router.post("/logout", verifyJWT, logoutUser);
router.get("/verify-email/:userId/:secretCode", verifyEmail);
router.post("/resend-verification", resendVerificationEmail);

export default router;
