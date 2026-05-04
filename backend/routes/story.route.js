import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../middlewares/multer.js";
import {
    addStory,
    getAllStories,
    likeStory,
    addStoryComment,
    replyToStoryComment,
    deleteStory,
    createHighlight,
    getUserHighlights,
    deleteHighlight
} from "../controllers/story.controller.js";

const router = express.Router();

router.route("/add").post(isAuthenticated, upload.single("image"), addStory);
router.route("/all").get(isAuthenticated, getAllStories);
router.route("/:id/like").get(isAuthenticated, likeStory);
router.route("/:id/comment").post(isAuthenticated, addStoryComment);
router.route("/comment/:commentId/reply").post(isAuthenticated, replyToStoryComment);
router.route("/:id/delete").delete(isAuthenticated, deleteStory);

// Highlight routes
router.route("/highlight/create").post(isAuthenticated, createHighlight);
router.route("/highlight/user/:userId").get(isAuthenticated, getUserHighlights);
router.route("/highlight/:id/delete").delete(isAuthenticated, deleteHighlight);

export default router;
