import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";

const changePassword = asyncHandler(async (req, res) => {
  // get the current password, new password
  const { currentPassword, newPassword } = req.body;

  // check if the new password in not the same
  if (currentPassword === newPassword)
    throw new ApiError(401, "New password cannot be the current password");

  // check if the original password is correct
  const user = await User.findById(req.user._id);
  const isCurrentPasswordCorrect = await user.isPasswordCorrect(
    currentPassword
  );
  if (!isCurrentPasswordCorrect)
    throw new ApiError(401, "Invalid current password");

  // update the new password in the database
  user.password = newPassword;
  await user.save();

  // return the response
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password updated successfully"));
});

const updateUserInfo = asyncHandler(async (req, res) => {
  // get fullName, dob, gender etc.
  const { fullName, dob, gender } = req.body;
  console.log(dob);
  const userId = req.user._id;

  // check for undefined data
  if (!fullName && !dob && !gender)
    throw new ApiError(400, "Prvoide atleast one field to update");

  // get the user doc
  const user = await User.findById(userId);

  // check if user exists
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // update the database
  if (fullName && fullName.trim() !== "") user.fullName = fullName;

  if (dob && dob.trim() !== "") user.dob = dob;

  if (gender && gender.trim() !== "") user.gender = gender;

  // save the doc
  await user.save();

  // return the response
  return res
    .status(200)
    .json(new ApiResponse(200, user, "User info updated successflly"));
});

export { changePassword, updateUserInfo };
