import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import jwt from "jsonwebtoken";

export const verifyJWT = asyncHandler(async (req, _, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) throw new ApiError(401, "Unauthorized request");

  const decodedToken = jwt.verify(token, process.env.ACCESSTOKEN_SECRET_KEY);

  const user = await User.findById(decodedToken._id).select(
    "-password -refreshToken"
  );

  if (!user) throw new ApiError(401, "Invalid access token");

  req.user = user;
  next();
});
