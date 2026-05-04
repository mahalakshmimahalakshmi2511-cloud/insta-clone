import { Story } from '../models/story.model.js';
import { StoryComment } from '../models/storyComment.model.js';
import { StoryHighlight } from '../models/storyHighlight.model.js';
import { User } from '../models/user.model.js';
import cloudinary from '../utils/cloudinary.js';
import sharp from 'sharp';

export const addStory = async (req, res) => {
    try {
        const file = req.file;
        const authorId = req.id;

        if (!file) {
            return res.status(400).json({
                message: "Image or Video required for story",
                success: false
            });
        }

        let fileUri;
        const isVideo = file.mimetype.startsWith("video");

        if (isVideo) {
            const b64 = Buffer.from(file.buffer).toString('base64');
            fileUri = `data:${file.mimetype};base64,${b64}`;
        } else {
            const optimizedImageBuffer = await sharp(file.buffer)
                .resize({ width: 1080, height: 1920, fit: "inside" })
                .toFormat("jpeg", { quality: 80 })
                .toBuffer();
            fileUri = `data:image/jpeg;base64,${optimizedImageBuffer.toString('base64')}`;
        }

        const cloudResponse = await cloudinary.uploader.upload(fileUri, {
            resource_type: "auto"
        });

        const story = await Story.create({
            author: authorId,
            image: cloudResponse.secure_url
        });

        await story.populate('author', 'username profilePicture');

        return res.status(201).json({
            message: "Story uploaded successfully",
            success: true,
            story
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error creating story" });
    }
};

export const getAllStories = async (req, res) => {
    try {
        const loggedInUserId = req.id;
        
        // Fetch the user to get their following list
        const user = await User.findById(loggedInUserId);
        
        // Add own ID to fetch own stories too
        const followingIds = [...user.following, loggedInUserId];

        // Find stories of authors in followingIds
        const stories = await Story.find({ author: { $in: followingIds } })
            .populate('author', 'username profilePicture')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            stories,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error fetching stories" });
    }
};

export const likeStory = async (req, res) => {
    try {
        const userId = req.id;
        const storyId = req.params.id;

        const story = await Story.findById(storyId);
        if (!story) {
            return res.status(404).json({ message: "Story not found", success: false });
        }

        const isLiked = story.likes.includes(userId);
        if (isLiked) {
            await Story.findByIdAndUpdate(storyId, { $pull: { likes: userId } });
            return res.status(200).json({ message: "Story unliked", success: true });
        } else {
            await Story.findByIdAndUpdate(storyId, { $push: { likes: userId } });
            return res.status(200).json({ message: "Story liked", success: true });
        }
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const addStoryComment = async (req, res) => {
    try {
        const userId = req.id;
        const storyId = req.params.id;
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ message: "Comment text required", success: false });
        }

        const story = await Story.findById(storyId);
        if (!story) {
            return res.status(404).json({ message: "Story not found", success: false });
        }

        const comment = await StoryComment.create({
            story: storyId,
            author: userId,
            text
        });

        await comment.populate('author', 'username profilePicture');
        await Story.findByIdAndUpdate(storyId, { $push: { comments: comment._id } });

        return res.status(201).json({
            message: "Comment added",
            comment,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const replyToStoryComment = async (req, res) => {
    try {
        const userId = req.id;
        const { commentId } = req.params;
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ message: "Reply text required", success: false });
        }

        const parentComment = await StoryComment.findById(commentId);
        if (!parentComment) {
            return res.status(404).json({ message: "Comment not found", success: false });
        }

        const reply = await StoryComment.create({
            story: parentComment.story,
            author: userId,
            text,
            parentComment: commentId
        });

        await reply.populate('author', 'username profilePicture');
        await StoryComment.findByIdAndUpdate(commentId, { $push: { replies: reply._id } });

        return res.status(201).json({
            message: "Reply added",
            reply,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const deleteStory = async (req, res) => {
    try {
        const userId = req.id;
        const storyId = req.params.id;

        const story = await Story.findById(storyId);
        if (!story) {
            return res.status(404).json({ message: "Story not found", success: false });
        }

        if (story.author.toString() !== userId) {
            return res.status(403).json({ message: "Not authorized to delete this story", success: false });
        }

        // Delete all comments associated with the story
        await StoryComment.deleteMany({ story: storyId });
        await Story.findByIdAndDelete(storyId);

        return res.status(200).json({ message: "Story deleted", success: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export const createHighlight = async (req, res) => {
    try {
        const userId = req.id;
        const { title, storyIds } = req.body;

        if (!title || !storyIds || storyIds.length === 0) {
            return res.status(400).json({ message: "Title and story IDs are required", success: false });
        }

        // Verify all stories belong to the user
        const stories = await Story.find({ _id: { $in: storyIds }, author: userId });
        if (stories.length !== storyIds.length) {
            return res.status(403).json({ message: "Some stories not found or not owned by user", success: false });
        }

        // Use first story image as cover
        const coverImage = stories[0].image;

        const highlight = await StoryHighlight.create({
            user: userId,
            title,
            coverImage,
            stories: storyIds
        });

        return res.status(201).json({
            message: "Highlight created successfully",
            success: true,
            highlight
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error creating highlight" });
    }
};

export const getUserHighlights = async (req, res) => {
    try {
        const userId = req.params.userId;

        const highlights = await StoryHighlight.find({ user: userId })
            .populate('stories')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            highlights,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error fetching highlights" });
    }
};

export const deleteHighlight = async (req, res) => {
    try {
        const userId = req.id;
        const highlightId = req.params.id;

        const highlight = await StoryHighlight.findById(highlightId);
        if (!highlight) {
            return res.status(404).json({ message: "Highlight not found", success: false });
        }

        if (highlight.user.toString() !== userId) {
            return res.status(403).json({ message: "Not authorized to delete this highlight", success: false });
        }

        await StoryHighlight.findByIdAndDelete(highlightId);

        return res.status(200).json({
            message: "Highlight deleted successfully",
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Server error deleting highlight" });
    }
};
