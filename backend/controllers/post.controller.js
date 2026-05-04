import sharp from 'sharp';
import { Post } from '../models/post.model.js';
import { User } from '../models/user.model.js';
import { Comment } from '../models/comment.model.js';
import cloudinary from '../utils/cloudinary.js';
import { Readable } from 'stream';
import { logActivity } from './activity.controller.js';

export const addNewPost = async (req, res) => {
  try {
    const { caption, isReel } = req.body;
    const file = req.file || (Array.isArray(req.files) ? req.files[0] : null);
    const authorId = req.id;

    if (!file) {
      return res.status(400).json({
        message: "Media file required",
        success: false,
      });
    }

    let cloudResponse;
    const isVideo = file.mimetype.startsWith("video");
    const isAudio = file.mimetype.startsWith("audio");
    const isImage = file.mimetype.startsWith("image");

    if (isVideo || isAudio) {
      // For video/audio, upload as auto-detected media from the buffer
      cloudResponse = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { resource_type: "auto" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        Readable.from(file.buffer).pipe(uploadStream);
      });
    } else if (isImage) {
      // For images, optimize then upload with auto-detection.
      const optimizedImageBuffer = await sharp(file.buffer)
        .resize({ width: 800, height: 800, fit: "inside" })
        .toFormat("jpeg", { quality: 80 })
        .toBuffer();

      const fileUri = `data:image/jpeg;base64,${optimizedImageBuffer.toString(
        "base64"
      )}`;

      cloudResponse = await cloudinary.uploader.upload(fileUri, {
        resource_type: "auto",
      });
    } else {
      return res.status(400).json({
        message: "Unsupported media type. Please upload an image or video.",
        success: false,
      });
    }

    const mediaUrl = cloudResponse?.secure_url || cloudResponse?.url;
    const mediaType = isVideo ? "video" : isAudio ? "audio" : "image";

    const post = await Post.create({
      caption,
      image: mediaUrl,
      mediaType,
      author: req.id,
      isReel: isReel === "true" || isReel === true,
    });

    
    const user = await User.findById(authorId);

    if (user) {
      user.posts.push(post._id);
      await user.save();
    }


    await post.populate({
      path: "author",
      select: "username profilePicture",
    });

     return res.status(200).json({
      message: "Post created successfully",
      success: true,
      post,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error creating post",
      success: false,
    });
  }
};

export const getAllPost = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate({
                path: 'author',
                select: 'username profilePicture'
            })
            .populate({
                path: 'comments',
                options: { sort: { createdAt: -1 } },
                populate: [
                    {
                        path: 'author',
                        select: 'username profilePicture'
                    },
                    {
                        path: 'replies',
                        populate: {
                            path: 'author',
                            select: 'username profilePicture'
                        }
                    }
                ]
            });

        return res.status(200).json({
            posts,
            success: true
        });

    } catch (error) {
        console.log(error);
    }
};

export const getReels = async (req, res) => {
    try {
        const reels = await Post.find({ isReel: true })
            .sort({ createdAt: -1 })
            .populate({
                path: 'author',
                select: 'username profilePicture'
            })
            .populate({
                path: 'comments',
                options: { sort: { createdAt: -1 } },
                populate: {
                    path: 'author',
                    select: 'username profilePicture'
                }
            });

        return res.status(200).json({
            reels,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Server error fetching reels"
        });
    }
};


export const getUserPost = async (req, res) => {
    try {
        const authorId = req.id;

        const posts = await Post.find({ author: authorId })
            .sort({ createdAt: -1 })
            .populate({
                path: 'author',
                select: 'username profilePicture'
            })
            .populate({
                path: 'comments',
                options: { sort: { createdAt: -1 } },
                populate: {
                    path: 'author',
                    select: 'username profilePicture'
                }
            });

        return res.status(200).json({
            posts,
            success: true
        });

    } catch (error) {
        console.log(error);
    }
};

export const likePost = async (req, res) => {
    try {
        const likeUserId = req.id;
        const postId = req.params.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found',
                success: false
            });
        }

        // like logic started
        await post.updateOne({
            $addToSet: { likes: likeUserId }
        });

        await post.save();

        // Log activity
        if (post.author.toString() !== likeUserId) {
            await logActivity('like', likeUserId, post.author, postId);
        }

        return res.status(200).json({
            message: 'Post liked',
            success: true
        });

    } catch (error) {
        console.log(error);
    }
};

export const dislikePost = async (req, res) => {
    try {
        const likeUserId = req.id;
        const postId = req.params.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found',
                success: false
            });
        }

    
        await post.updateOne({
            $pull: { likes: likeUserId }
        });

        await post.save();



        return res.status(200).json({
            message: 'Post disliked',
            success: true
        });

    } catch (error) {
        console.log(error);
    }
};

export const addComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const commentUserId = req.id;

    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        message: "text is required",
        success: false,
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    const comment = await Comment.create({
      text,
      author: commentUserId,
      post: postId,
    });

    await comment.populate({
      path: "author",
      select: "username profilePicture",
    });

    post.comments.push(comment._id);
    await post.save();

    // Log activity
    if (post.author.toString() !== commentUserId) {
        await logActivity('comment', commentUserId, post.author, postId, comment._id);
    }

    return res.status(201).json({
      message: "Comment Added",
      comment,
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error adding comment",
      success: false
    });
  }
};

