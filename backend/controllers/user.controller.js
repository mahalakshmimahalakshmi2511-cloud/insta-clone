import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";

export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Something is missing, please check!",
                success: false
            });
        }

        
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({
                message: "Email already exists",
                success: false
            });
        }

        
        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return res.status(400).json({
                message: "Username already exists",
                success: false
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword  
        });

        return res.status(201).json({
            message: "Account created successfully",
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message,
            success: false
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;


        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "User not found",
                success: false,
            });
        }


        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
                success: false,
            });
        }

        // Generate access token (15 minutes)
        const accessToken = jwt.sign(
            { userId: user._id },
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "15m" }
        );

        // Generate refresh token (7 days)
        const refreshToken = jwt.sign(
            { userId: user._id },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        // Store refresh token in httpOnly cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,        // 🔥 localhost ku MUST false
            sameSite: "lax",      // 🔥 VERY IMPORTANT
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        const userPayload = user.toObject();
        delete userPayload.password;

        return res.status(200).json({
            message: "Login successful",
            success: true,
            user: userPayload,
            accessToken,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Server error",
            success: false
        });
    }
};

export const logout = async (req, res) => {
    try {
        return res.cookie("refreshToken", "", { maxAge: 0 }).json({
            message: "Logged out successfully",
            success: true,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};


import mongoose from "mongoose";

export const getProfile = async (req, res) => {
    try {
        const userId = req.params.id;

        
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID",
                success: false
            });
        }

        let user = await User.findById(userId)
            .select("-password")
            .populate("followers", "username profilePicture")
            .populate("following", "username profilePicture")
            .populate({
                path: "posts",
                populate: {
                    path: "author",
                    select: "username profilePicture"
                }
            })
            .populate({
                path: "bookmarks",
                populate: {
                    path: "author",
                    select: "username profilePicture"
                }
            });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        return res.status(200).json({
            user,
            success: true,
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

// ✅ EDIT PROFILE
export const editProfile = async (req, res) => {
    try {
        const userId = req.id;
        const { bio, gender } = req.body;
        const profilePicture = req.file;

        let cloudResponse;

        if (profilePicture) {
            const fileUri = getDataUri(profilePicture);
            cloudResponse = await cloudinary.uploader.upload(fileUri.content);
        }

        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({
                message: "User not found.",
                success: false,
            });
        }

        if (bio) user.bio = bio;
        if (gender) user.gender = gender;
        if (profilePicture) user.profilePicture = cloudResponse.secure_url;

        await user.save();

        return res.status(200).json({
            message: "Profile updated.",
            success: true,
            user,
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};


export const getSuggestedUsers = async (req, res) => {
    try {

        console.log("req.id:", req.id); // 🔥 ADD THIS LINE

        const users = await User.find({
            _id: { $ne: req.id }
        }).select("-password -email -__v");

        return res.status(200).json({
            users,
            success: true
        });

    } catch (error) {
        console.log(error);
    }
};

export const followOrUnfollow = async (req, res) => {
    try {
        const loggedInUserId = req.id;
        const targetUserId = req.params.id;

        if (loggedInUserId === targetUserId) {
            return res.status(400).json({
                message: "You cannot follow/unfollow yourself",
                success: false,
            });
        }

        const user = await User.findById(loggedInUserId);
        const targetUser = await User.findById(targetUserId);

        if (!user || !targetUser) {
            return res.status(400).json({
                message: "User not found",
                success: false,
            });
        }

        const isFollowing = user.following.some(id => id.toString() === targetUserId.toString());

        if (isFollowing) {
            
            await Promise.all([
                User.updateOne(
                    { _id: loggedInUserId },
                    { $pull: { following: targetUserId } }
                ),
                User.updateOne(
                    { _id: targetUserId },
                    { $pull: { followers: loggedInUserId } }
                ),
            ]);

            return res.status(200).json({
                message: "Unfollowed successfully",
                success: true,
            });

        } else {
            
            await Promise.all([
                User.updateOne(
                    { _id: loggedInUserId },
                    { $push: { following: targetUserId } }
                ),
                User.updateOne(
                    { _id: targetUserId },
                    { $push: { followers: loggedInUserId } }
                ),
            ]);

            return res.status(200).json({
                message: "Followed successfully",
                success: true,
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        const loggedInUserId = req.id;

        if (!query || query.trim().length < 1) {
            return res.status(200).json({
                users: [],
                success: true
            });
        }

        const users = await User.find({
            $and: [
                { _id: { $ne: loggedInUserId } },
                {
                    $or: [
                        { username: { $regex: query, $options: 'i' } },
                        { email: { $regex: query, $options: 'i' } }
                    ]
                }
            ]
        }).select('username profilePicture').limit(10);

        return res.status(200).json({
            users,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.cookies;

        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token not found",
                success: false
            });
        }

        // Verify refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        // Generate new access token
        const newAccessToken = jwt.sign(
            { userId: decoded.userId },
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "15m" }
        );

        return res.status(200).json({
            message: "Token refreshed successfully",
            success: true,
            accessToken: newAccessToken
        });

    } catch (error) {
        console.log("Refresh token error:", error);
        return res.status(401).json({
            message: "Invalid refresh token",
            success: false
        });
    }
};