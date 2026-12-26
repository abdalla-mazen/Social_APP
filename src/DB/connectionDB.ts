// import mongoose from "mongoose";
// // import { connectRedis } from "./redis.connection.js";

// export default async function connectionDB() {
//   try {
//     await mongoose.connect("mongodb://127.0.0.1:27017/sarahaApp", {
//       serverSelectionTimeoutMS: 5000,
//     });
//     console.log("DB Connected Successful");
//       // await connectRedis();
//   } catch (error) {
//     console.log("DB Connected Failed");
//   }
// }


import express from "express";
import mongoose from "mongoose";
import { DB_URI } from "../config.service";

export const bootstrapDB = async (app: express.Application, port: number) => {
  try {
    await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("DB connected 🌸");

    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch (error) {
    console.error("Failed to connect to DB ❌", error);
    process.exit(1); 
  }
};