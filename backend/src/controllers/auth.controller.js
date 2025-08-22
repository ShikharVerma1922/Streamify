import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/User.model.js";
import { cookie_options } from "../constants.js";
import { Code } from "../models/Code.model.js";
import mongoose from "mongoose";
import { sendEmail } from "../utils/sendEmail.js";
import { generateSecretCode } from "../utils/secretCodeGenerator.js";
import {
  getVerificationEmailHTML,
  verificationEmailSubject,
} from "../utils/templates/verificationEmailTemplate.js";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.log("error: \n", error);
    throw new ApiError(
      500,
      "Something went wrong while generating access and refresh token"
    );
  }
};

const signinUser = asyncHandler(async (req, res) => {
  // take the data from the frontend
  const { fullName, username, email, password } = req.body;

  // verify if all the data is present
  if (
    [fullName, username, email, password].some(
      (field) => !field || field.trim() === ""
    )
  )
    throw new ApiError(400, "All the fields are required");

  // check if the username or email does not exists in the DB
  const existingUsername = await User.findOne({ username });
  if (existingUsername) throw new ApiError(409, "Username already taken");

  const existingEmail = await User.findOne({ email });
  if (existingEmail) throw new ApiError(409, "Emial already registered");

  // save the data in the database
  const user = await User.create({
    fullName,
    username,
    email,
    password,
  });

  // check if the user is created or not
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  if (!createdUser)
    throw new ApiError(500, "Something went wrong while registering the user");

  /// generate a secret code
  const secretCode = generateSecretCode();

  // mail content to be sent
  const mailContent = getVerificationEmailHTML(
    user.fullName,
    user._id,
    secretCode
  );

  // send the email
  await sendEmail(user.email, verificationEmailSubject, mailContent);

  // create the code document with the secret code
  await Code.create({
    user: createdUser._id,
    code: secretCode,
  });

  // send the response
  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User registered successflly"));
});

const loginUser = asyncHandler(async (req, res) => {
  // get the data from the frontend
  const { username, email, password } = req.body;

  // verify if all the data is present
  if (password && (!username.trim() || !email))
    throw new ApiError(400, "All the fields are required");

  // check if the username or email present in the DB
  const user = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (!user) throw new ApiError(404, "Username or email does not exists");

  // check if the email is verified
  const isEmailVerified = user.emailVerified;
  if (!isEmailVerified) throw new ApiError(403, "Email is not verified");

  // check if the password is correct
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) throw new ApiError(401, "Invalid user credentials");

  // generate accessToken and refreshToken
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  // send the cookies with the response
  return res
    .status(200)
    .cookie("accessToken", accessToken, cookie_options)
    .cookie("refreshToken", refreshToken, cookie_options)
    .json(new ApiResponse(200, loggedInUser, "User logged in successfully"));
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: undefined,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .clearCookie("accessToken", cookie_options)
    .clearCookie("refreshToken", cookie_options)
    .json(new ApiResponse(200, null, "User logged out successfully"));
});

const verifyEmail = asyncHandler(async (req, res) => {
  // get the data
  const { userId, secretCode } = req.params;

  // check if the userId exists
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User does not exists");

  // check if the secret code is correct
  const code = await Code.findOne({
    user: userId,
    code: secretCode,
  });
  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL}/verified?success=false`);
  }

  // update the user document with updated email verification status
  user.emailVerified = true;
  await user.save();

  // remove the document from the codes collection
  await Code.findByIdAndDelete(code._id);

  // send the response
  return res.redirect(`${process.env.FRONTEND_URL}/verified?success=true`);
});

const resendVerificationEmail = asyncHandler(async (req, res) => {
  // get the email from frontend
  const { email } = req.body;

  // check if the email exists
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found");

  // check if the user's email is already verified
  if (user.emailVerified) throw new ApiError(400, "Email already verified");

  // generate a secret code
  const secretCode = generateSecretCode();

  // mail content to be sent
  const mailContent = getVerificationEmailHTML(
    user.fullName,
    user._id,
    secretCode
  );

  // send the email
  await sendEmail(user.email, verificationEmailSubject, mailContent);

  // Save code with TTL (or update existing)
  await Code.findOneAndUpdate(
    { user: user._id },
    {
      code: secretCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
    { upsert: true, new: true }
  );

  // return the response
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Verification link sent again"));
});

export {
  signinUser,
  loginUser,
  logoutUser,
  verifyEmail,
  resendVerificationEmail,
};
