import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Bookmark, MessageCircle, MoreHorizontal, Send } from "lucide-react";
import { Button } from "./ui/button";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import CommentDialog from "./CommentDialog";
import api from "../lib/api";
import { toast } from "sonner";
import { useSelector, useDispatch } from "react-redux";
import { setPosts } from "@/redux/postSlice";

const Post = ({ post }) => {
  const { user } = useSelector((state) => state.auth);
  const { posts } = useSelector((state) => state.post);
  const dispatch = useDispatch();

  const [liked, setLiked] = useState(post?.likes?.includes(user?._id) || false);
  const [likesCount, setLikesCount] = useState(post?.likes?.length || 0);
  const [saved, setSaved] = useState(false);
  const [showHeart, setShowHeart] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(post?.comments || []);
  const [open, setOpen] = useState(false);
  const [showDeleteMenu, setShowDeleteMenu] = useState(false);
  const isVideoPost = post?.mediaType === "video" || post?.image?.includes(".mp4");

  const getTotalCommentCount = (comments) => {
    let count = comments.length;
    comments.forEach(comment => {
      if (comment.replies) {
        count += comment.replies.length;
      }
    });
    return count;
  };

  useEffect(() => {
    const checkIfSaved = async () => {
      try {
        const res = await api.get(`/user/profile/${user?._id}`);
        if (res.data.success) {
          const isSaved = res.data.user.bookmarks?.includes(post._id);
          setSaved(isSaved || false);
        }
      } catch (error) {
        console.log("Error checking if post is saved:", error);
      }
    };

    if (user?._id && post?._id) {
      checkIfSaved();
    }
  }, [user?._id, post?._id]);

  const handleLike = async () => {
    try {
      const action = liked ? "dislike" : "like";
      const res = await api.get(`/post/${post._id}/${action}`);

      if (res.data.success) {
        toast.success(res.data.message);
        setLiked(!liked);
        if (!liked) {
          setLikesCount(likesCount + 1);
        } else {
          setLikesCount(likesCount - 1);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleDoubleClick = async () => {
    if (!liked) {
      await handleLike();
    }
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 700);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await api.post(
        `/post/${post._id}/comment`,
        { text: commentText }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setComments([...comments, res.data.comment]);
        setCommentText("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add comment");
    }
  };

  const deletePostHandler = async () => {
    const validId = post?._id || post?.id;
    console.log("Deleting post with ID:", validId, "Post Data:", post);

    if (!validId) return toast.error("Corrupted post. Missing ID.");
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await api.delete(`/post/delete/${validId}`);
      if (res.data.success) {
        const updatedPosts = posts.filter((p) => p._id !== validId && p.id !== validId);
        dispatch(setPosts(updatedPosts));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Deletion failed");
    }
  };

  const handleShare = async () => {
    if (!user?._id) {
      toast.error("Please login to share");
      return;
    }

    try {
      const res = await api.post(`/post/${post._id}/share`, {});

      if (res.data.success) {
        toast.success("Post shared to your profile!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to share post");
    }
  };

  const handleBookmark = async () => {
    try {
      const res = await api.post(
        `/post/${post._id}/bookmark`,
        {}
      );

      if (res.data.success) {
        setSaved(!saved);
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to bookmark post");
    }
  };

  const handleFollowUnfollow = async () => {
    try {
      const res = await api.post(
        `/user/followorunfollow/${post?.author?._id}`,
        {}
      );
      if (res.data.success) {
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="w-full border-b border-gray-200 last:border-0">
      {/* Header */}
      <div className="flex items-center justify-between p-3 sm:p-4">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <Avatar className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
            <AvatarImage src={post?.author?.profilePicture} alt="user" />
            <AvatarFallback>{post?.author?.username?.slice(0, 2).toUpperCase() || "UN"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h1 className="font-semibold text-xs sm:text-sm truncate">{post?.author?.username}</h1>
          </div>
        </div>

        {user && post?.author && String(user._id) === String(post.author._id) && (
          <div className="relative">
            <button onClick={() => setShowDeleteMenu(!showDeleteMenu)} className="hover:text-gray-500 p-1">
              <MoreHorizontal size={20} />
            </button>
            {showDeleteMenu && (
              <div className="absolute right-0 top-8 w-32 bg-white rounded-md shadow-lg border z-50 overflow-hidden">
                <button
                  onClick={() => {
                    setShowDeleteMenu(false);
                    deletePostHandler();
                  }}
                  className="w-full text-red-500 font-bold py-2 sm:py-3 hover:bg-gray-100 text-xs sm:text-sm cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Image */}
      <div className="relative bg-black aspect-square overflow-hidden" onDoubleClick={handleDoubleClick}>
        {isVideoPost ? (
          <video
            className="w-full h-full object-cover"
            src={post?.image}
            controls
            preload="metadata"
            playsInline
          />
        ) : (
          <img
            className="w-full h-full object-cover"
            src={post?.image || "https://images.unsplash.com/photo-1719937206168-f4c829152b91?q=80&w=2070"}
            alt="post"
          />
        )}

        {showHeart && (
          <FaHeart className="absolute top-1/2 left-1/2 text-white text-5xl sm:text-7xl opacity-80 animate-ping -translate-x-1/2 -translate-y-1/2" />
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between p-3 sm:p-4">
        <div className="flex items-center gap-3 sm:gap-4 text-lg sm:text-xl">
          {liked ? (
            <button onClick={handleLike} className="hover:text-gray-600">
              <FaHeart className="text-red-500 size-5 sm:size-6" />
            </button>
          ) : (
            <button onClick={handleLike} className="hover:text-gray-600">
              <FaRegHeart className="size-5 sm:size-6" />
            </button>
          )}

          <button onClick={() => setOpen(true)} className="hover:text-gray-600">
            <MessageCircle size={20} className="sm:size-6" />
          </button>
          <button onClick={handleShare} className="hover:text-gray-600">
            <Send size={20} className="sm:size-6" />
          </button>
        </div>

        <button onClick={handleBookmark} className="hover:text-gray-600">
          {saved ? (
            <Bookmark size={20} className="sm:size-6 text-blue-500 fill-current" />
          ) : (
            <Bookmark size={20} className="sm:size-6" />
          )}
        </button>
      </div>

      {/* Likes and Caption */}
      <div className="px-3 sm:px-4 pb-2">
        <p className="font-semibold text-xs sm:text-sm">{likesCount.toLocaleString()} likes</p>

        {post?.caption && (
          <p className="text-xs sm:text-sm mt-1">
            <span className="font-semibold mr-2">{post?.author?.username}</span>
            {post.caption}
          </p>
        )}

        <button onClick={() => setOpen(true)} className="text-gray-500 text-xs sm:text-sm mt-1 hover:text-gray-600">
          View all {getTotalCommentCount(comments)} comments
        </button>
      </div>

      {/* Last Comment Preview */}
      {comments.length > 0 && (
        <div className="px-3 sm:px-4 pb-2">
          <p className="text-xs sm:text-sm">
            <span className="font-semibold mr-2">{comments[comments.length - 1]?.author?.username || "You"}</span>
            {comments[comments.length - 1]?.text}
          </p>
        </div>
      )}

      {/* Add Comment */}
      <form onSubmit={handleAddComment} className="flex items-center gap-2 px-3 sm:px-4 py-2 border-t border-gray-100">
        <input
          type="text"
          placeholder="Add a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="outline-none text-xs sm:text-sm flex-1 bg-transparent"
        />

        <button
          type="submit"
          disabled={!commentText.trim()}
          className={`text-xs sm:text-sm font-semibold ${commentText.trim() ? "text-blue-500 hover:text-blue-600" : "text-gray-300 cursor-not-allowed"}`}
        >
          Post
        </button>
      </form>

      {/* Dialogs */}
      <CommentDialog open={open} setOpen={setOpen} post={post} comments={comments} setComments={setComments} />
    </div>
  );
};

export default Post;
