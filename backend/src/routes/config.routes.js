import { Router } from "express";
import { getConfig } from "../controllers/config.controller.js";

export const configRouter = Router();

configRouter.get("/", getConfig);

