import express from "express";
import {
  changePassword,
  updateUserInfo,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.patch("/change-password", verifyJWT, changePassword);
router.patch("/info", verifyJWT, updateUserInfo);

export default router;
