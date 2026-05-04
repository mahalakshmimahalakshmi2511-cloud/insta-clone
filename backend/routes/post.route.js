import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../middlewares/multer.js";

import {
  addNewPost,
  addComment,
  bookmarkPost,
  deletePost,
  dislikePost,
  getAllPost,
  getCommentsOfPost,
  getUserPost,
  likePost,
  getReels,
  getBookmarkedPosts,
  replyToComment,
  getCommentReplies,
  sharePost
} from "../controllers/post.controller.js";

const router = express.Router();


router.route("/addpost").post(
  isAuthenticated,
  upload.single("image"),
  addNewPost
);


router.route("/all").get(isAuthenticated, getAllPost);

router.route("/reels").get(isAuthenticated, getReels);


router.route("/userpost/all").get(isAuthenticated, getUserPost);

router.route("/bookmarks").get(isAuthenticated, getBookmarkedPosts);


router.route("/:id/like").get(isAuthenticated, likePost);
router.route("/:id/dislike").get(isAuthenticated, dislikePost);


router.route("/:id/comment").post(isAuthenticated, addComment);

router.route("/:id/comment/all").get(isAuthenticated, getCommentsOfPost);

router.route("/comment/:commentId/reply").post(isAuthenticated, replyToComment);

router.route("/comment/:commentId/replies").get(isAuthenticated, getCommentReplies);

router.route("/:id/share").post(isAuthenticated, sharePost);

router.route("/delete/:id").delete(isAuthenticated, deletePost);

router.route("/:id/bookmark").post(isAuthenticated, bookmarkPost);

export default router;