export const getCommentsOfPost = async (req, res) => {
    try {
        const postId = req.params.id;

        const comments = await Comment.find({ post: postId })
            .populate('author', 'username profilePicture');

        if (!comments) {
            return res.status(404).json({
                message: 'No comments found for this post',
                success: false
            });
        }

        return res.status(200).json({
            success: true,
            comments
        });

    } catch (error) {
        console.log(error);
    }
};

export const deletePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const authorId = req.id;

        if (!postId || postId === 'undefined') {
            return res.status(400).json({
                message: 'Invalid Post ID',
                success: false
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found',
                success: false
            });
        }

    
        console.log("Post Author ID (post.author):", post.author);
        console.log("Request User ID (req.user.id):", req.user.id);

        const postAuthorUser = await User.findById(post.author);

        if (postAuthorUser && post.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Unauthorized'
            });
        }

    
        await Post.findByIdAndDelete(postId);

    
        let user = await User.findById(req.user.id);
        if (user) {
            user.posts = user.posts.filter(id => id.toString() !== postId);
            await user.save();
        }

    
        await Comment.deleteMany({ post: postId });

        return res.status(200).json({
            success: true,
            message: 'Post deleted'
        });

    } catch (error) {
        console.log("Error in deletePost:", error);
        return res.status(500).json({
            message: 'Server error deleting post',
            success: false,
            error: error.message
        });
    }
};

export const bookmarkPost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.id;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({
                message: 'Post not found',
                success: false
            });
        }

        const user = await User.findById(userId);

        const isBookmarked = user.bookmarks.some(id => id.toString() === post._id.toString());

        if (isBookmarked) {
            // Remove bookmark
            await user.updateOne({
                $pull: { bookmarks: post._id }
            });

            await user.save();

            return res.status(200).json({
                type: 'unsaved',
                message: 'Post removed from bookmarks',
                success: true
            });

        } else {
            // Add bookmark
            await user.updateOne({
                $addToSet: { bookmarks: post._id }
            });

            await user.save();

            return res.status(200).json({
                type: 'saved',
                message: 'Post bookmarked',
                success: true
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: 'Error bookmarking post',
            success: false
        });
    }
};

export const getBookmarkedPosts = async (req, res) => {
    try {
        const userId = req.id;

        const user = await User.findById(userId).populate({
            path: "bookmarks",
            populate: [
                {
                    path: "author",
                    select: "username profilePicture"
                },
                {
                    path: "comments",
                    options: { sort: { createdAt: -1 } },
                    populate: {
                        path: "author",
                        select: "username profilePicture"
                    }
                }
            ]
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found',
                success: false
            });
        }

        return res.status(200).json({
            bookmarkedPosts: user.bookmarks,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: 'Error fetching bookmarked posts',
            success: false
        });
    }
};

export const replyToComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { text } = req.body;
        const authorId = req.id;

        if (!text) {
            return res.status(400).json({
                message: "Reply text is required",
                success: false,
            });
        }

        const parentComment = await Comment.findById(commentId);

        if (!parentComment) {
            return res.status(404).json({
                message: "Comment not found",
                success: false,
            });
        }

        const reply = await Comment.create({
            text,
            author: authorId,
            post: parentComment.post,
            parentComment: commentId,
        });

        await reply.populate({
            path: "author",
            select: "username profilePicture",
        });

        // Add reply to parent comment
        await Comment.findByIdAndUpdate(
            commentId,
            { $push: { replies: reply._id } },
            { new: true }
        );

        // Log activity for reply
        if (parentComment.author.toString() !== authorId) {
            await logActivity('comment', authorId, parentComment.author, parentComment.post, reply._id);
        }

        return res.status(201).json({
            message: "Reply added",
            reply,
            success: true,
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Error replying to comment",
            success: false
        });
    }
};

export const getCommentReplies = async (req, res) => {
    try {
        const { commentId } = req.params;

        const comment = await Comment.findById(commentId).populate({
            path: "replies",
            populate: {
                path: "author",
                select: "username profilePicture"
            }
        });

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found",
                success: false
            });
        }

        return res.status(200).json({
            replies: comment.replies,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Error fetching replies",
            success: false
        });
    }
};

export const sharePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found',
                success: false
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found',
                success: false
            });
        }

        // Create a shared post (reference to original post)
        const sharedPost = await Post.create({
            caption: `Shared a post`,
            image: post.image,
            mediaType: post.mediaType,
            audio: post.audio,
            author: userId,
            originalPost: postId,
            sharedBy: userId,
        });

        // Add to user's posts
        user.posts.push(sharedPost._id);
        await user.save();

        // Track share in original post
        post.shares.push({ userId });
        await post.save();

        await sharedPost.populate({
            path: "author",
            select: "username profilePicture"
        }).populate({
            path: "originalPost",
            populate: {
                path: "author",
                select: "username profilePicture"
            }
        });

        return res.status(201).json({
            message: 'Post shared to your profile',
            success: true,
            post: sharedPost
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: 'Error sharing post',
            success: false
        });
    }
};
