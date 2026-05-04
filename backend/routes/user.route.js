import express from "express";
import { 
  login, 
  register, 
  logout, 
  getProfile, 
  editProfile, 
  getSuggestedUsers, 
  followOrUnfollow,
  searchUsers,
  refreshToken
} from "../controllers/user.controller.js";

import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.route('/register').post(register);
router.route('/login').post(login);
router.route('/logout').get(logout);
router.route('/refresh-token').post(refreshToken);
router.route('/profile/:id').get(isAuthenticated, getProfile);
router.route('/profile/edit').post(isAuthenticated, upload.single('profilePicture'), editProfile);
router.route('/suggested').get(isAuthenticated, getSuggestedUsers);
router.route('/followorunfollow/:id').post(isAuthenticated, followOrUnfollow);
router.route('/search').get(isAuthenticated, searchUsers);

export default router;