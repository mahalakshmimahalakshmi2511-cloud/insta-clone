import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { getUserActivity } from "../controllers/activity.controller.js";

const router = express.Router();

router.route("/").get(isAuthenticated, getUserActivity);

export default router;
