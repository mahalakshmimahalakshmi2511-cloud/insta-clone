import React, { useEffect, useState, useRef } from "react";
import api from "../lib/api";
import { toast } from "sonner";
import { MessageCircle, Heart, Share, Bookmark, Play, X } from "lucide-react";
import { useSelector } from "react-redux";
import { FaHeart } from "react-icons/fa";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

const Reels = () => {
  const { user } = useSelector((state) => state.auth);
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playingReelId, setPlayingReelId] = useState(null);
  const [likedReels, setLikedReels] = useState({});
  const [savedReels, setSavedReels] = useState({});
  const [selectedReelForComments, setSelectedReelForComments] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [reelComments, setReelComments] = useState({});
  const videoRefs = useRef({});

  useEffect(() => {
    const fetchReels = async () => {
      try {
        const res = await api.get("/post/reels");
        if (res.data.success) {
          setReels(res.data.reels);
          
          // Initialize liked and saved states and comments
          const likedState = {};
          const savedState = {};
          const commentsState = {};
          res.data.reels.forEach(reel => {
            likedState[reel._id] = reel.likes?.includes(user?._id) || false;
            savedState[reel._id] = false;
            commentsState[reel._id] = reel.comments || [];
          });
          setLikedReels(likedState);
          setReelComments(commentsState);
          
          // Check saved reels
          if (user?._id) {
            checkSavedReels(res.data.reels);
          }
        }
      } catch (error) {
        console.error("Failed to fetch reels:", error);
        toast.error("Failed to fetch reels");
      } finally {
        setLoading(false);
      }
    };
    fetchReels();
  }, [user?._id]);

  const checkSavedReels = async (reelsList) => {
    try {
      const res = await api.get(`/user/profile/${user?._id}`);
      if (res.data.success) {
        const savedState = {};
        reelsList.forEach(reel => {
          savedState[reel._id] = res.data.user.bookmarks?.includes(reel._id) || false;
        });
        setSavedReels(savedState);
      }
    } catch (error) {
      console.log("Error checking saved reels:", error);
    }
  };

  const handlePlayPause = (reelId) => {
    const video = videoRefs.current[reelId];
    if (!video) return;

    if (playingReelId === reelId) {
      video.pause();
      setPlayingReelId(null);
    } else {
      if (playingReelId && videoRefs.current[playingReelId]) {
        videoRefs.current[playingReelId].pause();
      }
      video.play();
      setPlayingReelId(reelId);
    }
  };

  const handleVideoEnd = () => {
    setPlayingReelId(null);
  };

  const handleIntersection = (entries) => {
    entries.forEach((entry) => {
      const reelId = entry.target.dataset.reelId;
      const video = videoRefs.current[reelId];
      
      if (entry.isIntersecting) {
        if (playingReelId !== reelId && video) {
          video.pause();
        }
      } else {
        if (video) {
          video.pause();
          if (playingReelId === reelId) {
            setPlayingReelId(null);
          }
        }
      }
    });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersection, {
      threshold: 0.5,
    });

    Object.values(videoRefs.current).forEach((video) => {
      if (video) observer.observe(video);
    });

    return () => observer.disconnect();
  }, [reels, playingReelId]);

  const handleLikeReel = async (reelId, e) => {
    e.stopPropagation();
    
    if (!user?._id) {
      toast.error("Please login to like");
      return;
    }

    try {
      const isLiked = likedReels[reelId];
      const action = isLiked ? "dislike" : "like";
      const res = await api.get(`/post/${reelId}/${action}`);

      if (res.data.success) {
        setLikedReels(prev => ({
          ...prev,
          [reelId]: !isLiked
        }));
        
        setReels(prev => prev.map(reel => {
          if (reel._id === reelId) {
            return {
              ...reel,
              likes: isLiked 
                ? reel.likes.filter(id => id !== user._id)
                : [...reel.likes, user._id]
            };
          }
          return reel;
        }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to like reel");
    }
  };

  const handleShareReel = async (reelId, e) => {
    e.stopPropagation();
    
    if (!user?._id) {
      toast.error("Please login to share");
      return;
    }

    try {
      const res = await api.post(`/post/${reelId}/share`, {});

      if (res.data.success) {
        toast.success("Reel shared to your profile!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to share reel");
    }
  };

  const handleSaveReel = async (reelId, e) => {
    e.stopPropagation();
    
    if (!user?._id) {
      toast.error("Please login to save");
      return;
    }

    try {
      const isSaved = savedReels[reelId];
      const res = await api.post(`/post/${reelId}/bookmark`, {});

      if (res.data.success) {
        setSavedReels(prev => ({
          ...prev,
          [reelId]: !isSaved
        }));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save reel");
    }
  };

  const handleOpenComments = (reel, e) => {
    e.stopPropagation();
    setSelectedReelForComments(reel);
    setCommentText("");
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    
    if (!user?._id) {
      toast.error("Please login to comment");
      return;
    }

    if (!commentText.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    try {
      const res = await api.post(`/post/${selectedReelForComments._id}/comment`, {
        text: commentText
      });

      if (res.data.success) {
        const newComment = res.data.comment;
        
        // Update reelComments state
        setReelComments(prev => ({
          ...prev,
          [selectedReelForComments._id]: [
            ...(prev[selectedReelForComments._id] || []),
            newComment
          ]
        }));

        // Update reels array with new comment
        setReels(prev => prev.map(reel => {
          if (reel._id === selectedReelForComments._id) {
            return {
              ...reel,
              comments: [...(reel.comments || []), newComment]
            };
          }
          return reel;
        }));

        // Update selected reel for comments dialog
        setSelectedReelForComments(prev => ({
          ...prev,
          comments: [...(prev.comments || []), newComment]
        }));

        setCommentText("");
        toast.success("Comment added!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add comment");
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-full w-full">Loading Reels...</div>;
  }

  if (reels.length === 0) {
    return (
      <div className="flex justify-center items-center h-full w-full flex-col text-gray-500">
        <h1 className="text-3xl mb-4 font-bold">No Reels yet</h1>
        <p>Post a video to see it here!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full h-[calc(100vh-4rem)] md:h-screen overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black md:bg-gray-50">
      {reels.map((reel) => (
        <div key={reel._id} className="relative w-full md:max-w-md h-full md:h-[90vh] md:my-[5vh] rounded-none md:rounded-xl overflow-hidden bg-black snap-start shrink-0">
          <video
            ref={(el) => (videoRefs.current[reel._id] = el)}
            data-reel-id={reel._id}
            src={reel.image}
            className="w-full h-full object-cover"
            loop
            preload="metadata"
            playsInline
            onEnded={handleVideoEnd}
            onClick={() => handlePlayPause(reel._id)}
          />
          
          {playingReelId !== reel._id && (
            <div 
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 cursor-pointer"
              onClick={() => handlePlayPause(reel._id)}
            >
              <Play className="w-16 h-16 text-white opacity-80" />
            </div>
          )}
          
          <div className="absolute bottom-4 left-4 right-16 text-white bg-gradient-to-t from-black/60 to-transparent p-2 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <img src={reel.author?.profilePicture || "https://i.pravatar.cc/150"} alt="profile" className="w-8 h-8 rounded-full border border-gray-500" />
              <p className="font-semibold text-sm">{reel.author?.username}</p>
            </div>
            <p className="text-sm line-clamp-2">{reel.caption}</p>
          </div>

          <div className="absolute bottom-4 right-2 text-white flex flex-col gap-6 items-center">
            <button onClick={(e) => handleLikeReel(reel._id, e)} className="flex flex-col items-center gap-1 cursor-pointer hover:text-gray-300 transition-colors">
              {likedReels[reel._id] ? (
                <FaHeart className="w-8 h-8 text-red-500" />
              ) : (
                <Heart className="w-8 h-8" />
              )}
              <span className="text-xs font-semibold">{reel.likes?.length || 0}</span>
            </button>
            <button onClick={(e) => handleOpenComments(reel, e)} className="flex flex-col items-center gap-1 cursor-pointer hover:text-gray-300 transition-colors">
              <MessageCircle className="w-8 h-8" />
              <span className="text-xs font-semibold">{reel.comments?.length || 0}</span>
            </button>
            <button onClick={(e) => handleShareReel(reel._id, e)} className="flex flex-col items-center gap-1 cursor-pointer hover:text-gray-300 transition-colors">
              <Share className="w-7 h-7" />
            </button>
            <button onClick={(e) => handleSaveReel(reel._id, e)} className="flex flex-col items-center gap-1 cursor-pointer hover:text-gray-300 transition-colors">
              {savedReels[reel._id] ? (
                <Bookmark className="w-7 h-7 text-blue-500 fill-current" />
              ) : (
                <Bookmark className="w-7 h-7" />
              )}
            </button>
          </div>
        </div>
      ))}

      {/* Comments Dialog */}
      {selectedReelForComments && (
        <Dialog open={!!selectedReelForComments} onOpenChange={(open) => {
          if (!open) setSelectedReelForComments(null);
        }}>
          <DialogContent className="max-w-md w-full max-h-[80vh] flex flex-col bg-white rounded-lg p-0">
            <DialogHeader className="p-4 border-b">
              <DialogTitle>Comments</DialogTitle>
            </DialogHeader>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {selectedReelForComments.comments && selectedReelForComments.comments.length > 0 ? (
                selectedReelForComments.comments.map((comment) => (
                  <div key={comment._id || comment.id} className="flex gap-2">
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarImage src={comment.author?.profilePicture} />
                      <AvatarFallback>{comment.author?.username?.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{comment.author?.username}</p>
                      <p className="text-sm text-gray-700 break-words">{comment.text}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  <p className="text-sm">No comments yet. Be the first!</p>
                </div>
              )}
            </div>

            {/* Comment Input */}
            <form onSubmit={handleAddComment} className="p-4 border-t flex gap-2">
              <input
                type="text"
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 outline-none px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className={`font-semibold text-sm px-3 py-2 rounded-lg transition-colors ${
                  commentText.trim()
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Post
              </button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Reels;
