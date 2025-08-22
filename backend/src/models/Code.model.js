import mongoose, { Schema } from "mongoose";

const codeSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    code: {
      type: String,
      required: true,
      default: "ABCDEFGH",
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
      index: { expires: 0 }, // TTL index: doc auto-deletes at this timestamp
    },
  },
  { timestamps: true }
);

export const Code = mongoose.model("Code", codeSchema);
