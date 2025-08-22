import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

export const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGO_URI}/${DB_NAME}`
    );
    console.log(
      `MongoDB connection successfull ${connectionInstance.connection.host}`
    );
  } catch (error) {
    console.log("Error connecting to MongoDB:\n ", error);
    process.exit(1);
  }
};
