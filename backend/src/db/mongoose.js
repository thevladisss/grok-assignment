import mongoose from "mongoose";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

export async function connectMongo() {
  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME,
  });
  logger.info("MongoDB connected");
}

export function getMongoStatus() {
  const state = mongoose.connection.readyState;
  const labels = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return {
    state: labels[state] ?? "unknown",
    name: mongoose.connection.name || env.MONGODB_DB_NAME,
  };
}

